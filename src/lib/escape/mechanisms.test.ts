import assert from "node:assert/strict";
import test from "node:test";
import {
  buildCircuit, circuitConnection, flipLights, neighboringCells, ROOM_PUZZLES, solvedCircuit, swapTiles,
  type Mechanism,
} from "./mechanisms";
import { getEscape, ROOMS } from "./rewards";

function routeHasSolution({ map, limit }: Extract<Mechanism, { kind: "route" }>) {
  const tiles = map.join("").split("");
  const exit = tiles.indexOf("E");
  const targets = tiles.filter((tile) => /[1-9]/.test(tile)).length;
  const queue = [{ cell: tiles.indexOf("S"), seen: 0, steps: 0 }];
  const visited = new Set<string>();
  for (const { cell, seen, steps } of queue) {
    if (cell === exit && seen === targets) return true;
    if (steps === limit) continue;
    for (const next of neighboringCells(cell, map[0].length, map.length)) {
      if (next === -1 || tiles[next] === "#" || (next === exit && seen < targets)) continue;
      const marker = Number(tiles[next]);
      if (marker > seen + 1) continue;
      const passed = marker === seen + 1 ? marker : seen;
      const key = `${next}:${passed}`;
      if (visited.has(key)) continue;
      visited.add(key);
      queue.push({ cell: next, seen: passed, steps: steps + 1 });
    }
  }
  return false;
}

function balanceHasSolution({ target, pieces, weights }: Extract<Mechanism, { kind: "balance" }>) {
  let sums = [{ count: 0, total: 0 }];
  for (const weight of weights) {
    sums = [...sums, ...sums.map(({ count, total }) => ({ count: count + 1, total: total + weight }))];
  }
  return sums.some(({ count, total }) => count === pieces && total === target);
}

test("all escape room mechanisms attach to existing clues and start in solvable states", () => {
  const visited = new Set<Mechanism["kind"]>();
  const distinct = new Set<string>();
  const rooms = Object.keys(ROOMS).flatMap((id) => getEscape(id, "cs")!.rooms);

  for (const room of rooms) {
    const profile = ROOM_PUZZLES[room.id];
    assert.ok(profile, room.id);
    assert.ok(room.puzzles.some((puzzle) => puzzle.id === profile.device && puzzle.id !== "door"), room.id);
    const spec = profile.mechanism;
    visited.add(spec.kind);
    distinct.add(JSON.stringify(spec));
    switch (spec.kind) {
      case "route":
        assert.ok(routeHasSolution(spec), room.id);
        break;
      case "circuit": {
        const [start] = spec.path;
        const exit = spec.path[spec.path.length - 1];
        const connected = (tiles: number[]) => circuitConnection(tiles, start, spec.width, spec.height).has(exit);
        assert.equal(connected(buildCircuit(spec)), false, room.id);
        assert.equal(connected(solvedCircuit(spec)), true, room.id);
        break;
      }
      case "mosaic": {
        const target = spec.pattern.join("").split("");
        const scrambled = spec.swaps.reduce((board, [a, b]) => swapTiles(board, a, b), target);
        assert.notDeepEqual(scrambled, target, room.id);
        assert.deepEqual([...spec.swaps].reverse().reduce((board, [a, b]) => swapTiles(board, a, b), scrambled), target, room.id);
        break;
      }
      case "balance":
        assert.ok(balanceHasSolution(spec), room.id);
        break;
      case "switches": {
        const target = Array<boolean>(9).fill(spec.target === "lit");
        const scrambled = spec.scramble.reduce(flipLights, target);
        assert.notDeepEqual(scrambled, target, room.id);
        assert.deepEqual(spec.scramble.reduce(flipLights, scrambled), target, room.id);
        break;
      }
    }
  }
  assert.equal(distinct.size, rooms.length);
  assert.equal(visited.size, 5);
});
