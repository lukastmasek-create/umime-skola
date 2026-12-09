import { GamePageScenery } from "@/components/arena/GamePageScenery";
import "@/components/idle/persistent-games.css";
import { notFound } from "next/navigation";
import { EconomyGame } from "@/components/idle/EconomyGame";
import { FullscreenFrame } from "@/components/FullscreenFrame";
import { EconomyTicker } from "@/components/EconomyTicker";
import { isLocale, type Locale } from "@/i18n/config";

export default async function EconomyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <GamePageScenery variant="city" className="persistent-game">
      <div className="game-shell">
        {/* Tržní zprávy patří ke hře, ne do hlavičky celého webu. */}
        <EconomyTicker locale={locale as Locale} inGame />
        <FullscreenFrame locale={locale as Locale}>
          <EconomyGame locale={locale as Locale} />
        </FullscreenFrame>
      </div>
    </GamePageScenery>
  );
}
