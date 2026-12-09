import { GamePageScenery } from "@/components/arena/GamePageScenery";
import "@/components/idle/persistent-games.css";
import { notFound } from "next/navigation";
import { CityGame } from "@/components/idle/CityGame";
import { FullscreenFrame } from "@/components/FullscreenFrame";
import { isLocale, type Locale } from "@/i18n/config";

export default async function CityPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <GamePageScenery variant="city" className="persistent-game">
      <div className="game-shell">
        <FullscreenFrame locale={locale as Locale}>
          <CityGame locale={locale as Locale} />
        </FullscreenFrame>
      </div>
    </GamePageScenery>
  );
}
