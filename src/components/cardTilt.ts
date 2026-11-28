import type { PointerEvent } from "react";
import { prefersReducedMotion } from "@/lib/motion";

// Sdílený 3D náklon karet (žáci, učitelé, stupně): jen pro myš a jen pokud nejsou vypnuté animace.
// Zápis do DOM běží nejvýš jednou za snímek (requestAnimationFrame), takže u rychlých myší (500–1000 Hz)
// nezahlcuje přepočet rozložení ani nerestartuje CSS přechod v každém milisekundovém kroku.
const pending = new WeakMap<HTMLElement, number>();

export function tiltMove(e: PointerEvent<HTMLElement>) {
  if (prefersReducedMotion()) return;
  const el = e.currentTarget;
  const clientX = e.clientX;
  const clientY = e.clientY;
  const isMouse = e.pointerType === "mouse";

  if (pending.has(el)) return;
  const id = requestAnimationFrame(() => {
    pending.delete(el);
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    el.style.setProperty("--mx", `${(clientX - r.left).toFixed(1)}px`);
    el.style.setProperty("--my", `${(clientY - r.top).toFixed(1)}px`);
    if (!isMouse) return;
    const px = ((clientX - r.left) / r.width - 0.5) * 2;
    const py = ((clientY - r.top) / r.height - 0.5) * 2;
    const k = Math.min(1, 380 / r.width); // široké karty se nakloní míň, jinak působí převrácené
    el.style.setProperty("--rx", `${(-py * 5 * k).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(px * 6 * k).toFixed(2)}deg`);
    el.style.setProperty("--px", px.toFixed(3));
    el.style.setProperty("--py", py.toFixed(3));
  });
  pending.set(el, id);
}

export function tiltLeave(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const id = pending.get(el);
  if (id) {
    cancelAnimationFrame(id);
    pending.delete(el);
  }
  ["--rx", "--ry", "--px", "--py"].forEach((p) => el.style.removeProperty(p));
}
