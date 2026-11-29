import { arrow, C, circle, clear, line, rect, text } from "../draw";
import { clamp } from "../integrator";
import { fmt } from "../format";
import { defineExperiment } from "../types";
import type { BaseState, Values } from "../types";
import { T } from "../text";

export const P_ATM = 101325;
export const CUBE = 0.3; // hrana krychle v metrech

export interface HydroState extends BaseState {
  /** Výška spodní stěny krychle nad dnem nádoby (m). */
  y: number;
  v: number;
}

/** Hydrostatický tlak v hloubce h: p = p₀ + ρ·g·h. */
export const pressureAt = (p0: number, rho: number, g: number, depth: number) => p0 + rho * g * depth;

/** Ponořená výška krychle (m). */
export const submerged = (y: number, H: number) => clamp(H - y, 0, CUBE);

/** Rovnovážný ponořený podíl plovoucího tělesa = ρ_tělesa / ρ_kapaliny (max. 1). */
export const floatFraction = (rhoBody: number, rho: number) => Math.min(1, rhoBody / rho);

export function hydroAccel(y: number, v: number, p: Values): number {
  const sub = submerged(y, p.H);
  const buoy = (p.rho * p.g * CUBE * CUBE * sub) / (p.rhoB * CUBE * CUBE * CUBE);
  const damp = (0.15 + (4 * sub) / CUBE) * v;
  return buoy - p.g - damp;
}

export function hydroStep(s: HydroState, p: Values, dt: number): HydroState {
  let v = s.v + hydroAccel(s.y, s.v, p) * dt;
  let y = s.y + v * dt;
  if (y <= 0) {
    y = 0;
    v = Math.max(0, v);
  }
  return { t: s.t + dt, y, v };
}

