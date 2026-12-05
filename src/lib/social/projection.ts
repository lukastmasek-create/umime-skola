import { getAvatar } from "@/lib/avatars";
import { getTitle } from "@/lib/titles";
import { isBannerId, isFrameId } from "@/lib/cosmetics";
import { EMPTY_CUSTOM, normalizeCustom, type AvatarCustom } from "@/lib/avatar-custom";
import { ACHIEVEMENT_TOTAL, knownAchievements } from "@/lib/social/achievements";
import type { PublicSettings } from "@/lib/social/settings";

// Projekce hráče na to, co smí vidět cizí člověk. Veřejný výstup se skládá pole po poli ze seznamu
// povolených hodnot; nic se nekopíruje „po objektech“, takže soukromé pole se tam nemůže dostat omylem.

/** Všechno, co server o hráči načte (včetně soukromých věcí, které se NESMÍ dostat ven). */
export type ProfileSource = {
  name?: string | null;
  avatar?: string | null;
  title?: string | null;
  frame?: unknown;
  banner?: unknown;
  /** Barvy a doplňky po avatarech; použije se jen záznam nasazeného avatara. */
  custom?: Record<string, unknown> | null;
  level?: number | null;
  rank?: number | null;
  achievements?: readonly string[] | null;
  [privateKey: string]: unknown;
};

export type PublicView = {
  name: string | null;
  avatar: string;
  title: string | null;
  frame: string | null;
  banner: string | null;
  custom: AvatarCustom;
  level?: number;
  rank?: number;
  achievements?: { id: string; icon: string }[];
  achievementTotal?: number;
  allowFriendRequests: boolean;
  allowReactions: boolean;
};

/** Jména ve veřejném pohledu: oříznutá, bez řídicích znaků; prázdné jméno = žádné jméno. */
export function cleanName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const s = raw.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
  return s || null;
}

function wholeNumber(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : null;
}

export function toPublicView(src: ProfileSource, settings: PublicSettings): PublicView {
  const avatar = getAvatar(src.avatar).id;
  const view: PublicView = {
    name: settings.show.name ? cleanName(src.name) : null,
    avatar,
    title: getTitle(src.title)?.id ?? null,
    frame: isFrameId(src.frame) ? src.frame : null,
    banner: isBannerId(src.banner) ? src.banner : null,
    custom: src.custom && Object.prototype.hasOwnProperty.call(src.custom, avatar) ? normalizeCustom(src.custom[avatar]) : { ...EMPTY_CUSTOM },
    allowFriendRequests: settings.allowFriendRequests,
    allowReactions: settings.allowReactions,
  };
  if (settings.show.level) {
    const level = wholeNumber(src.level);
    if (level !== null) view.level = level;
  }
  if (settings.show.rank) {
    const rank = wholeNumber(src.rank);
    if (rank !== null && rank > 0) view.rank = rank;
  }
  if (settings.show.achievements && Array.isArray(src.achievements)) {
    view.achievements = knownAchievements(src.achievements);
    view.achievementTotal = ACHIEVEMENT_TOTAL;
  }
  return view;
}

/** Zkrácená karta přítele v seznamu: bez úrovně, pořadí a úspěchů. */
export type PublicCard = { slug: string; name: string | null; avatar: string; title: string | null; frame: string | null };

export function toPublicCard(slug: string, src: ProfileSource, settings: PublicSettings): PublicCard {
  return {
    slug,
    name: settings.show.name ? cleanName(src.name) : null,
    avatar: getAvatar(src.avatar).id,
    title: getTitle(src.title)?.id ?? null,
    frame: isFrameId(src.frame) ? src.frame : null,
  };
}
