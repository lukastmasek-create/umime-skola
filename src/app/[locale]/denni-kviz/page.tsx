import { GamePageScenery } from "@/components/arena/GamePageScenery";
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
    <GamePageScenery variant="calendar">
      <div className="mx-auto max-w-3xl px-3 py-6 sm:px-6 sm:py-12">
        <div className="game-page game-page-panel">
          <h1 className="mb-2 text-3xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
            📅 {t.title}
          </h1>
          <p className="mb-6 max-w-2xl text-[var(--muted)]">{t.subtitle}</p>
          <DailyQuiz locale={locale as Locale} />
        </div>
      </div>
    </GamePageScenery>
  );
}
