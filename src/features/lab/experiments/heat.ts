import { arrow, C, clear, line, rect, text } from "../draw";
import { clamp } from "../integrator";
import { fmt } from "../format";
import { defineExperiment } from "../types";
import type { BaseState, Values } from "../types";
import { T } from "../text";

export interface HeatState extends BaseState {
  T1: number;
  T2: number;
  T10: number;
  T20: number;
}

export const heatCap = (m: number, c: number) => m * c;
/** Rovnovážná teplota (kalorimetrická rovnice). */
export const finalTemperature = (C1: number, T1: number, C2: number, T2: number) => (C1 * T1 + C2 * T2) / (C1 + C2);
/** Časová konstanta vyrovnávání: τ = 1 / (G·(1/C₁ + 1/C₂)). */
export const timeConstant = (C1: number, C2: number, G: number) => 1 / (G * (1 / C1 + 1 / C2));

const caps = (p: Values) => ({ C1: heatCap(p.m1, p.c1), C2: heatCap(p.m2, p.c2) });
const tau = (p: Values) => timeConstant(caps(p).C1, caps(p).C2, p.G);

/** Přesný krok pro stálou vodivost G: rozdíl teplot klesá exponenciálně, energie se zachovává. */
export function heatStep(s: HeatState, p: Values, dt: number): HeatState {
  const { C1, C2 } = caps(p);
  const Tf = finalTemperature(C1, s.T1, C2, s.T2);
  const d = (s.T1 - s.T2) * Math.exp(-dt / timeConstant(C1, C2, p.G));
  return { ...s, t: s.t + dt, T1: Tf + (C2 / (C1 + C2)) * d, T2: Tf - (C1 / (C1 + C2)) * d };
}

const tempColor = (Tc: number) => {
  const f = clamp(Tc / 100, 0, 1);
  return `rgb(${Math.round(41 + 214 * f)},${Math.round(163 - 73 * f)},${Math.round(255 - 195 * f)})`;
};

const MATERIALS = [
  { value: 4186, label: "Voda (4186)" },
  { value: 2100, label: "Led / olej (2100)" },
  { value: 900, label: "Hliník (900)" },
  { value: 450, label: "Železo (450)" },
  { value: 385, label: "Měď (385)" },
];

