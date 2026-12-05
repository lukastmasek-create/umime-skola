import type { AvatarCustom } from "@/lib/avatar-custom";
import type { AvatarTransition } from "@/lib/avatar-transition";
import type { Favorites } from "@/lib/cosmetics";
import type { HudPrefs } from "@/lib/hud-prefs";

// Odpověď GET /api/profil (viz src/app/api/profil/route.ts). Pole jsou volitelná, protože
// zjednodušená odpověď (?summary=1) a „degradovaný“ režim nevrací všechno.
export type SanctuaryProfileData = {
  loggedIn: boolean;
  degraded?: boolean;
  userId?: string;
  name?: string | null;
  avatar?: string;
  avatarTransition?: AvatarTransition;
  title?: string | null;
  frame?: string | null;
  banner?: string | null;
  custom?: Record<string, AvatarCustom>;
  icon?: string | null;
  favorites?: Favorites;
  unlocks?: string[];
  points?: number;
  school?: { name: string; city: string } | null;
  level?: number;
  xp?: number;
  intoLevel?: number;
  neededForNext?: number;
  percent?: number;
  rank?: number | null;
  players?: number | null;
  pets?: { owned: number; active: string | null; name: string; level: number } | null;
  city?: { buildings: number; population: number } | null;
  hud?: HudPrefs;
};

// Části stránky. Hash v adrese: prehled, sbirka, craftovani, ukoly, odmeny, pratele (staré #satnik vede do sbírky).
export const SECTIONS = ["overview", "collection", "craft", "tasks", "rewards", "social"] as const;
export type SectionId = (typeof SECTIONS)[number];
export const SECTION_HASH: Record<SectionId, string> = {
  overview: "prehled",
  collection: "sbirka",
  craft: "craftovani",
  tasks: "ukoly",
  rewards: "odmeny",
  social: "pratele",
};
export const LEGACY_SECTION_HASH: Record<string, SectionId> = { satnik: "collection" };

// Události, které HUD karty hlásí rodiči. Oslava se spouští jen z potvrzené odpovědi serveru.
export type CelebrationEvent = { kind: "claim"; id: string; xp: number } | { kind: "level-up"; level: number };
