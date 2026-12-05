import test from "node:test";
import assert from "node:assert/strict";
import {appendPeerGesture,isPeerGesture,readPeerGestures,remainingPeerCooldown,visiblePeerGestures,PEER_VISIBLE_MS,PEER_COOLDOWN_MS,type StoredPeerGesture} from "./companion-social.ts";
const now=1_000_000;
const a:StoredPeerGesture={id:"gesture-1",fromId:"a",toId:"b",kind:"high-five",at:now};
const b:StoredPeerGesture={id:"gesture-2",fromId:"b",toId:"c",kind:"wave",at:now};
test("gestures accept only preset kinds and expire on the server",()=>{
  assert.equal(isPeerGesture("cheer"),true);assert.equal(isPeerGesture("arbitrary text"),false);
  assert.deepEqual(readPeerGestures({companionGestures:[a,b,{...a,id:"bad",toId:"a"},{...a,id:"old",at:now-PEER_VISIBLE_MS-1},{...a,id:"future",at:now+1}]},now),[a,b]);
});
test("one current gesture per sender bounds the state; cooldown survives polling",()=>{
  const next={...a,id:"new",kind:"cheer" as const,at:now+PEER_COOLDOWN_MS};
  assert.equal(remainingPeerCooldown([a],"a",now+1),PEER_COOLDOWN_MS-1);
  assert.equal(remainingPeerCooldown([a],"b",now+1),0);
  assert.deepEqual(appendPeerGesture([a,b],next),[b,next]);
});
test("only participants receive a gesture and no extra player fields are serialized",()=>{
  const players=[{id:"a",name:"A",avatar:"robot",token:"private"},{id:"b",name:"B",avatar:"fox",token:"private"},{id:"c",name:"C",avatar:null,token:"private"}];
  const view=visiblePeerGestures([a,b],players,"a");
  assert.equal(view.length,1);assert.deepEqual(view[0].to,{id:"b",name:"B",avatar:"fox"});
  assert.equal(visiblePeerGestures([a,b],players,"c").length,1);
  assert.equal(visiblePeerGestures([a,b],players,"unrelated").length,0);
});
