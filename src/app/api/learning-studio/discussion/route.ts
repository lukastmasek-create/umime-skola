import { courseQuestionSelect, polishQuestion } from "@/lib/question-copy/server";
import { NextResponse } from "next/server";
import type { JsonObject } from "@/lib/feature-studio/json";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sameOriginMutation } from "@/lib/request-origin";
import { withinRateLimit } from "@/lib/rate-limit";
import { notPlaceholderQuestion } from "@/lib/placeholder-questions";

export const dynamic = "force-dynamic";
const CATEGORY = "question-discussion-test";
const REPORT_CATEGORY = "question-discussion-report";

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store, max-age=0" } });
}
function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "";
}
function roleOf(session: unknown) { return ((session as { user?: { role?: string } } | null)?.user)?.role; }
function detailsObject(value: unknown): Record<string, unknown> { return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {}; }
function teacherSafeText(text: string) {
  return !/(https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,}|\b\d{9,}\b)/i.test(text);
}
type DiscussionRow = { id: string; message: string; details: unknown; status: string; createdAt: Date };
type DiscussionReportRow = { id: string; message: string; details: unknown; createdAt: Date };

async function staffSession() {
  const session = await auth();
  if (!session?.user?.id) return { error: "login-required" as const, status: 401 as const };
  const role = roleOf(session);
  if (role !== "INSTRUCTOR" && role !== "ADMIN") return { error: "staff-access-required" as const, status: 403 as const };
  return { session, userId: session.user.id, role };
}

export async function GET(request: Request) {
  const access = await staffSession();
  if ("error" in access) return json({ error: access.error }, access.status);
  const params = new URL(request.url).searchParams;
  const questionId = clean(params.get("questionId"), 100);
  if (!questionId) return json({ error: "question-required" }, 400);
  try {
    const question = await prisma.question.findFirst({ where: { id: questionId, course: { published: true }, ...notPlaceholderQuestion() }, select: { ...courseQuestionSelect, course: { select: { title: true } } } });
    if (!question) return json({ error: "question-not-found" }, 404);
    const rows = await prisma.contactMessage.findMany({ where: { category: CATEGORY, topic: `question:${questionId}`, ...(access.role === "ADMIN" ? { status: { in: ["visible", "hidden"] } } : { status: "visible" }) }, orderBy: { createdAt: "asc" }, take: 300, select: { id: true, message: true, details: true, status: true, createdAt: true } }) as DiscussionRow[];
    const posts = rows.map((row) => {
      const details = detailsObject(row.details);
      const helpfulBy = Array.isArray(details.helpfulBy) ? details.helpfulBy.filter((id): id is string => typeof id === "string").slice(0, 500) : [];
      return {
        id: row.id,
        body: clean(row.message, 1_800),
        parentId: typeof details.parentId === "string" ? details.parentId : null,
        helpfulCount: helpfulBy.length,
        helpfulByMe: helpfulBy.includes(access.userId),
        teacherAnswer: details.teacherAnswer === true,
        hidden: row.status === "hidden",
        createdAt: row.createdAt.toISOString(),
      };
    });
    const reports = params.get("reports") === "1" && access.role === "ADMIN"
      ? ((await prisma.contactMessage.findMany({ where: { category: REPORT_CATEGORY, topic: `question:${questionId}`, status: "new" }, orderBy: { createdAt: "asc" }, take: 100, select: { id: true, message: true, details: true, createdAt: true } })) as DiscussionReportRow[]).map((row) => ({ id: row.id, postId: clean(detailsObject(row.details).postId, 100), reason: clean(row.message, 400), createdAt: row.createdAt.toISOString() }))
      : [];
    return json({ question: { id: question.id, prompt: polishQuestion(question).prompt, course: question.course.title }, posts, role: access.role, reports });
  } catch {
    return json({ error: "discussion-unavailable" }, 503);
  }
}

