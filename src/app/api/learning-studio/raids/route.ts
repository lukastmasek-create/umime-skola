import { NextResponse } from "next/server";
import type { JsonObject } from "@/lib/feature-studio/json";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sameOriginMutation } from "@/lib/request-origin";
import { withinRateLimit } from "@/lib/rate-limit";
import { raidPhaseFor, raidQuestion, RAID_BOSSES, type RaidDifficulty, type RaidQuestion } from "@/lib/feature-studio/raids";

export const dynamic = "force-dynamic";
const CONFIG_CATEGORY = "studio-raid-config";
const CONFIG_TOPIC = "active-event";
const DEFAULT_EVENT = { id: "raid-season-preview", title: "Výprava ve zkušebním režimu", bossId: "stone-guardian", maxHealth: 900, status: "active", createdAt: null as string | null };
const DIFFICULTIES: RaidDifficulty[] = ["easy", "normal", "hard"];

type Submission = { questionId: string; correct: boolean; submittedAt: string };
type TransactionClient = Omit<typeof prisma, "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends">;
type RaidHistoryRow = { message: string; status: string; createdAt: Date; details: unknown };
function json(body: unknown, status = 200) { return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store, max-age=0" } }); }
function clean(value: unknown, max: number) { return typeof value === "string" ? value.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max) : ""; }
function roleOf(session: unknown) { return ((session as { user?: { role?: string } } | null)?.user)?.role; }
function obj(value: unknown): Record<string, unknown> { return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {}; }
function normalizeSubmissions(value: unknown): Submission[] {
  if (!Array.isArray(value)) return [];
  return value.slice(-80).flatMap((entry) => {
    const item = obj(entry);
    if (typeof item.questionId !== "string" || typeof item.correct !== "boolean" || typeof item.submittedAt !== "string") return [];
    return [{ questionId: item.questionId.slice(0, 120), correct: item.correct, submittedAt: item.submittedAt.slice(0, 40) }];
  });
}
function getQuestion(bossId: string, questionId: string): RaidQuestion | null {
  const boss = RAID_BOSSES.find((item) => item.id === bossId);
  if (!boss) return null;
  for (let phase = 0; phase < boss.phases.length; phase++) {
    for (const difficulty of DIFFICULTIES) {
      const question = raidQuestion(boss, phase, difficulty);
      if (question?.id === questionId) return question;
    }
  }
  return null;
}
function sumDamage(bossId: string, rows: Array<{ data: unknown }>) {
  let damage = 0;
  let answers = 0;
  let correct = 0;
  for (const row of rows) {
    const data = obj(row.data);
    for (const submission of normalizeSubmissions(data.submissions)) {
      const question = getQuestion(bossId, submission.questionId);
      if (!question) continue;
      answers++;
      if (submission.correct) { correct++; damage += question.damage; }
    }
  }
  return { damage, answers, correct };
}

async function loadEvent() {
  const row = await prisma.contactMessage.findFirst({ where: { category: CONFIG_CATEGORY, topic: CONFIG_TOPIC }, orderBy: { createdAt: "desc" }, select: { id: true, message: true, details: true, status: true, createdAt: true } });
  if (!row) return DEFAULT_EVENT;
  const details = obj(row.details);
  const bossId = typeof details.bossId === "string" && RAID_BOSSES.some((boss) => boss.id === details.bossId) ? details.bossId : DEFAULT_EVENT.bossId;
  const maxHealth = typeof details.maxHealth === "number" && details.maxHealth >= 300 && details.maxHealth <= 20_000 ? Math.round(details.maxHealth) : DEFAULT_EVENT.maxHealth;
  const title = typeof details.title === "string" ? details.title.slice(0, 80) : row.message.slice(0, 80);
  return { id: row.id, title, bossId, maxHealth, status: row.status, createdAt: row.createdAt.toISOString() };
}

