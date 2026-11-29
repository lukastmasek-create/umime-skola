import { test } from "node:test";
import assert from "node:assert/strict";
import { ELEMENTS, getElement } from "./elements.ts";
import {
  angleBetween,
  bondKind,
  bondLength,
  geometries,
  hillFormula,
  layoutMolecule,
  ligandDirections,
  lonePairsOf,
  molarMass,
  validate,
  type Molecule,
  type Vec3,
} from "./chem.ts";
import { PRESET_SPECS, buildPreset, CHALLENGES, checkChallenge } from "./presets.ts";

function mol(symbols: string[], bonds: [number, number, 1 | 2 | 3][]): Molecule {
  const m: Molecule = {
    atoms: symbols.map((symbol, i) => ({ id: i + 1, symbol, pos: [0, 0, 0] as Vec3 })),
    bonds: bonds.map(([a, b, order]) => ({ a: a + 1, b: b + 1, order })),
  };
  const pos = layoutMolecule(m);
  return { ...m, atoms: m.atoms.map((a) => ({ ...a, pos: pos.get(a.id)! })) };
}

const posOf = (m: Molecule, id: number) => m.atoms.find((a) => a.id === id)!.pos;
const vec = (a: Vec3, b: Vec3): Vec3 => [b[0] - a[0], b[1] - a[1], b[2] - a[2]];

test("tabulka prvků: prvních 36 prvků, správné základní hodnoty", () => {
  for (let z = 1; z <= 36; z++) assert.ok(ELEMENTS.some((e) => e.z === z), `chybí prvek ${z}`);
  assert.equal(getElement("O").name, "kyslík");
  assert.equal(getElement("Fe").name, "železo");
  assert.equal(getElement("F").en, 3.98);
  assert.equal(getElement("C").ve, 4);
  assert.equal(getElement("Cl").ve, 7);
  assert.equal(getElement("Fe").ve, null);
  assert.deepEqual(getElement("N").valences, [3]);
  assert.deepEqual(getElement("S").valences, [2, 4, 6]);
  assert.equal(new Set(ELEMENTS.map((e) => e.symbol)).size, ELEMENTS.length);
});

test("Hillův systém", () => {
  assert.equal(hillFormula(mol(["O", "H", "H"], [[0, 1, 1], [0, 2, 1]])), "H2O");
  assert.equal(hillFormula(mol(["N", "H", "H", "H"], [[0, 1, 1], [0, 2, 1], [0, 3, 1]])), "H3N");
  assert.equal(hillFormula(mol(["H", "Cl"], [[0, 1, 1]])), "ClH");
  assert.equal(hillFormula(mol(["Na", "Cl"], [[0, 1, 1]])), "ClNa");
  // ethanol: C2H6O (C, H, pak abecedně)
  const ethanol = mol(
    ["C", "C", "O", "H", "H", "H", "H", "H", "H"],
    [[0, 1, 1], [1, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1], [1, 6, 1], [1, 7, 1], [2, 8, 1]],
  );
  assert.equal(hillFormula(ethanol), "C2H6O");
  assert.ok(validate(ethanol).complete);
  // chlormethan CH3Cl: C, H, Cl; brommethan s chlorem: abecedně Br před Cl
  const m = mol(["C", "Br", "Cl", "H", "H"], [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]]);
  assert.equal(hillFormula(m), "CH2BrCl");
});

test("molární hmotnost", () => {
  assert.equal(molarMass(buildPreset("h2o")), 18.015);
  assert.ok(Math.abs(molarMass(buildPreset("co2")) - 44.009) < 0.001);
});

test("validace: správné molekuly jsou úplné", () => {
  for (const spec of PRESET_SPECS) {
    const m = buildPreset(spec.id);
    const v = validate(m);
    assert.ok(v.complete, `${spec.id}: ${v.problems.join(" | ")}`);
  }
});

