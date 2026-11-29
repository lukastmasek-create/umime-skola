import { MATERIALS, nodeById, type Analysis, type BridgeDesign } from "./engine";
import type { CrossState } from "./crossing";
import type { Level } from "./levels";

export interface View {
  scale: number;
  ox: number;
  oy: number;
  w: number;
  h: number;
}

const PAD_X = 5;
const TOP_Y = 13;

export function makeView(level: Level, w: number, h: number): View {
  const worldW = level.span + PAD_X * 2;
  const worldH = TOP_Y + level.depth + 1;
  const scale = Math.max(4, Math.min(w / worldW, h / worldH));
  const ox = (w - worldW * scale) / 2 + PAD_X * scale;
  const oy = (h - worldH * scale) / 2 + TOP_Y * scale;
  return { scale, ox, oy, w, h };
}

export const toScreen = (v: View, x: number, y: number): [number, number] => [v.ox + x * v.scale, v.oy - y * v.scale];
export const toWorld = (v: View, sx: number, sy: number): [number, number] => [(sx - v.ox) / v.scale, (v.oy - sy) / v.scale];

export interface DrawParams {
  level: Level;
  design: BridgeDesign;
  analysis: Analysis | null;
  cross: CrossState | null;
  /** Barvit prvky podle namáhání. */
  stress: boolean;
  /** Poloha vozidla v náhledu (přední náprava) mimo jízdu. */
  previewX: number | null;
  cursor: { x: number; y: number } | null;
  pendingNode: number | null;
  hoverMember: number | null;
  selectedMember: number | null;
  time: number;
  animate: boolean;
  /** Využití v nejhorším okamžiku (po jízdě), podle id prvku. */
  peak: Record<number, number> | null;
}

const C = {
  skyA: "#1a2352",
  skyB: "#27346f",
  skyC: "#3a4b90",
  skyD: "#5668b0",
  rock: "#4a4466",
  rockHi: "#625b86",
  rockLo: "#38334f",
  grass: "#3ddc97",
  water: "#2b6fb4",
  waterHi: "#4a9be0",
  grid: "rgba(246,241,228,0.16)",
  gridMajor: "rgba(246,241,228,0.32)",
  tension: [255, 90, 60] as const,
  compression: [61, 139, 255] as const,
  neutral: [150, 146, 178] as const,
  ink: "#0a0820",
};