function safeQuestion(question: RaidQuestion, attempted: boolean) {
  return { id: question.id, difficulty: question.difficulty, prompt: question.prompt, options: question.options, damage: question.damage, attempted };
}

async function currentSnapshot(userId: string) {
  const event = await loadEvent();
  const boss = RAID_BOSSES.find((item) => item.id === event.bossId) ?? RAID_BOSSES[0];
  const game = `ush:raid:${event.id}`;
  const [rows, own] = await Promise.all([
    prisma.idleState.findMany({ where: { game }, select: { data: true } }),
    prisma.idleState.findUnique({ where: { userId_game: { userId, game } }, select: { data: true } }),
  ]);
  const global = sumDamage(boss.id, rows);
  const me = sumDamage(boss.id, own ? [{ data: own.data }] : []);
  const ownSubs = own ? normalizeSubmissions(obj(own.data).submissions) : [];
  const attempted = new Set(ownSubs.map((submission) => submission.questionId));
  const phaseIndex = raidPhaseFor({ ...boss, maxHealth: event.maxHealth }, global.damage);
  const questions = phaseIndex < boss.phases.length ? DIFFICULTIES.map((difficulty) => raidQuestion(boss, phaseIndex, difficulty)).filter((item): item is RaidQuestion => !!item).map((item) => safeQuestion(item, attempted.has(item.id))) : [];
  const history = await prisma.contactMessage.findMany({ where: { category: CONFIG_CATEGORY, topic: CONFIG_TOPIC }, orderBy: { createdAt: "desc" }, take: 8, select: { message: true, status: true, createdAt: true, details: true } }) as RaidHistoryRow[];
  const historyItems = history.map((item) => ({ title: String(obj(item.details).title ?? item.message).slice(0, 80), bossId: String(obj(item.details).bossId ?? ""), status: item.status, createdAt: item.createdAt.toISOString() }));
  return {
    event: { id: event.id, title: event.title, bossId: boss.id, bossTitle: boss.title, epithet: boss.epithet, environment: boss.environment, mark: boss.mark, status: event.status, maxHealth: event.maxHealth, health: Math.max(0, event.maxHealth - global.damage), reward: boss.reward, createdAt: event.createdAt },
    phase: phaseIndex < boss.phases.length ? phaseIndex + 1 : boss.phases.length,
    phaseTitle: phaseIndex < boss.phases.length ? boss.phases[phaseIndex].title : "Výprava dokončena",
    global: { damage: global.damage, answers: global.answers, correct: global.correct },
    personal: { damage: me.damage, answers: me.answers, correct: me.correct, earnedCosmetic: me.correct >= 3 ? boss.reward : null },
    questions,
    history: historyItems,
    admin: false,
  };
}

export async function GET() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return json({ loggedIn: false });
  try {
    const snapshot = await currentSnapshot(userId);
    return json({ loggedIn: true, role: roleOf(session), ...snapshot, admin: roleOf(session) === "ADMIN" });
  } catch {
    return json({ error: "raid-unavailable" }, 503);
  }
}

