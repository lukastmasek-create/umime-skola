import { PART_BY_ID, type Part } from "./parts";

export const G0 = 9.80665;

/** Raketa = seznam id dílů odspodu nahoru. */
export interface RocketDesign {
  parts: string[];
}

export interface StageInfo {
  index: number;
  parts: Part[];
  engines: Part[];
  /** Suchá hmotnost stupně (včetně všeho nad palivem), kg. */
  dryMass: number;
  fuel: number;
  /** Souhrnný tah ve vakuu (N). */
  thrustVac: number;
  /** Efektivní Isp ve vakuu a u hladiny (s): tah / (tah/Isp) přes všechny motory. */
  ispVac: number;
  ispSl: number;
}

export type RocketIssue =
  | "empty"
  | "noEngine"
  | "noPayload"
  | "multiPayload"
  | "payloadNotTop"
  | "noseNotTop"
  | "engineNotBottom"
  | "decouplerTop"
  | "unknownPart"
  | "noThrustFirstStage";

export interface RocketInfo {
  stages: StageInfo[];
  issues: RocketIssue[];
  totalMass: number;
  totalFuel: number;
  cost: number;
  payloadMass: number;
  hasNose: boolean;
  diameter: number;
  /** Tah prvního stupně ve vakuu / u hladiny (N). */
  thrustVac: number;
  thrustSl: number;
}

export function analyzeRocket(design: RocketDesign): RocketInfo {
  const issues = new Set<RocketIssue>();
  const parts: Part[] = [];
  for (const id of design.parts) {
    const p = PART_BY_ID[id];
    if (!p) issues.add("unknownPart");
    else parts.push(p);
  }
  if (!parts.length) issues.add("empty");

  const stagesParts: Part[][] = [[]];
  for (const p of parts) {
    stagesParts[stagesParts.length - 1].push(p);
    if (p.kind === "decoupler") stagesParts.push([]);
  }
  if (stagesParts.length > 1 && stagesParts[stagesParts.length - 1].length === 0) {
    stagesParts.pop();
    issues.add("decouplerTop");
  }

  const stages: StageInfo[] = stagesParts.map((sp, index) => {
    const engines = sp.filter((p) => p.kind === "engine");
    const thrustVac = engines.reduce((s, e) => s + e.thrust, 0);
    const mdotVac = engines.reduce((s, e) => s + e.thrust / e.ispVac, 0);
    const thrustSl = engines.reduce((s, e) => s + e.thrust * (e.ispSl / e.ispVac), 0);
    const fuel = sp.reduce((s, p) => s + p.fuel, 0);
    // Pozice motoru: musí být na spodku svého stupně.
    let seenNonEngine = false;
    for (const p of sp) {
      if (p.kind === "engine" && seenNonEngine) issues.add("engineNotBottom");
      if (p.kind !== "engine") seenNonEngine = true;
    }
    return {
      index,
      parts: sp,
      engines,
      dryMass: sp.reduce((s, p) => s + p.mass, 0),
      fuel,
      thrustVac,
      ispVac: mdotVac > 0 ? thrustVac / mdotVac : 0,
      // Isp u hladiny: stejný průtok paliva jako ve vakuu, menší tah.
      ispSl: mdotVac > 0 ? thrustSl / mdotVac : 0,
    };
  });

  const payloads = parts.filter((p) => p.kind === "payload");
  if (!parts.some((p) => p.kind === "engine")) issues.add("noEngine");
  if (parts.length && !payloads.length) issues.add("noPayload");
  if (payloads.length > 1) issues.add("multiPayload");
  const lastNonNose = [...parts].reverse().find((p) => p.kind !== "nose");
  if (payloads.length === 1 && lastNonNose !== payloads[0]) issues.add("payloadNotTop");
  const noseIdx = parts.findIndex((p) => p.kind === "nose");
  if (noseIdx >= 0 && noseIdx !== parts.length - 1) issues.add("noseNotTop");
  if (parts.length && stages[0].engines.length === 0 && parts.some((p) => p.kind === "engine")) issues.add("noThrustFirstStage");

  const totalFuel = stages.reduce((s, st) => s + st.fuel, 0);
  const totalMass = stages.reduce((s, st) => s + st.dryMass + st.fuel, 0);
  return {
    stages,
    issues: [...issues],
    totalMass,
    totalFuel,
    cost: parts.reduce((s, p) => s + p.cost, 0),
    payloadMass: payloads.reduce((s, p) => s + p.mass, 0),
    hasNose: parts.length > 0 && parts[parts.length - 1].kind === "nose",
    diameter: parts.reduce((m, p) => Math.max(m, p.diameter), 0),
    thrustVac: stages[0]?.thrustVac ?? 0,
    thrustSl: stages[0]?.engines.reduce((s, e) => s + e.thrust * (e.ispSl / e.ispVac), 0) ?? 0,
  };
}

/** Hmotnost od stupně `from` nahoru (včetně daného paliva ve stupních). */
export function massFrom(info: RocketInfo, from: number, fuel?: number[]): number {
  let m = 0;
  for (let i = from; i < info.stages.length; i++) m += info.stages[i].dryMass + (fuel ? fuel[i] : info.stages[i].fuel);
  return m;
}

export interface StageDv {
  index: number;
  m0: number;
  m1: number;
  dv: number;
  /** Poměr tahu a tíhy u hladiny (jen pro první stupeň smysluplný). */
  twr: number;
  burnTime: number;
}

/** Tsiolkovského rovnice po stupních: Δv = Isp · g0 · ln(m0 / m1). */
export function stageDeltaV(info: RocketInfo, surfaceG = 9.81, fuel?: number[], from = 0): StageDv[] {
  const out: StageDv[] = [];
  for (let i = from; i < info.stages.length; i++) {
    const st = info.stages[i];
    const f = fuel ? fuel[i] : st.fuel;
    const m0 = massFrom(info, i, fuel);
    const m1 = m0 - f;
    const dv = st.engines.length && f > 0 && m1 > 0 ? st.ispVac * G0 * Math.log(m0 / m1) : 0;
    const mdot = st.ispVac > 0 ? st.thrustVac / (st.ispVac * G0) : 0;
    out.push({
      index: i,
      m0,
      m1,
      dv,
      twr: st.thrustVac > 0 ? (st.thrustVac * (st.ispSl / (st.ispVac || 1))) / (m0 * surfaceG) : 0,
      burnTime: mdot > 0 ? f / mdot : 0,
    });
  }
  return out;
}

export function totalDeltaV(info: RocketInfo, fuel?: number[], from = 0): number {
  return stageDeltaV(info, 9.81, fuel, from).reduce((s, x) => s + x.dv, 0);
}
