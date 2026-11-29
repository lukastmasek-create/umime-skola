import assert from "node:assert/strict";
import { test } from "node:test";
import { analyzeRocket, G0, massFrom, stageDeltaV, totalDeltaV } from "./rocket";
import { PRESETS } from "./presets";
import { PARTS, PART_BY_ID } from "./parts";
import { ignite, initialState, jettisonStage, step, VACUUM_ENV, currentMass } from "./physics";
import { advance } from "./control";
import { DEFAULT_AP } from "./autopilot";

const close = (a: number, b: number, rel: number, msg = "") => assert.ok(Math.abs(a - b) <= Math.abs(b) * rel, `${msg} ${a} vs ${b}`);

test("parts catalogue is consistent", () => {
  assert.equal(new Set(PARTS.map((p) => p.id)).size, PARTS.length);
  for (const p of PARTS) {
    assert.ok(p.mass > 0 && p.cost > 0 && p.diameter > 0, p.id);
    if (p.kind === "engine") assert.ok(p.thrust > 0 && p.ispVac > p.ispSl && p.ispSl > 0, p.id);
    if (p.kind === "tank") assert.ok(p.fuel > p.mass, p.id);
  }
});

test("a rocket is split into stages at decouplers and masses add up", () => {
  const info = analyzeRocket({ parts: ["eng-sok", "tank-m", "dec", "eng-kol", "tank-s", "pay-probe", "nose"] });
  assert.equal(info.stages.length, 2);
  assert.deepEqual(info.issues, []);
  assert.equal(info.stages[0].parts.length, 3);
  const sum = ["eng-sok", "tank-m", "dec", "eng-kol", "tank-s", "pay-probe", "nose"].reduce((s, id) => s + PART_BY_ID[id].mass + PART_BY_ID[id].fuel, 0);
  assert.equal(info.totalMass, sum);
  assert.equal(massFrom(info, 1), info.stages[1].dryMass + info.stages[1].fuel);
  assert.ok(info.hasNose);
});

test("design problems are reported", () => {
  assert.ok(analyzeRocket({ parts: [] }).issues.includes("empty"));
  assert.ok(analyzeRocket({ parts: ["tank-m", "pay-probe"] }).issues.includes("noEngine"));
  assert.ok(analyzeRocket({ parts: ["eng-sok", "tank-m"] }).issues.includes("noPayload"));
  assert.ok(analyzeRocket({ parts: ["eng-sok", "pay-probe", "tank-m"] }).issues.includes("payloadNotTop"));
  assert.ok(analyzeRocket({ parts: ["tank-m", "eng-sok", "pay-probe"] }).issues.includes("engineNotBottom"));
  assert.ok(analyzeRocket({ parts: ["eng-sok", "tank-m", "pay-probe", "dec"] }).issues.includes("decouplerTop"));
  assert.ok(analyzeRocket({ parts: ["eng-sok", "nose", "pay-probe"] }).issues.includes("noseNotTop"));
  assert.ok(analyzeRocket({ parts: ["nope"] }).issues.includes("unknownPart"));
});

test("Tsiolkovsky delta-v for one stage matches the formula", () => {
  const info = analyzeRocket({ parts: ["eng-sok", "tank-m", "pay-probe", "nose"] });
  const m0 = info.totalMass;
  const m1 = m0 - 9000;
  const [st] = stageDeltaV(info);
  close(st.dv, 290 * G0 * Math.log(m0 / m1), 1e-12);
  assert.equal(totalDeltaV(info), st.dv);
});