test("validace: přebytek, nedostatek a nesouvislost se vysvětlí česky", () => {
  const over = mol(["O", "H", "H", "H"], [[0, 1, 1], [0, 2, 1], [0, 3, 1]]);
  const vo = validate(over);
  assert.equal(vo.atoms[0].status, "over");
  assert.match(vo.atoms[0].message, /Kyslík \(O\) má 3 vazby, ale nejvíc jich tvoří 2/);
  assert.equal(vo.complete, false);

  const open = mol(["O", "H"], [[0, 1, 1]]);
  const vp = validate(open);
  assert.equal(vp.atoms[0].status, "open");
  assert.match(vp.atoms[0].message, /chybí/);

  const odd = mol(["S", "H", "H", "H"], [[0, 1, 1], [0, 2, 1], [0, 3, 1]]);
  assert.equal(validate(odd).atoms[0].status, "odd");

  const split = mol(["H", "H", "H", "H"], [[0, 1, 1], [2, 3, 1]]);
  const vs = validate(split);
  assert.equal(vs.connected, false);
  assert.equal(vs.complete, false);

  const noble = mol(["He", "H"], [[0, 1, 1]]);
  assert.equal(validate(noble).atoms[0].status, "over");
  assert.equal(validate({ atoms: [{ id: 1, symbol: "Ne", pos: [0, 0, 0] }], bonds: [] }).complete, true);
});

test("volné páry z valenčních elektronů", () => {
  assert.equal(lonePairsOf(buildPreset("h2o"), 1).lonePairs, 2);
  assert.equal(lonePairsOf(buildPreset("nh3"), 1).lonePairs, 1);
  assert.equal(lonePairsOf(buildPreset("ch4"), 1).lonePairs, 0);
  assert.equal(lonePairsOf(buildPreset("co2"), 2).lonePairs, 2); // kyslík: 6 - 2 = 4 elektrony = 2 páry
  const hcl = buildPreset("hcl");
  assert.equal(lonePairsOf(hcl, 2).lonePairs, 3);
});

test("VSEPR: tvary hotových molekul", () => {
  const shape = (id: string) => geometries(buildPreset(id))[0];
  assert.equal(shape("h2o").shape, "bent");
  assert.equal(shape("h2o").lonePairs, 2);
  assert.equal(shape("co2").shape, "linear");
  assert.equal(shape("ch4").shape, "tetrahedral");
  assert.equal(shape("nh3").shape, "trigonal-pyramidal");
  assert.equal(shape("c2h4").shape, "trigonal-planar");
  assert.equal(shape("c2h2").shape, "linear");
  // dvouatomové molekuly
  assert.equal(geometries(buildPreset("hcl"))[0].shape, "diatomic");
});

test("VSEPR: další případy z tabulky", () => {
  const sf6 = mol(["S", "F", "F", "F", "F", "F", "F"], [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1], [0, 6, 1]]);
  assert.equal(geometries(sf6)[0].shape, "octahedral");
  const pcl5 = mol(["P", "Cl", "Cl", "Cl", "Cl", "Cl"], [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1]]);
  assert.equal(geometries(pcl5)[0].shape, "trigonal-bipyramidal");
  const clf3 = mol(["Cl", "F", "F", "F"], [[0, 1, 1], [0, 2, 1], [0, 3, 1]]);
  const g = geometries(clf3)[0];
  assert.equal(g.lonePairs, 2);
  assert.equal(g.shape, "t-shaped");
  const sf4 = mol(["S", "F", "F", "F", "F"], [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]]);
  assert.equal(geometries(sf4)[0].shape, "seesaw");
  const bf3 = mol(["B", "F", "F", "F"], [[0, 1, 1], [0, 2, 1], [0, 3, 1]]);
  assert.equal(geometries(bf3)[0].shape, "trigonal-planar");
  const so2 = mol(["S", "O", "O"], [[0, 1, 2], [0, 2, 2]]);
  assert.equal(geometries(so2)[0].shape, "bent");
  const fe = mol(["Fe", "O"], [[0, 1, 2]]);
  assert.equal(geometries(fe)[0].shape, "diatomic");
  const feo2 = mol(["Fe", "O", "O"], [[0, 1, 2], [0, 2, 2]]);
  assert.equal(geometries(feo2)[0].reliable, false);
});

