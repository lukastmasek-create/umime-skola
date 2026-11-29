import { C, circle, clear, line, text, arrow } from "../draw";
import { deg, rad, rk4 } from "../integrator";
import { fmt } from "../format";
import { defineExperiment } from "../types";
import type { BaseState, Values } from "../types";
import { T } from "../text";

export interface PendState extends BaseState {
  th: number;
  w: number;
  lastUp: number;
  period: number;
  crossings: number;
  peak: number;
  maxPeak: number;
}

/** Aritmeticko-geometrický průměr. */
export function agm(a: number, b: number) {
  for (let i = 0; i < 40; i++) {
    const an = (a + b) / 2;
    b = Math.sqrt(a * b);
    a = an;
    if (Math.abs(a - b) < 1e-15) break;
  }
  return a;
}

/** Perioda malých kmitů T₀ = 2π√(l/g). */
export const smallPeriod = (L: number, g: number) => 2 * Math.PI * Math.sqrt(L / g);

/** Přesná perioda pro libovolnou amplitudu: T = T₀ · 2K(k)/π, k = sin(θ₀/2). */
export function exactPeriod(L: number, g: number, ampDeg: number) {
  const k = Math.sin(rad(ampDeg) / 2);
  const K = Math.PI / (2 * agm(1, Math.sqrt(1 - k * k)));
  return smallPeriod(L, g) * ((2 * K) / Math.PI);
}

export function pendInit(p: Values): PendState {
  const th = rad(p.amp);
  return { t: 0, th, w: 0, lastUp: -1, period: 0, crossings: 0, peak: th, maxPeak: th };
}

export function pendStep(s: PendState, p: Values, dt: number): PendState {
  const y = rk4([s.th, s.w], s.t, dt, (_t, q) => [q[1], -(p.g / p.L) * Math.sin(q[0]) - p.b * q[1]]);
  let { lastUp, period, crossings, peak } = s;
  if (s.th < 0 && y[0] >= 0) {
    const tc = s.t + (dt * -s.th) / (y[0] - s.th);
    if (lastUp >= 0) {
      period = tc - lastUp;
      crossings++;
    }
    lastUp = tc;
  }
  if ((s.w > 0 && y[1] <= 0) || (s.w < 0 && y[1] >= 0)) peak = Math.abs(y[0]);
  return { t: s.t + dt, th: y[0], w: y[1], lastUp, period, crossings, peak, maxPeak: Math.max(s.maxPeak, peak) };
}

