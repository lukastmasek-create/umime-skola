/** Kreslení plochy obvodu na canvas. Čistá funkce nad kontextem, žádný React. */
import { canvasFontFamily } from "@/lib/canvas-font";
import { type DigitalResult } from "./digital";
import { type SolveResult } from "./engine";
import { pathLength, pointAt, wirePath, type Pt } from "./geometry";
import { COLS, PART_INFO, ROWS, formatSI, rotateOffset, termPos, type Circuit, type Mode, type Part, type TermRef } from "./parts";

export interface Theme {
  fg: string;
  muted: string;
  surface: string;
  surfaceMuted: string;
  grid: string;
  brand: string;
  accent: string;
  green: string;
  yellow: string;
  danger: string;
}

export function readTheme(el: Element): Theme {
  const cs = getComputedStyle(el);
  const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
  return {
    fg: v("--foreground", "#16132b"),
    muted: v("--muted", "#4f4a66"),
    surface: v("--surface", "#ffffff"),
    surfaceMuted: v("--surface-muted", "#efece3"),
    grid: v("--border-soft", "#e0dccf"),
    brand: v("--brand-500", "#3248f0"),
    accent: v("--accent-500", "#ff5a3c"),
    green: v("--accent-green", "#17a864"),
    yellow: v("--accent-yellow", "#ffc933"),
    danger: v("--danger", "#d6291f"),
  };
}

export interface RenderState {
  circuit: Circuit;
  mode: Mode;
  cell: number;
  analog: SolveResult | null;
  digital: DigitalResult | null;
  selectedPart: string | null;
  selectedWire: string | null;
  pending: TermRef | null;
  hover: TermRef | null;
  dragWire: { from: TermRef; to: Pt } | null;
  /** Fáze teček v pixelech, klíč = id vodiče nebo "part:id". */
  phases: Record<string, number>;
  reduced: boolean;
  ghost: { kind: Part["kind"]; x: number; y: number } | null;
}

export const OFFSET = 0.5; // okraj plochy v buňkách
export const DOT_SPACING = 16;

export const worldSize = (cell: number) => ({ w: Math.ceil((COLS + 2 * OFFSET) * cell), h: Math.ceil((ROWS + 2 * OFFSET) * cell) });
export const toPx = (cell: number, g: Pt): Pt => ({ x: (g.x + OFFSET) * cell, y: (g.y + OFFSET) * cell });
export const toGrid = (cell: number, p: Pt): Pt => ({ x: p.x / cell - OFFSET, y: p.y / cell - OFFSET });

