// Jednoduchý kanál „hráč právě odpověděl“: hry ho volají (nebo ho za ně zavolá AnswerFeedback)
// a oživovací vrstva GameLife na něj reaguje kostičkami, otřesem, kamarádem a komboměrem.
// Bez posluchače se nic nestane, takže hry fungují stejně i mimo GameLife.

import type { CompanionEvent } from "@/lib/companion-reactions";

export type GameAnswerSignal = { ok: boolean };

const EVENT = "umime:game-answer";

export function emitGameAnswer(ok: boolean) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<GameAnswerSignal>(EVENT, { detail: { ok } }));
}

export function onGameAnswer(fn: (signal: GameAnswerSignal) => void): () => void {
  const handler = (e: Event) => fn((e as CustomEvent<GameAnswerSignal>).detail);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}

const LIFECYCLE_EVENT = "umime:game-companion";
export function emitGameLifecycle(event: CompanionEvent) {
  if(typeof window!=="undefined")window.dispatchEvent(new CustomEvent<CompanionEvent>(LIFECYCLE_EVENT,{detail:event}));
}
export function onGameLifecycle(fn:(event:CompanionEvent)=>void):()=>void {
  const handler=(event:Event)=>fn((event as CustomEvent<CompanionEvent>).detail);
  window.addEventListener(LIFECYCLE_EVENT,handler);
  return ()=>window.removeEventListener(LIFECYCLE_EVENT,handler);
}
