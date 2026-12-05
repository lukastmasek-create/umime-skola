import { prisma } from "@/lib/prisma";
import { parseSlug } from "@/lib/social/slug";
import { countsFromGroups, isReactionKind, toggleDecision } from "@/lib/social/reactions";
import { badRequest, notFound, readBody, reply, tooMany, unauthorized, unavailable } from "@/lib/social/http";
import { currentUserId, reactionCounts } from "@/lib/social/server";
import { userAllowed } from "@/lib/social/rate";

export const dynamic = "force-dynamic";

// POST { kind: "star" | "clap" | "fire" | "heart" }: přepne reakci (je-li, odebere; není-li, přidá).
// Jen přihlášený, jen na cizí profil, který je zapnutý a reakce povoluje (jinak stejné 404 jako u neexistujícího).
export async function POST(request: Request, ctx: RouteContext<"/api/verejny-profil/[slug]/reakce">) {
  const { slug: rawSlug } = await ctx.params;
  const userId = await currentUserId();
  if (!userId) return unauthorized();
  const body = await readBody(request);
  if (!body || !isReactionKind(body.kind) || Object.keys(body).some((k) => k !== "kind")) return badRequest();
  const kind = body.kind;
  const slug = parseSlug(rawSlug);
  if (!slug) return notFound();

  try {
    if (!(await userAllowed("reaction", userId))) return tooMany();
    const target = await prisma.publicProfile.findUnique({ where: { slug }, select: { userId: true, enabled: true, allowReactions: true } });
    if (!target || !target.enabled || !target.allowReactions) return notFound();
    if (target.userId === userId) return badRequest("Na vlastní profil reagovat nejde.");

    const key = { fromUserId_toUserId_kind: { fromUserId: userId, toUserId: target.userId, kind } };
    const existing = await prisma.profileReaction.findUnique({ where: key, select: { id: true } });
    const action = toggleDecision(existing !== null);
    if (action === "remove") {
      await prisma.profileReaction.deleteMany({ where: { fromUserId: userId, toUserId: target.userId, kind } });
    } else {
      try {
        await prisma.profileReaction.create({ data: { fromUserId: userId, toUserId: target.userId, kind } });
      } catch (error) {
        // Souběžné dvojí kliknutí: unikátní klíč drží jednu reakci, výsledek je stejný jako „přidáno“.
        if ((error as { code?: string }).code !== "P2002") throw error;
      }
    }
    return reply({ active: action === "add", reactions: countsFromGroups(await reactionCounts(target.userId)) });
  } catch {
    return unavailable();
  }
}
