import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_INITIAL,
  DEFAULT_PARAMS,
  balance,
  createState,
  disturb,
  runDays,
  seasonOf,
  type DisturbanceKind,
  type SimParams,
} from "./model.ts";
import { explain } from "./explain.ts";

const calm: SimParams = { ...DEFAULT_PARAMS, seasonStrength: 0, noise: 0 };

test("počty a vláha nikdy nejsou záporné ani NaN, ani při zásazích a extrémech", () => {
  const extremes: SimParams[] = [
    DEFAULT_PARAMS,
    { ...DEFAULT_PARAMS, temperature: -5, rainfall: 0, food: 0, water: 0 },
    { ...DEFAULT_PARAMS, temperature: 30, rainfall: 100, food: 100, water: 100, noise: 1 },
  ];
  const kinds: DisturbanceKind[] = ["drought", "fire", "disease", "invasive", "weeding"];
  for (const p of extremes) {
    let s = createState(p, { plants: 0, herbivores: 500, predators: 100 }, 5);
    for (let i = 0; i < 1500; i++) {
      s = runDays(s, p, 1);
      if (i % 200 === 0) s = disturb(s, kinds[(i / 200) % kinds.length]);
      for (const v of [s.plants, s.invasive, s.herbivores, s.predators, s.soilWater]) {
        assert.ok(Number.isFinite(v) && v >= 0, `neplatná hodnota ${v} ve dni ${s.day}`);
      }
      assert.ok(s.soilWater <= 100);
    }
  }
});

test("stabilní rovnováha: bez ročních dob a šumu se populace usadí a dál se nemění", () => {
  let s = createState(calm, DEFAULT_INITIAL, 1);
  s = runDays(s, calm, 2500);
  const a = { p: s.plants, h: s.herbivores, c: s.predators };
  s = runDays(s, calm, 800);
  assert.ok(a.p > 100 && a.h > 5 && a.c > 0.5, "všechny tři úrovně žijí");
  for (const [x, y] of [[a.p, s.plants], [a.h, s.herbivores], [a.c, s.predators]]) {
    assert.ok(Math.abs(x - y) / x < 0.01, `hodnota se pohnula z ${x} na ${y}`);
  }
  assert.ok(balance(s, calm).score >= 90);
});

test("rovnováha se po menším zásahu vrátí", () => {
  let s = runDays(createState(calm, DEFAULT_INITIAL, 1), calm, 2500);
  const ref = s.herbivores;
  s = disturb(s, "disease");
  s = runDays(s, calm, 2500);
  assert.ok(Math.abs(s.herbivores - ref) / ref < 0.03);
});

test("determinismus: stejné semínko dá stejný průběh, jiné semínko jiný", () => {
  const run = (seed: number) => runDays(createState(DEFAULT_PARAMS, DEFAULT_INITIAL, seed), DEFAULT_PARAMS, 700);
  const a = run(42);
  const b = run(42);
  assert.deepEqual(a, b);
  const c = run(43);
  assert.notEqual(a.herbivores, c.herbivores);
});

test("stepDay nemění vstupní stav", () => {
  const s = createState(DEFAULT_PARAMS, DEFAULT_INITIAL, 9);
  const snapshot = JSON.stringify(s);
  runDays(s, DEFAULT_PARAMS, 50);
  assert.equal(JSON.stringify(s), snapshot);
});

test("historie je omezená a vzorkovaná", () => {
  const s = runDays(createState(DEFAULT_PARAMS, DEFAULT_INITIAL, 2), DEFAULT_PARAMS, 3000);
  assert.ok(s.history.length <= 400);
  assert.equal(s.history.at(-1)?.day, 3000);
});

test("invazní druh vytlačí původní rostliny a zhorší rovnováhu", () => {
  const base = runDays(createState(DEFAULT_PARAMS, DEFAULT_INITIAL, 3), DEFAULT_PARAMS, 360);
  const hit = runDays(disturb(base, "invasive"), DEFAULT_PARAMS, 500);
  const ref = runDays(base, DEFAULT_PARAMS, 500);
  assert.ok(hit.plants < 0.5 * ref.plants);
  assert.ok(balance(hit, DEFAULT_PARAMS).score < balance(ref, DEFAULT_PARAMS).score - 20);
});

test("požár a sucho snižují zeleň, plevel lze vyplít", () => {
  const base = runDays(createState(DEFAULT_PARAMS, DEFAULT_INITIAL, 3), DEFAULT_PARAMS, 360);
  assert.ok(disturb(base, "fire").plants < 0.25 * base.plants);
  assert.ok(disturb(base, "drought").soilWater < base.soilWater);
  const inv = disturb(base, "invasive");
  assert.ok(disturb(inv, "weeding").invasive < 0.2 * inv.invasive);
});

test("roční doby jsou čtyři a střídají se", () => {
  assert.deepEqual([20, 110, 200, 290].map(seasonOf), [0, 1, 2, 3]);
});

test("vysvětlení vychází ze stavu: po zhroucení býložravců ubývají šelmy a text to říká", () => {
  const p = DEFAULT_PARAMS;
  let s = runDays(createState(p, DEFAULT_INITIAL, 3), p, 360);
  s = disturb(s, "fire");
  s = disturb(s, "disease");
  let sawPredCrash = false;
  let sawFood = false;
  for (let i = 0; i < 40; i++) {
    s = runDays(s, p, 7);
    const ids = explain(s, p).map((x) => x.id);
    if (ids.includes("pred-crash")) sawPredCrash = true;
    if (ids.includes("herb-crash") || ids.includes("fire")) sawFood = true;
  }
  assert.ok(sawFood);
  assert.ok(sawPredCrash || s.predators < 1);
});

test("vysvětlení po invazi zmiňuje plevel a po vyhynutí uvádí příčinu", () => {
  const p = DEFAULT_PARAMS;
  let s = runDays(createState(p, DEFAULT_INITIAL, 3), p, 360);
  s = runDays(disturb(s, "invasive"), p, 400);
  const ex = explain(s, p);
  assert.ok(ex.some((x) => x.id === "invasive"));
  s = runDays(s, p, 600);
  const late = explain(s, p);
  assert.ok(late.some((x) => x.id === "extinct-pred" || x.id === "extinct-herb"));
  assert.ok(late.every((x) => x.text.length > 10));
});

test("balance na rozbité louce je nízká", () => {
  const p = DEFAULT_PARAMS;
  const s = createState(p, { plants: 20, herbivores: 0, predators: 0 }, 1);
  assert.ok(balance(s, p).score < 25);
});
