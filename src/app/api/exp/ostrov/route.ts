import type { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { hasFullAccessRole } from "@/lib/full-access";
import { prisma } from "@/lib/prisma";
import { withinRateLimit } from "@/lib/rate-limit";
import { sameOriginMutation } from "@/lib/request-origin";
import { applyIslandAction, createIslandState, normalizeIslandState } from "@/features/island/engine";
import type { IslandAction, IslandEnvelope } from "@/features/island/types";

const GAME = "exp:island:v1";
const MAX_BODY_BYTES = 2_048;
const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

function response(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers });
}

async function currentAdmin() {
  const session = await auth();
  const user = session?.user;
  return user?.id && hasFullAccessRole(user.role) ? user.id : null;
}

// The first GET does not write a row. Its question sequence must still match
// the first POST; a stable server-derived seed avoids accepting client state.
function seedForUser(userId: string): number {
  let seed = 2_166_136_261;
  for (let index = 0; index < userId.length; index += 1) {
    seed = Math.imul(seed ^ userId.charCodeAt(index), 16_777_619);
  }
  return (seed >>> 0) || 1;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasKeys(value: Record<string, unknown>, keys: string[]): boolean {
  const actual = Object.keys(value);
  return actual.length === keys.length && actual.every((key) => keys.includes(key));
}

function isAction(value: unknown): value is IslandAction {
  if (!isRecord(value) || typeof value.type !== "string") return false;
  const keys = (...fields: string[]) => hasKeys(value, ["type", ...fields]);
  switch (value.type) {
    case "visit":
      return keys("location") && typeof value.location === "string" && ["camp", "archive", "garden", "quarry", "workshop", "guardian", "observatory", "beacon"].includes(value.location);
    case "subject":
      return keys("subject") && typeof value.subject === "string" && ["math", "czech", "english", "nature"].includes(value.subject);
    case "difficulty":
      return keys("difficulty") && [1, 2, 3].includes(value.difficulty as number);
    case "answer":
      return keys("questionId", "option") && typeof value.questionId === "string" && value.questionId.length > 0 && value.questionId.length <= 300
        && Number.isInteger(value.option) && (value.option as number) >= 0 && (value.option as number) <= 3;
    case "plant":
    case "water":
    case "harvest":
      return keys("plot") && Number.isInteger(value.plot) && (value.plot as number) >= 0 && (value.plot as number) < 4;
    case "gather":
      return keys("resource") && (value.resource === "wood" || value.resource === "crystal");
    case "craft":
      return keys("recipe") && typeof value.recipe === "string" && ["tonic", "focus", "lens"].includes(value.recipe);
    case "battle-move":
      return keys("move") && typeof value.move === "string" && ["strike", "shield", "mend"].includes(value.move);
    case "solve":
      return keys("puzzle", "values") && typeof value.puzzle === "string" && ["balance", "fractions", "circuit"].includes(value.puzzle)
        && Array.isArray(value.values) && value.values.length <= 16
        && value.values.every((item) => typeof item === "number" && Number.isFinite(item) && Math.abs(item) <= 1_000_000);
    case "battle-start":
    case "battle-retreat":
    case "tonic":
    case "beacon":
    case "reset":
      return keys();
    default:
      return false;
  }
}

function isRevision(value: unknown): value is string | null {
  if (value === null) return true;
  if (typeof value !== "string" || value.length > 32) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString() === value;
}

async function readBody(request: Request): Promise<unknown> {
  const size = Number(request.headers.get("content-length") ?? 0);
  if (size > MAX_BODY_BYTES) throw new Error("body-too-large");
  if (!request.body) throw new Error("invalid-body");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new Error("body-too-large");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}

export async function GET() {
  try {
    const userId = await currentAdmin();
    if (!userId) return response({ error: "not-found" }, 404);
    const row = await prisma.idleState.findUnique({
      where: { userId_game: { userId, game: GAME } },
      select: { data: true, updatedAt: true },
    });
    const state = row ? normalizeIslandState(row.data) : createIslandState(seedForUser(userId));
    if (!state) return response({ error: "saved-state-invalid" }, 503);
    return response({ state, revision: row?.updatedAt.toISOString() ?? null, persistent: true } satisfies IslandEnvelope);
  } catch {
    return response({ error: "storage-unavailable" }, 503);
  }
}

export async function POST(request: Request) {
  try {
    const userId = await currentAdmin();
    if (!userId) return response({ error: "not-found" }, 404);
    if (!sameOriginMutation(request)) return response({ error: "forbidden" }, 403);
    if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return response({ error: "json-required" }, 415);
    }
    if (!(await withinRateLimit(`island:${userId}`, 180, 60))) {
      return response({ error: "rate-limited" }, 429);
    }

    let body: unknown;
    try {
      body = await readBody(request);
    } catch (error) {
      const tooLarge = error instanceof Error && error.message === "body-too-large";
      return response({ error: tooLarge ? "body-too-large" : "invalid-body" }, tooLarge ? 413 : 400);
    }
    if (!isRecord(body) || !hasKeys(body, ["action", "revision"]) || !isAction(body.action) || !isRevision(body.revision)) {
      return response({ error: "invalid-action" }, 400);
    }

    const row = await prisma.idleState.findUnique({
      where: { userId_game: { userId, game: GAME } },
      select: { data: true, updatedAt: true },
    });
    const revision = row?.updatedAt.toISOString() ?? null;
    if (body.revision !== revision) return response({ error: "revision-conflict" }, 409);
    const state = row ? normalizeIslandState(row.data) : createIslandState(seedForUser(userId));
    // A corrupt saved row is never silently replaced with a fresh game.
    if (!state) return response({ error: "saved-state-invalid" }, 503);
    const applied = applyIslandAction(state, body.action);
    if (applied === state) return response({ state, revision, persistent: true } satisfies IslandEnvelope);
    const next = normalizeIslandState(applied);
    if (!next) return response({ error: "state-transition-invalid" }, 503);

    const data = next as unknown as Prisma.InputJsonValue;
    if (!row) {
      const created = await prisma.idleState.create({
        data: { userId, game: GAME, data },
        select: { updatedAt: true },
      });
      return response({ state: next, revision: created.updatedAt.toISOString(), persistent: true } satisfies IslandEnvelope);
    }

    // Strictly increasing millisecond revisions also protect fast actions that
    // land in the same clock tick. The update is atomic across tabs/Workers.
    const updatedAt = new Date(Math.max(Date.now(), row.updatedAt.getTime() + 1));
    const updated = await prisma.idleState.updateMany({
      where: { userId, game: GAME, updatedAt: row.updatedAt },
      data: { data, updatedAt },
    });
    if (updated.count !== 1) return response({ error: "revision-conflict" }, 409);
    return response({ state: next, revision: updatedAt.toISOString(), persistent: true } satisfies IslandEnvelope);
  } catch (error) {
    // Two first actions can race to create the account's unique game row.
    if (isRecord(error) && error.code === "P2002") return response({ error: "revision-conflict" }, 409);
    return response({ error: "storage-unavailable" }, 503);
  }
}
