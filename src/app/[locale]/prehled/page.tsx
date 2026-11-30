import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getDashboardText } from "@/i18n/dashboard";
import { getDailyText } from "@/i18n/daily";
import { getDailyQuizText } from "@/i18n/daily-quiz";
import { getEscapeText } from "@/i18n/escape";
import { getIdleText } from "@/i18n/idle";
import { getLiveText } from "@/i18n/live";
import { CATEGORIES } from "@/lib/taxonomy";
import { DashboardView } from "@/components/dashboard/DashboardView";

// Osobní stránka: bez indexace, stejně jako profil.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const robots = { index: false, follow: false };
  if (!isLocale(locale)) return { robots };
  const t = getDashboardText(locale);
  return { title: t.title, description: t.description, robots };
}

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;
  const dict = getDictionary(l);
  const daily = getDailyText(l);

  // Odkazy uvnitř velkých karet Kurzy a Hry: skutečné stránky webu s jejich vlastními názvy.
  const courseLinks = CATEGORIES.map((c) => ({ key: c.slug, href: `/${l}/kurzy/${c.slug}`, label: dict.categories[c.slug].label }));
  const gameLinks = [
    { key: "daily", href: `/${l}/denni-kviz`, label: getDailyQuizText(l).nav },
    { key: "escape", href: `/${l}/unikovky`, label: getEscapeText(l).nav },
    { key: "idle", href: `/${l}/stale-hry`, label: getIdleText(l).nav },
    { key: "live", href: `/${l}/hrat-spolecne`, label: getLiveText(l).nav },
  ];

  return (
    <DashboardView
      locale={l}
      settingsLabel={dict.nav.settings}
      courseLinks={courseLinks}
      gameLinks={gameLinks}
      daily={{
        quests: daily.quests,
        questNames: daily.questNames,
        weeklyNames: daily.weeklyNames,
        achievementNames: daily.achievementNames,
        claim: daily.claim,
        claimed: daily.claimed,
        bonus: daily.bonus,
      }}
      auth={{ login: dict.nav.login, register: dict.nav.register }}
    />
  );
}
