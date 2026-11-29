import { arrow, C, circle, clear, line, text } from "../draw";
import { fmt } from "../format";
import { defineExperiment } from "../types";
import type { BaseState, Values } from "../types";
import { T } from "../text";

export const MU0 = 4e-7 * Math.PI;
export const E_CHARGE = 1.602176634e-19;

/** Částice: [hmotnost kg, náboj C]. */
export const PARTICLES: Record<number, { m: number; q: number; name: string }> = {
  0: { m: 1.67262192e-27, q: E_CHARGE, name: "proton" },
  1: { m: 9.1093837e-31, q: -E_CHARGE, name: "elektron" },
  2: { m: 6.6446573e-27, q: 2 * E_CHARGE, name: "částice α" },
};

/** Magnetická indukce uvnitř dlouhé cívky: B = μ₀·n·I. */
export const solenoidField = (nPerM: number, I: number) => MU0 * nPerM * I;
/** Pole dlouhého přímého vodiče: B = μ₀·I / (2π·r). */
export const wireField = (I: number, r: number) => (MU0 * I) / (2 * Math.PI * r);
export const gyroRadius = (m: number, v: number, q: number, B: number) => (m * v) / (Math.abs(q) * B);
export const gyroPeriod = (m: number, q: number, B: number) => (2 * Math.PI * m) / (Math.abs(q) * B);

export interface LorentzState extends BaseState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ymin: number;
  ymax: number;
}

const part = (p: Values) => PARTICLES[p.part] ?? PARTICLES[0];
export const fieldB = (p: Values) => solenoidField(p.n, p.I);

/** Borisův integrátor: pole B míří k pozorovateli (osa z), E ve směru osy y. Zachovává velikost rychlosti. */
export function borisStep(s: LorentzState, q: number, m: number, B: number, E: number, dt: number): LorentzState {
  const a = (q * E * dt) / (2 * m);
  const vmx = s.vx, vmy = s.vy + a;
  const tau = (q * B * dt) / (2 * m);
  const sf = (2 * tau) / (1 + tau * tau);
  const wx = vmx + vmy * tau, wy = vmy - vmx * tau;
  const vpx = vmx + wy * sf, vpy = vmy - wx * sf;
  const vx = vpx, vy = vpy + a;
  const x = s.x + vx * dt, y = s.y + vy * dt;
  return { t: s.t + dt, x, y, vx, vy, ymin: Math.min(s.ymin, y), ymax: Math.max(s.ymax, y) };
}

