import { arrow, C, circle, clear, line, text } from "../draw";
import { deg, rad } from "../integrator";
import { fmt } from "../format";
import { defineExperiment } from "../types";
import type { BaseState, Values } from "../types";
import { T } from "../text";

export const LIGHT_C = 299792458;

export interface SnellResult {
  /** Úhel lomu ve stupních, NaN při úplném odrazu. */
  theta2: number;
  tir: boolean;
  /** Mezní úhel ve stupních, NaN pokud neexistuje (n1 ≤ n2). */
  critical: number;
  brewster: number;
  /** Odrazivost nepolarizovaného světla (0 až 1). */
  R: number;
}

/** Snellův zákon n₁·sin θ₁ = n₂·sin θ₂ a Fresnelovy vztahy. */
export function snell(n1: number, n2: number, theta1Deg: number): SnellResult {
  const i = rad(theta1Deg);
  const s2 = (n1 * Math.sin(i)) / n2;
  const critical = n1 > n2 ? deg(Math.asin(n2 / n1)) : NaN;
  const brewster = deg(Math.atan(n2 / n1));
  if (s2 > 1) return { theta2: NaN, tir: true, critical, brewster, R: 1 };
  const t = Math.asin(s2);
  const ci = Math.cos(i), ct = Math.cos(t);
  const rs = (n1 * ci - n2 * ct) / (n1 * ci + n2 * ct);
  const rp = (n2 * ci - n1 * ct) / (n2 * ci + n1 * ct);
  return { theta2: deg(t), tir: false, critical, brewster, R: (rs * rs + rp * rp) / 2 };
}

