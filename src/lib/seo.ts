import type { Metadata } from "next";
import { defaultLocale, isLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getCommunityText } from "@/i18n/community";
import { getIdleText } from "@/i18n/idle";
import { getScratchText } from "@/i18n/scratch";
import { getEscapeText } from "@/i18n/escape";
import { getTownHubText } from "@/i18n/town";
import { getTeamsText } from "@/i18n/teams";
import { getSocialText } from "@/i18n/social";
import { getRoomText } from "@/i18n/room";
import { getReviewText } from "@/i18n/review";
import { getLiveText } from "@/i18n/live";
import { getDailyQuizText } from "@/i18n/daily-quiz";
import { getPlayerMarketText } from "@/i18n/player-market";
import { getAudiencePagesText } from "@/i18n/audience";
import { getTeacherIntro } from "@/i18n/teacher-intro";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ucimesehrou.org").replace(/\/$/, "");
export const SITE_NAME = "Učíme se hrou";

// Kanonická adresa a jazykové verze (hreflang) pro cestu bez jazyka, např. "/tymy" nebo "".
export function alternatesFor(locale: Locale, path: string): NonNullable<Metadata["alternates"]> {
  return {
    canonical: `/${locale}${path}`,
    languages: {
      ...Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])),
      "x-default": `/${defaultLocale}${path}`,
    },
  };
}

// Plné kódy jazyka pro og:locale (Facebook a další očekávají jazyk_ZEMĚ).
export const OG_LOCALE: Record<Locale, string> = {
  cs: "cs_CZ", en: "en_US", de: "de_DE", ru: "ru_RU", uk: "uk_UA", ja: "ja_JP", es: "es_ES", fr: "fr_FR",
};

// Náhledový obrázek (src/app/[locale]/opengraph-image.png). Vlastní openGraph na stránce by ho jinak
// přepsal, proto se uvádí výslovně. Next ho servíruje pod zástupným segmentem „-“.
export const OG_IMAGE = { url: "/-/opengraph-image.png", width: 1200, height: 630, alt: SITE_NAME, type: "image/png" };
export const TWITTER_IMAGE = { url: "/-/twitter-image.png", width: 1200, height: 630, alt: SITE_NAME, type: "image/png" };

// Search snippets for the Czech learner entry points. Keep the visible UI copy
// intact and preserve the canonical/localized URLs for all language variants.
const CZECH_LEARNER_SEARCH_COPY: Readonly<Partial<Record<string, { title: string; description?: string }>>> = {
  "": { title: "Procvičování učiva a přijímačky | Učíme se hrou" },
  "/kurzy": {
    title: "Online kurzy a procvičování",
    description: "Vyber si online kurz podle předmětu a ročníku. Procvičuj učivo základní a střední školy nebo se připrav na přijímačky a maturitu.",
  },
  "/kurzy/prijimacky": {
    title: "Přijímačky na střední školy: procvičování",
    description: "Procvičuj matematiku a češtinu na přijímačky na střední školy. Vyber si téma, třeba zlomky, rovnice nebo čtení s porozuměním, a začni úlohami.",
  },
};

export function pageMetadata(
  locale: Locale,
  path: string,
  title: string,
  description: string,
  opts: { absoluteTitle?: boolean; hasTranslations?: boolean } = {},
): Metadata {
  const searchCopy = locale === "cs" ? CZECH_LEARNER_SEARCH_COPY[path] : undefined;
  const pageTitle = searchCopy?.title ?? title;
  const pageDescription = searchCopy?.description ?? description;
  const full = opts.absoluteTitle ? pageTitle : `${pageTitle} · ${SITE_NAME}`;
  return {
    title: opts.absoluteTitle ? { absolute: pageTitle } : pageTitle, // šablona „%s · Učíme se hrou“ je v layoutu
    description: pageDescription,
    alternates: opts.hasTranslations === false
      ? { canonical: `/${locale}${path}` }
      : alternatesFor(locale, path),
    openGraph: {
      title: full,
      description: pageDescription,
      siteName: SITE_NAME,
      type: "website",
      url: `/${locale}${path}`,
      locale: OG_LOCALE[locale],
      ...(opts.hasTranslations !== false && {
        alternateLocale: locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      }),
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title: full, description: pageDescription, images: [TWITTER_IMAGE] },
  };
}

type PageInfo = (locale: Locale) => { title: string; description?: string };

// Stránky, které mají vlastní titulek odvozený z textů v navigaci. Popisek: podtitul stránky, jinak popis webu.
const STATIC_PAGES = {
  "/tymy": (l) => ({ title: getTeamsText(l).title, description: getTeamsText(l).subtitle }),
  "/unikovky": (l) => ({ title: getEscapeText(l).nav }),
  "/zebricky": (l) => ({ title: getCommunityText(l).navLeaderboards }),
  "/denni-kviz": (l) => ({ title: getDailyQuizText(l).nav, description: getDailyQuizText(l).subtitle }),
  "/stale-hry": (l) => ({ title: getIdleText(l).nav, description: getIdleText(l).subtitle }),
  "/hrat-spolecne": (l) => ({ title: getLiveText(l).nav }),
  "/mapa": (l) => ({ title: getReviewText(l).mapNav }),
  "/opakovani": (l) => ({ title: getReviewText(l).reviewNav }),
  "/obchod": (l) => ({ title: getDictionary(l).nav.shop }),
  "/parta": (l) => ({ title: getSocialText(l).league }),
  "/trziste": (l) => ({ title: getPlayerMarketText(l).title }),
  "/pokoj": (l) => ({ title: getRoomText(l).nav }),
  "/ucitele": (l) => ({ title: getAudiencePagesText(l).teachers.nav, description: getTeacherIntro(l).subtitle }),
  "/scratch": (l) => ({ title: getScratchText(l).nav, description: getScratchText(l).subtitle }),
  "/zaci": (l) => ({ title: getAudiencePagesText(l).students.nav, description: getAudiencePagesText(l).students.subtitle }),
} satisfies Record<string, PageInfo>;

export type StaticPagePath = keyof typeof STATIC_PAGES;
export const STATIC_PAGE_PATHS = Object.keys(STATIC_PAGES) as StaticPagePath[];

// Použití v page.tsx: export const generateMetadata = staticPageMetadata("/tymy");
export function staticPageMetadata(path: StaticPagePath) {
  return async ({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> => {
    const { locale } = await params;
    if (!isLocale(locale)) return {};
    const info: ReturnType<PageInfo> = STATIC_PAGES[path](locale);
    return pageMetadata(locale, path, info.title, info.description ?? getDictionary(locale).home.subtitle);
  };
}
