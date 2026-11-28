import assert from "node:assert/strict";
import { after, test } from "node:test";
import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { spinWheel } from "../../src/lib/wheel-server.ts";
import { purchaseBundle, AlreadyOwned } from "../../src/lib/shop-bundle-server.ts";
import { updateParental } from "../../src/lib/parental-server.ts";
import { loadProTiers } from "../../src/lib/pro-entitlements.ts";
import { userHasPro } from "../../src/lib/pro.ts";
import { SHOP_BUNDLES, bundlePrice } from "../../src/lib/shop.ts";
import { WHEEL_EXTRA_PER_DAY, WHEEL_EXTRA_REASON } from "../../src/lib/wheel.ts";

const url = process.env.TEST_DATABASE_URL;
if (!url || !new URL(url).pathname.endsWith("_test")) {
  throw new Error("TEST_DATABASE_URL must point to a disposable database whose name ends in _test");
}
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
const users: string[] = [];
const schools: string[] = [];
after(async () => {
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.school.deleteMany({ where: { id: { in: schools } } });
  await db.$disconnect();
});
async function user() {
  const row = await db.user.create({ data: { id: `regression-${randomUUID()}`, points: 100_000 } });
  users.push(row.id);
  return row;
}

test("parallel free spins award exactly once, including first-ever spin", async () => {
  const u = await user();
  const results = await Promise.all(Array.from({ length: 8 }, () => spinWheel(db, u.id, false)));
  assert.equal(results.filter((r) => r.status === 200).length, 1);
  assert.equal(results.filter((r) => r.status === 429).length, 7);
  assert.equal(await db.xpEvent.count({ where: { userId: u.id, source: "wheel" } }), 1);
  assert.equal(await db.pointTransaction.count({ where: { userId: u.id } }), 1);
});

test("parallel extra spins cannot exceed the daily allowance or award XP", async () => {
  const u = await user();
  await db.user.update({ where: { id: u.id }, data: { lastWheelSpinAt: new Date() } });
  const results = await Promise.all(Array.from({ length: 8 }, () => spinWheel(db, u.id, true)));
  assert.equal(results.filter((r) => r.status === 200).length, WHEEL_EXTRA_PER_DAY);
  assert.equal(await db.pointTransaction.count({ where: { userId: u.id, reason: WHEEL_EXTRA_REASON } }), WHEEL_EXTRA_PER_DAY);
  assert.equal(await db.xpEvent.count({ where: { userId: u.id } }), 0);
});

test("parallel bundle purchases charge once and create every unlock", async () => {
  const u = await user();
  const bundle = SHOP_BUNDLES[0];
  const price = bundlePrice(bundle, new Set()).price;
  const buy = () => db.$transaction((tx) => purchaseBundle(tx, u.id, bundle, async (amount) => {
    await tx.user.update({ where: { id: u.id }, data: { points: { decrement: amount } } });
    await tx.pointTransaction.create({ data: { userId: u.id, amount: -amount, reason: "bundle-test" } });
  }), { maxWait: 10_000, timeout: 20_000 });
  const results = await Promise.allSettled(Array.from({ length: 8 }, buy));
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  for (const result of results) if (result.status === "rejected") assert.ok(result.reason instanceof AlreadyOwned);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: u.id } })).points, u.points - price);
  assert.equal(await db.unlock.count({ where: { userId: u.id } }), bundle.itemIds.length);
  assert.equal(await db.pointTransaction.count({ where: { userId: u.id } }), 1);
});

test("parallel wrong PINs lock at five attempts; correct PIN cannot bypass active lock", async () => {
  const u = await user();
  assert.equal((await updateParental(db, u.id, { action: "set", newPin: "1234" })).status, 200);
  const results = await Promise.all(Array.from({ length: 8 }, () => updateParental(db, u.id, { action: "verify", pin: "9999" })));
  assert.equal(results.filter((r) => r.status === 400).length, 4);
  assert.equal(results.filter((r) => r.status === 429).length, 4);
  assert.equal((await updateParental(db, u.id, { action: "disable", pin: "1234" })).status, 429);
});

test("selecting a subscribed school does not grant entitlement; verified membership does", async () => {
  const u = await user();
  const school = await db.school.create({ data: { name: `regression-${randomUUID()}`, city: "Test" } });
  schools.push(school.id);
  const sub = await db.subscription.create({ data: { tier: "SCHOOL", schoolId: school.id } });
  const selected = await db.user.update({ where: { id: u.id }, data: { schoolId: school.id } });
  assert.equal(userHasPro(selected, [sub]), false);
  assert.equal((await loadProTiers(db, u.id)).has("SCHOOL"), false);
  const verified = await db.user.update({ where: { id: u.id }, data: { subscriptionId: sub.id } });
  assert.equal(userHasPro(verified, [sub]), true);
  assert.equal((await loadProTiers(db, u.id)).has("SCHOOL"), true);
  const expired = { ...sub, endsAt: new Date(Date.now() - 1000) };
  assert.equal(userHasPro(verified, [expired]), false);
});

test("bundle payment failure rolls back without granting unlocks", async () => {
  const u = await user();
  await assert.rejects(db.$transaction((tx) => purchaseBundle(tx, u.id, SHOP_BUNDLES[0], async () => {
    await tx.user.update({ where: { id: u.id }, data: { points: { decrement: 10 } } });
    throw new Error("payment-failed");
  })), /payment-failed/);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: u.id } })).points, u.points);
  assert.equal(await db.unlock.count({ where: { userId: u.id } }), 0);
});

test("extra spin without funds grants no rewards and preserves free cooldown", async () => {
  const u = await user();
  const lastWheelSpinAt = new Date();
  await db.user.update({ where: { id: u.id }, data: { points: 0, lastWheelSpinAt } });
  assert.equal((await spinWheel(db, u.id, true)).status, 400);
  assert.equal(await db.pointTransaction.count({ where: { userId: u.id } }), 0);
  assert.equal(await db.xpEvent.count({ where: { userId: u.id } }), 0);
  const current = await db.user.findUniqueOrThrow({ where: { id: u.id } });
  assert.equal(current.points, 0);
  assert.equal(current.lastWheelSpinAt?.getTime(), lastWheelSpinAt.getTime());
});
