import { ACHIEVEMENTS, type AchievementStats } from "@/lib/gamify";

// Splněné úspěchy z čísel, která už spočítal server (stejné definice ACHIEVEMENTS jako denní výzvy).
export function completedAchievementIds(stats: AchievementStats): string[] {
  return ACHIEVEMENTS.filter((a) => a.value(stats) >= a.target).map((a) => a.id);
}

const KNOWN = new Map(ACHIEVEMENTS.map((a) => [a.id, a.icon]));

/** Jen známá id bez duplicit, v pořadí definice (nic neznámého nikdy neodejde ven). */
export function knownAchievements(ids: readonly unknown[]): { id: string; icon: string }[] {
  const set = new Set(ids.filter((x): x is string => typeof x === "string"));
  return ACHIEVEMENTS.filter((a) => set.has(a.id)).map((a) => ({ id: a.id, icon: KNOWN.get(a.id) ?? "" }));
}

export const ACHIEVEMENT_TOTAL = ACHIEVEMENTS.length;

export type Comparison = { shared: number; onlyMine: number; onlyTheirs: number; total: number };

/** Porovnání dvou sad splněných úspěchů: jen počty. */
export function compareAchievements(mine: readonly string[], theirs: readonly string[]): Comparison {
  const a = new Set(knownAchievements(mine).map((x) => x.id));
  const b = new Set(knownAchievements(theirs).map((x) => x.id));
  let shared = 0;
  for (const id of a) if (b.has(id)) shared++;
  return { shared, onlyMine: a.size - shared, onlyTheirs: b.size - shared, total: ACHIEVEMENT_TOTAL };
}

/** Porovnání je možné jen přihlášenému divákovi a jen když obě strany úspěchy ukazují (a obě mají profil zapnutý). */
export function canCompare(viewer: { signedIn: boolean; enabled: boolean; showAchievements: boolean }, owner: { enabled: boolean; showAchievements: boolean }): boolean {
  return viewer.signedIn && viewer.enabled && viewer.showAchievements && owner.enabled && owner.showAchievements;
}
