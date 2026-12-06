import { prisma } from "@/lib/prisma";
import { DAY_MS } from "@/lib/gamify";
import { activityXp, cohortOf, rankCohort, weekKeyOf } from "@/lib/social";

/** Historical results use the same cohort assignment and verified XP as the weekly league.
 * These are reconstructions from retained rows, not immutable tournament archives.
 */
export async function arenaLeagueHistory(userId: string, now = Date.now()) {
  const prior = await prisma.leagueEntry.findMany({
    where: { userId, weekKey: { lt: weekKeyOf(now) } },
    orderBy: { weekKey: "desc" },
    take: 8,
    select: { weekKey: true, tier: true },
  });
  const result = [];
  for (const entry of prior) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.weekKey)) continue;
    const start = new Date(entry.weekKey + "T00:00:00.000Z");
    if (!Number.isFinite(start.getTime()) || weekKeyOf(start.getTime()) !== entry.weekKey) continue;
    const end = new Date(start.getTime() + 7 * DAY_MS);
    if (end.getTime() > now) continue;
    const peers = await prisma.leagueEntry.findMany({
      where: { weekKey: entry.weekKey, tier: entry.tier },
      select: { userId: true },
    });
    const cohort = cohortOf(userId, peers.map(p => p.userId), entry.weekKey);
    if (!cohort.includes(userId)) continue;
    const ranked = rankCohort(cohort, await activityXp(cohort, start, end));
    const mine = ranked.findIndex(r => r.userId === userId);
    if (mine < 0) continue;
    result.push({ weekKey: entry.weekKey, startsAt: start.toISOString(), endsAt: end.toISOString(), tier: entry.tier, rank: mine + 1, size: ranked.length, xp: ranked[mine].xp });
  }
  return result;
}