test("simulated delta-v in vacuum equals Tsiolkovsky (single and multi-stage)", () => {
  const designs = [
    ["eng-sok", "tank-m", "pay-probe", "nose"],
    PRESETS[1].design.parts,
    PRESETS[2].design.parts,
  ];
  for (const parts of designs) {
    const info = analyzeRocket({ parts });
    const s = initialState(info, VACUUM_ENV);
    ignite(s);
    s.targetHeading = 0;
    const c = { mode: "pitch" as const, pitchDeg: 0, throttle: 1, autoStage: true, ap: DEFAULT_AP };
    let guard = 0;
    // Bez gravitace letí raketa přímo a po vyhoření posledního stupně už nezrychluje.
    while (guard++ < 200000) {
      advance(s, info, VACUUM_ENV, 0.05, c);
      if (s.stage === info.stages.length - 1 && s.fuel[s.stage] <= 0) break;
    }
    const expected = totalDeltaV(info);
    close(Math.hypot(s.vx, s.vy), expected, 1e-3, "rychlost");
    close(s.dvSpent, expected, 1e-3, "naměřené Δv");
    close(s.dvIdeal, expected, 1e-3, "ideální Δv");
    // Palivo se spotřebovalo celé.
    assert.ok(s.fuel.every((f, i) => i < s.stage || f <= 1e-6));
  }
});

test("mass flow conserves propellant mass", () => {
  const info = analyzeRocket({ parts: ["eng-sok", "tank-m", "pay-probe", "nose"] });
  const s = initialState(info, VACUUM_ENV);
  ignite(s);
  const m0 = currentMass(s, info);
  for (let i = 0; i < 200; i++) step(s, info, VACUUM_ENV, 0.05);
  const mdot = 250_000 / (290 * G0);
  close(m0 - currentMass(s, info), mdot * 10, 1e-9);
});

test("jettisoning a stage removes its mass and moves to the next", () => {
  const info = analyzeRocket({ parts: PRESETS[1].design.parts });
  const s = initialState(info);
  const m = currentMass(s, info);
  assert.equal(jettisonStage(s, info), true);
  assert.equal(s.stage, 1);
  assert.ok(currentMass(s, info) < m);
  assert.equal(jettisonStage(s, info), false);
});

import { addPart, movePart, parseRocket, removePart, serializeRocket } from "./design";
import { telemetry } from "./telemetry";

test("addPart puts parts where they belong so a sensible order never has issues", () => {
  let d = { parts: [] as string[] };
  for (const id of ["pay-sat", "nose", "tank-m", "eng-sok", "dec", "tank-s", "eng-kol", "eng-kol"]) d = addPart(d, id);
  const info = analyzeRocket(d);
  assert.deepEqual(info.issues, []);
  assert.equal(info.stages.length, 2);
  assert.equal(d.parts.at(-1), "nose");
  assert.equal(addPart(d, "pay-probe"), d, "druhý náklad se nepřidá");
  assert.equal(addPart(d, "nose"), d, "druhý kryt se nepřidá");
  assert.equal(addPart(d, "neexistuje"), d);
});

test("movePart and removePart behave at the edges", () => {
  const d = { parts: ["eng-sok", "tank-m", "pay-sat"] };
  assert.equal(movePart(d, 0, -1), d);
  assert.deepEqual(movePart(d, 1, 1).parts, ["eng-sok", "pay-sat", "tank-m"]);
  assert.deepEqual(removePart(d, 1).parts, ["eng-sok", "pay-sat"]);
  assert.equal(removePart(d, 9), d);
});

test("saved rockets round-trip and bad data is rejected", () => {
  const d = { parts: ["eng-sok", "tank-m", "pay-sat"] };
  assert.deepEqual(parseRocket(serializeRocket(d)), d);
  assert.equal(parseRocket(null), null);
  assert.equal(parseRocket("{"), null);
  assert.equal(parseRocket('{"v":2,"parts":[]}'), null);
  assert.deepEqual(parseRocket('{"v":1,"parts":["eng-sok","__proto__",5]}'), { parts: ["eng-sok"] });
});

test("telemetry reports delta-v left equal to the Tsiolkovsky readout at launch", () => {
  const info = analyzeRocket(PRESETS[1].design);
  const s = initialState(info);
  const tel = telemetry(s, info);
  close(tel.dvLeft, totalDeltaV(info), 1e-12);
  assert.equal(tel.alt, 0);
  assert.equal(tel.thrusting, false);
  assert.ok(tel.g > 9.8 && tel.g < 9.82);
});