function mix(a: readonly number[], b: readonly number[], t: number): string {
  const k = Math.max(0, Math.min(1, t));
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * k)},${Math.round(a[1] + (b[1] - a[1]) * k)},${Math.round(a[2] + (b[2] - a[2]) * k)})`;
}

export function stressColor(force: number, util: number): string {
  const target = force >= 0 ? C.tension : C.compression;
  return mix(C.neutral, target, 0.25 + 0.75 * Math.min(1, util));
}

function deckYAt(design: BridgeDesign, x: number): number {
  for (const m of design.members) {
    if (m.mat !== "road") continue;
    const a = nodeById(design, m.a);
    const b = nodeById(design, m.b);
    if (!a || !b) continue;
    const x0 = Math.min(a.x, b.x);
    const x1 = Math.max(a.x, b.x);
    if (x >= x0 && x <= x1 && x1 - x0 > 1e-9) {
      const t = (x - a.x) / (b.x - a.x);
      return a.y + (b.y - a.y) * t;
    }
  }
  return 0;
}

function rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawBackdrop(ctx: CanvasRenderingContext2D, v: View, p: DrawParams) {
  const bands = [C.skyA, C.skyB, C.skyC, C.skyD];
  const bh = v.h / bands.length;
  bands.forEach((c, i) => rect(ctx, 0, i * bh, v.w, bh + 1, c));
  // Pixelové hvězdy a slunce
  ctx.fillStyle = "rgba(246,241,228,0.55)";
  for (let i = 0; i < 26; i++) {
    const sx = (i * 977) % Math.max(1, v.w);
    const sy = (i * 523) % Math.max(1, v.h * 0.45);
    ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
  }
  const [sx, sy] = toScreen(v, p.level.span * 0.82, 10.5);
  rect(ctx, sx - 10, sy - 10, 20, 20, "#ffd24d");
  rect(ctx, sx - 6, sy - 14, 12, 28, "#ffd24d");
  rect(ctx, sx - 14, sy - 6, 28, 12, "#ffd24d");

  const [lx, ly] = toScreen(v, 0, 0);
  const [rx] = toScreen(v, p.level.span, 0);
  const [, floorY] = toScreen(v, 0, -p.level.depth);
  // Voda
  const waterTop = floorY - v.scale * 3.2;
  rect(ctx, lx, waterTop, rx - lx, floorY - waterTop + v.scale * 3, C.water);
  const off = p.animate ? (p.time * 14) % 24 : 0;
  ctx.fillStyle = C.waterHi;
  for (let row = 0; row < 3; row++) {
    for (let x = lx - 24 + ((row * 9 + off) % 24); x < rx; x += 24) {
      ctx.fillRect(Math.round(Math.max(lx, x)), Math.round(waterTop + 4 + row * 11), 12, 3);
    }
  }
  // Skála vlevo a vpravo
  const stone = (x0: number, x1: number) => {
    rect(ctx, x0, ly, x1 - x0, v.h - ly, C.rock);
    rect(ctx, x0, ly, x1 - x0, 6, C.grass);
    rect(ctx, x0, ly + 6, x1 - x0, 3, C.rockLo);
    ctx.fillStyle = C.rockHi;
    for (let y = ly + 18; y < v.h; y += 20) {
      for (let x = x0 + ((y / 20) % 2) * 14; x < x1; x += 28) ctx.fillRect(Math.round(x), Math.round(y), 10, 4);
    }
  };
  stone(0, lx);
  stone(rx, v.w);
  // Dno
  rect(ctx, lx, floorY + v.scale * 0.2, rx - lx, v.h, C.rockLo);
}

function drawGrid(ctx: CanvasRenderingContext2D, v: View, level: Level) {
  for (let x = 0; x <= level.span; x++) {
    for (let y = -level.depth; y <= 12; y++) {
      const [sx, sy] = toScreen(v, x, y);
      ctx.fillStyle = x % 5 === 0 && y % 5 === 0 ? C.gridMajor : C.grid;
      const s = x % 5 === 0 && y % 5 === 0 ? 3 : 2;
      ctx.fillRect(Math.round(sx - s / 2), Math.round(sy - s / 2), s, s);
    }
  }
}

function drawSupport(ctx: CanvasRenderingContext2D, sx: number, sy: number, kind: "pin" | "roller", s: number) {
  ctx.fillStyle = "#ffd24d";
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx, sy + 2);
  ctx.lineTo(sx - s, sy + s * 1.7);
  ctx.lineTo(sx + s, sy + s * 1.7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (kind === "roller") {
    ctx.fillStyle = "#f6f1e4";
    ctx.fillRect(Math.round(sx - s), Math.round(sy + s * 1.7), Math.round(s * 2), 3);
  }
}

function drawVehicle(ctx: CanvasRenderingContext2D, v: View, level: Level, design: BridgeDesign, frontX: number, fallY: number | null) {
  const wb = level.vehicle.wheelbase;
  const heavy = level.vehicle.mass > 5000;
  const len = wb + 1.2;
  const rearX = frontX - wb;
  const bodyX = rearX - 0.6;
  const baseY = fallY !== null ? fallY : Math.max(deckYAt(design, Math.max(0, Math.min(level.span, rearX))), deckYAt(design, Math.max(0, Math.min(level.span, frontX))));
  const [sx, sy] = toScreen(v, bodyX, baseY + 0.55);
  const w = len * v.scale;
  const hBody = (heavy ? 1.7 : 1.1) * v.scale;
  const cabW = Math.min(w * 0.32, 2 * v.scale);
  rect(ctx, sx, sy - hBody, w - cabW, hBody - 0.4 * v.scale, heavy ? "#e8b84a" : "#d6504a");
  rect(ctx, sx + w - cabW, sy - hBody * 0.75, cabW, hBody * 0.75 - 0.4 * v.scale, heavy ? "#c98500" : "#a93a36");
  rect(ctx, sx + w - cabW + 3, sy - hBody * 0.68, cabW - 6, hBody * 0.3, "#bfe4ff");
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(Math.round(sx), Math.round(sy - hBody), Math.round(w), Math.round(hBody - 0.4 * v.scale));
  for (const ax of [rearX, frontX]) {
    const [wx, wy] = toScreen(v, ax, baseY + 0.3);
    const r = Math.max(4, v.scale * 0.32);
    rect(ctx, wx - r, wy - r, r * 2, r * 2, "#16132b");
    rect(ctx, wx - r / 2, wy - r / 2, r, r, "#9d96bf");
  }
}

export function drawBridge(ctx: CanvasRenderingContext2D, v: View, p: DrawParams) {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, v.w, v.h);
  drawBackdrop(ctx, v, p);
  drawGrid(ctx, v, p.level);

  const { design, analysis, cross } = p;
  const failed = cross?.status === "failed" && cross.debris;
  const useStress = p.stress && analysis && analysis.stable && !failed;

  // Kotvy, které ještě nejsou obsazené
  for (const a of p.level.anchors) {
    if (design.nodes.some((n) => Math.abs(n.x - a.x) < 0.01 && Math.abs(n.y - a.y) < 0.01)) continue;
    const [sx, sy] = toScreen(v, a.x, a.y);
    ctx.fillStyle = "#ffd24d";
    ctx.fillRect(Math.round(sx - 5), Math.round(sy - 1), 10, 2);
    ctx.fillRect(Math.round(sx - 1), Math.round(sy - 5), 2, 10);
    ctx.strokeStyle = "#ffd24d";
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(sx - 7), Math.round(sy - 7), 14, 14);
  }

  // Zveličený průhyb
  let amp = 0;
  if (useStress && analysis) {
    let maxD = 0;
    for (const d of analysis.disp) maxD = Math.max(maxD, Math.hypot(d[0], d[1]));
    amp = maxD > 1e-9 ? Math.min(150, 0.5 / maxD) : 0;
  }
  const pos = (i: number): [number, number] => {
    if (failed && cross?.debris) return toScreen(v, cross.debris.x[i], cross.debris.y[i]);
    const n = design.nodes[i];
    const d = amp && analysis ? analysis.disp[i] : [0, 0];
    return toScreen(v, n.x + d[0] * amp, n.y + d[1] * amp);
  };
  const idxOf = new Map<number, number>();
  design.nodes.forEach((n, i) => idxOf.set(n.id, i));

  // Prvky
  design.members.forEach((m, mi) => {
    const ia = idxOf.get(m.a);
    const ib = idxOf.get(m.b);
    if (ia === undefined || ib === undefined) return;
    const broken = !!cross?.brokenIds.includes(m.id);
    if (failed && broken) return;
    const mat = MATERIALS[m.mat];
    const [ax, ay] = pos(ia);
    const [bx, by] = pos(ib);
    const width = m.mat === "cable" ? 2 : m.mat === "road" ? Math.max(6, v.scale * 0.34) : m.mat === "steel" ? Math.max(5, v.scale * 0.24) : Math.max(5, v.scale * 0.26);
    let color: string = mat.color;
    let util = 0;
    if (useStress && analysis) {
      util = p.peak ? p.peak[m.id] ?? 0 : analysis.util[mi];
      const f = analysis.force[mi];
      color = analysis.slack[mi] ? "rgb(110,108,130)" : stressColor(f, util);
    }
    // Obrys
    ctx.lineCap = "butt";
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = width + 3;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    if (analysis?.slack[mi]) ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.setLineDash([]);
    if (m.mat === "road") {
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.setLineDash([6, 8]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (useStress && util >= 0.9) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (p.hoverMember === m.id || p.selectedMember === m.id) {
      ctx.strokeStyle = "#ffd24d";
      ctx.lineWidth = width + 6;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  });

  // Uzly a podpory
  design.nodes.forEach((n, i) => {
    const [sx, sy] = pos(i);
    if (n.support) drawSupport(ctx, sx, sy, n.support, Math.max(6, v.scale * 0.32));
    const used = design.members.some((m) => m.a === n.id || m.b === n.id);
    if (!used && !n.locked) {
      ctx.strokeStyle = "#ff8080";
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.round(sx - 5), Math.round(sy - 5), 10, 10);
    } else {
      rect(ctx, sx - 4, sy - 4, 8, 8, "#f6f1e4");
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.round(sx - 4), Math.round(sy - 4), 8, 8);
    }
    if (analysis && !analysis.stable && analysis.unstableNodes.includes(n.id)) {
      const pulse = p.animate ? 3 + Math.sin(p.time * 6) * 2 : 4;
      ctx.strokeStyle = "#ff8080";
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.round(sx - 8 - pulse), Math.round(sy - 8 - pulse), 16 + pulse * 2, 16 + pulse * 2);
    }
    if (p.pendingNode === n.id) {
      ctx.strokeStyle = "#3ddc97";
      ctx.lineWidth = 3;
      ctx.strokeRect(Math.round(sx - 9), Math.round(sy - 9), 18, 18);
    }
  });

  // Vozidlo
  if (failed && cross?.debris) {
    const vx = cross.x;
    drawVehicle(ctx, v, p.level, design, vx, cross.debris.vehicleY);
  } else if (cross && cross.status !== "ready") {
    drawVehicle(ctx, v, p.level, design, cross.x, null);
  } else if (p.previewX !== null) {
    ctx.globalAlpha = 0.85;
    drawVehicle(ctx, v, p.level, design, p.previewX, null);
    ctx.globalAlpha = 1;
  }

  // Kurzor
  if (p.cursor) {
    const [sx, sy] = toScreen(v, p.cursor.x, p.cursor.y);
    ctx.strokeStyle = "#ffd24d";
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(sx - 8), Math.round(sy - 8), 16, 16);
    ctx.fillStyle = "#ffd24d";
    ctx.fillRect(Math.round(sx - 1), Math.round(sy - 1), 3, 3);
    if (p.pendingNode !== null) {
      const n = nodeById(design, p.pendingNode);
      if (n) {
        const [px, py] = toScreen(v, n.x, n.y);
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = "rgba(255,210,77,0.85)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }
}

/** Nejbližší prut k bodu (světové souřadnice), nebo null. */
export function pickMember(design: BridgeDesign, x: number, y: number, tol: number): number | null {
  let best: number | null = null;
  let bd = tol;
  for (const m of design.members) {
    const a = nodeById(design, m.a);
    const b = nodeById(design, m.b);
    if (!a || !b) continue;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const l2 = dx * dx + dy * dy || 1e-9;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l2));
    const d = Math.hypot(a.x + dx * t - x, a.y + dy * t - y);
    if (d < bd) {
      bd = d;
      best = m.id;
    }
  }
  return best;
}
