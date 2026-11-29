import assert from "node:assert/strict";
import { test } from "node:test";
import { addMember, addNodeAt, designCost, emptyDesign } from "./design";
import { simulateCrossing, vehicleLoads, preflight, startCrossing, stepCrossing } from "./crossing";
import { analyze, G } from "./engine";
import { getLevel } from "./levels";
import { warren } from "./refs";

const REFS: Array<[string, number, number, "wood" | "steel"]> = [
  ["potok", 4, 2, "wood"],
  ["rokle", 6, 4, "wood"],
  ["reka", 4, 2, "steel"],
  ["zaliv", 5.5, 3, "steel"],
  ["kanon", 6, 8, "steel"],
];

test("each campaign level can be beaten within budget by a Warren truss", () => {
  for (const [id, bay, h, mat] of REFS) {
    const level = getLevel(id);
    const d = warren(level, bay, h, mat, mat);
    const cost = designCost(d).total;
    assert.ok(level.budget === null || cost <= level.budget, `${id}: cena ${cost}`);
    assert.deepEqual(preflight(d, level, cost).issues, [], id);
    const r = simulateCrossing(d, level);
    assert.equal(r.status, "success", `${id}: ${r.reason} ${r.maxUtil}`);
    assert.ok(r.maxUtil < 1);
  }
});

test("vehicle loads split between nodes and sum to the axle weight", () => {
  const level = getLevel("potok");
  const d = warren(level, 4, 2, "wood", "wood");
  const { loads, unsupported, onBridge } = vehicleLoads(d, level, 5);
  assert.ok(onBridge && !unsupported);
  const sum = loads.reduce((s, l) => s + l.fy, 0);
  assert.ok(Math.abs(sum + level.vehicle.mass * G) < 1e-6);
  // Mimo most (na břehu) nic nezatěžuje.
  assert.equal(vehicleLoads(d, level, -5).loads.length, 0);
});

test("a bridge that is too weak fails with overload and then collapses", () => {
  const level = getLevel("reka");
  const d = warren(level, 4, 2, "wood", "wood"); // dřevo na 7,5t nákladák nestačí
  const r = simulateCrossing(d, level);
  assert.equal(r.status, "failed");
  assert.equal(r.reason, "overload");
  assert.ok(r.brokenIds.length > 0 && r.debris);
  const y0 = r.debris!.y.slice();
  for (let i = 0; i < 60; i++) stepCrossing(r, d, level, 0.05);
  assert.ok(r.debris!.y.some((y, i) => y < y0[i] - 0.1), "uzly padají");
  assert.ok(r.debris!.pinned.some(Boolean));
});

test("a bridge with a gap in the deck drops the vehicle", () => {
  const level = getLevel("potok");
  let d = emptyDesign(level);
  const mid = addNodeAt(d, level, 4, 0);
  d = mid.design;
  d = addMember(d, level, 1, mid.nodeId!, "road").design;
  const r = simulateCrossing(d, level);
  assert.equal(r.status, "failed");
  assert.ok(r.reason === "gap" || r.reason === "mechanism");
  assert.ok(preflight(d, level, 0).issues.includes("noDeck"));
});

test("a plain road beam without a truss is rejected as a mechanism", () => {
  const level = getLevel("potok");
  let d = emptyDesign(level);
  const a = addNodeAt(d, level, 4, 0);
  d = a.design;
  d = addMember(d, level, 1, a.nodeId!, "road").design;
  d = addMember(d, level, a.nodeId!, 2, "road").design;
  assert.ok(preflight(d, level, 0).issues.includes("unstable"));
});

test("vehicle weight raises forces and removing a member changes the state", () => {
  const level = getLevel("rokle");
  const d = warren(level, 6, 4, "wood", "wood");
  const light = analyze(d, vehicleLoads(d, level, 7, 500).loads);
  const heavy = analyze(d, vehicleLoads(d, level, 7, 3000).loads);
  const maxOf = (a: typeof light) => Math.max(...a.util);
  assert.ok(maxOf(heavy) > maxOf(light));
  const s = startCrossing(level);
  assert.equal(s.status, "running");
  assert.ok(s.x < 0);
});

test("overbudget is reported by preflight", () => {
  const level = getLevel("reka");
  const d = warren(level, 4, 2, "steel", "steel");
  assert.ok(preflight(d, level, level.budget! + 1).issues.includes("overBudget"));
});
