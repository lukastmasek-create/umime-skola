import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getXp } from "@/lib/xp";
import { levelFromXp } from "@/lib/progression";
import { STYLE_GAME, normalizeStyle } from "@/lib/cosmetics";
import { ACTIVITY_SOURCES, computeStreak, dayKey, normalizeStreakState } from "@/lib/gamify";
import { completedAchievementIds } from "@/lib/social/achievements";
import { generateSlug } from "@/lib/social/slug";
import type { ProfileSource } from "@/lib/social/projection";

// Serverové pomocné funkce sociálních rout. Nic z toho se nesmí vracet klientovi přímo,
// vždy přes toPublicView / toPublicCard (src/lib/social/projection.ts).

export async function currentUserId(): Promise<string | null> {
  const session = await auth().catch(() => null);
  return session?.user?.id ?? null;
}

/** Vzhled a jméno hráče. Žádné body, e-mail, škola ani odemčené věci se nenačítají. */
export async function loadAppearance(userId: string): Promise<ProfileSource> {
  const [user, styleRow] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { name: true, avatar: true, title: true } }),
    prisma.idleState.findUnique({ where: { userId_game: { userId, game: STYLE_GAME } }, select: { data: true } }),
  ]);
  const style = normalizeStyle(styleRow?.data);
  return { name: user?.name ?? null, avatar: user?.avatar ?? null, title: user?.title ?? null, frame: style.frame, banner: style.banner, custom: style.custom };
}

export async function loadLevel(userId: string): Promise<number> {
  return levelFromXp(await getXp(userId));
}

/** Pořadí podle bodů, stejně jako v /api/profil (body samotné se nikam neposílají). */
export async function loadRank(userId: string): Promise<number | null> {
  const me = await prisma.user.findUnique({ where: { id: userId }, select: { points: true } });
  if (!me) return null;
  return (await prisma.user.count({ where: { points: { gt: me.points } } })) + 1;
}

/** Splněné úspěchy: stejné definice a stejné vstupy jako snímek v /api/denni-vyzvy (bez zápisu ochrany série). */
export async function loadAchievementIds(userId: string): Promise<string[]> {
  const now = Date.now();
  const since = new Date(now - 400 * 24 * 60 * 60 * 1000);
  const [events, runs, streakRow, xp] = await Promise.all([
    prisma.xpEvent.findMany({ where: { userId, createdAt: { gte: since }, source: { in: [...ACTIVITY_SOURCES] } }, select: { source: true, createdAt: true } }),
    prisma.escapeRun.findMany({ where: { userId }, select: { room: true, createdAt: true } }),
    prisma.idleState.findUnique({ where: { userId_game: { userId, game: "streak" } }, select: { data: true } }),
    getXp(userId),
  ]);
  const days = new Set<string>();
  let tests = 0;
  let games = 0;
  for (const e of events) {
    days.add(dayKey(e.createdAt));
    if (e.source === "test") tests++;
    if (e.source === "game" || e.source === "live-verified" || e.source === "daily-verified") games++;
  }
  for (const r of runs) days.add(dayKey(r.createdAt));
  const covered = normalizeStreakState(streakRow?.data).covered;
  const streak = computeStreak([...days, ...covered], now);
  return completedAchievementIds({
    tests,
    games,
    escapeRooms: new Set(runs.map((r) => r.room)).size,
    bestStreak: streak.best,
    level: levelFromXp(xp),
  });
}

/** Vytvoří řádek PublicProfile s novým slugem; při kolizi slugu zkusí znovu (pravděpodobnost je zanedbatelná). */
export async function ensureProfileRow(userId: string) {
  const existing = await prisma.publicProfile.findUnique({ where: { userId } });
  if (existing) return existing;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      return await prisma.publicProfile.create({ data: { userId, slug: generateSlug() } });
    } catch (error) {
      const again = await prisma.publicProfile.findUnique({ where: { userId } });
      if (again) return again;
      if ((error as { code?: string }).code !== "P2002") throw error;
    }
  }
  throw new Error("slug-collision");
}

export async function countFriends(userId: string): Promise<number> {
  return prisma.friendship.count({ where: { status: "ACCEPTED", OR: [{ requesterId: userId }, { addresseeId: userId }] } });
}

export async function reactionCounts(toUserId: string) {
  const groups = await prisma.profileReaction.groupBy({ by: ["kind"], where: { toUserId }, _count: { _all: true } });
  return groups.map((g) => ({ kind: g.kind, count: g._count._all }));
}
