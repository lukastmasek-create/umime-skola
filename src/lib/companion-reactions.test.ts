import assert from "node:assert/strict";
import test from "node:test";
import {INITIAL_COMPANION,nextCompanionCue,clapsFor,canInterruptCompanion,confirmedProgressCue,confirmedRewardCue,progressActionCue} from "./companion-reactions.ts";
test("three correct answers trigger a streak; a wrong answer resets it",()=>{
  let state=INITIAL_COMPANION;
  for(let i=0;i<3;i++)state=nextCompanionCue(state,"correct");
  assert.equal(state.kind,"streak");assert.equal(state.streak,3);assert.equal(state.sequence,3);
  state=nextCompanionCue(state,"incorrect");assert.equal(state.streak,0);assert.equal(clapsFor(state.kind),0);
  state=nextCompanionCue(state,"correct");assert.equal(state.kind,"correct");assert.equal(state.sequence,5);
});
test("completion and hints do not fabricate additional correct answers",()=>{
  const state=nextCompanionCue(INITIAL_COMPANION,"correct");
  assert.equal(nextCompanionCue(state,"hint").streak,1);
  assert.equal(nextCompanionCue(state,"complete").streak,1);
  assert.equal(nextCompanionCue(state,"start").streak,0);
  assert.equal(clapsFor("complete"),3);
});

test("reward feedback requires a positive confirmed gain; no historical unlock replay",()=>{
  assert.equal(confirmedRewardCue("achievement:first",0),null);
  assert.equal(confirmedRewardCue("achievement:first",NaN),null);
  assert.equal(confirmedRewardCue("achievement:first","10"),null);
  assert.deepEqual(confirmedRewardCue("achievement:first",10),{event:"achievement",id:"claim:achievement:first"});
  assert.deepEqual(confirmedRewardCue("quest:daily",5),{event:"reward",id:"claim:quest:daily"});
  assert.equal(confirmedProgressCue(null,{achievements:[{id:"a",done:true}]}),null);
  assert.equal(confirmedProgressCue({achievements:[{id:"a",done:true}]},{achievements:[{id:"a",done:true},{id:"b",done:true}]}),null);
});
test("new confirmed achievements take priority over a generic reward and hints cannot interrupt results",()=>{
  const before={achievements:[{id:"a",done:false}],milestones:[{id:"m",reached:false}]};
  const after={achievements:[{id:"a",done:true}],milestones:[{id:"m",reached:true}]};
  assert.deepEqual(progressActionCue(before,after,"quest:daily",10),{event:"achievement",id:"earned-achievement:a"});
  assert.deepEqual(confirmedProgressCue(before,{...after,achievements:before.achievements}),{event:"milestone",id:"reached-milestone:m"});
  assert.equal(canInterruptCompanion("correct","hint"),false);
  assert.equal(canInterruptCompanion("achievement","hint"),false);
  assert.equal(canInterruptCompanion("hint","incorrect"),true);
  assert.equal(nextCompanionCue(nextCompanionCue(INITIAL_COMPANION,"correct"),"reward").streak,1);
});
