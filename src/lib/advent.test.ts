import test from "node:test";
import assert from "node:assert/strict";
import { ADVENT_REWARDS, adventClock, adventReward, adventWindow, canOpenDoor, openedDays } from "./advent.ts";

test("odměny pokrývají všech 24 okének", () => {
  assert.equal(ADVENT_REWARDS.length, 24);
  assert.equal(adventReward(1), 5);
  assert.equal(adventReward(24), 50);
  assert.equal(adventReward(0), 0);
  assert.equal(adventReward(25), 0);
  assert.equal(adventReward(1.5), 0);
});

test("den se počítá v pražském čase, ne v UTC", () => {
  // 30. 11. 23:30 UTC je v Praze už 1. 12. (zima, UTC+1).
  assert.deepEqual(adventClock(new Date("2026-11-30T23:30:00Z")), { year: 2026, month: 12, day: 1 });
  assert.deepEqual(adventClock(new Date("2026-12-24T22:59:00Z")), { year: 2026, month: 12, day: 24 });
  assert.deepEqual(adventClock(new Date("2026-12-24T23:00:00Z")), { year: 2026, month: 12, day: 25 });
});

test("kalendář je aktivní jen 1.–26. prosince a po Štědrém dnu zůstává odemčeno 24", () => {
  assert.deepEqual(adventWindow(new Date("2026-11-30T12:00:00Z")), { active: false });
  assert.deepEqual(adventWindow(new Date("2026-12-03T12:00:00Z")), { active: true, year: 2026, today: 3 });
  assert.deepEqual(adventWindow(new Date("2026-12-26T12:00:00Z")), { active: true, year: 2026, today: 24 });
  assert.deepEqual(adventWindow(new Date("2026-12-27T12:00:00Z")), { active: false });
});

test("otevřená okénka se čtou jen z platných zdrojů daného roku", () => {
  const sources = ["advent:2026:3", "advent:2026:1", "advent:2026:3", "advent:2025:9", "advent:2026:25", "advent:2026:x", "quest:learn"];
  assert.deepEqual(openedDays(sources, 2026), [1, 3]);
});

test("otevřít jde jen odemčené celé číslo okénka", () => {
  assert.equal(canOpenDoor(3, 3), true);
  assert.equal(canOpenDoor(4, 3), false);
  assert.equal(canOpenDoor(0, 3), false);
  assert.equal(canOpenDoor("3", 3), false);
  assert.equal(canOpenDoor(2.5, 3), false);
  assert.equal(canOpenDoor(25, 24), false);
});
