import { test } from "node:test";
import assert from "node:assert/strict";
import { canSteer, travelGate, type GateStep } from "./runner-guide";

test("the ordinary runner keeps the original distance and collision even on a long frame", () => {
  assert.deepEqual(travelGate("auto", .1, .35), { step: "auto", distance: .35 });
  assert.equal(canSteer("auto"), true);
});

test("guided approach stops short of the gate and stays still until confirmation", () => {
  let remaining = 59.4;
  let step: GateStep = "approach";
  for (let i = 0; i < 300; i++) {
    const move = travelGate(step, remaining, .35);
    remaining -= move.distance;
    step = move.step;
  }
  assert.equal(step, "choose");
  assert.equal(remaining, 7);
  assert.equal(canSteer(step), true);
  assert.equal(travelGate("approach", 8, 80).distance, 1);
});

test("confirmed lane locks until after the explanation; no second crossing while reading", () => {
  assert.equal(canSteer("cross"), false);
  assert.equal(travelGate("cross", 7, .35).distance, .35);
  assert.equal(canSteer("review"), false);
  assert.equal(travelGate("review", 34, 900).distance, 0);
  assert.equal(canSteer("approach"), true);
});
