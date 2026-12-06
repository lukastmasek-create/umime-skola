import { prisma } from "@/lib/prisma";
import { getAvatar, DEFAULT_AVATAR } from "@/lib/avatars";
import { STYLE_GAME, normalizeStyle, type FrameId } from "@/lib/cosmetics";
import type { AvatarCustom } from "@/lib/avatar-custom";

export type ArenaAppearance = { avatar: string; profileSlug?: string; custom?: AvatarCustom; frame?: FrameId | null };

/** A ranking's existing appearance policy is not permission to expose additional profile fields.
 *  New links/cosmetics are available only for the viewer or explicitly opted-in public players.
 */
export async function arenaAppearances(players: readonly { id: string; avatar: string | null }[], viewerId?: string): Promise<Map<string, ArenaAppearance>> {
  if (!players.length) return new Map();
  const ids = [...new Set(players.map(p => p.id))];
  const result = new Map<string, ArenaAppearance>();
  const viewer = players.find(p => p.id === viewerId);
  if (viewer) result.set(viewer.id, { avatar: getAvatar(viewer.avatar ?? DEFAULT_AVATAR).id });
  try {
    const profiles = await prisma.publicProfile.findMany({
      where: { userId: { in: ids }, enabled: true, showName: true, showRank: true },
      select: { userId: true, slug: true },
    });
    const slugs = new Map(profiles.map(p => [p.userId, p.slug]));
    const allowed = players.filter(p => p.id === viewerId || slugs.has(p.id));
    if (!allowed.length) return result;
    for (const p of allowed) result.set(p.id, { avatar: getAvatar(p.avatar ?? DEFAULT_AVATAR).id, profileSlug: slugs.get(p.id) });
    const styles = await prisma.idleState.findMany({
      where: { userId: { in: allowed.map(p => p.id) }, game: STYLE_GAME },
      select: { userId: true, data: true },
    });
    for (const row of styles) {
      const current = result.get(row.userId);
      if (!current) continue;
      const style = normalizeStyle(row.data);
      result.set(row.userId, { ...current, custom: style.custom[current.avatar], frame: style.frame });
    }
  } catch (error) {
    // Appearance metadata remains optional when a migration or secondary query is unavailable.
    console.error("[arena-appearance] Optional metadata unavailable", error);
  }
  return result;
}
