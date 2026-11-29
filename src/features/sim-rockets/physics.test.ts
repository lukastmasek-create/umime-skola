import assert from "node:assert/strict";
import { test } from "node:test";
import { analyzeRocket, G0 } from "./rocket";
import { airDensity, altitude, FULL_ENV, ignite, initialState, PLANET, step, currentMass, VACUUM_ENV, type Env, type FlightState } from "./physics";
import { circularSpeed, orbitOf, orbitPoints, timeToApoapsis } from "./orbit";
import { advance } from "./control";
import { DEFAULT_AP } from "./autopilot";
import { MISSIONS, checkMissionDesign, getMission, missionProgress } from "./missions";
import { PRESETS } from "./presets";

const info = analyzeRocket({ parts: ["eng-sok", "tank-m", "pay-probe", "nose"] });
const close = (a: number, b: number, rel: number, msg = "") => assert.ok(Math.abs(a - b) <= Math.abs(b) * rel + 1e-12, `${msg} ${a} vs ${b}`);

function coast(x: number, y: number, vx: number, vy: number): FlightState {
  const s = initialState(info);
  s.status = "flight";
  s.ignited = false;
  s.airborne = true;
  s.x = x;
  s.y = y;
  s.vx = vx;
  s.vy = vy;
  return s;
}

test("air density falls exponentially with altitude and vanishes above the atmosphere", () => {
  close(airDensity(0), 1.2, 1e-12);
  close(airDensity(PLANET.scaleHeight) / airDensity(0), Math.exp(-1), 1e-12);
  assert.equal(airDensity(PLANET.atmTop + 1), 0);
});

test("gravity weakens with altitude (inverse square) in the integrator", () => {
  const env: Env = { ...FULL_ENV, drag: false };
  const near = coast(0, PLANET.radius + 1000, 0, 0);
  const far = coast(0, PLANET.radius + 300_000, 0, 0);
  step(near, info, env, 0.01);
  step(far, info, env, 0.01);
  const gNear = -near.vy / 0.01;
  const gFar = -far.vy / 0.01;
  close(gNear, PLANET.mu / (PLANET.radius + 1000) ** 2, 1e-3);
  close(gFar, PLANET.mu / (PLANET.radius + 300_000) ** 2, 1e-3);
  assert.ok(gFar < gNear * 0.5);
});

test("a circular orbit has the right speed, period and keeps its energy", () => {
  const r = PLANET.radius + 150_000;
  const v = circularSpeed(r, PLANET);
  const s = coast(0, r, v, 0);
  const el = orbitOf(s.x, s.y, s.vx, s.vy, PLANET);
  assert.ok(el.e < 1e-9);
  close(el.period, (2 * Math.PI * r) / v, 1e-9);
  const e0 = el.energy;
  const steps = Math.round(el.period / 0.05);
  for (let i = 0; i < steps; i++) step(s, info, FULL_ENV, 0.05);
  const el2 = orbitOf(s.x, s.y, s.vx, s.vy, PLANET);
  close(el2.energy, e0, 1e-4);
  close(Math.hypot(s.x, s.y), r, 1e-3);
  assert.ok(Math.abs(Math.atan2(s.x, s.y)) < 0.02 || Math.abs(Math.abs(Math.atan2(s.x, s.y)) - 2 * Math.PI) < 0.02, "po jednom oběhu zpět na místě");
});

test("elliptical orbit: periapsis, apoapsis and time to apoapsis", () => {
  const rp = PLANET.radius + 100_000;
  const vp = circularSpeed(rp, PLANET) * 1.1;
  const el = orbitOf(0, rp, vp, 0, PLANET);
  assert.ok(el.bound && el.e > 0.05);
  close(el.periapsis, rp, 1e-9);
  assert.ok(el.apoAlt > 100_000);
  // Z periapsis je to k apoapsis přesně půl periody.
  close(timeToApoapsis(0, rp, vp, 0, PLANET), el.period / 2, 1e-6);
  const pts = orbitPoints(el, 90);
  const rs = pts.map(([x, y]) => Math.hypot(x, y));
  close(Math.min(...rs), el.periapsis, 1e-6);
  close(Math.max(...rs), el.apoapsis, 1e-6);
  // Rychlost nad únikovou je nevázaná dráha.
  const esc = orbitOf(0, rp, Math.sqrt((2 * PLANET.mu) / rp) * 1.01, 0, PLANET);
  assert.equal(esc.bound, false);
});

