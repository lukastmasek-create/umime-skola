import { GameLibraryNav } from "@/components/GameLibraryNav";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PxHeader, PxIcon, PxStage, type PxIconName } from "@/components/pixel/PixelKit";
import { PxScene } from "@/components/pixel/PixelScene";
import { IdleHub } from "@/components/idle/IdleHub";
import { getIdleText } from "@/i18n/idle";
import { isLocale, tr8, type Locale } from "@/i18n/config";
import { staticPageMetadata } from "@/lib/seo";

const COLORS = ["#8fd0ff", "#ff8a6b", "#7ee0b0", "#ffc933", "#c9a7ff"];
// Hra na stejném pořadí jako v texty.games: Základna, Mazlíčci, Farma, Město. null = zatím se chystá.
const PATHS = ["zakladna", "mazlicci", "farma", "mesto", "ekonomika"] as const;

const solo = tr8("Pro jednoho", "Single-player", "Einzelspieler", "Для одного", "Для одного", "1人用", "Un jugador", "Solo");
const worlds = tr8("Herní světy", "Game worlds", "Spielwelten", "Игровые миры", "Ігрові світи", "ゲームの世界", "Mundos de juego", "Mondes de jeu");

const HOT_ICON: PxIconName[] = ["door", "heart", "star", "chest", "star"];

// Vyrenderovaná diorámata (pás 24 snímků) ve stejném pořadí jako hry.
const ART = ["zakladna", "mazlicci", "farma", "mesto", "ekonomika"] as const;

export const generateMetadata = staticPageMetadata("/stale-hry");

export default async function IdleGamesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getIdleText(locale as Locale);

  return (
    <>
      <GameLibraryNav locale={locale} current="stale-hry" />
      <PxStage className="game-library-browse">
        <div className="game-library-content">
          <PxHeader title={t.title} subtitle={t.subtitle} />

          {/* Hotbar: rychlý skok na hru; zamčené sloty jsou bez odkazu. */}
          <ul className="game-library-shortcuts" aria-label={t.title}>
            {t.games.map((game, i) => {
              const path = PATHS[i];
              const inner = (
                <>
                  <PxIcon name={path ? HOT_ICON[i] : "lock"} scale={3} />
                  <span>{game.name}</span>
                </>
              );
              return (
                <li key={game.name} style={{ "--world-accent": COLORS[i % COLORS.length] } as CSSProperties}>
                  {path ? (
                    <Link href={`/${locale}/stale-hry/${path}`}>
                      {inner}
                    </Link>
                  ) : (
                    <span>
                      {inner}
                      <span className="sr-only">{t.soon}</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>

          <section aria-labelledby="game-worlds">
            <h2 id="game-worlds" className="game-library-section-title">{worlds[locale]}</h2>
            <div className="game-library-grid">
              {t.games.map((game, i) => {
                const path = PATHS[i];
                const href = path ? `/${locale}/stale-hry/${path}` : null;
                const titleId = `game-world-${i}-title`;
                const descriptionId = `game-world-${i}-description`;
                const modeId = `game-world-${i}-mode`;
                const body = (
                  <>
                    <div className="game-library-art">
                      {ART[i] ? (
                        <PxScene id={ART[i]} className="game-library-scene" />
                      ) : (
                        <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center text-[#14112f]">
                          <PxIcon name="chest" scale={8} />
                        </span>
                      )}
                      <span className="motion-card-corners" aria-hidden />
                      <span id={modeId} className="game-library-chip">{href ? solo[locale] : t.soon}</span>
                    </div>
                    <div className="game-library-card-copy">
                      <h3 id={titleId} className="game-library-card-title">{game.name}</h3>
                      <p id={descriptionId} className="text-sm leading-relaxed text-[var(--px-dim)]">{game.description}</p>
                      <span className="game-library-card-action" aria-hidden>
                        {href ? t.play : t.soon} {href && <span>→</span>}
                      </span>
                    </div>
                  </>
                );
                const style = { "--world-accent": COLORS[i % COLORS.length] } as CSSProperties;
                return href ? (
                  <Link
                    key={game.name}
                    href={href}
                    aria-labelledby={titleId}
                    aria-describedby={`${descriptionId} ${modeId}`}
                    className="game-library-card"
                    style={style}
                    data-motion-card
                    data-motion-reveal
                  >
                    {body}
                  </Link>
                ) : (
                  <div key={game.name} className="game-library-card game-library-card-locked" style={style}>
                    {body}
                  </div>
                );
              })}
            </div>
          </section>

          <p className="game-library-note">{t.note}</p>

          <div className="px-paper game-library-community">
            <IdleHub locale={locale as Locale} />
          </div>
        </div>
      </PxStage>
    </>
  );
}
