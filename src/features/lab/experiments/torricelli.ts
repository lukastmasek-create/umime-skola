import { arrow, C, circle, clear, line, rect, text } from "../draw";
import { clamp } from "../integrator";
import { fmt } from "../format";
import { defineExperiment } from "../types";
import type { BaseState, Values } from "../types";
import { T } from "../text";

export interface TankState extends BaseState {
  /** Hladina nad dnem nádoby (m). */
  h: number;
  /** Objem, který už vyvěhl (m³). */
  out: number;
}

/** Torricelliho vzorec: rychlost výtoku v = √(2·g·h). */
export const outflowSpeed = (g: number, head: number) => Math.sqrt(2 * g * Math.max(0, head));
/** Dostřik proudu z otvoru ve výšce yh nad podlahou při hloubce otvoru pod hladinou `head`: x = 2·√(head·yh). */
export const jetRange = (head: number, yh: number) => 2 * Math.sqrt(Math.max(0, head) * Math.max(0, yh));
/** Doba vyprázdnění nádoby o průřezu A otvorem a (koeficient výtoku Cd). */
export const drainTime = (head0: number, A: number, a: number, Cd: number, g: number) => (A / (Cd * a)) * Math.sqrt((2 * head0) / g);

const areas = (p: Values) => ({ A: (Math.PI * (p.D / 100) ** 2) / 4, a: (Math.PI * (p.d / 1000) ** 2) / 4 });

export function tankStep(s: TankState, p: Values, dt: number): TankState {
  const head = s.h - p.yh;
  if (head <= 0) return { ...s, t: s.t + dt };
  const { A, a } = areas(p);
  if (p.refill === 1) return { t: s.t + dt, h: s.h, out: s.out + p.Cd * a * outflowSpeed(p.g, head) * dt };
  // pro u = √(h − yh) platí du/dt = −Cd·a·√(2g) / (2A) = konst., takže krok je přesný
  const u = Math.sqrt(head), k = (p.Cd * a * Math.sqrt(2 * p.g)) / (2 * A);
  const un = Math.max(0, u - k * dt);
  const hn = p.yh + un * un;
  return { t: s.t + dt, h: hn, out: s.out + A * (s.h - hn) };
}

const tScale = (p: Values) => {
  const { A, a } = areas(p);
  return clamp(drainTime(Math.max(0.05, p.H0 - p.yh), A, a, p.Cd, p.g) / 30, 1, 2000);
};

