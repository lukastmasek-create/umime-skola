import { arrow, C, circle, clear, line, text } from "../draw";
import { fmt } from "../format";
import { defineExperiment } from "../types";
import type { BaseState, Values } from "../types";
import { T } from "../text";

export const X_START = -30;
export const X_END = 30;

/** Frekvence slyšená pozorovatelem: f' = f·(c + v_p)/(c − v_z), rychlosti kladně k sobě. */
export const dopplerFrequency = (f: number, c: number, vSource: number, vObserver = 0) => (f * (c + vObserver)) / (c - vSource);

/** Rychlost zvuku ve vzduchu při teplotě T (°C). */
export const soundSpeed = (tempC: number) => 331.3 + 0.606 * tempC;

export interface Emission {
  te: number;
  xe: number;
}

export interface DopplerState extends BaseState {
  /** Počet už vyslaných vlnoploch. */
  count: number;
  /** Vlnoplochy, které se ještě kreslí. */
  emissions: Emission[];
  /** Časy dosud nedorazivších vlnoploch k pozorovateli. */
  pending: number[];
  lastA: number;
  prevA: number;
  /** Naměřená frekvence z odstupu dvou posledních dorazivších vlnoploch; NaN = zatím neznámá. */
  fobs: number;
}

/** Čas, kdy vlnoplocha vyslaná v čase te dorazí k pozorovateli v (xo, yo). */
export function arrivalTime(te: number, x0: number, vs: number, xo: number, yo: number, c: number) {
  const xe = x0 + vs * te;
  return te + Math.hypot(xe - xo, yo) / c;
}

export const speedOfSound = (p: Values) => soundSpeed(p.T);

export function dopplerInit(): DopplerState {
  return { t: 0, count: 0, emissions: [], pending: [], lastA: -1, prevA: -1, fobs: NaN };
}

export function dopplerStep(s: DopplerState, p: Values, dt: number): DopplerState {
  const c = speedOfSound(p);
  const t = s.t + dt;
  let { count, emissions, pending, lastA, prevA, fobs } = s;
  let changed = false;
  while (count / p.f <= t + 1e-12) {
    const te = count / p.f;
    if (!changed) {
      emissions = emissions.slice();
      pending = pending.slice();
      changed = true;
    }
    emissions.push({ te, xe: X_START + p.vs * te });
    pending.push(arrivalTime(te, X_START, p.vs, 0, p.yo, c));
    count++;
  }
  let drop = 0;
  while (drop < pending.length && pending[drop] <= t) {
    prevA = lastA;
    lastA = pending[drop];
    if (prevA >= 0) fobs = 1 / (lastA - prevA);
    drop++;
  }
  if (drop > 0) pending = pending.slice(drop);
  if (changed || emissions.length) {
    const keep = emissions.filter((e) => c * (t - e.te) < 80);
    if (keep.length !== emissions.length) emissions = keep;
  }
  return { t, count, emissions, pending, lastA, prevA, fobs };
}

const duration = (p: Values) => (p.vs > 0 ? (X_END - X_START) / p.vs : 1);
const maxOf = (a: number[]) => a.filter(Number.isFinite).reduce((m, v) => Math.max(m, v), -Infinity);
const minOf = (a: number[]) => a.filter(Number.isFinite).reduce((m, v) => Math.min(m, v), Infinity);

