import {
  MAX_COMPANY_UNITS,
  batchPrice,
  buyCompany,
  buyStock,
  companyPrice,
  rates,
  setupOf,
  type CompanyId,
  type EconomyState,
} from "./economy";

export const BRANCH_CHOICES = [1, 2, 3] as const;

export function branchLimit(state: EconomyState, id: CompanyId) {
  return Math.min(BRANCH_CHOICES.length, MAX_COMPANY_UNITS - (state.companies[id] ?? 0));
}

/**
 * Run the game's pure actions against the last synced snapshot, never the API.
 * Compare the whole portfolio: opening even one branch may change rivals,
 * shared rent or tax. Both sides use the same in-game moment and study bonus.
 */
export function planBranches(
  state: EconomyState,
  now: number,
  learning: number,
  id: CompanyId,
  count: number,
  includeStock: boolean,
) {
  if (!Number.isInteger(count) || count < 1 || count > branchLimit(state, id)) return null;

  let draft = state;
  let branches = 0;
  for (let i = 0; i < count; i++) {
    const next = buyCompany(draft, id, now);
    if (!next.ok) return null;
    branches += companyPrice(draft, id);
    draft = next.state;
  }

  const supplies = includeStock ? count * batchPrice(draft, id, now) : 0;
  if (includeStock) {
    const stocked = buyStock(draft, id, count, now);
    if (!stocked.ok) return null;
    draft = stocked.state;
  }

  const before = rates(state, now, learning);
  const after = rates(draft, now, learning);
  const revenue = after.companies * after.multiplier - before.companies * before.multiplier;
  const costs = after.companyCosts - before.companyCosts;
  const profit = revenue - costs;
  const upfront = branches + supplies;
  return {
    branches, supplies, upfront, revenue, costs, profit,
    years: profit > 0 ? upfront / profit : null,
    empty: setupOf(draft, id).stock <= 0,
  };
}