function drawBody(ctx: CanvasRenderingContext2D, p: Part, th: Theme, lit: number, extra: { open?: boolean; high?: boolean }) {
  const k = p.kind;
  const line = (x0: number, y0: number, x1: number, y1: number) => {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  };
  switch (k) {
    case "resistor":
      line(0, 0, 0.45, 0);
      line(1.55, 0, 2, 0);
      ctx.fillStyle = th.surface;
      ctx.beginPath();
      ctx.rect(0.45, -0.26, 1.1, 0.52);
      ctx.fill();
      ctx.stroke();
      break;
    case "battery":
      line(0, 0, 0.8, 0);
      line(1.2, 0, 2, 0);
      line(0.8, -0.55, 0.8, 0.55);
      ctx.save();
      ctx.lineWidth *= 2.2;
      line(1.2, -0.3, 1.2, 0.3);
      ctx.restore();
      break;
    case "switch":
      line(0, 0, 0.45, 0);
      line(1.55, 0, 2, 0);
      ctx.beginPath();
      ctx.arc(0.45, 0, 0.07, 0, Math.PI * 2);
      ctx.arc(1.55, 0, 0.07, 0, Math.PI * 2);
      ctx.fillStyle = th.fg;
      ctx.fill();
      line(0.45, 0, extra.open ? 1.4 : 1.55, extra.open ? -0.55 : 0);
      break;
    case "led": {
      line(0, 0, 0.6, 0);
      line(1.4, 0, 2, 0);
      ctx.beginPath();
      ctx.moveTo(0.6, -0.42);
      ctx.lineTo(0.6, 0.42);
      ctx.lineTo(1.4, 0);
      ctx.closePath();
      ctx.fillStyle = lit > 0.02 ? `rgba(255,70,50,${0.25 + 0.75 * lit})` : th.surface;
      ctx.fill();
      ctx.stroke();
      line(1.4, -0.42, 1.4, 0.42);
      line(0.95, -0.5, 1.25, -0.95);
      line(1.2, -0.45, 1.5, -0.9);
      if (lit > 0.02) {
        const g = ctx.createRadialGradient(1, 0, 0.1, 1, 0, 1.6);
        g.addColorStop(0, `rgba(255,90,60,${0.55 * lit})`);
        g.addColorStop(1, "rgba(255,90,60,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(1, 0, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "bulb": {
      line(0, 0, 0.5, 0);
      line(1.5, 0, 2, 0);
      if (lit > 0.02) {
        const g = ctx.createRadialGradient(1, 0, 0.1, 1, 0, 1.7);
        g.addColorStop(0, `rgba(255,214,60,${0.8 * lit})`);
        g.addColorStop(1, "rgba(255,214,60,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(1, 0, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(1, 0, 0.5, 0, Math.PI * 2);
      ctx.fillStyle = lit > 0.02 ? `rgba(255,236,150,${0.4 + 0.6 * lit})` : th.surface;
      ctx.fill();
      ctx.stroke();
      line(0.65, -0.35, 1.35, 0.35);
      line(0.65, 0.35, 1.35, -0.35);
      break;
    }
    case "capacitor":
      line(0, 0, 0.85, 0);
      line(1.15, 0, 2, 0);
      line(0.85, -0.5, 0.85, 0.5);
      line(1.15, -0.5, 1.15, 0.5);
      break;
    case "ammeter":
    case "voltmeter":
      line(0, 0, 0.45, 0);
      line(1.55, 0, 2, 0);
      ctx.beginPath();
      ctx.arc(1, 0, 0.55, 0, Math.PI * 2);
      ctx.fillStyle = th.surface;
      ctx.fill();
      ctx.stroke();
      break;
    case "input":
      line(1.5, 0, 2, 0);
      ctx.beginPath();
      ctx.rect(0.1, -0.45, 1.4, 0.9);
      ctx.fillStyle = extra.high ? th.green : th.surface;
      ctx.fill();
      ctx.stroke();
      break;
    case "and":
    case "or":
    case "nand":
    case "xor":
    case "not": {
      const isNot = k === "not";
      const top = isNot ? -0.6 : -0.45;
      const h = isNot ? 1.2 : 2.9;
      const bubble = k === "nand" || k === "not";
      const right = bubble ? 2.3 : 2.5;
      const outY = isNot ? 0 : 1;
      line(0, 0, 0.6, 0);
      if (!isNot) line(0, 2, 0.6, 2);
      line(right + (bubble ? 0.2 : 0), outY, 3, outY);
      ctx.beginPath();
      ctx.rect(0.6, top, right - 0.6, h);
      ctx.fillStyle = th.surface;
      ctx.fill();
      ctx.stroke();
      if (bubble) {
        ctx.beginPath();
        ctx.arc(right + 0.1, outY, 0.1, 0, Math.PI * 2);
        ctx.fillStyle = th.surface;
        ctx.fill();
        ctx.stroke();
      }
      break;
    }
  }
}

const GATE_SYMBOL: Record<string, string> = { and: "&", or: "≥1", nand: "&", xor: "=1", not: "1" };

function partCenter(p: Part): Pt {
  const info = PART_INFO[p.kind];
  const local = info.terminals.length === 3 ? { x: 1.5, y: 1 } : p.kind === "not" ? { x: 1.5, y: 0 } : p.kind === "input" ? { x: 1, y: 0 } : { x: 1, y: 0 };
  const r = rotateOffset(local.x, local.y, p.rot);
  return { x: p.x + r.dx, y: p.y + r.dy };
}

export function partLabelText(p: Part): string {
  const info = PART_INFO[p.kind];
  if (!info.editable) return "";
  return formatSI(p.value, info.unit);
}

export function draw(ctx: CanvasRenderingContext2D, st: RenderState, th: Theme) {
  const { cell, circuit: c } = st;
  const { w, h } = worldSize(cell);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = th.surface;
  ctx.fillRect(0, 0, w, h);

  // Mřížka
  ctx.fillStyle = th.grid;
  for (let gx = 0; gx <= COLS; gx++) {
    for (let gy = 0; gy <= ROWS; gy++) {
      const p = toPx(cell, { x: gx, y: gy });
      ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
    }
  }

  const visible = (p: Part) => PART_INFO[p.kind].modes.includes(st.mode);
  const termVal = (ref: TermRef): 0 | 1 | null | undefined => st.digital?.term[`${ref.part}:${ref.t}`];

  // Vodiče
  for (const wire of c.wires) {
    const pa = c.parts.find((x) => x.id === wire.a.part);
    const pb = c.parts.find((x) => x.id === wire.b.part);
    if (!pa || !pb || !visible(pa) || !visible(pb)) continue;
    const path = wirePath(c, wire);
    if (!path) continue;
    const px = path.map((q) => toPx(cell, q));
    const selected = st.selectedWire === wire.id;
    let color = th.fg;
    if (st.mode === "digital") {
      const v = termVal(wire.a);
      color = v === 1 ? th.green : v === 0 ? th.muted : th.danger;
    }
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    if (selected) {
      ctx.strokeStyle = th.brand;
      ctx.lineWidth = 7;
      ctx.globalAlpha = 0.35;
      strokePath(ctx, px);
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    strokePath(ctx, px);
    if (st.mode === "analog" && st.analog) {
      const i = st.analog.wireCurrent[wire.id] ?? 0;
      drawDots(ctx, path, cell, i, st.phases[wire.id] ?? 0, th, st.reduced);
    }
  }

  // Součástky
  for (const p of c.parts) {
    if (!visible(p)) continue;
    const o = toPx(cell, { x: p.x, y: p.y });
    const sel = st.selectedPart === p.id;
    const lit = st.analog?.lit[p.id] ?? (st.digital?.lit[p.id] ? 1 : 0);
    const portOpen = p.kind === "switch" && p.value < 0.5;
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.rotate((p.rot * Math.PI) / 2);
    ctx.scale(cell, cell);
    ctx.lineWidth = 2.4 / cell;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = th.fg;
    if (sel) {
      ctx.save();
      ctx.strokeStyle = th.brand;
      ctx.globalAlpha = 0.3;
      ctx.lineWidth = 12 / cell;
      drawBody(ctx, p, th, 0, { open: portOpen, high: p.value >= 0.5 });
      ctx.restore();
    }
    drawBody(ctx, p, th, lit, { open: portOpen, high: p.value >= 0.5 });
    ctx.restore();

    // Proudové tečky ve 2svorkových součástkách
    if (st.mode === "analog" && st.analog && PART_INFO[p.kind].terminals.length === 2) {
      const a = termPos(p, 0);
      const b = termPos(p, 1);
      const i = p.kind === "battery" ? st.analog.current[p.id] : st.analog.current[p.id];
      drawDots(ctx, [a, b], cell, i ?? 0, st.phases[`part:${p.id}`] ?? 0, th, st.reduced, true);
    }

    // Text vždy vodorovně
    const ctr = toPx(cell, partCenter(p));
    ctx.fillStyle = th.fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const fs = Math.max(16, Math.round(cell * 0.46));
    ctx.font = `700 ${fs}px ${canvasFontFamily()}`;
    if (p.kind === "ammeter") ctx.fillText("A", ctr.x, ctr.y);
    if (p.kind === "voltmeter") ctx.fillText("V", ctr.x, ctr.y);
    if (p.kind === "input") ctx.fillText(p.value >= 0.5 ? "1" : "0", ctr.x, ctr.y);
    if (GATE_SYMBOL[p.kind]) ctx.fillText(GATE_SYMBOL[p.kind], ctr.x, ctr.y);

    ctx.font = `600 ${Math.max(16, Math.round(cell * 0.4))}px ${canvasFontFamily()}`;
    ctx.fillStyle = th.muted;
    let sub = partLabelText(p);
    if (p.kind === "switch") sub = p.value >= 0.5 ? "sepnuto" : "rozepnuto";
    if (st.mode === "analog" && st.analog) {
      if (p.kind === "ammeter") sub = formatSI(st.analog.current[p.id] ?? 0, "A");
      if (p.kind === "voltmeter") sub = formatSI(st.analog.voltage[p.id] ?? 0, "V");
      if (p.kind === "capacitor") sub = `${sub} · ${formatSI(st.analog.voltage[p.id] ?? 0, "V")}`;
    }
    if (sub) {
      const below = { x: ctr.x, y: ctr.y + cell * (p.rot % 2 === 1 ? 1.35 : 0.95) };
      ctx.fillText(sub, below.x, below.y);
    }
    if (p.kind === "battery") {
      const plus = toPx(cell, termPos(p, 0));
      ctx.fillStyle = th.accent;
      ctx.fillText("+", plus.x + (p.rot === 0 ? 0 : 9), plus.y - cell * 0.5);
    }
  }

  // Svorky
  for (const p of c.parts) {
    if (!visible(p)) continue;
    PART_INFO[p.kind].terminals.forEach((_, t) => {
      const q = toPx(cell, termPos(p, t));
      const isPending = st.pending?.part === p.id && st.pending.t === t;
      const isHover = st.hover?.part === p.id && st.hover.t === t;
      ctx.beginPath();
      ctx.arc(q.x, q.y, isPending || isHover ? 7 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = isPending ? th.brand : th.surface;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = isPending || isHover ? th.brand : th.fg;
      ctx.stroke();
    });
  }

  // Rozpracovaný vodič
  if (st.dragWire) {
    const a = termPointFromRef(c, st.dragWire.from);
    if (a) {
      const pa = toPx(cell, a);
      const pb = toPx(cell, st.dragWire.to);
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = th.brand;
      ctx.lineWidth = 2.5;
      strokePath(ctx, [pa, { x: pb.x, y: pa.y }, pb]);
      ctx.setLineDash([]);
    }
  }
  if (st.ghost) {
    const gp: Part = { id: "ghost", kind: st.ghost.kind, x: st.ghost.x, y: st.ghost.y, rot: 0, value: PART_INFO[st.ghost.kind].defaultValue };
    const o = toPx(cell, gp);
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.translate(o.x, o.y);
    ctx.scale(cell, cell);
    ctx.lineWidth = 2.4 / cell;
    ctx.strokeStyle = th.brand;
    drawBody(ctx, gp, th, 0, {});
    ctx.restore();
  }
}

function termPointFromRef(c: Circuit, r: TermRef): Pt | null {
  const p = c.parts.find((x) => x.id === r.part);
  return p ? termPos(p, r.t) : null;
}

function strokePath(ctx: CanvasRenderingContext2D, pts: Pt[]) {
  ctx.beginPath();
  pts.forEach((q, i) => (i === 0 ? ctx.moveTo(q.x, q.y) : ctx.lineTo(q.x, q.y)));
  ctx.stroke();
}

/** Rychlost teček v px/s je úměrná proudu (s horním limitem), aby šlo pohyb sledovat. */
export const DOT_SPEED_PER_AMP = 2500;
export const DOT_SPEED_MAX = 180;
export function dotSpeed(current: number): number {
  return Math.max(-DOT_SPEED_MAX, Math.min(DOT_SPEED_MAX, current * DOT_SPEED_PER_AMP));
}

function drawDots(ctx: CanvasRenderingContext2D, path: Pt[], cell: number, current: number, phase: number, th: Theme, reduced: boolean, onBody = false) {
  if (Math.abs(current) < 1e-6) return;
  const len = pathLength(path) * cell;
  if (len < 4) return;
  const pxPath = path.map((q) => toPx(cell, q));
  const unit = pxPath.map((q) => ({ x: q.x / cell, y: q.y / cell }));
  const n = Math.floor(len / DOT_SPACING) + 1;
  const base = ((phase % DOT_SPACING) + DOT_SPACING) % DOT_SPACING;
  ctx.fillStyle = th.accent;
  const radius = Math.min(4.5, 2 + Math.log10(1 + Math.abs(current) * 1000));
  for (let k = 0; k <= n; k++) {
    const d = reduced ? k * DOT_SPACING + DOT_SPACING / 2 : k * DOT_SPACING + base;
    if (d > len) continue;
    const q = pointAt(unit, d / cell);
    const px = { x: q.x * cell, y: q.y * cell };
    ctx.beginPath();
    ctx.arc(px.x, px.y, onBody ? radius * 0.8 : radius, 0, Math.PI * 2);
    ctx.fill();
  }
  if (reduced) {
    // Bez pohybu ukazuje směr šipka uprostřed.
    const mid = pointAt(unit, len / cell / 2);
    const ahead = pointAt(unit, len / cell / 2 + (current > 0 ? 0.25 : -0.25));
    const ang = Math.atan2(ahead.y - mid.y, ahead.x - mid.x);
    ctx.save();
    ctx.translate(mid.x * cell, mid.y * cell);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(-4, -5);
    ctx.lineTo(-4, 5);
    ctx.closePath();
    ctx.fillStyle = th.accent;
    ctx.fill();
    ctx.restore();
  }
}
