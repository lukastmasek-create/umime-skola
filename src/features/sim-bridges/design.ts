import {
  MATERIALS,
  MATERIAL_IDS,
  memberLength,
  nodeById,
  type BridgeDesign,
  type BridgeMember,
  type BridgeNode,
  type MaterialId,
} from "./engine";
import type { Level } from "./levels";

export const GRID = 0.5;

export function snap(v: number): number {
  return Math.round(v / GRID) * GRID;
}

export function emptyDesign(level: Level): BridgeDesign {
  const nodes: BridgeNode[] = [];
  let id = 1;
  for (const a of level.anchors) {
    if (a.preplaced) nodes.push({ id: id++, x: a.x, y: a.y, support: a.kind, supportCost: a.cost, locked: true });
  }
  return { nodes, members: [], nextId: id };
}

export function findNodeAt(d: BridgeDesign, x: number, y: number, tol = 0.01): BridgeNode | undefined {
  return d.nodes.find((n) => Math.abs(n.x - x) <= tol && Math.abs(n.y - y) <= tol);
}

export function anchorAt(level: Level, x: number, y: number) {
  return level.anchors.find((a) => Math.abs(a.x - x) < 0.01 && Math.abs(a.y - y) < 0.01);
}

export interface EditResult {
  design: BridgeDesign;
  /** Uzel, který vznikl nebo už stál na daném místě. */
  nodeId?: number;
  /** Kód chyby pro text.ts, pokud se úprava nepovedla. */
  error?: "nodeLimit" | "outOfArea" | "inGround";
}

/** Je bod uvnitř skály nebo pod vozovkou na břehu, kam se stavět nesmí? */
function insideGround(level: Level, x: number, y: number): boolean {
  if (anchorAt(level, x, y)) return false;
  return (x < 0 || x > level.span) && y <= 0 ? true : false;
}

export function inBuildArea(level: Level, x: number, y: number): boolean {
  return x >= -0.01 && x <= level.span + 0.01 && y >= -level.depth && y <= 14;
}

export function addNodeAt(d: BridgeDesign, level: Level, x: number, y: number): EditResult {
  x = snap(x);
  y = snap(y);
  const existing = findNodeAt(d, x, y);
  if (existing) return { design: d, nodeId: existing.id };
  if (!inBuildArea(level, x, y)) return { design: d, error: "outOfArea" };
  if (insideGround(level, x, y)) return { design: d, error: "inGround" };
  if (d.nodes.length >= level.maxNodes) return { design: d, error: "nodeLimit" };
  const anchor = anchorAt(level, x, y);
  // Bod ve skále, který není kotva, je jen volný uzel; kotva přidá podporu.
  const node: BridgeNode = { id: d.nextId, x, y };
  if (anchor) {
    node.support = anchor.kind;
    node.supportCost = anchor.cost;
  }
  return { design: { ...d, nodes: [...d.nodes, node], nextId: d.nextId + 1 }, nodeId: node.id };
}

export interface MemberResult {
  design: BridgeDesign;
  memberId?: number;
  error?: "same" | "duplicate" | "tooLong" | "material" | "tooShort" | "deckSlope";
}

export function addMember(d: BridgeDesign, level: Level, a: number, b: number, mat: MaterialId): MemberResult {
  if (a === b) return { design: d, error: "same" };
  const na = nodeById(d, a);
  const nb = nodeById(d, b);
  if (!na || !nb) return { design: d, error: "same" };
  if (!level.materials.includes(mat)) return { design: d, error: "material" };
  if (d.members.some((m) => (m.a === a && m.b === b) || (m.a === b && m.b === a))) return { design: d, error: "duplicate" };
  const len = Math.hypot(nb.x - na.x, nb.y - na.y);
  if (len < GRID - 1e-9) return { design: d, error: "tooShort" };
  const m = MATERIALS[mat];
  if (len > m.maxLength + 1e-9) return { design: d, error: "tooLong" };
  // Vozovka musí vést zleva doprava, aby se dalo určit, kde je vozidlo.
  if (m.deck && Math.abs(nb.x - na.x) < GRID - 1e-9) return { design: d, error: "deckSlope" };
  const member: BridgeMember = { id: d.nextId, a, b, mat };
  return { design: { ...d, members: [...d.members, member], nextId: d.nextId + 1 }, memberId: member.id };
}

export function removeMember(d: BridgeDesign, id: number): BridgeDesign {
  return { ...d, members: d.members.filter((m) => m.id !== id) };
}

/** Smaže uzel i prvky, které se do něj sbíhají. Pevné body se nemažou. */
export function removeNode(d: BridgeDesign, id: number): BridgeDesign {
  const n = nodeById(d, id);
  if (!n || n.locked) return d;
  return {
    ...d,
    nodes: d.nodes.filter((x) => x.id !== id),
    members: d.members.filter((m) => m.a !== id && m.b !== id),
  };
}

