import test from "node:test";
import assert from "node:assert/strict";
import {cinematicPhaseAt,cinematicObserver,cinematicPhaseDuration,CINEMATIC_PHASES,cinematicAccent,type CinematicEvent} from "./character-cinematic.ts";
test("normalized morph time maps monotonically to the six visual phases",()=>{
  assert.equal(cinematicPhaseAt(-1),"anticipation");assert.equal(cinematicPhaseAt(NaN),"anticipation");
  assert.equal(cinematicPhaseAt(1),"recovery");
  let previous=-1;for(let i=0;i<=1000;i++){const n=CINEMATIC_PHASES.indexOf(cinematicPhaseAt(i/1000));assert.ok(n>=previous);previous=n;}
  const total=CINEMATIC_PHASES.reduce((a,p)=>a+cinematicPhaseDuration(p,4),0);assert.ok(Math.abs(total-4)<.001);
});
test("observer deduplicates phases and preserves identity for reverse/skip",()=>{
  const events:CinematicEvent[]=[];const emit=cinematicObserver("robot","base",3,undefined,e=>events.push(e));
  emit("anticipation");emit("anticipation");emit("activation");emit("idle");emit("reveal");emit("idle");
  assert.equal(events.length,3);assert.ok(events.every(e=>e.sequence===events[0].sequence&&e.reverse&&e.theme==="metal"));
  assert.equal(cinematicAccent("robot","bogus"),"#8ce8ff");
});
