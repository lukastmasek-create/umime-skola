import { GamePageScenery } from "@/components/arena/GamePageScenery";
import { notFound } from "next/navigation";
import { CreateGame } from "@/components/live/CreateGame";
import { FullscreenFrame } from "@/components/FullscreenFrame";
import { MODES } from "@/lib/live/logic";
import { isLocale } from "@/i18n/config";
import { getLiveText } from "@/i18n/live";

export default async function NewLiveGamePage({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ mode?: string | string[] }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { mode } = await searchParams;
  const initialMode = MODES.find((option) => option === mode);
  return (
    <GamePageScenery variant="plaza" className="live-together-scene">
      <div className="game-shell">
        <FullscreenFrame locale={locale} backHref={`/${locale}/hrat-spolecne`} backLabel={getLiveText(locale).title}>
          <CreateGame locale={locale} initialMode={initialMode} />
        </FullscreenFrame>
      </div>
    </GamePageScenery>
  );
}
