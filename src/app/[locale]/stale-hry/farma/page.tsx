import { GamePageScenery } from "@/components/arena/GamePageScenery";
import "@/components/idle/persistent-games.css";
import "@/components/idle/farm-game.css";
import "@/components/idle/farm-challenges.css";
import "@/components/idle/farm-fullscreen.css";
import { notFound } from "next/navigation";
import { FarmGame } from "@/components/idle/FarmGame";
import { FullscreenFrame } from "@/components/FullscreenFrame";
import { isLocale } from "@/i18n/config";
import { getFarmText } from "@/i18n/farm";

export default async function FarmPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <GamePageScenery variant="grove" className="persistent-game farm-page">
      <div className="game-shell">
        <FullscreenFrame locale={locale} backHref={`/${locale}/stale-hry`} backLabel={getFarmText(locale).back}>
          <FarmGame locale={locale} />
        </FullscreenFrame>
      </div>
    </GamePageScenery>
  );
}