export default defineExperiment<BaseState>({
  id: "snell",
  title: T.exp.snell.title,
  group: T.groups.waves,
  summary: T.exp.snell.summary,
  params: [
    { id: "n1", label: "Index lomu horního prostředí n₁", unit: "", min: 1, max: 2.5, step: 0.01, def: 1, live: true, hint: "Vzduch 1,00 · voda 1,33 · sklo 1,50 · diamant 2,42" },
    { id: "n2", label: "Index lomu dolního prostředí n₂", unit: "", min: 1, max: 2.5, step: 0.01, def: 1.5, live: true },
    { id: "a", label: "Úhel dopadu", unit: "°", min: 0, max: 89, step: 0.5, def: 40, live: true },
  ],
  dt: 1 / 60,
  init: () => ({ t: 0 }),
  step: (s, _p, dt) => ({ t: s.t + dt }),
  sample: (_s, p) => ({ a: p.a, b: snell(p.n1, p.n2, p.a).theta2 }),
  measures: (_s, p) => {
    const r = snell(p.n1, p.n2, p.a);
    return [
      { id: "t1", label: "Úhel dopadu θ₁", unit: "°", value: p.a, digits: 1 },
      { id: "t2", label: "Úhel lomu θ₂", unit: "°", value: r.theta2, digits: 1, note: r.tir ? "úplný odraz" : undefined },
      { id: "crit", label: "Mezní úhel", unit: "°", value: r.critical, digits: 1, note: Number.isNaN(r.critical) ? "neexistuje (n₁ ≤ n₂)" : undefined },
      { id: "br", label: "Brewsterův úhel", unit: "°", value: r.brewster, digits: 1 },
      { id: "R", label: "Odražená část světla", unit: "%", value: r.R * 100, digits: 1 },
      { id: "v1", label: "Rychlost světla nahoře", unit: "Mm/s", value: LIGHT_C / p.n1 / 1e6, digits: 1 },
      { id: "v2", label: "Rychlost světla dole", unit: "Mm/s", value: LIGHT_C / p.n2 / 1e6, digits: 1 },
    ];
  },
  graphs: [
    {
      id: "ang",
      title: "Úhel lomu podle úhlu dopadu",
      xLabel: "θ₁ [°]",
      yLabel: "θ₂ [°]",
      series: [],
      curves: (_s, p) => {
        const pts = [];
        for (let a = 0; a <= 89; a += 1) pts.push({ x: a, y: snell(p.n1, p.n2, a).theta2 });
        return [{ id: "t2", label: "θ₂(θ₁)", color: C.blue, pts }];
      },
      marker: (_s, p) => {
        const r = snell(p.n1, p.n2, p.a);
        return r.tir ? null : { x: p.a, y: r.theta2 };
      },
    },
    {
      id: "R",
      title: "Odrazivost podle úhlu dopadu",
      xLabel: "θ₁ [°]",
      yLabel: "R [%]",
      series: [],
      curves: (_s, p) => {
        const pts = [];
        for (let a = 0; a <= 89; a += 1) pts.push({ x: a, y: snell(p.n1, p.n2, a).R * 100 });
        return [{ id: "R", label: "odraz R", color: C.red, pts }];
      },
      marker: (_s, p) => ({ x: p.a, y: snell(p.n1, p.n2, p.a).R * 100 }),
    },
  ],
  formulas: [
    { id: "snell", label: "Snellův zákon", expr: "n₁ · sin θ₁ = n₂ · sin θ₂", value: (_s, p) => { const r = snell(p.n1, p.n2, p.a); return r.tir ? "úplný odraz" : `θ₂ = ${fmt(r.theta2, 1)}°`; } },
    { id: "crit", label: "Mezní úhel (n₁ > n₂)", expr: "sin θ_m = n₂ / n₁" },
    { id: "br", label: "Brewsterův úhel", expr: "tg θ_B = n₂ / n₁", value: (_s, p) => `${fmt(snell(p.n1, p.n2, p.a).brewster, 1)}°` },
    { id: "n", label: "Index lomu", expr: "n = c / v" },
  ],
  objectives: [
    {
      id: "tir",
      title: "Vyvolej úplný odraz",
      hint: "Světlo musí jít z opticky hustšího prostředí do řidšího (n₁ > n₂) a dopadnout pod úhlem větším než mezní.",
      check: ({ p }) => {
        const r = snell(p.n1, p.n2, p.a);
        return { done: r.tir, note: Number.isNaN(r.critical) ? undefined : `mezní úhel ${fmt(r.critical, 1)}°` };
      },
    },
    {
      id: "45to30",
      title: "Nastav dopad 45° a lom 30°",
      hint: "sin 30° / sin 45° = n₁ / n₂. Jakou hodnotu n₂ potřebuješ při n₁ = 1?",
      check: ({ p }) => {
        const r = snell(p.n1, p.n2, p.a);
        return { done: Math.abs(p.a - 45) <= 0.5 && Math.abs(r.theta2 - 30) <= 1 };
      },
    },
    {
      id: "brewster",
      title: "Najdi Brewsterův úhel skla (n = 1,5)",
      hint: "Při Brewsterově úhlu je odraz nejslabší a odražené světlo je polarizované. Platí tg θ = n₂/n₁.",
      check: ({ p }) => {
        const r = snell(p.n1, p.n2, p.a);
        return { done: p.n1 === 1 && Math.abs(p.n2 - 1.5) < 0.02 && Math.abs(p.a - r.brewster) <= 0.5, note: `Brewsterův úhel ${fmt(r.brewster, 1)}°` };
      },
    },
  ],
  explain: [
    "Světlo se na rozhraní láme, protože v hustším prostředí je pomalejší. Paprsek se při vstupu do hustšího prostředí láme ke kolmici a při výstupu od kolmice.",
    "Při přechodu do řidšího prostředí existuje mezní úhel. Nad ním se světlo nelámá vůbec a odráží se zpět. Na tom stojí optická vlákna.",
    "Část světla se vždy odráží. Odrazivost roste při velkém úhlu dopadu a při Brewsterově úhlu klesá pro jednu polarizaci na nulu.",
  ],
  draw: (c, s, p, { w, h }, th) => {
    clear(c, w, h, th);
    const cx = w / 2, cy = h / 2, L = Math.min(w, h) * 0.45;
    const r = snell(p.n1, p.n2, p.a);
    const n1a = Math.min(0.5, 0.12 + (p.n1 - 1) * 0.3), n2a = Math.min(0.55, 0.12 + (p.n2 - 1) * 0.3);
    c.fillStyle = `rgba(41,163,255,${n1a * 0.5})`;
    c.fillRect(0, 0, w, cy);
    c.fillStyle = `rgba(41,163,255,${n2a * 0.9})`;
    c.fillRect(0, cy, w, h - cy);
    line(c, 0, cy, w, cy, th.fg, 2);
    line(c, cx, cy - L - 10, cx, cy + L + 10, th.muted, 1, [4, 4]);
    const dirIn = (ang: number, sgnY: number) => ({ x: Math.sin(rad(ang)), y: sgnY * Math.cos(rad(ang)) });
    const inc = dirIn(p.a, -1);
    const ix = cx - inc.x * L, iy = cy - inc.y * L;
    const lw = 3;
    line(c, ix, iy, cx, cy, C.yellow, lw);
    arrow(c, cx - inc.x * L * 0.45, cy - inc.y * L * 0.45, cx - inc.x * L * 0.35, cy - inc.y * L * 0.35, C.yellow, lw);
    // odražený
    const refl = dirIn(p.a, -1);
    c.save();
    c.globalAlpha = Math.max(0.12, Math.min(1, r.R * 1.2));
    line(c, cx, cy, cx + refl.x * L, cy + refl.y * L, C.yellow, lw);
    c.restore();
    if (!r.tir) {
      const t = dirIn(r.theta2, 1);
      line(c, cx, cy, cx + t.x * L, cy + t.y * L, C.yellow, lw);
    }
    // vlnoplochy: pulzující body na paprsku
    const ph = (s.t * 0.6) % 1;
    for (let k = 0; k < 4; k++) {
      const f = ((k / 4 + ph) % 1) * L;
      circle(c, cx - inc.x * (L - f), cy - inc.y * (L - f), 3, "#fff", C.yellow, 1);
    }
    // oblouky úhlů
    c.strokeStyle = th.fg;
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(cx, cy, 44, -Math.PI / 2 - rad(p.a), -Math.PI / 2);
    c.stroke();
    text(c, `θ₁ = ${fmt(p.a, 1)}°`, cx - 100, cy - 52, th.fg, { size: 12, bold: true });
    text(c, r.tir ? "úplný odraz" : `θ₂ = ${fmt(r.theta2, 1)}°`, cx + 30, cy + 60, th.fg, { size: 12, bold: true });
    text(c, `n₁ = ${fmt(p.n1, 2)}`, 12, 20, th.fg, { size: 12 });
    text(c, `n₂ = ${fmt(p.n2, 2)}`, 12, h - 12, th.fg, { size: 12 });
  },
});
