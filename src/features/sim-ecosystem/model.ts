// Deterministický model ekosystému: rostliny (+ invazní druh), býložravci, šelmy, voda.
// Čistá logika bez DOMu. Jeden krok = jeden den, rok má 360 dní. Veškerá náhoda jde z
// generátoru se stavem uloženým ve stavu simulace, takže stejné semínko dá stejný průběh.

export const YEAR = 360;
export const SAMPLE_EVERY = 3;
export const MAX_SAMPLES = 400;

export interface SimParams {
  /** Průměrná roční teplota, °C. */
  temperature: number;
  /** Srážky 0 až 100. */
  rainfall: number;
  /** Živiny v půdě (potrava pro rostliny) 0 až 100. */
  food: number;
  /** Zásoba vody (rybník, podzemní voda) 0 až 100. */
  water: number;
  /** Síla ročního cyklu 0 (žádné roční doby) až 1. */
  seasonStrength: number;
  /** Síla náhodných výkyvů počasí a populací 0 až 1. */
  noise: number;
}

export interface InitialPopulations {
  plants: number;
  herbivores: number;
  predators: number;
}

export const DEFAULT_PARAMS: SimParams = {
  temperature: 12,
  rainfall: 50,
  food: 60,
  water: 50,
  seasonStrength: 1,
  noise: 0.5,
};

export const DEFAULT_INITIAL: InitialPopulations = { plants: 420, herbivores: 32, predators: 3.5 };

export type DisturbanceKind = "drought" | "fire" | "disease" | "invasive" | "weeding";

export interface Sample {
  day: number;
  plants: number;
  invasive: number;
  herbivores: number;
  predators: number;
  water: number;
  temp: number;
}

export interface SimEvent {
  day: number;
  kind: DisturbanceKind;
}

export interface SimState {
  day: number;
  plants: number;
  invasive: number;
  herbivores: number;
  predators: number;
  /** Vláha půdy 0 až 100. */
  soilWater: number;
  droughtLeft: number;
  diseaseLeft: number;
  weather: number;
  rng: number;
  events: SimEvent[];
  history: Sample[];
  /** Nejvyšší dosažené počty, ke kterým se vztahují vysvětlení a měřítko grafu. */
  peak: { plants: number; herbivores: number; predators: number };
  extinct: { herbivores: number | null; predators: number | null };
}

// ---- konstanty modelu ----
const R_PLANT = 0.12;
const R_INVASIVE = 0.2;
const K_MAX = 1000;
const SEED_RAIN = 0.4;
const PALATABILITY_INVASIVE = 0.12;
const GRAZE_MAX = 0.7; // biomasa za den na jednoho býložravce
const GRAZE_HALF = 200;
const E_HERB = 0.3;
const M_HERB = 0.05;
const COMP_HERB = 0.0015;
const HUNT_MAX = 0.5; // býložravců za den na jednu šelmu
const HUNT_HALF = 25;
const E_PRED = 0.5;
const M_PRED = 0.05;
const COMP_PRED = 0.02;
const EXTINCT_HERB = 0.2;
const EXTINCT_PRED = 0.05;
const SUBSTEPS = 2;

export function carryingCapacity(food: number): number {
  return K_MAX * (0.3 + 0.7 * clamp(food, 0, 100) / 100);
}

export function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function mulberry(s: number): [number, number] {
  const ns = (s + 0x6d2b79f5) >>> 0;
  let t = ns;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, ns];
}

/** Přibližně normální náhoda (součet tří rovnoměrných), střed 0, rozptyl 1. */
function gauss(holder: { rng: number }): number {
  let sum = 0;
  for (let i = 0; i < 3; i++) {
    const [u, ns] = mulberry(holder.rng);
    holder.rng = ns;
    sum += u;
  }
  return (sum - 1.5) * 2;
}

export function seasonTemp(day: number, p: SimParams): number {
  return p.temperature + p.seasonStrength * 7 * Math.sin((2 * Math.PI * (day - 110)) / YEAR);
}

export function seasonLight(day: number, p: SimParams): number {
  return 0.7 + p.seasonStrength * 0.3 * Math.sin((2 * Math.PI * (day - 80)) / YEAR);
}

/** Roční doba pro texty a scénu: 0 zima, 1 jaro, 2 léto, 3 podzim (nejchladněji je kolem 20. dne). */
export function seasonOf(day: number): 0 | 1 | 2 | 3 {
  const d = (((day + 25) % YEAR) + YEAR) % YEAR;
  return Math.floor(d / 90) as 0 | 1 | 2 | 3;
}

