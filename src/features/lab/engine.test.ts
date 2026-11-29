import assert from "node:assert/strict";
import { test } from "node:test";
import { fixedSteps, rk4, makeRng } from "./integrator.ts";
import { Runner } from "./runner.ts";
import { CATALOG, LOADERS } from "./registry.ts";
import { fmt } from "./format.ts";
import { defaults } from "./types.ts";

test("fixedSteps spočítá celé kroky a zbytek přenese dál", () => {
  const a = fixedSteps(0, 0.0105, 0.005, 100);
  assert.equal(a.steps, 2);
  assert.ok(Math.abs(a.acc - 0.0005) < 1e-12);
  const b = fixedSteps(a.acc, 0.0045, 0.005, 100);
  assert.equal(b.steps, 1);
});

test("fixedSteps omezí počet kroků a zahodí přebytek (žádná spirála smrti)", () => {
  const r = fixedSteps(0, 10, 0.001, 50);
  assert.equal(r.steps, 50);
  assert.equal(r.acc, 0);
});

test("rk4 řeší y' = -y s chybou řádu dt^4", () => {
  let y = [1];
  for (let i = 0; i < 100; i++) y = rk4(y, i * 0.01, 0.01, (_t, q) => [-q[0]]);
  assert.ok(Math.abs(y[0] - Math.exp(-1)) < 1e-9);
});

test("makeRng je deterministický a v intervalu [0,1)", () => {
  const a = makeRng(5), b = makeRng(5);
  for (let i = 0; i < 20; i++) {
    const x = a();
    assert.equal(x, b());
    assert.ok(x >= 0 && x < 1);
  }
});

test("fmt používá desetinnou čárku a typografické minus", () => {
  assert.equal(fmt(3.14159, 2), "3,14");
  assert.equal(fmt(-2.5, 1), "−2,5");
  assert.equal(fmt(Infinity), "∞");
});

test("katalog a načítače si odpovídají a každý pokus je úplný", async () => {
  assert.equal(CATALOG.length, Object.keys(LOADERS).length);
  for (const item of CATALOG) {
    const load = LOADERS[item.id];
    assert.ok(load, `chybí načítač ${item.id}`);
    const exp = (await load()).default;
    assert.equal(exp.id, item.id);
    assert.ok(exp.params.length > 0 && exp.graphs.length > 0 && exp.formulas.length > 0 && exp.explain.length > 0);
    assert.ok(exp.objectives.length >= 3, `${item.id}: málo úkolů`);
    const ids = new Set(exp.objectives.map((o) => o.id));
    assert.equal(ids.size, exp.objectives.length);
    for (const d of exp.params) {
      assert.ok(d.def >= d.min && d.def <= d.max, `${item.id}.${d.id}: výchozí hodnota mimo rozsah`);
      if (d.choices) assert.ok(d.choices.some((c) => c.value === d.def), `${item.id}.${d.id}: výchozí není mezi volbami`);
    }
  }
});

test("každý pokus běží s výchozími hodnotami bez NaN ve stavu a v historii", async () => {
  for (const item of CATALOG) {
    const exp = (await LOADERS[item.id]()).default;
    const r = new Runner(exp);
    r.advance(0.05);
    for (let i = 0; i < 200; i++) r.advance(0.05);
    for (const [k, v] of Object.entries(r.state)) {
      if (typeof v === "number") assert.ok(Number.isFinite(v) || k === "fobs", `${item.id}: stav ${k} = ${v}`);
    }
    assert.ok(r.hist.length > 1, `${item.id}: prázdná historie`);
    assert.ok(r.measures().length > 0);
    // dolní i horní mez každého parametru nesmí simulaci rozbít
    for (const d of exp.params) {
      for (const val of [d.min, d.max]) {
        const q = new Runner(exp, { [d.id]: val });
        for (let i = 0; i < 40; i++) q.advance(0.05);
        for (const [k, v] of Object.entries(q.state)) {
          if (typeof v === "number" && k !== "fobs") assert.ok(Number.isFinite(v), `${item.id}: ${d.id}=${val}, stav ${k} = ${v}`);
        }
        for (const o of exp.objectives) o.check({ s: q.state, p: q.params, hist: q.hist, touched: q.touched });
      }
    }
  }
});

test("Runner: změna neživého parametru restartuje, živého ne", async () => {
  const exp = (await LOADERS.projectile()).default;
  const r = new Runner(exp);
  r.run(100);
  const t = r.state.t;
  assert.ok(t > 0);
  r.setParam("g", 5);
  assert.equal(r.state.t, t);
  r.setParam("angle", 60);
  assert.equal(r.state.t, 0);
  assert.ok(r.touched.has("g") && r.touched.has("angle"));
  r.setParam("v0", 9999);
  assert.equal(r.params.v0, 50);
});

test("Runner: pokus se po dopadu zastaví a rychlost × zrychluje čas", async () => {
  const exp = (await LOADERS.projectile()).default;
  const a = new Runner(exp), b = new Runner(exp);
  b.speed = 4;
  a.advance(0.1);
  b.advance(0.1);
  assert.ok(b.state.t > a.state.t * 3.5);
  const c = new Runner(exp);
  c.playing = true;
  for (let i = 0; i < 400; i++) c.advance(0.1);
  assert.equal(c.isFinished, true);
  assert.equal(c.playing, false);
  const t = c.state.t;
  c.advance(0.1);
  assert.equal(c.state.t, t);
});

test("úkoly se vyhodnocují ze stavu a zůstanou splněné", async () => {
  const exp = (await LOADERS.projectile()).default;
  const r = new Runner(exp, { angle: 45, v0: 20, c: 0, h0: 0 });
  assert.ok(!r.done.has("maxrange"));
  for (let i = 0; i < 400; i++) r.advance(0.1);
  assert.ok(r.done.has("maxrange"), "dolet při 45° má splnit úkol");
  r.setParam("angle", 10, );
  assert.ok(r.done.has("maxrange"));
  r.resetObjectives();
  assert.ok(!r.done.has("maxrange"));
  assert.deepEqual(Object.keys(defaults(exp.params)).length, exp.params.length);
});
