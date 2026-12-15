import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ACTIVITY_SOURCES, computeStreak, dayKey, normalizeStreakState } from "@/lib/gamify";

// Krátký osobní přehled pro úvodní stránku: denní série, dokončené kurzy a získané odznaky.
// Jen čte (na rozdíl od /api/denni-vyzvy nic nezapisuje).
function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store, max-age=0" } });
}

async function readStreak(userId: string) {
  const now = Date.now();
  const since = new Date(now - 400 * 24 * 60 * 60 * 1000);
  const [events, runs, streakRow] = await Promise.all([
    prisma.xpEvent.findMany({
      where: { userId, createdAt: { gte: since }, source: { in: [...ACTIVITY_SOURCES] } },
      select: { createdAt: true },
    }),
    prisma.escapeRun.findMany({ where: { userId, createdAt: { gte: since } }, select: { createdAt: true } }),
    prisma.idleState.findUnique({ where: { userId_game: { userId, game: "streak" } } }),
  ]);
  const days = new Set<string>();
  for (const e of events) days.add(dayKey(e.createdAt));
  for (const r of runs) days.add(dayKey(r.createdAt));
  return computeStreak([...days, ...normalizeStreakState(streakRow?.data).covered], now).current;
}

export async function GET(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return json({ loggedIn: false });

  try {
    // Menu účtu potřebuje jen sérii. Nenačítej pro něj tisíce lekcí a odznaky.
    if (new URL(request.url).searchParams.get("streak") === "1") {
      return json({ loggedIn: true, userId, streak: await readStreak(userId) });
    }
    const [streak, lessons, badges] = await Promise.all([
      readStreak(userId),
      prisma.lessonProgress.findMany({
        where: { userId, completedAt: { not: null } },
        take: 5_000,
        select: { lesson: { select: { courseId: true } } },
      }),
      prisma.xpEvent.count({ where: { userId, source: { startsWith: "achievement:" } } }),
    ]);

    const done = new Map<string, number>();
    for (const l of lessons) done.set(l.lesson.courseId, (done.get(l.lesson.courseId) ?? 0) + 1);
    const courses = done.size
      ? await prisma.course.findMany({ where: { id: { in: [...done.keys()] } }, select: { id: true, _count: { select: { lessons: true } } } })
      : [];
    const completedCourses = courses.filter((c) => c._count.lessons > 0 && (done.get(c.id) ?? 0) >= c._count.lessons).length;

    return json({ loggedIn: true, streak, completedCourses, badges });
  } catch {
    return json({ loggedIn: true, error: "unavailable" }, 503);
  }
}
