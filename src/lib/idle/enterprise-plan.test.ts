import assert from "node:assert/strict";
import test from "node:test";
import {
  COMPANIES, DEFAULT_SETUP, MAX_COMPANY_UNITS, buyCompany, buyStock,
  createCharacter, emptyState, isLocked, rates, type EconomyState,
} from "./economy";
import { branchLimit, planBranches } from "./enterprise-plan";

const now = 1_800_000_000_000;
function player(era: "1990" | "2025" = "2025"): EconomyState {
  const result = createCharacter(emptyState(now), { name: "Test", country: "cz", family: "business", city: "town", era }, now);
  assert.ok(result.ok);
  return result.state;
}

test("all industries match game purchases and annual rates without editing the saved state", () => {
  const state = { ...player(), phase: 2, edu: 4, companies: { shoes: 2, bakery: 1 }, setup: { bakery: { ...DEFAULT_SETUP, stock: 2 } } };
  const saved = structuredClone(state);
  for (const { id } of COMPANIES) {
    const plan = planBranches(state, now, .24, id, 3, true);
    assert.ok(plan);
    let next: EconomyState = state;
    for (let i = 0; i < 3; i++) {
      const result = buyCompany(next, id, now);
      assert.ok(result.ok);
      next = result.state;
    }
    const stocked = buyStock(next, id, 3, now);
    assert.ok(stocked.ok);
    assert.equal(plan.branches, state.cash - next.cash);
    assert.equal(plan.supplies, next.cash - stocked.state.cash);
    assert.equal(plan.upfront, state.cash - stocked.state.cash);
    const diff = rates(stocked.state, now, .24).net - rates(state, now, .24).net;
    assert.ok(Math.abs(plan.profit - diff) < .000001);
    assert.equal(plan.years, plan.profit > 0 ? plan.upfront / plan.profit : null);
  }
  assert.deepEqual(state, saved);
});

test("stock and losses: do not promise a payback on a nonpositive rate", () => {
  const state = player();
  state.setup.bakery = { ...DEFAULT_SETUP, price: .5, output: .5, risk: 0 };
  const empty = planBranches(state, now, 0, "bakery", 1, false);
  assert.ok(empty?.empty);
  assert.equal(empty.supplies, 0);
  assert.ok(empty.profit <= 0);
  assert.equal(empty.years, null);
  const full = planBranches(state, now, 0, "bakery", 1, true);
  assert.ok(full && !full.empty && full.profit > empty.profit);
});

test("respect locked industries, branch caps and invalid quantities", () => {
  const state = player("1990");
  assert.ok(isLocked(state, "company", "software"));
  assert.equal(planBranches(state, now, 0, "software", 1, false), null);
  for (const count of [NaN, Infinity, -1, 0, 1.5, 4]) assert.equal(planBranches(state, now, 0, "bakery", count, true), null);
  state.companies.bakery = MAX_COMPANY_UNITS - 1;
  assert.equal(branchLimit(state, "bakery"), 1);
  assert.equal(planBranches(state, now, 0, "bakery", 2, true), null);
  assert.ok(planBranches(state, now, 0, "bakery", 1, true));
});
