import { Prisma, type ArenaSeason } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { rankedActivitySources } from "@/lib/activity-xp";
import { rankingAlias } from "@/lib/ranking-alias";
import { orderSeasonScores, seasonPhase, SEASON_FINALIZATION_GRACE_MS } from "@/lib/arena-season-rules";

type Reader = Pick<Prisma.TransactionClient, "arenaSeasonEntry" | "xpEvent">;
const selectEntry = { id: true, userId: true, alias: true, joinedAt: true } as const;

export class ArenaSeasonError extends Error {
  constructor(public readonly code: string, public readonly status = 400) { super(code); }
}

/** Enrolled accounts only; verified activity sources are shared with the existing weekly league. */
async function provisionalScores(db: Reader, season: ArenaSeason, now: number) {
  const entries = await db.arenaSeasonEntry.findMany({
    where: { seasonId: season.id, userId: { not: null } },
    select: selectEntry,
    take: season.maxPlayers + 1,
  });
  if (entries.length > season.maxPlayers) throw new ArenaSeasonError("capacity-invariant", 503);
  const userIds = entries.flatMap(row => row.userId ? [row.userId] : []);
  const to = new Date(Math.min(now, season.endsAt.getTime()));
  const sums = userIds.length && to > season.startsAt ? await db.xpEvent.groupBy({
    by: ["userId"],
    where: { userId: { in: userIds }, source: { in: rankedActivitySources }, createdAt: { gte: season.startsAt, lt: to } },
    _sum: { amount: true },
  }) : [];
  const xp = new Map(sums.map(r => [r.userId, r._sum.amount ?? 0]));
  const scored = entries.map(row => ({ ...row, xp: row.userId ? xp.get(row.userId) ?? 0 : 0 }));
  if (scored.some(row => !Number.isSafeInteger(row.xp) || row.xp < -2147483648 || row.xp > 2147483647)) throw new ArenaSeasonError("score-out-of-range", 503);
  return orderSeasonScores(scored);
}

function safeSeason(season: ArenaSeason, now: number) {
  return { slug: season.slug, title: season.title, registrationOpensAt: season.registrationOpensAt, registrationClosesAt: season.registrationClosesAt,
    startsAt: season.startsAt, endsAt: season.endsAt, maxPlayers: season.maxPlayers, phase: seasonPhase(season, now),
    finalizedAt: season.finalizedAt, canFinalize: season.published && !season.finalizedAt && now >= season.endsAt.getTime() + SEASON_FINALIZATION_GRACE_MS };
}

export async function listArenaSeasons({ userId, slug, page, admin }: { userId?: string; slug: string | null; page: number; admin: boolean }) {
  const now = Date.now(), limit = 20;
  const where = admin ? {} : { published: true };
  const seasons = await prisma.arenaSeason.findMany({ where, orderBy: [{ startsAt: "desc" }, { id: "asc" }], skip: (page - 1) * limit, take: limit + 1 });
  const selected = slug ? await prisma.arenaSeason.findFirst({ where: { ...where, slug } }) : seasons[0] ?? null;
  let detail = null;
  if (selected) {
    const phase = seasonPhase(selected, now);
    const joined = userId ? await prisma.arenaSeasonEntry.findUnique({ where: { seasonId_userId: { seasonId: selected.id, userId } }, select: { id: true } }) : null;
    const participants = await prisma.arenaSeasonEntry.count({ where: { seasonId: selected.id, ...(phase === "archived" ? { finalRank: { not: null } } : { userId: { not: null } }) } });
    let rows: { id: string; alias: string; xp: number; rank: number; me: boolean }[] = [];
    let myRank: number | null = null, myXp: number | null = null;
    if (phase === "archived") {
      const [top, mine] = await Promise.all([
        prisma.arenaSeasonEntry.findMany({ where: { seasonId: selected.id, finalRank: { not: null } }, orderBy: { finalRank: "asc" }, take: 50, select: { id: true, alias: true, finalRank: true, finalXp: true } }),
        joined ? prisma.arenaSeasonEntry.findUnique({ where: { id: joined.id }, select: { finalRank: true, finalXp: true } }) : null,
      ]);
      rows = top.flatMap(r => r.finalRank === null || r.finalXp === null ? [] : [{ id: r.id, alias: r.alias, rank: r.finalRank, xp: r.finalXp, me: r.id === joined?.id }]);
      myRank = mine?.finalRank ?? null; myXp = mine?.finalXp ?? null;
    } else if (phase === "active" || phase === "awaiting-finalization") {
      const all = await provisionalScores(prisma, selected, now);
      const mine = all.find(r => r.userId === userId);
      myRank = mine?.rank ?? null; myXp = mine?.xp ?? null;
      rows = all.slice(0, 50).map(r => ({ id: r.id, alias: r.alias, rank: r.rank, xp: r.xp, me: r.id === joined?.id }));
    }
    detail = { ...safeSeason(selected, now), participants, joined: Boolean(joined), myRank, myXp, rows };
  }
  return { loggedIn: Boolean(userId), admin, seasons: seasons.slice(0, limit).map(s => safeSeason(s, now)), hasMore: seasons.length > limit, detail };
}