/** Odstraní uzly bez prvků (kromě podpor od začátku), aby nezůstávaly zbytečně. */
export function pruneLooseNodes(d: BridgeDesign): BridgeDesign {
  const used = new Set<number>();
  for (const m of d.members) {
    used.add(m.a);
    used.add(m.b);
  }
  const nodes = d.nodes.filter((n) => n.locked || used.has(n.id));
  return nodes.length === d.nodes.length ? d : { ...d, nodes };
}

export interface CostBreakdown {
  members: number;
  supports: number;
  total: number;
}

export function designCost(d: BridgeDesign): CostBreakdown {
  let members = 0;
  for (const m of d.members) members += memberLength(d, m) * MATERIALS[m.mat].costPerM;
  let supports = 0;
  for (const n of d.nodes) if (n.support && !n.locked) supports += n.supportCost ?? 0;
  return { members: Math.round(members), supports, total: Math.round(members + supports) };
}

export interface DeckCheck {
  ok: boolean;
  /** Souvislá vozovka od břehu k břehu. */
  continuous: boolean;
  /** Seřazené prvky vozovky. */
  deck: BridgeMember[];
}

/** Zkontroluje, jestli vozovka bez mezer spojuje levý a pravý břeh. */
export function checkDeck(d: BridgeDesign, level: Level): DeckCheck {
  const deck = d.members
    .filter((m) => MATERIALS[m.mat].deck)
    .map((m) => ({ m, a: nodeById(d, m.a)!, b: nodeById(d, m.b)! }))
    .map(({ m, a, b }) => ({ m, x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x) }))
    .sort((p, q) => p.x0 - q.x0);
  let x = 0;
  const chain: BridgeMember[] = [];
  for (const s of deck) {
    if (Math.abs(s.x0 - x) < 0.01) {
      chain.push(s.m);
      x = s.x1;
    }
  }
  const continuous = Math.abs(x - level.span) < 0.01;
  return { ok: continuous, continuous, deck: deck.map((s) => s.m) };
}

export { commit, newHistory, redo, undo, HISTORY_LIMIT, type History } from "../sim-common/history";

// ---- Ukládání ----

export const SAVE_VERSION = 1;

export interface SaveData {
  v: number;
  levelId: string;
  design: BridgeDesign;
}

export function serializeDesign(levelId: string, design: BridgeDesign): string {
  const data: SaveData = { v: SAVE_VERSION, levelId, design };
  return JSON.stringify(data);
}

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** Načte uložený návrh a zahodí vše, co nesedí (poškozená nebo cizí data). */
export function parseDesign(raw: string | null, level: Level): BridgeDesign | null {
  if (!raw) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!data || typeof data !== "object") return null;
  const obj = data as Partial<SaveData>;
  if (obj.v !== SAVE_VERSION || obj.levelId !== level.id || !obj.design || typeof obj.design !== "object") return null;
  const { nodes, members } = obj.design as Partial<BridgeDesign>;
  if (!Array.isArray(nodes) || !Array.isArray(members) || nodes.length > level.maxNodes) return null;
  const base = emptyDesign(level);
  const outNodes: BridgeNode[] = [...base.nodes];
  const ids = new Set(outNodes.map((n) => n.id));
  let maxId = base.nextId - 1;
  for (const n of nodes as Partial<BridgeNode>[]) {
    if (!n || !isNum(n.id) || !isNum(n.x) || !isNum(n.y)) return null;
    if (ids.has(n.id)) continue; // pevné body jsou dané úrovní
    const x = snap(n.x);
    const y = snap(n.y);
    if (!inBuildArea(level, x, y) || insideGround(level, x, y) || findNodeAt({ ...base, nodes: outNodes }, x, y)) continue;
    const node: BridgeNode = { id: n.id, x, y };
    const anchor = anchorAt(level, x, y);
    if (anchor) {
      node.support = anchor.kind;
      node.supportCost = anchor.cost;
    }
    outNodes.push(node);
    ids.add(n.id);
    maxId = Math.max(maxId, n.id);
  }
  const outMembers: BridgeMember[] = [];
  const seen = new Set<string>();
  for (const m of members as Partial<BridgeMember>[]) {
    if (!m || !isNum(m.id) || !isNum(m.a) || !isNum(m.b) || typeof m.mat !== "string") return null;
    if (!MATERIAL_IDS.includes(m.mat) || !level.materials.includes(m.mat)) continue;
    if (!ids.has(m.a) || !ids.has(m.b) || m.a === m.b) continue;
    const key = m.a < m.b ? `${m.a}-${m.b}` : `${m.b}-${m.a}`;
    if (seen.has(key)) continue;
    seen.add(key);
    outMembers.push({ id: m.id, a: m.a, b: m.b, mat: m.mat });
    maxId = Math.max(maxId, m.id);
  }
  return { nodes: outNodes, members: outMembers, nextId: maxId + 1 };
}
