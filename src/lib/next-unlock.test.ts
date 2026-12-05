import assert from "node:assert/strict";
import { test } from "node:test";
import { nextLevelUnlock } from "./next-unlock.ts";

const names = { cs: "x", en: "x", de: "x", ru: "x", uk: "x", ja: "x", es: "x", fr: "x" };

test("vybere nejnižší vyšší úroveň, avatar má při shodě přednost", () => {
  const avatars = [{ id: "a", unlock: { level: 5 }, names }, { id: "b", unlock: { event: "shop" }, names }];
  const titles = [{ id: "t", unlock: { level: 5 }, names }, { id: "t2", unlock: { level: 3 }, names }];
  assert.deepEqual(nextLevelUnlock(1, avatars, titles)?.id, "t2");
  assert.deepEqual(nextLevelUnlock(3, avatars, titles)?.id, "a");
});

test("událostní věci se nepočítají a bez další věci je null", () => {
  const avatars = [{ id: "b", unlock: { event: "shop" }, names }];
  assert.equal(nextLevelUnlock(1, avatars, []), null);
  assert.equal(nextLevelUnlock(99, [{ id: "a", unlock: { level: 5 }, names }], []), null);
});

test("skutečná data: úroveň 1 má další odměnu vyšší úrovně", () => {
  const n = nextLevelUnlock(1);
  assert.ok(n && n.level > 1);
});
