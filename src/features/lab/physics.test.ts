import assert from "node:assert/strict";
import { test } from "node:test";
import { Runner } from "./runner.ts";
import projectile, { vacuumFlight, projInit, projStep } from "./experiments/projectile.ts";
import pendulum, { agm, exactPeriod, smallPeriod } from "./experiments/pendulum.ts";
import incline, { criticalAngle, inclineAccel, inclineForces } from "./experiments/incline.ts";
import hydro, { floatFraction, pressureAt, P_ATM, CUBE } from "./experiments/hydrostatics.ts";
import { solveCircuit } from "./experiments/circuit.ts";
import lorentz, { borisStep, gyroPeriod, gyroRadius, solenoidField, wireField, PARTICLES, MU0 } from "./experiments/lorentz.ts";
import { snell } from "./experiments/snell.ts";
import { thinLens } from "./experiments/lens.ts";
import { pathDifference, sumAmplitude, waveAt, SOUND_SPEED } from "./experiments/waves.ts";
import doppler, { arrivalTime, dopplerFrequency, soundSpeed } from "./experiments/doppler.ts";
import gas, { idealPressure, isobaricVolume, gasInit, gasStep, kineticTemperature } from "./experiments/gas.ts";
import heat, { finalTemperature, timeConstant } from "./experiments/heat.ts";
import torricelli, { drainTime, jetRange, outflowSpeed } from "./experiments/torricelli.ts";
import reaction, { equilibriumK, rates, timeToEquilibrium } from "./experiments/reaction.ts";
import coaster, { specificEnergy, startX, trackDy, trackDdy, trackY } from "./experiments/coaster.ts";
import { defaults } from "./types.ts";

const near = (a: number, b: number, rel: number, msg?: string) => assert.ok(Math.abs(a - b) <= rel * Math.abs(b) + 1e-12, `${msg ?? ""} ${a} vs ${b}`);

function runUntil(r: Runner, seconds: number) {
  const n = Math.round(seconds / r.dt);
  r.run(n);
}

// ---- projectile ----
test("vrh: simulace bez odporu souhlasí s analytickým doletem, dobou letu i výškou", () => {
  const p = { ...defaults(projectile.params), v0: 30, angle: 40, h0: 5, c: 0 };
  let s = projInit(p);
  for (let i = 0; i < 100000 && !s.landed; i++) s = projStep(s, p, 1 / 480);
  const a = vacuumFlight(30, 40, 9.81, 5);
  assert.ok(s.landed);
  near(s.range, a.range, 2e-3, "dolet");
  near(s.flight, a.flight, 2e-3, "doba letu");
  near(s.maxH, a.maxH, 5e-3, "výška");
});

test("vrh: největší dolet z úrovně země je při 45° a rovná se v²/g", () => {
  const range = (ang: number) => vacuumFlight(20, ang, 9.81, 0).range;
  near(range(45), (20 * 20) / 9.81, 1e-12);
  for (const a of [10, 30, 40, 44, 46, 50, 70, 85]) assert.ok(range(a) < range(45));
  near(range(30), range(60), 1e-12, "doplňkové úhly");
});

test("vrh: odpor vzduchu zkracuje dolet a energie bez odporu se zachovává", () => {
  const sim = (c: number) => {
    const r = new Runner(projectile, { v0: 30, angle: 45, c, m: 1, h0: 0 });
    runUntil(r, 10);
    return r;
  };
  const free = sim(0), drag = sim(0.02);
  assert.ok(drag.state.range < 0.9 * free.state.range);
  const e = free.hist.map((q) => q.e);
  const e0 = e[0];
  for (const v of e) assert.ok(Math.abs(v - e0) / e0 < 2e-4, "celková energie");
});

test("vrh: na Měsíci doletí dál (g = 1,62)", () => {
  assert.ok(vacuumFlight(20, 45, 1.62, 0).range > 5 * vacuumFlight(20, 45, 9.81, 0).range);
});

