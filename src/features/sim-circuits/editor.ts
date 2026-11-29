/** Neměnné úpravy obvodu (přidání, posun, vodiče) a kontrola načtených dat. */
import {
  COLS,
  PART_INFO,
  ROWS,
  isPartKind,
  termKey,
  termPos,
  type Circuit,
  type Mode,
  type Part,
  type PartKind,
  type Rot,
  type TermRef,
} from "./parts";

export const emptyCircuit = (): Circuit => ({ parts: [], wires: [] });

export function nextId(prefix: string, ids: string[]): string {
  let max = 0;
  for (const id of ids) {
    if (id.startsWith(prefix)) {
      const n = Number(id.slice(prefix.length));
      if (Number.isInteger(n) && n > max) max = n;
    }
  }
  return `${prefix}${max + 1}`;
}

/** Posune počátek tak, aby všechny svorky zůstaly v mřížce. */
export function clampPosition(kind: PartKind, rot: Rot, x: number, y: number): { x: number; y: number } {
  const probe: Part = { id: "p", kind, x: 0, y: 0, rot, value: 0 };
  let minX = 0;
  let maxX = 0;
  let minY = 0;
  let maxY = 0;
  PART_INFO[kind].terminals.forEach((_, t) => {
    const p = termPos(probe, t);
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  });
  return {
    x: Math.min(COLS - maxX, Math.max(-minX, Math.round(x))),
    y: Math.min(ROWS - maxY, Math.max(-minY, Math.round(y))),
  };
}

export function addPart(c: Circuit, kind: PartKind, x: number, y: number, value?: number): { circuit: Circuit; id: string } {
  const id = nextId("p", c.parts.map((p) => p.id));
  const pos = clampPosition(kind, 0, x, y);
  const part: Part = { id, kind, x: pos.x, y: pos.y, rot: 0, value: value ?? PART_INFO[kind].defaultValue };
  return { circuit: { ...c, parts: [...c.parts, part] }, id };
}

/** Najde volné místo pro novou součástku (mřížka po třech buňkách). */
export function findFreeSpot(c: Circuit, kind: PartKind): { x: number; y: number } {
  const occupied = new Set<string>();
  for (const p of c.parts) PART_INFO[p.kind].terminals.forEach((_, t) => {
    const q = termPos(p, t);
    occupied.add(`${q.x},${q.y}`);
  });
  for (let y = 2; y < ROWS - 2; y += 4) {
    for (let x = 2; x < COLS - 4; x += 5) {
      const probe: Part = { id: "p", kind, x, y, rot: 0, value: 0 };
      const free = PART_INFO[kind].terminals.every((_, t) => {
        const q = termPos(probe, t);
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if (occupied.has(`${q.x + dx},${q.y + dy}`)) return false;
        return true;
      });
      if (free) return { x, y };
    }
  }
  return { x: 2, y: 2 };
}

export function movePart(c: Circuit, id: string, x: number, y: number): Circuit {
  return {
    ...c,
    parts: c.parts.map((p) => {
      if (p.id !== id) return p;
      const pos = clampPosition(p.kind, p.rot, x, y);
      return pos.x === p.x && pos.y === p.y ? p : { ...p, ...pos };
    }),
  };
}

export function rotatePart(c: Circuit, id: string): Circuit {
  return {
    ...c,
    parts: c.parts.map((p) => {
      if (p.id !== id) return p;
      const rot = ((p.rot + 1) % 4) as Rot;
      return { ...p, rot, ...clampPosition(p.kind, rot, p.x, p.y) };
    }),
  };
}

export function removePart(c: Circuit, id: string): Circuit {
  return {
    parts: c.parts.filter((p) => p.id !== id),
    wires: c.wires.filter((w) => w.a.part !== id && w.b.part !== id),
  };
}

export function clampValue(kind: PartKind, value: number): number {
  const info = PART_INFO[kind];
  if (!Number.isFinite(value)) return info.defaultValue;
  return Math.min(info.max, Math.max(info.min, value));
}

export function setValue(c: Circuit, id: string, value: number): Circuit {
  return { ...c, parts: c.parts.map((p) => (p.id === id ? { ...p, value: clampValue(p.kind, value) } : p)) };
}

