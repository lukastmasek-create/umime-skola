import { courseQuestionSelect, polishQuestion } from "@/lib/question-copy/server";
import { NextResponse } from "next/server";
import type { JsonObject } from "@/lib/feature-studio/json";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sameOriginMutation } from "@/lib/request-origin";
import { withinRateLimit } from "@/lib/rate-limit";
import { notPlaceholderQuestion } from "@/lib/placeholder-questions";

export const dynamic = "force-dynamic";
const CATEGORIES = new Set(["incorrect-answer", "unclear", "typo", "duplicate", "outdated", "difficulty", "missing-explanation", "formatting"]);
const CATEGORY_LABELS: Record<string, string> = {
  "incorrect-answer": "Nesprávná odpověď", unclear: "Nejasné zadání", typo: "Překlep", duplicate: "Duplicitní otázka",
  outdated: "Zastaralé informace", difficulty: "Nesprávná obtížnost", "missing-explanation": "Chybějící vysvětlení", formatting: "Formátování",
};
const REPORT_CATEGORY = "question-quality-report";

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store, max-age=0" } });
}
function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ").trim().slice(0, max) : "";
}
function roleOf(session: unknown) {
  return ((session as { user?: { role?: string } } | null)?.user)?.role;
}
function safeDetails(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
type ReportRow = { id: string; topic: string; message: string; details: unknown; status: string; createdAt: Date };
type ReportQuestion = { id: string; prompt: string; options: string[]; correctIndex: number; explanation: string; course: { title: string } };

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return json({ error: "login-required" }, 401);
  if (roleOf(session) !== "ADMIN") return json({ error: "admin-access-required" }, 403);
  const params = new URL(request.url).searchParams;
  const status = params.get("status");
  const query = clean(params.get("q"), 80);
  try {
    const rows = await prisma.contactMessage.findMany({
      where: { category: REPORT_CATEGORY, ...(status && ["new", "triage", "approved", "rejected", "resolved"].includes(status) ? { status } : {}), ...(query ? { OR: [{ message: { contains: query, mode: "insensitive" } }, { topic: { contains: query, mode: "insensitive" } }] } : {}) },
      orderBy: [{ status: "asc" }, { createdAt: "asc" }], take: 150,
      select: { id: true, topic: true, message: true, details: true, status: true, createdAt: true },
    }) as ReportRow[];
    const questionIds = [...new Set(rows.map((row) => String(safeDetails(row.details).questionId ?? "")).filter(Boolean))];
    const questions = (questionIds.length ? await prisma.question.findMany({ where: { id: { in: questionIds }, course: { published: true } }, select: { ...courseQuestionSelect, course: { select: { title: true } } } }) : []) as ReportQuestion[];
    const questionById = new Map(questions.map((question) => [question.id, polishQuestion(question)]));
    return json({ reports: rows.map((row) => {
      const details = safeDetails(row.details);
      const questionId = String(details.questionId ?? "");
      const history = Array.isArray(details.auditHistory) ? details.auditHistory.slice(-30).map((entry) => {
        const item = safeDetails(entry);
        return { action: clean(item.action, 40), at: clean(item.at, 40), note: clean(item.note, 500) };
      }) : [];
      return {
        id: row.id, questionId, category: clean(details.category, 40), categoryLabel: CATEGORY_LABELS[String(details.category)] ?? "Jiný problém",
        suggestion: clean(details.suggestion, 1_000), message: clean(row.message, 1_400), status: row.status, createdAt: row.createdAt.toISOString(),
        current: questionById.get(questionId) ?? null, history,
      };
    }) });
  } catch {
    return json({ error: "report-queue-unavailable" }, 503);
  }
}

export async function POST(request: Request) {
  if (!sameOriginMutation(request)) return json({ error: "forbidden" }, 403);
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return json({ error: "login-required" }, 401);
  const body = await request.json().catch(() => null) as { questionId?: unknown; category?: unknown; details?: unknown; suggestion?: unknown } | null;
  const questionId = clean(body?.questionId, 100);
  const category = clean(body?.category, 40);
  const details = clean(body?.details, 900);
  const suggestion = clean(body?.suggestion, 1_000);
  if (!questionId || !CATEGORIES.has(category) || details.length < 8) return json({ error: "invalid-report" }, 400);
  if (!(await withinRateLimit(`question-report:${userId}`, 5, 900))) return json({ error: "rate-limited" }, 429);
  try {
    const question = await prisma.question.findFirst({ where: { id: questionId, course: { published: true }, ...notPlaceholderQuestion() }, select: { id: true } });
    if (!question) return json({ error: "question-not-found" }, 404);
    const topic = `question:${questionId}:${category}`;
    const duplicate = await prisma.contactMessage.findFirst({ where: { category: REPORT_CATEGORY, topic, userId, status: { in: ["new", "triage", "approved"] } }, select: { id: true } });
    if (duplicate) return json({ error: "duplicate-report" }, 409);
    const reportDetails = {
      questionId,
      category,
      suggestion,
      auditHistory: [{ action: "submitted", at: new Date().toISOString(), actorId: userId, note: "Report přijato do fronty; otázka nebyla změněna." }],
    } as JsonObject;
    const row = await prisma.contactMessage.create({
      data: { category: REPORT_CATEGORY, topic, name: "Oznamovatel", email: "", message: `${CATEGORY_LABELS[category]}: ${details}`, details: reportDetails, locale: "cs", status: "new", userId },
      select: { id: true, createdAt: true },
    });
    return json({ ok: true, reportId: row.id, createdAt: row.createdAt.toISOString() }, 201);
  } catch {
    return json({ error: "report-save-unavailable" }, 503);
  }
}

export async function PATCH(request: Request) {
  if (!sameOriginMutation(request)) return json({ error: "forbidden" }, 403);
  const session = await auth();
  const actorId = session?.user?.id;
  if (!actorId) return json({ error: "login-required" }, 401);
  if (roleOf(session) !== "ADMIN") return json({ error: "admin-access-required" }, 403);
  const body = await request.json().catch(() => null) as { id?: unknown; status?: unknown; note?: unknown } | null;
  const id = clean(body?.id, 100);
  const status = clean(body?.status, 20);
  const note = clean(body?.note, 500);
  if (!id || !["triage", "approved", "rejected", "resolved"].includes(status)) return json({ error: "invalid-review" }, 400);
  try {
    const row = await prisma.contactMessage.findFirst({ where: { id, category: REPORT_CATEGORY }, select: { id: true, details: true } });
    if (!row) return json({ error: "report-not-found" }, 404);
    const details = safeDetails(row.details);
    const previousHistory = Array.isArray(details.auditHistory) ? details.auditHistory.slice(-29) : [];
    const nextDetails = { ...details, auditHistory: [...previousHistory, { action: status, at: new Date().toISOString(), actorId, note }] } as JsonObject;
    await prisma.contactMessage.updateMany({ where: { id, category: REPORT_CATEGORY }, data: { status, details: nextDetails } });
    return json({ ok: true, status, questionChanged: false });
  } catch {
    return json({ error: "review-save-unavailable" }, 503);
  }
}
