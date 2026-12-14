import { GamePageScenery, getGameScenery } from "@/components/arena/GamePageScenery";
import { notFound } from "next/navigation";
import { ClassicGame } from "@/components/ClassicGame";
import { FullscreenFrame } from "@/components/FullscreenFrame";
import { isLocale, type Locale } from "@/i18n/config";
import { getGamesUiText } from "@/i18n/games-meta";
import { canPlay } from "@/lib/game-fit";
import { getGame, isClassicSlug } from "@/lib/games";
import { loadOwnSet, poolFor } from "@/lib/set-questions";

export const revalidate = 0;
const DIFFICULTY = 3;

// Klasická hra nad vlastní sadou otázek.
export default async function PlaySetGamePage({ params }: { params: Promise<{ locale: string; id: string; game: string }> }) {
  const { locale, id, game: gameSlug } = await params;
  if (!isLocale(locale)) notFound();
  const game = getGame(gameSlug);
  if (!game || !game.available || game.archived || !isClassicSlug(game.slug)) notFound();
  const set = await loadOwnSet(id);
  if (set === null || set === "login") notFound();
  const pool = poolFor(game.slug, set.items);
  if (!canPlay(game.slug, pool, DIFFICULTY)) notFound();
  const backHref = `/${locale}/hrat-spolecne/sady/${id}`;
  const backLabel = getGamesUiText(locale).classic;
  return (
    <GamePageScenery variant={getGameScenery(game.slug)}>
      <div className="game-shell">
        <FullscreenFrame locale={locale as Locale} backHref={backHref} backLabel={backLabel}>
          <ClassicGame locale={locale as Locale} game={game.slug} questions={pool} difficulty={DIFFICULTY} courseSlug={`set-${id}`} backHref={backHref} backLabel={backLabel} />
        </FullscreenFrame>
      </div>
    </GamePageScenery>
  );
}
