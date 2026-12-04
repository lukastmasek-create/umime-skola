/** A physical replacement for one riddle in each scene. */
export type Mechanism =
  | { kind: "route"; map: readonly string[]; limit: number }
  | { kind: "circuit"; width: number; height: number; path: readonly number[]; spare: readonly number[] }
  | { kind: "mosaic"; pattern: readonly string[]; swaps: readonly (readonly [number, number])[] }
  | { kind: "balance"; weights: readonly number[]; target: number; pieces: number }
  | { kind: "switches"; scramble: readonly number[]; target: "lit" | "dark" };

type Profile = {
  device: string;
  mechanism: Mechanism;
  lock: "wheels" | "keypad" | "sliders";
  match: "wires" | "drawers";
  order: "swap" | "rack";
  choice: "tuner" | "switchboard";
};

export const ROOM_PUZZLES: Readonly<Record<string, Profile | undefined>> = {
  lab: {
    device: "safety", mechanism: { kind: "circuit", width: 4, height: 3, path: [4, 5, 1, 2, 6, 7], spare: [0, 3, 10] },
    lock: "keypad", match: "wires", order: "rack", choice: "switchboard",
  },
  "lab-2": {
    device: "a", mechanism: { kind: "mosaic", pattern: [".1..", "121.", "1221", ".11."], swaps: [[0, 5], [2, 8], [7, 11], [10, 15]] },
    lock: "sliders", match: "drawers", order: "swap", choice: "tuner",
  },
  museum: {
    device: "a", mechanism: { kind: "mosaic", pattern: ["..1..", ".121.", ".323.", "12321", ".111."], swaps: [[1, 17], [9, 12], [20, 7], [14, 23], [0, 3]] },
    lock: "wheels", match: "drawers", order: "swap", choice: "switchboard",
  },
  "museum-2": {
    device: "b", mechanism: { kind: "balance", weights: [8, 14, 3, 9, 5, 12], target: 22, pieces: 2 },
    lock: "sliders", match: "wires", order: "rack", choice: "tuner",
  },
  expedition: {
    device: "a", mechanism: { kind: "route", map: ["S..#.", "##1#.", "...#2", ".#...", "...#E"], limit: 12 },
    lock: "sliders", match: "wires", order: "swap", choice: "tuner",
  },
  "expedition-2": {
    device: "d", mechanism: { kind: "circuit", width: 4, height: 4, path: [12, 13, 9, 5, 6, 10, 11, 7], spare: [0, 1, 4, 14] },
    lock: "wheels", match: "drawers", order: "rack", choice: "switchboard",
  },
  jungle: {
    device: "c", mechanism: { kind: "route", map: ["S.1#.", ".#.2.", "3#.#.", ".#.#.", "E...."], limit: 16 },
    lock: "wheels", match: "drawers", order: "rack", choice: "tuner",
  },
  "jungle-2": {
    device: "d", mechanism: { kind: "balance", weights: [4, 15, 11, 7, 2, 9, 13], target: 29, pieces: 3 },
    lock: "sliders", match: "wires", order: "swap", choice: "switchboard",
  },
  pirate: {
    device: "a", mechanism: { kind: "route", map: ["S.#.E", "#1...", "..##.", "....2", ".#..."], limit: 13 },
    lock: "wheels", match: "wires", order: "rack", choice: "tuner",
  },
  "pirate-2": {
    device: "d", mechanism: { kind: "switches", scramble: [0, 2, 4, 7], target: "dark" },
    lock: "keypad", match: "drawers", order: "swap", choice: "switchboard",
  },
  kitchen: {
    device: "a", mechanism: { kind: "balance", weights: [250, 140, 50, 180, 90, 70], target: 500, pieces: 3 },
    lock: "keypad", match: "drawers", order: "rack", choice: "tuner",
  },
  "kitchen-2": {
    device: "c", mechanism: { kind: "mosaic", pattern: [".121.", "23332", "11111", ".333."], swaps: [[1, 8], [4, 18], [6, 10], [2, 19], [0, 16]] },
    lock: "wheels", match: "wires", order: "swap", choice: "switchboard",
  },
  library: {
    device: "c", mechanism: { kind: "mosaic", pattern: ["1221", "1311", "1131", "1221", ".11."], swaps: [[3, 5], [7, 19], [10, 12], [0, 18], [6, 14]] },
    lock: "sliders", match: "wires", order: "swap", choice: "tuner",
  },
  "library-2": {
    device: "d", mechanism: { kind: "circuit", width: 4, height: 4, path: [8, 9, 5, 1, 2, 3, 7, 11], spare: [0, 4, 6, 13, 14] },
    lock: "wheels", match: "drawers", order: "rack", choice: "switchboard",
  },
  observatory: {
    device: "a", mechanism: { kind: "route", map: ["S.1#.", ".#.#2", ".#...", "..##.", "....E"], limit: 12 },
    lock: "keypad", match: "wires", order: "rack", choice: "tuner",
  },
  "observatory-2": {
    device: "c", mechanism: { kind: "switches", scramble: [1, 3, 6, 8], target: "lit" },
    lock: "sliders", match: "drawers", order: "swap", choice: "switchboard",
  },
  castle: {
    device: "a", mechanism: { kind: "mosaic", pattern: ["11111", "12321", "12221", ".131.", "..1.."], swaps: [[4, 9], [6, 23], [10, 7], [3, 20], [14, 18]] },
    lock: "wheels", match: "drawers", order: "swap", choice: "switchboard",
  },
  "castle-2": {
    device: "d", mechanism: { kind: "circuit", width: 4, height: 4, path: [4, 5, 9, 10, 6, 7, 11, 15], spare: [0, 1, 2, 13, 14] },
    lock: "keypad", match: "wires", order: "rack", choice: "tuner",
  },
};