export function createState(params: SimParams, init: InitialPopulations, seed: number): SimState {
  const s: SimState = {
    day: 0,
    plants: Math.max(0, init.plants),
    invasive: 0,
    herbivores: Math.max(0, init.herbivores),
    predators: Math.max(0, init.predators),
    soilWater: 55,
    droughtLeft: 0,
    diseaseLeft: 0,
    weather: 0,
    rng: (seed >>> 0) || 1,
    events: [],
    history: [],
    peak: { plants: init.plants, herbivores: init.herbivores, predators: init.predators },
    extinct: { herbivores: null, predators: null },
  };
  s.history = [sample(s, params)];
  return s;
}

function sample(s: SimState, p: SimParams): Sample {
  return {
    day: s.day,
    plants: s.plants,
    invasive: s.invasive,
    herbivores: s.herbivores,
    predators: s.predators,
    water: s.soilWater,
    temp: seasonTemp(s.day, p),
  };
}

/** Jeden den simulace. Vstupní stav se nemění. */
export function stepDay(prev: SimState, p: SimParams): SimState {
  const s: SimState = { ...prev, peak: { ...prev.peak }, extinct: { ...prev.extinct } };
  const T = seasonTemp(s.day, p);
  const light = seasonLight(s.day, p);
  const Kp = carryingCapacity(p.food);

  // počasí: pomalu se měnící násobek srážek
  s.weather = 0.9 * s.weather + p.noise * 0.22 * gauss(s);
  const rainMult = Math.exp(s.weather) * (s.droughtLeft > 0 ? 0.08 : 1);
  const rainSeason = 1 + 0.25 * p.seasonStrength * Math.cos((2 * Math.PI * (s.day - 150)) / YEAR);
  const rainIn = p.rainfall * rainMult * rainSeason * 0.045;
  const supplyIn = (s.droughtLeft > 0 ? p.water * 0.3 : p.water) * 0.02;

  const fT = Math.max(0, 1 - ((T - 19) / 22) ** 2);
  const dt = 1 / SUBSTEPS;

  for (let k = 0; k < SUBSTEPS; k++) {
    const W = s.soilWater;
    const fW = W / (W + 25);
    const lim = Math.min(fT, fW, light);
    const limInv = Math.sqrt(lim);
    const total = s.plants + s.invasive;
    const space = Math.max(0, 1 - total / Kp);

    const food = s.plants + PALATABILITY_INVASIVE * s.invasive;
    const eatTotal = food > 1e-9 ? (s.herbivores * GRAZE_MAX * food) / (food + GRAZE_HALF) : 0;
    const perHerb = s.herbivores > 1e-9 ? eatTotal / s.herbivores : 0;
    const eatPlants = food > 1e-9 ? eatTotal * (s.plants / food) : 0;
    const eatInvasive = food > 1e-9 ? eatTotal * ((PALATABILITY_INVASIVE * s.invasive) / food) : 0;

    // žízeň a teplotní stres zvyšují úmrtnost zvířat
    const thirst = 1 - W / (W + 15);
    const heat = Math.max(0, Math.abs(T - 12) - 14) * 0.012;
    const sick = s.diseaseLeft > 0 ? 0.08 : 0;
    const mHerb = M_HERB * (1 + 1.5 * thirst) + heat + sick;
    const mPred = M_PRED * (1 + 1.5 * thirst) + heat;

    const kill = s.predators > 1e-9 ? (s.predators * HUNT_MAX * s.herbivores) / (s.herbivores + HUNT_HALF) : 0;
    const perPred = s.predators > 1e-9 ? kill / s.predators : 0;

    const dP = R_PLANT * s.plants * space * lim - eatPlants + (s.plants < 5 ? SEED_RAIN : 0);
    const dI = R_INVASIVE * s.invasive * space * limInv - eatInvasive - 0.01 * s.invasive;
    const dH = s.herbivores * (E_HERB * perHerb - mHerb - COMP_HERB * s.herbivores) - kill;
    const dC = s.predators * (E_PRED * perPred - mPred - COMP_PRED * s.predators);
    const dW =
      rainIn + supplyIn - s.soilWater * (0.025 + 0.0018 * Math.max(T, 0)) - 0.00004 * total * s.soilWater;

    s.plants = Math.max(0, s.plants + dt * dP);
    s.invasive = Math.max(0, s.invasive + dt * dI);
    s.herbivores = Math.max(0, s.herbivores + dt * dH);
    s.predators = Math.max(0, s.predators + dt * dC);
    s.soilWater = clamp(s.soilWater + dt * dW, 0, 100);
  }

  if (p.noise > 0) {
    s.herbivores *= 1 + p.noise * 0.012 * gauss(s);
    s.predators *= 1 + p.noise * 0.012 * gauss(s);
  }
  if (s.droughtLeft > 0) s.droughtLeft--;
  if (s.diseaseLeft > 0) s.diseaseLeft--;

  if (s.herbivores > 0 && s.herbivores < EXTINCT_HERB) {
    s.herbivores = 0;
    s.extinct.herbivores = s.day;
  }
  if (s.predators > 0 && s.predators < EXTINCT_PRED) {
    s.predators = 0;
    s.extinct.predators = s.day;
  }
  // bez kořisti a bez zdroje se populace nevrací
  if (s.herbivores === 0 && s.predators > 0) s.predators *= 0.97;

  s.peak.plants = Math.max(s.peak.plants, s.plants);
  s.peak.herbivores = Math.max(s.peak.herbivores, s.herbivores);
  s.peak.predators = Math.max(s.peak.predators, s.predators);

  s.day = prev.day + 1;
  if (s.day % SAMPLE_EVERY === 0) {
    const h = prev.history.length >= MAX_SAMPLES ? prev.history.slice(1) : prev.history.slice();
    h.push(sample(s, p));
    s.history = h;
  }
  return s;
}