export default defineExperiment<HeatState>({
  id: "heat",
  title: T.exp.heat.title,
  group: T.groups.thermo,
  summary: T.exp.heat.summary,
  params: [
    { id: "m1", label: "Hmotnost tělesa 1", unit: "kg", min: 0.05, max: 2, step: 0.05, def: 0.5 },
    { id: "c1", label: "Měrná tepelná kapacita tělesa 1", unit: "J/(kg·K)", min: 385, max: 4186, step: 1, def: 4186, choices: MATERIALS },
    { id: "T1", label: "Počáteční teplota tělesa 1", unit: "°C", min: 0, max: 100, step: 1, def: 90 },
    { id: "m2", label: "Hmotnost tělesa 2", unit: "kg", min: 0.05, max: 2, step: 0.05, def: 0.5 },
    { id: "c2", label: "Měrná tepelná kapacita tělesa 2", unit: "J/(kg·K)", min: 385, max: 4186, step: 1, def: 385, choices: MATERIALS },
    { id: "T2", label: "Počáteční teplota tělesa 2", unit: "°C", min: 0, max: 100, step: 1, def: 20 },
    { id: "G", label: "Tepelná vodivost styku G", unit: "W/K", min: 1, max: 50, step: 0.5, def: 10, live: true },
  ],
  dt: (p) => Math.max(tau(p) / 300, 1e-3),
  timeScale: (p) => tau(p) / 6,
  sampleEvery: (p) => tau(p) / 100,
  finished: (s) => Math.abs(s.T1 - s.T2) < 0.01,
  init: (p) => ({ t: 0, T1: p.T1, T2: p.T2, T10: p.T1, T20: p.T2 }),
  step: heatStep,
  sample: (s, p) => ({ T1: s.T1, T2: s.T2, P: p.G * (s.T1 - s.T2) }),
  measures: (s, p) => {
    const { C1, C2 } = caps(p);
    return [
      { id: "T1", label: "Teplota tělesa 1", unit: "°C", value: s.T1, digits: 2 },
      { id: "T2", label: "Teplota tělesa 2", unit: "°C", value: s.T2, digits: 2 },
      { id: "dT", label: "Rozdíl teplot", unit: "K", value: s.T1 - s.T2, digits: 2 },
      { id: "Tf", label: "Rovnovážná teplota", unit: "°C", value: finalTemperature(C1, s.T1, C2, s.T2), digits: 2 },
      { id: "Q", label: "Předané teplo", unit: "kJ", value: (C1 * (s.T10 - s.T1)) / 1000, digits: 2 },
      { id: "P", label: "Tepelný tok G·ΔT", unit: "W", value: p.G * (s.T1 - s.T2), digits: 1 },
      { id: "tau", label: "Časová konstanta τ", unit: "s", value: tau(p), digits: 1 },
      { id: "C", label: "Tepelné kapacity C₁ / C₂", unit: "J/K", value: C1, digits: 0, note: `${fmt(C2, 0)} J/K` },
    ];
  },
  graphs: [
    {
      id: "T",
      title: "Teploty těles v čase",
      xLabel: "t [s]",
      yLabel: "T [°C]",
      series: [{ key: "T1", label: "těleso 1", color: C.red }, { key: "T2", label: "těleso 2", color: C.blue }],
      curves: (s, p) => {
        const { C1, C2 } = caps(p), Tf = finalTemperature(C1, s.T10, C2, s.T20), ta = tau(p);
        return [{ id: "Tf", label: "rovnovážná teplota", color: C.green, dashed: true, pts: [{ x: 0, y: Tf }, { x: 6 * ta, y: Tf }] }];
      },
    },
    { id: "P", title: "Tepelný tok v čase", xLabel: "t [s]", yLabel: "P [W]", series: [{ key: "P", label: "G·ΔT", color: C.violet }] },
  ],
  formulas: [
    { id: "Q", label: "Teplo", expr: "Q = m · c · Δt" },
    { id: "cal", label: "Kalorimetrická rovnice", expr: "m₁c₁(t₁ − t) = m₂c₂(t − t₂)", value: (s, p) => `t = ${fmt(finalTemperature(heatCap(p.m1, p.c1), s.T10, heatCap(p.m2, p.c2), s.T20), 2)} °C` },
    { id: "exp", label: "Vyrovnávání (Newton)", expr: "ΔT(t) = ΔT₀ · e^(−t/τ)", value: (_s, p) => `τ = ${fmt(tau(p), 1)} s` },
  ],
  objectives: [
    {
      id: "eq",
      title: "Nech tělesa vyrovnat teploty",
      hint: "Spusť pokus a počkej, až se rozdíl teplot zmenší pod 0,5 K.",
      check: ({ s }) => ({ done: s.t > 0 && Math.abs(s.T1 - s.T2) < 0.5, note: `rozdíl ${fmt(s.T1 - s.T2, 2)} K` }),
    },
    {
      id: "mid",
      title: "Rovnovážná teplota přesně uprostřed",
      hint: "Společná teplota je uprostřed mezi počátečními jen tehdy, když mají tělesa stejnou tepelnou kapacitu m·c. Jak to nastavíš?",
      check: ({ s, p }) => {
        const { C1, C2 } = caps(p);
        if (Math.abs(s.T10 - s.T20) < 20 || Math.abs(s.T1 - s.T2) > 1) return { done: false };
        const Tf = finalTemperature(C1, s.T10, C2, s.T20);
        return { done: Math.abs(Tf - (s.T10 + s.T20) / 2) < 1, note: `rovnováha ${fmt(Tf, 1)} °C` };
      },
    },
    {
      id: "fast",
      title: "Vyrovnej teploty do 30 s",
      hint: "Zvyš tepelnou vodivost styku nebo zmenši hmotnosti.",
      check: ({ s }) => ({ done: Math.abs(s.T1 - s.T2) < 1 && s.t < 30 && s.t > 0 }),
    },
  ],
  explain: [
    "Teplo přechází z teplejšího tělesa na chladnější, dokud se teploty nevyrovnají. Žádná energie se neztrácí: co jedno těleso odevzdá, to druhé přijme.",
    "Zda se těleso ohřívá rychle, určuje jeho tepelná kapacita C = m·c. Voda má velké c, proto se ohřívá i ochlazuje pomalu a výsledná teplota je blíž její počáteční hodnotě.",
    "Rozdíl teplot klesá exponenciálně s časovou konstantou τ. Čím větší styk, tím menší τ.",
  ],
  draw: (c, s, p, { w, h }, th) => {
    clear(c, w, h, th);
    const bw = Math.min(150, w * 0.28), bh = Math.min(170, h - 80), y0 = h - 50;
    const x1 = w / 2 - bw - 36, x2 = w / 2 + 36;
    for (const [x, T, label, m] of [[x1, s.T1, "těleso 1", p.m1], [x2, s.T2, "těleso 2", p.m2]] as const) {
      const hh = bh * (0.65 + 0.35 * clamp(m / 2, 0, 1));
      rect(c, x, y0 - hh, bw, hh, tempColor(T), th.fg, 3);
      text(c, label, x + bw / 2, y0 + 18, th.fg, { size: 12, align: "center", bold: true });
      text(c, `${fmt(T, 1)} °C`, x + bw / 2, y0 - hh / 2 + 5, "#101020", { size: 15, align: "center", bold: true });
    }
    line(c, x1 + bw, y0 - bh * 0.4, x2, y0 - bh * 0.4, th.fg, 6);
    const P = p.G * (s.T1 - s.T2);
    if (Math.abs(P) > 1) {
      const len = clamp(Math.abs(P) / 4, 12, 32);
      const dir = Math.sign(P), cx = w / 2;
      arrow(c, cx - dir * len, y0 - bh * 0.4 - 22, cx + dir * len, y0 - bh * 0.4 - 22, C.red, 3);
      text(c, `${fmt(Math.abs(P), 0)} W`, cx, y0 - bh * 0.4 - 32, th.fg, { size: 12, align: "center", bold: true });
    }
  },
});
