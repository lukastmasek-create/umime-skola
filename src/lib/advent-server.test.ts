import test from "node:test";
import assert from "node:assert/strict";
import { openAdventDoor } from "./advent-server.ts";

type DB = Parameters<typeof openAdventDoor>[0];
const before = new Date("2026-12-16T22:59:59.999Z");
const after = new Date("2026-12-16T23:00:00Z");

test("minulá ani budoucí okénka neprojdou k zápisu odměny", async () => {
  for (const day of [15, 17, "16", null, 0, 25]) {
    const result = await openAdventDoor({} as DB, "student", day, before);
    assert.deepEqual(result, { ok: false, error: "locked", status: 400 });
  }
});

test("půlnoc během čekání na zámek nebo během zápisu zruší i odemčení věci", async () => {
  for (const tick of ["lock", "write", "same-day"]) {
    let now = before;
    let writes = 0;
    let commits = 0;
    const write = () => { writes++; };
    const db = {
      async $transaction(run: (tx: object) => Promise<unknown>) {
        const result = await run({
          $queryRaw() { if (tick === "lock") now = after; },
          user: { findUnique: () => ({ points: 10 }), update: () => { write(); return { points: 20 }; } },
          xpEvent: {
            findFirst: () => null,
            create: write,
            findMany: () => [{ source: "advent:2026:16" }],
          },
          pointTransaction: { create: write },
          unlock: { findUnique: () => null, create: () => { write(); if (tick === "write") now = after; } },
        });
        commits += writes;
        return result;
      },
    } as unknown as DB;
    const result = await openAdventDoor(db, "student", 16, () => now);
    assert.equal(result.ok, tick === "same-day");
    if (tick === "lock") assert.equal(writes, 0);
    if (tick === "write") assert.ok(writes > 0);
    assert.equal(commits, tick === "same-day" ? 4 : 0);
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
  assert.deepEqual(await openAdventDoor(db, "student", 16, before), { ok: false, status: 409, error: "already-open" });
});
