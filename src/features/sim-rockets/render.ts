import { orbitOf, orbitPoints } from "./orbit";
import { airDensity, altitude, currentMass, PLANET, type FlightState } from "./physics";
import type { Part } from "./parts";
import type { RocketInfo } from "./rocket";

export interface DrawOpts {
  w: number;
  h: number;
  time: number;
  animate: boolean;
  /** Cílová dráha (periapsis, m) pro zobrazení v mapě. */
  targetPeriAlt: number | null;
}

const INK = "#0a0820";

function mixHex(a: [number, number, number], b: [number, number, number], t: number): string {
  const k = Math.max(0, Math.min(1, t));
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * k)},${Math.round(a[1] + (b[1] - a[1]) * k)},${Math.round(a[2] + (b[2] - a[2]) * k)})`;
}

const SPACE: [number, number, number] = [6, 5, 20];
const SKY: [number, number, number] = [92, 160, 255];

/** Díly zbývající na raketě odspodu nahoru. */
export function remainingParts(info: RocketInfo, stage: number): Part[] {
  const out: Part[] = [];
  for (let i = stage; i < info.stages.length; i++) out.push(...info.stages[i].parts);
  return out;
}

function stars(ctx: CanvasRenderingContext2D, w: number, h: number, alpha: number, time: number, animate: boolean) {
  if (alpha <= 0.02) return;
  for (let i = 0; i < 90; i++) {
    const x = (i * 7919) % w;
    const y = (i * 104729) % h;
    const tw = animate ? 0.65 + 0.35 * Math.sin(time * 2 + i) : 1;
    ctx.fillStyle = `rgba(246,241,228,${(alpha * tw * (0.4 + (i % 4) * 0.2)).toFixed(3)})`;
    ctx.fillRect(Math.round(x), Math.round(y), i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
  }
}

/** Nakreslí raketu se středem spodku v (0,0), osa vzhůru, jednotka = px. */
export function drawRocketSprite(
  ctx: CanvasRenderingContext2D,
  parts: Part[],
  pxPerM: number,
  flame: { len: number; on: boolean; flicker: number },
) {
  let y = 0;
  for (const p of parts) {
    const hh = p.length * pxPerM;
    const ww = Math.max(4, p.diameter * pxPerM);
    const top = -(y + hh);
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(-ww / 2), Math.round(top), Math.round(ww), Math.round(hh));
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(-ww / 2), Math.round(top), Math.round(ww), Math.round(hh));
    if (p.kind === "engine") {
      ctx.fillStyle = INK;
      ctx.fillRect(Math.round(-ww * 0.3), Math.round(top + hh - Math.max(2, hh * 0.3)), Math.round(ww * 0.6), Math.round(Math.max(2, hh * 0.3)));
    }
    if (p.kind === "nose") {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(-ww / 2, top);
      ctx.lineTo(0, top - hh * 0.6);
      ctx.lineTo(ww / 2, top);
      ctx.closePath();
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.stroke();
    }
    if (p.kind === "decoupler") {
      ctx.fillStyle = "#ffd24d";
      ctx.fillRect(Math.round(-ww / 2), Math.round(top + hh / 2 - 1), Math.round(ww), 2);
    }
    y += hh;
  }
  if (flame.on) {
    const first = parts[0];
    const ww = Math.max(4, (first?.diameter ?? 1.25) * pxPerM) * 0.6;
    const len = flame.len * flame.flicker;
    ctx.fillStyle = "#ff7a5c";
    ctx.beginPath();
    ctx.moveTo(-ww / 2, 0);
    ctx.lineTo(0, len);
    ctx.lineTo(ww / 2, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffd24d";
    ctx.beginPath();
    ctx.moveTo(-ww / 4, 0);
    ctx.lineTo(0, len * 0.62);
    ctx.lineTo(ww / 4, 0);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawLocal(ctx: CanvasRenderingContext2D, s: FlightState, info: RocketInfo, o: DrawOpts) {
  const { w, h } = o;
  ctx.imageSmoothingEnabled = false;
  const r = Math.hypot(s.x, s.y);
  const alt = r - PLANET.radius;
  const up: [number, number] = [s.x / r, s.y / r];
  const east: [number, number] = [up[1], -up[0]];
  const theta = Math.atan2(s.x, s.y);
  const span = Math.max(90, alt * 2.4 + 60);
  const sc = h / span;
  const cx = w / 2;
  const cy = h * 0.62;
  const toScr = (px: number, py: number): [number, number] => {
    const rx = px - s.x;
    const ry = py - s.y;
    return [cx + sc * (rx * east[0] + ry * east[1]), cy - sc * (rx * up[0] + ry * up[1])];
  };

  // Obloha po vodorovných pruzích podle výšky nad povrchem
  const bandH = 8;
  for (let sy = 0; sy < h; sy += bandH) {
    const hAbove = alt + (cy - (sy + bandH / 2)) / sc;
    const dens = Math.max(0, airDensity(hAbove)) / PLANET.rho0;
    const k = Math.pow(dens, 0.35);
    ctx.fillStyle = mixHex(SPACE, SKY, hAbove > PLANET.atmTop ? 0 : k);
    ctx.fillRect(0, sy, w, bandH + 1);
  }
  stars(ctx, w, h, Math.max(0, Math.min(1, (alt - 12_000) / 40_000)), o.time, o.animate);

  // Mezní výška atmosféry
  {
    const yAtm = cy - sc * (PLANET.atmTop - alt);
    if (yAtm > -4 && yAtm < h + 4) {
      ctx.setLineDash([8, 8]);
      ctx.strokeStyle = "rgba(246,241,228,0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, yAtm);
      ctx.lineTo(w, yAtm);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Povrch planety
  const gc = toScr(0, 0);
  const radPx = sc * PLANET.radius;
  ctx.fillStyle = "#4a4466";
  if (radPx > 40_000) {
    const gy = cy + sc * alt;
    ctx.fillRect(0, gy, w, Math.max(0, h - gy));
    ctx.fillStyle = "#3ddc97";
    ctx.fillRect(0, gy, w, 6);
  } else {
    ctx.beginPath();
    ctx.arc(gc[0], gc[1], radPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#3ddc97";
    ctx.lineWidth = 5;
    ctx.stroke();
  }

  // Rampa
  const pad = toScr(0, PLANET.radius);
  if (pad[1] > 0 && pad[1] < h + 40 && Math.abs(pad[0] - cx) < w + 100) {
    ctx.fillStyle = "#9d96bf";
    ctx.fillRect(Math.round(pad[0] - 14), Math.round(pad[1] - 3), 28, 6);
    ctx.fillStyle = "#cfc8e4";
    ctx.fillRect(Math.round(pad[0] + 18), Math.round(pad[1] - Math.max(14, 18 * sc)), 4, Math.max(14, 18 * sc));
  }

  // Stopa
  if (s.trail.length >= 4) {
    ctx.strokeStyle = "rgba(255,210,77,0.6)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < s.trail.length; i += 2) {
      const [px, py] = toScr(s.trail[i], s.trail[i + 1]);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.lineTo(cx, cy);
    ctx.stroke();
  }

  // Raketa
  const parts = remainingParts(info, s.stage);
  const lenM = parts.reduce((t, p) => t + p.length, 0) || 1;
  const k = Math.max(sc, 26 / lenM);
  const thrusting = s.ignited && s.throttle > 0 && (s.fuel[s.stage] ?? 0) > 0 && (info.stages[s.stage]?.engines.length ?? 0) > 0 && s.status === "flight";
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(s.heading - theta);
  ctx.translate(0, (lenM * k) / 2);
  drawRocketSprite(ctx, parts, k, {
    on: thrusting,
    len: Math.max(8, 7 * k) * (0.4 + 0.6 * s.throttle),
    flicker: o.animate ? 0.8 + 0.2 * Math.sin(o.time * 40) : 1,
  });
  ctx.restore();

  // Vektor rychlosti
  const v = Math.hypot(s.vx, s.vy);
  if (v > 1) {
    const ve = s.vx * east[0] + s.vy * east[1];
    const vu = s.vx * up[0] + s.vy * up[1];
    const mx = cx + (ve / v) * 54;
    const my = cy - (vu / v) * 54;
    ctx.strokeStyle = "#3ddc97";
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(mx - 5), Math.round(my - 5), 10, 10);
    ctx.beginPath();
    ctx.moveTo(mx - 9, my);
    ctx.lineTo(mx - 5, my);
    ctx.moveTo(mx + 5, my);
    ctx.lineTo(mx + 9, my);
    ctx.stroke();
  }
  // Měřítko
  const nice = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000];
  const target = 90 / sc;
  const bar = nice.find((n) => n >= target) ?? nice[nice.length - 1];
  ctx.fillStyle = "#f6f1e4";
  ctx.fillRect(12, h - 18, Math.round(bar * sc), 3);
  ctx.font = "11px ui-monospace, monospace";
  ctx.fillText(bar >= 1000 ? `${bar / 1000} km` : `${bar} m`, 12, h - 24);
  void currentMass;
}

export function drawMap(ctx: CanvasRenderingContext2D, s: FlightState, info: RocketInfo, o: DrawOpts) {
  const { w, h } = o;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#05040f";
  ctx.fillRect(0, 0, w, h);
  stars(ctx, w, h, 1, o.time, o.animate);
  const el = orbitOf(s.x, s.y, s.vx, s.vy, PLANET);
  const r = Math.hypot(s.x, s.y);
  const extent = Math.max(PLANET.radius * 1.15, r * 1.15, el.bound && Number.isFinite(el.apoapsis) ? el.apoapsis * 1.1 : 0, o.targetPeriAlt ? (PLANET.radius + o.targetPeriAlt) * 1.15 : 0);
  const sc = (0.46 * Math.min(w, h)) / extent;
  const cx = w / 2;
  const cy = h / 2;
  const P = (x: number, y: number): [number, number] => [cx + x * sc, cy - y * sc];

  // Atmosféra a planeta
  ctx.fillStyle = "rgba(92,160,255,0.22)";
  ctx.beginPath();
  ctx.arc(cx, cy, (PLANET.radius + PLANET.atmTop) * sc, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2b6fb4";
  ctx.beginPath();
  ctx.arc(cx, cy, PLANET.radius * sc, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3ddc97";
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7 + 0.3;
    const rr = PLANET.radius * sc * (0.45 + ((i * 37) % 10) / 22);
    const sz = Math.max(3, PLANET.radius * sc * 0.12);
    ctx.fillRect(Math.round(cx + Math.cos(a) * rr - sz / 2), Math.round(cy - Math.sin(a) * rr - sz / 2), Math.round(sz), Math.round(sz * 0.7));
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, PLANET.radius * sc, 0, Math.PI * 2);
  ctx.stroke();

  // Cílová dráha
  if (o.targetPeriAlt) {
    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = "rgba(255,210,77,0.8)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, (PLANET.radius + o.targetPeriAlt) * sc, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Stopa
  if (s.trail.length >= 4) {
    ctx.strokeStyle = "rgba(255,210,77,0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < s.trail.length; i += 2) {
      const [px, py] = P(s.trail[i], s.trail[i + 1]);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // Předpověď dráhy (kuželosečka)
  if (s.status === "flight" && el.e < 50) {
    const pts = orbitPoints(el, 240);
    const safe = el.periAlt > 0;
    ctx.setLineDash(safe ? [] : [6, 5]);
    ctx.strokeStyle = safe ? "#8ea2ff" : "#ff8080";
    ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      const [px, py] = P(x, y);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    if (el.bound) ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
    // Apoapsis a periapsis
    const mark = (x: number, y: number, label: string, color: string) => {
      const [px, py] = P(x, y);
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(px - 4), Math.round(py - 4), 8, 8);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(Math.round(px - 4), Math.round(py - 4), 8, 8);
      ctx.fillStyle = "#f6f1e4";
      ctx.font = "11px ui-monospace, monospace";
      ctx.fillText(label, Math.round(px + 8), Math.round(py + 4));
    };
    const dir = el.h >= 0 ? 1 : -1;
    void dir;
    mark(el.periapsis * Math.cos(el.argPeri), el.periapsis * Math.sin(el.argPeri), "Pe", "#3ddc97");
    if (el.bound) mark(-el.apoapsis * Math.cos(el.argPeri), -el.apoapsis * Math.sin(el.argPeri), "Ap", "#ffb44d");
  }

  // Raketa
  const [rx, ry] = P(s.x, s.y);
  ctx.save();
  ctx.translate(rx, ry);
  ctx.rotate(s.heading);
  ctx.fillStyle = s.status === "crashed" ? "#ff8080" : "#f6f1e4";
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.lineTo(5, 6);
  ctx.lineTo(-5, 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
  void info;
  void altitude;
}