export function runDays(state: SimState, p: SimParams, days: number): SimState {
  let s = state;
  for (let i = 0; i < days; i++) s = stepDay(s, p);
  return s;
}

/** Zásah do ekosystému. Vrací nový stav. */
export function disturb(prev: SimState, kind: DisturbanceKind): SimState {
  const s: SimState = {
    ...prev,
    events: [...prev.events, { day: prev.day, kind }].slice(-8),
  };
  switch (kind) {
    case "drought":
      s.droughtLeft = 90;
      s.soilWater = s.soilWater * 0.5;
      break;
    case "fire":
      s.plants *= 0.2;
      s.invasive *= 0.3;
      s.herbivores *= 0.55;
      s.predators *= 0.7;
      break;
    case "disease":
      s.diseaseLeft = 45;
      s.herbivores *= 0.75;
      break;
    case "invasive":
      s.invasive += 70;
      break;
    case "weeding":
      s.invasive *= 0.15;
      break;
  }
  return s;
}

// ---- ukazatel rovnováhy ----

export interface Balance {
  score: number;
  label: "vyrovnaný" | "kolísá" | "narušený" | "na pokraji kolapsu";
  parts: { presence: number; stability: number; levels: number; invasive: number };
}

function cv(values: number[]): number {
  const n = values.length;
  if (n < 2) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / n;
  if (mean < 1e-9) return 1;
  const v = values.reduce((a, b) => a + (b - mean) ** 2, 0) / n;
  return Math.sqrt(v) / mean;
}

export function balance(s: SimState, p: SimParams): Balance {
  const Kp = carryingCapacity(p.food);
  const alive = [s.plants > 5, s.herbivores > 0, s.predators > 0].filter(Boolean).length;
  const presence = alive / 3;

  const win = s.history.slice(-120);
  let stability = 1;
  if (win.length >= 12) {
    const cvs = [cv(win.map((x) => x.plants)), cv(win.map((x) => x.herbivores)), cv(win.map((x) => x.predators))];
    const avg = cvs.reduce((a, b) => a + b, 0) / 3;
    stability = clamp(1 - avg / 0.9, 0, 1);
  }

  // plocha v zdravém pásmu: rostliny 25 až 90 % kapacity, býložravci aspoň 4× víc než šelmy
  const plantShare = (s.plants + s.invasive) / Kp;
  const plantLevel = plantShare < 0.25 ? plantShare / 0.25 : plantShare > 0.95 ? 0.7 : 1;
  const ratio = s.predators > 0 ? s.herbivores / s.predators : 0;
  const ratioLevel = s.predators > 0 ? (ratio >= 4 && ratio <= 30 ? 1 : ratio < 4 ? ratio / 4 : 0.6) : 0;
  const levels = (plantLevel + ratioLevel) / 2;

  const invShare = s.invasive / Math.max(1, s.plants + s.invasive);
  const invasive = clamp(1 - invShare * 1.6, 0, 1);

  const score = Math.round(100 * (0.3 * presence + 0.3 * stability + 0.25 * levels + 0.15 * invasive) * (presence < 1 ? presence : 1));
  const label: Balance["label"] =
    score >= 75 ? "vyrovnaný" : score >= 50 ? "kolísá" : score >= 25 ? "narušený" : "na pokraji kolapsu";
  return { score, label, parts: { presence, stability, levels, invasive } };
}
