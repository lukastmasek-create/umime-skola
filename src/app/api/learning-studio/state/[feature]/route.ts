import { NextResponse } from "next/server";
import type { JsonObject } from "@/lib/feature-studio/json";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sameOriginMutation } from "@/lib/request-origin";
import { withinRateLimit } from "@/lib/rate-limit";
import { isFeatureId, REMOTE_STATE_FEATURES } from "@/lib/feature-studio/features";

const GAME_PREFIX = "ush:studio:";
const MAX_BYTES = 90_000;

function response(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store, max-age=0" } });
}

function checkJson(value: unknown, depth = 0, stats = { bytes: 0, nodes: 0 }): boolean {
  if (depth > 8 || stats.nodes++ > 6_000) return false;
  if (value === null || typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value) && Math.abs(value) <= 1e12;
  if (typeof value === "string") {
    const bytes = new TextEncoder().encode(value).length;
    stats.bytes += bytes;
    return bytes <= 50_000 && stats.bytes <= MAX_BYTES;
  }
  if (Array.isArray(value)) return value.length <= 2_000 && value.every((item) => checkJson(item, depth + 1, stats));
  if (typeof value !== "object") return false;
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length > 2_000) return false;
  return entries.every(([key, item]) => {
    if (["__proto__", "prototype", "constructor"].includes(key) || key.length > 100) return false;
    stats.bytes += new TextEncoder().encode(key).length;
    return stats.bytes <= MAX_BYTES && checkJson(item, depth + 1, stats);
  });
}

function stateForFeature(feature: string, value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value) || !checkJson(value)) return false;
  const state = value as Record<string, unknown>;
  if (feature === "zapisnik") {
    return Array.isArray(state.notebooks) && state.notebooks.length <= 30 && state.notebooks.every((book) => {
      if (!book || typeof book !== "object") return false;
      const bookData = book as Record<string, unknown>;
      const notes = bookData.notes;
      return typeof bookData.title === "string" && bookData.title.length <= 100 && Array.isArray(notes) && notes.length <= 150;
    });
  }
  if (feature === "tvurce-her") {
    return Array.isArray(state.projects) && state.projects.length <= 20 && state.projects.every((project) => {
      if (!project || typeof project !== "object") return false;
      const p = project as Record<string, unknown>;
      return typeof p.title === "string" && p.title.length <= 80 && Array.isArray(p.objects) && p.objects.length <= 250 && Array.isArray(p.scenes) && p.scenes.length <= 25;
    });
  }
  if (feature === "tabule") {
    return Array.isArray(state.pages) && state.pages.length <= 30 && state.pages.every((page) => {
      if (!page || typeof page !== "object") return false;
      const p = page as Record<string, unknown>;
      const elements = Array.isArray(p.elements) ? p.elements : p.objects;
      return typeof p.title === "string" && p.title.length <= 80 && Array.isArray(elements) && elements.length <= 500;
    });
  }
  return true;
}

async function currentUser() {
  const session = await auth();
  return session?.user?.id ?? null;
}

export async function GET(_request: Request, { params }: { params: Promise<{ feature: string }> }) {
  const { feature } = await params;
  if (!isFeatureId(feature) || !REMOTE_STATE_FEATURES.has(feature)) return response({ error: "not-found" }, 404);
  const userId = await currentUser();
  if (!userId) return response({ loggedIn: false, state: null });
  try {
    const row = await prisma.idleState.findUnique({ where: { userId_game: { userId, game: `${GAME_PREFIX}${feature}` } }, select: { data: true, updatedAt: true } });
    return response({ loggedIn: true, state: row?.data ?? null, updatedAt: row?.updatedAt?.toISOString() ?? null });
  } catch {
    return response({ error: "storage-unavailable" }, 503);
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ feature: string }> }) {
  if (!sameOriginMutation(request)) return response({ error: "forbidden" }, 403);
  const { feature } = await params;
  if (!isFeatureId(feature) || !REMOTE_STATE_FEATURES.has(feature)) return response({ error: "not-found" }, 404);
  const userId = await currentUser();
  if (!userId) return response({ error: "login-required" }, 401);
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BYTES + 1_000) return response({ error: "state-too-large" }, 413);
  const body = await request.json().catch(() => null) as { state?: unknown } | null;
  if (!body || !stateForFeature(feature, body.state)) return response({ error: "invalid-state" }, 400);
  if (!(await withinRateLimit(`studio-state:${feature}:${userId}`, 90, 60))) return response({ error: "rate-limited" }, 429);
  try {
    const data = body.state as JsonObject;
    const row = await prisma.idleState.upsert({
      where: { userId_game: { userId, game: `${GAME_PREFIX}${feature}` } },
      create: { userId, game: `${GAME_PREFIX}${feature}`, data },
      update: { data },
      select: { updatedAt: true },
    });
    return response({ ok: true, updatedAt: row.updatedAt.toISOString() });
  } catch {
    return response({ error: "storage-unavailable" }, 503);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ feature: string }> }) {
  if (!sameOriginMutation(request)) return response({ error: "forbidden" }, 403);
  const { feature } = await params;
  if (!isFeatureId(feature) || !REMOTE_STATE_FEATURES.has(feature)) return response({ error: "not-found" }, 404);
  const userId = await currentUser();
  if (!userId) return response({ error: "login-required" }, 401);
  try {
    await prisma.idleState.deleteMany({ where: { userId, game: `${GAME_PREFIX}${feature}` } });
    return response({ ok: true });
  } catch {
    return response({ error: "storage-unavailable" }, 503);
  }
}
