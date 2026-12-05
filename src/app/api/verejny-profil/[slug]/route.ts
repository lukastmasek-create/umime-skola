import { prisma } from "@/lib/prisma";
import { settingsFromRow } from "@/lib/social/settings";
import { parseSlug } from "@/lib/social/slug";
import { toPublicView } from "@/lib/social/projection";
import { canCompare, compareAchievements } from "@/lib/social/achievements";
import { countsFromGroups, isReactionKind } from "@/lib/social/reactions";
import { pairKey, relationshipOf, type FriendRow } from "@/lib/social/friendship";
import { notFound, reply, tooMany, unavailable } from "@/lib/social/http";
import { currentUserId, loadAchievementIds, loadAppearance, loadLevel, loadRank, reactionCounts } from "@/lib/social/server";
import { ipAllowed } from "@/lib/social/rate";

export const dynamic = "force-dynamic";

// Veřejné čtení profilu. Neexistující, soukromý i vypnutý profil dávají stejnou odpověď (404, no-store).
export async function GET(request: Request, ctx: RouteContext<"/api/verejny-profil/[slug]">) {
  const { slug: rawSlug } = await ctx.params;
  try {
    if (!(await ipAllowed("publicRead", request))) return tooMany();
    const slug = parseSlug(rawSlug);
    if (!slug) return notFound();
    const row = await prisma.publicProfile.findUnique({ where: { slug } });
    if (!row || !row.enabled) return notFound();

    const ownerId = row.userId;
    const settings = settingsFromRow(row);
    const viewerId = await currentUserId();

    const [appearance, level, rank, achievements, viewerRow, friendRow, counts, mine] = await Promise.all([
      loadAppearance(ownerId),
      settings.show.level ? loadLevel(ownerId) : null,
      settings.show.rank ? loadRank(ownerId) : null,
      settings.show.achievements ? loadAchievementIds(ownerId) : null,
      viewerId && viewerId !== ownerId ? prisma.publicProfile.findUnique({ where: { userId: viewerId } }) : null,
      viewerId && viewerId !== ownerId
        ? prisma.friendship.findUnique({ where: { pairKey: pairKey(viewerId, ownerId) }, select: { id: true, requesterId: true, addresseeId: true, status: true, updatedAt: true } })
        : null,
      settings.allowReactions ? reactionCounts(ownerId) : null,
      settings.allowReactions && viewerId && viewerId !== ownerId
        ? prisma.profileReaction.findMany({ where: { fromUserId: viewerId, toUserId: ownerId }, select: { kind: true } })
        : null,
    ]);

    const profile = toPublicView({ ...appearance, level, rank, achievements }, settings);
    const viewerSettings = settingsFromRow(viewerRow);
    const friend = friendRow as (FriendRow & { id: string }) | null;
    const relationship = relationshipOf(viewerId, ownerId, friend);

    // Porovnání úspěchů: oba přihlášení a oba je ukazují. Vrací se jen počty.
    let comparison = null;
    if (viewerId && viewerId !== ownerId && achievements && canCompare({ signedIn: true, enabled: viewerSettings.enabled, showAchievements: viewerSettings.show.achievements }, { enabled: settings.enabled, showAchievements: settings.show.achievements })) {
      comparison = compareAchievements(await loadAchievementIds(viewerId), achievements);
    }

    return reply({
      profile,
      reactions: counts ? countsFromGroups(counts) : null,
      viewer: {
        signedIn: viewerId !== null,
        isOwner: relationship === "self",
        relationship,
        friendshipId: relationship === "outgoing" || relationship === "incoming" || relationship === "friends" ? friend?.id ?? null : null,
        needsOwnProfile: viewerId !== null && relationship !== "self" && !viewerSettings.enabled,
        canRequestFriend: viewerId !== null && relationship === "none" && settings.allowFriendRequests && viewerSettings.enabled,
        canReact: viewerId !== null && relationship !== "self" && settings.allowReactions,
        myReactions: (mine ?? []).map((m) => m.kind).filter(isReactionKind),
      },
      comparison,
    });
  } catch {
    return unavailable();
  }
}
