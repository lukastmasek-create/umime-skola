import { prisma } from "@/lib/prisma";
import { settingsFromRow, parseSettingsPatch } from "@/lib/social/settings";
import { generateSlug } from "@/lib/social/slug";
import { countsFromGroups } from "@/lib/social/reactions";
import { badRequest, readBody, reply, tooMany, unauthorized, unavailable } from "@/lib/social/http";
import { countFriends, currentUserId, ensureProfileRow, reactionCounts } from "@/lib/social/server";
import { userAllowed } from "@/lib/social/rate";

export const dynamic = "force-dynamic";

// Nastavení veřejného profilu (jen majitel). Slug je v odpovědi jen pro přihlášeného majitele.
export async function GET() {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  try {
    if (!(await userAllowed("settings", userId))) return tooMany();
    const [row, groups, friends, incoming] = await Promise.all([
      prisma.publicProfile.findUnique({ where: { userId } }),
      reactionCounts(userId),
      countFriends(userId),
      prisma.friendship.count({ where: { addresseeId: userId, status: "PENDING" } }),
    ]);
    return reply({
      slug: row?.slug ?? null,
      settings: settingsFromRow(row),
      reactions: countsFromGroups(groups),
      friends,
      incoming,
    });
  } catch {
    return unavailable();
  }
}

// POST { action?: "save", enabled?, allowFriendRequests?, allowReactions?, show?: { name?, level?, rank?, achievements? } }
// POST { action: "regenerate-slug" }
export async function POST(request: Request) {
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const body = await readBody(request);
  if (!body) return badRequest();
  const action = body.action === undefined ? "save" : body.action;
  if (action !== "save" && action !== "regenerate-slug") return badRequest();

  try {
    if (!(await userAllowed("settings", userId))) return tooMany();

    if (action === "regenerate-slug") {
      if (Object.keys(body).some((k) => k !== "action")) return badRequest();
      await ensureProfileRow(userId);
      for (let attempt = 0; attempt < 5; attempt++) {
        try {
          const row = await prisma.publicProfile.update({ where: { userId }, data: { slug: generateSlug() } });
          return reply({ slug: row.slug, settings: settingsFromRow(row) });
        } catch (error) {
          if ((error as { code?: string }).code !== "P2002") throw error;
        }
      }
      return unavailable();
    }

    const patch = parseSettingsPatch(body);
    if (!patch) return badRequest();
    await ensureProfileRow(userId);
    const row = Object.keys(patch).length
      ? await prisma.publicProfile.update({ where: { userId }, data: patch })
      : await prisma.publicProfile.findUniqueOrThrow({ where: { userId } });
    return reply({ slug: row.slug, settings: settingsFromRow(row) });
  } catch {
    return unavailable();
  }
}