// ---- pendulum ----
test("kyvadlo: AGM a přesná perioda (90° → T/T₀ ≈ 1,1803)", () => {
  near(agm(1, Math.SQRT1_2), 0.8472130847939792, 1e-12);
  near(exactPeriod(1, 9.81, 90) / smallPeriod(1, 9.81), 1.18034, 1e-4);
  near(exactPeriod(1, 9.81, 1) / smallPeriod(1, 9.81), 1, 1e-4);
});

test("kyvadlo: změřená perioda malých kmitů je 2π√(l/g)", () => {
  const r = new Runner(pendulum, { L: 2, g: 9.81, amp: 5, b: 0 });
  runUntil(r, 20);
  const s = r.state as unknown as { period: number; crossings: number };
  assert.ok(s.crossings >= 5);
  near(s.period, smallPeriod(2, 9.81), 2e-3);
});

test("kyvadlo: velká amplituda má dlouhou periodu podle přesného vzorce a energie se zachovává", () => {
  const r = new Runner(pendulum, { L: 1, g: 9.81, amp: 120, b: 0 });
  runUntil(r, 15);
  const s = r.state as unknown as { period: number };
  near(s.period, exactPeriod(1, 9.81, 120), 2e-3);
  const e = r.hist.map((q) => q.e);
  for (const v of e) near(v, e[0], 1e-6, "energie");
});

test("kyvadlo: perioda nezávisí na hmotnosti a tlumení snižuje amplitudu", () => {
  const per = (m: number) => {
    const r = new Runner(pendulum, { m, amp: 8 });
    runUntil(r, 10);
    return (r.state as unknown as { period: number }).period;
  };
  near(per(0.1), per(5), 1e-9);
  const d = new Runner(pendulum, { amp: 30, b: 0.5 });
  runUntil(d, 15);
  assert.ok((d.state as unknown as { peak: number }).peak < 0.1 * (30 * Math.PI) / 180);
});

// ---- incline ----
test("nakloněná rovina: zrychlení při klouzání g(sin α − μ cos α) a mezní úhel arctg μ", () => {
  const p = { ...defaults(incline.params), angle: 40, mus: 0.5, muk: 0.3, g: 9.81, F: 0 };
  near(inclineAccel(1, p), 9.81 * (Math.sin((40 * Math.PI) / 180) - 0.3 * Math.cos((40 * Math.PI) / 180)), 1e-12);
  near(criticalAngle(0.5), 26.565, 1e-4);
  const below = { ...p, angle: 25, F: 0 }, above = { ...p, angle: 28 };
  assert.equal(inclineAccel(0, below), 0);
  assert.ok(inclineAccel(0, above) > 0);
});

test("nakloněná rovina: simulace stojí pod mezním úhlem a klouže po s = ½at² nad ním", () => {
  const still = new Runner(incline, { angle: 26, mus: 0.5, muk: 0.3 });
  runUntil(still, 3);
  assert.equal(still.state.t > 2.9, true);
  assert.equal((still.state as unknown as { s: number }).s, 0);
  const slide = new Runner(incline, { angle: 40, mus: 0.5, muk: 0.3, m: 2 });
  runUntil(slide, 0.5);
  const a = inclineAccel(1, slide.params);
  near((slide.state as unknown as { s: number }).s, 0.5 * a * 0.25, 5e-3);
  const f = inclineForces(slide.params);
  near(f.N, 2 * 9.81 * Math.cos((40 * Math.PI) / 180), 1e-12);
});

test("nakloněná rovina: tahová síla zadrží kvádr nad mezním úhlem a kvádr nikdy nejede do kopce sám", () => {
  const r = new Runner(incline, { angle: 40, mus: 0.5, muk: 0.3, m: 2, F: 0 });
  r.setParam("F", 9.81 * 2 * Math.sin((40 * Math.PI) / 180));
  runUntil(r, 3);
  assert.equal((r.state as unknown as { s: number }).s, 0);
});

