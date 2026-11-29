/** Typy modulárního simulačního enginu. Nový pokus = jeden soubor v experiments/ + zápis v registry.ts. */

export type Values = Record<string, number>;

export interface Choice {
  value: number;
  label: string;
}

export interface ParamDef {
  id: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  def: number;
  /** Živý parametr se dá měnit za běhu; ostatní po změně spustí pokus znovu. */
  live?: boolean;
  /** Pokud je zadáno, ovládání je volba z několika možností (min/max/step se ignorují). */
  choices?: Choice[];
  hint?: string;
}

export interface Measurement {
  id: string;
  label: string;
  unit: string;
  value: number;
  digits?: number;
  note?: string;
}

/** Jeden vzorek historie: t je čas v sekundách, ostatní klíče určuje experiment. */
export type Sample = Record<string, number>;

export interface BaseState {
  /** Simulační čas v sekundách. */
  t: number;
}

export interface SeriesDef {
  key: string;
  label: string;
  color: string;
}

export interface CurveDef {
  id: string;
  label: string;
  color: string;
  dashed?: boolean;
  /** NaN v y přeruší čáru. */
  pts: { x: number; y: number }[];
}

export interface GraphDef<S extends BaseState = BaseState> {
  id: string;
  title: string;
  xLabel: string;
  yLabel: string;
  /** Klíč ve vzorku pro osu x (výchozí "t"). */
  xKey?: string;
  series: SeriesDef[];
  /** Teoretické křivky nezávislé na historii. */
  curves?: (s: S, p: Values) => CurveDef[];
  /** Aktuální bod (např. provozní bod). */
  marker?: (s: S, p: Values) => { x: number; y: number } | null;
  /** Zobrazí jen posledních N jednotek osy x. */
  window?: number | ((p: Values) => number);
}

export interface Formula<S extends BaseState = BaseState> {
  id: string;
  label: string;
  expr: string;
  value?: (s: S, p: Values) => string;
}

export interface ObjectiveCtx<S extends BaseState = BaseState> {
  s: S;
  p: Values;
  hist: Sample[];
  /** Parametry, které uživatel od začátku úkolů změnil. */
  touched: ReadonlySet<string>;
}

export interface ObjectiveResult {
  done: boolean;
  note?: string;
}

export interface Objective<S extends BaseState = BaseState> {
  id: string;
  title: string;
  hint: string;
  check: (c: ObjectiveCtx<S>) => ObjectiveResult;
}

export interface Theme {
  bg: string;
  fg: string;
  muted: string;
  edge: string;
  grid: string;
}

export interface View {
  w: number;
  h: number;
}

export type DrawFn<S extends BaseState = BaseState> = (
  c: CanvasRenderingContext2D,
  s: S,
  p: Values,
  v: View,
  th: Theme,
  hist: Sample[],
) => void;

export interface Experiment<S extends BaseState = BaseState> {
  id: string;
  title: string;
  group: string;
  summary: string;
  params: ParamDef[];
  init: (p: Values) => S;
  /** Čistá funkce: vrací nový stav po kroku dt (s). */
  step: (s: S, p: Values, dt: number) => S;
  /** Pevný krok integrace v sekundách simulačního času. */
  dt: number | ((p: Values) => number);
  /** Kolik sekund simulačního času uběhne za jednu reálnou sekundu při rychlosti 1×. */
  timeScale?: number | ((p: Values) => number);
  /** Po splnění se simulace sama zastaví (např. dopad tělesa). */
  finished?: (s: S, p: Values) => boolean;
  /** Interval ukládání historie v sekundách simulačního času. */
  sampleEvery?: number | ((p: Values) => number);
  sample: (s: S, p: Values) => Sample;
  measures: (s: S, p: Values) => Measurement[];
  graphs: GraphDef<S>[];
  formulas: Formula<S>[];
  objectives: Objective<S>[];
  explain: string[];
  draw: DrawFn<S>;
}

export type LabExperiment = Experiment<BaseState>;

/** Zapíše typovaný experiment do jednotného seznamu. */
export function defineExperiment<S extends BaseState>(e: Experiment<S>): LabExperiment {
  return e as unknown as LabExperiment;
}

export function resolve<T>(v: T | ((p: Values) => T), p: Values): T {
  return typeof v === "function" ? (v as (p: Values) => T)(p) : v;
}

export function defaults(params: ParamDef[]): Values {
  const out: Values = {};
  for (const d of params) out[d.id] = d.def;
  return out;
}
