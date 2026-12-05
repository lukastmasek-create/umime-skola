// Jednoduchý kanál „hráč právě odpověděl“: hry ho volají (nebo ho za ně zavolá AnswerFeedback)
// a oživovací vrstva GameLife na něj reaguje kostičkami, otřesem, kamarádem a komboměrem.
// Bez posluchače se nic nestane, takže hry fungují stejně i mimo GameLife.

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
