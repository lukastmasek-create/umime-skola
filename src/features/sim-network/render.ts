/** Kreslení plochy sítě na canvas. Souřadnice zařízení jsou v „světových“ pixelech (GRID_W × GRID_H). */
import { canvasFontFamily } from "@/lib/canvas-font";
import { ifaceAddr } from "./engine";
import { GRID_H, GRID_W, type Device, type Topology } from "./model";
import { formatIPv4 } from "./ip";

export interface Theme {
  fg: string;
  muted: string;
  surface: string;
  surfaceMuted: string;
  grid: string;
  brand: string;
  green: string;
  yellow: string;
  danger: string;
  accent: string;
}

export function readTheme(el: Element): Theme {
  const cs = getComputedStyle(el);
  const v = (n: string, f: string) => cs.getPropertyValue(n).trim() || f;
  return {
    fg: v("--foreground", "#16132b"),
    muted: v("--muted", "#4f4a66"),
    surface: v("--surface", "#ffffff"),
    surfaceMuted: v("--surface-muted", "#efece3"),
    grid: v("--border-soft", "#e0dccf"),
    brand: v("--brand-500", "#3248f0"),
    green: v("--accent-green", "#17a864"),
    yellow: v("--accent-yellow", "#ffc933"),
    danger: v("--danger", "#d6291f"),
    accent: v("--accent-500", "#ff5a3c"),
  };
}

export const NODE_W = 76;
export const NODE_H = 56;

export interface Packet {
  x: number;
  y: number;
  phase: "request" | "reply";
  ok: boolean;
}

export interface NetRender {
  topo: Topology;
  scale: number;
  selected: string | null;
  cableFrom: string | null;
  packet: Packet | null;
  /** Zařízení, kterým paket právě prošel nebo na něm skončil (zvýrazní se). */
  flash: string | null;
  ghost: { kind: Device["kind"]; x: number; y: number } | null;
}

export function worldPx(scale: number) {
  return { w: Math.ceil(GRID_W * scale), h: Math.ceil(GRID_H * scale) };
}

export function deviceAt(t: Topology, x: number, y: number): string | null {
  for (let i = t.devices.length - 1; i >= 0; i--) {
    const d = t.devices[i];
    if (Math.abs(x - d.x) <= NODE_W / 2 && Math.abs(y - d.y) <= NODE_H / 2 + 8) return d.id;
  }
  return null;
}

const COLORS: Record<Device["kind"], string> = { pc: "#29a3ff", switch: "#1baf7a", router: "#eb6834", server: "#6250d6" };

function icon(ctx: CanvasRenderingContext2D, kind: Device["kind"], th: Theme) {
  ctx.lineWidth = 2;
  ctx.strokeStyle = th.fg;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const c = COLORS[kind];
  switch (kind) {
    case "pc":
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.roundRect(-20, -18, 40, 26, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = th.surface;
      ctx.fillRect(-16, -14, 32, 18);
      ctx.beginPath();
      ctx.moveTo(-8, 16);
      ctx.lineTo(8, 16);
      ctx.moveTo(0, 8);
      ctx.lineTo(0, 16);
      ctx.stroke();
      break;
    case "switch":
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.roundRect(-26, -10, 52, 22, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = th.surface;
      for (let i = 0; i < 6; i++) ctx.fillRect(-20 + i * 7.5, -3, 5, 8);
      break;
    case "router":
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = th.surface;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-11, 0);
      ctx.lineTo(11, 0);
      ctx.moveTo(0, -11);
      ctx.lineTo(0, 11);
      ctx.moveTo(-11, 0);
      ctx.lineTo(-7, -4);
      ctx.moveTo(-11, 0);
      ctx.lineTo(-7, 4);
      ctx.moveTo(11, 0);
      ctx.lineTo(7, -4);
      ctx.moveTo(11, 0);
      ctx.lineTo(7, 4);
      ctx.stroke();
      break;
    case "server":
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.roundRect(-18, -20 + i * 14, 36, 12, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = th.surface;
        ctx.beginPath();
        ctx.arc(-11, -14 + i * 14, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
  }
}

export function drawNet(ctx: CanvasRenderingContext2D, st: NetRender, th: Theme) {
  const { scale, topo } = st;
  const { w, h } = worldPx(scale);
  ctx.save();
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = th.surface;
  ctx.fillRect(0, 0, w, h);
  ctx.scale(scale, scale);
  ctx.fillStyle = th.grid;
  for (let x = 20; x < GRID_W; x += 40) for (let y = 20; y < GRID_H; y += 40) ctx.fillRect(x - 1, y - 1, 2, 2);

  const byId = new Map(topo.devices.map((d) => [d.id, d]));
  ctx.font = `600 16px ${canvasFontFamily()}`;
  ctx.textBaseline = "middle";
  for (const c of topo.cables) {
    const a = byId.get(c.a.dev);
    const b = byId.get(c.b.dev);
    if (!a || !b) continue;
    const down = !a.ifaces[c.a.iface]?.up || !b.ifaces[c.b.iface]?.up;
    ctx.strokeStyle = down ? th.danger : th.fg;
    ctx.lineWidth = 2.5;
    ctx.setLineDash(down ? [6, 5] : []);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = th.muted;
    ctx.textAlign = "center";
    for (const [from, to, name] of [
      [a, b, a.ifaces[c.a.iface]?.name],
      [b, a, b.ifaces[c.b.iface]?.name],
    ] as [Device, Device, string][]) {
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const len = Math.hypot(dx, dy) || 1;
      const k = Math.min(0.28, 56 / len);
      const lx = from.x + dx * k;
      const ly = from.y + dy * k;
      ctx.fillStyle = th.surface;
      const tw = ctx.measureText(name).width + 6;
      ctx.fillRect(lx - tw / 2, ly - 10, tw, 20);
      ctx.fillStyle = th.muted;
      ctx.fillText(name, lx, ly);
    }
  }

  for (const d of topo.devices) {
    const sel = st.selected === d.id;
    const pend = st.cableFrom === d.id;
    const flash = st.flash === d.id;
    ctx.save();
    ctx.translate(d.x, d.y - 4);
    if (sel || pend || flash) {
      ctx.fillStyle = flash ? th.green : th.brand;
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.roundRect(-NODE_W / 2, -NODE_H / 2 - 4, NODE_W, NODE_H + 8, 12);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = pend ? th.accent : th.brand;
      ctx.lineWidth = 2;
      ctx.setLineDash(pend ? [4, 3] : []);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    icon(ctx, d.kind, th);
    ctx.restore();
    ctx.textAlign = "center";
    ctx.fillStyle = th.fg;
    ctx.font = `700 17px ${canvasFontFamily()}`;
    ctx.fillText(d.name, d.x, d.y + 28);
    const firstIp = d.ifaces.map((_, i) => ifaceAddr(d, i)).find((a) => a !== null);
    if (firstIp && d.kind !== "switch") {
      ctx.font = `600 16px ${canvasFontFamily()}`;
      ctx.fillStyle = th.muted;
      ctx.fillText(`${formatIPv4(firstIp.ip)}/${firstIp.prefix}`, d.x, d.y + 47);
    }
  }

  if (st.ghost) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.translate(st.ghost.x, st.ghost.y);
    icon(ctx, st.ghost.kind, th);
    ctx.restore();
  }

  if (st.packet) {
    const p = st.packet;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 9, 0, Math.PI * 2);
    ctx.fillStyle = !p.ok ? th.danger : p.phase === "request" ? th.yellow : th.green;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = th.fg;
    ctx.stroke();
  }
  ctx.restore();
}
