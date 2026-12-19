import test from "node:test";
import assert from "node:assert/strict";
import { openAdventDoor } from "./advent-server.ts";

type DB = Parameters<typeof openAdventDoor>[0];
const before = new Date("2026-12-16T22:59:59.999Z");
const lastMoment = new Date("2026-12-26T22:59:59.999Z");
const closed = new Date("2026-12-26T23:00:00Z");

test("budoucí a neplatná okénka neprojdou k zápisu odměny", async () => {
  for (const day of [17, "16", null, 0, 25]) {
    const result = await openAdventDoor({} as DB, "student", day, before);
    assert.deepEqual(result, { ok: false, error: "locked", status: 400 });
  }
});

// Smyšlená transakce: výjimka musí zabránit potvrzení všech zápisů.
async function crossing(from: Date, to: Date, tick: "lock" | "write") {
  let now = from;
  let writes = 0;
  let commits = 0;
  const write = () => { writes++; };
  const db = {
    async $transaction(run: (tx: object) => Promise<unknown>) {
      const result = await run({
        $queryRaw() { if (tick === "lock") now = to; },
        user: { findUnique: () => ({ points: 10 }), update: () => { write(); return { points: 20 }; } },
        xpEvent: {
          findFirst: () => null,
          create: write,
          findMany: () => [{ source: "advent:2026:16" }],
        },
        pointTransaction: { create: write },
        unlock: { findUnique: () => null, create: () => { write(); if (tick === "write") now = to; } },
      });
      commits += writes;
      return result;
    },
  } as unknown as DB;
  return { result: await openAdventDoor(db, "student", 16, () => now), writes, commits };
}

test("starší odměna se připíše i přes půlnoc během sezóny", async () => {
  for (const [from, to, today] of [
    ["2026-12-24T22:59:59.999Z", "2026-12-24T23:00:00Z", 25],
    ["2026-12-25T22:59:59.999Z", "2026-12-25T23:00:00Z", 26],
  ] as const) {
    for (const tick of ["lock", "write"] as const) {
      const { result, commits } = await crossing(new Date(from), new Date(to), tick);
      assert.deepEqual(result, { ok: true, day: 16, amount: 10, items: [{ id: "avatar-winter", duplicate: false }], points: 20, opened: [16], today });
      assert.equal(commits, 4);
    }
  }
});

test("konec sezóny nebo změna ročníku zastaví zápis včetně odemčení věci", async () => {
  assert.deepEqual(await openAdventDoor({} as DB, "student", 16, closed), { ok: false, status: 409, error: "inactive" });
  for (const to of [closed, new Date("2027-12-26T12:00:00Z")]) {
    for (const tick of ["lock", "write"] as const) {
      const { result, writes, commits } = await crossing(lastMoment, to, tick);
      assert.deepEqual(result, { ok: false, status: 400, error: "locked" });
      assert.equal(writes, tick === "lock" ? 0 : 4);
      assert.equal(commits, 0);
    }
  }
});

test("již vyzvednutá odměna se nepřipíše znovu", async () => {
  const db = {
    $transaction: async (run: (tx: object) => Promise<unknown>) => run({
      $queryRaw() {},
      user: { findUnique: () => ({ points: 20 }) },
      xpEvent: { findFirst: () => ({ id: "claimed" }) },
    }),
  } as unknown as DB;
  assert.deepEqual(await openAdventDoor(db, "student", 16, lastMoment), { ok: false, status: 409, error: "already-open" });
});