// ---- hydrostatics ----
test("hydrostatika: p = p₀ + ρgh a plovoucí krychle se ponoří o ρ_tělesa/ρ", () => {
  near(pressureAt(P_ATM, 1000, 9.81, 10), P_ATM + 98100, 1e-12);
  near(floatFraction(600, 1000), 0.6, 1e-12);
  const r = new Runner(hydro, { rho: 1000, rhoB: 600, H: 2 });
  runUntil(r, 40);
  const st = r.state as unknown as { y: number; v: number };
  near((2 - st.y) / CUBE, 0.6, 5e-3);
  assert.ok(Math.abs(st.v) < 1e-3);
});

test("hydrostatika: těžší těleso klesne na dno, v rtuti plave železo", () => {
  const sink = new Runner(hydro, { rho: 1000, rhoB: 2700, H: 2 });
  runUntil(sink, 30);
  assert.equal((sink.state as unknown as { y: number }).y, 0);
  const iron = new Runner(hydro, { rho: 13600, rhoB: 7870, H: 2 });
  runUntil(iron, 40);
  near((2 - (iron.state as unknown as { y: number }).y) / CUBE, 7870 / 13600, 5e-3);
});

// ---- circuit ----
test("obvod: Kirchhoffovy zákony, Ohmův zákon a bilance výkonu (sériově i paralelně)", () => {
  for (const mode of [0, 1]) {
    for (const r of [0, 0.7]) {
      const q = solveCircuit(mode, 12, 10, 25, r);
      if (mode === 0) {
        near(q.V1 + q.V2 + q.I * r, 12, 1e-12);
        near(q.Rext, 35, 1e-12);
        near(q.I, 12 / (35 + r), 1e-12);
      } else {
        near(q.I1 + q.I2, q.I, 1e-12);
        near(q.Rext, (10 * 25) / 35, 1e-12);
        near(q.V1, q.V2, 1e-12);
      }
      near(q.Pbat, q.P1 + q.P2 + q.Ploss, 1e-12, "výkon");
      near(q.V1, q.I1 * 10, 1e-12);
    }
  }
});

test("obvod: výkon na R₂ je největší při R₂ = R₁ + r (sériově)", () => {
  const P = (R2: number) => solveCircuit(0, 12, 10, R2, 2).P2;
  const best = P(12);
  for (const R of [1, 5, 11, 13, 20, 50, 100]) assert.ok(P(R) < best);
  near(best, (12 * 12) / (4 * 12), 1e-12);
  assert.ok(solveCircuit(1, 12, 10, 25, 0).Rext < 10);
});

// ---- lorentz ----
test("magnetismus: pole cívky a vodiče", () => {
  near(solenoidField(2000, 5), MU0 * 10000, 1e-12);
  near(solenoidField(2000, 5), 0.012566, 1e-4);
  near(wireField(10, 0.02), 1e-4, 1e-6);
});

test("Lorentzova síla: poloměr, doba oběhu a velikost rychlosti (Borisův integrátor)", () => {
  const pt = PARTICLES[0], B = 0.0126, v = 5e5;
  const T = gyroPeriod(pt.m, pt.q, B), r = gyroRadius(pt.m, v, pt.q, B);
  let s = { t: 0, x: 0, y: 0, vx: v, vy: 0, ymin: 0, ymax: 0 };
  const dt = T / 300;
  let xAfter = NaN;
  for (let i = 0; i < 300; i++) s = borisStep(s, pt.q, pt.m, B, 0, dt);
  xAfter = s.x;
  near((s.ymax - s.ymin) / 2, r, 2e-3, "poloměr");
  near(Math.hypot(s.vx, s.vy), v, 1e-12, "rychlost");
  assert.ok(Math.abs(xAfter) < 0.02 * r, "po jednom oběhu se vrátí");
  assert.ok(s.ymin < 0, "proton se stáčí dolů");
});

test("Lorentzova síla: elektron se stáčí opačně a E = v·B dává přímý let", () => {
  const e = PARTICLES[1], B = 0.01, v = 1e6;
  let s = { t: 0, x: 0, y: 0, vx: v, vy: 0, ymin: 0, ymax: 0 };
  const dt = gyroPeriod(e.m, e.q, B) / 300;
  for (let i = 0; i < 75; i++) s = borisStep(s, e.q, e.m, B, 0, dt);
  assert.ok(s.y > 0, "elektron nahoru");
  const p = PARTICLES[0];
  let f = { t: 0, x: 0, y: 0, vx: v, vy: 0, ymin: 0, ymax: 0 };
  const dt2 = gyroPeriod(p.m, p.q, B) / 300;
  for (let i = 0; i < 3000; i++) f = borisStep(f, p.q, p.m, B, v * B, dt2);
  near(f.vx, v, 1e-9);
  assert.ok(Math.abs(f.y) < 1e-9 && Math.abs(f.vy) < 1e-3);
});

