import { GamePageScenery, getGameScenery } from "@/components/arena/GamePageScenery";
import { tr8, type Locale } from "@/i18n/config";
import { gameMeta } from "@/i18n/games-meta";
import type { GameSlug } from "@/lib/games";
import "./course-game-recovery.css";

const title = tr8(
  "Hru se nepodařilo načíst",
  "The game couldn’t load",
  "Das Spiel konnte nicht geladen werden",
  "Не удалось загрузить игру",
  "Не вдалося завантажити гру",
  "ゲームを読み込めませんでした",
  "No se pudo cargar el juego",
  "Impossible de charger le jeu",
);
const help = tr8(
  "Zkus to znovu, nebo se vrať k výběru her pro stejnou obtížnost.",
  "Try again or go back to choose a game at the same difficulty.",
  "Versuche es erneut oder wähle ein Spiel derselben Schwierigkeitsstufe.",
  "Попробуй ещё раз или вернись к выбору игр того же уровня сложности.",
  "Спробуй ще раз або повернися до вибору ігор тієї самої складності.",
  "もう一度試すか、同じ難易度のゲーム一覧に戻れます。",
  "Inténtalo de nuevo o vuelve a la lista de juegos del mismo nivel.",
  "Réessaie ou reviens au choix des jeux du même niveau.",
);
const retry = tr8(
  "Zkusit znovu", "Try again", "Erneut versuchen", "Попробовать снова",
  "Спробувати ще раз", "もう一度試す", "Intentar de nuevo", "Réessayer",
);
const back = tr8(
  "Zpět na výběr her", "Back to game selection", "Zurück zur Spielauswahl",
  "К выбору игр", "До вибору ігор", "ゲーム一覧に戻る", "Volver a la lista de juegos",
  "Retour au choix des jeux",
);

export function CourseGameRecovery({
  locale,
  game,
  difficultyLabel,
  retryHref,
  chooserHref,
}: {
  locale: Locale;
  game: GameSlug;
  difficultyLabel: string;
  retryHref: string;
  chooserHref: string;
}) {
  return (
    <GamePageScenery variant={getGameScenery(game)} className="course-game-recovery">
      <div className="game-shell course-game-recovery-shell">
        <section className="course-game-recovery-card" aria-labelledby="course-game-recovery-title">
          <span className="course-game-recovery-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M10 4h4v11h-4zM10 18h4v3h-4z" />
            </svg>
          </span>
          <div className="course-game-recovery-copy">
            <p className="course-game-recovery-context">
              <span>{gameMeta(game, locale).name}</span>
              <span>{difficultyLabel}</span>
            </p>
            <h1 id="course-game-recovery-title">{title[locale]}</h1>
            <p>{help[locale]}</p>
          </div>
          <div className="course-game-recovery-actions">
            {/* A native navigation retries the server read without depending on hydration or the router cache. */}
            <a href={retryHref} data-retry>{retry[locale]}</a>
            <a href={chooserHref}>{back[locale]}</a>
          </div>
        </section>
      </div>
    </GamePageScenery>
  );
}
