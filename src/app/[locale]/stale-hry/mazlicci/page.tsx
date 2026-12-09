import { GamePageScenery } from "@/components/arena/GamePageScenery";
import "@/components/idle/persistent-games.css";
import { notFound } from "next/navigation";
import { PetGame } from "@/components/idle/PetGame";
import { FullscreenFrame } from "@/components/FullscreenFrame";
import { isLocale, type Locale } from "@/i18n/config";

export default async function PetsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <GamePageScenery variant="grove" className="persistent-game">
      <div className="game-shell">
        <FullscreenFrame locale={locale as Locale}>
          <PetGame locale={locale as Locale} />
        </FullscreenFrame>
      </div>
    </GamePageScenery>
  );
}
