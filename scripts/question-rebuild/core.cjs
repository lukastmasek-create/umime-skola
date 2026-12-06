"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT = path.resolve(__dirname, "../..");
const SUBJECTS = new Set(["CESTINA","LITERATURA","ANGLICTINA","NEMCINA","RUSTINA","MATEMATIKA","DEJEPIS","ZEMEPIS","PRIRODOPIS","FYZIKA","CHEMIE","OBCANKA","HUDEBKA","FRANCOUZSTINA","SPANELSTINA"]);
const CATEGORIES = new Set(["ZAKLADNI","STREDNI","PRIJIMACKY","MATURITA"]);
const DEFECTS = new Set(["GRAMMAR_ERROR","SEMANTIC_NONSENSE","AMBIGUOUS_PROMPT","MULTIPLE_CORRECT_ANSWERS","NO_CORRECT_ANSWER","INCORRECT_EXPLANATION","FACTUAL_ERROR","UNNATURAL_LANGUAGE","BROKEN_FILL_IN","IRRELEVANT_DISTRACTORS","DUPLICATE_CONCEPT","WRONG_DIFFICULTY","CURRICULUM_MISMATCH","MISSING_CONTEXT","LOW_EDUCATIONAL_VALUE","GENERATOR_DEFECT","INVALID_STRUCTURE","REVIEW_TEMPLATE_FAMILY","EQUIVALENT_NUMERIC_OPTIONS","DUPLICATE_PROMPT","MATH_MISMATCH","PLACEHOLDER"]);
const sha = value => crypto.createHash("sha256").update(JSON.stringify(value)).digest("hex");
const norm = value => String(value).normalize("NFC").trim().replace(/\s+/gu," ").toLocaleLowerCase("cs");
const nonempty = value => typeof value === "string" && value.trim().length > 0;
const rel = p => path.relative(ROOT,p).split(path.sep).join("/");
const list = p => fs.existsSync(p) ? fs.readdirSync(p).filter(f => f.endsWith(".cjs")).sort() : [];

