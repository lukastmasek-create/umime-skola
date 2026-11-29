import { geometries, hillFormula, layoutMolecule, validate, type BondOrder, type Molecule, type ShapeId } from "./chem";

type PresetSpec = {
  id: string;
  name: string;
  atoms: string[];
  bonds: [number, number, BondOrder][];
};

export const PRESET_SPECS: PresetSpec[] = [
  { id: "h2o", name: "Voda", atoms: ["O", "H", "H"], bonds: [[0, 1, 1], [0, 2, 1]] },
  { id: "co2", name: "Oxid uhličitý", atoms: ["C", "O", "O"], bonds: [[0, 1, 2], [0, 2, 2]] },
  { id: "ch4", name: "Methan", atoms: ["C", "H", "H", "H", "H"], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
  { id: "nh3", name: "Amoniak", atoms: ["N", "H", "H", "H"], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] },
  { id: "o2", name: "Kyslík", atoms: ["O", "O"], bonds: [[0, 1, 2]] },
  { id: "n2", name: "Dusík", atoms: ["N", "N"], bonds: [[0, 1, 3]] },
  { id: "c2h4", name: "Ethen", atoms: ["C", "C", "H", "H", "H", "H"], bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]] },
  { id: "c2h2", name: "Ethyn (acetylen)", atoms: ["C", "C", "H", "H"], bonds: [[0, 1, 3], [0, 2, 1], [1, 3, 1]] },
  { id: "hcl", name: "Chlorovodík", atoms: ["H", "Cl"], bonds: [[0, 1, 1]] },
  { id: "nacl", name: "Chlorid sodný (iontový)", atoms: ["Na", "Cl"], bonds: [[0, 1, 1]] },
];

export function buildPreset(id: string): Molecule {
  const spec = PRESET_SPECS.find((p) => p.id === id);
  if (!spec) return { atoms: [], bonds: [] };
  const mol: Molecule = {
    atoms: spec.atoms.map((symbol, i) => ({ id: i + 1, symbol, pos: [0, 0, 0] })),
    bonds: spec.bonds.map(([a, b, order]) => ({ a: a + 1, b: b + 1, order })),
  };
  const pos = layoutMolecule(mol);
  return { ...mol, atoms: mol.atoms.map((a) => ({ ...a, pos: pos.get(a.id) ?? a.pos })) };
}

export type Challenge = {
  id: string;
  formula: string; // Hillův zápis
  shape?: ShapeId;
  bond?: { a: string; b: string; order: BondOrder };
};

export const CHALLENGES: Challenge[] = [
  { id: "h2o", formula: "H2O", shape: "bent" },
  { id: "co2", formula: "CO2", shape: "linear", bond: { a: "C", b: "O", order: 2 } },
  { id: "ch4", formula: "CH4", shape: "tetrahedral" },
  { id: "nh3", formula: "H3N", shape: "trigonal-pyramidal" },
  { id: "n2", formula: "N2", bond: { a: "N", b: "N", order: 3 } },
  { id: "o2", formula: "O2", bond: { a: "O", b: "O", order: 2 } },
  { id: "c2h4", formula: "C2H4", shape: "trigonal-planar", bond: { a: "C", b: "C", order: 2 } },
  { id: "c2h2", formula: "C2H2", shape: "linear", bond: { a: "C", b: "C", order: 3 } },
  { id: "hcl", formula: "ClH" },
  { id: "nacl", formula: "ClNa" },
];

export type ChallengeResult = { ok: boolean; missing: ("valid" | "formula" | "shape" | "bond")[] };

export function checkChallenge(mol: Molecule, ch: Challenge): ChallengeResult {
  const missing: ChallengeResult["missing"] = [];
  if (!validate(mol).complete) missing.push("valid");
  if (hillFormula(mol) !== ch.formula) missing.push("formula");
  if (ch.shape) {
    const g = geometries(mol)[0];
    if (!g || g.shape !== ch.shape) missing.push("shape");
  }
  if (ch.bond) {
    const { a, b, order } = ch.bond;
    const found = mol.bonds.some((x) => {
      const sa = mol.atoms.find((m) => m.id === x.a)?.symbol;
      const sb = mol.atoms.find((m) => m.id === x.b)?.symbol;
      return x.order === order && ((sa === a && sb === b) || (sa === b && sb === a));
    });
    if (!found) missing.push("bond");
  }
  return { ok: missing.length === 0, missing };
}
