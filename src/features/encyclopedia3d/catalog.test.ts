import test from "node:test";
import assert from "node:assert/strict";
import { MODEL_DEFS, MODEL_ENTRIES } from "./catalog.ts";
import { searchModels } from "./search.ts";
import { MODEL_TEXT } from "./text.ts";
import { BUILDERS } from "./builders/index.ts";

test("každý model má texty ke všem součástem a naopak", () => {
  assert.equal(MODEL_ENTRIES.length, MODEL_DEFS.length);
  for (const def of MODEL_DEFS) {
    const ids = def.parts.map((p) => p.id).sort();
    assert.deepEqual(Object.keys(MODEL_TEXT[def.id].parts).sort(), ids, def.id);
    for (const t of Object.values(MODEL_TEXT[def.id].parts)) {
      assert.ok(t.name.length > 1 && t.description.length > 20);
    }
    assert.ok(MODEL_TEXT[def.id].accuracy.length > 20, `${def.id}: chybí poznámka o přesnosti`);
  }
});

test("buildery vytvoří přesně díly z katalogu (bez WebGL)", () => {
  for (const def of MODEL_DEFS) {
    const built = BUILDERS[def.id]();
    assert.deepEqual([...built.parts.keys()].sort(), def.parts.map((p) => p.id).sort(), def.id);
    for (const part of built.parts.values()) assert.ok(part.children.length > 0, `${def.id}/${part.name} je prázdný`);
    if (def.animated) assert.equal(typeof built.update, "function", def.id);
  }
});

test("vyhledávání funguje bez diakritiky a v součástech", () => {
  assert.deepEqual(searchModels(MODEL_ENTRIES, "klenba").map((h) => h.model.id), ["katedrala"]);
  assert.ok(searchModels(MODEL_ENTRIES, "mitochondrie")[0].partIds.includes("mitochondrie"));
  assert.ok(searchModels(MODEL_ENTRIES, "JUPITER").some((h) => h.model.id === "slunecni"));
  assert.equal(searchModels(MODEL_ENTRIES, "xyzxyz").length, 0);
  assert.ok(searchModels(MODEL_ENTRIES, "", "biologie").every((h) => h.model.category === "biologie"));
});
