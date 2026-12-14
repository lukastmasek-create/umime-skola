import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildShip, collectMissions, computeBase, launchMission, startState,
  type BaseState, type Placed, type Ship,
} from "./base.ts";
import { planBaseBerths } from "./base-berths.ts";

const T0 = 1_800_000_000_000;
const MIN = 60_000;

function probe(id: string): Ship {
  return { id, type: "probe", readyAt: 0, mission: null };
}

function plan(state: BaseState, now = T0) {
  const { connected, slots } = computeBase(state);
  const idle = new Set(connected.flatMap((ok, i) => (ok ? [] : [i])));
  const berths = planBaseBerths(state.items, state.ships, idle, now);
  assert.equal(berths.length, slots);
  return berths;
}

test("stání: každé ID nejvýš jednou, v pořadí podle polohy, ne podle uložení", () => {
  const state = startState(T0);
  state.items.push(["dock", 9, 7, 0], ["hangar", 4, 7, 0], ["hangar", 7, 4, 1], ["dock", 12, 12, 1], ["shipyard", 7, 9, 0]);
  state.ships = ["c", "a", "f", "b", "e", "d", "f", "g"].map(probe);
  assert.ok(computeBase(state).powerFactor < 1);
  const before = structuredClone(state);
  const berths = plan(state);
  assert.deepEqual(state, before);
  assert.deepEqual(berths.map((b) => b.moduleIndex), [3, 3, 2, 2, 1, 1, 1, 1]);
  assert.deepEqual(berths.map((b) => b.shipId), ["a", "b", "c", "d", "e", "f", "g", undefined]);
  assert.equal(berths[7].status, "empty");

  const layout = (s: BaseState) => plan(s).map(({ moduleIndex, ...b }) => ({ module: s.items[moduleIndex], ...b }));
  const reordered = { ...state, items: [...state.items].reverse(), ships: [...state.ships].reverse() };
  assert.deepEqual(layout(state), layout(reordered));
});

test("stání: otočení přesouvá stejnou loď i kruh o 90° po směru hodinových ručiček", () => {
  for (const id of ["hangar", "dock"]) {
    const state = startState(T0);
    const bay: Placed = [id, 9, 7, 0];
    state.items.push(bay);
    state.ships = ["a", "b", "c", "d"].map(probe);
    const mounts = plan(state);
    const lower = [[0.3, 0.72], [0.7, 0.72]];
    assert.deepEqual(mounts.map((b) => [b.x, b.y]), id === "hangar" ? lower : [[0.3, 0.28], [0.7, 0.28], ...lower]);
    bay[3] = 1;
    assert.deepEqual(plan(state), mounts.map((b) => ({ ...b, x: 1 - b.y, y: b.x, rot: 1 })));
  }
});

test("stání: odpojený dok nenabízí kapacitu, přebytečné lodě se po připojení opět ukážou", () => {
  const state = startState(T0);
  state.items.push(["dock", 10, 7, 1]);
  state.ships = ["c", "d", "a", "b"].map(probe);
  const before = structuredClone(state.ships);
  assert.deepEqual(plan(state), []);
  state.items.push(["hangar", 4, 7, 0]);
  assert.deepEqual(plan(state).map((b) => b.shipId), ["a", "b"]);
  state.items.push(["corridor", 9, 7, 0]);
  assert.deepEqual(plan(state).map((b) => b.shipId), ["a", "b", "c", "d", undefined, undefined]);
  assert.deepEqual(state.ships, before);
});

test("stání: rezervace od stavby přes misi a přílet až po vyzvednutí, beze změny ostatních lodí", () => {
  const state = startState(T0);
  state.items.push(["shipyard", 4, 7, 0], ["hangar", 9, 7, 0]);
  state.ships = [probe("z")];
  const built = buildShip(state, "shuttle", { level: 5, points: 0 }, T0);
  assert.ok(built.ok);
  const ship = built.state.ships[1];
  function check(s: BaseState, now: number, status: string, progress?: number) {
    const [first, second] = plan(s, now);
    assert.deepEqual(first, {
      moduleIndex: 2, x: 0.3, y: 0.72, rot: 0, shipId: ship.id, shipType: "shuttle", status,
      ...(progress === undefined ? {} : { progress }),
    });
    assert.equal(second.shipId, "z");
    assert.equal(second.status, "ready");
  }
  check(built.state, T0 - MIN, "construction", 0);
  check(built.state, T0 + 10 * MIN, "construction", 0.5);
  check(built.state, ship.readyAt, "ready");
  const launched = launchMission(built.state, ship.id, "moon", ship.readyAt);
  assert.ok(launched.ok);
  const { startedAt, endsAt } = launched.state.ships[1].mission!;
  check(launched.state, startedAt, "away", 0);
  check(launched.state, (startedAt + endsAt) / 2, "away", 0.5);
  check(launched.state, endsAt, "arrived", 1);
  const collected = collectMissions(launched.state, endsAt);
  assert.ok(collected.ok);
  check(collected.state, endsAt, "ready");
});

test("stání: i při nulové délce mise je průběh konečný", () => {
  const state = startState(T0);
  state.items.push(["hangar", 4, 7, 0]);
  state.ships = [{ ...probe("a"), mission: { dest: "moon", startedAt: T0 + MIN, endsAt: T0 + MIN, credits: 0, science: 0 } }];
  assert.equal(plan(state)[0].progress, 0);
  assert.equal(plan(state, T0 + MIN)[0].progress, 1);
});