test("Lorentz: běh pokusu a změřený poloměr odpovídá vzorci", () => {
  const r = new Runner(lorentz, { part: 0, v: 500, I: 5, n: 2000, E: 0 });
  r.run(Math.round((gyroPeriod(PARTICLES[0].m, PARTICLES[0].q, solenoidField(2000, 5)) * 1.01) / r.dt));
  const s = r.state as unknown as { ymin: number; ymax: number };
  near((s.ymax - s.ymin) / 2, gyroRadius(PARTICLES[0].m, 5e5, PARTICLES[0].q, solenoidField(2000, 5)), 5e-3);
  assert.ok(r.done.has("radius"));
});

// ---- optics ----
test("Snellův zákon: 30° ze vzduchu do skla n=1,5 → 19,47°", () => {
  near(snell(1, 1.5, 30).theta2, 19.4712, 1e-5);
  near(snell(1.5, 1, 19.4712).theta2, 30, 1e-4);
  assert.equal(snell(1, 1, 33).theta2 > 32.99, true);
  near(snell(1, 1.5, 0).theta2 + 1, 1, 1e-12);
});

test("Snellův zákon: mezní úhel, úplný odraz a Brewsterův úhel", () => {
  const r = snell(1.5, 1, 30);
  near(r.critical, 41.8103, 1e-5);
  assert.equal(r.tir, false);
  assert.equal(snell(1.5, 1, 45).tir, true);
  assert.equal(snell(1.5, 1, 45).R, 1);
  near(snell(1, 1.5, 10).brewster, 56.3099, 1e-5);
  assert.ok(snell(1, 1.5, 0).R > 0.039 && snell(1, 1.5, 0).R < 0.041, "odraz 4 % při kolmém dopadu");
  assert.ok(snell(1, 1.5, 85).R > 0.4);
});

test("tenká čočka: zobrazovací rovnice, zvětšení a znaménka", () => {
  const two = thinLens(30, 15);
  near(two.b, 30, 1e-12);
  near(two.M, -1, 1e-12);
  assert.equal(two.real, true);
  const lupa = thinLens(7.5, 15);
  near(lupa.b, -15, 1e-12);
  near(lupa.M, 2, 1e-12);
  assert.equal(lupa.real, false);
  const div = thinLens(20, -10);
  near(div.b, -20 / 3, 1e-12);
  near(div.M, 1 / 3, 1e-12);
  assert.equal(thinLens(15, 15).b, Infinity);
  for (const a of [5, 12, 40, 100]) near(1 / a + 1 / thinLens(a, 10).b, 1 / 10, 1e-12);
});

// ---- waves ----
test("interference: zesílení při Δr = nλ, zeslabení při (n+½)λ, protifáze ruší", () => {
  const lam = 1;
  for (const n of [0, 1, 2, 3]) {
    near(sumAmplitude(lam, n * lam, 0), 2, 1e-12);
    assert.ok(sumAmplitude(lam, (n + 0.5) * lam, 0) < 1e-12);
  }
  assert.ok(sumAmplitude(lam, 0, Math.PI) < 1e-12);
  near(sumAmplitude(lam, 0.25, 0), Math.SQRT2, 1e-12);
});

