import { PracticeShell } from "@/components/PracticeShell";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDailyQuizText } from "@/i18n/daily-quiz";
import { DailyQuiz } from "@/components/DailyQuiz";
import { staticPageMetadata } from "@/lib/seo";

export const generateMetadata = staticPageMetadata("/denni-kviz");

export default async function DailyQuizPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDailyQuizText(locale as Locale);
  return (
    <PracticeShell activity="daily" title={t.title} subtitle={t.subtitle}>
      <DailyQuiz locale={locale as Locale} />
    </PracticeShell>
  );
}