export default defineExperiment<TankState>({
  id: "torricelli",
  title: T.exp.torricelli.title,
  group: T.groups.fluids,
  summary: T.exp.torricelli.summary,
  params: [
    { id: "H0", label: "Počáteční hladina", unit: "m", min: 0.5, max: 3, step: 0.05, def: 2 },
    { id: "yh", label: "Výška otvoru nade dnem", unit: "m", min: 0.05, max: 2.5, step: 0.05, def: 0.2, live: true },
    { id: "d", label: "Průměr otvoru", unit: "mm", min: 2, max: 40, step: 1, def: 15, live: true },
    { id: "D", label: "Průměr nádoby", unit: "cm", min: 15, max: 100, step: 1, def: 30, live: true },
    { id: "Cd", label: "Součinitel výtoku", unit: "", min: 0.5, max: 1, step: 0.01, def: 0.62, live: true },
    { id: "g", label: "Tíhové zrychlení", unit: "m/s²", min: 1, max: 25, step: 0.01, def: 9.81, live: true },
    { id: "refill", label: "Doplňování vody", unit: "", min: 0, max: 1, step: 1, def: 0, live: true, choices: [{ value: 0, label: "Bez doplňování" }, { value: 1, label: "Hladina se udržuje" }] },
  ],
  dt: (p) => tScale(p) / 60,
  timeScale: tScale,
  sampleEvery: (p) => tScale(p) / 10,
  finished: (s, p) => p.refill !== 1 && s.h - p.yh <= 1e-9,
  init: (p) => ({ t: 0, h: p.H0, out: 0 }),
  step: tankStep,
  sample: (s, p) => ({ h: s.h, v: outflowSpeed(p.g, s.h - p.yh), x: jetRange(s.h - p.yh, p.yh) }),
  measures: (s, p) => {
    const { A, a } = areas(p), head = Math.max(0, s.h - p.yh), v = outflowSpeed(p.g, head);
    return [
      { id: "h", label: "Hladina", unit: "m", value: s.h, digits: 3 },
      { id: "head", label: "Hloubka otvoru pod hladinou", unit: "m", value: head, digits: 3 },
      { id: "v", label: "Rychlost výtoku √(2gh)", unit: "m/s", value: v, digits: 2 },
      { id: "Q", label: "Průtok Cd·a·v", unit: "l/s", value: p.Cd * a * v * 1000, digits: 3 },
      { id: "x", label: "Dostřik proudu", unit: "m", value: jetRange(head, p.yh), digits: 2 },
      { id: "p", label: "Přetlak u otvoru ρ·g·h", unit: "kPa", value: (1000 * p.g * head) / 1000, digits: 2 },
      { id: "rest", label: "Zbývá vody nad otvorem", unit: "l", value: A * head * 1000, digits: 1 },
      { id: "left", label: "Zbývá do vyprázdnění", unit: "s", value: p.refill === 1 ? NaN : drainTime(head, A, a, p.Cd, p.g), digits: 0 },
    ];
  },
  graphs: [
    { id: "h", title: "Hladina v čase", xLabel: "t [s]", yLabel: "h [m]", series: [{ key: "h", label: "hladina", color: C.blue }] },
    { id: "v", title: "Rychlost výtoku a dostřik v čase", xLabel: "t [s]", yLabel: "v [m/s], x [m]", series: [{ key: "v", label: "rychlost v", color: C.red }, { key: "x", label: "dostřik x", color: C.green }] },
    {
      id: "range",
      title: "Dostřik podle výšky otvoru (při aktuální hladině)",
      xLabel: "výška otvoru [m]",
      yLabel: "x [m]",
      series: [],
      curves: (s) => {
        const pts = [];
        for (let y = 0; y <= s.h; y += s.h / 40) pts.push({ x: y, y: jetRange(s.h - y, y) });
        return [{ id: "x", label: "x = 2√((h−y)·y)", color: C.violet, pts }];
      },
      marker: (s, p) => ({ x: p.yh, y: jetRange(s.h - p.yh, p.yh) }),
    },
  ],
  formulas: [
    { id: "tor", label: "Torricelliho vzorec", expr: "v = √(2 · g · h)", value: (s, p) => `${fmt(outflowSpeed(p.g, s.h - p.yh), 2)} m/s` },
    { id: "ber", label: "Bernoulliho rovnice", expr: "p + ½·ρ·v² + ρ·g·y = konst." },
    { id: "rng", label: "Dostřik", expr: "x = 2 · √(h · y)", value: (s, p) => `${fmt(jetRange(s.h - p.yh, p.yh), 2)} m` },
    { id: "dr", label: "Doba vyprázdnění", expr: "T = (A / (Cd · a)) · √(2h/g)" },
  ],
  objectives: [
    {
      id: "range",
      title: "Najdi výšku otvoru s největším dostřikem",
      hint: "Dostřik je největší, když je otvor v polovině výšky hladiny nad dnem. Pak je x rovno výšce hladiny.",
      check: ({ s, p }) => {
        const x = jetRange(s.h - p.yh, p.yh);
        return { done: s.h - p.yh > 0.01 && x >= 0.98 * s.h, note: `dostřik ${fmt(x, 2)} m z možných ${fmt(s.h, 2)} m` };
      },
    },
    {
      id: "speed5",
      title: "Nastav rychlost výtoku 5 m/s",
      hint: "Rychlost závisí jen na hloubce otvoru pod hladinou: h = v² / (2g).",
      check: ({ s, p }) => ({ done: Math.abs(outflowSpeed(p.g, s.h - p.yh) - 5) < 0.1, note: `rychlost ${fmt(outflowSpeed(p.g, s.h - p.yh), 2)} m/s` }),
    },
    {
      id: "fast",
      title: "Vyprázdni nádobu za méně než 60 s",
      hint: "Zvětši otvor nebo zmenši nádobu. Čas se měří po úplném vyprázdnění.",
      check: ({ s, p }) => ({ done: p.refill !== 1 && s.h - p.yh <= 1e-9 && s.t < 60, note: s.h - p.yh <= 1e-9 ? `čas ${fmt(s.t, 1)} s` : undefined }),
    },
    {
      id: "steady",
      title: "Udrž stálou hladinu",
      hint: "Zapni doplňování vody a nech pokus 10 s běžet. Rychlost výtoku se nemění.",
      check: ({ s, p }) => ({ done: p.refill === 1 && s.t > 10 && Math.abs(s.h - p.H0) < 1e-6 }),
    },
  ],
  explain: [
    "Z Bernoulliho rovnice plyne, že voda vytéká z otvoru ve hloubce h stejnou rychlostí, jakou by získalo těleso volným pádem z výšky h: v = √(2gh).",
    "Čím nižší hladina, tím menší rychlost, a proto se nádoba nevyprazdňuje stejným tempem. Hladina klesá se stálým rozdílem druhých odmocnin.",
    "Dostřik proudu je kombinace vodorovné rychlosti výtoku a pádu z výšky otvoru. Je největší, když je otvor přesně v půlce hladiny.",
  ],
  draw: (c, s, p, { w, h }, th, hist) => {
    clear(c, w, h, th);
    void hist;
    const floor = h - 24;
    const k = Math.min((floor - 14) / (Math.max(p.H0, 1) * 1.1), (w - 60) / (0.9 + Math.max(p.H0, 1) * 1.05));
    const tx = 20, tw = 0.9 * k;
    const X = (x: number) => tx + tw + x * k, Y = (y: number) => floor - y * k;
    const head = Math.max(0, s.h - p.yh);
    rect(c, tx, Y(s.h), tw, s.h * k, "rgba(41,163,255,0.4)");
    line(c, tx, Y(s.h), tx + tw, Y(s.h), C.blue, 2);
    c.strokeStyle = th.fg;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(tx, Y(Math.max(p.H0, 1) * 1.05));
    c.lineTo(tx, floor);
    c.lineTo(tx + tw, floor);
    c.lineTo(tx + tw, Y(p.yh) + 6);
    c.moveTo(tx + tw, Y(p.yh) - 6);
    c.lineTo(tx + tw, Y(Math.max(p.H0, 1) * 1.05));
    c.stroke();
    line(c, 0, floor, w, floor, th.muted, 2);
    // profil přetlaku na stěně
    for (let d = 0.25; d < s.h; d += 0.25) {
      const L = d * k * 0.3;
      arrow(c, tx + tw - L - 2, Y(s.h - d), tx + tw - 2, Y(s.h - d), C.red, 1.2);
    }
    // proud
    if (head > 0) {
      const v = outflowSpeed(p.g, head);
      const tEnd = Math.sqrt((2 * p.yh) / p.g);
      c.strokeStyle = "rgba(41,163,255,0.85)";
      c.lineWidth = Math.max(2, p.d * 0.18);
      c.beginPath();
      for (let i = 0; i <= 40; i++) {
        const tt = (tEnd * i) / 40;
        const px = X(v * tt), py = Y(p.yh - 0.5 * p.g * tt * tt);
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.stroke();
      circle(c, X(v * tEnd), floor, 4, C.red, th.fg, 1.5);
      text(c, `${fmt(v * tEnd, 2)} m`, X(v * tEnd), floor - 10, th.fg, { size: 12, align: "center", bold: true });
    }
    text(c, `h = ${fmt(s.h, 2)} m`, tx + 6, Y(s.h) - 6, th.fg, { size: 12, bold: true });
  },
});