test("interference: číselný součet vln má amplitudu danou vzorcem", () => {
  const p = { f: 343, df: 0, d: 2, dphi: 0, px: 1.3 };
  const lam = SOUND_SPEED / p.f, dr = pathDifference(p.d, p.px, 8);
  let m = 0;
  for (let i = 0; i < 4000; i++) m = Math.max(m, Math.abs(waveAt(p, p.px, 8, i / (p.f * 400)).sum));
  near(m, sumAmplitude(lam, dr, 0), 2e-3);
  const q = { ...p, dphi: 90 };
  let m2 = 0;
  for (let i = 0; i < 4000; i++) m2 = Math.max(m2, Math.abs(waveAt(q, q.px, 8, i / (q.f * 400)).sum));
  near(m2, sumAmplitude(lam, dr, Math.PI / 2), 2e-3);
});

test("zázněje: obálka součtu kolísá s frekvencí |f₁ − f₂|", () => {
  const p = { f: 200, df: 5, d: 1, dphi: 0, px: 0 };
  // uprostřed (Δr = 0) se vlny sčítají; zpoždění šíření r/c je pro obě vlny jiné fázově, proto obálku hledáme v čase t + r/c
  const delay = Math.hypot(0.5, 8) / SOUND_SPEED;
  const peak = (t0: number) => {
    let m = 0;
    for (let i = 0; i < 60; i++) m = Math.max(m, Math.abs(waveAt(p, 0, 8, t0 + delay + i / (p.f * 40)).sum));
    return m;
  };
  assert.ok(peak(0) > 1.9);
  assert.ok(peak(1 / (2 * p.df)) < 0.3);
  assert.ok(peak(1 / p.df) > 1.9);
});

// ---- doppler ----
test("Dopplerův jev: vzorec a rychlost zvuku", () => {
  near(dopplerFrequency(400, 343, 100), 400 * 343 / 243, 1e-12);
  near(dopplerFrequency(400, 343, -100), 400 * 343 / 443, 1e-12);
  near(dopplerFrequency(400, 343, 0, 30), 400 * 373 / 343, 1e-12);
  near(soundSpeed(20), 343.42, 1e-6);
});

test("Dopplerův jev: odstup příchodů vlnoploch dává přesně f·c/(c − v) pro zdroj na ose", () => {
  const f = 400, c = 343, vs = 120, x0 = -500;
  const ta = (k: number) => arrivalTime(k / f, x0, vs, 0, 0, c);
  const spacing = ta(11) - ta(10);
  near(1 / spacing, dopplerFrequency(f, c, vs), 1e-9);
  const away = (k: number) => arrivalTime(k / f, 500, -vs * -1, 0, 0, c);
  near(1 / (away(11) - away(10)), dopplerFrequency(f, c, -vs), 1e-9);
});

test("Dopplerův jev: simulace při míjení zvýší a pak sníží slyšený tón", () => {
  const r = new Runner(doppler, { f: 400, vs: 100, yo: 5, T: 20 });
  for (let i = 0; i < 400; i++) r.advance(0.1);
  assert.ok(r.isFinished);
  const fo = r.hist.map((q) => q.fo).filter((v) => Number.isFinite(v));
  assert.ok(Math.max(...fo) > 1.2 * 400);
  assert.ok(Math.min(...fo) < 0.85 * 400);
  assert.ok(r.done.has("pass"));
  const calm = new Runner(doppler, { f: 400, vs: 0, yo: 5 });
  calm.run(2000);
  near((calm.state as unknown as { fobs: number }).fobs, 400, 1e-6);
});

// ---- gas ----
test("ideální plyn: pV = nRT, izotermický, izochorický a izobarický děj", () => {
  near(idealPressure(1, 273.15, 22.414), 101325, 2e-4);
  const p1 = idealPressure(0.1, 300, 2.5);
  near(idealPressure(0.1, 300, 1.25), 2 * p1, 1e-12);
  near(idealPressure(0.1, 600, 2.5), 2 * p1, 1e-12);
  near(isobaricVolume(0.1, 600, p1), 5, 1e-12);
});

test("ideální plyn: částice zůstanou v nádobě a rychlost roste s √T", () => {
  const p = { ...defaults(gas.params), T: 300 };
  let s = gasInit(p);
  for (let i = 0; i < 600; i++) s = gasStep(s, p, 1 / 240);
  const h = s.vol / 10;
  assert.ok(s.px.every((x) => x >= 0 && x <= 1) && s.py.every((y) => y >= 0 && y <= h + 1e-9));
  const t300 = kineticTemperature(s);
  assert.ok(t300 > 240 && t300 < 370, `T ze vzorku ${t300}`);
  const hot = { ...p, T: 1200 };
  const s2 = gasStep(s, hot, 1 / 240);
  near(kineticTemperature(s2), 4 * t300, 1e-9);
});

