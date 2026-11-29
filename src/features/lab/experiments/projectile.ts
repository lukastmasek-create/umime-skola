import { arrow, C, circle, clear, line, niceStep, text } from "../draw";
import { clamp, rad, rk4 } from "../integrator";
import { fmt } from "../format";
import { defineExperiment } from "../types";
import type { BaseState, CurveDef, Values } from "../types";
import { T } from "../text";

export interface ProjState extends BaseState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  landed: boolean;
  maxH: number;
  range: number;
  flight: number;
}

/** Přesné řešení bez odporu vzduchu: dolet, doba letu a maximální výška. */
export function vacuumFlight(v0: number, angleDeg: number, g: number, h0: number) {
  const vy0 = v0 * Math.sin(rad(angleDeg));
  const vx = v0 * Math.cos(rad(angleDeg));
  const flight = (vy0 + Math.sqrt(vy0 * vy0 + 2 * g * h0)) / g;
  return { flight, range: vx * flight, maxH: h0 + (vy0 > 0 ? (vy0 * vy0) / (2 * g) : 0), vx, vy0 };
}

/** Zrychlení s kvadratickým odporem F = c v² (c v kg/m). */
export function projAccel(vx: number, vy: number, m: number, c: number, g: number): [number, number] {
  const sp = Math.hypot(vx, vy);
  return [(-c / m) * sp * vx, -g - (c / m) * sp * vy];
}

export function projInit(p: Values): ProjState {
  const vx = p.v0 * Math.cos(rad(p.angle));
  const vy = p.v0 * Math.sin(rad(p.angle));
  return { t: 0, x: 0, y: p.h0, vx, vy, landed: false, maxH: p.h0, range: 0, flight: 0 };
}

export function projStep(s: ProjState, p: Values, dt: number): ProjState {
  if (s.landed) return s;
  const y = rk4([s.x, s.y, s.vx, s.vy], s.t, dt, (_t, q) => {
    const [ax, ay] = projAccel(q[2], q[3], p.m, p.c, p.g);
    return [q[2], q[3], ax, ay];
  });
  const t = s.t + dt;
  if (y[1] <= 0 && s.t > 0) {
    const f = s.y / (s.y - y[1]);
    const xl = s.x + f * (y[0] - s.x);
    return { ...s, t: s.t + f * dt, x: xl, y: 0, vx: s.vx + f * (y[2] - s.vx), vy: s.vy + f * (y[3] - s.vy), landed: true, range: xl, flight: s.t + f * dt };
  }
  return { t, x: y[0], y: y[1], vx: y[2], vy: y[3], landed: false, maxH: Math.max(s.maxH, y[1]), range: 0, flight: 0 };
}

const speed = (s: ProjState) => Math.hypot(s.vx, s.vy);

