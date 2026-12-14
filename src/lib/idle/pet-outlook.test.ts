import { test } from "node:test";
import assert from "node:assert/strict";
import { locales } from "../../i18n/config.ts";
import { outlookText } from "../../i18n/pet-outlook.ts";
import { adopt, emptyState, moodOf, settle, SPECIES } from "./pets.ts";
import { petOutlook } from "./pet-outlook.ts";

const now = 1_800_000_000_000;
const game = () => {
  const result = adopt(emptyState(now), "cat", 0);
  assert.ok(result.ok);
  const state = result.state;
  const pet = state.pets.cat!;
  pet.hunger = 65;
  pet.happy = 77;
  return { state, pet };
};

test("Projected needs match settlement for each bowl and bed level without spending or advancing the save", () => {
  for (let bowl = 0; bowl <= 5; bowl++) for (let bed = 0; bed <= 5; bed++) {
    const { state, pet } = game();
    state.upgrades.bowl = bowl;
    state.upgrades.bed = bed;
    const before = structuredClone(state);
    for (const hours of [0, 1, 3, 6, 9, 21, 100]) {
      const expected = settle(state, now + 3_600_000 * hours, 0).pets.cat!;
      const preview = petOutlook(state, pet, hours);
      assert.ok(Math.abs(preview.hunger - expected.hunger) < 1e-8);
      assert.ok(Math.abs(preview.happy - expected.happy) < 1e-8);
      assert.equal(preview.mood, moodOf(expected));
      assert.equal(preview.cap, 6 + 3 * bed);
      assert.equal(preview.hours, Math.min(hours, preview.cap));
    }
    assert.deepEqual(state, before);
  }
});

test("Uses current displayed stats, not stale stored values; fullness is independent of mood", () => {
  const { state, pet } = game();
  const live = { ...pet, hunger: 33, happy: 36 };
  const predicted = petOutlook(state, live, 1);
  assert.equal(predicted.hunger, 25);
  assert.equal(predicted.happy, 30);
  assert.equal(predicted.mood, "ok");
  assert.equal(petOutlook(state, { ...live, hunger: 32 }, 1).mood, "hungry");
  assert.equal(petOutlook(state, { ...live, happy: 35 }, 1).mood, "sad");
  state.upgrades.bowl = 5;
  assert.ok(petOutlook(state, live, 1).hunger > predicted.hunger);
  assert.equal(petOutlook(state, live, 1).happy, predicted.happy);
});

test("A preview cannot move back in time, push values below zero, or change which species is active", () => {
  const { state, pet } = game();
  for (const offset of [-1, NaN, Infinity]) assert.equal(petOutlook(state, pet, offset).hours, 0);
  for (const species of SPECIES) {
    const result = adopt(state, species.id, 1000);
    assert.ok(result.ok);
    const forecast = petOutlook(result.state, { ...pet, hunger: 1, happy: 1 }, 3);
    assert.equal(forecast.hunger, 0);
    assert.equal(forecast.happy, 0);
    assert.equal(result.state.active, species.id);
  }
});

test("All eight language versions include both quantities in the rate explanation", () => {
  for (const locale of locales) {
    for (const text of Object.values(outlookText)) assert.ok(text[locale].trim());
    assert.match(outlookText.rate[locale], /\{food\}/);
    assert.match(outlookText.rate[locale], /\{mood\}/);
  }
});