export default defineExperiment<LorentzState>({
  id: "lorentz",
  title: T.exp.lorentz.title,
  group: T.groups.electro,
  summary: T.exp.lorentz.summary,
  params: [
    { id: "part", label: "Částice", unit: "", min: 0, max: 2, step: 1, def: 0, choices: [{ value: 0, label: "Proton" }, { value: 1, label: "Elektron" }, { value: 2, label: "Částice α" }] },
    { id: "v", label: "Rychlost částice", unit: "km/s", min: 50, max: 2000, step: 10, def: 500 },
    { id: "I", label: "Proud v cívce", unit: "A", min: 0.1, max: 10, step: 0.1, def: 5, live: true },
    { id: "n", label: "Závitů na metr", unit: "1/m", min: 500, max: 5000, step: 100, def: 2000, live: true },
    { id: "E", label: "Elektrické pole (svisle nahoru)", unit: "kV/m", min: 0, max: 300, step: 0.5, def: 0, live: true },
  ],
  dt: (p) => gyroPeriod(part(p).m, part(p).q, fieldB(p)) / 300,
  timeScale: (p) => gyroPeriod(part(p).m, part(p).q, fieldB(p)) / 4,
  sampleEvery: (p) => gyroPeriod(part(p).m, part(p).q, fieldB(p)) / 80,
  init: (p) => ({ t: 0, x: 0, y: 0, vx: p.v * 1000, vy: 0, ymin: 0, ymax: 0 }),
  step: (s, p, dt) => borisStep(s, part(p).q, part(p).m, fieldB(p), p.E * 1000, dt),
  sample: (s) => ({ xmm: s.x * 1000, ymm: s.y * 1000, v: Math.hypot(s.vx, s.vy) / 1000, tus: s.t * 1e6, vxk: s.vx / 1000, vyk: s.vy / 1000 }),
  measures: (s, p) => {
    const pt = part(p), B = fieldB(p), v = Math.hypot(s.vx, s.vy);
    return [
      { id: "B", label: "Indukce cívky B = μ₀·n·I", unit: "mT", value: B * 1000, digits: 2 },
      { id: "r", label: "Poloměr dráhy m·v/(|q|·B)", unit: "cm", value: gyroRadius(pt.m, p.v * 1000, pt.q, B) * 100, digits: 2 },
      { id: "T", label: "Doba oběhu", unit: "ns", value: gyroPeriod(pt.m, pt.q, B) * 1e9, digits: 2 },
      { id: "rm", label: "Změřený poloměr (po oběhu)", unit: "cm", value: s.t >= gyroPeriod(pt.m, pt.q, B) && p.E === 0 ? ((s.ymax - s.ymin) / 2) * 100 : NaN, digits: 2 },
      { id: "v", label: "Rychlost částice", unit: "km/s", value: v / 1000, digits: 1 },
      { id: "F", label: "Magnetická síla |q|·v·B", unit: "pN", value: Math.abs(pt.q) * v * B * 1e12, digits: 3 },
      { id: "vd", label: "Unášivá rychlost E/B", unit: "km/s", value: B > 0 ? (p.E * 1000) / B / 1000 : 0, digits: 1 },
      { id: "sel", label: "Rychlostní filtr: E = v·B při", unit: "kV/m", value: (p.v * 1000 * B) / 1000, digits: 1 },
    ];
  },
  graphs: [
    { id: "traj", title: "Dráha částice", xLabel: "x [mm]", yLabel: "y [mm]", xKey: "xmm", series: [{ key: "ymm", label: "dráha", color: C.blue }], marker: (s) => ({ x: s.x * 1000, y: s.y * 1000 }) },
    { id: "vel", title: "Složky rychlosti v čase", xLabel: "t [µs]", yLabel: "v [km/s]", xKey: "tus", series: [{ key: "vxk", label: "vₓ", color: C.blue }, { key: "vyk", label: "vᵧ", color: C.red }, { key: "v", label: "|v|", color: C.green }] },
  ],
  formulas: [
    { id: "L", label: "Lorentzova síla", expr: "F = q · (E + v × B)" },
    { id: "r", label: "Poloměr kruhové dráhy", expr: "r = m · v / (|q| · B)", value: (_s, p) => `${fmt(gyroRadius(part(p).m, p.v * 1000, part(p).q, fieldB(p)) * 100, 1)} cm` },
    { id: "T", label: "Doba oběhu", expr: "T = 2π · m / (|q| · B)", value: (_s, p) => `${fmt(gyroPeriod(part(p).m, part(p).q, fieldB(p)) * 1e9, 1)} ns` },
    { id: "B", label: "Pole cívky", expr: "B = μ₀ · n · I", value: (_s, p) => `${fmt(fieldB(p) * 1000, 2)} mT` },
    { id: "W", label: "Pole přímého vodiče", expr: "B = μ₀ · I / (2π · r)" },
    { id: "sel", label: "Rychlostní filtr", expr: "E = v · B (částice letí rovně)" },
  ],
  objectives: [
    {
      id: "radius",
      title: "Změř poloměr dráhy a porovnej ho se vzorcem",
      hint: "Vypni elektrické pole a nech částici oběhnout celý kruh. Změřený poloměr se musí shodovat s m·v/(|q|·B) na 2 %.",
      check: ({ s, p }) => {
        const pt = part(p), B = fieldB(p);
        if (p.E !== 0 || s.t < gyroPeriod(pt.m, pt.q, B)) return { done: false };
        const r = gyroRadius(pt.m, p.v * 1000, pt.q, B), rm = (s.ymax - s.ymin) / 2;
        return { done: Math.abs(rm - r) / r < 0.02, note: `změřeno ${fmt(rm * 100, 1)} cm, vzorec ${fmt(r * 100, 1)} cm` };
      },
    },
    {
      id: "tight",
      title: "Zmenši poloměr dráhy protonu pod 20 cm",
      hint: "Poloměr je nepřímo úměrný B. Zvyš proud nebo počet závitů, případně zpomal částici.",
      check: ({ s, p }) => {
        const pt = part(p);
        return { done: p.part === 0 && p.E === 0 && s.t >= gyroPeriod(pt.m, pt.q, fieldB(p)) && (s.ymax - s.ymin) / 2 < 0.2 };
      },
    },
    {
      id: "electron",
      title: "Ukaž, že se elektron stáčí na opačnou stranu než proton",
      hint: "Proton se stáčí dolů, elektron nahoru. Vyber elektron a nech ho kus letět.",
      check: ({ s, p }) => ({ done: p.part === 1 && p.E === 0 && s.y > 0 && s.t > 0 }),
    },
    {
      id: "filter",
      title: "Postav rychlostní filtr: částice letí rovně",
      hint: "Zapni elektrické pole tak, aby E = v·B. Částice musí aspoň 2 oběhy letět bez stáčení.",
      check: ({ s, p }) => {
        const pt = part(p), B = fieldB(p), v = Math.hypot(s.vx, s.vy);
        const ok = Math.abs(p.E * 1000 - p.v * 1000 * B) / (p.v * 1000 * B) < 0.02;
        return { done: ok && s.t > 2 * gyroPeriod(pt.m, pt.q, B) && Math.abs(s.vy) < 0.05 * v && Math.abs(s.y) < 0.02 * gyroRadius(pt.m, p.v * 1000, pt.q, B) * 4 };
      },
    },
  ],
  explain: [
    "Cívka s proudem vytváří uvnitř homogenní magnetické pole B = μ₀·n·I. Pole míří k tobě (tečky na obrazovce).",
    "Magnetická síla působí kolmo na rychlost, takže nekoná práci. Rychlost částice se nemění, jen se stáčí: dráha je kružnice s poloměrem r = m·v/(|q|·B).",
    "Opačně nabité částice se stáčejí na opačnou stranu. Lehčí částice se stáčí těsněji než těžká. Doba oběhu nezávisí na rychlosti.",
    "Přidáš-li elektrické pole, vznikne cykloida. Při E = v·B se síly přesně vyruší a částice letí rovně. Tak funguje rychlostní filtr.",
  ],
  draw: (c, s, p, { w, h }, th, hist) => {
    clear(c, w, h, th);
    const pt = part(p), B = fieldB(p);
    const r = gyroRadius(pt.m, p.v * 1000, pt.q, B);
    const vd = B > 0 ? (p.E * 1000) / B : 0;
    const omega = (Math.abs(pt.q) * B) / pt.m;
    const rs = Math.max(r, (p.v * 1000 + Math.abs(vd)) / omega) * 1.15;
    const k = (Math.min(w, h) * 0.5 - 14) / rs;
    const cx = p.E !== 0 ? s.x : 0;
    const cy = p.E !== 0 ? (s.ymin + s.ymax) / 2 : (s.ymin + s.ymax) / 2;
    const midY = p.E !== 0 ? cy : -Math.sign(pt.q) * r;
    const X = (x: number) => w / 2 + (x - cx) * k;
    const Y = (y: number) => h / 2 - (y - midY) * k;
    // pole B (tečky v kroužku = směr k pozorovateli)
    const gap = 46;
    for (let gx = gap / 2; gx < w; gx += gap) {
      for (let gy = gap / 2; gy < h; gy += gap) {
        circle(c, gx, gy, 5, null, th.grid, 1.2);
        circle(c, gx, gy, 1.4, th.muted);
      }
    }
    text(c, `B = ${fmt(B * 1000, 1)} mT (k tobě)`, 10, 18, th.muted, { size: 12 });
    if (p.E > 0) {
      arrow(c, w - 30, h - 20, w - 30, 40, C.red, 3);
      text(c, `E = ${fmt(p.E, 1)} kV/m`, w - 12, 30, C.red, { size: 12, align: "right" });
    }
    // značka počátku a stopa
    circle(c, X(0), Y(0), 3, th.muted);
    c.strokeStyle = pt.q > 0 ? C.red : C.blue;
    c.lineWidth = 2;
    c.beginPath();
    hist.forEach((q, i) => (i === 0 ? c.moveTo(X(q.xmm / 1000), Y(q.ymm / 1000)) : c.lineTo(X(q.xmm / 1000), Y(q.ymm / 1000))));
    c.lineTo(X(s.x), Y(s.y));
    c.stroke();
    const v = Math.hypot(s.vx, s.vy) || 1;
    circle(c, X(s.x), Y(s.y), 7, pt.q > 0 ? C.red : C.blue, th.fg, 2);
    text(c, pt.q > 0 ? "+" : "−", X(s.x), Y(s.y) + 4, "#fff", { size: 12, bold: true, align: "center" });
    arrow(c, X(s.x), Y(s.y), X(s.x) + (s.vx / v) * 40, Y(s.y) - (s.vy / v) * 40, C.green, 2);
    // síla ve směru q·(v × B) = q·(vy, −vx)
    const fx = Math.sign(pt.q) * s.vy / v, fy = -Math.sign(pt.q) * s.vx / v;
    arrow(c, X(s.x), Y(s.y), X(s.x) + fx * 30, Y(s.y) - fy * 30, C.violet, 2);
    line(c, 10, h - 20, 10 + 60, h - 20, th.fg, 2);
    text(c, `${fmt((60 / k) * 100, 1)} cm`, 10, h - 26, th.muted, { size: 11 });
    text(c, `${pt.name}, r = ${fmt(r * 100, 1)} cm`, w / 2, h - 8, th.fg, { size: 12, align: "center", bold: true });
  },
});
