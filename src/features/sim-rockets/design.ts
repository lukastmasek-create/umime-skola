import { PART_BY_ID } from "./parts";
import type { RocketDesign } from "./rocket";

export const MAX_PARTS = 30;
export { commit, newHistory, redo, undo, type History } from "../sim-common/history";

/** Vloží díl na rozumné místo: motor na začátek horního stupně, náklad a kryt nahoru, ostatní pod náklad. */
export function addPart(d: RocketDesign, id: string): RocketDesign {
  const part = PART_BY_ID[id];
  if (!part || d.parts.length >= MAX_PARTS) return d;
  const parts = [...d.parts];
  // Konec seznamu tvoří volitelně náklad a kryt.
  let top = parts.length;
  while (top > 0 && (PART_BY_ID[parts[top - 1]]?.kind === "nose" || PART_BY_ID[parts[top - 1]]?.kind === "payload")) top--;
  if (part.kind === "nose") {
    if (parts.some((p) => PART_BY_ID[p]?.kind === "nose")) return d;
    parts.push(id);
  } else if (part.kind === "payload") {
    if (parts.some((p) => PART_BY_ID[p]?.kind === "payload")) return d;
    const noseAt = parts.findIndex((p) => PART_BY_ID[p]?.kind === "nose");
    parts.splice(noseAt >= 0 ? noseAt : parts.length, 0, id);
  } else if (part.kind === "engine") {
    let start = 0;
    for (let i = 0; i < top; i++) if (PART_BY_ID[parts[i]]?.kind === "decoupler") start = i + 1;
    // Další motor stejného stupně patří k ostatním motorům.
    let at = start;
    while (at < top && PART_BY_ID[parts[at]]?.kind === "engine") at++;
    parts.splice(at, 0, id);
  } else {
    parts.splice(top, 0, id);
  }
  return { parts };
}

export function removePart(d: RocketDesign, index: number): RocketDesign {
  if (index < 0 || index >= d.parts.length) return d;
  return { parts: d.parts.filter((_, i) => i !== index) };
}

export function movePart(d: RocketDesign, index: number, delta: -1 | 1): RocketDesign {
  const j = index + delta;
  if (index < 0 || j < 0 || index >= d.parts.length || j >= d.parts.length) return d;
  const parts = [...d.parts];
  [parts[index], parts[j]] = [parts[j], parts[index]];
  return { parts };
}

export const SAVE_VERSION = 1;

export function serializeRocket(d: RocketDesign): string {
  return JSON.stringify({ v: SAVE_VERSION, parts: d.parts });
}

/** Načte uloženou raketu; neznámé díly zahodí, nesmyslná data odmítne. */
export function parseRocket(raw: string | null): RocketDesign | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as { v?: unknown; parts?: unknown };
    if (!data || data.v !== SAVE_VERSION || !Array.isArray(data.parts)) return null;
    const parts = data.parts.filter((p): p is string => typeof p === "string" && p in PART_BY_ID).slice(0, MAX_PARTS);
    return { parts };
  } catch {
    return null;
  }
}
