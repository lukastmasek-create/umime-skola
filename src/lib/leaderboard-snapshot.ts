/** Positive delta means the same player climbed. New or disappeared players have no inferred movement. */
export function rankChanges(previous: readonly string[], current: readonly string[]): Record<string, number> {
  const ranks = new Map(previous.map((id, i) => [id, i + 1]));
  const result: Record<string, number> = Object.create(null);
  current.forEach((id, i) => {
    const old = ranks.get(id);
    if (old !== undefined && old !== i + 1) result[id] = old - i - 1;
  });
  return result;
}

/** A score or name update is not a new 3D scene. Geometry-affecting data still invalidates it. */
export function arenaSceneKey(entries: readonly { id: string; avatar: string | null; kind?: string; custom?: unknown; frame?: unknown }[]): string {
  return JSON.stringify(entries.map(e => [e.id, e.avatar, e.kind ?? "player", e.custom ?? null, e.frame ?? null]));
}
