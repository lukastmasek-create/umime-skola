import { C, circle, clear, divergingColor, line, text } from "../draw";
import { fmt } from "../format";
import { defineExperiment } from "../types";
import type { BaseState, Sample, Values } from "../types";
import { T } from "../text";

export const SOUND_SPEED = 343;
export const PROBE_Y = 8;
const FIELD_X = 8, FIELD_Y = 10;

const TWO_PI = 2 * Math.PI;
const dist = (x1: number, y1: number, x2: number, y2: number) => Math.hypot(x1 - x2, y1 - y2);

/** Rozdíl drah r₂ − r₁ od dvou zdrojů v (−d/2, 0) a (+d/2, 0) k bodu (x, y). */
export const pathDifference = (d: number, x: number, y: number) => dist(x, y, d / 2, 0) - dist(x, y, -d / 2, 0);

/** Poměrná amplituda součtu dvou stejných vln: 2·|cos((k·Δr − Δφ)/2)|, hodnota 0 až 2. */
export const sumAmplitude = (lambda: number, deltaR: number, dphiRad: number) => 2 * Math.abs(Math.cos(((TWO_PI * deltaR) / lambda - dphiRad) / 2));

/** Okamžité výchylky obou vln a jejich součet v bodě (x, y). */
export function waveAt(p: Values, x: number, y: number, t: number) {
  const f1 = p.f, f2 = p.f + p.df;
  const r1 = dist(x, y, -p.d / 2, 0), r2 = dist(x, y, p.d / 2, 0);
  const a = Math.sin(TWO_PI * f1 * t - (TWO_PI * f1 * r1) / SOUND_SPEED);
  const b = Math.sin(TWO_PI * f2 * t - (TWO_PI * f2 * r2) / SOUND_SPEED + (p.dphi * Math.PI) / 180);
  return { a, b, sum: a + b };
}

/** Největší |hodnota| klíče ve vzorcích z posledního časového okna (s). */
export function recentMax(hist: Sample[], key: string, window: number) {
  const tEnd = hist.length ? hist[hist.length - 1].t : 0;
  let m = 0;
  let n = 0;
  for (let i = hist.length - 1; i >= 0 && hist[i].t >= tEnd - window; i--) {
    m = Math.max(m, Math.abs(hist[i][key]));
    n++;
  }
  return n >= 3 ? m : NaN;
}

const lambda = (p: Values) => SOUND_SPEED / p.f;

