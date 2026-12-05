import assert from "node:assert/strict";
import test from "node:test";
import { EVOLUTION_CHARACTER_IDS } from "./voxel-evolution-characters.ts";
import { EVOLUTION_FORM_IDS, EVOLUTION_FORM_SPECS, evolutionFormKind, evolutionPreviewTraits, evolutionShowcaseForms } from "./voxel-evolution-forms.ts";
import { buildAvatarFigure, buildFormModel, getProfileAvatarForms } from "./voxel-forms.ts";

test("evolution roster has one unique authored destination per character and keeps race vehicles", () => {
  assert.equal(EVOLUTION_FORM_IDS.length, 15);
  for (const id of EVOLUTION_CHARACTER_IDS) {
    const kind = evolutionFormKind(id);
    const forms = evolutionShowcaseForms(id);
    assert.equal(forms[0].kind, kind);
    assert.equal(forms.length, 2);
    assert.ok(EVOLUTION_FORM_SPECS[kind].duration > 0);
    assert.deepEqual(getProfileAvatarForms(id).slice(0,3).map(f => f.kind), ["plane", "ship", "car"]);
    for (const model of [buildAvatarFigure(evolutionPreviewTraits(id)), buildFormModel(forms[0], true)]) {
      assert.ok(model.cells.length > 1000, id);
      assert.ok(model.cells.every(c => [c.x, c.y, c.z, c.t ?? 1].every(Number.isFinite)), id);
      assert.ok(Object.values(model.parts).every(p => p.pivot.every(Number.isFinite)), id);
      assert.ok(model.cells.every(c => !c.p || Object.hasOwn(model.parts, c.p)), id);
      assert.ok(model.cells.every(c => /^#[0-9a-f]{6}$/i.test(c.c)), id);
    }
  }
});
