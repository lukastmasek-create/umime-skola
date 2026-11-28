import assert from "node:assert/strict";
import { after, test } from "node:test";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Client } from "pg";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { dailyQuizBoard } from "../../src/lib/daily-quiz-board.ts";
import { cleanupRateLimits } from "../../src/lib/rate-limit-cleanup.ts";
const url = process.env.TEST_DATABASE_URL;
if (!url || !new URL(url).pathname.endsWith("_test")) throw new Error("Disposable TEST_DATABASE_URL ending in _test required");
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
const users: string[] = [];
const keys: string[] = [];
after(async () => {
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.rateLimit.deleteMany({ where: { key: { in: keys } } });
  await db.$disconnect();
});
test("Postgres rejects racing case-variant email identities", async () => {
  const email = `identity-${randomUUID()}@example.test`;
  const ids = [randomUUID(), randomUUID()];
  users.push(...ids);
  const results = await Promise.allSettled(ids.map((id, i) => db.user.create({ data: { id, email: i ? email.toUpperCase() : email } })));
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  const failure = results.find((r) => r.status === "rejected");
  assert.equal(failure?.status === "rejected" && failure.reason.code, "P2002");
});
test("daily leaderboard includes winners beyond 400 entries and counts every completed result", async () => {
  const prefix = randomUUID();
  const ids = Array.from({ length: 450 }, (_, i) => `${prefix}-${String(i).padStart(3, "0")}`);
  users.push(...ids);
  await db.user.createMany({ data: ids.map((id) => ({ id, name: id })) });
  const date = "2099-12-31";
  await db.dailyQuizResult.createMany({ data: ids.map((userId, i) => ({ userId, date, score: i % 11, points: i, difficulty: 3, seconds: 60 })) });
  const board = await dailyQuizBoard(db, date, ids[0]);
  assert.equal(board.players, 450);
  assert.equal(board.rank, 450);
  assert.equal(board.top.length, 10);
  assert.equal(board.top[0].points, 449);
  assert.equal((await dailyQuizBoard(db, date, ids[449])).rank, 1);
  assert.equal((await dailyQuizBoard(db, date, null)).rank, null);
});
test("retention cleanup is bounded and leaves recent windows alone", async () => {
  const now = new Date();
  const prefix = `cleanup-${randomUUID()}`;
  const stale = [0, 1, 2].map((i) => `${prefix}-${i}`);
  const active = `${prefix}-active`;
  keys.push(...stale, active);
  await db.rateLimit.createMany({ data: [
    ...stale.map((key) => ({ key, count: 9, windowStart: new Date(now.getTime() - 10 * 86_400_000) })),
    { key: active, count: 9, windowStart: now },
  ] });
  assert.equal(await cleanupRateLimits(db, now, 2), 2);
  assert.equal(await db.rateLimit.count({ where: { key: { in: stale } } }), 1);
  assert.ok(await db.rateLimit.findUnique({ where: { key: active } }));
  await assert.rejects(cleanupRateLimits(db, now, 0), /invalid-cleanup-batch/);
});

test("daily leaderboard migration backfills legacy completed states but not unfinished quizzes", async () => {
  const client = new Client({ connectionString: url });
  const schema = `migration_${randomUUID().replaceAll("-", "")}`;
  await client.connect();
  try {
    await client.query(`CREATE SCHEMA "${schema}"; SET search_path TO "${schema}"`);
    await client.query('CREATE TABLE "User" (id text PRIMARY KEY); CREATE TABLE "IdleState" (id text, "userId" text, game text, data jsonb)');
    await client.query('INSERT INTO "User" VALUES ($1), ($2)', ["done", "pending"]);
    const state = { date: "2026-11-28", answers: [{ correct: true }, { correct: false }], gainedPoints: 12, difficulty: 3, startedAt: 1000, finishedAt: 3500 };
    await client.query('INSERT INTO "IdleState" VALUES ($1,$1,\'dailyquiz\',$2), ($3,$3,\'dailyquiz\',$4)', ["done", state, "pending", { ...state, finishedAt: null }]);
    await client.query(await readFile(new URL("../../prisma/migrations/20261128152000_daily_quiz_results/migration.sql", import.meta.url), "utf8"));
    const { rows } = await client.query('SELECT * FROM "DailyQuizResult"');
    assert.equal(rows.length, 1);
    assert.equal(rows[0].userId, "done");
    assert.equal(rows[0].score, 1);
    assert.equal(rows[0].points, 12);
    assert.equal(rows[0].seconds, 3);
  } finally {
    await client.query(`SET search_path TO public; DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    await client.end();
  }
});

test("email migration refuses ambiguous identities without partially normalizing accounts", async () => {
  const client = new Client({ connectionString: url });
  const schema = `migration_${randomUUID().replaceAll("-", "")}`;
  await client.connect();
  try {
    await client.query(`CREATE SCHEMA "${schema}"; SET search_path TO "${schema}"`);
    await client.query('CREATE TABLE "User" (id text PRIMARY KEY, email text UNIQUE)');
    await client.query('INSERT INTO "User" VALUES ($1,$2),($3,$4)', ["one", "First@example.test", "two", "first@example.test"]);
    const migration = await readFile(new URL("../../prisma/migrations/20261128150000_email_identity/migration.sql", import.meta.url), "utf8");
    await assert.rejects(client.query(migration), /Duplicate normalized emails/);
    await client.query("ROLLBACK");
    assert.equal((await client.query('SELECT email FROM "User" WHERE id = $1', ["one"])).rows[0].email, "First@example.test");
    await client.query('DELETE FROM "User" WHERE id = $1', ["two"]);
    await client.query(migration);
    assert.equal((await client.query('SELECT email FROM "User" WHERE id = $1', ["one"])).rows[0].email, "first@example.test");
    await assert.rejects(client.query('INSERT INTO "User" VALUES ($1,$2)', ["three", "FIRST@EXAMPLE.TEST"]), /duplicate key/);
  } finally {
    await client.query("ROLLBACK");
    await client.query(`SET search_path TO public; DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    await client.end();
  }
});