export default defineExperiment<BaseState>({
  id: "waves",
  title: T.exp.waves.title,
  group: T.groups.waves,
  summary: T.exp.waves.summary,
  params: [
    { id: "f", label: "Frekvence zdroje 1", unit: "Hz", min: 100, max: 1000, step: 5, def: 343, live: true, hint: "Rychlost zvuku 343 m/s, vlnová délka λ = c / f" },
    { id: "df", label: "Rozladění zdroje 2 (zázněje)", unit: "Hz", min: 0, max: 30, step: 0.5, def: 0, live: true },
    { id: "d", label: "Vzdálenost zdrojů", unit: "m", min: 0.5, max: 6, step: 0.1, def: 2, live: true },
    { id: "dphi", label: "Fázový posun zdroje 2", unit: "°", min: 0, max: 360, step: 5, def: 0, live: true },
    { id: "px", label: "Poloha posluchače", unit: "m", min: -8, max: 8, step: 0.05, def: 0, live: true, hint: "Posluchač stojí na čáře 8 m před zdroji." },
  ],
  dt: (p) => 1 / (p.f * 40),
  timeScale: (p) => 2 / p.f,
  sampleEvery: (p) => 1 / (p.f * 20),
  init: () => ({ t: 0 }),
  step: (s, _p, dt) => ({ t: s.t + dt }),
  sample: (s, p) => {
    const w = waveAt(p, p.px, PROBE_Y, s.t);
    return { tms: s.t * 1000, a: w.a, b: w.b, sum: w.sum };
  },
  measures: (_s, p) => {
    const dr = pathDifference(p.d, p.px, PROBE_Y);
    const lam = lambda(p);
    const amp = sumAmplitude(lam, dr, (p.dphi * Math.PI) / 180);
    const note = p.df > 0 ? "amplituda kolísá (zázněje)" : amp > 1.9 ? "zesílení" : amp < 0.1 ? "zeslabení" : undefined;
    return [
      { id: "lam", label: "Vlnová délka λ", unit: "m", value: lam, digits: 3 },
      { id: "dr", label: "Rozdíl drah Δr", unit: "m", value: dr, digits: 3 },
      { id: "drl", label: "Δr / λ", unit: "", value: dr / lam, digits: 2 },
      { id: "amp", label: "Amplituda součtu (jedna vlna = 1)", unit: "", value: p.df > 0 ? NaN : amp, digits: 2, note },
      { id: "beat", label: "Frekvence zázněje", unit: "Hz", value: p.df, digits: 1 },
      { id: "f2", label: "Frekvence zdroje 2", unit: "Hz", value: p.f + p.df, digits: 1 },
    ];
  },
  graphs: [
    {
      id: "sig",
      title: "Signál u posluchače (zpomaleně)",
      xLabel: "t [ms]",
      yLabel: "výchylka",
      xKey: "tms",
      window: (p) => 6000 / p.f,
      series: [
        { key: "a", label: "zdroj 1", color: C.blue },
        { key: "b", label: "zdroj 2", color: C.red },
        { key: "sum", label: "součet", color: C.green },
      ],
    },
    {
      id: "pattern",
      title: "Amplituda podél čáry posluchače",
      xLabel: "poloha x [m]",
      yLabel: "amplituda",
      series: [],
      curves: (_s, p) => {
        const pts = [];
        for (let x = -FIELD_X; x <= FIELD_X; x += 0.1) pts.push({ x, y: sumAmplitude(lambda(p), pathDifference(p.d, x, PROBE_Y), (p.dphi * Math.PI) / 180) });
        return [{ id: "amp", label: "2·|cos(π·Δr/λ − Δφ/2)|", color: C.violet, pts }];
      },
      marker: (_s, p) => ({ x: p.px, y: sumAmplitude(lambda(p), pathDifference(p.d, p.px, PROBE_Y), (p.dphi * Math.PI) / 180) }),
    },
  ],
  formulas: [
    { id: "lam", label: "Vlnová délka", expr: "λ = c / f", value: (_s, p) => `${fmt(lambda(p), 3)} m` },
    { id: "con", label: "Zesílení", expr: "Δr = n · λ" },
    { id: "des", label: "Zeslabení", expr: "Δr = (n + ½) · λ" },
    { id: "beat", label: "Zázněje", expr: "f_zázněje = |f₁ − f₂|" },
  ],
  objectives: [
    {
      id: "constructive",
      title: "Najdi místo, kde se vlny zesilují",
      hint: "Bez rozladění hledej polohu s Δr = n·λ. Součet musí dosáhnout téměř dvojnásobné výchylky.",
      check: ({ s, p, hist }) => {
        const m = recentMax(hist, "sum", 1.6 / p.f);
        return { done: p.df === 0 && s.t > 2 / p.f && m >= 1.85, note: Number.isFinite(m) ? `největší výchylka ${fmt(m, 2)} z možných 2` : undefined };
      },
    },
    {
      id: "destructive",
      title: "Najdi místo ticha (vlny se ruší)",
      hint: "Hledej Δr = (n + ½)·λ. Můžeš také změnit fázi zdroje 2.",
      check: ({ s, p, hist }) => {
        const m = recentMax(hist, "sum", 1.6 / p.f);
        return { done: p.df === 0 && s.t > 2 / p.f && m <= 0.15, note: Number.isFinite(m) ? `největší výchylka ${fmt(m, 2)}` : undefined };
      },
    },
    {
      id: "antiphase",
      title: "Protifáze: zdroje se uprostřed vyruší",
      hint: "Posluchač je uprostřed (x = 0), nastav fázový posun 180°.",
      check: ({ s, p, hist }) => ({ done: p.df === 0 && Math.abs(p.px) < 0.2 && Math.abs(p.dphi - 180) <= 5 && s.t > 2 / p.f && recentMax(hist, "sum", 1.6 / p.f) <= 0.2 }),
    },
    {
      id: "beats",
      title: "Vyvolej zázněje a počkej na celou periodu",
      hint: "Rozlad zdroj 2 aspoň o 2 Hz a nech běžet celou periodu zázněje 1/Δf.",
      check: ({ s, p, hist }) => ({ done: p.df >= 2 && s.t >= 1 / p.df && recentMax(hist, "sum", 1 / p.df) >= 1.85 }),
    },
  ],
  explain: [
    "Vlny se v každém bodě sčítají. Když dorazí hřeben na hřeben, vlny se zesílí. Když hřeben na důl, vyruší se.",
    "Záleží na rozdílu drah Δr a na fázovém posunu zdrojů. Celé násobky vlnové délky dávají zesílení, liché poloviny zeslabení. Proto jsou na čáře posluchače střídavě hlasitá a tichá místa.",
    "Jsou-li frekvence mírně odlišné, zesílení a zeslabení se střídají v čase. Slyšíš zázněje s frekvencí |f₁ − f₂|. Tak se ladí hudební nástroje.",
    "Animace je zpomalená, protože zvuk kmitá stovkykrát za sekundu.",
  ],
  draw: (c, s, p, { w, h }, th) => {
    clear(c, w, h, th);
    const k = Math.min(w / (2 * FIELD_X), (h - 10) / FIELD_Y);
    const ox = w / 2, oy = h - 14;
    const X = (x: number) => ox + x * k, Y = (y: number) => oy - y * k;
    const nx = 80, ny = 50;
    const cw = (2 * FIELD_X * k) / nx, ch = (FIELD_Y * k) / ny;
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < ny; j++) {
        const x = -FIELD_X + ((i + 0.5) * 2 * FIELD_X) / nx;
        const y = ((j + 0.5) * FIELD_Y) / ny;
        c.fillStyle = divergingColor(waveAt(p, x, y, s.t).sum / 2);
        c.fillRect(X(-FIELD_X) + i * cw, Y(y) - ch / 2, cw + 0.6, ch + 0.6);
      }
    }
    line(c, X(-FIELD_X), Y(PROBE_Y), X(FIELD_X), Y(PROBE_Y), th.muted, 1, [4, 4]);
    for (const sx of [-p.d / 2, p.d / 2]) {
      circle(c, X(sx), Y(0), 7, C.yellow, th.fg, 2);
    }
    line(c, X(-p.d / 2), Y(0), X(p.px), Y(PROBE_Y), th.fg, 1, [2, 3]);
    line(c, X(p.d / 2), Y(0), X(p.px), Y(PROBE_Y), th.fg, 1, [2, 3]);
    circle(c, X(p.px), Y(PROBE_Y), 8, C.green, th.fg, 2);
    text(c, "posluchač", X(p.px), Y(PROBE_Y) - 14, th.fg, { size: 12, align: "center", bold: true });
    text(c, `λ = ${fmt(lambda(p), 2)} m`, 10, 18, th.fg, { size: 12, bold: true });
  },
});
