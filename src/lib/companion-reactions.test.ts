import assert from "node:assert/strict";
import test from "node:test";
import {INITIAL_COMPANION,nextCompanionCue,clapsFor} from "./companion-reactions.ts";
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
