import { resolve } from "./types";
import type { BaseState, GraphDef, Sample, Values } from "./types";

export interface GraphLine {
  id: string;
  label: string;
  color: string;
  dashed: boolean;
  pts: { x: number; y: number }[];
}

export interface GraphData {
  lines: GraphLine[];
  xr: [number, number];
  yr: [number, number];
  marker: { x: number; y: number } | null;
  empty: boolean;
}

const fin = (v: number) => Number.isFinite(v);

function pad(lo: number, hi: number, frac: number, includeZero: boolean): [number, number] {
  if (includeZero && lo >= 0 && lo <= 0.5 * hi) lo = 0;
  if (includeZero && hi <= 0 && hi >= 0.5 * lo) hi = 0;
  if (!(hi - lo > 1e-12 * Math.max(1, Math.abs(hi)))) {
    const d = Math.max(1e-9, Math.abs(hi) * 0.1 || 1);
    return [lo - d, hi + d];
  }
  const m = (hi - lo) * frac;
  return [lo === 0 ? 0 : lo - m, hi === 0 ? 0 : hi + m];
}

/** Sestaví data grafu z historie a teoretických křivek. Čistá funkce, použitá pro kreslení i pro čtení hodnot kurzorem. */
export function buildGraphData(def: GraphDef<BaseState>, s: BaseState, p: Values, hist: Sample[]): GraphData {
  const xKey = def.xKey ?? "t";
  let src = hist;
  const win = def.window === undefined ? undefined : resolve(def.window, p);
  if (win !== undefined && hist.length) {
    const xmax = hist[hist.length - 1][xKey];
    if (fin(xmax)) src = hist.filter((q) => q[xKey] >= xmax - win);
  }
  const lines: GraphLine[] = def.series.map((sd) => ({
    id: sd.key,
    label: sd.label,
    color: sd.color,
    dashed: false,
    pts: src.filter((q) => fin(q[xKey]) && fin(q[sd.key])).map((q) => ({ x: q[xKey], y: q[sd.key] })),
  }));
  for (const cv of def.curves?.(s, p) ?? []) lines.push({ id: cv.id, label: cv.label, color: cv.color, dashed: !!cv.dashed, pts: cv.pts });
  const marker = def.marker?.(s, p) ?? null;
  let xlo = Infinity, xhi = -Infinity, ylo = Infinity, yhi = -Infinity;
  for (const l of lines) {
    for (const q of l.pts) {
      if (!fin(q.x) || !fin(q.y)) continue;
      xlo = Math.min(xlo, q.x); xhi = Math.max(xhi, q.x);
      ylo = Math.min(ylo, q.y); yhi = Math.max(yhi, q.y);
    }
  }
  if (marker && fin(marker.x) && fin(marker.y)) {
    xlo = Math.min(xlo, marker.x); xhi = Math.max(xhi, marker.x);
    ylo = Math.min(ylo, marker.y); yhi = Math.max(yhi, marker.y);
  }
  if (!fin(xlo) || !fin(ylo)) return { lines, xr: [0, 1], yr: [0, 1], marker, empty: true };
  const xr = xKey === "t" && win === undefined ? ([xlo, xhi > xlo ? xhi : xlo + 1] as [number, number]) : pad(xlo, xhi, 0.03, false);
  return { lines, xr, yr: pad(ylo, yhi, 0.08, true), marker, empty: false };
}

export interface ReadoutRow {
  label: string;
  color: string;
  x: number;
  y: number;
}

/** Hodnoty všech čar v místě kurzoru (podíl fx šířky grafu). */
export function readoutAt(data: GraphData, fx: number): { x: number; rows: ReadoutRow[] } {
  const x = data.xr[0] + Math.min(1, Math.max(0, fx)) * (data.xr[1] - data.xr[0]);
  const span = data.xr[1] - data.xr[0];
  const rows: ReadoutRow[] = [];
  for (const l of data.lines) {
    const pts = l.pts.filter((q) => fin(q.x) && fin(q.y));
    if (!pts.length) continue;
    const sorted = pts.every((q, k) => k === 0 || q.x >= pts[k - 1].x);
    let y: number | null = null;
    if (sorted && x >= pts[0].x && x <= pts[pts.length - 1].x) {
      let k = 1;
      while (k < pts.length - 1 && pts[k].x < x) k++;
      const a = pts[Math.max(0, k - 1)], b = pts[k];
      y = b.x === a.x ? a.y : a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
    } else {
      let best = 0;
      for (let k = 1; k < pts.length; k++) if (Math.abs(pts[k].x - x) < Math.abs(pts[best].x - x)) best = k;
      if (Math.abs(pts[best].x - x) <= 0.06 * span) y = pts[best].y;
    }
    if (y === null) continue;
    rows.push({ label: l.label, color: l.color, x, y });
  }
  return { x, rows };
}