test("drag slows a fast object in the atmosphere but not in vacuum", () => {
  const s1 = coast(0, PLANET.radius + 1000, 0, 400);
  const s2 = coast(0, PLANET.radius + 1000, 0, 400);
  const noGrav: Env = { ...FULL_ENV, gravity: false };
  for (let i = 0; i < 100; i++) step(s1, info, noGrav, 0.05);
  for (let i = 0; i < 100; i++) step(s2, info, VACUUM_ENV, 0.05);
  assert.ok(s1.vy < 395, `odpor brzdí: ${s1.vy}`);
  close(s2.vy, 400, 1e-9);
  // Kryt na špičce snižuje odpor.
  const bare = analyzeRocket({ parts: ["eng-sok", "tank-m", "pay-probe"] });
  const s3 = initialState(bare);
  s3.status = "flight";
  s3.airborne = true;
  s3.y = PLANET.radius + 1000;
  s3.vy = 400;
  for (let i = 0; i < 100; i++) step(s3, bare, noGrav, 0.05);
  assert.ok(s3.vy < s1.vy, "bez krytu je odpor větší");
});

test("engine thrust is higher in vacuum than at sea level (Isp varies with pressure)", () => {
  const sea = initialState(info);
  ignite(sea);
  sea.vy = 0;
  const vac = initialState(info, VACUUM_ENV);
  ignite(vac);
  const noG: Env = { ...FULL_ENV, gravity: false, drag: false };
  // drag=false vypíná i tlak; porovnáme proto s plným prostředím bez gravitace
  const seaEnv: Env = { ...FULL_ENV, gravity: false, drag: true, ground: false };
  for (let i = 0; i < 20; i++) step(sea, info, seaEnv, 0.05);
  for (let i = 0; i < 20; i++) step(vac, info, noG, 0.05);
  assert.ok(vac.vy > sea.vy, `${vac.vy} > ${sea.vy}`);
  const ratio = sea.vy / vac.vy;
  assert.ok(ratio > 0.8 && ratio < 0.95, `poměr ${ratio}`);
});

test("rocket with thrust below weight stays on the pad, then crashes or lands depending on speed", () => {
  const weak = analyzeRocket({ parts: ["eng-kol", "tank-m", "pay-sat", "nose"] }); // těžká na slabý motor
  const s = initialState(weak);
  ignite(s);
  for (let i = 0; i < 100; i++) step(s, weak, FULL_ENV, 0.05);
  assert.equal(altitude(s), 0);
  assert.equal(s.status, "flight");
  // Pád z výšky bez motoru = havárie
  const f = coast(0, PLANET.radius + 3000, 0, 0);
  for (let i = 0; i < 2000 && f.status === "flight"; i++) step(f, info, FULL_ENV, 0.05);
  assert.equal(f.status, "crashed");
  // Pomalý dosed
  const g = coast(0, PLANET.radius + 2, 0, -3);
  for (let i = 0; i < 200 && g.status === "flight"; i++) step(g, info, FULL_ENV, 0.05);
  assert.equal(g.status, "landed");
});

test("thrust-to-weight above 1 lifts off", () => {
  const s = initialState(info);
  ignite(s);
  for (let i = 0; i < 100; i++) advance(s, info, FULL_ENV, 0.05, { mode: "pitch", pitchDeg: 0, throttle: 1, autoStage: false, ap: DEFAULT_AP });
  assert.ok(altitude(s) > 50);
  assert.ok(s.maxQ > 0);
  assert.ok(currentMass(s, info) < info.totalMass);
});

test("missions: altitude goal, budget and payload checks", () => {
  const m = getMission("skok");
  const prog = missionProgress(m, { ...initialState(info), maxAlt: 6000 }, info);
  assert.ok(prog.done);
  assert.deepEqual(checkMissionDesign(getMission("orbita"), info), ["payload"].concat([]));
  assert.ok(checkMissionDesign({ ...m, budget: 1 }, info).includes("budget"));
  assert.ok(MISSIONS.every((x) => x.id && x.name));
});

test("each preset completes its mission under the autopilot", () => {
  for (const preset of PRESETS) {
    const rocket = analyzeRocket(preset.design);
    assert.deepEqual(rocket.issues, [], preset.id);
    const mission = getMission(preset.mission);
    assert.deepEqual(checkMissionDesign(mission, rocket), [], `${preset.id} rozpočet/náklad`);
    const target = mission.objective.kind === "orbit" ? Math.max(100_000, (mission.objective.apoAlt ?? 0) + 10_000) : 100_000;
    const s = initialState(rocket);
    ignite(s);
    const c = { mode: "auto" as const, pitchDeg: 0, throttle: 1, autoStage: true, ap: { ...DEFAULT_AP, targetAlt: target } };
    let done = false;
    for (let i = 0; i < 60000 && s.status === "flight" && !done; i++) {
      advance(s, rocket, FULL_ENV, 0.05, c);
      done = missionProgress(mission, s, rocket).done;
    }
    assert.ok(done, `${preset.id}: status ${s.status}, maxAlt ${s.maxAlt}`);
  }
  void G0;
});
