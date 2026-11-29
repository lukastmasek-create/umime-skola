import { arrow, C, clear, line, text } from "../draw";
import { deg, rad } from "../integrator";
import { fmt } from "../format";
import { defineExperiment } from "../types";
import type { BaseState, Values } from "../types";
import { T } from "../text";

export interface InclineState extends BaseState {
  s: number;
  v: number;
  bottom: boolean;
}

export const SLOPE_LEN = 4;

export interface InclineForces {
  N: number;
  drive: number;
  maxStatic: number;
  slide: number;
}

export function inclineForces(p: Values): InclineForces {
  const a = rad(p.angle);
  const N = p.m * p.g * Math.cos(a);
  return { N, drive: p.m * p.g * Math.sin(a) - p.F, maxStatic: p.mus * N, slide: Math.min(p.muk, p.mus) * N };
}

/** Zrychlení podél svahu (kladné dolů) pro rychlost v. Při klidu rozhoduje statické tření. */
export function inclineAccel(v: number, p: Values): number {
  const f = inclineForces(p);
  if (Math.abs(v) < 1e-9) {
    if (Math.abs(f.drive) <= f.maxStatic) return 0;
    return (f.drive - Math.sign(f.drive) * f.slide) / p.m;
  }
  return (f.drive - Math.sign(v) * f.slide) / p.m;
}

export const criticalAngle = (mus: number) => deg(Math.atan(mus));

export function inclineStep(st: InclineState, p: Values, dt: number): InclineState {
  if (st.bottom) return st;
  const a = inclineAccel(st.v, p);
  let v = st.v + a * dt;
  if (st.v !== 0 && Math.sign(v) !== Math.sign(st.v)) v = 0;
  let pos = st.s + ((st.v + v) / 2) * dt;
  let bottom = false;
  if (pos >= SLOPE_LEN) {
    pos = SLOPE_LEN;
    v = 0;
    bottom = true;
  }
  if (pos < 0) {
    pos = 0;
    v = Math.max(0, v);
  }
  return { t: st.t + dt, s: pos, v, bottom };
}

