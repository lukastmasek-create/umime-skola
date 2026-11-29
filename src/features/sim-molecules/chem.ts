// Čistá logika zjednodušeného modelu molekul: vazebnost (valence), sumární vzorec podle Hillova systému,
// geometrie podle VSEPR a rozmístění atomů v prostoru. Bez závislosti na three ani Reactu, takže jde testovat v node.
import { getElement, type Element } from "./elements";
import { MSG } from "./text";

export type Vec3 = [number, number, number];
export type Atom = { id: number; symbol: string; pos: Vec3 };
export type BondOrder = 1 | 2 | 3;
export type Bond = { a: number; b: number; order: BondOrder };
export type Molecule = { atoms: Atom[]; bonds: Bond[] };

export const BOND_SCALE = 1.5;

// ---------- grafové pomocné funkce ----------

export function atomById(mol: Molecule, id: number): Atom | undefined {
  return mol.atoms.find((a) => a.id === id);
}

export function bondBetween(mol: Molecule, a: number, b: number): Bond | undefined {
  return mol.bonds.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
}

export function neighborIds(mol: Molecule, id: number): number[] {
  const out: number[] = [];
  for (const b of mol.bonds) {
    if (b.a === id) out.push(b.b);
    else if (b.b === id) out.push(b.a);
  }
  return out;
}

/** Součet řádů vazeb atomu (= počet sdílených elektronových párů). */
export function bondOrderSum(mol: Molecule, id: number): number {
  let sum = 0;
  for (const b of mol.bonds) if (b.a === id || b.b === id) sum += b.order;
  return sum;
}

export function components(mol: Molecule): number[][] {
  const seen = new Set<number>();
  const result: number[][] = [];
  for (const a of mol.atoms) {
    if (seen.has(a.id)) continue;
    const comp: number[] = [];
    const queue = [a.id];
    seen.add(a.id);
    while (queue.length) {
      const cur = queue.shift()!;
      comp.push(cur);
      for (const n of neighborIds(mol, cur)) {
        if (!seen.has(n)) {
          seen.add(n);
          queue.push(n);
        }
      }
    }
    result.push(comp);
  }
  return result;
}

// ---------- validace vazebnosti ----------

export type AtomStatus = "ok" | "open" | "over" | "odd";
export type AtomCheck = { id: number; symbol: string; used: number; status: AtomStatus; message: string };
export type Validation = {
  atoms: AtomCheck[];
  connected: boolean;
  /** Všechny atomy mají povolenou vazebnost a molekula je jediný celek. */
  complete: boolean;
  problems: string[];
};

export function checkAtom(el: Element, used: number, alone: boolean): { status: AtomStatus; message: string } {
  const max = Math.max(...el.valences);
  const positive = el.valences.filter((v) => v > 0);
  if (el.valences.length === 1 && el.valences[0] === 0) {
    return used === 0 ? { status: "ok", message: MSG.noble(el.name, el.symbol) } : { status: "over", message: MSG.nobleBonded(el.name, el.symbol) };
  }
  if (el.valences.includes(used)) return { status: "ok", message: MSG.ok(el.name, el.symbol, used) };
  const min = Math.min(...positive);
  if (used > max) return { status: "over", message: MSG.over(el.name, el.symbol, used, el.valences) };
  if (used < min) return { status: "open", message: alone && used === 0 ? MSG.lonely(el.name, el.symbol, el.valences) : MSG.open(el.name, el.symbol, used, min) };
  return { status: "odd", message: MSG.odd(el.name, el.symbol, used, el.valences) };
}

export function validate(mol: Molecule): Validation {
  const atoms: AtomCheck[] = mol.atoms.map((a) => {
    const el = getElement(a.symbol);
    const used = bondOrderSum(mol, a.id);
    const r = checkAtom(el, used, mol.atoms.length === 1);
    return { id: a.id, symbol: a.symbol, used, status: r.status, message: r.message };
  });
  const comps = components(mol);
  const connected = comps.length <= 1;
  const problems = atoms.filter((x) => x.status !== "ok").map((x) => x.message);
  if (!connected) problems.push(MSG.disconnected(comps.length));
  return { atoms, connected, complete: mol.atoms.length > 0 && connected && atoms.every((x) => x.status === "ok"), problems };
}

// ---------- charakter vazby ----------

export type BondKind = "nonpolar" | "polar" | "ionic" | "unknown";
export function bondKind(symbolA: string, symbolB: string): { kind: BondKind; delta: number | null } {
  const a = getElement(symbolA).en;
  const b = getElement(symbolB).en;
  if (a == null || b == null) return { kind: "unknown", delta: null };
  const delta = Math.round(Math.abs(a - b) * 100) / 100;
  if (delta < 0.4) return { kind: "nonpolar", delta };
  if (delta < 1.7) return { kind: "polar", delta };
  return { kind: "ionic", delta };
}

