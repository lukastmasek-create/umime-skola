import type { Planet } from "./physics";

export interface OrbitElements {
  r: number;
  speed: number;
  /** Měrná energie (J/kg); záporná = vázaná dráha. */
  energy: number;
  /** Excentricita. */
  e: number;
  bound: boolean;
  /** Velká poloosa (m), jen u vázané dráhy. */
  a: number;
  periapsis: number; // vzdálenost od středu (m)
  apoapsis: number; // vzdálenost od středu (m), Infinity u nevázané
  periAlt: number;
  apoAlt: number;
  /** Oběžná doba (s). */
  period: number;
  /** Úhel směru do periapsis (rad od +x, proti směru hodin). */
  argPeri: number;
  /** Moment hybnosti na jednotku hmotnosti (znaménko = směr oběhu). */
  h: number;
  /** Parametr dráhy p = h² / μ. */
  p: number;
}

export function orbitOf(x: number, y: number, vx: number, vy: number, planet: Planet): OrbitElements {
  const mu = planet.mu;
  const r = Math.hypot(x, y);
  const v = Math.hypot(vx, vy);
  const energy = (v * v) / 2 - mu / r;
  const h = x * vy - y * vx;
  const rv = x * vx + y * vy;
  // Vektor excentricity
  const ex = ((v * v - mu / r) * x - rv * vx) / mu;
  const ey = ((v * v - mu / r) * y - rv * vy) / mu;
  const e = Math.hypot(ex, ey);
  const bound = energy < 0 && e < 1;
  const a = bound ? -mu / (2 * energy) : Infinity;
  const p = (h * h) / mu;
  const periapsis = p / (1 + e);
  const apoapsis = bound ? p / (1 - e) : Infinity;
  return {
    r,
    speed: v,
    energy,
    e,
    bound,
    a,
    periapsis,
    apoapsis,
    periAlt: periapsis - planet.radius,
    apoAlt: apoapsis - planet.radius,
    period: bound ? 2 * Math.PI * Math.sqrt((a * a * a) / mu) : Infinity,
    argPeri: e > 1e-9 ? Math.atan2(ey, ex) : Math.atan2(y, x),
    h,
    p,
  };
}

/** Pravá anomálie (rad) z polohy a rychlosti. */
export function trueAnomaly(x: number, y: number, vx: number, vy: number, planet: Planet): number {
  const el = orbitOf(x, y, vx, vy, planet);
  const rv = x * vx + y * vy;
  if (el.e < 1e-9) return 0;
  const cos = (el.p / el.r - 1) / el.e;
  const sin = ((rv / el.r) * Math.abs(el.h)) / (planet.mu * el.e);
  return Math.atan2(sin, cos);
}

/** Čas do apoapsis (s) u vázané dráhy, jinak Infinity. */
export function timeToApoapsis(x: number, y: number, vx: number, vy: number, planet: Planet): number {
  const el = orbitOf(x, y, vx, vy, planet);
  if (!el.bound || el.e < 1e-6) return el.bound ? 0 : Infinity;
  const nu = trueAnomaly(x, y, vx, vy, planet);
  const E = 2 * Math.atan2(Math.sqrt(1 - el.e) * Math.sin(nu / 2), Math.sqrt(1 + el.e) * Math.cos(nu / 2));
  const M = E - el.e * Math.sin(E);
  const n = Math.sqrt(planet.mu / (el.a * el.a * el.a));
  let dM = Math.PI - M;
  while (dM < 0) dM += 2 * Math.PI;
  while (dM > 2 * Math.PI) dM -= 2 * Math.PI;
  return dM / n;
}

/** Body kuželosečky pro kreslení dráhy (světové souřadnice). */
export function orbitPoints(el: OrbitElements, n = 180): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  const dir = el.h >= 0 ? 1 : -1;
  const limit = el.bound ? Math.PI : Math.min(Math.PI - 0.05, Math.acos(-1 / Math.max(el.e, 1.0001)) * 0.98);
  for (let i = 0; i <= n; i++) {
    const nu = -limit + (2 * limit * i) / n;
    const r = el.p / (1 + el.e * Math.cos(nu));
    if (r <= 0 || !Number.isFinite(r)) continue;
    const ang = el.argPeri + dir * nu;
    pts.push([r * Math.cos(ang), r * Math.sin(ang)]);
  }
  return pts;
}

export function circularSpeed(r: number, planet: Planet): number {
  return Math.sqrt(planet.mu / r);
}
