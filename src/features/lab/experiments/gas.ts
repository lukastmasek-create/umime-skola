import { arrow, C, circle, clear, line, rect, text } from "../draw";
import { clamp, makeRng } from "../integrator";
import { fmt } from "../format";
import { defineExperiment } from "../types";
import type { BaseState, Values } from "../types";
import { T } from "../text";

export const R_GAS = 8.314462618;
const V_MAX = 10;
const SIGMA0 = 0.35; // směrodatná odchylka složky rychlosti při 300 K (jednotky obrázku za sekundu)

/** Stavová rovnice: p = n·R·T / V; V v litrech, výsledek v pascalech. */
export const idealPressure = (n: number, Tk: number, VL: number) => (n * R_GAS * Tk) / (VL / 1000);
/** Objem (l) při stálém tlaku p (Pa). */
export const isobaricVolume = (n: number, Tk: number, pPa: number) => ((n * R_GAS * Tk) / pPa) * 1000;
/** Střední kinetická energie translace jedné molekuly: 3/2·k·T. */
export const meanKinetic = (Tk: number) => 1.5 * 1.380649e-23 * Tk;

export interface GasState extends BaseState {
  px: number[];
  py: number[];
  vx: number[];
  vy: number[];
  /** Teplota, pro kterou jsou rychlosti nastaveny. */
  Tref: number;
  /** Objem v litrech (plynule se blíží cíli). */
  vol: number;
}

const targetVolume = (p: Values) => (p.proc === 1 ? clamp(isobaricVolume(p.n, p.T, p.pset * 1000), 0.5, V_MAX) : p.V);
export const particleCount = (n: number) => Math.round(n * 300);

export function gasInit(p: Values): GasState {
  const N = particleCount(p.n), rng = makeRng(1234);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());
  const sig = SIGMA0 * Math.sqrt(p.T / 300);
  const h0 = targetVolume(p) / V_MAX;
  const px = [], py = [], vx = [], vy = [];
  for (let i = 0; i < N; i++) {
    px.push(rng());
    py.push(rng() * h0);
    vx.push(gauss() * sig);
    vy.push(gauss() * sig);
  }
  return { t: 0, px, py, vx, vy, Tref: p.T, vol: targetVolume(p) };
}

export function gasStep(s: GasState, p: Values, dt: number): GasState {
  const k = Math.sqrt(p.T / s.Tref);
  const vol = s.vol + (targetVolume(p) - s.vol) * Math.min(1, 3 * dt);
  const hgt = vol / V_MAX;
  const n = s.px.length;
  const px = new Array<number>(n), py = new Array<number>(n), vx = new Array<number>(n), vy = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    let x = s.px[i] + s.vx[i] * k * dt, y = s.py[i] + s.vy[i] * k * dt, ux = s.vx[i] * k, uy = s.vy[i] * k;
    if (x < 0) { x = -x; ux = Math.abs(ux); }
    if (x > 1) { x = 2 - x; ux = -Math.abs(ux); }
    if (y < 0) { y = -y; uy = Math.abs(uy); }
    if (y > hgt) { y = Math.max(0, 2 * hgt - y); uy = -Math.abs(uy); }
    px[i] = x; py[i] = y; vx[i] = ux; vy[i] = uy;
  }
  return { t: s.t + dt, px, py, vx, vy, Tref: p.T, vol };
}

/** Teplota odhadnutá z pohybu simulovaných částic (úměrná střední kinetické energii). */
export function kineticTemperature(s: GasState) {
  const n = s.px.length;
  if (!n) return NaN;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += s.vx[i] ** 2 + s.vy[i] ** 2;
  return (300 * (sum / n)) / (2 * SIGMA0 * SIGMA0);
}

