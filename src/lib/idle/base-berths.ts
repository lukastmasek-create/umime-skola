import { getModule, getShip, type Placed, type Ship, type ShipType } from "./base";

export type BaseBerth = {
  moduleIndex: number;
  // Střed stání v obdélníku už otočeného modulu (0–1).
  x: number;
  y: number;
  rot: 0 | 1;
  status: "empty" | "construction" | "ready" | "away" | "arrived";
  shipType?: ShipType;
  shipId?: string;
  progress?: number;
};

// Spodní dvojice odpovídá kruhům v tools/voxel/base-art.py.
// Dok má navíc dvě stání zrcadlená přes střed nad panelem.
const mounts: Record<string, [number, number][]> = {
  hangar: [[0.3, 0.72], [0.7, 0.72]],
  dock: [[0.3, 0.28], [0.7, 0.28], [0.3, 0.72], [0.7, 0.72]],
};

function progress(now: number, start: number, end: number) {
  return Math.min(1, Math.max(0, (now - start) / Math.max(1, end - start)));
}

function occupancy(ship: Ship | undefined, now: number): Pick<BaseBerth, "status" | "shipId" | "shipType" | "progress"> {
  if (!ship) return { status: "empty" };
  const identity = { shipId: ship.id, shipType: ship.type };
  const { readyAt, mission } = ship;
  if (readyAt > now) {
    const start = readyAt - getShip(ship.type)!.buildMinutes * 60_000;
    return { ...identity, status: "construction", progress: progress(now, start, readyAt) };
  }
  if (!mission) return { ...identity, status: "ready" };
  if (mission.endsAt <= now) return { ...identity, status: "arrived", progress: 1 };
  return { ...identity, status: "away", progress: progress(now, mission.startedAt, mission.endsAt) };
}

// Jen pro zobrazení. Po odpojení modulu může mít flotila víc lodí než stání.
// I rozestavěná loď a loď na misi si drží místo až do návratu.
export function planBaseBerths(items: Placed[], ships: Ship[], idle: ReadonlySet<number>, now: number): BaseBerth[] {
  const bays = items
    .flatMap(([id, x, y, rot], moduleIndex) => {
      const count = getModule(id)?.slots;
      return count && mounts[id] && !idle.has(moduleIndex) ? [{ id, x, y, rot, moduleIndex, count }] : [];
    })
    .sort((a, b) => a.y - b.y || a.x - b.x);

  // Pořadí polí z uložené hry ani stav mise nesmí přehodit lodě.
  // Při duplicitním ID se stejně jako v launchMission použije první záznam.
  const fleet = new Map<string, Ship>();
  for (const ship of ships) if (!fleet.has(ship.id)) fleet.set(ship.id, ship);
  const ordered = [...fleet.keys()].sort().map((id) => fleet.get(id));

  const berths: BaseBerth[] = [];
  for (const { id, moduleIndex, rot, count } of bays) {
    for (const [x, y] of mounts[id].slice(0, count)) {
      const ship = ordered[berths.length];
      // Otočený obrázek vzniká rotací o 90° po směru hodinových ručiček.
      berths.push({ moduleIndex, rot, x: rot ? 1 - y : x, y: rot ? x : y, ...occupancy(ship, now) });
    }
  }
  return berths;
}
