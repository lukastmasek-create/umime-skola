/** Integrace s pevným časovým krokem a pomocné numerické funkce. */

/**
 * Akumulátor pevného kroku: z reálného času snímku spočítá, kolik kroků dt se má provést.
 * Horní mez maxSteps brání "spirále smrti" při pomalém snímku; přebytek se zahodí.
 */
export function fixedSteps(acc: number, frameSeconds: number, dt: number, maxSteps: number) {
  let a = acc + Math.max(0, frameSeconds);
  let steps = Math.floor(a / dt + 1e-9);
  a -= steps * dt;
  if (steps > maxSteps) {
    steps = maxSteps;
    a = 0;
  }
  return { steps, acc: Math.max(0, a) };
}

/** Jeden krok Runge-Kutta 4. řádu pro soustavu y' = f(t, y). */
export function rk4(y: number[], t: number, dt: number, f: (t: number, y: number[]) => number[]): number[] {
  const n = y.length;
  const add = (a: number[], b: number[], k: number) => a.map((v, i) => v + k * b[i]);
  const k1 = f(t, y);
  const k2 = f(t + dt / 2, add(y, k1, dt / 2));
  const k3 = f(t + dt / 2, add(y, k2, dt / 2));
  const k4 = f(t + dt, add(y, k3, dt));
  const out = new Array<number>(n);
  for (let i = 0; i < n; i++) out[i] = y[i] + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
  return out;
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const rad = (deg: number) => (deg * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;

/** Deterministický generátor pseudonáhodných čísel (mulberry32). */
export function makeRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
