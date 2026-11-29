import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getXp } from "@/lib/xp";
import { levelProgress } from "@/lib/progression";

export const dynamic = "force-dynamic";

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store, max-age=0" } });
}

function asObject(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

type QuizRow = { date: string; score: number; points: number; difficulty: number; seconds: number };
type LessonRow = { completedAt: Date | null; lesson: { id: string; title: string; course: { id: string; title: string; subject: string | null; slug: string } } };
type AttemptRow = { id: string; createdAt: Date; percent: number; correct: number; total: number; wrong: unknown; assignment: { title: string; questions: unknown } };
type EscapeRow = { seconds: number; createdAt: Date };
type LiveAnswerRow = { correct: boolean; ms: number; createdAt: Date };
type UserRow = { points: number; avatar: string | null; title: string | null; unlocks: { key: string }[] };
type CourseRow = { id: string; title: string; subject: string | null; lessons: { id: string }[] };

export async function GET() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return json({ loggedIn: false });

  try {
    const [user, xp, quizzes, lessons, attempts, escapes, liveAnswers] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId }, select: { points: true, avatar: true, title: true, unlocks: { select: { key: true } } } }),
      getXp(userId),
      prisma.dailyQuizResult.findMany({ where: { userId }, orderBy: { date: "asc" }, select: { date: true, score: true, points: true, difficulty: true, seconds: true } }),
      prisma.lessonProgress.findMany({ where: { userId, completedAt: { not: null } }, orderBy: { completedAt: "asc" }, take: 5_000, select: { completedAt: true, lesson: { select: { id: true, title: true, course: { select: { id: true, title: true, subject: true, slug: true } } } } } }),
      prisma.assignmentAttempt.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, take: 2_000, select: { id: true, createdAt: true, percent: true, correct: true, total: true, wrong: true, assignment: { select: { title: true, questions: true } } } }),
      prisma.escapeRun.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, take: 2_000, select: { seconds: true, createdAt: true } }),
      prisma.liveAnswer.findMany({ where: { player: { userId } }, orderBy: { createdAt: "asc" }, take: 10_000, select: { correct: true, ms: true, createdAt: true } }),
    ]) as [UserRow | null, number, QuizRow[], LessonRow[], AttemptRow[], EscapeRow[], LiveAnswerRow[]];

    const courseIds = [...new Set(lessons.map((entry) => entry.lesson.course.id))];
    const courseRows = (courseIds.length
      ? await prisma.course.findMany({ where: { id: { in: courseIds } }, select: { id: true, title: true, subject: true, lessons: { select: { id: true } } } })
      : []) as CourseRow[];
    const completedLessonCount = new Map<string, number>();
    for (const entry of lessons) completedLessonCount.set(entry.lesson.course.id, (completedLessonCount.get(entry.lesson.course.id) ?? 0) + 1);
    const completedCourses = courseRows.filter((course) => course.lessons.length > 0 && (completedLessonCount.get(course.id) ?? 0) >= course.lessons.length).length;

    const events: Array<{
      id: string; type: "daily-quiz" | "assignment" | "escape" | "lesson" | "live-answer";
      date: string; title: string; correct?: number; total?: number; seconds?: number; responseMs?: number;
      percent?: number; detailsAvailable: boolean; wrongQuestions?: string[];
    }> = [];

    for (const [index, quiz] of quizzes.entries()) {
      events.push({ id: `quiz-${index}`, type: "daily-quiz", date: quiz.date, title: "Denní kvíz", correct: quiz.score, total: 10, seconds: quiz.seconds, detailsAvailable: false });
    }

    for (const [attemptIndex, attempt] of attempts.entries()) {
      const rawWrong: unknown[] = Array.isArray(attempt.wrong) ? attempt.wrong : [];
      const questionRows: unknown[] = Array.isArray(attempt.assignment.questions) ? attempt.assignment.questions : [];
      const wrongQuestions = rawWrong.slice(0, 40).flatMap((value) => {
        if (typeof value !== "number" || !Number.isInteger(value) || value < 0) return [];
        const question = asObject(questionRows[value]);
        return question && typeof question.prompt === "string" ? [question.prompt.slice(0, 500)] : [];
      });
      events.push({ id: `assignment-${attemptIndex}`, type: "assignment", date: attempt.createdAt.toISOString(), title: attempt.assignment.title.slice(0, 120), correct: attempt.correct, total: attempt.total, percent: attempt.percent, detailsAvailable: wrongQuestions.length > 0, ...(wrongQuestions.length ? { wrongQuestions } : {}) });
    }

    for (const [index, escape] of escapes.entries()) {
      events.push({ id: `escape-${index}`, type: "escape", date: escape.createdAt.toISOString(), title: "Dokončená úniková hra", seconds: escape.seconds, detailsAvailable: false });
    }

    for (const [index, answer] of liveAnswers.entries()) {
      events.push({ id: `live-${index}`, type: "live-answer", date: answer.createdAt.toISOString(), title: "Odpověď v živé hře", correct: answer.correct ? 1 : 0, total: 1, responseMs: Math.max(0, answer.ms), detailsAvailable: false });
    }

    for (const [index, lesson] of lessons.entries()) {
      if (lesson.completedAt) events.push({ id: `lesson-${index}`, type: "lesson", date: lesson.completedAt.toISOString(), title: `Dokončená lekce · ${lesson.lesson.title}`.slice(0, 150), detailsAvailable: false });
    }
    events.sort((a, b) => a.date.localeCompare(b.date));

    const questionCount = quizzes.length * 10 + attempts.reduce((sum, row) => sum + row.total, 0) + liveAnswers.length;
    const correctCount = quizzes.reduce((sum, row) => sum + row.score, 0) + attempts.reduce((sum, row) => sum + row.correct, 0) + liveAnswers.filter((row) => row.correct).length;
    const recordedSeconds = quizzes.reduce((sum, row) => sum + row.seconds, 0) + escapes.reduce((sum, row) => sum + row.seconds, 0) + liveAnswers.reduce((sum, row) => sum + Math.max(0, row.ms), 0) / 1000;
    const subjectCounts: Record<string, number> = {};
    for (const entry of lessons) {
      const subject = entry.lesson.course.subject ?? "NEURCENO";
      subjectCounts[subject] = (subjectCounts[subject] ?? 0) + 1;
    }
    const monthActivity: Record<string, number> = {};
    for (const event of events) {
      const date = event.date.slice(0, 10);
      const month = date.slice(0, 7);
      monthActivity[month] = (monthActivity[month] ?? 0) + 1;
    }
    const currentYear = new Date().getUTCFullYear();
    const yearEvents = events.filter((event) => event.date.slice(0, 4) === String(currentYear));
    const yearQuizzes = quizzes.filter((quiz) => quiz.date.startsWith(String(currentYear)));
    const yearAttempts = attempts.filter((attempt) => attempt.createdAt.getUTCFullYear() === currentYear);
    const yearEscapes = escapes.filter((escape) => escape.createdAt.getUTCFullYear() === currentYear);
    const yearLessons = lessons.filter((entry) => entry.completedAt?.getUTCFullYear() === currentYear);
    const yearQuestions = yearQuizzes.length * 10 + yearAttempts.reduce((sum, row) => sum + row.total, 0);
    const yearSubjectCounts: Record<string, number> = {};
    for (const entry of yearLessons) {
      const subject = entry.lesson.course.subject ?? "NEURCENO";
      yearSubjectCounts[subject] = (yearSubjectCounts[subject] ?? 0) + 1;
    }

    const summary = levelProgress(xp);
    return json({
      loggedIn: true,
      profile: {
        level: summary.level,
        xp,
        points: user?.points ?? 0,
        avatarId: user?.avatar ?? "robot",
        title: user?.title ?? null,
        achievementCount: user?.unlocks.length ?? 0,
      },
      stats: {
        totalQuestions: questionCount,
        totalCorrect: correctCount,
        recordedStudySeconds: Math.round(recordedSeconds),
        completedLessons: lessons.length,
        completedCourses,
        dailyQuizSessions: quizzes.length,
        assignmentAttempts: attempts.length,
        escapeRuns: escapes.length,
        liveAnswers: liveAnswers.length,
        subjectLessonCounts: subjectCounts,
        monthActivity,
        year: {
          year: currentYear,
          events: yearEvents.length,
          questions: yearQuestions + liveAnswers.filter((row) => row.createdAt.getUTCFullYear() === currentYear).length,
          recordedSeconds: Math.round(yearQuizzes.reduce((sum, row) => sum + row.seconds, 0) + yearEscapes.reduce((sum, row) => sum + row.seconds, 0) + liveAnswers.filter((row) => row.createdAt.getUTCFullYear() === currentYear).reduce((sum, row) => sum + Math.max(0, row.ms), 0) / 1000),
          completedLessons: yearLessons.length,
          assignmentAttempts: yearAttempts.length,
          escapeRuns: yearEscapes.length,
          quizSessions: yearQuizzes.length,
          subjectLessonCounts: yearSubjectCounts,
        },
      },
      events: events.slice(-1_500),
      recordedLiveAnswers: liveAnswers.length,
      notice: "Čas zahrnuje pouze dokončené denní kvízy, únikové hry a zaznamenané odpovědi v živých hrách. Nejde o úplný čas strávený učením.",
    });
  } catch {
    return json({ error: "analytics-unavailable" }, 503);
  }
}