test("ideální směry mají správné úhly", () => {
  const ang = (d: Vec3[], i: number, j: number) => angleBetween(d[i], d[j]);
  const tet = ligandDirections(4, 0);
  assert.ok(Math.abs(ang(tet, 0, 1) - 109.47) < 0.05);
  assert.ok(Math.abs(ang(tet, 2, 3) - 109.47) < 0.05);
  const tp = ligandDirections(3, 0);
  assert.ok(Math.abs(ang(tp, 0, 1) - 120) < 1e-6);
  assert.equal(ligandDirections(2, 0).length, 2);
  assert.ok(Math.abs(ang(ligandDirections(2, 0), 0, 1) - 180) < 1e-6);
  const sq = ligandDirections(4, 2);
  assert.ok(Math.abs(ang(sq, 0, 2) - 90) < 1e-6);
  assert.ok(Math.abs(ang(sq, 0, 1) - 180) < 1e-6);
  const tshape = ligandDirections(3, 2);
  assert.ok(Math.abs(ang(tshape, 0, 1) - 180) < 1e-6);
});

test("rozmístění: úhly a délky odpovídají geometrii", () => {
  const ch4 = buildPreset("ch4");
  for (const h of [2, 3, 4, 5]) {
    const l = Math.hypot(...vec(posOf(ch4, 1), posOf(ch4, h)));
    assert.ok(Math.abs(l - bondLength("C", "H", 1)) < 1e-9);
  }
  assert.ok(Math.abs(angleBetween(vec(posOf(ch4, 1), posOf(ch4, 2)), vec(posOf(ch4, 1), posOf(ch4, 3))) - 109.47) < 0.05);

  const co2 = buildPreset("co2");
  assert.ok(Math.abs(angleBetween(vec(posOf(co2, 1), posOf(co2, 2)), vec(posOf(co2, 1), posOf(co2, 3))) - 180) < 1e-6);

  const nh3 = buildPreset("nh3");
  const hn = angleBetween(vec(posOf(nh3, 1), posOf(nh3, 2)), vec(posOf(nh3, 1), posOf(nh3, 3)));
  assert.ok(hn > 100 && hn < 112);
});

test("rozmístění: ethen je rovinný, ethyn přímý", () => {
  const e = buildPreset("c2h4");
  const p = e.atoms.map((a) => a.pos);
  const n = (() => {
    const a = vec(p[0], p[1]);
    const b = vec(p[0], p[2]);
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] as Vec3;
  })();
  const nl = Math.hypot(...n);
  for (let i = 3; i < p.length; i++) {
    const v = vec(p[0], p[i]);
    const d = (v[0] * n[0] + v[1] * n[1] + v[2] * n[2]) / nl;
    assert.ok(Math.abs(d) < 1e-6, `atom ${i} mimo rovinu: ${d}`);
  }
  const a = buildPreset("c2h2");
  const line = angleBetween(vec(a.atoms[0].pos, a.atoms[2].pos), vec(a.atoms[0].pos, a.atoms[1].pos));
  assert.ok(Math.abs(line - 180) < 1e-6);
  // vazba C≡C je kratší než C-C
  assert.ok(bondLength("C", "C", 3) < bondLength("C", "C", 2) && bondLength("C", "C", 2) < bondLength("C", "C", 1));
});

test("charakter vazby podle elektronegativity", () => {
  assert.equal(bondKind("H", "H").kind, "nonpolar");
  assert.equal(bondKind("C", "H").kind, "nonpolar"); // 0,35
  assert.equal(bondKind("H", "Cl").kind, "polar");
  assert.equal(bondKind("O", "H").kind, "polar");
  assert.equal(bondKind("Na", "Cl").kind, "ionic");
  assert.equal(bondKind("He", "H").kind, "unknown");
});

test("úkoly se dají splnit odpovídajícími hotovými molekulami", () => {
  for (const ch of CHALLENGES) {
    const m = buildPreset(ch.id);
    const r = checkChallenge(m, ch);
    assert.ok(r.ok, `${ch.id}: ${r.missing.join(",")}`);
  }
  // špatná molekula neprojde
  const bad = checkChallenge(buildPreset("co2"), CHALLENGES.find((c) => c.id === "h2o")!);
  assert.equal(bad.ok, false);
  assert.ok(bad.missing.includes("formula"));
});
