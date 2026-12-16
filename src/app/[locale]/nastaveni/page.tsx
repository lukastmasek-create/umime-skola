import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale, tr8 } from "@/i18n/config";
import { schoolSettingsReturn, type SchoolSettingsQuery } from "@/lib/school-ranking-navigation";
import { SettingsForm } from "@/components/SettingsForm";
import { SpaceShell } from "@/components/SpaceShell";
import "./settings-layout.css";

const backToRanking = tr8("Zpět na žebříček", "Back to rankings", "Zurück zur Rangliste", "Назад к рейтингу", "Назад до рейтингу", "ランキングに戻る", "Volver a la clasificación", "Retour au classement");

export default async function NastaveniPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SchoolSettingsQuery>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const query = await searchParams;
  const initialSchool = query.sekce === "skola";
  const backHref = schoolSettingsReturn(locale, query);

  return (
    <SpaceShell scene="clockwork-workshop" title={dict.settings.title} wide className="settings-page" back={backHref ? { href: backHref, label: backToRanking[locale] } : undefined}>
      <SettingsForm key={initialSchool ? "school" : "graphics"} locale={locale} dict={dict} initialSchool={initialSchool} />
    </SpaceShell>
  );
}
