// Čistý model příhradového mostu: materiály, konstrukce a řešič přímou metodou tuhosti.
// Souřadnice jsou v metrech, osa y míří nahoru, síly v newtonech.
// Kladná osová síla prvku = tah, záporná = tlak.

export const G = 9.81;

export type MaterialId = "wood" | "steel" | "cable" | "road";

export interface Material {
  id: MaterialId;
  /** Cena za metr. */
  costPerM: number;
  /** Hmotnost za metr (kg). */
  massPerM: number;
  /** Průřez (m²). */
  area: number;
  /** Modul pružnosti (Pa). */
  E: number;
  /** Kvadratický moment průřezu (m⁴), jen pro vzpěr v tlaku. */
  I: number;
  /** Únosnost v tahu včetně spojů (N). */
  tensionCap: number;
  /** Lano nese jen tah. */
  tensionOnly: boolean;
  /** Nejdelší dovolený prvek (m). */
  maxLength: number;
  /** Vozovka: po ní jede vozidlo. */
  deck: boolean;
  color: string;
}

export const MATERIALS: Record<MaterialId, Material> = {
  wood: { id: "wood", costPerM: 100, massPerM: 6, area: 0.01, E: 10e9, I: 8.3e-6, tensionCap: 40000, tensionOnly: false, maxLength: 6, deck: false, color: "#c8884a" },
  steel: { id: "steel", costPerM: 300, massPerM: 31, area: 0.004, E: 200e9, I: 6e-6, tensionCap: 200000, tensionOnly: false, maxLength: 10, deck: false, color: "#9fb4c8" },
  cable: { id: "cable", costPerM: 120, massPerM: 6, area: 0.0008, E: 160e9, I: 0, tensionCap: 150000, tensionOnly: true, maxLength: 60, deck: false, color: "#d9d3c0" },
  road: { id: "road", costPerM: 150, massPerM: 120, area: 0.006, E: 30e9, I: 2e-5, tensionCap: 150000, tensionOnly: false, maxLength: 6, deck: true, color: "#6d6a7c" },
};

export const MATERIAL_IDS = Object.keys(MATERIALS) as MaterialId[];

export type SupportKind = "pin" | "roller";

export interface BridgeNode {
  id: number;
  x: number;
  y: number;
  support?: SupportKind;
  /** Cena podpory, kterou hráč zaplatil (0 u břehů). */
  supportCost?: number;
  /** Pevný bod z úrovně, nejde smazat. */
  locked?: boolean;
}

export interface BridgeMember {
  id: number;
  a: number;
  b: number;
  mat: MaterialId;
}

export interface BridgeDesign {
  nodes: BridgeNode[];
  members: BridgeMember[];
  nextId: number;
}

export interface Load {
  node: number;
  fx: number;
  fy: number;
}

export function nodeById(d: BridgeDesign, id: number): BridgeNode | undefined {
  return d.nodes.find((n) => n.id === id);
}

