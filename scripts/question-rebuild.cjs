#!/usr/bin/env node
"use strict";

const fs=require("node:fs");
const path=require("node:path");
const C=require("./question-rebuild/core.cjs");
const {ROOT,sha,norm,inventory,dbContent,orderedDb,reviewValid,writeJson,writeLines,readLines,readJson,exclusiveJson}=C;
const [command,...args]=process.argv.slice(2);
const arg=(name,fallback)=>args.find(x=>x.startsWith("--"+name+"="))?.slice(name.length+3)??fallback;
const has=name=>args.includes("--"+name);
const work=path.resolve(arg("work",path.join(ROOT,".question-rebuild")));
const eventsFile=path.join(work,"reviews.jsonl");
const seedFile=path.join(__dirname,"question-rebuild/seed-proposals.json");
const required=name=>{const value=arg(name);if(!value)throw Error("Missing --"+name+"=...");return value};
const input=name=>path.resolve(required(name));
function eventMap(){
  const m=new Map();
  for(const r of readLines(eventsFile))m.set(r.id,r);
  return m;
}
function state(){
  const data=inventory(),byId=new Map(data.records.map(r=>[r.id,r])),reviews=eventMap();
  return {...data,byId,reviews};
}
function approval(item,review){
  if(!review)return "pending";
  try{reviewValid(item,review)}catch{return "stale"}
  if(review.status!=="approved")return review.status;
  return sha(review.before)===sha(review.after)?"verified_unchanged":"rewritten";
}
function seedMap(data){
  const bySource=new Map(data.records.map(r=>[r.source+"|"+r.slug+"|"+r.localIndex,r]));
  const m=new Map(),conflicts=[];
  for(const seed of readJson(seedFile).proposals){
    const r=bySource.get(seed.source+"|"+seed.slug+"|"+seed.localIndex);
    const rev=r&&data.reviews.get(r.id);
    const reviewedReplacement=rev&&approval(r,rev)==="rewritten"&&rev.originalHash===sha(seed.before)&&r.hash===sha(rev.after);
    if(!r||(r.hash!==sha(seed.before)&&r.hash!==sha(seed.after)&&!reviewedReplacement)){conflicts.push(seed.source+" / "+seed.slug+" / "+seed.localIndex);continue}
    if(m.has(r.id))throw Error("Duplicate seed "+r.id);
    m.set(r.id,{...seed,id:r.id,originalHash:sha(seed.before)});
  }
  return {m,conflicts};
}
function counts(data){
  const subjects={},courseCounts=new Map(),totals={inventory:0,pending:0,stale:0,needs_review:0,rejected:0,rewritten:0,verified_unchanged:0,flagged:0},defects={};
  const make=()=>({inventory:0,pending:0,stale:0,needs_review:0,rejected:0,rewritten:0,verified_unchanged:0,flagged:0,defects:{}});
  for(const r of data.records){
    const subject=subjects[r.subject]||=make(),course=courseCounts.get(r.slug)||make();
    courseCounts.set(r.slug,course);
    const review=data.reviews.get(r.id),status=approval(r,review);
    for(const acc of [totals,subject,course]){
      acc.inventory++;acc[status]++;if(r.flags.length)acc.flagged++;
    }
    for(const flag of new Set([...r.flags,...(review?.defects||[])])){
      defects[flag]=(defects[flag]||0)+1;
      subject.defects[flag]=(subject.defects[flag]||0)+1;
      course.defects[flag]=(course.defects[flag]||0)+1;
    }
  }
  const seeds=seedMap(data);
  const orphanReviews=[...data.reviews.keys()].filter(id=>!data.byId.has(id));
  return {totals,subjects,defects,seedDrafts:seeds.m.size,seedConflicts:seeds.conflicts,orphanReviews,
    courses:data.courses.map(c=>({...c,...courseCounts.get(c.slug)})),complete:totals.inventory===totals.rewritten+totals.verified_unchanged&&!orphanReviews.length};
}
function approvedChanges(data){
  const out=[];
  for(const r of data.records){
    const rev=data.reviews.get(r.id),status=approval(r,rev);
    if(status==="rewritten")out.push({item:r,review:rev});
  }
  return out;
}
function assertNoDuplicatePrompts(data,changes){
  const replacements=new Map(changes.map(x=>[x.item.id,x.review.after]));
  const originals=new Map(),final=new Map();
  for(const r of data.records){
    const base=norm(r.row[1]),next=norm((replacements.get(r.id)||r.row)[1]);
    const old=r.slug+"|"+base,k=r.slug+"|"+next;
    originals.set(old,(originals.get(old)||0)+1);
    const entries=final.get(k)||[];entries.push(r.id);final.set(k,entries);
  }
  for(const [k,ids] of final)if(ids.length>1&&ids.some(id=>replacements.has(id))&&ids.length>(originals.get(k)||0))
    throw Error("Replacement creates duplicate prompt: "+ids.join(","));
}
function accept(data){
  const file=input("file");
  const incoming=file.endsWith(".jsonl")?readLines(file):readJson(file);
  if(!Array.isArray(incoming)||incoming.length===0)throw Error("Expected nonempty review array");
  const seen=new Set(),all=readLines(eventsFile);
  for(const review of incoming){
    if(seen.has(review.id))throw Error("Duplicate review in batch "+review.id);
    seen.add(review.id);
    const item=data.byId.get(review.id);
    if(!item)throw Error("Unknown canonical ID "+review.id);
    reviewValid(item,review);
    const prior=data.reviews.get(item.id);
    if(prior&&prior.originalHash!==review.originalHash)throw Error("Original fingerprint differs from earlier review "+item.id);
    const event={...review,recordedAt:new Date().toISOString()};
    all.push(event);data.reviews.set(item.id,event);
  }
  assertNoDuplicatePrompts(data,approvedChanges(data));
  writeLines(eventsFile,all);
  console.log(JSON.stringify({acceptedEvents:incoming.length,report:counts(data).totals},null,2));
}
function next(data){
  const n=Number(arg("batch","150"));
  if(!Number.isInteger(n)||n<1||n>300)throw Error("--batch must be 1..300");
  const subject=arg("subject"),slug=arg("course");
  if(subject&&!C.SUBJECTS.has(subject))throw Error("Unknown subject");
  const seeds=seedMap(data),attempts=new Map();
  for(const event of readLines(eventsFile))attempts.set(event.id,(attempts.get(event.id)||0)+1);
  const retry=has("retry");
  const eligible=data.records.filter(r=>{
    if((subject&&r.subject!==subject)||(slug&&r.slug!==slug))return false;
    const status=approval(r,data.reviews.get(r.id));
    return retry?["rejected","needs_review"].includes(status)&&(attempts.get(r.id)||0)<3:["pending","stale"].includes(status);
  });
  // Prioritize initial real-source proposals, then high-confidence flags, then every other question.
  eligible.sort((a,b)=>Number(seeds.m.has(b.id))-Number(seeds.m.has(a.id))||Number(b.flags.length>0)-Number(a.flags.length>0));
  const rows=eligible.slice(0,n).map(r=>({...r,proposal:seeds.m.get(r.id)||null,priorReview:data.reviews.get(r.id)||null}));
  const output=path.resolve(arg("out",path.join(work,"next-batch.json")));
  writeJson(output,rows);
  console.log(JSON.stringify({output,exported:rows.length,remaining:eligible.length,seedConflicts:seeds.conflicts},null,2));
}
function materialize(data){
  const changes=approvedChanges(data);
  assertNoDuplicatePrompts(data,changes);
  const pending=changes.filter(x=>x.item.hash!==sha(x.review.after));
  const groups=new Map();
  for(const x of pending){
    const file=path.resolve(ROOT,x.item.source);
    if(!file.startsWith(path.join(ROOT,"prisma")+path.sep))throw Error("Unexpected source path");
    const a=groups.get(file)||[];a.push(x);groups.set(file,a);
  }
  if(!pending.length){console.log("No approved source changes pending.");return}
  // Use the existing TypeScript dev dependency only for parsing CJS literals.
  // Never run arbitrary string expressions or reserialize an entire course file.
  const ts=require("typescript"),edits=new Map();
  const parse=node=>{
    if(ts.isStringLiteral(node)||ts.isNoSubstitutionTemplateLiteral(node))return node.text;
    if(ts.isNumericLiteral(node))return Number(node.text);
    if(ts.isArrayLiteralExpression(node))return node.elements.map(parse);
    throw Error("Not a literal");
  };
  for(const [file,group] of groups){
    const original=fs.readFileSync(file,"utf8"),ast=ts.createSourceFile(file,original,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
    const wanted=new Map();
    for(const x of group){const key=sha(x.review.before);if(wanted.has(key))throw Error("Ambiguous identical original tuple in "+file);wanted.set(key,{x,matches:[]})}
    function visit(node){
      let row=null,call=false;
      try{
        if(ts.isArrayLiteralExpression(node)&&node.elements.length===5)row=parse(node);
        else if(ts.isCallExpression(node)&&ts.isIdentifier(node.expression)&&node.expression.text==="q"&&node.arguments.length===5){row=node.arguments.map(parse);call=true}
      }catch{}
      if(row&&wanted.has(sha(row)))wanted.get(sha(row)).matches.push({node,call});
      ts.forEachChild(node,visit);
    }
    visit(ast);
    const patches=[];
    for(const {x,matches} of wanted.values()){
      if(matches.length!==1)throw Error("Could not uniquely locate literal for "+x.item.id+" ("+matches.length+")");
      const {node,call}=matches[0],row=x.review.after;
      patches.push({start:node.getStart(ast),end:node.getEnd(),text:call?"q("+row.map(v=>JSON.stringify(v)).join(", ")+")":JSON.stringify(row)});
    }
    patches.sort((a,b)=>b.start-a.start);
    let revised=original,last=original.length;
    for(const p of patches){if(p.end>last)throw Error("Overlapping source edits");revised=revised.slice(0,p.start)+p.text+revised.slice(p.end);last=p.start}
    edits.set(file,{original,revised});
  }
  console.log(JSON.stringify({sourceFiles:edits.size,changedQuestions:pending.length,write:has("write")},null,2));
  if(!has("write"))return;
  const backup=input("backup");
  fs.mkdirSync(backup,{recursive:false,mode:0o700});
  for(const [file,{original}] of edits){const dst=path.join(backup,path.relative(ROOT,file));fs.mkdirSync(path.dirname(dst),{recursive:true});fs.writeFileSync(dst,original,{flag:"wx",mode:0o600})}
  const expected=new Map(pending.map(x=>[x.item.id,sha(x.review.after)]));
  try{
    for(const [file,{revised}] of edits)fs.writeFileSync(file,revised);
    const after=inventory();
    if(after.records.length!==data.records.length)throw Error("Question count changed");
    for(let i=0;i<after.records.length;i++){
      const before=data.records[i],now=after.records[i];
      if(now.id!==before.id||now.slug!==before.slug||now.hash!==(expected.get(before.id)||before.hash))throw Error("Unexpected source identity/content change "+before.id);
    }
  }catch(e){for(const [file,{original}] of edits)fs.writeFileSync(file,original);throw e}
  console.log("Verified identical source ID/order/count after materialization. Backup: "+backup);
}
function materializeStatic(data){
  const changes=approvedChanges(data);
  assertNoDuplicatePrompts(data,changes);
  const pending=changes.filter(x=>x.item.hash!==sha(x.review.after)),groups=new Map();
  for(const x of pending){
    const source=x.item.source,file=path.resolve(ROOT,source);
    if(!/^prisma\/content(?:-extra)?\/.+\.cjs$/u.test(source)||!file.startsWith(path.join(ROOT,"prisma")+path.sep))
      throw Error("Unexpected content source "+source);
    const group=groups.get(file)||[];group.push(x);groups.set(file,group);
  }
  if(!groups.size){console.log("No approved source changes pending.");return}
  // A static snapshot preserves evaluated exports, not the original generator
  // implementation. Reject values that JSON cannot faithfully represent.
  function plain(value,seen=new Set()){
    if(value===null||typeof value==="string"||typeof value==="boolean"||typeof value==="number"&&Number.isFinite(value)&&!Object.is(value,-0))return;
    if(typeof value!=="object"||seen.has(value))throw Error("Non-JSON or cyclic export");
    seen.add(value);
    if(Array.isArray(value)){
      if(Object.keys(value).length!==value.length||Reflect.ownKeys(value).length!==value.length+1)throw Error("Sparse or decorated array export");
      for(const v of value)plain(v,seen);
    }else{
      if(Object.getPrototypeOf(value)!==Object.prototype||Reflect.ownKeys(value).length!==Object.keys(value).length)throw Error("Non-plain export");
      for(const k of Object.keys(value)){
        const d=Object.getOwnPropertyDescriptor(value,k);
        if(!d||!("value" in d)||k==="__proto__")throw Error("Unsupported export property");
        plain(d.value,seen);
      }
    }
    seen.delete(value);
  }
  const edits=new Map();
  for(const [file,group] of groups){
    const original=fs.readFileSync(file,"utf8"),value=require(file);
    plain(value);
    const snapshot=JSON.parse(JSON.stringify(value));
    for(const {item,review} of group){
      const rows=item.source.startsWith("prisma/content-extra/")?snapshot.extra?.[item.slug]:snapshot.courses?.find(c=>c.slug===item.slug)?.qs;
      if(!Array.isArray(rows)||sha(rows[item.localIndex])!==review.originalHash)throw Error("Static snapshot source conflict: "+item.id);
      rows[item.localIndex]=review.after;
    }
    const revised="// Canonical evaluated question data; reviewed in-place without changing positional IDs.\nmodule.exports = "+JSON.stringify(snapshot,null,2)+";\n";
    edits.set(file,{original,revised,expected:sha(snapshot)});
  }
  console.log(JSON.stringify({sourceFiles:edits.size,changedQuestions:pending.length,write:has("write"),mode:"static evaluated source"},null,2));
  if(!has("write"))return;
  const backup=input("backup");
  if(backup.startsWith(path.join(ROOT,"prisma")+path.sep))throw Error("Backup must be outside prisma");
  fs.mkdirSync(backup,{recursive:false,mode:0o700});
  for(const [file,{original}] of edits){
    const dst=path.join(backup,path.relative(ROOT,file));
    fs.mkdirSync(path.dirname(dst),{recursive:true});fs.writeFileSync(dst,original,{flag:"wx",mode:0o600});
  }
  const expected=new Map(pending.map(x=>[x.item.id,sha(x.review.after)]));
  try{
    for(const [file,{revised}] of edits)fs.writeFileSync(file,revised);
    const after=inventory();
    if(after.records.length!==data.records.length)throw Error("Question count changed");
    for(let i=0;i<after.records.length;i++){
      const before=data.records[i],now=after.records[i];
      if(now.id!==before.id||now.slug!==before.slug||now.hash!==(expected.get(before.id)||before.hash))throw Error("Unexpected source identity/content change "+before.id);
    }
    for(const [file,e] of edits)if(sha(require(file))!==e.expected)throw Error("Unrelated evaluated exports changed: "+file);
  }catch(error){for(const [file,{original}] of edits)fs.writeFileSync(file,original);throw error}
  console.log("Verified identical source IDs/order/count and evaluated exports; backup: "+backup);
}

const columns='"id","prompt","options","correctIndex","explanation","difficulty","answers","hint","order","courseId","levelId"';
async function connect(){
  const url=process.env.DATABASE_URL;if(!url)throw Error("DATABASE_URL is required");
  const {Client}=require("pg");
  const client=new Client({connectionString:url});await client.connect();return client;
}
async function identity(client){
  const result=await client.query("SELECT current_database() AS database, current_user AS role, inet_server_addr()::text AS address, inet_server_port() AS port");
  const server=result.rows[0],url=new URL(process.env.DATABASE_URL);
  const target={host:url.hostname,port:url.port||"5432",...server};
  return {target,fingerprint:sha(target)};
}
async function dbPlan(data){
  const client=await connect();
  try{
    await client.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
    const target=await identity(client);
    const result=await client.query('SELECT '+columns+' FROM "Question" ORDER BY "id"');
    const changes=[],conflicts=[],databaseOnly=[],sourceOnly=[],dbById=new Map(result.rows.map(r=>[r.id,orderedDb(r)]));
    let matches=0,drift=0,alreadyApplied=0;
    for(const r of data.records){
      const current=dbById.get(r.id),review=data.reviews.get(r.id),status=approval(r,review);
      if(!current){sourceOnly.push(r.id);if(status==="rewritten")conflicts.push({id:r.id,reason:"missing_database_record"});continue}
      dbById.delete(r.id);
      if(C.structural(r.row).includes("INVALID_STRUCTURE")){
        drift++;if(status==="rewritten")conflicts.push({id:r.id,reason:"original_tuple_requires_explicit_database_reconciliation"});
        continue;
      }
      if(sha(current)===sha(dbContent(r)))matches++;else drift++;
      if(status!=="rewritten")continue;
      const before=dbContent(r,review.before),after=dbContent(r,review.after);
      if(sha(current)===sha(after)){alreadyApplied++;continue}
      if(sha(current)!==sha(before)){conflicts.push({id:r.id,reason:"database_content_or_mapping_changed",expectedHash:sha(before),actualHash:sha(current)});continue}
      changes.push({id:r.id,before,after,beforeHash:sha(before),afterHash:sha(after)});
    }
    for(const [id,r] of dbById)databaseOnly.push({id,courseId:r.courseId});
    await client.query("COMMIT");
    const summary={sourceCount:data.records.length,databaseCount:result.rows.length,matchingSource:matches,drift,alreadyApplied,sourceOnly:sourceOnly.length,databaseOnly:databaseOnly.length,proposedUpdates:changes.length,conflicts:conflicts.length};
    writeJson(path.join(work,"db-inventory.json"),{...target,summary,sourceOnly,databaseOnly,conflicts});
    writeJson(path.join(work,"db-plan.json"),{...target,summary,changes,conflicts});
    console.log(JSON.stringify({...target,summary},null,2));
  }catch(e){await client.query("ROLLBACK").catch(()=>{});throw e}finally{await client.end()}
}
async function dbApply(data,rollback){
  const plan=readJson(input("file")),targetArg=required("target"),backup=rollback?null:input("backup");
  if(!Array.isArray(plan.changes)||!Array.isArray(plan.conflicts)||plan.conflicts.length)throw Error("Plan has conflicts or invalid shape");
  if(!plan.changes.length){console.log("No updates to apply.");return}
  if(!has("write"))throw Error("Database writes require --write");
  if(targetArg!==plan.fingerprint)throw Error("Explicit target fingerprint does not match plan");
  const seen=new Set();
  for(const c of plan.changes){
    if(seen.has(c.id)||c.before.id!==c.id||c.after.id!==c.id||sha(c.before)!==c.beforeHash||sha(c.after)!==c.afterHash)throw Error("Invalid plan row "+c.id);
    seen.add(c.id);
    if(!rollback){
      const r=data.byId.get(c.id),rev=data.reviews.get(c.id);
      if(!r||approval(r,rev)!=="rewritten"||sha(dbContent(r,rev.before))!==c.beforeHash||sha(dbContent(r,rev.after))!==c.afterHash)throw Error("Plan not backed by current approved review "+c.id);
    }
    const fixed=["id","answers","hint","order","courseId","levelId"];
    if(fixed.some(k=>sha(c.before[k])!==sha(c.after[k])))throw Error("Plan would alter identity/mapping "+c.id);
  }
  const client=await connect();
  try{
    const target=await identity(client);
    if(target.fingerprint!==targetArg)throw Error("Connected database does not match verified target");
    await client.query("BEGIN ISOLATION LEVEL SERIALIZABLE");
    await client.query("SELECT pg_advisory_xact_lock(734505964)");
    const pending=[];let skipped=0;
    for(const c of plan.changes){
      const before=rollback?c.after:c.before,after=rollback?c.before:c.after;
      const res=await client.query('SELECT '+columns+' FROM "Question" WHERE "id"=$1 FOR UPDATE',[c.id]);
      if(res.rowCount!==1)throw Error("Missing database row "+c.id);
      const current=orderedDb(res.rows[0]);
      if(sha(current)===sha(after)){skipped++;continue}
      if(sha(current)!==sha(before))throw Error("Concurrent content conflict "+c.id);
      pending.push({id:c.id,before,after,beforeHash:sha(before),afterHash:sha(after)});
    }
    // Exclusive, fsynced backup written before first UPDATE. A failed transaction
    // leaves a harmless backup; rollback skips rows still in their original state.
    if(!rollback)exclusiveJson(backup,{...target,conflicts:[],changes:pending,preparedAt:new Date().toISOString()});
    let changed=0;
    for(const c of pending){
      const a=c.after,res=await client.query('UPDATE "Question" SET "prompt"=$2,"options"=$3,"correctIndex"=$4,"explanation"=$5,"difficulty"=$6 WHERE "id"=$1 RETURNING '+columns,[c.id,a.prompt,a.options,a.correctIndex,a.explanation,a.difficulty]);
      if(res.rowCount!==1||sha(orderedDb(res.rows[0]))!==c.afterHash)throw Error("Update readback mismatch "+c.id);
      changed++;
    }
    await client.query("COMMIT");
    console.log(JSON.stringify({target:target.fingerprint,changed,alreadyInDesiredState:skipped,rollback},null,2));
  }catch(e){await client.query("ROLLBACK").catch(()=>{});throw e}finally{await client.end()}
}
async function main(){
  const data=state();
  if(command==="inventory"){
    writeLines(path.join(work,"inventory.jsonl"),data.records.map(r=>({...r,reviewStatus:approval(r,data.reviews.get(r.id))})));
    writeJson(path.join(work,"report.json"),counts(data));
    console.log(JSON.stringify(counts(data).totals,null,2));return;
  }
  if(command==="next")return next(data);
  if(command==="accept")return accept(data);
  if(command==="report"||command==="gate"){
    const report=counts(data);writeJson(path.join(work,"report.json"),report);
    writeLines(path.join(work,"review-status.jsonl"),data.records.map(r=>({id:r.id,subject:r.subject,slug:r.slug,source:r.source,hash:r.hash,flags:r.flags,status:approval(r,data.reviews.get(r.id))})));
    console.log(JSON.stringify({totals:report.totals,subjects:report.subjects,seedDrafts:report.seedDrafts,seedConflicts:report.seedConflicts,complete:report.complete},null,2));
    if(command==="gate"&&(!report.complete||report.seedConflicts.length))process.exitCode=1;return;
  }
  if(command==="apply-source")return materialize(data);
  if(command==="apply-source-static")return materializeStatic(data);
  if(command==="db-plan")return dbPlan(data);
  if(command==="apply-db")return dbApply(data,false);
  if(command==="rollback-db")return dbApply(data,true);
  throw Error("Commands: inventory | next | accept | report | gate | apply-source | apply-source-static | db-plan | apply-db | rollback-db");
}
let lock;
try{
  if(["accept","apply-source","apply-source-static","apply-db","rollback-db"].includes(command)){
    fs.mkdirSync(work,{recursive:true});
    lock=path.join(work,"writer.lock");
    const fd=fs.openSync(lock,"wx",0o600);fs.writeFileSync(fd,String(process.pid));fs.closeSync(fd);
  }
}catch(e){console.error("Writer lock unavailable:",e.message);process.exit(1)}
main().catch(e=>{console.error(e.stack||e.message);process.exitCode=1}).finally(()=>{if(lock)fs.unlinkSync(lock)});
