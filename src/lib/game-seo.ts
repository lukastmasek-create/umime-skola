import type { Metadata } from "next";
import { getEscapeText } from "@/i18n/escape";
import { getIdleText } from "@/i18n/idle";
import { isLocale, tr8, type Locale } from "@/i18n/config";
import { pageMetadata } from "@/lib/seo";

// Keep this order aligned with the five entries in getIdleText().games.
export const EVERGREEN_IDLE_GAME_SLUGS = ["zakladna", "mazlicci", "farma", "mesto", "ekonomika"] as const;
export const EVERGREEN_ESCAPE_ROOM_IDS = ["lab", "museum", "expedition", "jungle", "pirate", "kitchen", "library", "observatory", "castle"] as const;

const SIGN_IN_TO_PLAY = tr8(
  "Ke hraní se přihlas.",
  "Sign in to play.",
  "Melde dich zum Spielen an.",
  "Войди, чтобы играть.",
  "Увійди, щоб грати.",
  "プレイするにはログインしてください。",
  "Inicia sesión para jugar.",
  "Connecte-toi pour jouer.",
);

export function idleGameMetadata(slug: (typeof EVERGREEN_IDLE_GAME_SLUGS)[number]) {
  const index = EVERGREEN_IDLE_GAME_SLUGS.indexOf(slug);
  return async ({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> => {
    const { locale } = await params;
    if (!isLocale(locale)) return {};
    const text = getIdleText(locale);
    const game = text.games[index];
    return pageMetadata(
      locale,
      `/stale-hry/${slug}`,
      `${game.name} – ${text.nav}`,
      `${game.description} ${SIGN_IN_TO_PLAY[locale]}`,
    );
  };
}

export function escapeRoomMetadata(locale: Locale, room: string): Metadata {
  const text = getEscapeText(locale);
  const entry = text.list.rooms.find((candidate) => candidate.available && candidate.id === room);
  if (!entry || !EVERGREEN_ESCAPE_ROOM_IDS.some((id) => id === room)) {
    return { robots: { index: false, follow: true } };
  }
  return pageMetadata(locale, `/unikovky/${room}`, `${entry.name} – ${text.nav}`, entry.description);
}