export function memberLength(d: BridgeDesign, m: BridgeMember): number {
  const a = nodeById(d, m.a);
  const b = nodeById(d, m.b);
  if (!a || !b) return 0;
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function memberMass(d: BridgeDesign, m: BridgeMember): number {
  return memberLength(d, m) * MATERIALS[m.mat].massPerM;
}

export function totalMass(d: BridgeDesign): number {
  return d.members.reduce((s, m) => s + memberMass(d, m), 0);
}

/** Únosnost v tlaku: menší z pevnosti a Eulerovy kritické síly (štíhlé pruty se vzpírají). Lano netlačí. */
export function compressionCapacity(mat: Material, length: number): number {
  if (mat.tensionOnly) return 0;
  if (length <= 0) return mat.tensionCap;
  const euler = (Math.PI * Math.PI * mat.E * mat.I) / (length * length);
  return Math.min(mat.tensionCap, euler);
}

export interface Analysis {
  /** false = konstrukce se chová jako mechanismus (je pohyblivá). */
  stable: boolean;
  /** Uzly, které nejsou správně uchycené. */
  unstableNodes: number[];
  /** Osová síla podle indexu prvku (N, + tah, − tlak). */
  force: number[];
  /** Únosnost podle indexu prvku pro daný směr zatížení (N). */
  capacity: number[];
  /** Využití |F| / únosnost; > 1 = prvek povolí. */
  util: number[];
  /** Povolené lano (netlačí), podle indexu prvku. */
  slack: boolean[];
  /** Posuny uzlů (m), podle indexu v design.nodes. */
  disp: Array<[number, number]>;
}

/** Soustavu A x = b vyřeší Gaussovou eliminací; vrátí také indexy neřešitelných (singulárních) neznámých. */
export function solveLinear(A: number[][], b: number[]): { x: number[]; singular: number[] } {
  const n = b.length;
  const singular: number[] = [];
  let maxDiag = 0;
  for (let i = 0; i < n; i++) maxDiag = Math.max(maxDiag, Math.abs(A[i][i]));
  const eps = Math.max(maxDiag, 1) * 1e-10;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < eps) {
      singular.push(c);
      A[c][c] = 1e30; // neznámá zůstane nulová
      b[c] = 0;
      for (let r = 0; r < n; r++) if (r !== c) A[r][c] = 0;
      continue;
    }
    if (p !== c) {
      [A[p], A[c]] = [A[c], A[p]];
      [b[p], b[c]] = [b[c], b[p]];
    }
    for (let r = c + 1; r < n; r++) {
      const f = A[r][c] / A[c][c];
      if (f === 0) continue;
      for (let k = c; k < n; k++) A[r][k] -= f * A[c][k];
      b[r] -= f * b[c];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = b[r];
    for (let k = r + 1; k < n; k++) s -= A[r][k] * x[k];
    x[r] = s / A[r][r];
  }
  return { x, singular };
}

/**
 * Statická analýza příhradoviny. Vlastní tíha prvků se rozdělí do koncových uzlů, `loads` jsou
 * další síly (kolo vozidla). Lana, která by byla v tlaku, se vyřadí a výpočet se opakuje.
 */
