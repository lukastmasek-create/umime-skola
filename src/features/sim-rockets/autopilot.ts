import { orbitOf, timeToApoapsis } from "./orbit";
import { altitude, currentMass, PLANET, speed, type FlightState, type Planet } from "./physics";
import type { RocketInfo } from "./rocket";

export type AutopilotPhase = "vertical" | "ascent" | "coast" | "circularize" | "done";

export interface AutopilotCommand {
  throttle: number;
  /** Požadované natočení (rad od +y po směru hodin). */
  heading: number;
  /** Odhodit vyhořelý stupeň. */
  stage: boolean;
  phase: AutopilotPhase;
}

export interface AutopilotConfig {
  /** Cílová výška kruhové dráhy (m). */
  targetAlt: number;
  /** Do jaké výšky letět svisle (m). */
  verticalAlt: number;
}

export const DEFAULT_AP: AutopilotConfig = { targetAlt: 100_000, verticalAlt: 800 };

/** Úhel místní svislice od +y po směru hodin. */
export const verticalAngle = (s: FlightState) => Math.atan2(s.x, s.y);

/**
 * Jednoduchý autopilot: svisle, pak gravitační zatáčka podle programu sklonu, výběh k apoapsis
 * a cirkularizace. Je to vzdělávací pomůcka, aby šlo vidět, jak vypadá typický výstup na dráhu.
 */
export function autopilot(
  s: FlightState,
  info: RocketInfo,
  cfg: AutopilotConfig = DEFAULT_AP,
  planet: Planet = PLANET,
): AutopilotCommand {
  const alt = altitude(s, planet);
  const el = orbitOf(s.x, s.y, s.vx, s.vy, planet);
  const theta = verticalAngle(s);
  const stageFuel = s.fuel[s.stage] ?? 0;
  const stg = info.stages[s.stage];
  const canStage = s.stage < info.stages.length - 1;
  const wantStage = canStage && s.ignited && (stageFuel <= 0 || !stg || stg.engines.length === 0);
  const prograde = Math.atan2(s.vx, s.vy);
  const base = { stage: wantStage };

  if (el.bound && el.periAlt >= cfg.targetAlt * 0.97 && alt > planet.atmTop) {
    return { ...base, throttle: 0, heading: prograde, phase: "done" };
  }

  if (alt < cfg.verticalAlt && speed(s) < 120) {
    return { ...base, throttle: 1, heading: theta, phase: "vertical" };
  }

  const inSpace = alt > planet.atmTop;
  const apoOk = el.bound && el.apoAlt >= cfg.targetAlt;
  if (!apoOk) {
    // Program sklonu: od svislice k vodorovnému letu s výškou, hladce.
    const f = Math.max(0, Math.min(1, (alt - cfg.verticalAlt) / (cfg.targetAlt * 0.62)));
    const pitch = (Math.PI / 2) * Math.pow(f, 0.55) * 0.97;
    return { ...base, throttle: 1, heading: theta + pitch, phase: "ascent" };
  }
  // Apoapsis je dost vysoko: výběh. Cirkularizace začne před apoapsis.
  const rApo = el.apoapsis;
  const vApo = Math.abs(el.h) / rApo;
  const vCirc = Math.sqrt(planet.mu / rApo);
  const dvNeeded = Math.max(0, vCirc - vApo);
  const m = currentMass(s, info);
  const thrust = stg ? stg.thrustVac : 0;
  const burnTime = thrust > 0 ? (dvNeeded * m) / thrust : Infinity;
  const tApo = timeToApoapsis(s.x, s.y, s.vx, s.vy, planet);
  const burning = el.periAlt < cfg.targetAlt * 0.97 && inSpace && (tApo <= burnTime * 0.5 + 0.5 || tApo > el.period - burnTime * 0.5);
  if (burning) return { ...base, throttle: 1, heading: prograde, phase: "circularize" };
  return { ...base, throttle: 0, heading: prograde, phase: "coast" };
}
