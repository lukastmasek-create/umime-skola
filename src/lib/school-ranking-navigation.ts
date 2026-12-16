import type { Locale } from "@/i18n/config";
import { getEscapeText } from "@/i18n/escape";

type SchoolRanking = { tab: "skola" } | { tab: "unikovky"; room: string };
export type SchoolSettingsQuery = { sekce?: string | string[]; tab?: string | string[]; room?: string | string[] };

export function schoolRankingLinks(locale: Locale, rank: SchoolRanking) {
  const base = `/${locale}/zebricky`;
  const tab = rank.tab;
  if (tab === "skola") {
    return {
      current: `${base}?tab=skola`,
      public: `${base}?tab=skoly`,
      settings: `/${locale}/nastaveni?sekce=skola&tab=skola`,
    };
  }
  const room = encodeURIComponent(rank.room);
  return {
    current: `${base}?tab=unikovky&room=${room}&rozsah=skola`,
    public: `${base}?tab=unikovky&room=${room}`,
    settings: `/${locale}/nastaveni?sekce=skola&tab=unikovky&room=${room}`,
  };
}

// Accept a known ranking view, never a request-supplied return URL.
export function schoolSettingsReturn(locale: Locale, query: SchoolSettingsQuery) {
  if (query.sekce !== "skola") return undefined;
  if (query.tab === "skola") return schoolRankingLinks(locale, { tab: "skola" }).current;
  const room = query.room;
  if (query.tab === "unikovky" && typeof room === "string" &&
      getEscapeText(locale).list.rooms.some((r) => r.id === room)) {
    return schoolRankingLinks(locale, { tab: "unikovky", room }).current;
  }
}