// ---------- vzorec (Hillův systém) ----------

export type FormulaPart = { symbol: string; count: number };

/** Hillův systém: s uhlíkem nejdřív C, pak H, ostatní abecedně; bez uhlíku všechny prvky abecedně (včetně H). */
export function hillParts(mol: Molecule): FormulaPart[] {
  const counts = new Map<string, number>();
  for (const a of mol.atoms) counts.set(a.symbol, (counts.get(a.symbol) ?? 0) + 1);
  const symbols = [...counts.keys()];
  const hasC = counts.has("C");
  const rest = symbols.filter((s) => !(hasC && (s === "C" || s === "H"))).sort((x, y) => x.localeCompare(y, "en"));
  const ordered = hasC ? ["C", ...(counts.has("H") ? ["H"] : []), ...rest] : rest;
  return ordered.map((symbol) => ({ symbol, count: counts.get(symbol)! }));
}

export function hillFormula(mol: Molecule): string {
  return hillParts(mol).map((p) => p.symbol + (p.count > 1 ? String(p.count) : "")).join("");
}

export function molarMass(mol: Molecule): number {
  return Math.round(mol.atoms.reduce((s, a) => s + getElement(a.symbol).mass, 0) * 1000) / 1000;
}

// ---------- VSEPR ----------

export type ShapeId =
  | "none"
  | "diatomic"
  | "linear"
  | "bent"
  | "trigonal-planar"
  | "trigonal-pyramidal"
  | "tetrahedral"
  | "t-shaped"
  | "seesaw"
  | "square-planar"
  | "trigonal-bipyramidal"
  | "square-pyramidal"
  | "octahedral";

export type Geometry = {
  atomId: number;
  symbol: string;
  neighbors: number;
  lonePairs: number;
  steric: number;
  shape: ShapeId;
  /** Zda jsou vstupy v rozsahu modelu (hlavní skupiny, celé páry elektronů). */
  reliable: boolean;
  note: string;
};

export function lonePairsOf(mol: Molecule, id: number): { lonePairs: number; reliable: boolean; reason?: string } {
  const atom = atomById(mol, id);
  if (!atom) return { lonePairs: 0, reliable: false };
  const el = getElement(atom.symbol);
  const used = bondOrderSum(mol, id);
  if (el.ve == null) return { lonePairs: 0, reliable: false, reason: MSG.vseprTransition(el.name) };
  const free = el.ve - used;
  if (free < 0) return { lonePairs: 0, reliable: false, reason: MSG.vseprTooMany(el.name, used, el.ve) };
  if (free % 2 !== 0) return { lonePairs: Math.floor(free / 2), reliable: false, reason: MSG.vseprRadical(el.name, free) };
  return { lonePairs: free / 2, reliable: true };
}

const SHAPE_TABLE: Record<string, ShapeId> = {
  "2,0": "linear",
  "2,1": "bent",
  "2,2": "bent",
  "2,3": "linear",
  "3,0": "trigonal-planar",
  "3,1": "trigonal-pyramidal",
  "3,2": "t-shaped",
  "4,0": "tetrahedral",
  "4,1": "seesaw",
  "4,2": "square-planar",
  "5,0": "trigonal-bipyramidal",
  "5,1": "square-pyramidal",
  "6,0": "octahedral",
};

export function shapeFor(neighbors: number, lonePairs: number): ShapeId {
  if (neighbors === 0) return "none";
  if (neighbors === 1) return "diatomic";
  return SHAPE_TABLE[`${neighbors},${lonePairs}`] ?? "none";
}

export function geometryOf(mol: Molecule, id: number): Geometry | null {
  const atom = atomById(mol, id);
  if (!atom) return null;
  const neighbors = neighborIds(mol, id).length;
  const lp = lonePairsOf(mol, id);
  const steric = neighbors + lp.lonePairs;
  let shape = shapeFor(neighbors, lp.lonePairs);
  let reliable = lp.reliable;
  let note = lp.reason ?? "";
  if (neighbors >= 2 && shape === "none") {
    reliable = false;
    note = note || MSG.vseprOutOfRange(steric);
  }
  if (neighbors >= 2 && neighbors + lp.lonePairs > 6) {
    shape = "none";
    reliable = false;
  }
  return { atomId: id, symbol: atom.symbol, neighbors, lonePairs: lp.lonePairs, steric, shape, reliable, note };
}