export default defineExperiment<HydroState>({
  id: "hydrostatics",
  title: T.exp.hydrostatics.title,
  group: T.groups.fluids,
  summary: T.exp.hydrostatics.summary,
  params: [
    {
      id: "rho",
      label: "Kapalina",
      unit: "kg/m³",
      min: 800,
      max: 13600,
      step: 1,
      def: 1000,
      live: true,
      choices: [
        { value: 800, label: "Olej (800)" },
        { value: 1000, label: "Voda (1000)" },
        { value: 1025, label: "Mořská voda (1025)" },
        { value: 1260, label: "Glycerin (1260)" },
        { value: 13600, label: "Rtuť (13 600)" },
      ],
    },
    { id: "H", label: "Hloubka kapaliny", unit: "m", min: 0.5, max: 4, step: 0.05, def: 2 },
    { id: "hp", label: "Hloubka sondy", unit: "m", min: 0, max: 4, step: 0.05, def: 1, live: true },
    { id: "rhoB", label: "Hustota tělesa", unit: "kg/m³", min: 200, max: 9000, step: 10, def: 600, live: true, hint: "Dřevo ≈ 600 · led 917 · hliník 2700 · železo 7870" },
    { id: "g", label: "Tíhové zrychlení", unit: "m/s²", min: 1, max: 25, step: 0.01, def: 9.81, live: true },
    { id: "atm", label: "Atmosférický tlak nad hladinou", unit: "", min: 0, max: 1, step: 1, def: 1, live: true, choices: [{ value: 1, label: "Zapnutý (101 325 Pa)" }, { value: 0, label: "Vypnutý (0 Pa)" }] },
  ],
  dt: 1 / 400,
  sampleEvery: 0.05,
  init: (p) => ({ t: 0, y: p.H + 0.05, v: 0 }),
  step: hydroStep,
  sample: (s, p) => {
    const sub = submerged(s.y, p.H);
    return { y: s.y, fb: p.rho * p.g * CUBE * CUBE * sub, w: p.rhoB * p.g * CUBE ** 3 };
  },
  measures: (s, p) => {
    const p0 = p.atm * P_ATM;
    const hp = Math.min(p.hp, p.H);
    const pr = pressureAt(p0, p.rho, p.g, hp);
    const sub = submerged(s.y, p.H);
    return [
      { id: "pabs", label: "Tlak v sondě", unit: "kPa", value: pr / 1000, digits: 1 },
      { id: "pgauge", label: "Přetlak v sondě (ρ·g·h)", unit: "kPa", value: (pr - p0) / 1000, digits: 2 },
      { id: "pbot", label: "Tlak na dně", unit: "kPa", value: pressureAt(p0, p.rho, p.g, p.H) / 1000, digits: 1 },
      { id: "fb", label: "Vztlaková síla", unit: "N", value: p.rho * p.g * CUBE * CUBE * sub, digits: 1 },
      { id: "w", label: "Tíha tělesa", unit: "N", value: p.rhoB * p.g * CUBE ** 3, digits: 1 },
      { id: "sub", label: "Ponořená část tělesa", unit: "%", value: (sub / CUBE) * 100, digits: 0 },
      { id: "eq", label: "Rovnovážná ponořená část", unit: "%", value: floatFraction(p.rhoB, p.rho) * 100, digits: 0 },
    ];
  },
  graphs: [
    {
      id: "p",
      title: "Tlak podle hloubky",
      xLabel: "hloubka [m]",
      yLabel: "p [kPa]",
      series: [],
      curves: (_s, p) => [
        { id: "p", label: "p = p₀ + ρ·g·h", color: C.blue, pts: [0, 1].map((k) => ({ x: k * p.H, y: pressureAt(p.atm * P_ATM, p.rho, p.g, k * p.H) / 1000 })) },
      ],
      marker: (_s, p) => ({ x: Math.min(p.hp, p.H), y: pressureAt(p.atm * P_ATM, p.rho, p.g, Math.min(p.hp, p.H)) / 1000 }),
    },
    {
      id: "forces",
      title: "Vztlak a tíha v čase",
      xLabel: "t [s]",
      yLabel: "F [N]",
      series: [{ key: "fb", label: "vztlak", color: C.blue }, { key: "w", label: "tíha", color: C.red }],
    },
  ],
  formulas: [
    { id: "ph", label: "Hydrostatický tlak", expr: "p = p₀ + ρ · g · h", value: (_s, p) => `${fmt(pressureAt(p.atm * P_ATM, p.rho, p.g, Math.min(p.hp, p.H)) / 1000, 1)} kPa` },
    { id: "fa", label: "Archimédův zákon", expr: "F = ρ · g · V_ponořený" },
    { id: "fl", label: "Plování", expr: "ponořená část = ρ_tělesa / ρ_kapaliny", value: (_s, p) => `${fmt(floatFraction(p.rhoB, p.rho) * 100, 0)} %` },
  ],
  objectives: [
    {
      id: "gauge",
      title: "Najdi hloubku, kde je přetlak 20 kPa",
      hint: "Přetlak je ρ·g·h. V jaké hloubce ve vodě dosáhne 20 kPa? Nastav sondu s přesností 5 kPa na 0,5 kPa.",
      check: ({ p }) => {
        const gauge = p.rho * p.g * Math.min(p.hp, p.H);
        return { done: Math.abs(gauge - 20000) <= 500, note: `přetlak ${fmt(gauge / 1000, 2)} kPa` };
      },
    },
    {
      id: "float",
      title: "Nech těleso plavat a změř ponořenou část",
      hint: "Hustota tělesa musí být menší než hustota kapaliny. Počkej, až se těleso usadí.",
      check: ({ s, p }) => {
        const sub = submerged(s.y, p.H) / CUBE;
        return { done: p.rhoB < p.rho && Math.abs(s.v) < 0.02 && s.y > 0.01 && Math.abs(sub - p.rhoB / p.rho) < 0.03 && s.t > 1.5, note: `ponořeno ${fmt(sub * 100, 0)} %` };
      },
    },
    {
      id: "sink",
      title: "Potop těleso na dno",
      hint: "Potřebuješ hustší těleso, než je kapalina.",
      check: ({ s, p }) => ({ done: p.rhoB > p.rho && s.y < 0.005 && s.t > 1 }),
    },
    {
      id: "iron",
      title: "Přinuť železo plavat",
      hint: "Železo má hustotu 7870 kg/m³. Jaká kapalina je ještě hustší?",
      check: ({ s, p }) => ({ done: p.rhoB >= 7000 && p.rhoB < p.rho && Math.abs(s.v) < 0.02 && s.y > 0.01 && s.t > 1.5 }),
    },
  ],
  explain: [
    "Tlak v kapalině roste lineárně s hloubkou, protože spodní vrstva nese tíhu celého sloupce nad sebou: p = p₀ + ρ·g·h. Tvar nádoby nehraje roli.",
    "Na těleso v kapalině působí vztlak rovný tíze vytlačené kapaliny. Těleso stoupá, dokud je vztlak větší než jeho tíha.",
    "Plovoucí těleso se ponoří právě tolik, aby vytlačená kapalina vážila stejně jako ono. Ponořená část je tedy ρ_tělesa / ρ_kapaliny.",
  ],
  draw: (c, s, p, { w, h }, th) => {
    clear(c, w, h, th);
    const tankW = Math.min(w - 120, 420), tankH = h - 50;
    const x0 = (w - tankW) / 2 - 20, yb = h - 20;
    const k = Math.min(tankH / (p.H * 1.25), 90);
    const surf = yb - p.H * k;
    rect(c, x0, surf, tankW, p.H * k, "rgba(41,163,255,0.28)");
    line(c, x0, surf, x0 + tankW, surf, C.blue, 2);
    c.strokeStyle = th.fg;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x0, yb - tankH);
    c.lineTo(x0, yb);
    c.lineTo(x0 + tankW, yb);
    c.lineTo(x0 + tankW, yb - tankH);
    c.stroke();
    // stupnice hloubky
    for (let d = 0; d <= p.H + 1e-9; d += 0.5) {
      line(c, x0 + tankW, surf + d * k, x0 + tankW + 6, surf + d * k, th.muted, 1);
      text(c, `${fmt(d, 1)} m`, x0 + tankW + 10, surf + d * k + 4, th.muted, { size: 10 });
    }
    // sonda
    const hp = Math.min(p.hp, p.H);
    const sx = x0 + tankW * 0.22;
    line(c, sx, surf - 18, sx, surf + hp * k, th.fg, 2);
    circle(c, sx, surf + hp * k, 6, C.yellow, th.fg, 2);
    const pg = p.rho * p.g * hp;
    arrow(c, sx + 10, surf + hp * k, sx + 10 + Math.min(70, pg / 400), surf + hp * k, C.red, 2);
    arrow(c, sx - 10, surf + hp * k, sx - 10 - Math.min(70, pg / 400), surf + hp * k, C.red, 2);
    text(c, `${fmt((p.atm * P_ATM + pg) / 1000, 1)} kPa`, sx + 16, surf + hp * k - 8, th.fg, { size: 11, bold: true });
    // krychle
    const side = CUBE * k;
    const bx = x0 + tankW * 0.62 - side / 2, by = yb - s.y * k - side;
    const sub = submerged(s.y, p.H);
    rect(c, bx, by, side, side, p.rhoB > p.rho ? C.steel : C.yellow, th.fg, 2);
    const fb = p.rho * p.g * CUBE * CUBE * sub;
    const wt = p.rhoB * p.g * CUBE ** 3;
    const cx = bx + side / 2, cy = by + side / 2, sc = Math.min(1, 80 / Math.max(fb, wt, 1));
    arrow(c, cx, cy, cx, cy + wt * sc, C.red, 2);
    if (fb > 0.1) arrow(c, cx, cy, cx, cy - fb * sc, C.blue, 2);
  },
});
