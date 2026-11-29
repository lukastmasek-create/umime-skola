import { analyze, G, nodeById, type Analysis, type BridgeDesign, type Load } from "./engine";
import { checkDeck } from "./design";
import type { Level } from "./levels";

/** Zatížení od vozidla, jehož zadní náprava je v `x` (m), přední o rozvor dál. */
export function vehicleLoads(
  design: BridgeDesign,
  level: Level,
  frontX: number,
  massOverride?: number,
): { loads: Load[]; unsupported: boolean; onBridge: boolean } {
  const mass = massOverride ?? level.vehicle.mass;
  const axleForce = (mass * G) / 2;
  const axles = [frontX, frontX - level.vehicle.wheelbase];
  const loads: Load[] = [];
  let unsupported = false;
  let onBridge = false;
  for (const ax of axles) {
    if (ax < 0 || ax > level.span) continue; // na pevné zemi
    onBridge = true;
    const seg = design.members
      .filter((m) => {
        const a = nodeById(design, m.a);
        const b = nodeById(design, m.b);
        if (!a || !b) return false;
        return m.mat === "road" && ax >= Math.min(a.x, b.x) - 1e-9 && ax <= Math.max(a.x, b.x) + 1e-9;
      })
      .at(0);
    if (!seg) {
      unsupported = true;
      continue;
    }
    const a = nodeById(design, seg.a)!;
    const b = nodeById(design, seg.b)!;
    const t = (ax - a.x) / (b.x - a.x);
    loads.push({ node: a.id, fx: 0, fy: -axleForce * (1 - t) });
    loads.push({ node: b.id, fx: 0, fy: -axleForce * t });
  }
  return { loads, unsupported, onBridge };
}

/** Analýza s vozidlem v dané poloze (pro náhled v úpravách). */
export function analyzeAt(design: BridgeDesign, level: Level, frontX: number, mass?: number) {
  const v = vehicleLoads(design, level, frontX, mass);
  return { ...v, analysis: analyze(design, v.loads) };
}

export type CrossStatus = "ready" | "running" | "success" | "failed";

export type FailReason = "overload" | "mechanism" | "gap" | "deck";

export interface Debris {
  x: number[];
  y: number[];
  px: number[];
  py: number[];
  pinned: boolean[];
  /** Zbylé prvky: indexy uzlů a klidová délka. */
  links: Array<{ a: number; b: number; len: number; mat: string }>;
  nodeIds: number[];
  /** Vozidlo padá. */
  vehicleY: number;
  vehicleVy: number;
}

export interface CrossState {
  status: CrossStatus;
  /** Poloha přední nápravy (m od levého břehu). */
  x: number;
  time: number;
  reason?: FailReason;
  /** Prvky, které povolily. */
  brokenIds: number[];
  /** Největší využití za celou jízdu. */
  maxUtil: number;
  /** Největší využití za celou jízdu podle id prvku. */
  peakUtil: Record<number, number>;
  analysis: Analysis | null;
  debris: Debris | null;
  /** Čas od začátku zhroucení. */
  collapseTime: number;
  mass: number;
}

export function startCrossing(level: Level, mass?: number): CrossState {
  return {
    status: "running",
    x: -level.vehicle.wheelbase - 1,
    time: 0,
    brokenIds: [],
    maxUtil: 0,
    peakUtil: {},
    analysis: null,
    debris: null,
    collapseTime: 0,
    mass: mass ?? level.vehicle.mass,
  };
}

function makeDebris(design: BridgeDesign, brokenIds: number[], level: Level, vehicleY: number): Debris {
  const index = new Map<number, number>();
  design.nodes.forEach((n, i) => index.set(n.id, i));
  const links = design.members
    .filter((m) => !brokenIds.includes(m.id))
    .map((m) => {
      const a = nodeById(design, m.a)!;
      const b = nodeById(design, m.b)!;
      return { a: index.get(m.a)!, b: index.get(m.b)!, len: Math.hypot(b.x - a.x, b.y - a.y), mat: m.mat };
    });
  void level;
  return {
    x: design.nodes.map((n) => n.x),
    y: design.nodes.map((n) => n.y),
    px: design.nodes.map((n) => n.x),
    py: design.nodes.map((n) => n.y),
    pinned: design.nodes.map((n) => !!n.support),
    links,
    nodeIds: design.nodes.map((n) => n.id),
    vehicleY,
    vehicleVy: 0,
  };
}