export async function POST(request: Request) {
  if (!sameOriginMutation(request)) return json({ error: "forbidden" }, 403);
  const access = await staffSession();
  if ("error" in access) return json({ error: access.error }, access.status);
  const body = await request.json().catch(() => null) as { action?: unknown; questionId?: unknown; body?: unknown; parentId?: unknown; postId?: unknown; reportId?: unknown; hidden?: unknown; reason?: unknown } | null;
  const action = clean(body?.action, 20) || "post";
  const questionId = clean(body?.questionId, 100);
  if (!questionId) return json({ error: "question-required" }, 400);

  try {
    const question = await prisma.question.findFirst({ where: { id: questionId, course: { published: true }, ...notPlaceholderQuestion() }, select: { id: true } });
    if (!question) return json({ error: "question-not-found" }, 404);

    if (action === "report") {
      const postId = clean(body?.postId, 100);
      const reason = clean(body?.reason, 400);
      if (!postId || reason.length < 5) return json({ error: "invalid-report" }, 400);
      const post = await prisma.contactMessage.findFirst({ where: { id: postId, category: CATEGORY, topic: `question:${questionId}`, status: "visible" }, select: { id: true } });
      if (!post) return json({ error: "post-not-found" }, 404);
      if (!(await withinRateLimit(`question-discussion-report:${access.userId}`, 5, 900))) return json({ error: "rate-limited" }, 429);
      const duplicate = await prisma.contactMessage.findFirst({ where: { category: REPORT_CATEGORY, topic: `question:${questionId}`, userId: access.userId, status: "new", details: { path: ["postId"], equals: postId } }, select: { id: true } });
      if (duplicate) return json({ error: "duplicate-report" }, 409);
      const details = { postId, reason, auditHistory: [{ action: "submitted", at: new Date().toISOString(), actorId: access.userId }] } as JsonObject;
      await prisma.contactMessage.create({ data: { category: REPORT_CATEGORY, topic: `question:${questionId}`, name: "Hlášení příspěvku", email: "", message: reason, details, status: "new", locale: "cs", userId: access.userId } });
      return json({ ok: true });
    }

    if (action === "helpful") {
      const postId = clean(body?.postId, 100);
      const row = await prisma.contactMessage.findFirst({ where: { id: postId, category: CATEGORY, topic: `question:${questionId}`, status: "visible" }, select: { id: true, details: true } });
      if (!row) return json({ error: "post-not-found" }, 404);
      const details = detailsObject(row.details);
      const before = Array.isArray(details.helpfulBy) ? details.helpfulBy.filter((id): id is string => typeof id === "string").slice(0, 500) : [];
      const next = before.includes(access.userId) ? before.filter((id) => id !== access.userId) : [...before, access.userId];
      await prisma.contactMessage.updateMany({ where: { id: row.id, category: CATEGORY }, data: { details: { ...details, helpfulBy: next } as JsonObject } });
      return json({ ok: true, helpfulCount: next.length, helpfulByMe: next.includes(access.userId) });
    }

    if (action === "moderate") {
      if (access.role !== "ADMIN") return json({ error: "admin-access-required" }, 403);
      const postId = clean(body?.postId, 100);
      const row = await prisma.contactMessage.findFirst({ where: { id: postId, category: CATEGORY, topic: `question:${questionId}` }, select: { id: true, details: true } });
      if (!row) return json({ error: "post-not-found" }, 404);
      const hidden = body?.hidden === true;
      const details = detailsObject(row.details);
      await prisma.contactMessage.updateMany({ where: { id: row.id, category: CATEGORY }, data: { status: hidden ? "hidden" : "visible", details: { ...details, moderatedAt: new Date().toISOString(), moderatedBy: access.userId } as JsonObject } });
      return json({ ok: true, hidden });
    }

    if (action === "review-report") {
      if (access.role !== "ADMIN") return json({ error: "admin-access-required" }, 403);
      const reportId = clean(body?.reportId, 100);
      const row = await prisma.contactMessage.findFirst({ where: { id: reportId, category: REPORT_CATEGORY, topic: `question:${questionId}`, status: "new" }, select: { id: true, details: true } });
      if (!row) return json({ error: "report-not-found" }, 404);
      const details = detailsObject(row.details);
      const history = Array.isArray(details.auditHistory) ? details.auditHistory.slice(-19) : [];
      await prisma.contactMessage.updateMany({ where: { id: row.id, category: REPORT_CATEGORY, status: "new" }, data: { status: "resolved", details: { ...details, auditHistory: [...history, { action: "resolved", at: new Date().toISOString(), actorId: access.userId }] } as JsonObject } });
      return json({ ok: true, questionChanged: false });
    }

    if (action !== "post") return json({ error: "invalid-action" }, 400);
    const text = clean(body?.body, 1_800);
    const parentId = clean(body?.parentId, 100) || null;
    if (text.length < 8 || !teacherSafeText(text)) return json({ error: "unsafe-or-short-post" }, 400);
    if (!(await withinRateLimit(`question-discussion:${access.userId}`, 8, 300))) return json({ error: "rate-limited" }, 429);
    if (parentId) {
      const parent = await prisma.contactMessage.findFirst({ where: { id: parentId, category: CATEGORY, topic: `question:${questionId}`, status: "visible" }, select: { id: true } });
      if (!parent) return json({ error: "parent-not-found" }, 404);
    }
    const name = clean(access.session.user?.name, 40) || (access.role === "ADMIN" ? "Správce" : "Učitel/ka");
    const data = { parentId, teacherAnswer: access.role === "INSTRUCTOR" || access.role === "ADMIN", helpfulBy: [] } as JsonObject;
    const row = await prisma.contactMessage.create({ data: { category: CATEGORY, topic: `question:${questionId}`, name, email: "", message: text, details: data, status: "visible", locale: "cs", userId: access.userId }, select: { id: true, createdAt: true } });
    return json({ ok: true, post: { id: row.id, body: text, parentId, helpfulCount: 0, helpfulByMe: false, teacherAnswer: access.role === "INSTRUCTOR" || access.role === "ADMIN", createdAt: row.createdAt.toISOString() } }, 201);
  } catch {
    return json({ error: "discussion-save-unavailable" }, 503);
  }
}
