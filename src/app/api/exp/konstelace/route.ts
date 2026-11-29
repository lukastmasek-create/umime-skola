import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { hasFullAccessRole } from "@/lib/full-access";
import { prisma } from "@/lib/prisma";
import { normalizeReview, REVIEW_GAME } from "@/lib/review";
import { getMaterialSubjects, getTopics } from "@/lib/materials";
import { SUBJECTS } from "@/lib/taxonomy";
import { aggregateMastery, type CourseResult, type TopicRef } from "@/features/constellation/progress";
import type { ProgressResponse } from "@/features/constellation/types";

// Experimentální API konstelace znalostí (viz src/features/experimental/README.md).
// Vrací jen agregovaný pokrok přihlášeného uživatele (z jeho vlastního záznamu opakování a výsledků kurzů),
// nikdy cizí data a žádné vymyšlené hodnoty: kde nic nemáme, téma v odpovědi chybí.

const headers = { "Cache-Control": "private, no-store" };
const notFound = () => NextResponse.json({ error: "not_found" }, { status: 404, headers });

export async function GET() {
  const devOpen = process.env.NODE_ENV !== "production" && process.env.EXPERIMENTAL_OPEN === "1";
  const session = await auth();
  const user = session?.user as { id?: string; role?: string } | undefined;
  const userId = user?.id ?? null;

  if (!userId) {
    // Bez přihlášení jen ve vývoji s EXPERIMENTAL_OPEN=1: prázdná odpověď (žádná data).
    if (!devOpen) return notFound();
    return NextResponse.json({ loggedIn: false, coursesTracked: 0, mastery: {} } satisfies ProgressResponse, { headers });
  }
  if (!hasFullAccessRole(user?.role)) return notFound();

  try {
    const row = await prisma.idleState.findUnique({ where: { userId_game: { userId, game: REVIEW_GAME } } });
    const state = normalizeReview(row?.data);
    const results: Record<string, CourseResult> = {};
    for (const [id, c] of Object.entries(state.courses)) results[id] = { tests: c.tests, best: c.best, last: c.last };
    const courseIds = Object.keys(results);

    const courses = courseIds.length
      ? await prisma.course.findMany({ where: { id: { in: courseIds }, published: true }, select: { id: true, title: true, subject: true } })
      : [];
    const slugOf = new Map(SUBJECTS.map((s) => [s.value as string, s.slug]));

    const topics: TopicRef[] = [];
    for (const s of getMaterialSubjects()) for (const t of getTopics(s.slug)) topics.push({ id: `${s.slug}/${t.slug}`, subject: s.slug, title: t.title });

    const mastery = aggregateMastery(topics, courses, results, (c) => (c.subject ? (slugOf.get(c.subject) ?? null) : null));
    const body: ProgressResponse = { loggedIn: true, coursesTracked: courseIds.length, mastery };
    return NextResponse.json(body, { headers });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers });
  }
}
