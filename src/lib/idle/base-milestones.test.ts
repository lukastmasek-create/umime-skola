import assert from "node:assert/strict";
import { test } from "node:test";
import { missionText } from "../../i18n/base-milestones.ts";
import { locales } from "../../i18n/config.ts";
import { xpForLevel } from "../progression.ts";
import {
  DESTINATIONS, answerDebrief, buildMany, buildShip, collectMissions,
  computeBase, launchMission, normalizeBase, startState,
  type BaseState, type Ship, type ShipType,
} from "./base.ts";
import { planMission } from "./base-milestones.ts";

const ctx = { level: 4, points: 0 };
const hangar = { id: "hangar", x: 4, y: 7 };
const yard = { id: "shipyard", x: 9, y: 7 };
const docked = (type: ShipType, id: string = type): Ship => ({ id, type, readyAt: 0, mission: null });
const min = 60_000;

function stateOf(result: { ok: true; state: BaseState } | { ok: false }) {
  assert.ok(result.ok);
  return result.state;
}
function guide(state: BaseState, now = 0, level = 4, points = 0) {
  const snapshot = structuredClone(state);
  const stats = computeBase(state);
  const args = { state, stats, level, points, now };
  const plan = planMission(args);
  assert.deepEqual(planMission({ ...args, idle: stats.connected.flatMap((ok, i) => ok ? [] : [i]) }), plan);
  assert.deepEqual(state, snapshot);
  assert.ok(!plan.done);
  return plan;
}

test("Starter uses account gates, all 3,000 credits and no solar panel prerequisite", () => {
  const initial = startState(0);
  assert.deepEqual(guide(initial, 0, 1).task, { kind: "level", level: 3, launchLevel: 4 });
  const first = guide(initial).task;
  assert.ok(first.kind === "place");
  assert.equal(first.module.id, "hangar");
  assert.equal(first.starterCost, 3000);
  const pad = stateOf(buildMany(initial, [hangar], ctx));
  assert.deepEqual(guide(pad, 0, 3).task, { kind: "level", level: 4, launchLevel: 4 });
  assert.equal(xpForLevel(4), 300);
  const second = guide(pad).task;
  assert.ok(second.kind === "place" && second.module.id === "shipyard");
  const station = stateOf(buildMany(pad, [yard], ctx));
  assert.equal(computeBase(station).efficiency, 0.5);
  assert.equal(guide(station).task.kind, "construct");
  const built = stateOf(buildShip(station, "probe", ctx, 0));
  assert.equal(built.credits, 0);
  assert.deepEqual(guide(built, 5 * min - 1).task, { kind: "building", until: 5 * min });
  assert.equal(guide(built, 5 * min).task.kind, "launch");
  const sent = stateOf(launchMission(built, built.ships[0].id, "moon", 5 * min));
  assert.deepEqual(guide(normalizeBase(sent, 10 * min), 10 * min).task, { kind: "travel", until: 20 * min });
  assert.deepEqual(guide(sent, 20 * min).task, { kind: "collect", count: 1, credits: 150, science: 3 });
  const collected = stateOf(collectMissions(sent, 20 * min));
  const pending = guide(collected, 20 * min);
  assert.equal(pending.visited, 1);
  assert.deepEqual(pending.task, { kind: "debrief", science: 2 });
  const reviewed = stateOf(answerDebrief(collected, 1));
  const next = guide(reviewed, 20 * min);
  assert.equal(next.dest.id, "venus");
  assert.equal(next.scienceGap, 20);
  assert.deepEqual(next.task, { kind: "level", level: 5, launchLevel: 5 });
});

test("A disconnected berth or yard is repaired; a free connected dock substitutes for a hangar", () => {
  const state = startState(0);
  state.items.push(["dock", 0, 0, 1], ["shipyard", 13, 13, 0]);
  const first = guide(state).task;
  assert.ok(first.kind === "reconnect" && first.module.id === "dock");
  state.items[1] = ["dock", 4, 7, 1];
  const second = guide(state).task;
  assert.ok(second.kind === "reconnect" && second.module.id === "shipyard");
  state.items[2] = ["shipyard", 9, 7, 0];
  assert.equal(guide(state).task.kind, "construct");
  state.ships = Array.from({ length: 4 }, (_, n) => docked("probe", String(n)));
  state.codex.push("moon");
  const next = guide(state, 0, 5).task;
  assert.ok(next.kind === "place" && next.module.id === "hangar");
});

test("Credit and learning point gaps use current balances rather than starter assumptions", () => {
  const state = startState(0);
  state.credits = 934;
  const task = guide(state).task;
  assert.ok(task.kind === "credits" && task.gap === 66 && !task.via);
  state.items.push(["hangar", 4, 7, 0], ["shipyard", 9, 7, 0]);
  state.credits = 5000;
  state.codex.push(...DESTINATIONS.filter((d) => d.tier < 3).map((d) => d.id));
  state.ships = [docked("shuttle")];
  assert.deepEqual(guide(state, 0, 8, 77).task, { kind: "points", gap: 3 });
  const next = guide(state, 0, 8, 80).task;
  assert.ok(next.kind === "construct" && next.ship.id === "explorer");
  state.credits = 4999;
  const repeat = guide(state, 0, 8, 80).task;
  assert.ok(repeat.kind === "credits" && repeat.gap === 1 && repeat.via?.id === "moon");
});

test("A reachable researched target beats a cheaper locked one, but does not count as visited", () => {
  const state = startState(0);
  state.ships = [docked("shuttle")];
  state.codex.push("moon");
  state.science = 20;
  const locked = guide(state);
  assert.equal(locked.dest.id, "venus");
  assert.equal(locked.scienceGap, 5);
  assert.ok(locked.task.kind === "science" && locked.task.via.id === "moon");
  state.science = 25;
  assert.equal(guide(state).task.kind, "research");
  state.researched.push("jupiter", "mars");
  const ready = guide(state);
  assert.equal(ready.dest.id, "mars");
  assert.equal(ready.task.kind, "launch");
  assert.equal(ready.visited, 1);
  assert.equal(ready.scienceGap, 0);
  state.codex.push(...DESTINATIONS.map((d) => d.id));
  assert.deepEqual(planMission({ ...ctx, now: 0, state, stats: computeBase(state) }), { done: true, visited: DESTINATIONS.length });
});

test("Returning flight order and collection use persisted deadlines and amounts, not current bonuses", () => {
  const state = startState(0);
  state.ships = [docked("probe", "a"), docked("shuttle", "b"), docked("explorer", "c")];
  state.ships.forEach((s, i) => {
    s.mission = { dest: ["moon", "mars", "venus"][i], startedAt: 0, endsAt: [25, 10, 15][i], credits: 10 + i, science: 2 + i };
  });
  assert.equal(guide(state).dest.id, "mars");
  assert.deepEqual(guide(state, 15).task, { kind: "collect", count: 2, credits: 23, science: 7 });
  state.debriefs.push({ dest: "titan", science: 70 });
  assert.deepEqual(guide(state, 15).task, { kind: "debrief", science: 70 });
});

test("All mission labels are present in each station language", () => {
  for (const labels of Object.values(missionText)) for (const locale of locales) assert.ok(labels[locale].trim());
});
