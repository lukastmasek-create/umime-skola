import test from "node:test";
import assert from "node:assert/strict";
import { applyOp, changedCustomIds, conflictingFields, diffAppearance, hasChanges, type Appearance } from "./appearance-draft.ts";

const base: Appearance = { avatar: "robot", title: "novacek", frame: null, banner: null, custom: {}, transition: "auto" };

test("beze změn není co ukládat", () => {
  assert.equal(hasChanges(base, { ...base }), false);
  assert.deepEqual(diffAppearance(base, { ...base, custom: { robot: { colors: {}, hidden: [], worn: [], pattern: "none", patternColor: "#ffffff" } } }), []);
});

test("změny se řadí: avatar, titul, rámeček, pozadí, barvy, efekt", () => {
  const draft: Appearance = {
    avatar: "cat", title: "mistr", frame: "gold", banner: "forest",
    custom: { cat: { colors: { body: "#ff5d73" }, hidden: [], worn: [], pattern: "none", patternColor: "#ffffff" } },
    transition: "spiral",
  };
  assert.deepEqual(diffAppearance(base, draft).map((o) => o.key), ["avatar", "title", "frame", "banner", "custom:cat", "transition"]);
});

test("zrušení rámečku a pozadí se pošle jako null, titul se zrušit nedá", () => {
  const withLook: Appearance = { ...base, frame: "gold", banner: "forest" };
  const ops = diffAppearance(withLook, { ...withLook, frame: null, banner: null, title: null });
  assert.deepEqual(ops.map((o) => o.body), [{ frame: null }, { banner: null }]);
});

test("úpravy se porovnávají po normalizaci (velká písmena, neplatné barvy)", () => {
  const a: Appearance = { ...base, custom: { robot: { colors: { head: "#FF5D73" }, hidden: [], worn: [], pattern: "none", patternColor: "#ffffff" } } };
  const b: Appearance = { ...base, custom: { robot: { colors: { head: "#ff5d73" }, hidden: [], worn: [], pattern: "none", patternColor: "#ffffff" } } };
  assert.deepEqual(changedCustomIds(a, b), []);
});

test("konflikt: cizí změna téže věci se ohlásí, cizí změna jiné věci ne", () => {
  const draft: Appearance = { ...base, frame: "gold" };
  assert.deepEqual(conflictingFields(base, { ...base, frame: "neon" }, draft), ["frame"]);
  assert.deepEqual(conflictingFields(base, { ...base, banner: "snow" }, draft), []);
});

test("applyOp přenese jen uložený krok", () => {
  const draft: Appearance = { ...base, frame: "gold", banner: "forest" };
  const [first] = diffAppearance(base, draft);
  assert.deepEqual(applyOp(base, first, draft), { ...base, frame: "gold" });
});