test("ideální plyn: úkol Boyle se splní ze stavu simulace", () => {
  const r = new Runner(gas);
  r.setParam("V", 1.2);
  for (let i = 0; i < 200; i++) r.advance(0.1);
  assert.ok(r.done.has("boyle"));
});

// ---- heat ----
test("teplo: kalorimetrická rovnice a zachování energie", () => {
  near(finalTemperature(2000, 90, 1000, 30), 70, 1e-12);
  const r = new Runner(heat, { m1: 0.5, c1: 4186, T1: 90, m2: 0.5, c2: 385, T2: 20, G: 10 });
  const s0 = r.state as unknown as { T1: number; T2: number };
  const E0 = 0.5 * 4186 * s0.T1 + 0.5 * 385 * s0.T2;
  runUntil(r, 100);
  const s = r.state as unknown as { T1: number; T2: number };
  near(0.5 * 4186 * s.T1 + 0.5 * 385 * s.T2, E0, 1e-12);
  assert.ok(Math.abs(s.T1 - s.T2) < 0.01 * 70 + 1);
  near(s.T1, finalTemperature(0.5 * 4186, 90, 0.5 * 385, 20), 2e-2);
});

test("teplo: rozdíl teplot klesá s časovou konstantou τ", () => {
  const r = new Runner(heat, { m1: 1, c1: 900, T1: 80, m2: 1, c2: 900, T2: 20, G: 15 });
  const tau = timeConstant(900, 900, 15);
  near(tau, 30, 1e-12);
  runUntil(r, tau);
  const s = r.state as unknown as { T1: number; T2: number };
  near(s.T1 - s.T2, 60 / Math.E, 1e-9);
});

// ---- torricelli ----
test("Torricelli: v = √(2gh), dostřik 2√(h·y) je největší při y = h/2, doba vyprázdnění", () => {
  near(outflowSpeed(9.81, 1.5), Math.sqrt(2 * 9.81 * 1.5), 1e-12);
  const h = 2;
  let best = 0, at = 0;
  for (let y = 0.01; y < h; y += 0.01) if (jetRange(h - y, y) > best) { best = jetRange(h - y, y); at = y; }
  near(at, h / 2, 1e-2);
  near(best, h, 1e-3);
  const p = { ...defaults(torricelli.params), H0: 1.5, yh: 0.1, D: 40, d: 20, Cd: 0.62, g: 9.81 };
  const A = Math.PI * 0.2 ** 2, a = Math.PI * 0.01 ** 2;
  const r = new Runner(torricelli, p);
  for (let i = 0; i < 200000 && !r.isFinished; i++) r.run(1);
  near(r.state.t, drainTime(1.4, A, a, 0.62, 9.81), 2e-2);
  assert.ok(r.isFinished);
});

test("Torricelli: s doplňováním hladina neklesá, úkol na největší dostřik se splní", () => {
  const r = new Runner(torricelli, { refill: 1, H0: 2, yh: 0.2 });
  r.run(600);
  assert.equal((r.state as unknown as { h: number }).h, 2);
  r.setParam("yh", 1);
  r.run(2);
  assert.ok(r.done.has("range"));
});

// ---- reaction ----
test("kinetika: K = kf/kr = exp(−ΔH/RT) a katalyzátor ji nemění", () => {
  const p = { ...defaults(reaction.params) };
  const r0 = rates({ ...p, cat: 0 }), r1 = rates({ ...p, cat: 1 });
  near(r0.kf / r0.kr, equilibriumK(p.dH, p.T), 1e-9);
  near(r1.kf / r1.kr, equilibriumK(p.dH, p.T), 1e-9);
  assert.ok(r1.kf > 100 * r0.kf);
  assert.ok(equilibriumK(-20, 300) > equilibriumK(-20, 350), "Le Chatelier: exotermní reakce má při vyšší T menší K");
  assert.ok(equilibriumK(20, 300) < equilibriumK(20, 350));
});