export default defineExperiment<DopplerState>({
  id: "doppler",
  title: T.exp.doppler.title,
  group: T.groups.waves,
  summary: T.exp.doppler.summary,
  params: [
    { id: "f", label: "Frekvence zdroje", unit: "Hz", min: 200, max: 1000, step: 10, def: 400 },
    { id: "vs", label: "Rychlost zdroje", unit: "m/s", min: 0, max: 300, step: 5, def: 100 },
    { id: "yo", label: "Vzdálenost posluchače od dráhy", unit: "m", min: 3, max: 20, step: 1, def: 8 },
    { id: "T", label: "Teplota vzduchu", unit: "°C", min: -20, max: 40, step: 1, def: 20 },
  ],
  dt: (p) => 1 / (p.f * 8),
  timeScale: (p) => duration(p) / 7,
  sampleEvery: (p) => duration(p) / 150,
  finished: (s, p) => p.vs > 0 && s.t >= duration(p),
  init: dopplerInit,
  step: dopplerStep,
  sample: (s, p) => ({ fo: s.fobs, ratio: s.fobs / p.f, x: X_START + p.vs * s.t }),
  measures: (s, p) => {
    const c = speedOfSound(p);
    return [
      { id: "c", label: "Rychlost zvuku", unit: "m/s", value: c, digits: 1 },
      { id: "fo", label: "Slyšená frekvence", unit: "Hz", value: s.fobs, digits: 1, note: Number.isNaN(s.fobs) ? "čeká na dvě vlnoplochy" : undefined },
      { id: "ratio", label: "f′ / f", unit: "", value: s.fobs / p.f, digits: 3 },
      { id: "fa", label: "Přímo k posluchači", unit: "Hz", value: dopplerFrequency(p.f, c, p.vs), digits: 1 },
      { id: "fr", label: "Přímo od posluchače", unit: "Hz", value: dopplerFrequency(p.f, c, -p.vs), digits: 1 },
      { id: "M", label: "Machovo číslo", unit: "", value: p.vs / c, digits: 2 },
      { id: "x", label: "Poloha zdroje", unit: "m", value: X_START + p.vs * s.t, digits: 1 },
    ];
  },
  graphs: [
    {
      id: "fo",
      title: "Slyšená frekvence v čase",
      xLabel: "t [s]",
      yLabel: "f′ [Hz]",
      series: [{ key: "fo", label: "slyšená f′", color: C.red }],
      curves: (_s, p) => {
        const c = speedOfSound(p), T1 = duration(p);
        return [
          { id: "f", label: "f zdroje", color: C.steel, dashed: true, pts: [{ x: 0, y: p.f }, { x: T1, y: p.f }] },
          { id: "fa", label: "k posluchači", color: C.blue, dashed: true, pts: [{ x: 0, y: dopplerFrequency(p.f, c, p.vs) }, { x: T1, y: dopplerFrequency(p.f, c, p.vs) }] },
          { id: "fr", label: "od posluchače", color: C.green, dashed: true, pts: [{ x: 0, y: dopplerFrequency(p.f, c, -p.vs) }, { x: T1, y: dopplerFrequency(p.f, c, -p.vs) }] },
        ];
      },
    },
  ],
  formulas: [
    { id: "d", label: "Dopplerův jev", expr: "f′ = f · (c + v_p) / (c − v_z)", value: (_s, p) => `${fmt(dopplerFrequency(p.f, speedOfSound(p), p.vs), 1)} Hz při přibližování` },
    { id: "c", label: "Rychlost zvuku ve vzduchu", expr: "c ≈ 331,3 + 0,606 · t[°C]", value: (_s, p) => `${fmt(speedOfSound(p), 1)} m/s` },
    { id: "lam", label: "Zkrácená vlnová délka před zdrojem", expr: "λ′ = (c − v_z) / f" },
  ],
  objectives: [
    {
      id: "higher",
      title: "Slyš vyšší tón při přibližování",
      hint: "Spusť pokus s rychlostí zdroje aspoň 40 m/s. Slyšená frekvence musí být o 10 % vyšší než f.",
      check: ({ hist, p }) => {
        const mx = maxOf(hist.map((q) => q.fo));
        return { done: mx >= 1.1 * p.f, note: Number.isFinite(mx) ? `nejvyšší tón ${fmt(mx, 0)} Hz` : undefined };
      },
    },
    {
      id: "pass",
      title: "Pozoruj přejezd: tón se zvýší a pak sníží",
      hint: "Nech zdroj přejet celou dráhu. Frekvence musí být nejdřív aspoň o 8 % nad f a pak aspoň o 8 % pod ní.",
      check: ({ hist, p }) => {
        const fo = hist.map((q) => q.fo);
        return { done: maxOf(fo) >= 1.08 * p.f && minOf(fo) <= 0.92 * p.f };
      },
    },
    {
      id: "double",
      title: "Dosáhni slyšené frekvence aspoň 1,8× vyšší",
      hint: "Potřebuješ rychlost zdroje kolem poloviny rychlosti zvuku nebo víc. Posluchač ať je blízko dráhy.",
      check: ({ hist, p }) => ({ done: maxOf(hist.map((q) => q.fo)) >= 1.8 * p.f }),
    },
  ],
  explain: [
    "Zdroj vysílá vlnoplochy stále stejně často. Pohybuje-li se k tobě, každá další vlnoplocha vychází o kousek blíž, takže k tobě dorazí hustěji a slyšíš vyšší tón.",
    "Když zdroj míjí posluchače a vzdaluje se, vlnoplochy dorážejí řidčeji a tón klesne. Při přejezdu se frekvence mění plynule, protože se mění úhel mezi pohybem a posluchačem.",
    "Frekvenci v grafu určuje simulace z odstupu dvou po sobě dorazivších vlnoploch, ne ze vzorce. Přerušované čáry jsou hodnoty teorie pro pohyb přímo k posluchači a od něj.",
  ],
  draw: (c, s, p, { w, h }, th) => {
    clear(c, w, h, th);
    const cs = speedOfSound(p);
    const k = Math.min((w - 20) / (X_END - X_START + 10), (h - 30) / (p.yo + 14));
    const ox = w / 2, oy = h - 18 - 6 * k;
    const X = (x: number) => ox + x * k, Y = (y: number) => oy - y * k;
    const xs = X_START + p.vs * s.t;
    line(c, X(X_START - 3), Y(0), X(X_END + 3), Y(0), th.muted, 1, [4, 4]);
    for (const e of s.emissions) {
      const r = cs * (s.t - e.te);
      if (r <= 0) continue;
      c.strokeStyle = `rgba(41,163,255,${Math.max(0.1, 0.7 - r / 110).toFixed(2)})`;
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(X(e.xe), Y(0), r * k, 0, Math.PI * 2);
      c.stroke();
    }
    circle(c, X(xs), Y(0), 7, C.red, th.fg, 2);
    arrow(c, X(xs) + 10, Y(0), X(xs) + 10 + Math.min(60, p.vs * 0.3 + 6), Y(0), C.red, 2);
    circle(c, X(0), Y(p.yo), 9, C.green, th.fg, 2);
    text(c, "posluchač", X(0), Y(p.yo) - 14, th.fg, { size: 12, align: "center", bold: true });
    line(c, X(xs), Y(0), X(0), Y(p.yo), th.fg, 1, [2, 3]);
    text(c, `f′ = ${Number.isFinite(s.fobs) ? fmt(s.fobs, 0) : "–"} Hz`, 10, 20, th.fg, { size: 13, bold: true });
    text(c, `f = ${fmt(p.f, 0)} Hz`, 10, 38, th.muted, { size: 12 });
  },
});