/** Geometrie všech atomů, které mají aspoň dva sousedy (u dvouatomové molekuly jedna položka). Hlavní (centrální) atom první. */
export function geometries(mol: Molecule): Geometry[] {
  const list: Geometry[] = [];
  for (const a of mol.atoms) {
    const g = geometryOf(mol, a.id);
    if (g && g.neighbors >= 2) list.push(g);
  }
  list.sort((x, y) => {
    if (y.neighbors !== x.neighbors) return y.neighbors - x.neighbors;
    return (getElement(x.symbol).en ?? 9) - (getElement(y.symbol).en ?? 9);
  });
  if (list.length === 0 && mol.atoms.length === 2 && mol.bonds.length === 1) {
    const g = geometryOf(mol, mol.atoms[0].id);
    if (g) list.push(g);
  }
  return list;
}

// ---------- vektory a ideální směry ----------

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: Vec3): Vec3 => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

export function rotateAbout(v: Vec3, axis: Vec3, angle: number): Vec3 {
  const k = norm(axis);
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const kv = cross(k, v);
  const kd = dot(k, v) * (1 - c);
  return [v[0] * c + kv[0] * s + k[0] * kd, v[1] * c + kv[1] * s + k[1] * kd, v[2] * c + kv[2] * s + k[2] * kd];
}

function alignRotation(from: Vec3, to: Vec3): (v: Vec3) => Vec3 {
  const a = norm(from);
  const b = norm(to);
  const d = dot(a, b);
  if (d > 0.999999) return (v) => v;
  if (d < -0.999999) {
    const helper: Vec3 = Math.abs(a[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    const axis = norm(cross(a, helper));
    return (v) => rotateAbout(v, axis, Math.PI);
  }
  const axis = norm(cross(a, b));
  const angle = Math.acos(Math.max(-1, Math.min(1, d)));
  return (v) => rotateAbout(v, axis, angle);
}

const TET = Math.sqrt(8) / 3;
const BASIS: Record<number, Vec3[]> = {
  2: [[0, 0, 1], [0, 0, -1]],
  3: [[0, 0, 1], [Math.sin((2 * Math.PI) / 3), 0, Math.cos((2 * Math.PI) / 3)], [-Math.sin((2 * Math.PI) / 3), 0, Math.cos((2 * Math.PI) / 3)]],
  4: [[0, 0, 1], [TET, 0, -1 / 3], [-TET / 2, (TET * Math.sqrt(3)) / 2, -1 / 3], [-TET / 2, -(TET * Math.sqrt(3)) / 2, -1 / 3]],
  5: [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-0.5, Math.sqrt(3) / 2, 0], [-0.5, -Math.sqrt(3) / 2, 0]],
  6: [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]],
};
// Které směry elektronové geometrie zabírají volné páry (u bipyramidy ekvatoriální, u oktaedru protilehlé).
const LONE_SLOTS: Record<number, number[][]> = {
  3: [[2], [1, 2]],
  4: [[3], [2, 3], [1, 2, 3]],
  5: [[2], [2, 3], [2, 3, 4]],
  6: [[1], [0, 1]],
};

/** Ideální směry vazeb (jednotkové vektory) pro daný počet sousedů a volných párů. První směr je vždy první soused. */
export function ligandDirections(neighbors: number, lonePairs: number): Vec3[] {
  const steric = neighbors + lonePairs;
  if (neighbors <= 0) return [];
  if (neighbors === 1) return [[0, 0, 1]];
  const basis = BASIS[Math.min(6, Math.max(2, steric))];
  if (!basis || steric > 6) return fibonacciDirs(neighbors);
  const removed = lonePairs > 0 ? (LONE_SLOTS[steric]?.[lonePairs - 1] ?? []) : [];
  const dirs = basis.filter((_, i) => !removed.includes(i));
  return dirs.length === neighbors ? dirs : fibonacciDirs(neighbors);
}

function fibonacciDirs(n: number): Vec3[] {
  const out: Vec3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = n === 1 ? 1 : 1 - (2 * i) / (n - 1);
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    out.push([Math.cos(golden * i) * r, y, Math.sin(golden * i) * r]);
  }
  return out;
}

export function angleBetween(a: Vec3, b: Vec3): number {
  return (Math.acos(Math.max(-1, Math.min(1, dot(norm(a), norm(b))))) * 180) / Math.PI;
}

// ---------- rozmístění v prostoru ----------

export function bondLength(symbolA: string, symbolB: string, order: BondOrder): number {
  const base = (getElement(symbolA).radius + getElement(symbolB).radius) / 100;
  const factor = order === 1 ? 1 : order === 2 ? 0.88 : 0.8;
  return base * factor * BOND_SCALE;
}

