// Pravidla Závodu proměn: trať z úseků s různým terénem, rychlosti tvarů a otázkové brány.
// Čisté funkce bez three.js, aby šly ověřit testy. Jednotka délky je 1 metr, čas v sekundách.

export type Terrain = "path" | "road" | "water" | "sky";
export type FormId = "walk" | "car" | "boat" | "plane";

export const FORM_IDS: FormId[] = ["walk", "car", "boat", "plane"];
export const TERRAINS: Terrain[] = ["path", "road", "water", "sky"];

/** Tvar, který se na daný terén hodí. */
export const TERRAIN_FORM: Record<Terrain, FormId> = { path: "walk", road: "car", water: "boat", sky: "plane" };

/** Rychlost v m/s: řádek = tvar, sloupec = terén. Správný tvar je vždy nejrychlejší. */
export const SPEED: Record<FormId, Record<Terrain, number>> = {
  walk: { path: 10, road: 6, water: 3.5, sky: 3 },
  car: { path: 6.5, road: 18, water: 3, sky: 3.5 },
  boat: { path: 3, road: 3, water: 16, sky: 3 },
  plane: { path: 5, road: 8, water: 4, sky: 20 },
};

/** Délka úseku podle terénu (správným tvarem asi 8–9 s jízdy). */
export const SEGMENT_LENGTH: Record<Terrain, number> = { path: 85, road: 150, water: 135, sky: 165 };

export const START_LENGTH = 45;
export const MORPH_PENALTY_TIME = 1;
export const MORPH_PENALTY = 0.65;
export const BOOST_TIME = 2.5;
export const BOOST = 1.35;
export const SLOW_TIME = 1.6;
export const SLOW = 0.6;
/** Vzdálenost před hranicí terénu, odkud trať ukazuje cedulku a nápovědu. */
export const WARN_DISTANCE = 55;

export const LANES = [-1, 0, 1] as const;
export type Lane = (typeof LANES)[number];
export const LANE_WIDTH = 3.2;

export type Segment = { terrain: Terrain; start: number; end: number };
export type Gate = { at: number; index: number };
export type Track = { segments: Segment[]; gates: Gate[]; length: number };

export type Rng = () => number;

/** Deterministický generátor (mulberry32), aby šla trať i otázky zopakovat ze semínka. */
export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Pořadí terénů: začíná se pěšky na startovní cestě, každý terén přijde aspoň dvakrát
 * a dva stejné terény nikdy nejdou po sobě.
 */
export function terrainOrder(count: number, rng: Rng): Terrain[] {
  const total = Math.max(5, Math.min(14, Math.floor(count)));
  const pool: Terrain[] = [];
  for (let i = 0; i < total - 1; i++) pool.push(TERRAINS[i % TERRAINS.length]);
  for (let attempt = 0; attempt < 200; attempt++) {
    const order: Terrain[] = ["path", ...shuffle(pool, rng)];
    if (order.every((t, i) => i === 0 || t !== order[i - 1])) return order;
  }
  // Záložní pořadí bez opakování: cyklus terénů posunutý tak, aby za startovní cestou nešla znovu cesta.
  return Array.from({ length: total }, (_, i) => (i === 0 ? "path" : TERRAINS[i % TERRAINS.length]));
}

/** Trať: startovní cesta, pak úseky; v každém úseku jedna otázková brána zhruba v polovině. */
export function buildTrack(order: Terrain[]): Track {
  const segments: Segment[] = [];
  const gates: Gate[] = [];
  let at = 0;
  order.forEach((terrain, i) => {
    const length = i === 0 ? START_LENGTH + SEGMENT_LENGTH.path : SEGMENT_LENGTH[terrain];
    segments.push({ terrain, start: at, end: at + length });
    const gateAt = i === 0 ? at + START_LENGTH + SEGMENT_LENGTH.path * 0.6 : at + length * 0.55;
    gates.push({ at: gateAt, index: i });
    at += length;
  });
  return { segments, gates, length: at };
}

export function segmentAt(track: Track, d: number): Segment {
  for (const segment of track.segments) if (d < segment.end) return segment;
  return track.segments[track.segments.length - 1];
}

export function terrainAt(track: Track, d: number): Terrain {
  return segmentAt(track, d).terrain;
}

/** Nejbližší změna terénu před pozicí `d`, nebo null, když už žádná nepřijde. */
export function nextChange(track: Track, d: number): { at: number; terrain: Terrain } | null {
  for (let i = 1; i < track.segments.length; i++) {
    const segment = track.segments[i];
    if (segment.start > d) return { at: segment.start, terrain: segment.terrain };
  }
  return null;
}

export type SpeedState = { form: FormId; terrain: Terrain; tempo: number; boost: boolean; slow: boolean; morphing: boolean };

/** Cílová rychlost závodníka v m/s. */
export function targetSpeed(s: SpeedState): number {
  let v = SPEED[s.form][s.terrain] * s.tempo;
  if (s.boost) v *= BOOST;
  if (s.slow) v *= SLOW;
  if (s.morphing) v *= MORPH_PENALTY;
  return v;
}

/** Index pruhu (0 = vlevo) z polohy napříč tratí; mimo trať se zaokrouhlí na krajní pruh. */
export function laneIndexAt(x: number): number {
  const i = Math.round(x / LANE_WIDTH) + 1;
  return Math.max(0, Math.min(2, i));
}

export function laneX(index: number): number {
  return (Math.max(0, Math.min(2, Math.round(index))) - 1) * LANE_WIDTH;
}

export const msToKmh = (v: number) => v * 3.6;

/** Čas závodu jako m:ss,d. */
export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "–";
  const tenths = Math.floor(seconds * 10);
  const m = Math.floor(tenths / 600);
  const s = Math.floor((tenths % 600) / 10);
  return `${m}:${String(s).padStart(2, "0")},${tenths % 10}`;
}

export type Standing = { id: string; d: number; finished: number | null };

/** Pořadí: dojetí podle času, pak ostatní podle ujeté vzdálenosti. */
export function rankRacers<T extends Standing>(racers: readonly T[]): T[] {
  return [...racers].sort((a, b) => {
    if (a.finished !== null && b.finished !== null) return a.finished - b.finished;
    if (a.finished !== null) return -1;
    if (b.finished !== null) return 1;
    return b.d - a.d;
  });
}