export function toggleValue(c: Circuit, id: string): Circuit {
  return { ...c, parts: c.parts.map((p) => (p.id === id ? { ...p, value: p.value >= 0.5 ? 0 : 1 } : p)) };
}

export function validRef(c: Circuit, r: TermRef): boolean {
  const p = c.parts.find((x) => x.id === r.part);
  return !!p && Number.isInteger(r.t) && r.t >= 0 && r.t < PART_INFO[p.kind].terminals.length;
}

/** Přidá vodič. Vrací null, když je neplatný nebo duplicitní. */
export function addWire(c: Circuit, a: TermRef, b: TermRef): Circuit | null {
  if (!validRef(c, a) || !validRef(c, b)) return null;
  if (a.part === b.part && a.t === b.t) return null;
  const ka = termKey(a);
  const kb = termKey(b);
  if (c.wires.some((w) => (termKey(w.a) === ka && termKey(w.b) === kb) || (termKey(w.a) === kb && termKey(w.b) === ka))) return null;
  const id = nextId("w", c.wires.map((w) => w.id));
  return { ...c, wires: [...c.wires, { id, a: { ...a }, b: { ...b } }] };
}

export function removeWire(c: Circuit, id: string): Circuit {
  return { ...c, wires: c.wires.filter((w) => w.id !== id) };
}

export function partsForMode(c: Circuit, mode: Mode): Part[] {
  return c.parts.filter((p) => PART_INFO[p.kind].modes.includes(mode));
}

/** Zkontroluje data z localStorage nebo importu. Vrací null při poškození. */
export function sanitizeCircuit(raw: unknown): Circuit | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as { parts?: unknown; wires?: unknown };
  if (!Array.isArray(r.parts) || !Array.isArray(r.wires)) return null;
  if (r.parts.length > 200 || r.wires.length > 600) return null;
  const parts: Part[] = [];
  const ids = new Set<string>();
  for (const item of r.parts) {
    if (!item || typeof item !== "object") return null;
    const p = item as Record<string, unknown>;
    if (typeof p.id !== "string" || ids.has(p.id) || !isPartKind(p.kind)) return null;
    if (![p.x, p.y, p.value].every((n) => typeof n === "number" && Number.isFinite(n))) return null;
    const rot = p.rot;
    if (rot !== 0 && rot !== 1 && rot !== 2 && rot !== 3) return null;
    ids.add(p.id);
    const pos = clampPosition(p.kind, rot, p.x as number, p.y as number);
    parts.push({ id: p.id, kind: p.kind, x: pos.x, y: pos.y, rot, value: p.kind === "switch" || p.kind === "input" ? ((p.value as number) >= 0.5 ? 1 : 0) : clampValue(p.kind, p.value as number) });
  }
  const circuit: Circuit = { parts, wires: [] };
  const wireIds = new Set<string>();
  for (const item of r.wires) {
    if (!item || typeof item !== "object") return null;
    const w = item as Record<string, unknown>;
    const a = w.a as TermRef | undefined;
    const b = w.b as TermRef | undefined;
    if (typeof w.id !== "string" || wireIds.has(w.id) || !a || !b) return null;
    if (typeof a.part !== "string" || typeof b.part !== "string") return null;
    if (!validRef(circuit, a) || !validRef(circuit, b)) continue;
    wireIds.add(w.id);
    circuit.wires.push({ id: w.id, a: { part: a.part, t: a.t }, b: { part: b.part, t: b.t } });
  }
  return circuit;
}

/** Zadání hodnoty s předponou: „4,7k“, „100u“, „2.2 kΩ“, „47 µF“. Vrací null při nesmyslu. */
export function parseSI(text: string): number | null {
  const s = text.trim().replace(",", ".").replace(/\s+/g, "").replace(/(ohm|Ω|V|F|A)$/, "");
  const m = /^(\d*\.?\d+(?:[eE][+-]?\d+)?)([kMmuµnp]?)$/.exec(s);
  if (!m) return null;
  const mult: Record<string, number> = { "": 1, k: 1e3, M: 1e6, m: 1e-3, u: 1e-6, µ: 1e-6, n: 1e-9, p: 1e-12 };
  const v = Number(m[1]) * mult[m[2]];
  return Number.isFinite(v) ? v : null;
}