export default defineExperiment<GasState>({
  id: "gas",
  title: T.exp.gas.title,
  group: T.groups.thermo,
  summary: T.exp.gas.summary,
  params: [
    { id: "T", label: "Teplota", unit: "K", min: 100, max: 800, step: 5, def: 300, live: true },
    { id: "V", label: "Objem", unit: "l", min: 0.5, max: 10, step: 0.1, def: 2.5, live: true },
    { id: "n", label: "Látkové množství", unit: "mol", min: 0.02, max: 0.5, step: 0.01, def: 0.1, hint: "Změna počtu částic spustí pokus znovu." },
    { id: "proc", label: "Děj", unit: "", min: 0, max: 1, step: 1, def: 0, live: true, choices: [{ value: 0, label: "Volné nastavení T a V" }, { value: 1, label: "Izobarický (píst se volně posouvá)" }] },
    { id: "pset", label: "Tlak při izobarickém ději", unit: "kPa", min: 20, max: 500, step: 5, def: 100, live: true },
  ],
  dt: 1 / 240,
  sampleEvery: 0.1,
  init: gasInit,
  step: gasStep,
  sample: (s, p) => ({ p: idealPressure(p.n, p.T, s.vol) / 1000, V: s.vol, T: p.T }),
  measures: (s, p) => {
    const pr = idealPressure(p.n, p.T, s.vol);
    return [
      { id: "p", label: "Tlak p = nRT/V", unit: "kPa", value: pr / 1000, digits: 1 },
      { id: "V", label: "Objem", unit: "l", value: s.vol, digits: 2 },
      { id: "T", label: "Teplota", unit: "K", value: p.T, digits: 0, note: `${fmt(p.T - 273.15, 0)} °C` },
      { id: "N", label: "Počet kreslených částic", unit: "", value: s.px.length, digits: 0 },
      { id: "Ek", label: "Střední energie molekuly 3/2·k·T", unit: "10⁻²¹ J", value: meanKinetic(p.T) * 1e21, digits: 2 },
      { id: "Ts", label: "Teplota z pohybu částic (vzorek)", unit: "K", value: kineticTemperature(s), digits: 0 },
      { id: "pV", label: "Součin p·V", unit: "J", value: (pr * s.vol) / 1000, digits: 1 },
    ];
  },
  graphs: [
    {
      id: "pv",
      title: "p–V diagram (izoterma při aktuální teplotě)",
      xLabel: "V [l]",
      yLabel: "p [kPa]",
      xKey: "V",
      series: [{ key: "p", label: "průběh děje", color: C.blue }],
      curves: (_s, p) => {
        const pts = [];
        for (let V = 0.5; V <= 10; V += 0.25) pts.push({ x: V, y: idealPressure(p.n, p.T, V) / 1000 });
        return [{ id: "iso", label: "izoterma p·V = konst.", color: C.steel, dashed: true, pts }];
      },
      marker: (s, p) => ({ x: s.vol, y: idealPressure(p.n, p.T, s.vol) / 1000 }),
    },
    {
      id: "pt",
      title: "Tlak podle teploty při aktuálním objemu",
      xLabel: "T [K]",
      yLabel: "p [kPa]",
      series: [],
      curves: (s, p) => [{ id: "ch", label: "izochora p/T = konst.", color: C.red, pts: [100, 800].map((T1) => ({ x: T1, y: idealPressure(p.n, T1, s.vol) / 1000 })) }],
      marker: (s, p) => ({ x: p.T, y: idealPressure(p.n, p.T, s.vol) / 1000 }),
    },
  ],
  formulas: [
    { id: "ig", label: "Stavová rovnice", expr: "p · V = n · R · T", value: (s, p) => `${fmt(idealPressure(p.n, p.T, s.vol) / 1000, 1)} kPa` },
    { id: "boyle", label: "Izotermický děj (Boyle)", expr: "p₁·V₁ = p₂·V₂" },
    { id: "gl", label: "Izochorický děj (Charles)", expr: "p₁/T₁ = p₂/T₂" },
    { id: "ek", label: "Střední kinetická energie", expr: "E_k = 3/2 · k · T" },
  ],
  objectives: [
    {
      id: "boyle",
      title: "Boyleův zákon: zmenši objem na polovinu při stálé teplotě",
      hint: "Teplotu nech, zmenši objem na polovinu a ověř, že se tlak zdvojnásobí.",
      check: ({ s, p, hist }) => {
        const h0 = hist[0];
        if (!h0 || p.proc !== 0 || Math.abs(p.T - h0.T) > 1) return { done: false };
        const pr = idealPressure(p.n, p.T, s.vol) / 1000;
        return { done: s.vol <= 0.52 * h0.V && Math.abs(s.vol - p.V) < 0.05 && pr >= 1.9 * h0.p, note: `tlak ${fmt(pr / h0.p, 2)}× původní` };
      },
    },
    {
      id: "charles",
      title: "Zdvojnásob absolutní teplotu při stálém objemu",
      hint: "Objem nech, teplotu zvyš aspoň na dvojnásobek (v kelvinech). Tlak vzroste stejně.",
      check: ({ s, p, hist }) => {
        const h0 = hist[0];
        if (!h0 || p.proc !== 0 || Math.abs(s.vol - h0.V) > 0.05) return { done: false };
        const pr = idealPressure(p.n, p.T, s.vol) / 1000;
        return { done: p.T >= 1.9 * h0.T && pr >= 1.9 * h0.p, note: `tlak ${fmt(pr / h0.p, 2)}× původní` };
      },
    },
    {
      id: "isobaric",
      title: "Izobarická expanze: ohřej plyn a nech píst vyjet",
      hint: "Přepni na izobarický děj a zvyš teplotu. Objem se musí zvětšit aspoň o polovinu.",
      check: ({ s, p, hist }) => ({ done: p.proc === 1 && !!hist[0] && s.vol >= 1.5 * hist[0].V && Math.abs(s.vol - targetVolume(p)) < 0.05 }),
    },
  ],
  explain: [
    "Plyn tvoří obrovské množství molekul, které se náhodně pohybují a narážejí do stěn. Nárazy dohromady působí jako tlak.",
    "Čím vyšší teplota, tím rychleji se molekuly pohybují (střední energie je úměrná T). Čím menší objem, tím častěji narážejí do stěn. Proto p·V / T zůstává stálé.",
    "Teplota musí být v kelvinech, nulou je absolutní nula. Počet kreslených částic je jen ilustrace, ne skutečný počet molekul.",
  ],
  draw: (c, s, p, { w, h }, th) => {
    clear(c, w, h, th);
    const bw = Math.min(w * 0.55, 300), bh = h - 50, x0 = (w - bw) / 2 - 30, yb = h - 20;
    const cur = (s.vol / V_MAX) * bh;
    rect(c, x0, yb - bh, bw, bh, "rgba(138,147,168,0.1)");
    c.strokeStyle = th.fg;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x0, yb - bh);
    c.lineTo(x0, yb);
    c.lineTo(x0 + bw, yb);
    c.lineTo(x0 + bw, yb - bh);
    c.stroke();
    // píst
    rect(c, x0 - 2, yb - cur - 10, bw + 4, 10, C.steel, th.fg, 2);
    line(c, x0 + bw / 2, yb - cur - 10, x0 + bw / 2, yb - bh - 14, th.fg, 4);
    const pr = idealPressure(p.n, p.T, s.vol) / 1000;
    const al = clamp(pr / 40, 4, 40);
    for (const fx of [0.25, 0.5, 0.75]) arrow(c, x0 + bw * fx, yb - bh - 12 - al, x0 + bw * fx, yb - cur - 12, C.red, 2);
    const hot = clamp((p.T - 100) / 700, 0, 1);
    const col = `rgb(${Math.round(41 + 214 * hot)},${Math.round(163 - 73 * hot)},${Math.round(255 - 195 * hot)})`;
    for (let i = 0; i < s.px.length; i++) circle(c, x0 + s.px[i] * bw, yb - s.py[i] * bh, 3.2, col, th.fg, 0.8);
    // teploměr
    const tx = x0 + bw + 40;
    rect(c, tx, yb - bh, 12, bh, th.bg, th.fg, 2);
    rect(c, tx + 1, yb - bh * hot, 10, bh * hot, col);
    text(c, `${fmt(p.T, 0)} K`, tx + 18, yb - bh * hot + 4, th.fg, { size: 12, bold: true });
    text(c, `${fmt(pr, 1)} kPa`, x0 + bw / 2, yb - bh - 24 - al, th.fg, { size: 12, align: "center", bold: true });
  },
});
