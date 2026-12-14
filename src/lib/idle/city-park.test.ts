import test from "node:test";
import assert from "node:assert/strict";
import { CITY_SIZE, computeCity, startState, type CityState, type Placed } from "./city.ts";
import { parkCenter, previewPark, startParkTrial } from "./city-park.ts";

const center = { x: 13, y: 11 };
function fixture(...entries: Placed[]): CityState {
  const state = startState(100);
  state.items.push(...entries);
  return state;
}
const trial = (state: CityState) => previewPark(state, computeCity(state, .11, .13), center, .11, .13);

test("Park nanečisto: stejné osídlení jako po stavbě, bez útraty a zápisu", () => {
  const state = fixture(["house", 12, 15, 0], ["cottage", 11, 13, 0], ["cottage", 16, 13, 0]);
  state.coins = 0;
  const snapshot = structuredClone(state);
  const plan = trial(state);
  assert.equal(plan.valid, true);
  assert.equal(plan.gains.length, 3);
  assert.ok(plan.gains.every((g) => g.connected));
  const result = computeCity({ ...state, items: [...state.items, ["park", 12, 10, 0]] }, .11, .13);
  assert.equal(plan.population, result.population);
  assert.deepEqual(state, snapshot);
});

test("Záleží na vzdálenosti středů: přesně šest polí už nemá vliv", () => {
  const plan = trial(fixture(["cottage", 18, 11, 0], ["cottage", 19, 11, 0]));
  assert.deepEqual(plan.gains, [{ x: 18.5, y: 11.5, connected: false }]);
  assert.equal(plan.population, 0);
});

test("Vedlejší silnice bez výjezdu ani rohový dotyk nestačí, přejezd navazuje", () => {
  const state = fixture(["road", 10, 11, 0], ["cottage", 10, 12, 0], ["cottage", 16, 13, 0]);
  state.items = state.items.filter(([id, x, y]) => !(id === "road" && x === 16 && y === 14));
  const plan = trial(state);
  assert.equal(plan.roads.has(11 * CITY_SIZE + 10), false);
  assert.deepEqual(plan.gains.map((g) => g.connected), [false, false]);
  state.items.push(["crossing", 16, 14, 0]);
  assert.deepEqual(trial(state).gains.map((g) => g.connected), [false, true]);
});

test("Obsazené nebo otočené půdorysy neukazují smyšlený efekt", () => {
  const plan = trial(fixture(["townhouse", 12, 9, 1]));
  assert.equal(plan.valid, false);
  assert.deepEqual(plan.gains, []);
  assert.deepEqual(parkCenter(-1, CITY_SIZE), { x: 1, y: CITY_SIZE - 2 });
  const state = fixture();
  const stats = computeCity(state, 0);
  const demo = previewPark(state, stats, startParkTrial(state, stats), 0, 0);
  assert.equal(demo.valid, true);
  assert.equal(demo.gains.length, 0);
});
