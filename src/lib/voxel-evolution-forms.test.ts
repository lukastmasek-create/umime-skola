import assert from "node:assert/strict";
import test from "node:test";
import { EVOLUTION_CHARACTER_IDS } from "./voxel-evolution-characters.ts";
import { EVOLUTION_FORM_IDS, EVOLUTION_FORM_SPECS, evolutionFormKind, evolutionPreviewTraits, evolutionShowcaseForms } from "./voxel-evolution-forms.ts";
import { buildAvatarFigure, buildFormModel, getProfileAvatarForms, getAvatarForms, formKey } from "./voxel-forms.ts";
import { branchVariantSpec, evolutionPreviewGraph } from "./voxel-evolution-branches.ts";
import { themedVehicleSpec } from "./voxel-companion-vehicles.ts";

test("evolution roster has one unique authored destination per character and keeps race vehicles", () => {
  assert.equal(EVOLUTION_FORM_IDS.length, 15);
  for (const id of EVOLUTION_CHARACTER_IDS) {
    const kind = evolutionFormKind(id);
    const forms = evolutionShowcaseForms(id);
    assert.equal(forms[0].kind, kind);
    assert.equal(forms.length, 8);
    assert.equal(getAvatarForms(id)?.length, 2);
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

test("each new character has three unique animated themed vehicles and stable cache keys", () => {
  const keys = new Set<string>();
  const signatures = new Set<string>();
  for (const id of EVOLUTION_CHARACTER_IDS) {
    const forms = evolutionShowcaseForms(id).slice(2,5);
    assert.deepEqual(forms.map(f => f.kind), ["car","ship","plane"]);
    for (const form of forms) {
      assert.equal(form.options?.vehicleTheme,id);
      assert.ok(themedVehicleSpec(form)?.name);
      const key=formKey(form);
      assert.ok(!keys.has(key));keys.add(key);
      const model=buildFormModel(form,true);
      assert.ok(model.cells.length>1000,key);
      assert.ok(model.cells.every(c=>[c.x,c.y,c.z,c.t??1].every(Number.isFinite)),key);
      assert.ok(Object.values(model.parts).some(p=>p.anim),key);
      assert.ok(model.emitters.length>0,key);
      const signature=model.cells.map(c=>[c.x,c.y,c.z,c.p].join(",")).sort().join(";");
      assert.ok(!signatures.has(signature),key);signatures.add(signature);
    }
  }
  assert.equal(keys.size,45);
});

test("preview evolution graphs have two reversible paths, unique form keys and authored alternate geometry",()=>{
  for(const id of EVOLUTION_CHARACTER_IDS){
    const forms=evolutionShowcaseForms(id),nodes=evolutionPreviewGraph(id,forms);
    assert.equal(nodes.length,9,id);
    assert.equal(new Set(nodes.map(n=>n.id)).size,nodes.length,id);
    for(const n of nodes){assert.equal(n.requires,"preview");for(const next of n.next){const target=nodes.find(x=>x.id===next);assert.ok(target?.next.includes(n.id),n.id);}}
    assert.equal(new Set(forms.map(formKey)).size,forms.length,id);
    const signatures=new Set<string>();
    for(const form of [forms[0],...forms.slice(5)]){
      const model=buildFormModel(form,true);
      assert.ok(model.cells.length>1000,id);
      assert.ok(model.cells.every(c=>[c.x,c.y,c.z,c.t??1].every(Number.isFinite)),id);
      assert.ok(model.cells.every(c=>!c.p||Object.hasOwn(model.parts,c.p)),id);
      const signature=model.cells.map(c=>[c.x,c.y,c.z].join(",")).sort().join(";");
      assert.ok(!signatures.has(signature),id);signatures.add(signature);
      if(form.options?.branch){const spec=branchVariantSpec(form);assert.ok(spec?.name);assert.ok(spec.duration>=2.4);if(form.options.branch!=="alternate")assert.ok(spec.duration>=3);}
    }
  }
});
