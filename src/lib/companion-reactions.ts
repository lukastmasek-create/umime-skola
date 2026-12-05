// A companion reacts only to committed game events, never to an unsubmitted choice.
export type CompanionKind = "idle" | "welcome" | "start" | "correct" | "incorrect" | "streak" | "hint" | "complete";
export type CompanionEvent = Exclude<CompanionKind,"idle"|"welcome"|"streak">;
export type CompanionCue = {kind:CompanionKind; sequence:number; streak:number};
export const INITIAL_COMPANION: CompanionCue = {kind:"idle",sequence:0,streak:0};
export const COMPANION_DURATION: Record<CompanionKind,number> = {idle:0,welcome:0,start:900,correct:1250,incorrect:1400,streak:1750,hint:1250,complete:2300};
export function nextCompanionCue(previous:CompanionCue,event:CompanionEvent):CompanionCue {
  const streak=event==="correct"?previous.streak+1:event==="incorrect"||event==="start"?0:previous.streak;
  const kind=event==="correct"&&streak>0&&streak%3===0?"streak":event;
  return {kind,sequence:previous.sequence+1,streak};
}
export function clapsFor(kind:CompanionKind):number {
  return kind==="complete"?3:kind==="streak"?3:kind==="correct"?2:0;
}
