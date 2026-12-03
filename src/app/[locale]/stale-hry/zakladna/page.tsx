import { GamePageScenery } from "@/components/arena/GamePageScenery";
import { notFound } from "next/navigation";
import { BaseGame } from "@/components/idle/BaseGame";
import { FullscreenFrame } from "@/components/FullscreenFrame";
import { isLocale, type Locale } from "@/i18n/config";

export default async function BasePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <GamePageScenery variant="orbit">
      <div className="mx-auto max-w-6xl px-3 py-6 sm:px-6 sm:py-12">
        <FullscreenFrame locale={locale as Locale}>
          <BaseGame locale={locale as Locale} />
        </FullscreenFrame>
      </div>
    </GamePageScenery>
  );
}
