// Kinematika klikového mechanismu (píst – ojnice – klika) a časování čtyřtaktního motoru.
// Čisté funkce bez three, aby šly testovat. Úhly jsou v radiánech, délky v jednotkách scény.

/** Vzdálenost čepu pístu od osy kliky při úhlu kliky theta (0 = horní úvrať). Přesný vzorec: r·cosθ + √(l² − r²·sin²θ). */
export function pistonPosition(theta: number, crankRadius: number, rodLength: number): number {
  const s = crankRadius * Math.sin(theta);
  return crankRadius * Math.cos(theta) + Math.sqrt(rodLength * rodLength - s * s);
}

/** Úhel ojnice vůči ose válce (sin β = r·sin θ / l). */
export function rodAngle(theta: number, crankRadius: number, rodLength: number): number {
  return Math.asin((crankRadius * Math.sin(theta)) / rodLength);
}

export const TWO_PI = Math.PI * 2;
export const wrap = (value: number, period: number) => ((value % period) + period) % period;

/** Čtyřválec v řadě, pořadí zážehů 1-3-4-2. Posun cyklu (°) válců 1..4 vůči úhlu kliky Φ (0..720°). */
export const INLINE4_CYCLE_OFFSET_DEG = [0, -540, -180, -360] as const;

/** Úhel cyklu válce (0..720°): 0–180 sání, 180–360 komprese, 360–540 expanze (pracovní zdvih), 540–720 výfuk. */
export function cycleAngleDeg(crankDeg: number, cylinder: number): number {
  return wrap(crankDeg + INLINE4_CYCLE_OFFSET_DEG[cylinder], 720);
}

/** Úhel kliky (rad) příslušného válce: klikový čep se vrací každých 360°. */
export function crankAngleOfCylinder(crankDeg: number, cylinder: number): number {
  return (wrap(cycleAngleDeg(crankDeg, cylinder), 360) * Math.PI) / 180;
}

export type Stroke = "sani" | "komprese" | "expanze" | "vyfuk";

export function strokeOf(cycleDeg: number): Stroke {
  const c = wrap(cycleDeg, 720);
  return c < 180 ? "sani" : c < 360 ? "komprese" : c < 540 ? "expanze" : "vyfuk";
}

/** Zdvih ventilu 0..1 jako sinusová vačka. Sací ventil je otevřený přibližně v zdvihu sání, výfukový ve výfuku. */
export function valveLift(cycleDeg: number, kind: "sani" | "vyfuk"): number {
  const c = wrap(cycleDeg, 720);
  const start = kind === "sani" ? 0 : 540;
  const d = c - start;
  if (d < 0 || d > 180) return 0;
  const v = Math.sin((d / 180) * Math.PI) ** 2;
  return v < 1e-9 ? 0 : v;
}

/** Jak silně „hoří“ směs (0..1): krátký záblesk po zážehu na začátku expanze. */
export function combustionGlow(cycleDeg: number): number {
  const d = wrap(cycleDeg, 720) - 360;
  if (d < 0 || d > 120) return 0;
  return Math.exp(-d / 40);
}
