import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { SpaceShell } from "@/components/SpaceShell";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { gameMeta, getGamesUiText } from "@/i18n/games-meta";
import { getSetsExtraText } from "@/i18n/sets-extra";
import { authEntryHref } from "@/lib/auth-next";
import { canPlay } from "@/lib/game-fit";
import { GAME_ICON, SET_ICON } from "@/lib/game-icons";
import { CLASSIC_SLUGS, getGame } from "@/lib/games";
import { loadOwnSet, poolFor } from "@/lib/set-questions";
import "../set-desk.css";

export const revalidate = 0;
const DIFFICULTY = 3;

// Výběr klasické hry pro vlastní sadu. Hry, které se z otázek sady nedají sestavit, jsou vidět, ale zašedlé.
export default async function PlaySetPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const t = getSetsExtraText(locale as Locale);
  const set = await loadOwnSet(id);
  if (set === null) notFound();
  const back = `/${locale}/hrat-spolecne/sady`;
  if (set === "login") {
    return (
      <SpaceShell className="set-desk" title={t.playTitle} back={{ href: back, label: t.backToSet }}>
        <div className="sd-panel sd-gate mx-auto flex max-w-md flex-col items-center gap-4 text-center">
          <p className="login-prompt-text">{t.playLogin}</p>
          <Link href={authEntryHref(locale, "prihlaseni", { next: `${back}/${encodeURIComponent(id)}` })} className="sd-action is-primary">
            {getDictionary(locale).nav.login}
          </Link>
        </div>
      </SpaceShell>
    );
  }
  const games = CLASSIC_SLUGS.flatMap((slug) => {
    const game = getGame(slug);
    if (!game?.available || game.archived) return [];
    return [{ slug, ...gameMeta(slug, locale), ready: canPlay(slug, poolFor(slug, set.items), DIFFICULTY) }];
  });
  const ready = games.filter((game) => game.ready);
  const unavailable = games.filter((game) => !game.ready);
  return (
    <SpaceShell className="set-desk" eyebrow={t.playTitle} title={set.title} subtitle={ready.length ? t.playSubtitle : undefined} back={{ href: back, label: t.backToSet }}>
      <section className="sd-picker">
        <h2 className="sd-panel sd-picker-head type-h3 font-bold flex flex-wrap items-center justify-between gap-3">
          {getGamesUiText(locale).classic}
          <span className="sd-count">{ready.length} / {games.length}</span>
        </h2>
        {ready.length > 0 && (
          <ul className="sd-grid">
            {ready.map(({ slug, name, tag }) => (
              <li key={slug}>
                <Link href={`/${locale}/hrat-spolecne/sady/${id}/hra/${slug}`} className="sd-panel sd-game">
                  <Icon name={GAME_ICON[slug] ?? SET_ICON} size={60} />
                  <span className="sd-game-name type-h4 font-bold">{name}</span>
                  <span className="sd-tag">{tag}</span>
                  <span className="sd-play">{t.play} <span aria-hidden>→</span></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {unavailable.length > 0 && (
          <div className="sd-panel sd-unavailable">
            <h3 className="type-h4 font-bold">{t.playNeedMore}</h3>
            <ul className="sd-grid">
              {unavailable.map(({ slug, name }) => (
                <li key={slug} aria-disabled="true">
                  <strong>{name}</strong>
                  <span>{slug === "razeni" ? t.kindOrder : slug === "krizovka" ? t.kindWord : slug === "spojovani" ? t.kindPairs : t.kindChoice}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </SpaceShell>
  );
}
