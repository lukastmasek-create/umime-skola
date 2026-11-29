import { C, circle, clear, line, rect, text } from "../draw";
import { makeRng } from "../integrator";
import { fmt, fmtAuto } from "../format";
import { defineExperiment } from "../types";
import type { BaseState, Values } from "../types";
import { T } from "../text";

export const R_J = 8.314462618;
/** Společný předexponenciální faktor obou směrů (1/s). */
export const PREEXP = 1e11;
export const CAT_DROP = 15; // kJ/mol: o kolik katalyzátor sníží aktivační energii v obou směrech
const EPS = 0.005; // rovnováha = odchylka od ní pod 0,5 % celkové koncentrace

export interface ReactionState extends BaseState {
  A: number;
  B: number;
  /** Čas, kdy bylo poprvé dosaženo rovnováhy; −1 = zatím ne. */
  tEq: number;
}

/** Arrheniova rovnice k = A·exp(−Ea/(R·T)); Ea v kJ/mol. */
export const arrhenius = (A: number, EaKJ: number, Tk: number) => A * Math.exp((-EaKJ * 1000) / (R_J * Tk));

export function rates(p: Values) {
  const drop = p.cat === 1 ? CAT_DROP : 0;
  const eaF = p.Eaf - drop, eaR = p.Eaf - p.dH - drop;
  return { kf: arrhenius(PREEXP, eaF, p.T), kr: arrhenius(PREEXP, eaR, p.T), eaF, eaR };
}

/** Rovnovážná konstanta K = kf/kr = exp(−ΔH/(R·T)). */
export const equilibriumK = (dHKJ: number, Tk: number) => Math.exp((-dHKJ * 1000) / (R_J * Tk));

/** Rovnovážná koncentrace A při celkové koncentraci c0. */
export const equilibriumA = (p: Values) => {
  const { kf, kr } = rates(p);
  return (p.c0 * kr) / (kf + kr);
};

/** Čas do rovnováhy (s) od počátečního stavu pro dané parametry. */
export function timeToEquilibrium(p: Values) {
  const { kf, kr } = rates(p), lam = kf + kr, A0 = (p.c0 * p.fracA) / 100;
  const dev = Math.abs(A0 - equilibriumA(p));
  return dev <= EPS * p.c0 ? 0 : Math.log(dev / (EPS * p.c0)) / lam;
}

export function reactionStep(s: ReactionState, p: Values, dt: number): ReactionState {
  const { kf, kr } = rates(p), lam = kf + kr, tot = s.A + s.B;
  const Aeq = (tot * kr) / lam;
  const A = Aeq + (s.A - Aeq) * Math.exp(-lam * dt);
  const t = s.t + dt;
  const tEq = s.tEq < 0 && Math.abs(A - Aeq) <= EPS * tot ? t : s.tEq;
  return { t, A, B: tot - A, tEq };
}

const lam = (p: Values) => { const r = rates(p); return r.kf + r.kr; };

