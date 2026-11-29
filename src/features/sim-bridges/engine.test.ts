import assert from "node:assert/strict";
import { test } from "node:test";
import { analyze, compressionCapacity, MATERIALS, rigidityCount, solveLinear, type BridgeDesign } from "./engine";

const close = (a: number, b: number, tol: number, msg?: string) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ""} ${a} != ${b} (±${tol})`);

/** Trojúhelníkový výstavek: A(0,0) pevná, B(2,0) posuvná, C(1,1) nahoře. */
function triangle(matTop: "wood" | "steel" | "cable" = "steel"): BridgeDesign {
  return {
    nodes: [
      { id: 1, x: 0, y: 0, support: "pin" },
      { id: 2, x: 2, y: 0, support: "roller" },
      { id: 3, x: 1, y: 1 },
    ],
    members: [
      { id: 10, a: 1, b: 3, mat: matTop },
      { id: 11, a: 2, b: 3, mat: matTop },
      { id: 12, a: 1, b: 2, mat: "steel" },
    ],
    nextId: 20,
  };
}

test("solveLinear solves a small system and flags singular unknowns", () => {
  const r = solveLinear([[2, 1], [1, 3]], [5, 10]);
  close(r.x[0], 1, 1e-9);
  close(r.x[1], 3, 1e-9);
  assert.deepEqual(r.singular, []);
  const s = solveLinear([[1, 0], [0, 0]], [1, 1]);
  assert.deepEqual(s.singular, [1]);
});

test("triangle truss: forces match hand calculation (method of joints)", () => {
  const d = triangle();
  // Vlastní tíhu vynulujeme tím, že ji porovnáme s analýzou bez břemene a odečteme.
  const base = analyze(d);
  const loaded = analyze(d, [{ node: 3, fx: 0, fy: -10000 }]);
  assert.ok(loaded.stable);
  // Svislá síla 10 kN na vrcholu: šikmé pruty v tlaku 10 kN / (2 sin45°) = 7.07 kN, spodní prut v tahu 5 kN.
  close(loaded.force[0] - base.force[0], -7071.07, 2);
  close(loaded.force[1] - base.force[1], -7071.07, 2);
  close(loaded.force[2] - base.force[2], 5000, 2);
});

test("static equilibrium: vertical reactions balance load and self weight", () => {
  const d = triangle("wood");
  const a = analyze(d, [{ node: 3, fx: 0, fy: -4000 }]);
  // Rovnováha uzlu C: součet svislých složek sil v šikmých prutech musí vyvážit břemeno + půlku tíhy prutů.
  const s = Math.SQRT1_2;
  const self = [0, 1].reduce((t, i) => t + (Math.SQRT2 * MATERIALS.wood.massPerM * 9.81) / 2, 0);
  const fy = -(a.force[0] + a.force[1]) * s; // tlak je záporný, na uzel C působí nahoru
  close(fy, 4000 + self, 1);
});

test("a straight line of members is a mechanism", () => {
  const d: BridgeDesign = {
    nodes: [
      { id: 1, x: 0, y: 0, support: "pin" },
      { id: 2, x: 4, y: 0 },
      { id: 3, x: 8, y: 0, support: "roller" },
    ],
    members: [
      { id: 10, a: 1, b: 2, mat: "road" },
      { id: 11, a: 2, b: 3, mat: "road" },
    ],
    nextId: 20,
  };
  const a = analyze(d);
  assert.equal(a.stable, false);
  assert.deepEqual(a.unstableNodes, [2]);
});

test("a rectangle without a diagonal is unstable, with a diagonal it is stable", () => {
  const sq: BridgeDesign = {
    nodes: [
      { id: 1, x: 0, y: 0, support: "pin" },
      { id: 2, x: 2, y: 0, support: "roller" },
      { id: 3, x: 0, y: 2 },
      { id: 4, x: 2, y: 2 },
    ],
    members: [
      { id: 10, a: 1, b: 2, mat: "steel" },
      { id: 11, a: 1, b: 3, mat: "steel" },
      { id: 12, a: 2, b: 4, mat: "steel" },
      { id: 13, a: 3, b: 4, mat: "steel" },
    ],
    nextId: 20,
  };
  assert.equal(analyze(sq).stable, false);
  const braced = { ...sq, members: [...sq.members, { id: 14, a: 1, b: 4, mat: "steel" as const }] };
  assert.equal(analyze(braced).stable, true);
  assert.equal(rigidityCount(sq).enough, false);
  assert.equal(rigidityCount(braced).enough, true);
});

test("cable carries tension but is dropped when it would be in compression", () => {
  // Lano mezi dvěma pevnými body vodorovně se zátěží uprostřed: v tahu.
  const hang: BridgeDesign = {
    nodes: [
      { id: 1, x: 0, y: 0, support: "pin" },
      { id: 2, x: 4, y: -1, support: "pin" },
      { id: 3, x: 2, y: -2 },
    ],
    members: [
      { id: 10, a: 1, b: 3, mat: "cable" },
      { id: 11, a: 3, b: 2, mat: "cable" },
    ],
    nextId: 20,
  };
  const a = analyze(hang, [{ node: 3, fx: 0, fy: -3000 }]);
  assert.ok(a.force[0] > 0 && a.force[1] > 0, "obě lana jsou v tahu");
  // Lano nad uzlem, který je tlačený nahoru: lano zruší, uzel zůstane nepodepřený.
  const push: BridgeDesign = {
    nodes: [
      { id: 1, x: 0, y: 0, support: "pin" },
      { id: 2, x: 0, y: 3, support: "pin" },
      { id: 3, x: 0, y: 1.5 },
    ],
    members: [
      { id: 10, a: 1, b: 3, mat: "cable" },
      { id: 11, a: 3, b: 2, mat: "cable" },
    ],
    nextId: 20,
  };
  const b = analyze(push, [{ node: 3, fx: 0, fy: 10000 }]);
  assert.ok(b.slack[1], "horní lano by bylo tlačené, proto povolí");
  assert.equal(b.force[1], 0);
  assert.ok(b.force[0] > 9000, "spodní lano unese celé břemeno v tahu");
});

test("compression capacity falls with the square of length (Euler)", () => {
  const w = MATERIALS.wood;
  const short = compressionCapacity(w, 3);
  const long = compressionCapacity(w, 6);
  assert.ok(short >= long);
  // Dost dlouhé pruty jsou čistě Eulerovy: dvojnásobná délka = čtvrtinová únosnost.
  close(compressionCapacity(w, 12) / compressionCapacity(w, 24), 4, 1e-9);
  assert.equal(compressionCapacity(MATERIALS.cable, 3), 0);
  // Krátký prut je omezen pevností, ne vzpěrem.
  assert.equal(compressionCapacity(MATERIALS.steel, 0.5), MATERIALS.steel.tensionCap);
});

test("utilization reflects tension vs buckling capacity of the same member", () => {
  const d = triangle("wood");
  const a = analyze(d, [{ node: 3, fx: 0, fy: -6000 }]);
  assert.ok(a.capacity[0] > 0);
  close(a.util[0], Math.abs(a.force[0]) / a.capacity[0], 1e-12);
  assert.ok(a.disp[2][1] < 0, "vrchol se pod břemenem sníží");
});
