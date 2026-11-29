import { C, circle, clear, line, rect, text } from "../draw";
import { fmt } from "../format";
import { defineExperiment } from "../types";
import type { BaseState, Values } from "../types";
import { T } from "../text";

export interface CircuitState extends BaseState {
  /** Fáze animace nábojů (bez fyzikálního významu). */
  phase: number;
}

export interface CircuitSolution {
  Rext: number;
  I: number;
  I1: number;
  I2: number;
  V1: number;
  V2: number;
  Vt: number;
  P1: number;
  P2: number;
  Pbat: number;
  Ploss: number;
}

/** mode 0 = sériově, 1 = paralelně; r je vnitřní odpor zdroje. */
export function solveCircuit(mode: number, V: number, R1: number, R2: number, r: number): CircuitSolution {
  if (mode === 0) {
    const Rext = R1 + R2;
    const I = V / (Rext + r);
    const V1 = I * R1, V2 = I * R2;
    return { Rext, I, I1: I, I2: I, V1, V2, Vt: V - I * r, P1: I * V1, P2: I * V2, Pbat: V * I, Ploss: I * I * r };
  }
  const Rext = (R1 * R2) / (R1 + R2);
  const Vt = (V * Rext) / (Rext + r);
  const I = Vt / Rext;
  return { Rext, I, I1: Vt / R1, I2: Vt / R2, V1: Vt, V2: Vt, Vt, P1: Vt * Vt / R1, P2: Vt * Vt / R2, Pbat: V * I, Ploss: I * I * r };
}

const sol = (p: Values) => solveCircuit(p.mode, p.V, p.R1, p.R2, p.r);