export default defineExperiment<ProjState>({
  id: "projectile",
  title: T.exp.projectile.title,
  group: T.groups.mechanics,
  summary: T.exp.projectile.summary,
  params: [
    { id: "v0", label: "Počáteční rychlost", unit: "m/s", min: 1, max: 50, step: 1, def: 20 },
    { id: "angle", label: "Úhel výstřelu", unit: "°", min: 0, max: 90, step: 1, def: 30 },
    { id: "h0", label: "Počáteční výška", unit: "m", min: 0, max: 50, step: 1, def: 0 },
    { id: "m", label: "Hmotnost", unit: "kg", min: 0.1, max: 10, step: 0.1, def: 1 },
    { id: "g", label: "Tíhové zrychlení", unit: "m/s²", min: 1, max: 25, step: 0.01, def: 9.81, live: true, hint: "Země 9,81 · Měsíc 1,62 · Mars 3,71 · Jupiter 24,8" },
    { id: "c", label: "Odpor vzduchu c (F = c·v²)", unit: "kg/m", min: 0, max: 0.1, step: 0.001, def: 0, live: true },
  ],
  dt: 1 / 480,
  timeScale: 1,
  sampleEvery: 0.02,
  finished: (s) => s.landed,
  init: projInit,
  step: projStep,
  sample: (s, p) => {
    const v = speed(s);
    const ek = 0.5 * p.m * v * v;
    const ep = p.m * p.g * s.y;
    return { x: s.x, y: s.y, v, vy: s.vy, ek, ep, e: ek + ep };
  },
  measures: (s, p) => {
    const v = speed(s);
    return [
      { id: "t", label: "Čas", unit: "s", value: s.t, digits: 2 },
      { id: "x", label: "Vzdálenost x", unit: "m", value: s.x, digits: 2 },
      { id: "y", label: "Výška y", unit: "m", value: s.y, digits: 2 },
      { id: "v", label: "Rychlost", unit: "m/s", value: v, digits: 2 },
      { id: "maxH", label: "Maximální výška", unit: "m", value: s.maxH, digits: 2 },
      { id: "ek", label: "Kinetická energie", unit: "J", value: 0.5 * p.m * v * v, digits: 1 },
      { id: "ep", label: "Potenciální energie", unit: "J", value: p.m * p.g * s.y, digits: 1 },
      { id: "range", label: "Dolet", unit: "m", value: s.landed ? s.range : NaN, digits: 2, note: s.landed ? undefined : "čeká na dopad" },
    ];
  },
  graphs: [
    {
      id: "traj",
      title: "Dráha (výška podle vzdálenosti)",
      xLabel: "x [m]",
      yLabel: "y [m]",
      xKey: "x",
      series: [{ key: "y", label: "simulace", color: C.blue }],
      curves: (_s, p): CurveDef[] => {
        const r = vacuumFlight(p.v0, p.angle, p.g, p.h0);
        const pts = [];
        for (let i = 0; i <= 60; i++) {
          const t = (r.flight * i) / 60;
          pts.push({ x: r.vx * t, y: Math.max(0, p.h0 + r.vy0 * t - 0.5 * p.g * t * t) });
        }
        return [{ id: "vac", label: "bez odporu (teorie)", color: C.steel, dashed: true, pts }];
      },
      marker: (s) => ({ x: s.x, y: s.y }),
    },
    {
      id: "yt",
      title: "Výška a rychlost v čase",
      xLabel: "t [s]",
      yLabel: "y [m], v [m/s]",
      series: [
        { key: "y", label: "výška y", color: C.blue },
        { key: "v", label: "rychlost v", color: C.red },
      ],
    },
    {
      id: "energy",
      title: "Energie v čase",
      xLabel: "t [s]",
      yLabel: "E [J]",
      series: [
        { key: "ek", label: "kinetická", color: C.red },
        { key: "ep", label: "potenciální", color: C.blue },
        { key: "e", label: "celková", color: C.green },
      ],
    },
  ],
  formulas: [
    { id: "range", label: "Dolet (h₀ = 0, bez odporu)", expr: "d = v₀² · sin(2α) / g", value: (_s, p) => `${fmt(vacuumFlight(p.v0, p.angle, p.g, 0).range, 1)} m` },
    { id: "h", label: "Maximální výška", expr: "h = h₀ + (v₀ sin α)² / (2g)", value: (_s, p) => `${fmt(vacuumFlight(p.v0, p.angle, p.g, p.h0).maxH, 1)} m` },
    { id: "tf", label: "Doba letu", expr: "t = (v₀ sin α + √((v₀ sin α)² + 2 g h₀)) / g", value: (_s, p) => `${fmt(vacuumFlight(p.v0, p.angle, p.g, p.h0).flight, 2)} s` },
    { id: "drag", label: "Odpor vzduchu", expr: "a = −(c/m) · |v| · v" },
  ],
  objectives: [
    {
      id: "maxrange",
      title: "Najdi úhel největšího doletu",
      hint: "Vypni odpor a nastav výšku 0. Zkoušej úhly kolem 45°, dolet se porovná s v₀²/g.",
      check: ({ s, p }) => ({
        done: s.landed && p.c === 0 && p.h0 === 0 && s.range >= 0.99 * ((p.v0 * p.v0) / p.g),
        note: s.landed ? `dolet ${fmt(s.range, 1)} m z možných ${fmt((p.v0 * p.v0) / p.g, 1)} m` : undefined,
      }),
    },
    {
      id: "height20",
      title: "Vystoupej alespoň 20 m vysoko",
      hint: "Výška závisí na svislé složce rychlosti v₀·sin α.",
      check: ({ s }) => ({ done: s.maxH >= 20, note: `zatím ${fmt(s.maxH, 1)} m` }),
    },
    {
      id: "drag",
      title: "Ukaž, že odpor vzduchu zkracuje dolet",
      hint: "Zapni odpor (c > 0) a nech těleso dopadnout. Dolet musí být aspoň o 10 % kratší než bez odporu.",
      check: ({ s, p }) => {
        if (!s.landed || p.c <= 0) return { done: false };
        const vac = vacuumFlight(p.v0, p.angle, p.g, p.h0).range;
        return { done: s.range <= 0.9 * vac, note: `${fmt(s.range, 1)} m místo ${fmt(vac, 1)} m` };
      },
    },
    {
      id: "mass",
      title: "Bez odporu hmotnost dolet nemění",
      hint: "Změň hmotnost, nech odpor vypnutý a ověř, že dolet souhlasí s teorií.",
      check: ({ s, p, touched }) => {
        if (!touched.has("m") || !s.landed || p.c !== 0) return { done: false };
        const vac = vacuumFlight(p.v0, p.angle, p.g, p.h0).range;
        return { done: Math.abs(s.range - vac) / vac < 0.01 };
      },
    },
  ],
  explain: [
    "Vodorovný a svislý pohyb jsou nezávislé. Vodorovně těleso letí stálou rychlostí v₀·cos α, svisle ho brzdí tíže a zrychluje dolů g.",
    "Bez odporu vzduchu je dráha parabola a největšího doletu dosáhneš při 45°. S výškou nad zemí je ideální úhel o něco menší.",
    "Odpor vzduchu roste s druhou mocninou rychlosti. Zkracuje dolet a zmenšuje výšku, přitom těžší těleso (při stejném c) se brzdí méně.",
    "Celková energie bez odporu zůstává stálá: kinetická se mění v potenciální a zpět. S odporem se část energie mění v teplo.",
  ],
  draw: (c, s, p, { w, h }, th, hist) => {
    clear(c, w, h, th);
    const ref = vacuumFlight(p.v0, p.angle, p.g, p.h0);
    const padL = 40, padB = 28, padT = 16, padR = 16;
    const xMax = Math.max(ref.range * 1.08, s.x * 1.05, 10);
    const yMax = Math.max(ref.maxH * 1.15, s.maxH * 1.1, 5);
    const k = Math.min((w - padL - padR) / xMax, (h - padB - padT) / yMax);
    const X = (x: number) => padL + x * k;
    const Y = (y: number) => h - padB - y * k;
    const sx = niceStep(xMax, 6);
    for (let x = 0; x <= xMax; x += sx) {
      line(c, X(x), Y(0), X(x), Y(0) + 4, th.muted, 1);
      text(c, `${fmt(x, 0)}`, X(x), Y(0) + 16, th.muted, { size: 11, align: "center" });
    }
    const sy = niceStep(yMax, 4);
    for (let y = sy; y <= yMax; y += sy) {
      line(c, padL, Y(y), w - padR, Y(y), th.grid, 1);
      text(c, `${fmt(y, 0)}`, padL - 6, Y(y) + 4, th.muted, { size: 11, align: "right" });
    }
    c.fillStyle = "rgba(23,168,100,0.22)";
    c.fillRect(padL, Y(0), w - padL - padR, h - Y(0));
    line(c, padL, Y(0), w - padR, Y(0), C.green, 2);
    text(c, "m", w - padR, Y(0) - 6, th.muted, { size: 11, align: "right" });
    // teoretická parabola
    c.save();
    c.setLineDash([5, 5]);
    c.strokeStyle = C.steel;
    c.lineWidth = 1.5;
    c.beginPath();
    for (let i = 0; i <= 80; i++) {
      const t = (ref.flight * i) / 80;
      const px = X(ref.vx * t), py = Y(Math.max(0, p.h0 + ref.vy0 * t - 0.5 * p.g * t * t));
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.stroke();
    c.restore();
    // stopa
    c.strokeStyle = C.blue;
    c.lineWidth = 2.5;
    c.beginPath();
    hist.forEach((q, i) => (i === 0 ? c.moveTo(X(q.x), Y(q.y)) : c.lineTo(X(q.x), Y(q.y))));
    c.lineTo(X(s.x), Y(s.y));
    c.stroke();
    // dělo
    const a = rad(p.angle);
    line(c, X(0), Y(p.h0), X(0) + Math.cos(a) * 26, Y(p.h0) - Math.sin(a) * 26, th.fg, 5);
    // těleso a vektor rychlosti
    const r = clamp(5 + p.m * 0.9, 5, 12);
    circle(c, X(s.x), Y(s.y), r, C.red, th.fg, 1.5);
    arrow(c, X(s.x), Y(s.y), X(s.x) + s.vx * 1.6, Y(s.y) - s.vy * 1.6, C.violet, 2);
    if (s.landed) text(c, `dolet ${fmt(s.range, 1)} m`, X(s.range), Y(0) - 12, th.fg, { size: 12, align: "center", bold: true });
  },
});