export function analyze(design: BridgeDesign, loads: Load[] = []): Analysis {
  const nodes = design.nodes;
  const idx = new Map<number, number>();
  nodes.forEach((n, i) => idx.set(n.id, i));
  const nM = design.members.length;
  const active = design.members.map(() => true);
  const force = new Array<number>(nM).fill(0);
  const slack = new Array<boolean>(nM).fill(false);
  const lens = design.members.map((m) => memberLength(design, m));

  // Zatížení uzlů: vlastní tíha + vnější síly.
  const fx = new Array<number>(nodes.length).fill(0);
  const fy = new Array<number>(nodes.length).fill(0);
  design.members.forEach((m, i) => {
    const w = (lens[i] * MATERIALS[m.mat].massPerM * G) / 2;
    const ia = idx.get(m.a);
    const ib = idx.get(m.b);
    if (ia !== undefined) fy[ia] -= w;
    if (ib !== undefined) fy[ib] -= w;
  });
  for (const l of loads) {
    const i = idx.get(l.node);
    if (i === undefined) continue;
    fx[i] += l.fx;
    fy[i] += l.fy;
  }

  let singularNodes = new Set<number>();
  let disp: Array<[number, number]> = nodes.map(() => [0, 0]);

  for (let iter = 0; iter < 16; iter++) {
    const nd = nodes.length * 2;
    const K: number[][] = Array.from({ length: nd }, () => new Array<number>(nd).fill(0));
    const used = new Array<boolean>(nodes.length).fill(false);
    design.members.forEach((m, i) => {
      if (!active[i]) return;
      const ia = idx.get(m.a);
      const ib = idx.get(m.b);
      if (ia === undefined || ib === undefined || lens[i] <= 1e-9) return;
      const a = nodes[ia];
      const b = nodes[ib];
      const mat = MATERIALS[m.mat];
      const c = (b.x - a.x) / lens[i];
      const s = (b.y - a.y) / lens[i];
      const k = (mat.E * mat.area) / lens[i];
      const blk = [
        [c * c, c * s],
        [c * s, s * s],
      ];
      const dofs = [2 * ia, 2 * ia + 1, 2 * ib, 2 * ib + 1];
      for (let p = 0; p < 4; p++) {
        for (let q = 0; q < 4; q++) {
          const sign = (p < 2) === (q < 2) ? 1 : -1;
          K[dofs[p]][dofs[q]] += sign * k * blk[p % 2][q % 2];
        }
      }
      used[ia] = used[ib] = true;
    });
    // Okrajové podmínky: pevná podpora zadrží x i y, posuvná jen y. Nepoužité uzly se zafixují.
    const fixed = new Array<boolean>(nd).fill(false);
    nodes.forEach((n, i) => {
      if (!used[i] || n.support === "pin") fixed[2 * i] = true;
      if (!used[i] || n.support) fixed[2 * i + 1] = true;
    });
    const free: number[] = [];
    for (let d = 0; d < nd; d++) if (!fixed[d]) free.push(d);
    const A = free.map((r) => free.map((c) => K[r][c]));
    const b = free.map((d) => (d % 2 === 0 ? fx[(d / 2) | 0] : fy[(d / 2) | 0]));
    const { x, singular } = solveLinear(A, b);
    const u = new Array<number>(nd).fill(0);
    free.forEach((d, i) => (u[d] = x[i]));
    singularNodes = new Set(singular.map((i) => (free[i] / 2) | 0));
    disp = nodes.map((_, i) => [u[2 * i], u[2 * i + 1]] as [number, number]);

    let changed = false;
    design.members.forEach((m, i) => {
      if (!active[i]) {
        force[i] = 0;
        return;
      }
      const ia = idx.get(m.a);
      const ib = idx.get(m.b);
      if (ia === undefined || ib === undefined || lens[i] <= 1e-9) return;
      const mat = MATERIALS[m.mat];
      const c = (nodes[ib].x - nodes[ia].x) / lens[i];
      const s = (nodes[ib].y - nodes[ia].y) / lens[i];
      const elong = (u[2 * ib] - u[2 * ia]) * c + (u[2 * ib + 1] - u[2 * ia + 1]) * s;
      force[i] = ((mat.E * mat.area) / lens[i]) * elong;
      if (mat.tensionOnly && force[i] < -1e-6) {
        active[i] = false;
        slack[i] = true;
        force[i] = 0;
        changed = true;
      }
    });
    if (!changed) break;
  }

  const capacity = design.members.map((m, i) => {
    const mat = MATERIALS[m.mat];
    return force[i] >= 0 ? mat.tensionCap : compressionCapacity(mat, lens[i]);
  });
  const util = design.members.map((_, i) => {
    if (slack[i]) return 0;
    const cap = capacity[i];
    if (cap <= 0) return Math.abs(force[i]) > 1e-6 ? Infinity : 0;
    return Math.abs(force[i]) / cap;
  });
  return {
    stable: singularNodes.size === 0,
    unstableNodes: [...singularNodes].map((i) => nodes[i].id),
    force,
    capacity,
    util,
    slack,
    disp,
  };
}

/** Přehled statické určitosti: m + r ≥ 2j je nutná podmínka tuhosti příhradoviny. */
export function rigidityCount(d: BridgeDesign): { members: number; reactions: number; joints: number; enough: boolean } {
  const joints = new Set<number>();
  for (const m of d.members) {
    joints.add(m.a);
    joints.add(m.b);
  }
  let reactions = 0;
  for (const n of d.nodes) if (n.support && joints.has(n.id)) reactions += n.support === "pin" ? 2 : 1;
  const members = d.members.length;
  return { members, reactions, joints: joints.size, enough: members + reactions >= 2 * joints.size };
}
