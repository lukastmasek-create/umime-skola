import type { RocketInfo } from "./rocket";
import { altitude, PLANET, type FlightState } from "./physics";
import { orbitOf } from "./orbit";

export interface Mission {
  id: string;
  name: string;
  brief: string;
  /** Rozpočet na raketu, null = bez omezení. */
  budget: number | null;
  /** Nejmenší hmotnost užitečného nákladu (kg). */
  minPayload: number;
  objective:
    | { kind: "altitude"; meters: number }
    | { kind: "orbit"; periAlt: number; apoAlt?: number }
    | { kind: "free" };
  lesson: string;
}

export const MISSIONS: Mission[] = [
  {
    id: "skok",
    name: "Skok do výšky",
    brief: "Vyšli sondu do výšky 5 km. Stačí jeden stupeň.",
    budget: 30_000,
    minPayload: 300,
    objective: { kind: "altitude", meters: 5_000 },
    lesson: "thrust",
  },
  {
    id: "vesmir",
    name: "Hranice vesmíru",
    brief: "Dostaň se nad atmosféru, výš než 60 km. Vzduch tě brzdí, tak zvaž kryt na špičce.",
    budget: 40_000,
    minPayload: 300,
    objective: { kind: "altitude", meters: 60_000 },
    lesson: "drag",
  },
  {
    id: "orbita",
    name: "První družice",
    brief: "Vyšli družici (900 kg) na dráhu s nejnižším bodem nad 80 km. Nahoru nestačí, musíš být i rychlý do strany.",
    budget: 90_000,
    minPayload: 900,
    objective: { kind: "orbit", periAlt: 80_000 },
    lesson: "orbit",
  },
  {
    id: "vysoka",
    name: "Vysoká dráha",
    brief: "Dráha s nejnižším bodem nad 80 km a nejvyšším nad 250 km, s těžší kabinou (2,2 t).",
    budget: 150_000,
    minPayload: 2200,
    objective: { kind: "orbit", periAlt: 80_000, apoAlt: 250_000 },
    lesson: "staging",
  },
  {
    id: "pisek",
    name: "Pískoviště",
    brief: "Bez rozpočtu a bez cíle. Zkus si, co která část udělá.",
    budget: null,
    minPayload: 0,
    objective: { kind: "free" },
    lesson: "free",
  },
];

export function getMission(id: string): Mission {
  return MISSIONS.find((m) => m.id === id) ?? MISSIONS[0];
}

export interface Progress {
  done: boolean;
  /** 0..1 */
  ratio: number;
  label: string;
}

/** Splnění cíle podle aktuálního stavu letu. */
export function missionProgress(m: Mission, s: FlightState, info: RocketInfo): Progress {
  const o = m.objective;
  if (o.kind === "free") return { done: false, ratio: 0, label: "" };
  if (o.kind === "altitude") {
    return { done: s.maxAlt >= o.meters, ratio: Math.min(1, s.maxAlt / o.meters), label: "altitude" };
  }
  const el = orbitOf(s.x, s.y, s.vx, s.vy, PLANET);
  const alt = altitude(s);
  const periOk = el.bound && el.periAlt >= o.periAlt && alt > PLANET.atmTop;
  const apoOk = o.apoAlt === undefined || el.apoAlt >= o.apoAlt;
  const payloadOk = info.payloadMass >= m.minPayload;
  const stableFor = 5; // dráha musí vydržet pár sekund
  const done = s.orbitTime >= stableFor && periOk && apoOk && payloadOk;
  const ratio = el.bound ? Math.max(0, Math.min(1, el.periAlt / o.periAlt)) : 0;
  return { done, ratio, label: "orbit" };
}

/** Kontrola návrhu vůči zadání (rozpočet a náklad), před startem. */
export function checkMissionDesign(m: Mission, info: RocketInfo): Array<"budget" | "payload"> {
  const out: Array<"budget" | "payload"> = [];
  if (m.budget !== null && info.cost > m.budget) out.push("budget");
  if (info.payloadMass < m.minPayload) out.push("payload");
  return out;
}
