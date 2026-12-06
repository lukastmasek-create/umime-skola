import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ArenaSeasonError, listArenaSeasons, joinArenaSeason, publishArenaSeason, finalizeArenaSeason } from "@/lib/arena-seasons";
import { parseSeasonDraft, parseSeasonSlug } from "@/lib/arena-season-rules";

export const dynamic = "force-dynamic";
const reply = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
async function adminAllowed(userId?: string) {
  if (!userId) return false;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
  return user?.role === "ADMIN";
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const slug = url.searchParams.get("season");
    if (slug !== null && !parseSeasonSlug(slug)) return reply({ error: "invalid-season" }, 400);
    const pageRaw = Number(url.searchParams.get("page") ?? 1);
    const page = Number.isInteger(pageRaw) && pageRaw >= 1 && pageRaw <= 1000 ? pageRaw : 1;
    const session = await auth();
    const userId = session?.user?.id;
    const admin = url.searchParams.get("admin") === "1" && await adminAllowed(userId);
    return reply(await listArenaSeasons({ userId, slug, page, admin }));
  } catch (error) {
    console.error("[arena-seasons] read failed", error);
    return reply({ error: "unavailable" }, 503);
  }
}

export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin) return reply({ error: "forbidden" }, 403);
    if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({ error: "invalid-body" }, 400);
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) return reply({ error: "login-required" }, 401);
    const input: unknown = await request.json().catch(() => null);
    if (!input || typeof input !== "object" || Array.isArray(input)) return reply({ error: "invalid-body" }, 400);
    const body = input as Record<string, unknown>;
    if (body.action === "join") {
      const slug = parseSeasonSlug(body.slug);
      if (!slug) return reply({ error: "invalid-season" }, 400);
      return reply(await joinArenaSeason(slug, userId));
    }
    if (!await adminAllowed(userId)) return reply({ error: "forbidden" }, 403);
    if (body.action === "create") {
      const draft = parseSeasonDraft(body);
      if (!draft || draft.registrationClosesAt.getTime() <= Date.now()) return reply({ error: "invalid-draft" }, 400);
      const season = await prisma.arenaSeason.create({ data: draft, select: { slug: true } });
      return reply(season, 201);
    }
    const slug = parseSeasonSlug(body.slug);
    if (!slug) return reply({ error: "invalid-season" }, 400);
    if (body.action === "publish") return reply(await publishArenaSeason(slug));
    if (body.action === "finalize") return reply(await finalizeArenaSeason(slug));
    return reply({ error: "invalid-action" }, 400);
  } catch (error) {
    if (error instanceof ArenaSeasonError) return reply({ error: error.code }, error.status);
    if ((error as { code?: string }).code === "P2002") return reply({ error: "already-exists" }, 409);
    console.error("[arena-seasons] write failed", error);
    return reply({ error: "unavailable" }, 503);
  }
}
