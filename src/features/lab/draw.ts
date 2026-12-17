import { canvasFontFamily } from "@/lib/canvas-font";
import type { Theme } from "./types";

/** Pevné barvy kreseb (čitelné na světlém i tmavém pozadí). */
export const C = {
  blue: "#29a3ff",
  red: "#ff5a3c",
  green: "#17a864",
  yellow: "#ffc933",
  violet: "#7c6cff",
  teal: "#14b8a6",
  steel: "#8a93a8",
};

export const FALLBACK_THEME: Theme = { bg: "#ffffff", fg: "#16132b", muted: "#4f4a66", edge: "#16132b", grid: "rgba(120,120,140,0.22)" };

/** Přečte barvy z CSS proměnných webu, aby kresby odpovídaly světlému i tmavému režimu. */
export function readTheme(el: Element): Theme {
  try {
    const cs = getComputedStyle(el);
    const g = (n: string, d: string) => cs.getPropertyValue(n).trim() || d;
    return {
      bg: g("--surface", FALLBACK_THEME.bg),
      fg: g("--foreground", FALLBACK_THEME.fg),
      muted: g("--muted", FALLBACK_THEME.muted),
      edge: g("--edge", FALLBACK_THEME.edge),
      grid: "rgba(120,120,140,0.22)",
    };
  } catch {
    return FALLBACK_THEME;
  }
}

type Ctx = CanvasRenderingContext2D;

export function clear(c: Ctx, w: number, h: number, th: Theme) {
  c.clearRect(0, 0, w, h);
  c.fillStyle = th.bg;
  c.fillRect(0, 0, w, h);
}

export function line(c: Ctx, x1: number, y1: number, x2: number, y2: number, color: string, width = 1.5, dash?: number[]) {
  c.save();
  c.strokeStyle = color;
  c.lineWidth = width;
  c.setLineDash(dash ?? []);
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
  c.restore();
}

export function circle(c: Ctx, x: number, y: number, r: number, fill: string | null, stroke?: string, lw = 1.5) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.stroke();
  }
}

export function arrow(c: Ctx, x1: number, y1: number, x2: number, y2: number, color: string, width = 2) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 2) return;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hs = Math.min(9, len * 0.45);
  c.save();
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2 - Math.cos(a) * hs * 0.6, y2 - Math.sin(a) * hs * 0.6);
  c.stroke();
  c.beginPath();
  c.moveTo(x2, y2);
  c.lineTo(x2 - hs * Math.cos(a - 0.4), y2 - hs * Math.sin(a - 0.4));
  c.lineTo(x2 - hs * Math.cos(a + 0.4), y2 - hs * Math.sin(a + 0.4));
  c.closePath();
  c.fill();
  c.restore();
}

export function text(c: Ctx, s: string, x: number, y: number, color: string, opts: { size?: number; align?: CanvasTextAlign; bold?: boolean; base?: CanvasTextBaseline } = {}) {
  c.save();
  c.fillStyle = color;
  c.font = `${opts.bold ? "600 " : ""}${Math.max(16, opts.size ?? 16)}px ${canvasFontFamily()}`;
  c.textAlign = opts.align ?? "left";
  c.textBaseline = opts.base ?? "alphabetic";
  c.fillText(s, x, y);
  c.restore();
}

export function rect(c: Ctx, x: number, y: number, w: number, h: number, fill: string | null, stroke?: string, lw = 1.5) {
  if (fill) {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.strokeRect(x, y, w, h);
  }
}

/** Hezký krok osy (1, 2, 5 × 10^n) pro zhruba `target` dílků. */
export function niceStep(range: number, target = 5): number {
  if (!(range > 0)) return 1;
  const raw = range / target;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / p;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
}

/** Pole polopřehledné barvy pro hodnotu -1..1 (modrá záporná, oranžová kladná). */
export function divergingColor(v: number): string {
  const a = Math.min(1, Math.abs(v));
  return v >= 0 ? `rgba(255,90,60,${(0.12 + 0.78 * a).toFixed(3)})` : `rgba(41,163,255,${(0.12 + 0.78 * a).toFixed(3)})`;
}