export default defineExperiment<ReactionState>({
  id: "reaction",
  title: T.exp.reaction.title,
  group: T.groups.chem,
  summary: T.exp.reaction.summary,
  params: [
    { id: "T", label: "Teplota", unit: "K", min: 280, max: 400, step: 1, def: 320, live: true },
    { id: "Eaf", label: "Aktivační energie přímé reakce", unit: "kJ/mol", min: 50, max: 90, step: 1, def: 65, live: true },
    { id: "dH", label: "Reakční entalpie ΔH (− = exotermní)", unit: "kJ/mol", min: -30, max: 30, step: 1, def: -3, live: true },
    { id: "cat", label: "Katalyzátor", unit: "", min: 0, max: 1, step: 1, def: 0, live: true, choices: [{ value: 0, label: "Bez katalyzátoru" }, { value: 1, label: "S katalyzátorem" }] },
    { id: "c0", label: "Celková koncentrace", unit: "mol/l", min: 0.1, max: 2, step: 0.1, def: 1 },
    { id: "fracA", label: "Počáteční podíl látky A", unit: "%", min: 0, max: 100, step: 5, def: 100 },
  ],
  dt: (p) => 1 / (lam(p) * 60),
  timeScale: (p) => 0.625 / lam(p),
  sampleEvery: (p) => 1 / (lam(p) * 6),
  init: (p) => ({ t: 0, A: (p.c0 * p.fracA) / 100, B: p.c0 - (p.c0 * p.fracA) / 100, tEq: -1 }),
  step: reactionStep,
  sample: (s, p) => ({ A: s.A, B: s.B, Q: s.B / Math.max(1e-12, s.A), K: equilibriumK(p.dH, p.T), T: p.T }),
  measures: (s, p) => {
    const r = rates(p), K = equilibriumK(p.dH, p.T);
    return [
      { id: "A", label: "Koncentrace A", unit: "mol/l", value: s.A, digits: 3 },
      { id: "B", label: "Koncentrace B", unit: "mol/l", value: s.B, digits: 3 },
      { id: "Q", label: "Poměr B/A", unit: "", value: s.B / Math.max(1e-12, s.A), digits: 3, note: `rovnováha K = ${fmtAuto(K)}` },
      { id: "kf", label: "Rychlostní konstanta kf", unit: "1/s", value: r.kf, digits: 4 },
      { id: "kr", label: "Rychlostní konstanta kr", unit: "1/s", value: r.kr, digits: 4 },
      { id: "rate", label: "Rychlost přeměny kf·A − kr·B", unit: "mol/(l·s)", value: r.kf * s.A - r.kr * s.B, digits: 4 },
      { id: "Tq", label: "Čas do rovnováhy", unit: "s", value: s.tEq >= 0 ? s.tEq : NaN, digits: 3, note: s.tEq >= 0 ? undefined : "ještě nenastala" },
    ];
  },
  graphs: [
    { id: "c", title: "Koncentrace v čase", xLabel: "t [s]", yLabel: "c [mol/l]", series: [{ key: "A", label: "A", color: C.blue }, { key: "B", label: "B", color: C.red }] },
    {
      id: "K",
      title: "Rovnovážná konstanta podle teploty",
      xLabel: "T [K]",
      yLabel: "K",
      series: [],
      curves: (_s, p) => {
        const pts = [];
        for (let T1 = 280; T1 <= 400; T1 += 5) pts.push({ x: T1, y: equilibriumK(p.dH, T1) });
        return [{ id: "K", label: "K(T) = exp(−ΔH/RT)", color: C.violet, pts }];
      },
      marker: (_s, p) => ({ x: p.T, y: equilibriumK(p.dH, p.T) }),
    },
    {
      id: "arr",
      title: "Arrheniův graf: ln k podle 1000/T",
      xLabel: "1000/T [1/K]",
      yLabel: "ln k",
      series: [],
      curves: (_s, p) => {
        const f = [], r = [];
        for (let T1 = 280; T1 <= 400; T1 += 10) {
          const q = rates({ ...p, T: T1 });
          f.push({ x: 1000 / T1, y: Math.log(q.kf) });
          r.push({ x: 1000 / T1, y: Math.log(q.kr) });
        }
        return [{ id: "kf", label: "ln kf", color: C.blue, pts: f }, { id: "kr", label: "ln kr", color: C.red, pts: r }];
      },
      marker: (_s, p) => ({ x: 1000 / p.T, y: Math.log(rates(p).kf) }),
    },
  ],
  formulas: [
    { id: "arr", label: "Arrheniova rovnice", expr: "k = A · e^(−Eₐ / (R·T))", value: (_s, p) => `kf = ${fmtAuto(rates(p).kf)} 1/s` },
    { id: "K", label: "Rovnovážná konstanta", expr: "K = kf / kr = [B] / [A] = e^(−ΔH / (R·T))", value: (_s, p) => `K = ${fmtAuto(equilibriumK(p.dH, p.T))}` },
    { id: "rate", label: "Rychlost reakce", expr: "v = kf·[A] − kr·[B]" },
    { id: "eq", label: "Přibližování k rovnováze", expr: "[A](t) = [A]ₑ + ([A]₀ − [A]ₑ) · e^(−(kf+kr)·t)" },
  ],
  objectives: [
    {
      id: "eq",
      title: "Dosáhni rovnováhy a přečti poměr B/A",
      hint: "Spusť pokus a počkej, až se koncentrace přestanou měnit. Poměr B/A se musí rovnat K.",
      check: ({ s, p }) => ({ done: s.tEq >= 0 && Math.abs(s.B / s.A - equilibriumK(p.dH, p.T)) / equilibriumK(p.dH, p.T) < 0.02, note: s.tEq >= 0 ? `B/A = ${fmtAuto(s.B / s.A)}` : undefined }),
    },
    {
      id: "cat",
      title: "Katalyzátor urychlí rovnováhu, ale nezmění ji",
      hint: "Zapni katalyzátor na začátku a počkej na rovnováhu. Čas musí být kratší než bez katalyzátoru.",
      check: ({ s, p }) => {
        if (p.cat !== 1 || s.tEq < 0) return { done: false };
        const without = timeToEquilibrium({ ...p, cat: 0 });
        return { done: s.tEq < without * 0.7 && Math.abs(s.B / s.A - equilibriumK(p.dH, p.T)) / equilibriumK(p.dH, p.T) < 0.05, note: `${fmtAuto(s.tEq)} s místo ${fmtAuto(without)} s` };
      },
    },
    {
      id: "chatelier",
      title: "Le Chatelier: ohřev posune exotermní rovnováhu k reaktantu",
      hint: "Nastav ΔH < 0, zvyš teplotu aspoň o 20 K a počkej na novou rovnováhu. Poměr B/A klesne.",
      check: ({ s, p, hist }) => {
        const h0 = hist[0];
        if (!h0 || p.dH >= 0 || p.T - h0.T < 20) return { done: false };
        const K = equilibriumK(p.dH, p.T);
        return { done: K < 0.7 * h0.K && Math.abs(s.B / Math.max(1e-12, s.A) - K) / K < 0.03, note: `K ${fmtAuto(h0.K)} → ${fmtAuto(K)}` };
      },
    },
    {
      id: "arrhenius",
      title: "Zvyš teplotu o 20 K a zrychli reakci aspoň 2×",
      hint: "Rychlostní konstanta roste s teplotou exponenciálně. Porovnej s hodnotou na začátku pokusu.",
      check: ({ p, hist }) => {
        const h0 = hist[0];
        if (!h0) return { done: false };
        const k0 = rates({ ...p, T: h0.T }).kf;
        return { done: p.T - h0.T >= 20 && rates(p).kf >= 2 * k0, note: `kf ${fmt(rates(p).kf / k0, 1)}× větší` };
      },
    },
  ],
  explain: [
    "Reakce A ⇌ B probíhá oběma směry. Zpočátku převládá přeměna A na B, postupně se zvyšuje zpětná reakce, až jsou obě stejně rychlé. To je dynamická rovnováha: koncentrace se nemění, ale reakce neustávají.",
    "Rychlost určuje aktivační energie, rovnováhu rozdíl energií výchozí látky a produktu. Zvýšení teploty zrychlí obě reakce, u exotermní reakce ale posune rovnováhu zpět k výchozí látce.",
    "Katalyzátor sníží aktivační energii obou směrů stejně. Rovnováha se ustaví rychleji, ale rovnovážné složení zůstane stejné.",
  ],
  draw: (c, s, p, { w, h }, th) => {
    clear(c, w, h, th);
    const r = rates(p);
    // vlevo: částice
    const half = w * 0.5, cols = 20, rows = 10, total = cols * rows;
    const order = Array.from({ length: total }, (_, i) => i);
    const rng = makeRng(77);
    for (let i = total - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const rank = new Array<number>(total);
    order.forEach((cell, r) => (rank[cell] = r));
    const nB = Math.round((s.B / Math.max(1e-12, s.A + s.B)) * total);
    const cw = (half - 24) / cols, ch = Math.min(cw, (h - 70) / rows);
    for (let i = 0; i < total; i++) {
      const isB = rank[i] < nB;
      const cx = 12 + (i % cols) * cw + cw / 2 + Math.sin(s.t * 40 + i * 1.7) * 1.2;
      const cy = 24 + Math.floor(i / cols) * ch + ch / 2 + Math.cos(s.t * 37 + i) * 1.2;
      circle(c, cx, cy, Math.min(cw, ch) * 0.34, isB ? C.red : C.blue, th.fg, 0.8);
    }
    circle(c, 20, h - 24, 5, C.blue);
    text(c, `A ${fmt(s.A, 2)}`, 30, h - 20, th.fg, { size: 12 });
    circle(c, 100, h - 24, 5, C.red);
    text(c, `B ${fmt(s.B, 2)}`, 110, h - 20, th.fg, { size: 12 });
    // vpravo: energetický profil
    const px = half + 20, pw = w - px - 14, py = 24, ph = h - 60;
    const eMax = Math.max(p.Eaf, p.Eaf - p.dH, 60) + 10, eMin = Math.min(0, p.dH) - 10;
    const Y = (e: number) => py + ph - ((e - eMin) / (eMax - eMin)) * ph;
    rect(c, px, py, pw, ph, null, th.grid, 1);
    const curve = (ea: number, color: string, dashed: boolean) => {
      c.save();
      c.strokeStyle = color;
      c.lineWidth = 2.2;
      if (dashed) c.setLineDash([5, 4]);
      c.beginPath();
      for (let i = 0; i <= 60; i++) {
        const u = i / 60;
        // plynulý profil: vrchol Ea ve středu, A na energii 0 vlevo a B na energii ΔH vpravo
        const base = p.dH * u * u * (3 - 2 * u);
        const bump = ea * Math.exp(-Math.pow((u - 0.45) / 0.17, 2));
        const x = px + u * pw, y = Y(base + bump);
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
      c.restore();
    };
    curve(p.Eaf, th.muted, p.cat === 1);
    if (p.cat === 1) curve(r.eaF, C.green, false);
    text(c, "A", px + 6, Y(0) - 6, C.blue, { size: 13, bold: true });
    text(c, "B", px + pw - 16, Y(p.dH) - 6, C.red, { size: 13, bold: true });
    text(c, `Eₐ = ${fmt(r.eaF, 0)} kJ/mol`, px + pw * 0.45, Y(r.eaF) - 6, th.fg, { size: 11, align: "center" });
    line(c, px, Y(0), px + pw, Y(0), th.grid, 1, [3, 4]);
    text(c, "průběh reakce", px + pw / 2, py + ph + 16, th.muted, { size: 11, align: "center" });
    text(c, `T = ${fmt(p.T, 0)} K`, px + 6, py + 14, th.fg, { size: 12, bold: true });
  },
});
