import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CITY_SIZE,
  OFFLINE_CAP_HOURS,
  buildMany,
  computeCity,
  demolishAt,
  moveItem,
  normalizeCity,
  settleCity,
  startState,
  type CityState,
} from "./city.ts";

const T0 = 1_800_000_000_000;
const HOUR = 3_600_000;
const Y = Math.floor(CITY_SIZE / 2) - 1;

// Jediný zaměstnanec: méně než jedna mince na každou minutovou synchronizaci.
function smallCity(): CityState {
  const state = startState(T0);
  return { ...state, items: [...state.items, ["cottage", 3, Y, 0], ["stall", 4, Y, 0]] };
}

function close(actual: number | undefined, expected: number) {
  assert.ok(actual !== undefined && Math.abs(actual - expected) < 1e-8, `${actual} ≠ ${expected}`);
}

test("město: staré uložení v1 zachová mapu i zůstatky, neplatný zlomek nepřidá mince", () => {
  const legacy = smallCity();
  delete legacy.incomeRemainder;
  assert.deepEqual(normalizeCity(legacy, T0), { ...legacy, incomeRemainder: 0 });
  for (const invalid of [-1, 1, 99, NaN, Infinity, null, "0.5"]) {
    assert.equal(normalizeCity({ ...legacy, incomeRemainder: invalid }, T0).incomeRemainder, 0);
  }
  assert.equal(normalizeCity({ ...legacy, incomeRemainder: 0.75 }, T0).incomeRemainder, 0.75);
});

test("město: minutové zápisy a opětovné načtení dají za hodinu stejný výdělek jako jeden zápis", () => {
  const initial = smallCity();
  close(computeCity(initial, 0).incomePerHour, 6.56);
  for (const [learning, event] of [[0, 0], [0.35, 0.25]]) {
    let repeated = initial;
    for (let i = 1; i <= 60; i++) {
      const now = T0 + (i * HOUR) / 60;
      repeated = settleCity(normalizeCity(JSON.parse(JSON.stringify(repeated)), now), now, learning, event);
    }
    const once = settleCity(initial, T0 + HOUR, learning, event);
    assert.ok(once.totalEarned > 0);
    assert.equal(repeated.coins, once.coins);
    assert.equal(repeated.totalEarned, once.totalEarned);
    close(repeated.incomeRemainder, once.incomeRemainder ?? 0);
  }
});

test("město: při přesném dosažení celé mince zlomky nezadrží výplatu", () => {
  let state = smallCity();
  for (let i = 1; i <= 25; i++) state = settleCity(state, T0 + HOUR * i, 0);
  assert.equal(state.totalEarned, 164);
  close(state.incomeRemainder, 0);
});

test("město: strop neaktivity zůstává osm hodin a starší čas se znovu nedoplácí", () => {
  const initial = { ...smallCity(), incomeRemainder: 0.8 };
  assert.equal(OFFLINE_CAP_HOURS, 8);
  const later = T0 + 24 * HOUR;
  const settled = settleCity(initial, later, 0);
  assert.equal(settled.lastSeen, later);
  assert.equal(settled.coins - initial.coins, 53);
  assert.equal(settled.totalEarned, 53);
  close(settled.incomeRemainder, 0.28);
  assert.deepEqual(settleCity(settled, later, 0), settled);
});

test("město: opožděná žádost neposune poslední výplatu zpět ani po normalizaci", () => {
  const paid = settleCity(smallCity(), T0 + HOUR, 0);
  const older = normalizeCity(paid, T0);
  assert.deepEqual(older, paid);
  assert.deepEqual(settleCity(older, T0, 0), paid);
  assert.deepEqual(settleCity(older, T0 + HOUR, 0), paid);
  assert.deepEqual(settleCity(older, NaN, 0), paid);
});

test("město: stavba, přesun, vrácení části ceny ani nulový příjem nezahodí zbytek mince", () => {
  const initial = { ...smallCity(), incomeRemainder: 0.57 };
  const built = buildMany(initial, [{ id: "cottage", x: 7, y: Y }], { level: 1, points: 0 });
  assert.ok(built.ok);
  const moved = moveItem(built.state, { x: 7, y: Y }, { x: 9, y: Y, rot: 0 });
  assert.ok(moved.ok);
  const removed = demolishAt(moved.state, [{ x: 4, y: Y }]);
  assert.ok(removed.ok);
  for (const state of [built.state, moved.state, removed.state, settleCity(removed.state, T0 + HOUR, 0)]) {
    assert.equal(state.incomeRemainder, 0.57);
    assert.equal(state.totalEarned, 0);
  }
});
