import { orbitOf } from "./orbit";
import { airDensity, altitude, currentMass, dragCoefficient, frontalArea, PLANET, type FlightState } from "./physics";
import { totalDeltaV, type RocketInfo } from "./rocket";

export interface Telemetry {
  t: number;
  alt: number;
  speed: number;
  vRadial: number;
  vTangent: number;
  mass: number;
  twr: number;
  thrust: number;
  isp: number;
  q: number;
  g: number;
  drag: number;
  apoAlt: number;
  periAlt: number;
  period: number;
  bound: boolean;
  fuelStage: number;
  fuelStageMax: number;
  stage: number;
  stages: number;
  /** Sklon od místní svislice (stupně). */
  pitchDeg: number;
  dvLeft: number;
  dvSpent: number;
  dvIdeal: number;
  maxAlt: number;
  maxQ: number;
  thrusting: boolean;
}

export function telemetry(s: FlightState, info: RocketInfo): Telemetry {
  const r = Math.hypot(s.x, s.y);
  const alt = altitude(s);
  const ux = s.x / r;
  const uy = s.y / r;
  const v = Math.hypot(s.vx, s.vy);
  const vr = s.vx * ux + s.vy * uy;
  const vt = Math.hypot(s.vx - vr * ux, s.vy - vr * uy);
  const mass = currentMass(s, info);
  const stg = info.stages[s.stage];
  const fuel = s.fuel[s.stage] ?? 0;
  const thrusting = s.ignited && s.throttle > 0 && fuel > 0 && !!stg && stg.engines.length > 0 && s.status === "flight";
  const pr = alt < PLANET.atmTop ? Math.exp(-Math.max(alt, 0) / PLANET.scaleHeight) : 0;
  const isp = stg ? stg.ispVac + (stg.ispSl - stg.ispVac) * pr : 0;
  const thrust = thrusting && stg ? (stg.thrustVac * s.throttle * isp) / stg.ispVac : 0;
  const g = PLANET.mu / (r * r);
  const rho = airDensity(alt);
  const q = 0.5 * rho * v * v;
  const drag = q * dragCoefficient(info) * frontalArea(info, s);
  const el = orbitOf(s.x, s.y, s.vx, s.vy, PLANET);
  const theta = Math.atan2(s.x, s.y);
  const pitch = Math.atan2(Math.sin(s.heading - theta), Math.cos(s.heading - theta));
  // Zbývající Δv: aktuální palivo ve zbývajících stupních
  const dvLeft = totalDeltaV(info, s.fuel, s.stage);
  return {
    t: s.t,
    alt,
    speed: v,
    vRadial: vr,
    vTangent: vt,
    mass,
    twr: mass > 0 ? thrust / (mass * g) : 0,
    thrust,
    isp,
    q,
    g,
    drag,
    apoAlt: el.apoAlt,
    periAlt: el.periAlt,
    period: el.period,
    bound: el.bound,
    fuelStage: fuel,
    fuelStageMax: stg?.fuel ?? 0,
    stage: s.stage,
    stages: info.stages.length,
    pitchDeg: (pitch * 180) / Math.PI,
    dvLeft,
    dvSpent: s.dvSpent,
    dvIdeal: s.dvIdeal,
    maxAlt: s.maxAlt,
    maxQ: s.maxQ,
    thrusting,
  };
}

