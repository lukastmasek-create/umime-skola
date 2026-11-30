import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ACTIVITY_SOURCES, DAY_MS, dayKey, startOfUtcDay } from "@/lib/gamify";
import { CARDS, normalizeCards, uniqueCardCount } from "@/lib/collection";
import { normalizeState as normalizePets, levelInfo, moodOf } from "@/lib/idle/pets";

// Doplňky osobního přehledu (/prehled), které nejsou v /api/profil?summary=1 ani v /api/denni-vyzvy:
// pořadí v žebříčku, mazlíček, sbírka karet, parta a XP za posledních 14 dní.
// Každá část selže samostatně (null), aby výpadek jedné tabulky neschoval celý přehled.
const SOURCES = [...ACTIVITY_SOURCES] as string[];

export async function GET() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ loggedIn: false });

  const now = Date.now();
  const today = startOfUtcDay(now);
  const since = new Date(today.getTime() - 13 * DAY_MS);

  try {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { points: true } });
    const points = user?.points ?? 0;
    const [ahead, players, idleRows, events, memberships, duels] = await Promise.all([
      prisma.user.count({ where: { points: { gt: points } } }).catch(() => null),
      prisma.user.count().catch(() => null),
      prisma.idleState.findMany({ where: { userId, game: { in: ["mazlicci", "cards"] } } }).catch(() => []),
      prisma.xpEvent
        .findMany({ where: { userId, createdAt: { gte: since }, source: { in: SOURCES } }, select: { amount: true, createdAt: true } })
        .catch(() => null),
      prisma.groupMember
        .findMany({ where: { userId }, select: { group: { select: { members: { select: { userId: true } } } } } })
        .catch(() => null),
      prisma.duel
        .count({ where: { OR: [{ challengerId: userId }, { opponentId: userId }], status: { in: ["pending", "active"] } } })
        .catch(() => null),
    ]);
    const idle = (game: string) => idleRows.find((r) => r.game === game)?.data;

    let pet: { owned: number; species: string; name: string; level: number; percent: number; mood: string } | null = null;
    try {
      const ps = normalizePets(idle("mazlicci"), now);
      const active = ps.active ? ps.pets[ps.active] : undefined;
      if (ps.active && active) {
        const info = levelInfo(active.growth);
        pet = { owned: Object.keys(ps.pets).length, species: ps.active, name: active.name, level: info.level, percent: info.percent, mood: moodOf(active) };
      } else {
        pet = { owned: Object.keys(ps.pets).length, species: "", name: "", level: 0, percent: 0, mood: "" };
      }
    } catch {}

    let cards: { unique: number; total: number } | null = null;
    try {
      cards = { unique: uniqueCardCount(normalizeCards(idle("cards")).owned), total: CARDS.length };
    } catch {}

    // XP po dnech (UTC), nejstarší první; 14 dní kvůli srovnání týdne s předchozím.
    let days: { day: string; xp: number }[] | null = null;
    if (events) {
      const byDay = new Map<string, number>();
      for (const e of events) byDay.set(dayKey(e.createdAt), (byDay.get(dayKey(e.createdAt)) ?? 0) + e.amount);
      days = Array.from({ length: 14 }, (_, i) => {
        const key = dayKey(new Date(since.getTime() + i * DAY_MS));
        return { day: key, xp: byDay.get(key) ?? 0 };
      });
    }

    let friends: { groups: number; people: number; duels: number } | null = null;
    if (memberships) {
      const people = new Set<string>();
      for (const m of memberships) for (const x of m.group.members) if (x.userId !== userId) people.add(x.userId);
      friends = { groups: memberships.length, people: people.size, duels: duels ?? 0 };
    }

    return NextResponse.json({
      loggedIn: true,
      rank: ahead === null ? null : ahead + 1,
      players,
      pet,
      cards,
      days,
      friends,
    });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