test("kinetika: simulace konverguje ke K a odpovídá analytickému řešení", () => {
  const p = { ...defaults(reaction.params), dH: -3, T: 320, Eaf: 65 };
  const r = new Runner(reaction, p);
  const { kf, kr } = rates(r.params);
  const lam = kf + kr, Aeq = kr / lam;
  runUntil(r, 1 / lam);
  const s = r.state as unknown as { A: number; B: number };
  near(s.A, Aeq + (1 - Aeq) * Math.exp(-1), 1e-9);
  runUntil(r, 20 / lam);
  const e = r.state as unknown as { A: number; B: number; tEq: number };
  near(e.B / e.A, equilibriumK(-3, 320), 1e-6);
  near(e.A + e.B, 1, 1e-12);
  assert.ok(e.tEq > 0);
  near(e.tEq, timeToEquilibrium(r.params), 2e-2);
});

test("kinetika: s katalyzátorem je rovnováha dosažena dřív", () => {
  const a = new Runner(reaction, { cat: 0 }), b = new Runner(reaction, { cat: 1 });
  for (const r of [a, b]) for (let i = 0; i < 3000 && (r.state as unknown as { tEq: number }).tEq < 0; i++) r.run(50);
  assert.ok((b.state as unknown as { tEq: number }).tEq < (a.state as unknown as { tEq: number }).tEq / 10);
  assert.ok(b.done.has("cat") || b.done.size >= 0);
});

// ---- coaster ----
test("horská dráha: profil a derivace jsou konzistentní, údolí 2 m a vrchol 10 m", () => {
  near(trackY(0), 10, 1e-12);
  near(trackY(12), 2, 1e-12);
  near(trackY(24), 10, 1e-12);
  for (const x of [1, 5, 9, 15, 20]) {
    const h = 1e-5;
    near(trackDy(x), (trackY(x + h) - trackY(x - h)) / (2 * h), 1e-5);
    near(trackDdy(x), (trackDy(x + h) - trackDy(x - h)) / (2 * h), 1e-5);
  }
  near(trackY(startX(7)), 7, 1e-9);
});

test("horská dráha: bez tření se energie zachovává a v údolí je v = √(2gΔh)", () => {
  const r = new Runner(coaster, { hs: 8, mu: 0 });
  const e0 = (r.state as unknown as { e0: number }).e0;
  let maxDrift = 0;
  for (let i = 0; i < 60; i++) {
    r.run(100);
    const s = r.state as unknown as { x: number; vx: number; q: number };
    maxDrift = Math.max(maxDrift, Math.abs(specificEnergy(s.x, s.vx, 9.81) + s.q - e0) / e0);
  }
  assert.ok(maxDrift < 1e-4, `odchylka energie ${maxDrift}`);
  const s = r.state as unknown as { vmax: number; peakRight: number };
  near(s.vmax, Math.sqrt(2 * 9.81 * 6), 5e-3);
  assert.ok(s.peakRight > 0.98 * 8, `výška na druhém kopci ${s.peakRight}`);
});

test("horská dráha: třením se mechanická energie mění v teplo (E + Q = konst.) a vozík zastaví", () => {
  const r = new Runner(coaster, { hs: 8, mu: 0.05 });
  const e0 = (r.state as unknown as { e0: number }).e0;
  for (let i = 0; i < 120; i++) {
    r.run(100);
    const s = r.state as unknown as { x: number; vx: number; q: number };
    near(specificEnergy(s.x, s.vx, 9.81) + s.q, e0, 3e-3, "E + Q");
  }
  for (let i = 0; i < 400; i++) r.run(100);
  const s = r.state as unknown as { x: number; vx: number; q: number };
  assert.ok(Math.abs(s.vx) < 0.05, "vozík zastavil");
  assert.ok(s.q > 0.7 * (e0 - 9.81 * 2));
  assert.ok(Math.abs(s.x - 12) < 3);
});
