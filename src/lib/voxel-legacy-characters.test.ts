import assert from "node:assert/strict";
import test from "node:test";
import {AVATARS} from "./avatars.ts";
import {buildAvatarFigure,buildFormModel,formKey,getAvatarForms,getProfileAvatarForms} from "./voxel-forms.ts";
import {LEGACY_CHARACTER_IDS,legacyEvolutionForms,legacyEvolutionSpec,legacyGraph} from "./voxel-legacy-characters.ts";
import {withEvolvedCosmetics} from "./voxel-evolved-cosmetics.ts";
import {EMPTY_CUSTOM} from "./avatar-custom.ts";
test("all original catalog identities receive detailed remodels and four preview evolution forms",()=>{
  const roster=new Map(AVATARS.map(a=>[a.id,a]));
  assert.deepEqual([...LEGACY_CHARACTER_IDS].sort(),[...roster.keys()].sort());
  const keys=new Set<string>();
  for(const id of LEGACY_CHARACTER_IDS){
    const avatar=roster.get(id)!;
    const model=buildAvatarFigure({...avatar,remodel:true});
    assert.ok(model.cells.length>1000,id);
    assert.ok(model.cells.every(c=>[c.x,c.y,c.z,c.t??1].every(Number.isFinite)),id);
    assert.ok(Object.values(model.parts).some(p=>p.anim),id);
    const forms=legacyEvolutionForms(id);
    assert.equal(forms.length,4,id);
    assert.ok(!getAvatarForms(id)?.some(f=>f.options?.legacy),id);
    const full=getProfileAvatarForms(id),graph=legacyGraph(id,full)!;
    assert.ok(graph);
    for(const node of graph)for(const edge of node.next)assert.ok(graph.find(n=>n.id===edge)?.next.includes(node.id),node.id);
    for(const form of forms){assert.ok(legacyEvolutionSpec(form)?.name);const key=formKey(form);assert.ok(!keys.has(key));keys.add(key);}
  }
  assert.equal(keys.size,268);
});
test("owned accessories and frame produce a different destination cache key and actual voxel parts",()=>{
  const original=legacyEvolutionForms("robot")[0];
  const [decorated]=withEvolvedCosmetics([original],{...EMPTY_CUSTOM,worn:["antenna-helmet","leaf-wreath"],pattern:"stripes",patternColor:"#b3f3ff"},"gold");
  assert.notEqual(formKey(original),formKey(decorated));
  const model=buildFormModel(decorated,true);
  assert.ok(model.parts["cosmetic-antenna-helmet"]);
  assert.ok(model.parts["cosmetic-leaf-wreath"]);
  assert.ok(model.parts["cosmetic-frame-aura"]);
  assert.equal(original.options?.cosmetics,undefined);
});
