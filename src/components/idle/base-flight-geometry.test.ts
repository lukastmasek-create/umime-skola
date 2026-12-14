import test from "node:test";
import assert from "node:assert/strict";
import { CHART, EARTH, SUN, WORLDS, flightClock, flightPath, missionProgress, orbitOf } from "./base-flight-geometry.ts";

test("the Moon, Europa and Titan are satellites; solar orbits remain ordered", () => {
  for (const [satellite, parent] of [["moon", EARTH], ["europa", WORLDS.jupiter], ["titan", WORLDS.saturn]] as const) {
    const { cx, cy, rx, ry } = orbitOf(satellite);
    assert.deepEqual({ x: cx, y: cy }, parent);
    const { x, y } = WORLDS[satellite];
    assert.ok(Math.abs(Math.hypot((x - cx) / rx, (y - cy) / ry) - 1) < 1e-8);
  }
  let r = 0;
  for (const id of ["mercury", "venus", "earth", "mars", "asteroids", "jupiter", "saturn"]) {
    const { cx, cy, rx } = orbitOf(id);
    assert.deepEqual({ x: cx, y: cy }, SUN);
    assert.ok(rx > r);
    r = rx;
  }
});

test("touch targets do not overlap at the smallest phone chart width", () => {
  const scale = 240 / CHART.width;
  const points = Object.values(WORLDS);
  for (const p of points) {
    assert.ok(Math.min(p.x, p.y, CHART.width - p.x, CHART.height - p.y) * scale >= 22);
    for (const q of points) {
      if (p === q) continue;
      assert.ok(Math.max(Math.abs(p.x - q.x), Math.abs(p.y - q.y)) * scale >= 44);
    }
  }
});

test("coincident missions share endpoints but have separate curved tracks", () => {
  for (const id of Object.keys(WORLDS)) {
    const main = flightPath(id);
    const side = flightPath(id, 20);
    assert.match(main, /^M[\d.]+ [\d.]+ Q[\d.]+ [\d.]+ [\d.]+ [\d.]+$/);
    assert.notEqual(main, side);
    assert.deepEqual(main.split(" ").slice(-2), side.split(" ").slice(-2));
  }
});

test("progress resumes from the timestamp pair and clock keeps seconds", () => {
  const trip = { startedAt: 1_000, endsAt: 226_000 };
  assert.equal(missionProgress(-500, trip), 0);
  assert.equal(missionProgress(113_500, trip), 0.5);
  assert.equal(missionProgress(230_000, trip), 1);
  assert.equal(missionProgress(1, { startedAt: 1, endsAt: 1 }), 1);
  assert.equal(flightClock(trip.endsAt - trip.startedAt), "03:45");
  assert.equal(flightClock(3_600_001), "1:00:01");
  assert.equal(flightClock(-1), "00:00");
});