/**
 * Rozmístí atomy podle ideálních směrů VSEPR: z kořene (atom s nejvíce sousedy) se prochází do šířky,
 * každý soused se položí do jednoho ze směrů atomu. U dvojných vazeb je rovina sousedů srovnaná s rovinou rodiče,
 * u jednoduchých vazeb mezi čtyřstěny je pootočení do střídavé konformace. Cykly se zavírají jen vizuálně.
 */
export function layoutMolecule(mol: Molecule): Map<number, Vec3> {
  const pos = new Map<number, Vec3>();
  let offsetX = 0;
  const comps = components(mol);
  for (const comp of comps) {
    const local = layoutComponent(mol, comp);
    let minX = Infinity;
    let maxX = -Infinity;
    for (const p of local.values()) {
      minX = Math.min(minX, p[0]);
      maxX = Math.max(maxX, p[0]);
    }
    const shift = offsetX - minX;
    for (const [id, p] of local) pos.set(id, [p[0] + shift, p[1], p[2]]);
    offsetX += maxX - minX + 3.2;
  }
  // vystředit
  const all = [...pos.values()];
  if (all.length) {
    const c = scale(all.reduce((s, p) => add(s, p), [0, 0, 0] as Vec3), 1 / all.length);
    for (const [id, p] of pos) pos.set(id, sub(p, c));
  }
  return pos;
}

function layoutComponent(mol: Molecule, comp: number[]): Map<number, Vec3> {
  const pos = new Map<number, Vec3>();
  const root = [...comp].sort((x, y) => {
    const dx = neighborIds(mol, x).length;
    const dy = neighborIds(mol, y).length;
    if (dy !== dx) return dy - dx;
    return (getElement(atomById(mol, x)!.symbol).en ?? 9) - (getElement(atomById(mol, y)!.symbol).en ?? 9);
  })[0];
  const parent = new Map<number, number | null>([[root, null]]);
  const dirFromParent = new Map<number, Vec3>();
  const ref = new Map<number, Vec3 | null>(); // referenční směr: od rodiče k jinému jeho sousedovi
  pos.set(root, [0, 0, 0]);

  const queue = [root];
  while (queue.length) {
    const cur = queue.shift()!;
    const curAtom = atomById(mol, cur)!;
    const nbrs = neighborIds(mol, cur);
    const lp = lonePairsOf(mol, cur).lonePairs;
    const par = parent.get(cur) ?? null;
    const children = nbrs
      .filter((n) => n !== par && !parent.has(n))
      .sort((x, y) => {
        const bx = bondBetween(mol, cur, x)!.order;
        const by = bondBetween(mol, cur, y)!.order;
        if (by !== bx) return by - bx;
        return getElement(atomById(mol, y)!.symbol).z - getElement(atomById(mol, x)!.symbol).z;
      });
    const rest = nbrs.filter((n) => n !== par && !children.includes(n));
    const ordered = [...(par != null ? [par] : []), ...children, ...rest];
    let dirs = ligandDirections(ordered.length, lp);
    let back: Vec3 | null = null;
    if (par != null) {
      back = scale(dirFromParent.get(cur)!, -1);
      const rot = alignRotation(dirs[0], back);
      dirs = dirs.map(rot);
      const r = ref.get(cur);
      if (r && dirs.length > 1) {
        const u = back;
        const proj = (v: Vec3) => norm(sub(v, scale(u, dot(v, u))));
        const a = proj(dirs[1]);
        const b = proj(r);
        if (len(a) > 0.5 && len(b) > 0.5) {
          let ang = Math.atan2(dot(cross(a, b), u), dot(a, b));
          const bo = bondBetween(mol, cur, par)!.order;
          const sp3Here = ordered.length + lp >= 4;
          const sp3There = neighborIds(mol, par).length + lonePairsOf(mol, par).lonePairs >= 4;
          if (bo === 1 && sp3Here && sp3There) ang += Math.PI / 3;
          dirs = dirs.map((d) => rotateAbout(d, u, ang));
        }
      }
    }
    ordered.forEach((n, i) => {
      if (!children.includes(n)) return;
      const d = norm(dirs[i] ?? [0, 0, 1]);
      const bond = bondBetween(mol, cur, n)!;
      pos.set(n, add(pos.get(cur)!, scale(d, bondLength(curAtom.symbol, atomById(mol, n)!.symbol, bond.order))));
      parent.set(n, cur);
      dirFromParent.set(n, d);
      let r: Vec3 | null = back;
      if (par == null && dirs.length > 1) r = norm(dirs[i === 0 ? 1 : 0]);
      ref.set(n, r);
      queue.push(n);
    });
  }
  for (const id of comp) if (!pos.has(id)) pos.set(id, [0, 0, 0]);
  return pos;
}