export default defineExperiment<CircuitState>({
  id: "circuit",
  title: T.exp.circuit.title,
  group: T.groups.electro,
  summary: T.exp.circuit.summary,
  params: [
    { id: "V", label: "Elektromotorické napětí zdroje", unit: "V", min: 0.5, max: 24, step: 0.5, def: 12, live: true },
    { id: "r", label: "Vnitřní odpor zdroje", unit: "Ω", min: 0, max: 5, step: 0.1, def: 0, live: true },
    { id: "R1", label: "Odpor R₁", unit: "Ω", min: 1, max: 100, step: 1, def: 10, live: true },
    { id: "R2", label: "Odpor R₂", unit: "Ω", min: 1, max: 100, step: 1, def: 20, live: true },
    { id: "mode", label: "Zapojení rezistorů", unit: "", min: 0, max: 1, step: 1, def: 0, live: true, choices: [{ value: 0, label: "Sériově" }, { value: 1, label: "Paralelně" }] },
  ],
  dt: 1 / 120,
  sampleEvery: 0.1,
  init: () => ({ t: 0, phase: 0 }),
  step: (s, p, dt) => ({ t: s.t + dt, phase: (s.phase + sol(p).I * dt * 0.35) % 1000 }),
  sample: (s, p) => {
    const q = sol(p);
    return { I: q.I, P: q.P1 + q.P2 };
  },
  measures: (_s, p) => {
    const q = sol(p);
    return [
      { id: "I", label: "Proud zdrojem (ampérmetr)", unit: "A", value: q.I, digits: 3 },
      { id: "I1", label: "Proud přes R₁", unit: "A", value: q.I1, digits: 3 },
      { id: "I2", label: "Proud přes R₂", unit: "A", value: q.I2, digits: 3 },
      { id: "V1", label: "Napětí na R₁ (voltmetr)", unit: "V", value: q.V1, digits: 2 },
      { id: "V2", label: "Napětí na R₂ (voltmetr)", unit: "V", value: q.V2, digits: 2 },
      { id: "Rext", label: "Výsledný odpor", unit: "Ω", value: q.Rext, digits: 2 },
      { id: "P", label: "Výkon na rezistorech", unit: "W", value: q.P1 + q.P2, digits: 2 },
      { id: "Pb", label: "Výkon zdroje", unit: "W", value: q.Pbat, digits: 2 },
    ];
  },
  graphs: [
    {
      id: "vi",
      title: "Voltampérová charakteristika R₁",
      xLabel: "I [A]",
      yLabel: "U [V]",
      series: [],
      curves: (_s, p) => {
        const Imax = p.V / p.R1;
        return [{ id: "ohm", label: "U = R₁·I", color: C.blue, pts: [0, 1].map((k) => ({ x: k * Imax, y: k * Imax * p.R1 })) }];
      },
      marker: (_s, p) => ({ x: sol(p).I1, y: sol(p).V1 }),
    },
    {
      id: "pr2",
      title: "Výkon na R₂ podle jeho odporu",
      xLabel: "R₂ [Ω]",
      yLabel: "P₂ [W]",
      series: [],
      curves: (_s, p) => {
        const pts = [];
        for (let R = 1; R <= 100; R += 1) pts.push({ x: R, y: solveCircuit(p.mode, p.V, p.R1, R, p.r).P2 });
        return [{ id: "p2", label: "P₂(R₂)", color: C.red, pts }];
      },
      marker: (_s, p) => ({ x: p.R2, y: sol(p).P2 }),
    },
  ],
  formulas: [
    { id: "ohm", label: "Ohmův zákon", expr: "U = R · I", value: (_s, p) => `I = ${fmt(sol(p).I, 3)} A` },
    { id: "ser", label: "Sériově", expr: "R = R₁ + R₂ · stejný proud · U = U₁ + U₂" },
    { id: "par", label: "Paralelně", expr: "1/R = 1/R₁ + 1/R₂ · stejné napětí · I = I₁ + I₂" },
    { id: "pw", label: "Výkon", expr: "P = U · I = R · I² = U² / R", value: (_s, p) => `${fmt(sol(p).P1 + sol(p).P2, 2)} W` },
  ],
  objectives: [
    {
      id: "half",
      title: "Nastav proud zdrojem na 0,5 A",
      hint: "Použij Ohmův zákon: I = U / R. Jaký výsledný odpor potřebuješ při 12 V?",
      check: ({ p }) => ({ done: Math.abs(sol(p).I - 0.5) < 0.01, note: `proud ${fmt(sol(p).I, 3)} A` }),
    },
    {
      id: "par",
      title: "Paralelně dosáhni menšího odporu, než má kterýkoli rezistor",
      hint: "Přepni na paralelní zapojení. Výsledný odpor musí být menší než R₁ i R₂.",
      check: ({ p }) => ({ done: p.mode === 1 && sol(p).Rext < Math.min(p.R1, p.R2), note: `výsledný odpor ${fmt(sol(p).Rext, 2)} Ω` }),
    },
    {
      id: "divider",
      title: "Sériově rozděl napětí na půl",
      hint: "Při stejných odporech se napětí dělí rovným dílem.",
      check: ({ p }) => ({ done: p.mode === 0 && Math.abs(sol(p).V1 - sol(p).V2) < 0.01 && p.R1 > 0 }),
    },
    {
      id: "maxp",
      title: "Najdi maximum výkonu na R₂",
      hint: "Sériově a s vnitřním odporem zdroje r > 0 se výkon na R₂ zvedá do R₂ = R₁ + r. Pak zase klesá.",
      check: ({ p }) => {
        if (p.mode !== 0 || p.r <= 0) return { done: false };
        const pmax = (p.V * p.V) / (4 * (p.R1 + p.r));
        return { done: sol(p).P2 >= 0.995 * pmax, note: `P₂ = ${fmt(sol(p).P2, 2)} W z možných ${fmt(pmax, 2)} W` };
      },
    },
  ],
  explain: [
    "Napětí je „tlak“, který pohání náboje, odpor jim brání a proud říká, kolik náboje projde za sekundu. Ohmův zákon je U = R·I.",
    "V sérii teče všemi spotřebiči stejný proud a napětí se dělí. Odpory se sčítají. V paralelní větvi mají spotřebiče stejné napětí a proudy se sčítají, výsledný odpor je menší než nejmenší z nich.",
    "Zdroj má vnitřní odpor, takže na svorkách je napětí nižší, než kolik dává zdroj bez zátěže. Největší výkon odevzdá zátěži, jejíž odpor se rovná odporu ostatního obvodu.",
  ],
  draw: (c, s, p, { w, h }, th) => {
    clear(c, w, h, th);
    const q = sol(p);
    const L = 50, R = w - 50, Tp = 50, B = h - 50;
    const wire = th.fg;
    const dots = (x1: number, y1: number, x2: number, y2: number, I: number) => {
      const len = Math.hypot(x2 - x1, y2 - y1);
      const n = Math.max(1, Math.floor(len / 22));
      for (let i = 0; i < n; i++) {
        const f = (((i / n) + s.phase * (I > 0 ? 1 : 0)) % 1 + 1) % 1;
        circle(c, x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, 3 + Math.min(2, I * 1.5), C.yellow, th.fg, 1);
      }
    };
    const res = (x: number, y: number, vertical: boolean, label: string, val: string) => {
      const a = 44, b = 16;
      rect(c, vertical ? x - b / 2 : x - a / 2, vertical ? y - a / 2 : y - b / 2, vertical ? b : a, vertical ? a : b, th.bg, th.fg, 2);
      text(c, label, vertical ? x + 16 : x, vertical ? y - 4 : y - 14, th.fg, { size: 12, bold: true, align: vertical ? "left" : "center" });
      text(c, val, vertical ? x + 16 : x, vertical ? y + 12 : y + 28, C.blue, { size: 11, align: vertical ? "left" : "center" });
    };
    // baterie vlevo
    const midY = (Tp + B) / 2;
    line(c, L, Tp, L, midY - 14, wire, 2);
    line(c, L, midY + 14, L, B, wire, 2);
    line(c, L - 16, midY - 14, L + 16, midY - 14, th.fg, 3);
    line(c, L - 9, midY + 14, L + 9, midY + 14, th.fg, 3);
    text(c, `${fmt(p.V, 1)} V`, L + 22, midY + 4, th.fg, { size: 12, bold: true });
    text(c, "+", L - 28, midY - 10, th.fg, { size: 13 });
    if (p.mode === 0) {
      line(c, L, Tp, R, Tp, wire, 2);
      line(c, R, Tp, R, B, wire, 2);
      line(c, R, B, L, B, wire, 2);
      dots(L, Tp, R, Tp, q.I);
      dots(R, Tp, R, B, q.I);
      dots(R, B, L, B, q.I);
      dots(L, B, L, midY + 14, q.I);
      dots(L, midY - 14, L, Tp, q.I);
      const x1 = L + (R - L) * 0.3, x2 = L + (R - L) * 0.7;
      rect(c, x1 - 24, Tp - 9, 48, 18, th.bg, th.fg, 2);
      rect(c, x2 - 24, Tp - 9, 48, 18, th.bg, th.fg, 2);
      text(c, `R₁ ${fmt(p.R1, 0)} Ω`, x1, Tp - 16, th.fg, { size: 12, bold: true, align: "center" });
      text(c, `R₂ ${fmt(p.R2, 0)} Ω`, x2, Tp - 16, th.fg, { size: 12, bold: true, align: "center" });
      text(c, `${fmt(q.V1, 2)} V`, x1, Tp + 28, C.blue, { size: 12, align: "center" });
      text(c, `${fmt(q.V2, 2)} V`, x2, Tp + 28, C.blue, { size: 12, align: "center" });
      text(c, `${fmt(q.I, 3)} A`, (L + R) / 2, B - 10, C.red, { size: 13, bold: true, align: "center" });
    } else {
      const xa = L + (R - L) * 0.45, xb = L + (R - L) * 0.85;
      line(c, L, Tp, xb, Tp, wire, 2);
      line(c, L, B, xb, B, wire, 2);
      line(c, xa, Tp, xa, B, wire, 2);
      line(c, xb, Tp, xb, B, wire, 2);
      dots(L, Tp, xa, Tp, q.I);
      dots(xa, B, L, B, q.I);
      dots(L, B, L, midY + 14, q.I);
      dots(L, midY - 14, L, Tp, q.I);
      dots(xa, Tp, xa, B, q.I1);
      dots(xb, Tp, xb, B, q.I2);
      dots(xa, Tp, xb, Tp, q.I2);
      dots(xb, B, xa, B, q.I2);
      res(xa, midY, true, `R₁ ${fmt(p.R1, 0)} Ω`, `${fmt(q.I1, 3)} A`);
      res(xb, midY, true, `R₂ ${fmt(p.R2, 0)} Ω`, `${fmt(q.I2, 3)} A`);
      text(c, `${fmt(q.I, 3)} A`, L + 24, Tp - 12, C.red, { size: 13, bold: true });
      text(c, `U = ${fmt(q.Vt, 2)} V`, (xa + xb) / 2, B + 22, C.blue, { size: 12, align: "center" });
    }
  },
});
