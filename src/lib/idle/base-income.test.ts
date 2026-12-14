import assert from "node:assert/strict";
import { test } from "node:test";
import {
  NO_BONUS,
  OFFLINE_CAP_HOURS,
  answerDebrief,
  buildMany,
  buildShip,
  collectMissions,
  computeBase,
  getDest,
  launchMission,
  moveModule,
  normalizeBase,
  researchDest,
  settleBase,
  startState,
  type BaseState,
} from "./base.ts";

const T0 = 1_800_000_000_000;
const MIN = 60_000;
const HOUR = 60 * MIN;
const ctx = { level: 4, points: 0 };

function lab(): BaseState {
  const built = buildMany(startState(T0), [{ id: "lab", x: 9, y: 7 }], ctx);
  assert.ok(built.ok);
  return built.state;
}

function reload(state: BaseState, now: number) {
  return normalizeBase(JSON.parse(JSON.stringify(state)), now);
}

function close(actual: number | undefined, expected: number) {
  assert.ok(actual !== undefined && Math.abs(actual - expected) < 1e-8, String(actual) + " ≠ " + expected);
}

test("základna: v1 bez zlomků zachová stav, neplatné zlomky nepřidají měnu", () => {
  const legacy = lab();
  delete legacy.creditRemainder;
  delete legacy.scienceRemainder;
  assert.deepEqual(normalizeBase(legacy, T0), { ...legacy, creditRemainder: 0, scienceRemainder: 0 });
  for (const invalid of [-1, 1, 1.5, NaN, Infinity, null, "0.5"]) {
    const bad = { ...legacy, creditRemainder: invalid, scienceRemainder: invalid };
    assert.deepEqual(normalizeBase(bad, T0), lab());
  }
});

test("základna: 60 minutových zápisů stejně jako jediná hodina včetně bonusů a omezení výkonu", () => {
  const limited = buildMany(lab(), [{ id: "trade", x: 7, y: 5 }], ctx);
  assert.ok(limited.ok);
  assert.ok(computeBase(limited.state).efficiency < 1);
  for (const [state, credits, science] of [[startState(T0), 20, 0], [lab(), 28, 3], [limited.state, 33, 1]] as const) {
    for (const bonus of [NO_BONUS, { learning: 0.123, pet: 0.06, city: 0.14, event: 0.25 }]) {
      let repeated = state;
      for (let i = 1; i <= 60; i++) {
        const now = T0 + i * MIN;
        repeated = settleBase(reload(repeated, now), now, bonus);
      }
      const once = settleBase(state, T0 + HOUR, bonus);
      if (bonus === NO_BONUS) {
        assert.equal(once.credits - state.credits, credits);
        assert.equal(once.science, science);
      }
      assert.equal(repeated.credits, once.credits);
      assert.equal(repeated.science, once.science);
      assert.equal(repeated.totalEarned, once.credits - state.credits);
      close(repeated.creditRemainder, once.creditRemainder ?? 0);
      close(repeated.scienceRemainder, once.scienceRemainder ?? 0);
    }
  }
});

test("základna: osm hodin je strop, opakovaná ani starší synchronizace nevyplácí znovu", () => {
  assert.equal(OFFLINE_CAP_HOURS, 8);
  const initial = { ...lab(), creditRemainder: 0.75, scienceRemainder: 0.25 };
  const later = T0 + 24 * HOUR;
  const paid = settleBase(initial, later);
  assert.equal(paid.credits - initial.credits, 224);
  assert.equal(paid.totalEarned, 224);
  assert.equal(paid.science, 24);
  close(paid.creditRemainder, 0.75);
  close(paid.scienceRemainder, 0.25);
  assert.equal(paid.lastSeen, later);
  for (const now of [T0, later, NaN]) assert.deepEqual(settleBase(reload(paid, now), now), paid);
});

test("základna: při odpojení laboratoře se zlomek vědy neztratí ani nedá utratit předčasně", () => {
  const interval = settleBase({ ...lab(), science: 24 }, T0 + 19 * MIN);
  close(interval.scienceRemainder, 0.95);
  const moved = moveModule(interval, { x: 9, y: 7 }, { x: 0, y: 0, rot: 1 });
  assert.ok(moved.ok);
  const idle = settleBase(moved.state, T0 + 79 * MIN);
  close(idle.scienceRemainder, 0.95);
  assert.deepEqual(researchDest(idle, "venus"), { ok: false, error: "not-enough-science" });
  const restored = moveModule(idle, { x: 0, y: 0 }, { x: 9, y: 7, rot: 0 });
  assert.ok(restored.ok);
  const researched = researchDest(settleBase(restored.state, T0 + 80 * MIN), "venus");
  assert.ok(researched.ok);
  assert.equal(researched.state.science, 0);
  close(researched.state.scienceRemainder, 0);
});

test("základna: starý let k Měsíci zachová termín a odměnu, návrat i rozbor lze vybrat jen jednou", () => {
  const built = buildMany(startState(T0), [{ id: "hangar", x: 4, y: 7 }, { id: "shipyard", x: 9, y: 7 }], ctx);
  assert.ok(built.ok);
  const probe = buildShip(built.state, "probe", ctx, T0);
  assert.ok(probe.ok);
  assert.equal(probe.state.credits, 0);
  const flight = launchMission(probe.state, probe.state.ships[0].id, "moon", T0 + 5 * MIN);
  assert.ok(flight.ok);
  const legacy = flight.state;
  delete legacy.creditRemainder;
  delete legacy.scienceRemainder;
  const midway = settleBase(reload(legacy, T0 + 12 * MIN), T0 + 12 * MIN);
  assert.deepEqual(midway.ships, legacy.ships);
  assert.equal(midway.ships[0].mission?.endsAt, T0 + 20 * MIN);
  assert.equal(collectMissions(midway, T0 + 19 * MIN).ok, false);
  const now = T0 + 20 * MIN;
  const settled = settleBase(reload(midway, now), now);
  const returned = collectMissions(settled, now);
  assert.ok(returned.ok);
  assert.equal(returned.state.credits, 150 + 3);
  assert.equal(returned.state.totalEarned, 153);
  assert.equal(returned.state.science, 3);
  assert.ok(returned.state.codex.includes("moon"));
  assert.equal(collectMissions(reload(returned.state, now), now).ok, false);
  const answer = answerDebrief(reload(returned.state, now), getDest("moon")!.quizCorrect);
  assert.ok(answer.ok);
  assert.equal(answer.state.science, 5);
  close(answer.state.creditRemainder, 1 / 3);
  assert.equal(answerDebrief(reload(answer.state, now), 1).ok, false);
});