function seededRandom(seed) {
  // The SQL builder uses this exact shuffle. Do not change for existing IDs.
  let h = 1779033703 ^ seed.length;
  for (let i=0;i<seed.length;i++) {
    h = Math.imul(h ^ seed.charCodeAt(i),3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16),2246822507);
    h = Math.imul(h ^ (h >>> 13),3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function dbContent(record,row=record.row) {
  const [difficulty,prompt,correct,wrong,explanation] = row;
  const options = [correct,...wrong];
  const rand = seededRandom(record.slug+":"+record.index);
  for (let i=options.length-1;i>0;i--) {
    const j = Math.floor(rand()*(i+1));
    [options[i],options[j]] = [options[j],options[i]];
  }
  return {id:record.id,prompt,options,correctIndex:options.indexOf(correct),explanation,difficulty,
    answers:[],hint:null,order:record.index,courseId:"c_"+record.slug,levelId:null};
}
function orderedDb(row) {
  return {id:row.id,prompt:row.prompt,options:row.options,correctIndex:row.correctIndex,explanation:row.explanation,
    difficulty:row.difficulty,answers:row.answers,hint:row.hint,order:row.order,courseId:row.courseId,levelId:row.levelId};
}

function gcd(a,b) { a=a<0n?-a:a; b=b<0n?-b:b; while(b){[a,b]=[b,a%b]} return a||1n; }
function rat(a,b) {
  if(b===0n)return null;
  if(b<0n){a=-a;b=-b}
  const g=gcd(a,b);return [a/g,b/g];
}
function numberValue(value) {
  const s=String(value).trim().replace(/−/g,"-").replace(/\u00a0|\u202f/g," ");
  if(s.length>80)return null;
  let m=s.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/u);
  if(m)return rat(BigInt(m[1]),BigInt(m[2]));
  m=s.match(/^([+-]?)(\d+(?: \d{3})*)(?:[,.](\d+))?$/u);
  if(!m)return null;
  const d=m[3]||"";
  return rat(BigInt((m[1]==="-"?"-":"")+m[2].replace(/ /g,"")+d),10n**BigInt(d.length));
}
const sameRat=(a,b)=>a!==null&&b!==null&&a[0]===b[0]&&a[1]===b[1];
function arithmetic(prompt) {
  const m=String(prompt).match(/^Kolik je (.+?)\s+([+−\-·×:])\s+(.+?)\?$/u);
  if(!m)return null;
  const a=numberValue(m[1]),b=numberValue(m[3]);
  if(!a||!b)return null;
  switch(m[2]){
    case "+":return rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
    case "-":case "−":return rat(a[0]*b[1]-b[0]*a[1],a[1]*b[1]);
    case "·":case "×":return rat(a[0]*b[0],a[1]*b[1]);
    case ":":return rat(a[0]*b[1],a[1]*b[0]);
    default:return null;
  }
}

function structural(row) {
  if(!Array.isArray(row)||row.length!==5)return ["INVALID_STRUCTURE"];
  const [d,p,c,w,e]=row;
  const issues=[];
  if(!Number.isInteger(d)||d<1||d>5||![p,c,e].every(nonempty)||!Array.isArray(w)||w.length!==3||!w.every(nonempty))
    return ["INVALID_STRUCTURE"];
  const opts=[c,...w];
  if(new Set(opts.map(x=>x.normalize("NFC").trim().replace(/\s+/gu," "))).size!==4)issues.push("MULTIPLE_CORRECT_ANSWERS");
  // For spelling exercises capitalization can be meaningful; an editorial review can distinguish it.
  if(/\(rozšíření \d+\)|\(jinak formulováno\)|^Kurz „.*“/iu.test(p)||p.includes("___"))issues.push("PLACEHOLDER");
  if(/^Patří pojem „.+“ k popisu „.+“\?|^Je odpověď „.+“ správná na otázku|^Je překlad „.+“ → .+ správný\?/iu.test(p))issues.push("GENERATOR_DEFECT");
  if(/^(?:Doplň slovo do věty|Které slovo patří do věty)/iu.test(p)&&!/(?:_{1,2}|…|\.{2,}|\[\s*\])/u.test(p))issues.push("BROKEN_FILL_IN");
  const values=opts.map(numberValue);
  if(values[0]&&values.slice(1).some(v=>sameRat(values[0],v)))issues.push("EQUIVALENT_NUMERIC_OPTIONS");
  const expected=arithmetic(p);
  if(expected){
    if(!sameRat(expected,values[0]))issues.push("MATH_MISMATCH");
    if(values.slice(1).some(v=>sameRat(expected,v)))issues.push("MULTIPLE_CORRECT_ANSWERS");
  }
  return [...new Set(issues)];
}
function flags(row) {
  const issues=structural(row);
  if(issues.includes("INVALID_STRUCTURE"))return issues;
  const [,p,c,w,e]=row;
  if(new Set([c,...w].map(norm)).size!==4)issues.push("AMBIGUOUS_PROMPT");
  if(/^(?:Co vyjadřuje slovo|Co znamená pojem|Které tvrzení platí pro|Jak bys popsal|Co označuje výraz|Jak se nazývá jev|Vyber správný popis pojmu|K čemu se vztahuje pojem|Co si představit pod pojmem|Vyber správnou odpověď\.|Která odpověď je správná\?|Rozhodni a vyber:)/iu.test(p))
    issues.push("REVIEW_TEMPLATE_FAMILY");
  if(/^Odpověď:\s*/iu.test(e)||norm(e)===norm(c)||norm(e)===norm(c+".")||/^Správně:\s*.+\.\.$/iu.test(e))
    issues.push("LOW_EDUCATIONAL_VALUE");
  return [...new Set(issues)];
}
function conceptKey(row) {
  if(!Array.isArray(row)||!nonempty(row[1])||!nonempty(row[2]))return null;
  const p=norm(row[1]).replace(/^(?:co je|co znamená(?: pojem)?|co označuje výraz|jak bys popsal|které tvrzení platí pro|vyber správný popis pojmu|k čemu se vztahuje pojem|co si představit pod pojmem)\s+/u,"").replace(/[?.]$/u,"");
  return p!==norm(row[1])&&p.length>0&&p.length<100 ? p+"|"+norm(row[2]):null;
}
function inventory() {
  const content=path.join(ROOT,"prisma/content"),extra=path.join(ROOT,"prisma/content-extra");
  for(const key of Object.keys(require.cache)) if(key.startsWith(content+path.sep)||key.startsWith(extra+path.sep))delete require.cache[key];
  const records=[],courses=[],seenSlugs=new Set(),seenIds=new Set(),files=list(content);
  if(!files.length)throw Error("No canonical course files found");
  for(const file of files){
    const full=path.join(content,file),data=require(full),stem=file.slice(0,-4),extDir=path.join(extra,stem),extras=new Map();
    if(!SUBJECTS.has(data.subject)||!Array.isArray(data.courses))throw Error("Invalid dataset: "+file);
    for(const part of list(extDir)){
      const p=path.join(extDir,part),entry=require(p).extra;
      if(!entry||typeof entry!=="object")throw Error("Invalid extra: "+rel(p));
      for(const [slug,rows] of Object.entries(entry)){
        if(!Array.isArray(rows))throw Error("Invalid rows: "+rel(p)+" / "+slug);
        const arr=extras.get(slug)||[];
        for(const [localIndex,row] of rows.entries())arr.push({source:rel(p),localIndex,row});
        extras.set(slug,arr);
      }
    }
    const slugs=new Set(data.courses.map(c=>c.slug));
    for(const slug of extras.keys())if(!slugs.has(slug))throw Error("Orphan extras: "+file+" / "+slug);
    for(const course of data.courses){
      const slug=course.slug,subject=course.subject||data.subject,category=data.category||"ZAKLADNI",grade=course.grade??null;
      if(!/^[a-z0-9-]+$/.test(slug)||seenSlugs.has(slug)||!SUBJECTS.has(subject)||!CATEGORIES.has(category)||!Array.isArray(course.qs)||!(grade===null&&category!=="ZAKLADNI")&&(!Number.isInteger(grade)||grade<1||grade>9))
        throw Error("Invalid course mapping: "+file+" / "+slug);
      seenSlugs.add(slug);
      const base=course.qs.map((row,localIndex)=>({source:rel(full),localIndex,row}));
      const rows=base.concat(extras.get(slug)||[]);
      const promptKeys=new Map(),concepts=new Map(),counts=[0,0,0,0,0];
      for(const [index,entry] of rows.entries()){
        const id="q_"+slug+"_"+index;
        if(seenIds.has(id))throw Error("Duplicate question ID "+id);
        seenIds.add(id);
        const item={id,slug,index,subject,category,grade,title:course.title,description:course.desc,section:course.section,source:entry.source,localIndex:entry.localIndex,row:entry.row,hash:sha(entry.row),flags:flags(entry.row)};
        if(Number.isInteger(entry.row?.[0])&&entry.row[0]>=1&&entry.row[0]<=5)counts[entry.row[0]-1]++;
        if(nonempty(entry.row?.[1])){
          const p=norm(entry.row[1]),prev=promptKeys.get(p);
          if(prev){item.flags.push("DUPLICATE_PROMPT");if(!prev.flags.includes("DUPLICATE_PROMPT"))prev.flags.push("DUPLICATE_PROMPT")}
          else promptKeys.set(p,item);
        }
        const ck=conceptKey(entry.row);
        if(ck){
          const prev=concepts.get(ck);
          if(prev){item.flags.push("DUPLICATE_CONCEPT");if(!prev.flags.includes("DUPLICATE_CONCEPT"))prev.flags.push("DUPLICATE_CONCEPT")}
          else concepts.set(ck,item);
        }
        records.push(item);
      }
      courses.push({slug,subject,category,grade,title:course.title,count:rows.length,difficulty:counts});
    }
  }
  return {records,courses};
}

function reviewValid(item,review) {
  if(!review||review.id!==item.id||!Array.isArray(review.before)||review.originalHash!==sha(review.before))throw Error("Invalid original fingerprint: "+item.id);
  if(item.hash!==review.originalHash&&(!Array.isArray(review.after)||item.hash!==sha(review.after)))throw Error("Source changed since review: "+item.id);
  if(!Array.isArray(review.defects)||review.defects.some(d=>!DEFECTS.has(d)))throw Error("Invalid defect classification: "+item.id);
  if(!nonempty(review.author)||!nonempty(review.reviewer)||norm(review.author)===norm(review.reviewer))throw Error("Independent author and reviewer required: "+item.id);
  if(!["approved","rejected","needs_review"].includes(review.status)||!nonempty(review.reviewReason))throw Error("Missing review decision: "+item.id);
  if(review.status!=="approved")return;
  if(!Array.isArray(review.after)||structural(review.after).length)throw Error("Replacement fails deterministic gate: "+item.id+" "+structural(review.after).join(","));
  if(!nonempty(review.objective)||!nonempty(review.curriculumReason)||!nonempty(review.difficultyReason))throw Error("Missing curriculum/difficulty rationale: "+item.id);
  if(!Array.isArray(review.optionTruth)||JSON.stringify(review.optionTruth)!=="[true,false,false,false]"||!Array.isArray(review.optionReasons)||review.optionReasons.length!==4||!review.optionReasons.every(nonempty))
    throw Error("Independent verification of all four options required: "+item.id);
  if(!Array.isArray(review.evidence)||!review.evidence.length||!review.evidence.every(nonempty))throw Error("Missing evidence: "+item.id);
  if(/^Odpověď:\s*/iu.test(review.after[4])||norm(review.after[4])===norm(review.after[2]))throw Error("Explanation must teach, not just echo answer: "+item.id);
}
function writeAtomic(file,writer){
  fs.mkdirSync(path.dirname(file),{recursive:true});
  const temp=file+".tmp-"+crypto.randomUUID();
  const fd=fs.openSync(temp,"wx",0o600);
  try{
    writer(fd);fs.fsyncSync(fd);fs.closeSync(fd);fs.renameSync(temp,file);
  }catch(e){try{fs.closeSync(fd)}catch{}try{fs.unlinkSync(temp)}catch{}throw e}
}
function writeJson(file,obj){writeAtomic(file,fd=>fs.writeSync(fd,JSON.stringify(obj,null,2)+"\n"))}
function writeLines(file,rows){writeAtomic(file,fd=>{for(const r of rows)fs.writeSync(fd,JSON.stringify(r)+"\n")})}
function readLines(file){return fs.existsSync(file)?fs.readFileSync(file,"utf8").split(/\r?\n/u).filter(Boolean).map(s=>JSON.parse(s)):[]}
function readJson(file){return JSON.parse(fs.readFileSync(file,"utf8"))}
function exclusiveJson(file,obj){
  fs.mkdirSync(path.dirname(file),{recursive:true});
  const fd=fs.openSync(file,"wx",0o600);
  try{fs.writeFileSync(fd,JSON.stringify(obj,null,2)+"\n");fs.fsyncSync(fd)}finally{fs.closeSync(fd)}
}

module.exports={ROOT,SUBJECTS,DEFECTS,sha,norm,numberValue,arithmetic,structural,flags,inventory,dbContent,orderedDb,reviewValid,writeJson,writeLines,readLines,readJson,exclusiveJson};
