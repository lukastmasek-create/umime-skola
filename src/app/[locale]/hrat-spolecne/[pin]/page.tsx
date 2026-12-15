import { GamePageScenery } from "@/components/arena/GamePageScenery";
import { notFound } from "next/navigation";
import { LiveRoom } from "@/components/live/LiveRoom";
import { FullscreenFrame } from "@/components/FullscreenFrame";
import { isLocale } from "@/i18n/config";
import { getLiveText } from "@/i18n/live";

export default async function LiveRoomPage({ params }: { params: Promise<{ locale: string; pin: string }> }) {
  const { locale, pin } = await params;
  if (!isLocale(locale) || !/^\d{6}$/.test(pin)) notFound();
  return (
    <GamePageScenery variant="plaza" className="live-together-scene">
      <div className="game-shell">
        <FullscreenFrame locale={locale} backHref={`/${locale}/hrat-spolecne`} backLabel={getLiveText(locale).title}>
          <LiveRoom key={pin} locale={locale} pin={pin} />
        </FullscreenFrame>
      </div>
    </GamePageScenery>
  );
}
