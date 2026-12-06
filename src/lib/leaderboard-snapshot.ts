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
