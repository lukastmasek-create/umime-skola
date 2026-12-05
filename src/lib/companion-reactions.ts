// A companion reacts only to committed game events, never to an unsubmitted choice.
export type CompanionKind = "idle" | "welcome" | "start" | "correct" | "incorrect" | "streak" | "hint" | "complete" | "reward" | "achievement" | "milestone";
export type CompanionEvent = Exclude<CompanionKind,"idle"|"welcome"|"streak">;
export type CompanionCue = {kind:CompanionKind; sequence:number; streak:number};
export const INITIAL_COMPANION: CompanionCue = {kind:"idle",sequence:0,streak:0};
export const COMPANION_DURATION: Record<CompanionKind,number> = {idle:0,welcome:0,start:900,correct:1250,incorrect:1400,streak:1750,hint:1250,complete:2300,reward:1800,achievement:2600,milestone:2400};
export function nextCompanionCue(previous:CompanionCue,event:CompanionEvent):CompanionCue {
  const streak=event==="correct"?previous.streak+1:event==="incorrect"||event==="start"?0:previous.streak;
  const kind=event==="correct"&&streak>0&&streak%3===0?"streak":event;
  return {kind,sequence:previous.sequence+1,streak};
}
export function clapsFor(kind:CompanionKind):number {
  return kind==="complete"?3:kind==="streak"?3:kind==="correct"?2:0;
}

/** A submitted answer or completion must not be hidden by a passive hint. */
export function canInterruptCompanion(current:CompanionKind,incoming:CompanionEvent):boolean {
  return incoming!=="hint"||current==="idle"||current==="welcome"||current==="hint"||current==="start";
}
export type ProgressCompanionCue={event:"reward"|"achievement"|"milestone";id:string};
type ProgressSnapshot={
  achievements?:readonly {id:string;done:boolean}[];
  milestones?:readonly {id:string;reached:boolean}[];
};
/** Compare two server-confirmed snapshots from the same action, never celebrate the initial snapshot. */
export function confirmedProgressCue(before:ProgressSnapshot|null|undefined,after:ProgressSnapshot|null|undefined):ProgressCompanionCue|null{
  if(!before||!after)return null;
  if(Array.isArray(before.achievements)&&Array.isArray(after.achievements)){
    const old=new Map(before.achievements.map(a=>[a.id,a.done]));
    const earned=after.achievements.filter(a=>typeof a.id==="string"&&a.done===true&&old.get(a.id)===false).map(a=>a.id).sort();
    if(earned.length)return {event:"achievement",id:"earned-achievement:"+earned.join(",")};
  }
  if(Array.isArray(before.milestones)&&Array.isArray(after.milestones)){
    const old=new Map(before.milestones.map(a=>[a.id,a.reached]));
    const reached=after.milestones.filter(a=>typeof a.id==="string"&&a.reached===true&&old.get(a.id)===false).map(a=>a.id).sort();
    if(reached.length)return {event:"milestone",id:"reached-milestone:"+reached.join(",")};
  }
  return null;
}
export function confirmedRewardCue(id:unknown,gained:unknown):ProgressCompanionCue|null{
  if(typeof id!=="string"||!id||id.length>180||typeof gained!=="number"||!Number.isFinite(gained)||gained<=0)return null;
  return {event:id.startsWith("achievement:")?"achievement":id.startsWith("milestone:")?"milestone":"reward",id:"claim:"+id};
}
export function progressActionCue(before:ProgressSnapshot|null|undefined,after:ProgressSnapshot|null|undefined,id:unknown,gained:unknown):ProgressCompanionCue|null{
  const reward=confirmedRewardCue(id,gained);
  if(reward&&reward.event!=="reward")return reward;
  return confirmedProgressCue(before,after)??reward;
}
