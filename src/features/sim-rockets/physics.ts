// Čistý 2D model letu. Planeta je zmenšená a nerotuje, souřadnice jsou ve středu planety (m, m/s).
// Start je v bodě (0, R) a směr vzhůru je +y. Úhel natočení φ se měří od +y po směru hodin (k +x).
import { orbitOf } from "./orbit";
import { G0, type RocketInfo } from "./rocket";

export interface Planet {
  name: string;
  /** Poloměr (m). */
  radius: number;
  /** Tíhové zrychlení na povrchu (m/s²). */
  surfaceG: number;
  /** Gravitační parametr μ = g R² (m³/s²). */
  mu: number;
  /** Hustota vzduchu u povrchu (kg/m³). */
  rho0: number;
  /** Výška hustoty (m): ρ = ρ0 · exp(−h / H). */
  scaleHeight: number;
  /** Výška, nad kterou už je vzduch zanedbatelný (m). */
  atmTop: number;
}

const R = 600_000;
export const PLANET: Planet = {
  name: "Zmenšená planeta",
  radius: R,
  surfaceG: 9.81,
  mu: 9.81 * R * R,
  rho0: 1.2,
  scaleHeight: 5600,
  atmTop: 60_000,
};

export interface Env {
  planet: Planet;
  gravity: boolean;
  drag: boolean;
  /** Povrch planety je pevný (jinak volný vesmír). */
  ground: boolean;
}

export const FULL_ENV: Env = { planet: PLANET, gravity: true, drag: true, ground: true };
export const VACUUM_ENV: Env = { planet: PLANET, gravity: false, drag: false, ground: false };

export type FlightStatus = "pad" | "flight" | "landed" | "crashed";

export interface FlightState {
  t: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Skutečné natočení rakety (rad od +y po směru hodin). */
  heading: number;
  /** Požadované natočení (rad); NaN = držet. */
  targetHeading: number;
  throttle: number;
  /** Nejnižší stupeň, který ještě není odhozen. */
  stage: number;
  /** Palivo ve stupních (kg). */
  fuel: number[];
  status: FlightStatus;
  ignited: boolean;
  airborne: boolean;
  flameout: boolean;
  maxAlt: number;
  maxSpeed: number;
  maxQ: number;
  /** Naměřené Δv: integrál zrychlení od tahu. */
  dvSpent: number;
  /** Ideální Δv ze spáleného paliva podle Tsiolkovského (Isp ve vakuu). */
  dvIdeal: number;
  /** Doba setrvání na stabilní dráze nad atmosférou (s). */
  orbitTime: number;
  events: Array<{ t: number; code: string; arg?: number }>;
  /** Stopa: x, y po dvojicích. */
  trail: number[];
  lastTrailT: number;
  impactSpeed: number;
}

export function initialState(info: RocketInfo, env: Env = FULL_ENV): FlightState {
  return {
    t: 0,
    x: 0,
    y: env.planet.radius,
    vx: 0,
    vy: 0,
    heading: 0,
    targetHeading: Number.NaN,
    throttle: 1,
    stage: 0,
    fuel: info.stages.map((s) => s.fuel),
    status: "pad",
    ignited: false,
    airborne: false,
    flameout: false,
    maxAlt: 0,
    maxSpeed: 0,
    maxQ: 0,
    dvSpent: 0,
    dvIdeal: 0,
    orbitTime: 0,
    events: [],
    trail: [0, env.planet.radius],
    lastTrailT: 0,
    impactSpeed: 0,
  };
}

export const altitude = (s: FlightState, p: Planet = PLANET) => Math.hypot(s.x, s.y) - p.radius;
export const speed = (s: FlightState) => Math.hypot(s.vx, s.vy);

export function currentMass(s: FlightState, info: RocketInfo): number {
  let m = 0;
  for (let i = s.stage; i < info.stages.length; i++) m += info.stages[i].dryMass + s.fuel[i];
  return m;
}

export function airDensity(alt: number, p: Planet = PLANET): number {
  if (alt >= p.atmTop) return 0;
  return p.rho0 * Math.exp(-Math.max(alt, 0) / p.scaleHeight);
}

export function dragCoefficient(info: RocketInfo): number {
  return info.hasNose ? 0.3 : 0.65;
}

export function frontalArea(info: RocketInfo, s: FlightState): number {
  let d = 0;
  for (let i = s.stage; i < info.stages.length; i++) for (const p of info.stages[i].parts) d = Math.max(d, p.diameter);
  return Math.PI * (d / 2) ** 2;
}

/** Zapálí motory (start z rampy). */
export function ignite(s: FlightState) {
  if (s.status !== "pad") return;
  s.ignited = true;
  s.status = "flight";
  s.events.push({ t: s.t, code: "ignite" });
}

/** Odhodí spodní stupeň a zapálí další. */
export function jettisonStage(s: FlightState, info: RocketInfo): boolean {
  if (s.stage >= info.stages.length - 1) return false;
  s.events.push({ t: s.t, code: "stage", arg: s.stage + 1 });
  s.stage += 1;
  s.flameout = false;
  return true;
}

export interface Forces {
  /** Zrychlení bez tahu (gravitace + odpor), m/s². */
  ax: number;
  ay: number;
}

