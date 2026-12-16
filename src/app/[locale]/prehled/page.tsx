import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getDashboardText } from "@/i18n/dashboard";
import { getDailyText } from "@/i18n/daily";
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

  return (
    <DashboardView
      locale={l}
      settingsLabel={dict.nav.settings}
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
