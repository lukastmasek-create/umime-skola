import { GamePageScenery } from "@/components/arena/GamePageScenery";
import { notFound } from "next/navigation";
import { LiveRoom } from "@/components/live/LiveRoom";
import { FullscreenFrame } from "@/components/FullscreenFrame";
import { isLocale, type Locale } from "@/i18n/config";

export default async function LiveRoomPage({ params }: { params: Promise<{ locale: string; pin: string }> }) {
  const { locale, pin } = await params;
  if (!isLocale(locale) || !/^\d{6}$/.test(pin)) notFound();
  return (
    <GamePageScenery variant="plaza">
      <div className="game-shell">
        <FullscreenFrame locale={locale as Locale}>
          <LiveRoom key={pin} locale={locale as Locale} pin={pin} />
        </FullscreenFrame>
      </div>
    </GamePageScenery>
  );
}
