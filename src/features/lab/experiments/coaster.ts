import { arrow, C, circle, clear, line, rect, text } from "../draw";
import { rk4 } from "../integrator";
import { fmt } from "../format";
import { defineExperiment } from "../types";
import type { BaseState, Values } from "../types";
import { T } from "../text";

export const TRACK_LEN = 24;
export const VALLEY_X = 12;

/** Profil dráhy y = f(x): kopce o výšce 10 m na koncích a údolí 2 m uprostřed. */
export const trackY = (x: number) => 5 + 4 * Math.cos((Math.PI * x) / 12) + Math.cos((Math.PI * x) / 6);
export const trackDy = (x: number) => -(Math.PI / 3) * Math.sin((Math.PI * x) / 12) * (1 + Math.cos((Math.PI * x) / 12));
export const trackDdy = (x: number) => {
  const u = (Math.PI * x) / 12;
  return -(Math.PI / 3) * (Math.PI / 12) * (Math.cos(u) * (1 + Math.cos(u)) - Math.sin(u) * Math.sin(u));
};

/** Najde x na levém svahu (0 až 12), kde je dráha ve výšce hs. */
export function startX(hs: number) {
  let lo = 0, hi = VALLEY_X;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (trackY(mid) > hs) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export interface CoasterState extends BaseState {
  x: number;
  vx: number;
  /** Teplo vzniklé třením na jednotku hmotnosti (J/kg). */
  q: number;
  vmax: number;
  /** Největší výška dosažená na pravé straně dráhy. */
  peakRight: number;
  e0: number;
}

/** Specifická energie (na 1 kg): ½v² + g·y. */
export function specificEnergy(x: number, vx: number, g: number) {
  const dy = trackDy(x);
  return 0.5 * (1 + dy * dy) * vx * vx + g * trackY(x);
}

export function coasterInit(p: Values): CoasterState {
  const x = startX(p.hs);
  return { t: 0, x, vx: 0, q: 0, vmax: 0, peakRight: 0, e0: specificEnergy(x, 0, p.g) };
}

/** Pohyb korálku po drátu y = f(x) s Coulombovým třením μ·N. */
function rhs(y: number[], p: Values): number[] {
  const x = y[0], vx = y[1], dy = trackDy(x), ddy = trackDdy(x);
  const den = 1 + dy * dy, sq = Math.sqrt(den);
  const nOverM = Math.max(0, (p.g + ddy * vx * vx) / sq);
  const gravity = (-dy * (p.g + ddy * vx * vx)) / den;
  const fr = Math.abs(vx) > 1e-9 ? (-p.mu * nOverM * Math.tanh(vx / 0.02)) / sq : 0;
  const speedAlong = sq * Math.abs(vx);
  return [vx, gravity + fr, p.mu * nOverM * speedAlong];
}

export function coasterStep(s: CoasterState, p: Values, dt: number): CoasterState {
  const dy0 = trackDy(s.x), sq0 = Math.sqrt(1 + dy0 * dy0);
  // klid: statické tření udrží vozík na mírném svahu
  if (Math.abs(s.vx) < 1e-3 && p.mu > 0 && (p.g * Math.abs(dy0)) / sq0 <= p.mu * (p.g / sq0)) {
    return { ...s, t: s.t + dt, vx: 0 };
  }
  const y = rk4([s.x, s.vx, s.q], s.t, dt, (_t, q) => rhs(q, p));
  let x = y[0], vx = y[1];
  if (x < 0) { x = -x; vx = Math.abs(vx); }
  if (x > TRACK_LEN) { x = 2 * TRACK_LEN - x; vx = -Math.abs(vx); }
  const dy = trackDy(x), v = Math.sqrt(1 + dy * dy) * Math.abs(vx);
  return { ...s, t: s.t + dt, x, vx, q: y[2], vmax: Math.max(s.vmax, v), peakRight: x > VALLEY_X ? Math.max(s.peakRight, trackY(x)) : s.peakRight };
}

export default defineExperiment<CoasterState>({
  id: "coaster",
  title: T.exp.coaster.title,
  group: T.groups.energy,
  summary: T.exp.coaster.summary,
  params: [
    { id: "hs", label: "Výška startu", unit: "m", min: 3, max: 9.5, step: 0.1, def: 8 },
    { id: "m", label: "Hmotnost vozíku", unit: "kg", min: 100, max: 1000, step: 10, def: 500 },
    { id: "mu", label: "Součinitel tření μ", unit: "", min: 0, max: 0.3, step: 0.005, def: 0.02, live: true },
    { id: "g", label: "Tíhové zrychlení", unit: "m/s²", min: 1, max: 25, step: 0.01, def: 9.81, live: true },
  ],
  dt: 1 / 400,
  timeScale: 1,
  sampleEvery: 0.05,
  init: coasterInit,
  step: coasterStep,
  sample: (s, p) => {
    const dy = trackDy(s.x), v = Math.sqrt(1 + dy * dy) * Math.abs(s.vx);
    const ek = 0.5 * p.m * v * v, ep = p.m * p.g * trackY(s.x), q = p.m * s.q;
    return { ek, ep, q, e: ek + ep + q, v, y: trackY(s.x) };
  },
  measures: (s, p) => {
    const dy = trackDy(s.x), v = Math.sqrt(1 + dy * dy) * Math.abs(s.vx);
    const e0 = p.m * s.e0, ek = 0.5 * p.m * v * v, ep = p.m * p.g * trackY(s.x), q = p.m * s.q;
    return [
      { id: "y", label: "Výška", unit: "m", value: trackY(s.x), digits: 2 },
      { id: "v", label: "Rychlost", unit: "m/s", value: v, digits: 2 },
      { id: "ek", label: "Kinetická energie", unit: "kJ", value: ek / 1000, digits: 2 },
      { id: "ep", label: "Potenciální energie", unit: "kJ", value: ep / 1000, digits: 2 },
      { id: "q", label: "Teplo ze tření", unit: "kJ", value: q / 1000, digits: 2 },
      { id: "e", label: "Součet všech energií", unit: "kJ", value: (ek + ep + q) / 1000, digits: 2, note: `počáteční ${fmt(e0 / 1000, 2)} kJ` },
      { id: "vmax", label: "Největší dosažená rychlost", unit: "m/s", value: s.vmax, digits: 2 },
    ];
  },
  graphs: [
    {
      id: "en",
      title: "Energie v čase",
      xLabel: "t [s]",
      yLabel: "E [J]",
      window: 30,
      series: [
        { key: "ek", label: "kinetická", color: C.red },
        { key: "ep", label: "potenciální", color: C.blue },
        { key: "q", label: "teplo", color: C.yellow },
        { key: "e", label: "součet", color: C.green },
      ],
    },
    { id: "v", title: "Rychlost a výška v čase", xLabel: "t [s]", yLabel: "v [m/s], y [m]", window: 30, series: [{ key: "v", label: "rychlost", color: C.red }, { key: "y", label: "výška", color: C.blue }] },
  ],
  formulas: [
    { id: "ep", label: "Polohová energie", expr: "E_p = m · g · h" },
    { id: "ek", label: "Pohybová energie", expr: "E_k = ½ · m · v²" },
    { id: "cons", label: "Zachování energie", expr: "E_k + E_p + Q = konst.", value: (s, p) => `${fmt((p.m * s.e0) / 1000, 2)} kJ` },
    { id: "v", label: "Rychlost dole bez tření", expr: "v = √(2 · g · Δh)", value: (_s, p) => `${fmt(Math.sqrt(2 * p.g * (p.hs - trackY(VALLEY_X))), 2)} m/s` },
  ],
  objectives: [
    {
      id: "vmax",
      title: "Ověř, že rychlost dole je √(2·g·Δh)",
      hint: "Vypni tření a nech vozík sjet do údolí (2 m nad zemí). Největší rychlost se musí shodovat se vzorcem na 3 %.",
      check: ({ s, p }) => {
        const v = Math.sqrt(2 * p.g * (p.hs - trackY(VALLEY_X)));
        return { done: p.mu === 0 && s.x >= VALLEY_X && Math.abs(s.vmax - v) / v < 0.03, note: `změřeno ${fmt(s.vmax, 2)} m/s, vzorec ${fmt(v, 2)} m/s` };
      },
    },
    {
      id: "climb",
      title: "Bez tření vyjeď na druhý kopec stejně vysoko",
      hint: "Při nulovém tření se energie neztrácí, takže vozík vyjede do původní výšky.",
      check: ({ s, p }) => ({ done: p.mu === 0 && s.peakRight >= 0.98 * p.hs, note: `dosažená výška ${fmt(s.peakRight, 2)} m z ${fmt(p.hs, 2)} m` }),
    },
    {
      id: "heat",
      title: "Přeměň třením aspoň čtvrtinu energie v teplo",
      hint: "Nastav tření μ > 0 a nech vozík jezdit. Součet energií zůstává stálý, jen se část mění v teplo.",
      check: ({ s, p }) => {
        const share = s.q / Math.max(1e-9, s.e0 - p.g * trackY(VALLEY_X));
        return { done: p.mu > 0 && share >= 0.25, note: `teplo ${fmt(share * 100, 0)} % využitelné energie` };
      },
    },
    {
      id: "conserve",
      title: "Sleduj zachování energie",
      hint: "Při nulovém tření nech vozík jezdit 10 s. Součet energií se nesmí změnit o víc než 0,1 %.",
      check: ({ s, p }) => {
        const e = specificEnergy(s.x, s.vx, p.g) + s.q;
        return { done: p.mu === 0 && s.t >= 10 && s.q === 0 && Math.abs(e - s.e0) / s.e0 < 0.001 };
      },
    },
  ],
  explain: [
    "Na vrcholu kopce má vozík největší polohovou energii m·g·h a nulovou rychlost. Při sjezdu se výška mění v rychlost: polohová energie klesá a pohybová roste.",
    "Bez tření se součet obou energií nemění, a proto vozík vyjede na druhém kopci stejně vysoko, ze které startoval. Rychlost dole nezávisí na hmotnosti ani na tvaru dráhy, jen na rozdílu výšek.",
    "Tření mění část mechanické energie v teplo. Celková energie se zachovává, jen mechanická klesá, a proto vozík nakonec zastaví v údolí.",
  ],
  draw: (c, s, p, { w, h }, th) => {
    clear(c, w, h, th);
    const padL = 24, padR = 24, baseY = h - 28, barW = 90;
    const k = Math.min((w - padL - padR - barW) / TRACK_LEN, (baseY - 14) / 11);
    const X = (x: number) => padL + x * k, Y = (y: number) => baseY - y * k;
    c.beginPath();
    c.moveTo(X(0), baseY);
    for (let x = 0; x <= TRACK_LEN; x += 0.2) c.lineTo(X(x), Y(trackY(x)));
    c.lineTo(X(TRACK_LEN), baseY);
    c.closePath();
    c.fillStyle = "rgba(138,147,168,0.22)";
    c.fill();
    c.strokeStyle = th.fg;
    c.lineWidth = 3;
    c.beginPath();
    for (let x = 0; x <= TRACK_LEN; x += 0.2) {
      if (x === 0) c.moveTo(X(x), Y(trackY(x)));
      else c.lineTo(X(x), Y(trackY(x)));
    }
    c.stroke();
    line(c, X(0), Y(p.hs), X(TRACK_LEN), Y(p.hs), C.steel, 1, [4, 4]);
    text(c, `start ${fmt(p.hs, 1)} m`, X(TRACK_LEN) - 4, Y(p.hs) - 5, th.muted, { size: 11, align: "right" });
    // vozík
    const y = trackY(s.x), ang = Math.atan(trackDy(s.x));
    c.save();
    c.translate(X(s.x), Y(y));
    c.rotate(-ang);
    rect(c, -14, -17, 28, 12, C.red, th.fg, 2);
    circle(c, -8, -3, 4, th.fg);
    circle(c, 8, -3, 4, th.fg);
    c.restore();
    const dy = trackDy(s.x), v = Math.sqrt(1 + dy * dy) * Math.abs(s.vx);
    if (v > 0.2) arrow(c, X(s.x), Y(y) - 24, X(s.x) + Math.sign(s.vx) * Math.min(60, v * 5), Y(y) - 24, C.violet, 2);
    // sloupce energie
    const e0 = p.m * s.e0, bx = w - barW + 4, bh = baseY - 30;
    const ek = 0.5 * p.m * v * v, ep = p.m * p.g * y, q = p.m * s.q;
    const parts: [string, number, string][] = [["Ek", ek, C.red], ["Ep", ep, C.blue], ["Q", q, C.yellow]];
    let acc = 0;
    rect(c, bx, baseY - bh, 30, bh, null, th.grid, 1);
    for (const [, val, col] of parts) {
      const hh = (val / Math.max(e0, 1)) * bh;
      rect(c, bx, baseY - acc - hh, 30, hh, col);
      acc += hh;
    }
    text(c, "energie", bx + 15, baseY - bh - 8, th.muted, { size: 11, align: "center" });
    parts.forEach(([n, , col], i) => {
      circle(c, bx + 44, baseY - bh + 12 + i * 18, 4, col);
      text(c, n, bx + 52, baseY - bh + 16 + i * 18, th.fg, { size: 11 });
    });
  },
});