export default defineExperiment<InclineState>({
  id: "incline",
  title: T.exp.incline.title,
  group: T.groups.mechanics,
  summary: T.exp.incline.summary,
  params: [
    { id: "angle", label: "Sklon roviny", unit: "°", min: 0, max: 80, step: 0.5, def: 20, hint: "Změna sklonu spustí pokus od začátku." },
    { id: "mus", label: "Součinitel statického tření μₛ", unit: "", min: 0, max: 1.2, step: 0.01, def: 0.5 },
    { id: "muk", label: "Součinitel kinetického tření μₖ", unit: "", min: 0, max: 1.2, step: 0.01, def: 0.3, hint: "Kinetické tření nemůže být větší než statické." },
    { id: "m", label: "Hmotnost kvádru", unit: "kg", min: 0.1, max: 10, step: 0.1, def: 2 },
    { id: "g", label: "Tíhové zrychlení", unit: "m/s²", min: 1, max: 25, step: 0.01, def: 9.81 },
    { id: "F", label: "Tahová síla vzhůru po svahu", unit: "N", min: 0, max: 100, step: 0.5, def: 0, live: true },
  ],
  dt: 1 / 480,
  sampleEvery: 0.02,
  finished: (s) => s.bottom,
  init: () => ({ t: 0, s: 0, v: 0, bottom: false }),
  step: inclineStep,
  sample: (s, p) => ({ s: s.s, v: s.v, a: inclineAccel(s.v, p) }),
  measures: (s, p) => {
    const f = inclineForces(p);
    const moving = Math.abs(s.v) > 1e-9 || Math.abs(f.drive) > f.maxStatic;
    return [
      { id: "s", label: "Dráha po svahu", unit: "m", value: s.s, digits: 2 },
      { id: "v", label: "Rychlost", unit: "m/s", value: s.v, digits: 2 },
      { id: "a", label: "Zrychlení", unit: "m/s²", value: inclineAccel(s.v, p), digits: 2 },
      { id: "N", label: "Tlaková síla N", unit: "N", value: f.N, digits: 1 },
      { id: "drive", label: "Síla podél svahu (m·g·sin α − F)", unit: "N", value: f.drive, digits: 1 },
      { id: "fr", label: "Třecí síla", unit: "N", value: moving ? f.slide : Math.abs(f.drive), digits: 1, note: moving ? "kinetická" : "statická" },
      { id: "fmax", label: "Maximum statického tření", unit: "N", value: f.maxStatic, digits: 1 },
      { id: "crit", label: "Mezní úhel arctg μₛ", unit: "°", value: criticalAngle(p.mus), digits: 1 },
    ];
  },
  graphs: [
    {
      id: "forces",
      title: "Síla podél svahu a maximum tření podle sklonu",
      xLabel: "sklon [°]",
      yLabel: "F [N]",
      series: [],
      curves: (_s, p) => {
        const d: { x: number; y: number }[] = [], f: { x: number; y: number }[] = [];
        for (let a = 0; a <= 80; a += 2) {
          const q = inclineForces({ ...p, angle: a });
          d.push({ x: a, y: Math.abs(q.drive) });
          f.push({ x: a, y: q.maxStatic });
        }
        return [
          { id: "drive", label: "|m·g·sin α − F|", color: C.red, pts: d },
          { id: "fs", label: "μₛ·N (maximum tření)", color: C.blue, pts: f },
        ];
      },
      marker: (_s, p) => ({ x: p.angle, y: Math.abs(inclineForces(p).drive) }),
    },
    { id: "sv", title: "Dráha a rychlost v čase", xLabel: "t [s]", yLabel: "s [m], v [m/s]", series: [{ key: "s", label: "dráha s", color: C.blue }, { key: "v", label: "rychlost v", color: C.red }] },
  ],
  formulas: [
    { id: "a", label: "Klouzání", expr: "a = g · (sin α − μₖ · cos α) − F/m", value: (_s, p) => `${fmt((p.g * (Math.sin(rad(p.angle)) - Math.min(p.muk, p.mus) * Math.cos(rad(p.angle)))) - p.F / p.m, 2)} m/s²` },
    { id: "crit", label: "Mezní úhel (F = 0)", expr: "tg α = μₛ", value: (_s, p) => `${fmt(criticalAngle(p.mus), 1)}°` },
    { id: "N", label: "Tlaková síla", expr: "N = m · g · cos α" },
  ],
  objectives: [
    {
      id: "crit",
      title: "Najdi mezní úhel",
      hint: "Bez tahové síly nastav sklon těsně pod arctg μₛ (do 3°). Kvádr musí 3 s stát.",
      check: ({ s, p }) => ({ done: p.F === 0 && s.t > 3 && s.s < 0.005 && p.angle <= criticalAngle(p.mus) && p.angle >= criticalAngle(p.mus) - 3 && p.angle >= 3 }),
    },
    {
      id: "fast",
      title: "Sjeď dolů za méně než 1,5 s",
      hint: "Zvětši sklon nebo zmenši tření. Čas se měří, až kvádr dojede dolů.",
      check: ({ s }) => ({ done: s.bottom && s.t < 1.5, note: s.bottom ? `čas ${fmt(s.t, 2)} s` : undefined }),
    },
    {
      id: "hold",
      title: "Zadrž kvádr tahem",
      hint: "Sklon nastav nad mezní úhel a tahovou silou zabraň klouzání na 3 s.",
      check: ({ s, p }) => ({ done: p.F > 0 && p.angle > criticalAngle(p.mus) && s.t > 3 && s.s < 0.005 }),
    },
  ],
  explain: [
    "Tíhu rozložíme na složku podél svahu m·g·sin α (táhne dolů) a kolmou m·g·cos α (tlačí na podložku). Podložka tlačí zpět silou N.",
    "Dokud je síla podél svahu menší než μₛ·N, statické tření ji přesně vyrovná a kvádr stojí. Nad mezním úhlem arctg μₛ se kvádr dá do pohybu.",
    "Při klouzání působí menší kinetické tření μₖ·N. Zrychlení nezávisí na hmotnosti, protože se hmotnost zkrátí v obou členech.",
  ],
  draw: (c, s, p, { w, h }, th) => {
    clear(c, w, h, th);
    const a = rad(p.angle);
    const margin = 30;
    const L = Math.min((w - 2 * margin) / Math.max(Math.cos(a), 0.2), (h - 80) / Math.max(Math.sin(a), 0.25));
    const x0 = margin, y0 = h - 30;
    const x1 = x0 + L * Math.cos(a), yTop = y0 - L * Math.sin(a);
    c.fillStyle = "rgba(138,147,168,0.25)";
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x1, y0);
    c.lineTo(x0, y0);
    c.closePath();
    c.beginPath();
    c.moveTo(x1, yTop);
    c.lineTo(x1, y0);
    c.lineTo(x0, y0);
    c.closePath();
    c.fill();
    c.strokeStyle = th.fg;
    c.lineWidth = 2;
    c.stroke();
    // svah: směr dolů po svahu = (-cos, +sin) od horního konce
    const ux = -Math.cos(a), uy = Math.sin(a);
    const kS = L / SLOPE_LEN;
    const bw = Math.min(46, L * 0.14) + p.m * 1.2;
    const pxm = x1 + ux * (s.s * kS + bw * 0.5 + 6), pym = yTop + uy * (s.s * kS + bw * 0.5 + 6);
    c.save();
    c.translate(pxm, pym);
    c.rotate(-a);
    c.fillStyle = C.yellow;
    c.strokeStyle = th.fg;
    c.lineWidth = 2;
    c.fillRect(-bw / 2, -bw * 0.7, bw, bw * 0.7);
    c.strokeRect(-bw / 2, -bw * 0.7, bw, bw * 0.7);
    c.restore();
    // síly působící v těžišti kvádru
    const nx = -Math.sin(a), ny = -Math.cos(a);
    const cx = pxm + nx * bw * 0.35, cy = pym + ny * bw * 0.35;
    const f = inclineForces(p);
    const sc = 0.5;
    arrow(c, cx, cy, cx, cy + p.m * p.g * sc, C.red, 2);
    arrow(c, cx, cy, cx + nx * f.N * sc, cy + ny * f.N * sc, C.blue, 2);
    text(c, "m·g", cx + 6, cy + p.m * p.g * sc, C.red, { size: 11 });
    text(c, "N", cx + nx * f.N * sc - 14, cy + ny * f.N * sc, C.blue, { size: 11 });
    const moving = Math.abs(s.v) > 1e-9 || Math.abs(f.drive) > f.maxStatic;
    const fr = moving ? f.slide : Math.abs(f.drive);
    const dir = Math.abs(s.v) > 1e-9 ? Math.sign(s.v) : Math.sign(f.drive);
    if (fr > 0.5 && dir !== 0) arrow(c, cx, cy, cx - dir * ux * fr * sc, cy - dir * uy * fr * sc, C.green, 2);
    if (p.F > 0.5) arrow(c, cx, cy, cx - ux * p.F * sc, cy - uy * p.F * sc, C.violet, 2);
    line(c, x0, y0, x1 + 20, y0, th.muted, 1);
    text(c, `α = ${fmt(p.angle, 1)}°`, x0 + 36, y0 - 6, th.fg, { size: 12 });
    text(c, `kritický úhel ${fmt(criticalAngle(p.mus), 1)}°`, x0 + 36, y0 - 22, th.muted, { size: 11 });
    text(c, s.bottom ? "dojel dolů" : Math.abs(s.v) < 1e-9 && Math.abs(f.drive) <= f.maxStatic ? "stojí (statické tření)" : "klouže", w - 12, 20, th.fg, { size: 12, align: "right", bold: true });
  },
});