export function swapTiles<T>(tiles: readonly T[], a: number, b: number): T[] {
  const next = [...tiles];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}

export function neighboringCells(cell: number, width: number, height: number) {
  return [
    cell >= width ? cell - width : -1,
    cell % width < width - 1 ? cell + 1 : -1,
    cell < width * (height - 1) ? cell + width : -1,
    cell % width > 0 ? cell - 1 : -1,
  ];
}

export function flipLights(lights: readonly boolean[], cell: number) {
  const affected = [cell, ...neighboringCells(cell, 3, 3)];
  return lights.map((lit, index) => affected.includes(index) ? !lit : lit);
}

export function turnPipe(mask: number) {
  return ((mask << 1) | (mask >> 3)) & 15;
}

export function solvedCircuit({ height, width, path, spare }: Extract<Mechanism, { kind: "circuit" }>) {
  const tiles = Array<number>(width * height).fill(0);
  path.forEach((cell, index) => {
    const neighbors = neighboringCells(cell, width, height);
    for (const connected of [path[index - 1], path[index + 1]]) {
      const side = neighbors.indexOf(connected);
      if (side >= 0) tiles[cell] |= 1 << side;
    }
  });
  spare.forEach((cell, i) => { tiles[cell] = i % 2 ? 10 : 9; });
  return tiles;
}

export function buildCircuit(spec: Extract<Mechanism, { kind: "circuit" }>) {
  const { path } = spec;
  return solvedCircuit(spec).map((mask, i) => {
    const spins = i === path[0] || i === path[path.length - 1] ? 0 : (i % 3) + 1;
    for (let turn = 0; turn < spins; turn += 1) mask = turnPipe(mask);
    return mask;
  });
}

export function circuitConnection(tiles: readonly number[], source: number, width: number, height: number) {
  const linked = new Set([source]);
  for (const cell of linked) {
    neighboringCells(cell, width, height).forEach((neighbor, side) => {
      if (neighbor < 0 || !(tiles[cell] & (1 << side))) return;
      if (tiles[neighbor] & (1 << ((side + 2) % 4))) linked.add(neighbor);
    });
  }
  return linked;
}
