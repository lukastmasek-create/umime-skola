type Point = { x: number; y: number };

// Schematic, not a scale model. Separate the solar orbits from the three
// satellite orbits; leave at least 44 CSS px between targets even on phones.
export const CHART = { width: 720, height: 516 };
export const SUN = { x: 48, y: 258 };
export const EARTH = { x: 268, y: 258 };
export const WORLDS: Record<string, Point> = {
  mercury: { x: 111, y: 137 },
  venus: { x: 118, y: 420 },
  moon: { x: 274, y: 94 },
  mars: { x: 298, y: 423 },
  asteroids: { x: 442, y: 259 },
  jupiter: { x: 436, y: 88 },
  europa: { x: 634, y: 97 },
  saturn: { x: 483, y: 420 },
  titan: { x: 638, y: 399 },
};

export function positionInChart({ x, y }: Point) {
  return { left: `${100 * x / CHART.width}%`, top: `${100 * y / CHART.height}%` };
}

export function orbitOf(id: string) {
  const parent = id === "moon" ? EARTH : id === "europa" ? WORLDS.jupiter : id === "titan" ? WORLDS.saturn : SUN;
  const body = id === "earth" ? EARTH : WORLDS[id];
  const aspect = parent === SUN ? 1 : id === "moon" ? 1.94 : 0.53;
  const rx = Math.hypot(body.x - parent.x, (body.y - parent.y) / aspect);
  return { cx: parent.x, cy: parent.y, rx, ry: rx * aspect };
}

// Arc endpoints stop at the body's perimeter rather than hiding the ship
// behind a planet. The same SVG path drives guidance, contrail and craft.
export function flightPath(id: string, lane = 0) {
  const target = WORLDS[id];
  const dx = target.x - EARTH.x;
  const dy = target.y - EARTH.y;
  const length = Math.hypot(dx, dy);
  const x = dx / length;
  const y = dy / length;
  // Keep the outer satellite approaches clear of Jupiter and Saturn.
  const turn = id === "europa" ? -35 + lane * 0.5 : id === "titan" ? 48 + lane * 0.5
    : Math.sign(dx * dy) * (Math.min(90, length * 0.35) + lane);
  const a = { x: EARTH.x + x * 39, y: EARTH.y + y * 39 };
  const b = { x: target.x - x * 39, y: target.y - y * 39 };
  const c = { x: (a.x + b.x) / 2 - y * turn, y: (a.y + b.y) / 2 + x * turn };
  return `M${a.x} ${a.y} Q${c.x} ${c.y} ${b.x} ${b.y}`;
}

export function missionProgress(now: number, mission: { startedAt: number; endsAt: number }) {
  const { startedAt, endsAt } = mission;
  if (now >= endsAt) return 1;
  return Math.max(0, (now - startedAt) / (endsAt - startedAt));
}

// formatDuration rounds away seconds for trips over a minute; navigators
// need the full duration, e.g. a speed-4 Explorer reaches the Moon in 03:45.
export function flightClock(ms: number) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  const two = (n: number) => String(n).padStart(2, "0");
  const h = Math.floor(seconds / 3600);
  return `${h ? h + ":" : ""}${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}`;
}