/** Jeden krok zhroucení: Verletova integrace s tuhými vazbami prvků. */
export function stepDebris(db: Debris, dt: number, floorY: number) {
  const g = -G * 1.4;
  for (let i = 0; i < db.x.length; i++) {
    if (db.pinned[i]) continue;
    const vx = (db.x[i] - db.px[i]) * 0.995;
    const vy = (db.y[i] - db.py[i]) * 0.995;
    db.px[i] = db.x[i];
    db.py[i] = db.y[i];
    db.x[i] += vx;
    db.y[i] += vy + g * dt * dt;
    if (db.y[i] < floorY) {
      db.y[i] = floorY;
      db.px[i] = db.x[i];
    }
  }
  for (let it = 0; it < 8; it++) {
    for (const l of db.links) {
      const dx = db.x[l.b] - db.x[l.a];
      const dy = db.y[l.b] - db.y[l.a];
      const d = Math.hypot(dx, dy) || 1e-9;
      const diff = (d - l.len) / d;
      const wa = db.pinned[l.a] ? 0 : 1;
      const wb = db.pinned[l.b] ? 0 : 1;
      const w = wa + wb;
      if (w === 0) continue;
      db.x[l.a] += (dx * diff * wa) / w;
      db.y[l.a] += (dy * diff * wa) / w;
      db.x[l.b] -= (dx * diff * wb) / w;
      db.y[l.b] -= (dy * diff * wb) / w;
    }
  }
  db.vehicleVy += g * dt;
  db.vehicleY = Math.max(floorY, db.vehicleY + db.vehicleVy * dt);
}

/** Posune simulaci o `dt` sekund. Mění a vrací předaný stav. */
export function stepCrossing(s: CrossState, design: BridgeDesign, level: Level, dt: number): CrossState {
  if (s.status === "failed") {
    if (s.debris) {
      stepDebris(s.debris, dt, -level.depth);
      s.collapseTime += dt;
    }
    return s;
  }
  if (s.status !== "running") return s;

  s.time += dt;
  s.x += level.vehicle.speed * dt;
  const v = vehicleLoads(design, level, s.x, s.mass);
  const an = analyze(design, v.loads);
  s.analysis = an;

  const fail = (reason: FailReason, broken: number[]) => {
    s.status = "failed";
    s.reason = reason;
    s.brokenIds = broken;
    s.debris = makeDebris(design, broken, level, 0);
  };

  if (v.unsupported) {
    fail("gap", []);
    return s;
  }
  if (!an.stable) {
    fail("mechanism", []);
    return s;
  }
  let worst = -1;
  design.members.forEach((m, i) => {
    s.peakUtil[m.id] = Math.max(s.peakUtil[m.id] ?? 0, Math.min(an.util[i], 9));
    if (an.util[i] > 1 && (worst < 0 || an.util[i] > an.util[worst])) worst = i;
    s.maxUtil = Math.max(s.maxUtil, Math.min(an.util[i], 9));
  });
  if (worst >= 0) {
    const broken = design.members.filter((_, i) => an.util[i] > 1).map((m) => m.id);
    fail("overload", broken);
    return s;
  }
  if (s.x - level.vehicle.wheelbase > level.span + 1) s.status = "success";
  return s;
}

/** Celou jízdu spočítá najednou (pro přeskočení animace a testy). */
export function simulateCrossing(design: BridgeDesign, level: Level, mass?: number, dt = 0.05): CrossState {
  const s = startCrossing(level, mass);
  let guard = 0;
  while (s.status === "running" && guard++ < 20000) stepCrossing(s, design, level, dt);
  return s;
}

export type PreflightIssue = "noDeck" | "unstable" | "overBudget" | "empty";

export function preflight(
  design: BridgeDesign,
  level: Level,
  cost: number,
): { issues: PreflightIssue[]; unstableNodes: number[] } {
  const issues: PreflightIssue[] = [];
  if (!design.members.length) return { issues: ["empty"], unstableNodes: [] };
  if (!checkDeck(design, level).ok) issues.push("noDeck");
  if (level.budget !== null && cost > level.budget) issues.push("overBudget");
  const an = analyze(design);
  if (!an.stable) issues.push("unstable");
  return { issues, unstableNodes: an.unstableNodes };
}
