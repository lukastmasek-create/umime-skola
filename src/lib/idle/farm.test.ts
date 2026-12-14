import assert from "node:assert/strict";
import { test } from "node:test";
import {
  collectAll,
  cropDef,
  emptyState,
  growMs,
  harvestAll,
  plant,
  plantAll,
  seedPrice,
  sell,
  siloCapacity,
  upgradeSilo,
  type ActionResult,
} from "./farm.ts";

function after(result: ActionResult) {
  assert.ok(result.ok);
  return result.state;
}

test("Po utracení posledních mincí lze vypěstovat jedno záchranné semínko a znovu prodávat", () => {
  const cycle = growMs("wheat", 0);
  let state = emptyState(0);
  for (let i = 0; i < 3; i++) {
    state = after(plantAll(state, "wheat", i * cycle));
    state = after(harvestAll(state, (i + 1) * cycle, 0));
    state = after(sell(state, "all"));
  }
  state = after(upgradeSilo(state));
  assert.equal(state.coins, 0);
  assert.equal(seedPrice(state, "wheat"), 0);
  const planted = after(plantAll(state, "wheat", 3 * cycle));
  assert.equal(planted.coins, 0);
  assert.equal(planted.plots.filter(Boolean).length, 1);
  assert.deepEqual(plant(planted, 1, "wheat", 3 * cycle), { ok: false, error: "not-enough-coins" });
  const harvested = after(harvestAll(planted, 4 * cycle, 0));
  assert.equal(seedPrice(harvested, "wheat"), cropDef("wheat").seed);
  const sold = after(sell(harvested, "all"));
  assert.equal(sold.coins, cropDef("wheat").price);
  assert.equal(after(plant(sold, 0, "wheat", 4 * cycle)).coins, sold.coins - cropDef("wheat").seed);
});

test("Pomoc platí jen pro pšenici bez jiného zdroje příjmu a zachová zbylé mince", () => {
  const price = cropDef("wheat").seed;
  const state = { ...emptyState(0), coins: price - 1 };
  const planted = after(plant(state, 3, "wheat", 0));
  assert.equal(planted.coins, state.coins);
  assert.equal(planted.plots[3]?.crop, "wheat");
  assert.deepEqual(plantAll(planted, "wheat", 0), { ok: false, error: "not-enough-coins" });
  assert.deepEqual(plant(state, 0, "carrot", 0), { ok: false, error: "not-enough-coins" });
  assert.equal(seedPrice({ ...state, coins: price }, "wheat"), price);
  assert.equal(seedPrice({ ...state, animals: { chicken: { count: 1, lastCollect: 0 } } }, "wheat"), price);
});

test("Plnou sýpku nezastíní pozdější nedozrálá plodina ani čekající zvíře", () => {
  const now = 600_000;
  const farm = emptyState(0);
  farm.plots[0] = { crop: "wheat", plantedAt: 0 };
  farm.plots[1] = { crop: "wheat", plantedAt: now };
  farm.animals.chicken = { count: 1, lastCollect: 0 };
  farm.animals.duck = { count: 1, lastCollect: now };
  farm.stock.wheat = siloCapacity(farm);
  assert.deepEqual(harvestAll(farm, now, 0), { ok: false, error: "silo-full" });
  assert.deepEqual(collectAll(farm, now, 0), { ok: false, error: "silo-full" });

  farm.stock.wheat--;
  farm.plots[1].plantedAt = 0;
  const partial = after(harvestAll(farm, now, 0));
  assert.equal(partial.plots[0], null);
  assert.deepEqual(partial.plots[1], farm.plots[1]);
  assert.equal(partial.stock.wheat, siloCapacity(farm));
});
