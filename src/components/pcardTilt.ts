import type { PointerEvent as RPE, MouseEvent as RME } from "react";
import { prefersReducedMotion } from "@/lib/motion";

// 3D náklon karty za kurzorem, stejně jako u karet kategorií na homepage (TearCard).
// Vlastnosti se nastavují na .pcard-in, který CSS používá pro naklonění a paralaxu vrstev.
// Pohyb myši jen nastaví cíl; smyčka requestAnimationFrame k němu plynule dobíhá a po odjetí
// kartu stejně plynule vrátí do klidu. Dotyk ani omezené animace náklon nespouští.
// Během náklonu má .pcard-in atribut data-tilting (CSS vypne transition na transform a zapne will-change).

type State = { frame: number; tx: number; ty: number; cx: number; cy: number; active: boolean };

const states = new WeakMap<HTMLElement, State>();
const FOLLOW = 0.2;
const REST = 0.002;
const VARS = ["--rx", "--ry", "--gx", "--gy", "--px", "--py"] as const;

let finePointer: MediaQueryList | null = null;
function canTilt() {
  if (typeof window === "undefined") return false;
  finePointer ??= window.matchMedia("(hover: hover) and (pointer: fine)");
  return finePointer.matches && !prefersReducedMotion();
}

function clear(inner: HTMLElement, s?: State) {
  if (s?.frame) cancelAnimationFrame(s.frame);
  for (const p of VARS) inner.style.removeProperty(p);
  inner.removeAttribute("data-tilting");
  states.delete(inner);
}

function step(inner: HTMLElement, s: State) {
  s.frame = 0;
  if (!inner.isConnected) {
    states.delete(inner);
    return;
  }
  s.cx += (s.tx - s.cx) * FOLLOW;
  s.cy += (s.ty - s.cy) * FOLLOW;
  const settled = Math.abs(s.tx - s.cx) < REST && Math.abs(s.ty - s.cy) < REST;
  if (!s.active && settled) {
    clear(inner);
    return;
  }
  // cx/cy are -1…1; the original mapping used 0…1 pointer fractions.
  const px = (s.cx + 1) / 2;
  const py = (s.cy + 1) / 2;
  inner.style.setProperty("--rx", `${((0.5 - py) * 14).toFixed(2)}deg`);
  inner.style.setProperty("--ry", `${((px - 0.5) * 16).toFixed(2)}deg`);
  inner.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
  inner.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
  inner.style.setProperty("--px", s.cx.toFixed(3));
  inner.style.setProperty("--py", s.cy.toFixed(3));
  if (!settled) s.frame = requestAnimationFrame(() => step(inner, s));
}

export function pcardTiltMove(e: RPE<HTMLElement>) {
  if (e.pointerType !== "mouse" || !canTilt()) return;
  const card = e.currentTarget;
  const inner = card.querySelector<HTMLElement>(".pcard-in");
  if (!inner) return;
  const r = card.getBoundingClientRect();
  if (!r.width || !r.height) return;
  let s = states.get(inner);
  if (!s) {
    s = { frame: 0, tx: 0, ty: 0, cx: 0, cy: 0, active: true };
    states.set(inner, s);
    inner.setAttribute("data-tilting", "");
  }
  s.active = true;
  s.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
  s.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
  if (!s.frame) s.frame = requestAnimationFrame(() => step(inner, s));
}

export function pcardTiltLeave(e: RME<HTMLElement>) {
  const inner = e.currentTarget.querySelector<HTMLElement>(".pcard-in");
  if (!inner) return;
  const s = states.get(inner);
  if (!s) {
    clear(inner);
    return;
  }
  if (!canTilt()) {
    clear(inner, s);
    return;
  }
  s.active = false;
  s.tx = 0;
  s.ty = 0;
  if (!s.frame) s.frame = requestAnimationFrame(() => step(inner, s));
}