/** A row lock serializes registration, publication and finalization for one season. */
async function lockSeason(tx: Prisma.TransactionClient, slug: string) {
  const rows = await tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "ArenaSeason" WHERE "slug" = ${slug} FOR UPDATE`;
  if (!rows.length) throw new ArenaSeasonError("not-found", 404);
  const season = await tx.arenaSeason.findUnique({ where: { id: rows[0].id } });
  if (!season) throw new ArenaSeasonError("not-found", 404);
  return season;
}
export async function joinArenaSeason(slug: string, userId: string) {
  return prisma.$transaction(async tx => {
    const season = await lockSeason(tx, slug);
    if (!season.published) throw new ArenaSeasonError("not-found", 404);
    const existing = await tx.arenaSeasonEntry.findUnique({ where: { seasonId_userId: { seasonId: season.id, userId } } });
    if (existing) return { joined: true };
    if (seasonPhase(season, Date.now()) !== "registration") throw new ArenaSeasonError("registration-closed", 409);
    const count = await tx.arenaSeasonEntry.count({ where: { seasonId: season.id, userId: { not: null } } });
    if (count >= season.maxPlayers) throw new ArenaSeasonError("full", 409);
    await tx.arenaSeasonEntry.create({ data: { seasonId: season.id, userId, alias: rankingAlias(season.id + ":" + userId) } });
    return { joined: true };
  });
}
export async function publishArenaSeason(slug: string) {
  return prisma.$transaction(async tx => {
    const season = await lockSeason(tx, slug);
    if (season.published) return { published: true };
    if (Date.now() >= season.registrationClosesAt.getTime()) throw new ArenaSeasonError("registration-closed", 409);
    await tx.arenaSeason.update({ where: { id: season.id }, data: { published: true } });
    return { published: true };
  });
}
export async function finalizeArenaSeason(slug: string) {
  return prisma.$transaction(async tx => {
    const season = await lockSeason(tx, slug);
    if (season.finalizedAt) return { finalized: true };
    const now = Date.now();
    if (!season.published || now < season.endsAt.getTime() + SEASON_FINALIZATION_GRACE_MS) throw new ArenaSeasonError("not-ready", 409);
    const rows = await provisionalScores(tx, season, season.endsAt.getTime());
    if (rows.length) {
      // Parameterized bulk update keeps ranking publication atomic, bounded, and independent of client scores.
      const values = rows.map(r => Prisma.sql`(${r.id}::text, ${r.rank}::integer, ${r.xp}::integer)`);
      await tx.$executeRaw(Prisma.sql`UPDATE "ArenaSeasonEntry" AS e SET "finalRank" = v.rank, "finalXp" = v.xp
        FROM (VALUES ${Prisma.join(values)}) AS v(id, rank, xp) WHERE e."id" = v.id AND e."seasonId" = ${season.id}`);
    }
    await tx.arenaSeason.update({ where: { id: season.id }, data: { finalizedAt: new Date(now) } });
    return { finalized: true };
  }, { timeout: 20_000 });
}
