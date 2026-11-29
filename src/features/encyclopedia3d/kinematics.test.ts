import test from "node:test";
import assert from "node:assert/strict";
import {
  INLINE4_CYCLE_OFFSET_DEG,
  combustionGlow,
  crankAngleOfCylinder,
  cycleAngleDeg,
  pistonPosition,
  rodAngle,
  strokeOf,
  valveLift,
} from "./kinematics.ts";

const R = 0.4;
const L = 1.4;

test("píst: horní a dolní úvrať a zdvih = 2r", () => {
  const top = pistonPosition(0, R, L);
  const bottom = pistonPosition(Math.PI, R, L);
  assert.ok(Math.abs(top - (R + L)) < 1e-12);
  assert.ok(Math.abs(bottom - (L - R)) < 1e-12);
  assert.ok(Math.abs(top - bottom - 2 * R) < 1e-12);
});

test("ojnice má konstantní délku (čep kliky – čep pístu)", () => {
  for (let deg = 0; deg < 360; deg += 7) {
    const t = (deg * Math.PI) / 180;
    const pin = [R * Math.cos(t), R * Math.sin(t)];
    const piston = [pistonPosition(t, R, L), 0];
    assert.ok(Math.abs(Math.hypot(piston[0] - pin[0], piston[1] - pin[1]) - L) < 1e-9, `úhel ${deg}`);
  }
});

test("úhel ojnice je největší kolem 90° a nulový v úvratích", () => {
  assert.equal(rodAngle(0, R, L), 0);
  assert.ok(Math.abs(rodAngle(Math.PI / 2, R, L) - Math.asin(R / L)) < 1e-12);
});

test("není symetrie: píst je v 90° níž než ve středu zdvihu", () => {
  const mid = L;
  assert.ok(pistonPosition(Math.PI / 2, R, L) < mid + 1e-9 && pistonPosition(Math.PI / 2, R, L) > L - R);
});

test("pořadí zážehů 1-3-4-2: v každém okamžiku je právě jeden válec v expanzi", () => {
  for (let deg = 0; deg < 720; deg += 5) {
    const inPower = [0, 1, 2, 3].filter((c) => strokeOf(cycleAngleDeg(deg, c)) === "expanze").length;
    assert.equal(inPower, 1, `klika ${deg}`);
  }
  const fireAt = [0, 1, 2, 3].map((c) => 360 - INLINE4_CYCLE_OFFSET_DEG[c]).map((d) => ((d % 720) + 720) % 720);
  // Pořadí zážehů od válce 1 (úhel kliky, kdy válec zapaluje, počítaný od zážehu válce 1).
  const rel = fireAt.map((d) => (((d - fireAt[0]) % 720) + 720) % 720);
  const order = [0, 1, 2, 3].sort((a, b) => rel[a] - rel[b]).map((c) => c + 1);
  assert.deepEqual(order, [1, 3, 4, 2]);
});

test("klikové čepy: válce 1 a 4 stejně, 2 a 3 o 180° jinak", () => {
  for (let deg = 0; deg < 720; deg += 13) {
    const a = [0, 1, 2, 3].map((c) => crankAngleOfCylinder(deg, c));
    assert.ok(Math.abs(a[0] - a[3]) < 1e-9);
    assert.ok(Math.abs(a[1] - a[2]) < 1e-9);
    const diff = (((a[0] - a[1]) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    assert.ok(Math.abs(diff - Math.PI) < 1e-9);
  }
});

test("ventily: sací jen v sání, výfukový jen ve výfuku, nikdy oba naráz", () => {
  for (let c = 0; c < 720; c += 3) {
    const i = valveLift(c, "sani");
    const e = valveLift(c, "vyfuk");
    assert.ok(i === 0 || e === 0);
    if (strokeOf(c) === "komprese" || strokeOf(c) === "expanze") assert.equal(i + e, 0);
  }
  assert.ok(valveLift(90, "sani") > 0.99);
  assert.ok(valveLift(630, "vyfuk") > 0.99);
});

test("záblesk jen na začátku expanze", () => {
  assert.equal(combustionGlow(100), 0);
  assert.ok(combustionGlow(362) > 0.9);
  assert.equal(combustionGlow(600), 0);
});