export async function POST(request: Request) {
  if (!sameOriginMutation(request)) return json({ error: "forbidden" }, 403);
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return json({ error: "login-required" }, 401);
  const body = await request.json().catch(() => null) as { action?: unknown; questionId?: unknown; choice?: unknown; title?: unknown; bossId?: unknown; maxHealth?: unknown; status?: unknown } | null;
  const action = clean(body?.action, 20) || "contribute";

  if (action === "configure") {
    if (roleOf(session) !== "ADMIN") return json({ error: "admin-access-required" }, 403);
    const title = clean(body?.title, 80);
    const bossId = clean(body?.bossId, 50);
    const maxHealth = Math.round(Number(body?.maxHealth));
    const status = clean(body?.status, 20);
    if (title.length < 3 || !RAID_BOSSES.some((boss) => boss.id === bossId) || !Number.isFinite(maxHealth) || maxHealth < 300 || maxHealth > 20_000 || !["active", "paused", "ended"].includes(status)) return json({ error: "invalid-event-config" }, 400);
    try {
      const eventDetails = { title, bossId, maxHealth, configuredAt: new Date().toISOString(), configuredBy: userId, auditHistory: [{ action: "configured", at: new Date().toISOString(), actorId: userId }] } as JsonObject;
      const created = await prisma.$transaction(async (tx: TransactionClient) => {
        await tx.contactMessage.updateMany({ where: { category: CONFIG_CATEGORY, topic: CONFIG_TOPIC, status: { in: ["active", "paused"] } }, data: { status: "archived" } });
        return tx.contactMessage.create({ data: { category: CONFIG_CATEGORY, topic: CONFIG_TOPIC, name: "Nastavení události", email: "", message: title, details: eventDetails, locale: "cs", status, userId }, select: { id: true } });
      });
      return json({ ok: true, eventId: created.id });
    } catch {
      return json({ error: "event-config-unavailable" }, 503);
    }
  }

  if (action !== "contribute") return json({ error: "invalid-action" }, 400);
  const questionId = clean(body?.questionId, 120);
  const choice = Number(body?.choice);
  if (!questionId || !Number.isInteger(choice) || choice < 0 || choice > 2) return json({ error: "invalid-answer" }, 400);
  if (!(await withinRateLimit(`raid-answer:${userId}`, 30, 3600))) return json({ error: "rate-limited" }, 429);

  try {
    const event = await loadEvent();
    if (event.status !== "active") return json({ error: "event-not-active" }, 409);
    const boss = RAID_BOSSES.find((item) => item.id === event.bossId) ?? RAID_BOSSES[0];
    const game = `ush:raid:${event.id}`;
    const outcome = await prisma.$transaction(async (tx: TransactionClient) => {
      // Serializuje vlastní pokusy jednoho účtu i při dvojitém kliknutí; event lock nepoužívá klientská data.
      const lockKey = `${userId}:${game}`;
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))`;
      const own = await tx.idleState.findUnique({ where: { userId_game: { userId, game } }, select: { data: true } });
      const submissions = own ? normalizeSubmissions(obj(own.data).submissions) : [];
      if (submissions.some((submission) => submission.questionId === questionId)) return { error: "already-attempted" as const };
      const globalRows = await tx.idleState.findMany({ where: { game }, select: { data: true } });
      const total = sumDamage(boss.id, globalRows);
      const phaseIndex = raidPhaseFor({ ...boss, maxHealth: event.maxHealth }, total.damage);
      if (phaseIndex >= boss.phases.length) return { error: "event-complete" as const };
      const expectedQuestions = DIFFICULTIES.map((difficulty) => raidQuestion(boss, phaseIndex, difficulty)).filter((item): item is RaidQuestion => !!item);
      const question = expectedQuestions.find((item) => item.id === questionId);
      if (!question) return { error: "stale-question" as const };
      const correct = choice === question.correctIndex;
      const submission: Submission = { questionId, correct, submittedAt: new Date().toISOString() };
      const next = { submissions: [...submissions, submission] } as JsonObject;
      await tx.idleState.upsert({ where: { userId_game: { userId, game } }, create: { userId, game, data: next }, update: { data: next } });
      return { correct, damage: correct ? question.damage : 0, explanation: question.explanation, newHealth: Math.max(0, event.maxHealth - total.damage - (correct ? question.damage : 0)), phase: phaseIndex + 1 };
    });
    if ("error" in outcome) return json({ error: outcome.error }, outcome.error === "already-attempted" ? 409 : 400);
    const snapshot = await currentSnapshot(userId);
    return json({ ok: true, ...outcome, personal: snapshot.personal, event: snapshot.event, phase: snapshot.phase, phaseTitle: snapshot.phaseTitle, global: snapshot.global });
  } catch {
    return json({ error: "raid-save-unavailable" }, 503);
  }
}
