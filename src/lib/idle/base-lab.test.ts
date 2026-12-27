import test from "node:test";
import assert from "node:assert/strict";
import { BASE_SIZE, MODULES, NO_BONUS, buildMany, computeBase, startState } from "./base";
import { previewBase } from "./base-lab";

test("the shipyard pressure and panel solution use the real connected station and bonuses", () => {
  const state = startState(7);
  const bonus = { learning: .2, pet: .1, city: .05, event: .1 };
  const yard = previewBase(state, bonus, "shipyard");
  assert.equal(yard.after.powerFactor, 4 / 6);
  assert.equal(yard.after.crewNeeded, 4);
  const pair = previewBase(state, bonus, "shipyard", "solar");
  assert.equal(pair.after.energyProduced, 10);
  assert.equal(pair.after.efficiency, 1);
  assert.equal(pair.after.shipyards, 1);
  assert.deepEqual(pair.items[1], yard.items[1]);
  assert.deepEqual(pair.before, computeBase(state, bonus));
  assert.deepEqual(state, startState(7));
});

test("crew in use is limited by beds, then life support; efficiencies multiply", () => {
  const s = startState(42);
  s.items.push(["mining", 4, 7, 0], ["mining", 9, 7, 0]);
  const trial = previewBase(s, NO_BONUS, "quarters", "water");
  assert.equal(trial.before.crewFactor, 6 / 10);
  assert.equal(trial.before.lifeFactor, 1);
  assert.equal(previewBase(s, NO_BONUS, "quarters").after.lifeFactor, 6 / 10);
  assert.equal(trial.after.crewNeeded, 11);
  assert.equal(trial.after.lifeFactor, 1);
  assert.equal(trial.after.efficiency, 4 / 16);
});

test("even locked pairs match a real build on a funded copy without spending or unlocking", () => {
  const state = startState(500);
  state.credits = 0;
  const original = structuredClone(state);
  for (const candidate of MODULES.filter((d) => d.id !== "core")) {
    const trial = previewBase(state, NO_BONUS, candidate.id, "fusion");
    assert.equal(trial.items.length, 3);
    const requests = trial.items.slice(1).map(([id, x, y, rot]) => ({ id, x, y, rot }));
    const funded = buildMany({ ...state, credits: 50000 }, requests, { level: 20, points: 10000 });
    assert.ok(funded.ok);
    assert.deepEqual(trial.after, computeBase(funded.state));
  }
  assert.deepEqual(state, original);
});

test("rotation, reconnection, no space and invalid requests never produce phantom output", () => {
  const state = startState(10);
  // One two-cell vertical gap directly above command. Everything else is full.
  for (let y = 0; y < BASE_SIZE; y++) for (let x = 0; x < BASE_SIZE; x++) {
    if (x === 7 && (y === 5 || y === 6)) continue;
    if (x >= 7 && x <= 8 && y >= 7 && y <= 8) continue;
    state.items.push(["corridor", x, y, 0]);
  }
  const p = previewBase(state, NO_BONUS, "solar", "hangar");
  assert.deepEqual(p.items.at(-1), ["solar", 7, 5, 1]);
  assert.equal(p.blocked, "hangar");
  assert.equal(p.after.slots, 0);
  assert.equal(p.after.energyProduced, 10);
  for (const id of ["core", "lab", "missing"]) {
    const preview = previewBase(state, NO_BONUS, id);
    assert.deepEqual(preview.before, preview.after);
  }
  const bridge = startState(100);
  bridge.items.push(["lab", 7, 4, 0]);
  const path = previewBase(bridge, NO_BONUS, "corridor");
  assert.equal(path.reconnected, 1);
  assert.equal(path.after.sciencePerHour, 3);
});
