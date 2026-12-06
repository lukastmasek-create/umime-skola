"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const {sha,structural,flags,numberValue,arithmetic,reviewValid,dbContent}=require("./core.cjs");
const row=(p,c,w,e="Vysvětlení pravidla a jeho použití.")=>[1,p,c,w,e];
test("reject legacy arbitrary concept matching",()=>assert.ok(structural(row("Patří pojem „obálka“ k popisu „vydává knihy“?","Ne, patří k popisu „vnější strana knihy“.",["Ano, patří.","Ne, patří k popisu „oddíl knihy“.","Ne, patří k popisu „nakreslil obrázky v knize“."])).includes("GENERATOR_DEFECT")));
test("reject fill-in with no gap",()=>assert.ok(structural(row("Doplň slovo do věty: V lese jsme sbírali sledě.","sledě",["houby","plody","listy"])).includes("BROKEN_FILL_IN")));
test("detect exact equivalent fractions and independently calculate arithmetic",()=>{
  assert.deepEqual(numberValue("2/4"),numberValue("0,5"));
  assert.deepEqual(arithmetic("Kolik je 3/4 − 1/4?"),[1n,2n]);
  assert.ok(structural(row("Kolik je 3/4 − 1/4?","2/4",["1/2","3/4","1/4"])).includes("EQUIVALENT_NUMERIC_OPTIONS"));
  assert.ok(structural(row("Kolik je 3/4 − 1/4?","3/4",["1/2","1/4","0"])).includes("MATH_MISMATCH"));
});
test("definition is not automatically rejected",()=>assert.deepEqual(structural(row("Co je to rytmus?","Časové uspořádání tónů a pomlk.",["Rychlost hudby.","Výška tónu.","Hlasitost hudby."])),[]));
test("generic templates are flags rather than semantic proof",()=>assert.ok(flags(row("Které tvrzení platí pro čert?","Pohádková bytost.",["Rostlina.","Nástroj.","Budova."])).includes("REVIEW_TEMPLATE_FAMILY")));
test("stable ID and deterministic option order",()=>{
  const item={id:"q_x_3",slug:"x",index:3,row:row("Otázka?","A",["B","C","D"])};
  const a=dbContent(item),b=dbContent(item);
  assert.deepEqual(a,b);assert.equal(a.options[a.correctIndex],"A");assert.equal(a.id,"q_x_3");
});
test("no self-approval or stale content",()=>{
  const before=row("Otázka?","A",["B","C","D"]),item={id:"q_x_3",row:before,hash:sha(before)};
  const review={id:item.id,before,originalHash:sha(before),after:before,status:"approved",author:"author",reviewer:"author",defects:[],reviewReason:"Reviewed",objective:"Objective",curriculumReason:"Context",difficultyReason:"Level",optionTruth:[true,false,false,false],optionReasons:["a","b","c","d"],evidence:["Reference"]};
  assert.throws(()=>reviewValid(item,review),/Independent/);
  review.reviewer="reviewer";assert.doesNotThrow(()=>reviewValid(item,review));
  assert.throws(()=>reviewValid({...item,hash:"different"},review),/Source changed/);
});
