import test from "node:test";
import assert from "node:assert/strict";
import { ADVENT_PRIZES, adventClock, adventMsToMidnight, adventPrize, adventReward, adventWindow, canOpenDoor, duplicateBonus, openedDays } from "./advent.ts";
import { getShopItem } from "./shop.ts";
import { AVATARS } from "./avatars.ts";
import { BANNERS, FRAME_IDS } from "./cosmetics.ts";
import { TITLES } from "./titles.ts";

test("odměny pokrývají všech 24 okének", () => {
  assert.equal(ADVENT_PRIZES.length, 24);
  assert.equal(adventReward(1), 10);
  assert.equal(adventReward(24), 100);
  assert.equal(adventReward(0), 0);
  assert.equal(adventReward(25), 0);
  assert.equal(adventReward(1.5), 0);
  assert.equal(adventPrize(25), null);
  assert.ok(ADVENT_PRIZES.every((prize) => Number.isInteger(prize.points) && prize.points > 0));
});

test("každá věc v kalendáři existuje v obchodě a jde připsat odemčením", () => {
  const seen = new Set<string>();
  for (const prize of ADVENT_PRIZES) {
    for (const id of prize.items ?? []) {
      assert.ok(!seen.has(id), `${id} je v kalendáři dvakrát`);
      seen.add(id);
      const item = getShopItem(id);
      assert.ok(item, `${id} chybí v obchodě`);
      if (item.kind === "avatar") {
        const avatar = AVATARS.find((a) => a.id === item.ref);
        assert.ok(avatar && "event" in avatar.unlock, `${item.ref}: avatar musí být událostní, ne podle úrovně`);
      } else if (item.kind === "frame") {
        assert.ok((FRAME_IDS as readonly string[]).includes(item.ref), `${item.ref}: neznámý rámeček`);
      } else if (item.kind === "banner") {
        assert.ok(item.ref in BANNERS, `${item.ref}: neznámé pozadí`);
      } else if (item.kind === "title") {
        assert.ok(TITLES.some((t) => t.id === item.ref), `${item.ref}: neznámý titul`);
      } else {
        assert.fail(`${id}: druh ${item.kind} kalendář neumí`);
      }
    }
  }
});

test("náhrada za věc, kterou už hráč má, je čtvrtina ceny", () => {
  assert.equal(duplicateBonus(200), 50);
  assert.equal(duplicateBonus(90), 23);
  assert.equal(duplicateBonus(1), 1);
});

test("den se počítá v pražském čase, ne v UTC", () => {
  // 30. 11. 23:30 UTC je v Praze už 1. 12. (zima, UTC+1).
  assert.deepEqual(adventClock(new Date("2026-11-30T23:30:00Z")), { year: 2026, month: 12, day: 1 });
  assert.deepEqual(adventClock(new Date("2026-12-24T22:59:00Z")), { year: 2026, month: 12, day: 24 });
  assert.deepEqual(adventClock(new Date("2026-12-24T23:00:00Z")), { year: 2026, month: 12, day: 25 });
});

test("kalendář je viditelný jen 1.–26. prosince a uvádí skutečné prosincové datum", () => {
  assert.deepEqual(adventWindow(new Date("2026-11-30T12:00:00Z")), { active: false });
  assert.deepEqual(adventWindow(new Date("2026-12-03T12:00:00Z")), { active: true, year: 2026, today: 3 });
  assert.deepEqual(adventWindow(new Date("2026-12-24T23:00:00Z")), { active: true, year: 2026, today: 25 });
  assert.deepEqual(adventWindow(new Date("2026-12-26T12:00:00Z")), { active: true, year: 2026, today: 26 });
  assert.deepEqual(adventWindow(new Date("2026-12-27T12:00:00Z")), { active: false });
});

test("otevřená okénka se čtou jen z platných zdrojů daného roku", () => {
  const sources = ["advent:2026:3", "advent:2026:1", "advent:2026:3", "advent:2025:9", "advent:2026:25", "advent:2026:x", "quest:learn"];
  assert.deepEqual(openedDays(sources, 2026), [1, 3]);
});

test("otevřít jde jen okénko odpovídající dnešnímu datu", () => {
  assert.equal(canOpenDoor(1, 1), true);
  assert.equal(canOpenDoor(3, 3), true);
  assert.equal(canOpenDoor(2, 3), false);
  assert.equal(canOpenDoor(4, 3), false);
  assert.equal(canOpenDoor(0, 3), false);
  assert.equal(canOpenDoor("3", 3), false);
  assert.equal(canOpenDoor(2.5, 3), false);
  assert.equal(canOpenDoor(24, adventClock(new Date("2026-12-24T22:59:59.999Z")).day), true);
  assert.equal(canOpenDoor(24, adventClock(new Date("2026-12-24T23:00:00Z")).day), false);
  assert.equal(canOpenDoor(24, 26), false);
  assert.equal(canOpenDoor(25, 25), false);
});

test("obnovení kalendáře je načasované na půlnoc v Praze", () => {
  assert.equal(adventMsToMidnight(new Date("2026-12-08T22:59:59.999Z")), 1);
  assert.equal(adventMsToMidnight(new Date("2026-12-08T23:00:00Z")), 86_400_000);
});
