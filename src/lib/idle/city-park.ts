import { CITY_SIZE, computeCity, connectedRoads, footprint, getItem, occupancy, type CityState, type CityStats } from "./city";

export type ParkPoint = { x: number; y: number };
export const park = getItem("park")!;
const [width, height] = park.size;
const dx = Math.floor(width / 2);
const dy = Math.floor(height / 2);

// Náhled má stejné rozměry jako skutečný park. Umístění nezávisí na mincích
// ani na úrovni: tady se jen porovnávají dvě města a nic se nekupuje.
export function parkCenter(x: number, y: number): ParkPoint {
  return {
    x: Math.max(dx, Math.min(CITY_SIZE - width + dx, Math.floor(x))),
    y: Math.max(dy, Math.min(CITY_SIZE - height + dy, Math.floor(y))),
  };
}

function free(occupied: Map<number, number>, x: number, y: number) {
  for (let j = y - dy; j < y - dy + height; j++) {
    for (let i = x - dx; i < x - dx + width; i++) {
      if (occupied.has(j * CITY_SIZE + i)) return false;
    }
  }
  return true;
}

export function startParkTrial(state: CityState, stats: CityStats): ParkPoint {
  const occupied = occupancy(state.items);
  // Začít u obydleného domu. Bez zástavby nabídnout místo u hlavní silnice.
  const home = state.items.find(([id], i) => stats.working[i] && getItem(id)?.housing);
  let cx = CITY_SIZE / 2, cy = CITY_SIZE / 2;
  if (home) {
    const [w, h] = footprint(getItem(home[0])!, home[3]);
    cx = home[1] + w / 2;
    cy = home[2] + h / 2;
  }
  let best = Infinity;
  let chosen = parkCenter(cx, cy);
  for (let y = dy; y <= CITY_SIZE - height + dy; y++) {
    for (let x = dx; x <= CITY_SIZE - width + dx; x++) {
      const distance = (x + .5 - cx) ** 2 + (y + .5 - cy) ** 2;
      if (distance < best && free(occupied, x, y)) {
        best = distance;
        chosen = { x, y };
      }
    }
  }
  return chosen;
}

export function previewPark(state: CityState, before: CityStats, at: ParkPoint, learning: number, event: number) {
  const center = parkCenter(at.x, at.y);
  const x = center.x - dx, y = center.y - dy;
  const valid = free(occupancy(state.items), center.x, center.y);
  const roads = connectedRoads(state.items);
  const gains: (ParkPoint & { connected: boolean })[] = [];
  if (!valid) return { x, y, valid, roads, gains, population: before.population };
  const after = computeCity({ ...state, items: [...state.items, [park.id, x, y, 0]] }, learning, event);
  // Kruh je jen hranice vlivu. Změny ukazujeme podle skutečných výsledků
  // (včetně stropu spokojenosti a nulového osídlení odpojených domů).
  state.items.forEach(([id, gx, gy, rot], index) => {
    const old = before.houseHappiness[index];
    const next = after.houseHappiness[index];
    if (old === undefined || next === undefined || next <= old) return;
    const [w, h] = footprint(getItem(id)!, rot);
    gains.push({ x: gx + w / 2, y: gy + h / 2, connected: after.working[index] });
  });
  return { x, y, valid, roads, gains, population: after.population };
}

export type ParkTrial = ReturnType<typeof previewPark>;
