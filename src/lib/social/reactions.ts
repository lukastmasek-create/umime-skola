// Pevný seznam reakcí: jen id, žádný volný text. Sloupec kind má v SQL stejný CHECK.
export const REACTION_KINDS = ["star", "clap", "fire", "heart"] as const;
export type ReactionKind = (typeof REACTION_KINDS)[number];

export function isReactionKind(value: unknown): value is ReactionKind {
  return typeof value === "string" && (REACTION_KINDS as readonly string[]).includes(value);
}

export type ReactionCounts = Record<ReactionKind, number>;

export function emptyCounts(): ReactionCounts {
  return { star: 0, clap: 0, fire: 0, heart: 0 };
}

/** Součty z řádků groupBy; neznámé druhy se zahodí. */
export function countsFromGroups(groups: readonly { kind: string; count: number }[]): ReactionCounts {
  const out = emptyCounts();
  for (const g of groups) if (isReactionKind(g.kind)) out[g.kind] += Math.max(0, Math.floor(g.count));
  return out;
}

/** Přepínání: existuje-li reakce, odebere se, jinak se přidá. */
export function toggleDecision(exists: boolean): "add" | "remove" {
  return exists ? "remove" : "add";
}
