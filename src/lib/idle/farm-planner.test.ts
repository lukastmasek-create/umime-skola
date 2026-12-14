import assert from "node:assert/strict";
import { test } from "node:test";
import { CROPS, emptyState, growMs, harvest, plant, sell, type ActionResult } from "./farm.ts";
import { planHarvests } from "./farm-planner.ts";

function after(result: ActionResult) {
  assert.ok(result.ok);
  return result.state;
}

test("Na jeden záhon: mrkev vyhraje jednu sklizeň, pšenice stejných pět minut", () => {
  const state = emptyState(0);
  assert.equal(planHarvests(state, "carrot", 0).profit, 9);
  assert.equal(planHarvests(state, "wheat", 0).profit, 5);
  const wheat = planHarvests(state, "wheat", 0, "carrot");
  assert.deepEqual(wheat, { count: 2, cost: 10, sales: 20, profit: 10, duration: 120_000, firstSeed: 5 });
  assert.equal(planHarvests(state, "carrot", 0, "wheat").count, 0);
});

test("Záchranné semínko platí jen jednou a výhled nemění stav farmy", () => {
  const state = { ...emptyState(0), coins: 0 };
  const before = structuredClone(state);
  const plan = planHarvests(state, "wheat", 0.5, "carrot");
  assert.equal(plan.duration, 80_000);
  assert.equal(plan.cost, 5);
  assert.equal(plan.profit, 15);
  assert.deepEqual(state, before);
});

test("Pro všechna semena sedí výpočet s výsadbou, sklizní a prodejem i s bonusem", () => {
  const state = { ...emptyState(0), xp: 15_000, coins: 1_000 };
  for (const { id } of CROPS) {
    const plan = planHarvests(state, id, 0.13, "rose");
    const horizon = growMs("rose", 0.13);
    assert.ok(plan.count * plan.duration <= horizon + 1e-6);
    assert.ok((plan.count + 1) * plan.duration > horizon);
    let farm = state;
    for (let i = 0; i < plan.count; i++) {
      const now = i * Math.ceil(plan.duration);
      farm = after(plant(farm, 0, id, now));
      farm = after(harvest(farm, 0, now + Math.ceil(plan.duration), 0.13));
      farm = after(sell(farm, id));
    }
    assert.equal(farm.coins - state.coins, plan.profit, id);
  }
});
