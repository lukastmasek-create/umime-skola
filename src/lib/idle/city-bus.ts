import { CITY_SIZE, connectedRoads, footprint, getItem, occupancy, type Placed } from "./city";

export type BusPoint = { x: number; y: number };

export type SchoolBusPlan = {
  status: "no-school" | "no-homes" | "need-stops" | "disconnected" | "running";
  // Středy dlaždic určuje vykreslovač. Tady jsou pouze celočíselné souřadnice.
  path: BusPoint[];
  homesServed: number;
  origin?: BusPoint;
  destination?: BusPoint;
  gap?: BusPoint;
};

const WALK = 2;
const index = (x: number, y: number) => y * CITY_SIZE + x;
const point = (n: number): BusPoint => ({ x: n % CITY_SIZE, y: Math.floor(n / CITY_SIZE) });

// Dlaždice podél všech čtyř stěn. Rohový kontakt není napojení na silnici.
function perimeter(x: number, y: number, w: number, h: number): number[] {
  const cells: number[] = [];
  for (let i = x; i < x + w; i++) {
    if (y > 0) cells.push(index(i, y - 1));
    if (y + h < CITY_SIZE) cells.push(index(i, y + h));
  }
  for (let j = y; j < y + h; j++) {
    if (x > 0) cells.push(index(x - 1, j));
    if (x + w < CITY_SIZE) cells.push(index(x + w, j));
  }
  return cells;
}

type Site = BusPoint & { w: number; h: number; edge: number[]; roads: number[] };

function withinWalk(stop: BusPoint, b: Site): boolean {
  const dx = Math.max(b.x - stop.x, 0, stop.x - (b.x + b.w - 1));
  const dy = Math.max(b.y - stop.y, 0, stop.y - (b.y + b.h - 1));
  return dx + dy <= WALK;
}

// Napojení na okraj mapy nestačí: dvě poloviny hlavní ulice mohou být oddělené.
// BFS vrátí nejkratší souvislou cestu, nikoli přímku mezi zastávkami.
function shortest(starts: number[], pass: (cell: number) => boolean, target: (cell: number) => boolean) {
  const prev = new Int16Array(CITY_SIZE * CITY_SIZE).fill(-2);
  const queue = starts.filter(pass);
  for (const cell of queue) prev[cell] = -1;
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i];
    if (target(cell)) {
      const path: number[] = [];
      for (let p = cell; p !== -1; p = prev[p]) path.push(p);
      return path.reverse();
    }
    const { x, y } = point(cell);
    for (const next of perimeter(x, y, 1, 1)) {
      if (prev[next] !== -2 || !pass(next)) continue;
      prev[next] = cell;
      queue.push(next);
    }
  }
  return [];
}

type Stop = Site & { homes: Site[]; schools: Site[]; served: number; teaches: boolean };

function findGap(items: Placed[], roads: Set<number>, from: Stop, to: Stop): BusPoint | undefined {
  const occupied = occupancy(items);
  const street = new Set<number>();
  for (const [id, x, y] of items) if (id === "road" || id === "crossing") street.add(index(x, y));
  const open = (cell: number) => street.has(cell) || !occupied.has(cell);
  const missing = [from, to, from.served ? null : from.homes[0], to.teaches ? null : to.schools[0]]
    .find((site) => site && !site.roads.length);

  // Nejprve připojit odříznutou zastávku, školu nebo dům. I při úplném
  // odstranění ulic má smysl začít na volném políčku u hranice města.
  let start = from.roads;
  let end = to.roads;
  if (missing) {
    start = [...roads].sort((a, b) => a - b);
    if (!start.length) {
      for (let i = 0; i < CITY_SIZE; i++) {
        const last = CITY_SIZE - 1;
        start.push(index(i, 0), index(i, last));
        if (i !== 0 && i !== last) start.push(index(0, i), index(last, i));
      }
    }
    end = missing.edge;
  }
  const route = shortest(start, open, (cell) => end.includes(cell));
  const gap = route.find((cell) => !occupied.has(cell));
  return gap === undefined ? undefined : point(gap);
}

// Linka 1 je odvozená jen z rozložení města. Nemění uložení, příjem ani bonusy.
// Při stejném pokrytí má přednost kratší jízda, při shodě pořadí na mapě.
export function planSchoolBus(items: Placed[]): SchoolBusPlan {
  const roads = connectedRoads(items);
  const homes: Site[] = [];
  const schools: Site[] = [];
  const stops: Site[] = [];
  for (const [id, x, y, rot] of items) {
    const def = getItem(id);
    if (!def || (!def.housing && id !== "school" && id !== "bus_stop")) continue;
    const [w, h] = footprint(def, rot);
    const edge = perimeter(x, y, w, h);
    const site = { x, y, w, h, edge, roads: edge.filter((n) => roads.has(n)) };
    if (def.housing) homes.push(site);
    else if (id === "school") schools.push(site);
    else stops.push(site);
  }
  const byCell = (a: Site, b: Site) => a.y - b.y || a.x - b.x;
  homes.sort(byCell);
  schools.sort(byCell);
  const candidates: Stop[] = stops.sort(byCell).map((s) => {
    const nearby = homes.filter((b) => withinWalk(s, b));
    const lessons = schools.filter((b) => withinWalk(s, b));
    return {
      ...s, homes: nearby, schools: lessons,
      served: nearby.filter((b) => b.roads.length).length,
      teaches: lessons.some((b) => b.roads.length),
    };
  });
  const origins = candidates.filter((s) => s.homes.length).sort((a, b) => b.served - a.served);
  const destinations = candidates.filter((s) => s.schools.length);
  const at = (s: Site) => ({ x: s.x, y: s.y });
  const origin = origins.find((a) => destinations.some((b) => a !== b)) ?? origins[0];
  const destination = destinations.find((b) => b !== origin);
  const idle: SchoolBusPlan = {
    status: !schools.length ? "no-school" : !homes.length ? "no-homes" : "need-stops",
    homesServed: 0, path: [],
    ...(origin && { origin: at(origin) }),
    ...(destination && { destination: at(destination) }),
  };
  if (!origin || !destination) return idle;

  let best: SchoolBusPlan | undefined;
  for (const from of origins) {
    if (!from.served || (best && from.served < best.homesServed)) break;
    if (!from.roads.length) continue;
    const ends = new Map<number, Stop>();
    for (const to of destinations) {
      if (from === to || !to.teaches) continue;
      for (const n of to.roads) if (!ends.has(n)) ends.set(n, to);
    }
    if (!ends.size) continue;
    for (const start of from.roads) {
      const path = shortest([start], (n) => roads.has(n), (n) => n !== start && ends.has(n));
      if (!path.length || (best && path.length >= best.path.length)) continue;
      best = {
        status: "running", origin: at(from), destination: at(ends.get(path[path.length - 1])!),
        homesServed: from.served, path: path.map(point),
      };
    }
  }
  if (best) return best;
  const gap = findGap(items, roads, origin, destination);
  return { ...idle, status: "disconnected", ...(gap && { gap }) };
}
