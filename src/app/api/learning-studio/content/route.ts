import { courseQuestionSelect, polishQuestion, publicCourseQuestion, type CourseQuestionCopy } from "@/lib/question-copy/server";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CATEGORIES, SUBJECTS } from "@/lib/taxonomy";
import { notPlaceholderQuestion } from "@/lib/placeholder-questions";

export const dynamic = "force-dynamic";
const SUBJECT_VALUES = new Set(SUBJECTS.map((item) => item.value));

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store, max-age=0" } });
}

function cleanQuery(value: string | null) {
  return (value ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, 100);
}

type CourseContentRow = { id: string; title: string; slug: string; category: string; subject: string | null; description: string | null; _count: { lessons: number; questions: number } };
type QuestionContentRow = CourseQuestionCopy & { difficulty: number; course: { title: string; slug: string; category: string; subject: string | null } };
type LessonContentRow = { id: string; title: string; slug: string; content: string; course: { title: string; slug: string; category: string; subject: string | null } };
type WorksheetQuestionRow = CourseQuestionCopy & { difficulty: number; course: { title: string; subject: string | null } };

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const type = params.get("type");
  const query = cleanQuery(params.get("q"));
  try {
    if (type === "courses") {
      const rows = await prisma.course.findMany({
        where: { published: true, ...(query ? { OR: [{ title: { contains: query, mode: "insensitive" } }, { description: { contains: query, mode: "insensitive" } }] } : {}) },
        orderBy: { title: "asc" }, take: 40,
        select: { id: true, title: true, slug: true, category: true, subject: true, description: true, _count: { select: { lessons: true, questions: true } } },
      }) as CourseContentRow[];
      return json({ results: rows.map((row) => ({ id: row.id, title: row.title, slug: row.slug, category: CATEGORIES.find((category) => category.value === row.category)?.slug ?? "zakladni", subject: row.subject, description: row.description?.slice(0, 350) ?? "", lessonCount: row._count.lessons, questionCount: row._count.questions })) });
    }

    if (type === "questions") {
      if (query.length < 2) return json({ results: [] });
      const rows = await prisma.question.findMany({
        where: { prompt: { contains: query, mode: "insensitive" }, course: { published: true }, ...notPlaceholderQuestion() },
        orderBy: [{ difficulty: "asc" }, { order: "asc" }], take: 30,
        select: { ...courseQuestionSelect, difficulty: true, course: { select: { title: true, slug: true, category: true, subject: true } } },
      }) as QuestionContentRow[];
      return json({ results: rows.map((row) => {
        const question = publicCourseQuestion(row);
        return { ...question, title: question.prompt, difficulty: row.difficulty, course: row.course.title, courseUrl: `/${CATEGORIES.find((category) => category.value === row.course.category)?.slug ?? "zakladni"}/${row.course.slug}`, subject: row.course.subject };
      }) });
    }

    if (type === "materials") {
      if (query.length < 2) return json({ results: [] });
      const rows = await prisma.lesson.findMany({
        where: { course: { published: true }, OR: [{ title: { contains: query, mode: "insensitive" } }, { content: { contains: query, mode: "insensitive" } }] },
        orderBy: [{ course: { title: "asc" } }, { order: "asc" }], take: 30,
        select: { id: true, title: true, slug: true, content: true, course: { select: { title: true, slug: true, category: true, subject: true } } },
      }) as LessonContentRow[];
      return json({ results: rows.map((row) => ({ id: row.id, title: row.title, content: row.content.slice(0, 24_000), course: row.course.title, subject: row.course.subject, url: `/${CATEGORIES.find((category) => category.value === row.course.category)?.slug ?? "zakladni"}/${row.course.slug}` })) });
    }

    if (type === "worksheet") {
      const session = await auth();
      const role = (session?.user as { role?: string } | undefined)?.role;
      if (!session?.user?.id) return json({ error: "login-required" }, 401);
      if (role !== "INSTRUCTOR" && role !== "ADMIN") return json({ error: "teacher-access-required" }, 403);
      const courseId = params.get("courseId")?.slice(0, 100);
      const subject = params.get("subject");
      const difficulty = Number(params.get("difficulty"));
      const take = Math.max(1, Math.min(200, Number(params.get("take")) || 40));
      const prompt = cleanQuery(params.get("q"));
      if (subject && !SUBJECT_VALUES.has(subject as never)) return json({ error: "invalid-subject" }, 400);
      const rows = await prisma.question.findMany({
        where: {
          ...(courseId ? { courseId } : {}),
          ...(subject ? { course: { published: true, subject: subject as never } } : { course: { published: true } }),
          ...(Number.isInteger(difficulty) && difficulty >= 1 && difficulty <= 5 ? { difficulty } : {}),
          ...(prompt ? { prompt: { contains: prompt, mode: "insensitive" } } : {}),
          ...notPlaceholderQuestion(),
        },
        orderBy: [{ course: { title: "asc" } }, { order: "asc" }], take,
        select: { ...courseQuestionSelect, difficulty: true, course: { select: { title: true, subject: true } } },
      }) as WorksheetQuestionRow[];
      return json({ results: rows.map(polishQuestion).map((row) => ({ id: row.id, prompt: row.prompt, options: row.options, correctIndex: row.correctIndex, explanation: row.explanation, difficulty: row.difficulty, course: row.course.title, subject: row.course.subject })) });
    }
    return json({ error: "invalid-type" }, 400);
  } catch {
    return json({ error: "content-unavailable" }, 503);
  }
}