function accel(
  env: Env,
  info: RocketInfo,
  s: FlightState,
  x: number,
  y: number,
  vx: number,
  vy: number,
  mass: number,
  area: number,
  cd: number,
): [number, number] {
  const r = Math.hypot(x, y) || 1;
  let ax = 0;
  let ay = 0;
  if (env.gravity) {
    const g = env.planet.mu / (r * r);
    ax -= (g * x) / r;
    ay -= (g * y) / r;
  }
  if (env.drag) {
    const v = Math.hypot(vx, vy);
    const rho = airDensity(r - env.planet.radius, env.planet);
    if (v > 1e-6 && rho > 0) {
      const f = 0.5 * rho * v * v * cd * area;
      ax -= ((f / mass) * vx) / v;
      ay -= ((f / mass) * vy) / v;
    }
  }
  void info;
  void s;
  return [ax, ay];
}

const MAX_TURN_RATE = (50 * Math.PI) / 180;

function wrapPi(a: number): number {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

/** Jeden časový krok (velocity Verlet s hmotností ubývající během kroku). */
export function step(s: FlightState, info: RocketInfo, env: Env, dt: number): FlightState {
  if (s.status === "pad" || s.status === "landed" || s.status === "crashed") return s;
  const pl = env.planet;

  // Natočení: plynule za požadovaným směrem.
  if (!Number.isNaN(s.targetHeading)) {
    const diff = wrapPi(s.targetHeading - s.heading);
    const maxStep = MAX_TURN_RATE * dt;
    s.heading = wrapPi(s.heading + Math.max(-maxStep, Math.min(maxStep, diff)));
  }

  const r0 = Math.hypot(s.x, s.y);
  const alt0 = r0 - pl.radius;
  const stg = info.stages[s.stage];
  const fuelNow = s.fuel[s.stage] ?? 0;
  const m0 = currentMass(s, info);

  // Motor
  let aT = 0;
  let burned = 0;
  let ispEff = 0;
  if (s.ignited && s.throttle > 0 && stg && stg.engines.length > 0) {
    if (fuelNow > 0) {
      const mdot = (stg.thrustVac * s.throttle) / (stg.ispVac * G0);
      const frac = Math.min(1, fuelNow / (mdot * dt));
      burned = mdot * dt * frac;
      const pr = env.drag ? Math.exp(-Math.max(alt0, 0) / pl.scaleHeight) * (alt0 < pl.atmTop ? 1 : 0) : 0;
      ispEff = stg.ispVac + (stg.ispSl - stg.ispVac) * pr;
      const thrust = mdot * ispEff * G0 * frac;
      aT = thrust / (m0 - burned / 2);
      if (frac < 1 && !s.flameout) {
        s.flameout = true;
        s.events.push({ t: s.t, code: "flameout", arg: s.stage });
      }
    } else if (!s.flameout) {
      s.flameout = true;
      s.events.push({ t: s.t, code: "flameout", arg: s.stage });
    }
  }
  const mMid = m0 - burned / 2;
  const area = frontalArea(info, s);
  const cd = dragCoefficient(info);
  const hx = Math.sin(s.heading);
  const hy = Math.cos(s.heading);
  const [gx0, gy0] = accel(env, info, s, s.x, s.y, s.vx, s.vy, mMid, area, cd);
  const a0x = gx0 + aT * hx;
  const a0y = gy0 + aT * hy;
  const nx = s.x + s.vx * dt + 0.5 * a0x * dt * dt;
  const ny = s.y + s.vy * dt + 0.5 * a0y * dt * dt;
  const [gx1, gy1] = accel(env, info, s, nx, ny, s.vx + a0x * dt, s.vy + a0y * dt, mMid, area, cd);
  const a1x = gx1 + aT * hx;
  const a1y = gy1 + aT * hy;
  s.vx += 0.5 * (a0x + a1x) * dt;
  s.vy += 0.5 * (a0y + a1y) * dt;
  s.x = nx;
  s.y = ny;

  if (burned > 0) {
    s.fuel[s.stage] = Math.max(0, fuelNow - burned);
    s.dvSpent += aT * dt;
    s.dvIdeal += stg.ispVac * G0 * Math.log(m0 / (m0 - burned));
  }
  s.t += dt;

  // Povrch planety
  if (env.ground) {
    const r = Math.hypot(s.x, s.y);
    const alt = r - pl.radius;
    if (alt > 2) s.airborne = true;
    if (alt <= 0) {
      const ux = s.x / r;
      const uy = s.y / r;
      const vr = s.vx * ux + s.vy * uy;
      if (vr <= 0) {
        if (s.airborne) {
          const v = Math.hypot(s.vx, s.vy);
          s.impactSpeed = v;
          s.status = v > 12 ? "crashed" : "landed";
          s.events.push({ t: s.t, code: s.status, arg: v });
          s.vx = 0;
          s.vy = 0;
        } else {
          // Na rampě: povrch drží raketu, dokud tah nepřekoná tíhu.
          s.vx -= vr * ux;
          s.vy -= vr * uy;
        }
        s.x = ux * pl.radius;
        s.y = uy * pl.radius;
      }
    }
  }

  // Statistiky
  const rr = Math.hypot(s.x, s.y);
  const altNow = rr - pl.radius;
  const v = Math.hypot(s.vx, s.vy);
  s.maxAlt = Math.max(s.maxAlt, altNow);
  s.maxSpeed = Math.max(s.maxSpeed, v);
  s.maxQ = Math.max(s.maxQ, 0.5 * airDensity(altNow, pl) * v * v);
  if (env.ground && s.status === "flight") {
    const el = orbitOf(s.x, s.y, s.vx, s.vy, pl);
    s.orbitTime = el.bound && el.periAlt > pl.atmTop * 0.5 && altNow > pl.atmTop ? s.orbitTime + dt : 0;
  }
  if (s.t - s.lastTrailT >= 1) {
    s.lastTrailT = s.t;
    s.trail.push(s.x, s.y);
    if (s.trail.length > 8000) s.trail.splice(0, 2);
  }
  return s;
}
