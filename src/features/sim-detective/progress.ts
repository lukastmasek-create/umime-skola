import type { Mystery } from "./types";
import type { Progress } from "./store";

const add = (list: string[], ids: string[]) => [...list, ...ids.filter((i) => !list.includes(i))];

/** Přidá důkazy a výpovědi do postupu (včetně záznamů, které s důkazem přicházejí). */
export function discover(m: Mystery, p: Progress, found: { evidence?: string[]; statements?: string[] }): Progress {
  const ev = found.evidence ?? [];
  const fromEvidence = ev.flatMap((id) => m.evidence.find((e) => e.id === id)?.statements ?? []);
  return {
    ...p,
    evidence: add(p.evidence, ev),
    statements: add(p.statements, [...(found.statements ?? []), ...fromEvidence]),
  };
}

export function placeName(m: Mystery, id: string): string {
  return m.places.find((p) => p.id === id)?.name ?? id;
}

export function suspectName(m: Mystery, id: string): string {
  return m.suspects.find((s) => s.id === id)?.name ?? id;
}
