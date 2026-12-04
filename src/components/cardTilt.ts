import type { PointerEvent } from "react";
import { prefersReducedMotion } from "@/lib/motion";

// Sdílený 3D náklon karet (lobby, žáci, učitelé, stupně): jen pro jemný ukazatel (myš) a jen pokud nejsou
// vypnuté animace. Pohyb ukazatele jen zapíše cíl; jedna smyčka requestAnimationFrame na kartu k němu
// plynule dobíhá (lerp), takže rychlé myši (500–1000 Hz) nezahltí přepočet stylů a náklon nikdy necukne.
// Po odjetí ukazatele se karta stejnou smyčkou vrátí do klidu a teprve pak se proměnné smažou.
//
// Během náklonu má karta atribut data-tilting: CSS podle něj zapne will-change jen na tuto dobu a tam,
// kde náklon nesdílí transform se zvednutím karty, vypne vlastní transition (jinak by se zpoždění sčítala).

type TiltState = {
  frame: number;
  // cíl a aktuální hodnota v rozsahu -1…1 (střed karty = 0)
  tx: number;
  ty: number;
  cx: number;
  cy: number;
  // poloha ukazatele v px pro světlo (--mx/--my)
  mx: number;
  my: number;
  active: boolean;
  width: number;
};

const states = new WeakMap<HTMLElement, TiltState>();
const FOLLOW = 0.2; // podíl vzdálenosti k cíli, který karta urazí za snímek (~60 Hz)
const REST = 0.002;
const VARS = ["--rx", "--ry", "--px", "--py", "--mx", "--my"] as const;

let finePointer: MediaQueryList | null = null;
function canTilt() {
  if (typeof window === "undefined") return false;
  finePointer ??= window.matchMedia("(hover: hover) and (pointer: fine)");
  return finePointer.matches && !prefersReducedMotion();
}

function step(el: HTMLElement, s: TiltState) {
  s.frame = 0;
  if (!el.isConnected) {
    states.delete(el);
    return;
  }
  s.cx += (s.tx - s.cx) * FOLLOW;
  s.cy += (s.ty - s.cy) * FOLLOW;
  const settled = Math.abs(s.tx - s.cx) < REST && Math.abs(s.ty - s.cy) < REST;
  if (!s.active && settled) {
    // Back at rest: drop the inline values so CSS owns the card again.
    for (const p of VARS) el.style.removeProperty(p);
    el.removeAttribute("data-tilting");
    states.delete(el);
    return;
  }
  const k = Math.min(1, 380 / (s.width || 380)); // široké karty se nakloní míň, jinak působí převrácené
  el.style.setProperty("--rx", `${(-s.cy * 5 * k).toFixed(2)}deg`);
  el.style.setProperty("--ry", `${(s.cx * 6 * k).toFixed(2)}deg`);
  el.style.setProperty("--px", s.cx.toFixed(3));
  el.style.setProperty("--py", s.cy.toFixed(3));
  el.style.setProperty("--mx", `${s.mx.toFixed(1)}px`);
  el.style.setProperty("--my", `${s.my.toFixed(1)}px`);
  // Keep following until the card reaches the pointer; the next move restarts the loop.
  if (!settled) s.frame = requestAnimationFrame(() => step(el, s));
}

function schedule(el: HTMLElement, s: TiltState) {
  if (!s.frame) s.frame = requestAnimationFrame(() => step(el, s));
}

export function tiltMove(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse" || !canTilt()) return;
  const el = e.currentTarget;
  // One layout read per event is cheap here: no style writes happen between pointer events.
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return;
  let s = states.get(el);
  if (!s) {
    s = { frame: 0, tx: 0, ty: 0, cx: 0, cy: 0, mx: r.width / 2, my: 0, active: true, width: r.width };
    states.set(el, s);
    el.setAttribute("data-tilting", "");
  }
  s.active = true;
  s.width = r.width;
  s.mx = e.clientX - r.left;
  s.my = e.clientY - r.top;
  s.tx = Math.max(-1, Math.min(1, (s.mx / r.width - 0.5) * 2));
  s.ty = Math.max(-1, Math.min(1, (s.my / r.height - 0.5) * 2));
  schedule(el, s);
}

export function tiltLeave(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const s = states.get(el);
  if (!s) return;
  if (!canTilt()) {
    // Motion was switched off mid-hover: reset at once.
    if (s.frame) cancelAnimationFrame(s.frame);
    for (const p of VARS) el.style.removeProperty(p);
    el.removeAttribute("data-tilting");
    states.delete(el);
    return;
  }
  s.active = false;
  s.tx = 0;
  s.ty = 0;
  schedule(el, s);
}
