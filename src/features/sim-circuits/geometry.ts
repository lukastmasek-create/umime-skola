/** Geometrie plochy: průběh vodičů a zásahy myší. Souřadnice jsou v buňkách mřížky. */
import { PART_INFO, termPos, type Circuit, type Part, type TermRef, type Wire } from "./parts";

export interface Pt {
  x: number;
  y: number;
}

export function termPoint(c: Circuit, r: TermRef): Pt | null {
  const p = c.parts.find((x) => x.id === r.part);
  return p ? termPos(p, r.t) : null;
}

/** Vodič se kreslí do L: nejdřív vodorovně, potom svisle. */
export function wirePath(c: Circuit, w: Wire): Pt[] | null {
  const a = termPoint(c, w.a);
  const b = termPoint(c, w.b);
  if (!a || !b) return null;
  if (a.x === b.x || a.y === b.y) return [a, b];
  return [a, { x: b.x, y: a.y }, b];
}

export function pathLength(path: Pt[]): number {
  let len = 0;
  for (let i = 1; i < path.length; i++) len += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
  return len;
}

/** Bod na cestě ve vzdálenosti d od začátku. */
export function pointAt(path: Pt[], d: number): Pt {
  let rest = d;
  for (let i = 1; i < path.length; i++) {
    const seg = Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
    if (rest <= seg || i === path.length - 1) {
      const k = seg === 0 ? 0 : Math.min(1, rest / seg);
      return { x: path[i - 1].x + (path[i].x - path[i - 1].x) * k, y: path[i - 1].y + (path[i].y - path[i - 1].y) * k };
    }
    rest -= seg;
  }
  return path[0];
}

export function distToSegment(p: Pt, a: Pt, b: Pt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

export function hitTerminal(c: Circuit, g: Pt, visible: (p: Part) => boolean, radius = 0.6): TermRef | null {
  let best: TermRef | null = null;
  let bestD = radius;
  for (const p of c.parts) {
    if (!visible(p)) continue;
    PART_INFO[p.kind].terminals.forEach((_, t) => {
      const q = termPos(p, t);
      const d = Math.hypot(q.x - g.x, q.y - g.y);
      if (d <= bestD) {
        bestD = d;
        best = { part: p.id, t };
      }
    });
  }
  return best;
}

export function partBounds(p: Part): { x0: number; y0: number; x1: number; y1: number } {
  const info = PART_INFO[p.kind];
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  info.terminals.forEach((_, t) => {
    const q = termPos(p, t);
    x0 = Math.min(x0, q.x);
    y0 = Math.min(y0, q.y);
    x1 = Math.max(x1, q.x);
    y1 = Math.max(y1, q.y);
  });
  return { x0: x0 - 0.65, y0: y0 - 0.65, x1: x1 + 0.65, y1: y1 + 0.65 };
}

export function hitPart(c: Circuit, g: Pt, visible: (p: Part) => boolean): string | null {
  let best: string | null = null;
  let bestArea = Infinity;
  for (const p of c.parts) {
    if (!visible(p)) continue;
    const b = partBounds(p);
    if (g.x >= b.x0 && g.x <= b.x1 && g.y >= b.y0 && g.y <= b.y1) {
      const area = (b.x1 - b.x0) * (b.y1 - b.y0);
      if (area < bestArea) {
        bestArea = area;
        best = p.id;
      }
    }
  }
  return best;
}

export function hitWire(c: Circuit, g: Pt, tol = 0.3): string | null {
  for (const w of c.wires) {
    const path = wirePath(c, w);
    if (!path) continue;
    for (let i = 1; i < path.length; i++) if (distToSegment(g, path[i - 1], path[i]) <= tol) return w.id;
  }
  return null;
}
