"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const B=require("./bulk.cjs");
const C=require("./core.cjs");
const row=[1,"Kolik je 1 + 1?","2",["1","3","4"],"Jeden a jeden jsou dva."];
const record={id:"q_math_0",slug:"math",subject:"MATEMATIKA",grade:1,category:"ZAKLADNI",title:"Sčítání",description:"Sčítání",section:"Čísla",row,hash:C.sha(row),flags:[]};
const proposal={id:record.id,prompt:"Kolik je 2 + 3?",correct:"5",wrong:["4","6","1"],explanation:"Dvě a tři jsou dohromady pět.",objective:"Sčítání",defects:[],reason:"Nový příklad.",requiresExternalEvidence:false};
function response(items,id="resp_a",model="model-a"){return {status:"completed",id,model,output:[{type:"message",content:[{type:"output_text",text:JSON.stringify({items})}]}]}}
test("blind review excludes the answer key and author explanation",()=>{
  const candidate=B.blindCandidate(record,proposal),body=B.reviewerRequest([candidate],"review-model",16000);
  const input=JSON.parse(body.input).items[0];
  assert.deepEqual(new Set(input.options),new Set(["5","4","6","1"]));
  assert.equal(input.correct,undefined);assert.equal(input.explanation,undefined);assert.equal(input.row,undefined);
});
test("reject incomplete, duplicated or unknown response IDs",()=>{
  const manifest=[{custom_id:"author-000000",ids:[record.id]}];
  const valid={custom_id:"author-000000",response:{status_code:200,body:response([proposal])}};
  assert.equal(B.decodeBatch([valid],manifest).results.size,1);
  assert.throws(()=>B.decodeBatch([valid,valid],manifest),/duplicate/);
  const empty={...valid,response:{status_code:200,body:response([])}};
  assert.equal(B.decodeBatch([empty],manifest).results.size,0);
  assert.equal(B.decodeBatch([],manifest).failures.length,1);
});
test("recalculate and reject mathematically incorrect or ambiguous drafts",()=>{
  assert.equal(B.proposalIssue(record,proposal),null);
  assert.match(B.proposalIssue(record,{...proposal,correct:"6",wrong:["5","4","1"]}),/MATH_MISMATCH/);
  assert.match(B.proposalIssue(record,{...proposal,requiresExternalEvidence:true}),/evidence/);
});
test("blind review remaps truth and uses independent explanation",()=>{
  const candidate=B.blindCandidate(record,proposal),v={id:record.id,decision:"approved",optionTruth:candidate.order.map(i=>i===0),optionReasons:candidate.order.map(i=>"Reason "+i),
    explanation:"Pět vznikne sečtením dvou a tří.",objective:"Sčítání",curriculumReason:"První třída.",difficultyReason:"Základní výpočet.",evidence:["2 + 3 = 5"],reason:"Independent computation.",requiresExternalEvidence:false};
  const author={item:proposal,model:"author-model",responseId:"resp_a"},reviewer={item:v,model:"review-model",responseId:"resp_b"};
  const e=B.eventFrom(candidate,author,reviewer);
  assert.equal(e.status,"approved");assert.deepEqual(e.optionTruth,[true,false,false,false]);assert.equal(e.after[4],v.explanation);assert.equal(e.humanVerified,false);
  assert.throws(()=>B.eventFrom(candidate,author,{...reviewer,responseId:"resp_a"}),/separate/);
  assert.equal(B.eventFrom(candidate,author,{...reviewer,item:{...v,optionTruth:[true,true,false,false]}}).status,"needs_review");
});
test("all subjects and unflagged rows remain in the queue, retries bounded",()=>{
  const second={...record,id:"q_math_1",flags:["GENERATOR_DEFECT"]},third={...record,id:"q_math_2"};
  const s=B.selectRecords([record,second,third],new Map(),{[third.id]:3},100);
  assert.deepEqual(s.selected.map(x=>x.id),[second.id,record.id]);assert.equal(s.blocked.length,1);
});