export default defineExperiment<PendState>({
  id: "pendulum",
  title: T.exp.pendulum.title,
  group: T.groups.mechanics,
  summary: T.exp.pendulum.summary,
  params: [
    { id: "L", label: "Délka závěsu", unit: "m", min: 0.2, max: 5, step: 0.05, def: 1 },
    { id: "g", label: "Tíhové zrychlení", unit: "m/s²", min: 1, max: 25, step: 0.01, def: 9.81 },
    { id: "amp", label: "Počáteční výchylka", unit: "°", min: 1, max: 170, step: 1, def: 10 },
    { id: "m", label: "Hmotnost závaží", unit: "kg", min: 0.1, max: 5, step: 0.1, def: 1, hint: "Perioda na hmotnosti nezávisí." },
    { id: "b", label: "Tlumení", unit: "1/s", min: 0, max: 1, step: 0.01, def: 0, live: true },
  ],
  dt: 1 / 600,
  timeScale: 1,
  sampleEvery: 0.03,
  init: pendInit,
  step: pendStep,
  sample: (s, p) => {
    const v = p.L * s.w;
    const ek = 0.5 * p.m * v * v;
    const ep = p.m * p.g * p.L * (1 - Math.cos(s.th));
    return { th: deg(s.th), w: s.w, ek, ep, e: ek + ep };
  },
  measures: (s, p) => [
    { id: "th", label: "Výchylka", unit: "°", value: deg(s.th), digits: 1 },
    { id: "w", label: "Úhlová rychlost", unit: "rad/s", value: s.w, digits: 2 },
    { id: "T", label: "Změřená perioda", unit: "s", value: s.crossings > 0 ? s.period : NaN, digits: 3, note: s.crossings > 0 ? undefined : "po dvou průchodech" },
    { id: "T0", label: "Vzorec 2π√(l/g)", unit: "s", value: smallPeriod(p.L, p.g), digits: 3 },
    { id: "Tx", label: "Přesná perioda pro amplitudu", unit: "s", value: exactPeriod(p.L, p.g, p.amp), digits: 3 },
    { id: "peak", label: "Poslední maximum výchylky", unit: "°", value: deg(s.peak), digits: 1 },
    { id: "v", label: "Rychlost závaží", unit: "m/s", value: p.L * s.w, digits: 2 },
  ],
  graphs: [
    { id: "th", title: "Výchylka v čase", xLabel: "t [s]", yLabel: "θ [°]", series: [{ key: "th", label: "výchylka", color: C.blue }], window: 20 },
    { id: "phase", title: "Fázový portrét", xLabel: "θ [°]", yLabel: "ω [rad/s]", xKey: "th", series: [{ key: "w", label: "ω(θ)", color: C.violet }], marker: (s) => ({ x: deg(s.th), y: s.w }) },
    {
      id: "en",
      title: "Energie v čase",
      xLabel: "t [s]",
      yLabel: "E [J]",
      window: 20,
      series: [
        { key: "ek", label: "kinetická", color: C.red },
        { key: "ep", label: "potenciální", color: C.blue },
        { key: "e", label: "celková", color: C.green },
      ],
    },
  ],
  formulas: [
    { id: "T0", label: "Malé kmity", expr: "T₀ = 2π · √(l / g)", value: (_s, p) => `${fmt(smallPeriod(p.L, p.g), 3)} s` },
    { id: "Tx", label: "Velká amplituda", expr: "T = T₀ · 2K(sin(θ₀/2)) / π", value: (_s, p) => `${fmt(exactPeriod(p.L, p.g, p.amp), 3)} s` },
    { id: "eq", label: "Pohybová rovnice", expr: "θ'' = −(g/l) · sin θ − b · θ'" },
    { id: "E", label: "Energie", expr: "E = ½·m·v² + m·g·l·(1 − cos θ)" },
  ],
  objectives: [
    {
      id: "small",
      title: "Změř periodu malých kmitů",
      hint: "Nech kyvadlo s výchylkou do 10° a bez tlumení kmitat aspoň tři průchody. Změřená perioda se musí shodovat s 2π√(l/g) na 1,5 %.",
      check: ({ s, p }) => {
        if (s.crossings < 2 || p.amp > 10 || p.b > 0) return { done: false };
        const T0 = smallPeriod(p.L, p.g);
        return { done: Math.abs(s.period - T0) / T0 < 0.015, note: `změřeno ${fmt(s.period, 3)} s, vzorec ${fmt(T0, 3)} s` };
      },
    },
    {
      id: "double",
      title: "Zdvojnásob periodu oproti kyvadlu o délce 1 m",
      hint: "Perioda roste s odmocninou délky. Kolikrát musíš délku zvětšit, aby se perioda zdvojnásobila?",
      check: ({ s, p }) => {
        if (s.crossings < 2 || p.amp > 20 || p.b > 0) return { done: false };
        const ref = 2 * smallPeriod(1, p.g);
        return { done: Math.abs(s.period - ref) / ref < 0.03, note: `perioda ${fmt(s.period, 2)} s, cíl ${fmt(ref, 2)} s` };
      },
    },
    {
      id: "large",
      title: "Velká amplituda prodlužuje periodu",
      hint: "Nastav výchylku aspoň 80° a porovnej změřenou periodu s T₀. Musí být aspoň o 12 % delší.",
      check: ({ s, p }) => {
        if (s.crossings < 2 || p.amp < 80 || p.b > 0) return { done: false };
        const T0 = smallPeriod(p.L, p.g);
        return { done: s.period / T0 >= 1.12, note: `T / T₀ = ${fmt(s.period / T0, 3)}` };
      },
    },
    {
      id: "damp",
      title: "Nech kmity utlumit na polovinu",
      hint: "Zapni tlumení a počkej, až poslední maximum výchylky klesne pod polovinu počáteční.",
      check: ({ s, p }) => ({ done: p.b > 0 && s.t > 1 && s.peak < 0.5 * rad(p.amp), note: `maximum ${fmt(deg(s.peak), 1)}°` }),
    },
  ],
  explain: [
    "Pro malé výchylky se vratná síla chová jako lineární a kyvadlo kmitá harmonicky s periodou T₀ = 2π√(l/g). Hmotnost závaží v ní není.",
    "Při velkých výchylkách je vratná síla úměrná sin θ, ne θ. Pohyb už není harmonický a perioda se prodlužuje. Při 90° je o 18 % delší.",
    "Fázový portrét ukazuje výchylku a rychlost najednou. Bez tlumení je to uzavřená křivka, s tlumením se stáčí do středu.",
    "Bez tlumení se celková energie zachovává. S tlumením se mění v teplo a amplituda klesá exponenciálně.",
  ],
  draw: (c, s, p, { w, h }, th) => {
    clear(c, w, h, th);
    const px = w / 2, py = 24;
    const L = Math.min(h - 70, (w - 40) * 0.5);
    const k = L / p.L;
    const bx = px + Math.sin(s.th) * L, by = py + Math.cos(s.th) * L;
    // oblouk amplitudy
    c.save();
    c.strokeStyle = th.grid;
    c.setLineDash([4, 5]);
    c.beginPath();
    c.arc(px, py, L, Math.PI / 2 - rad(p.amp), Math.PI / 2 + rad(p.amp));
    c.stroke();
    c.restore();
    line(c, px, py, px, py + L + 14, th.grid, 1, [3, 4]);
    line(c, px - 40, py, px + 40, py, th.fg, 4);
    line(c, px, py, bx, by, th.fg, 2);
    const r = 9 + p.m * 2.4;
    circle(c, bx, by, r, C.red, th.fg, 2);
    // vektor rychlosti
    const vx = Math.cos(s.th) * s.w * p.L * k * 0.18, vy = -Math.sin(s.th) * s.w * p.L * k * 0.18;
    arrow(c, bx, by, bx + vx, by + vy, C.violet, 2);
    text(c, `θ = ${fmt(deg(s.th), 1)}°`, px + 8, py + 44, th.fg, { size: 12 });
    text(c, `l = ${fmt(p.L, 2)} m`, px + 8, py + 60, th.muted, { size: 12 });
  },
});
