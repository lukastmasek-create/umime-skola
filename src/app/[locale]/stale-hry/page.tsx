import { GameLibraryNav } from "@/components/GameLibraryNav";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PxHeader, PxIcon, PxStage } from "@/components/pixel/PixelKit";
import { PxScene } from "@/components/pixel/PixelScene";
import { IdleHub } from "@/components/idle/IdleHub";
import { HUB_TEXT } from "@/i18n/hub";
import { getIdleText } from "@/i18n/idle";
import { isLocale, tr8 } from "@/i18n/config";
import { staticPageMetadata } from "@/lib/seo";
import "./world-atlas.css";
import "./idle-catalog.css";

// Match the localized tuple in getIdleText. A world's route is also its PxScene ID.
const WORLDS = [
  { path: "zakladna", accent: "#8fdcff" },
  { path: "mazlicci", accent: "#ff9c81" },
  { path: "farma", accent: "#84e5ae" },
  { path: "mesto", accent: "#ffce58" },
  { path: "ekonomika", accent: "#c9afff" },
] as const;

const solo = tr8("Pro jednoho", "Single-player", "Einzelspieler", "Для одного", "Для одного", "1人用", "Un jugador", "Solo");
const worlds = tr8("Herní světy", "Game worlds", "Spielwelten", "Игровые миры", "Ігрові світи", "ゲームの世界", "Mundos de juego", "Mondes de jeu");

// Decorative backdrops behind the existing four-frame game sprites.
function Horizon({ path }: { path: (typeof WORLDS)[number]["path"] }) {
  if (path === "zakladna") {
    return (
      <svg className="atlas-orbit" aria-hidden viewBox="0 0 192 88" preserveAspectRatio="none" shapeRendering="crispEdges">
        <path fill="#f3fbff" d="M37 9h1v1h-1zM58 25h1v1h-1zM102 7h1v1h-1zM129 12h1v1h-1zM159 32h1v1h-1zM86 29h1v1h-1zM174 7h1v1h-1zM132 50h1v1h-1zM34 57h1v1h-1zM72 3h1v1h-1zM188 39h1v1h-1zM82 61h1v1h-1z" />
        <path fill="#ffe793" d="M80 10h1v2h2v1h-2v2h-1v-2h-2v-1h2zM175 40h1v2h2v1h-2v2h-1v-2h-2v-1h2zM26 26h1v1h1v1h-1v1h-1v-1h-1v-1h1z" />
        <path fill="#9bcfff" d="M50 40h2v-1h3v-1h3v-1h3v-1h3v1h-2v1h-3v1h-3v1h-3v1h-3zM129 5h4V4h4V3h4v1h-3v1h-4v1h-5z" />
        <g transform="translate(145 7)">
          <path fill="#ffb28b" d="M12 2h8v1h2v2h2v2h1v7h-1v2h-2v2h-3v1h-7v-1h-2v-2H8v-2H7V7h1V5h2V3h2z" />
          <path fill="#da607d" d="M7 10h4v2h10v-2h4v4h-1v2h-2v2h-3v1h-7v-1h-2v-2H8v-2H7z" />
          <path fill="#974675" d="M11 16h9v-1h3v1h-1v2h-3v1h-7v-1h-1zM17 7h8v2h-8z" />
          <path fill="#ffdb9c" d="M8 6h9V5h5v1h-3v1h-4v1H8zM0 16h2v-1h5v-1h4v-1h4v-1h3v-1h3v-1h3V9h3V8h4V7h2v2h-3v1h-3v1h-2v1h-3v1h-4v1h-3v1h-4v1H7v1H0z" />
        </g>
        <path fill="#8ce5ff" d="M0 88V76h31v-3h14v-3h17v-2h18v-2h25v-2h44v2h16v2h16v2h11v18z" />
        <path fill="#478dda" d="M0 88V78h31v-3h14v-3h17v-2h18v-2h25v-2h44v2h16v2h16v2h11v16z" />
        <path fill="#2352a4" d="M0 88V81h37v-3h20v-3h18v-2h20v-2h55v2h18v2h16v2h8v11z" />
        <path fill="#203572" d="M52 88v-4h18v-3h11v-2h16v-2h37v2h-11v2h-17v2h-4v3h-9v2zM149 88v-4h-11v-3h15v-3h14v2h16v4h9v4z" />
        <path fill="#c2faff" d="M151 70h10v1h-10zM78 74h13v1H78zM50 78h8v1h-8zM60 77h5v1h-5zM168 74h13v1h-13zM174 75h7v1h-7zM112 83h12v1h-12z" />
      </svg>
    );
  }

  return (
    <svg className="atlas-skyline" aria-hidden viewBox="0 0 96 48" preserveAspectRatio="none" shapeRendering="crispEdges">
      <path opacity=".6" fill="#fff3da" d="M4 13h3v-2h3V9h5v2h2v1h4v2H4zM72 8h5V6h6v1h3v2H72zM80 18h6v-2h4v1h4v2H80z" />
      {path === "mesto" || path === "ekonomika" ? (
        <>
          <path fill="#1e2346" d="M0 48V25h5v6h3V18h2v-4h1v4h2v9h5v-4h9v17h48V28h6v-7h4v10h2V20h2v-2h4v2h3v28z" />
          <path fill="#ffde8e" d="M1 28h2v2H1zM9 21h2v2H9zM9 26h2v2H9zM14 30h2v2h-2zM82 25h2v2h-2zM88 23h2v2h-2zM92 27h2v2h-2zM88 30h2v2h-2z" />
        </>
      ) : (
        <>
          <path fill="#204757" d="M0 48V26h6v-4h2v-3h2v3h2v4h2v3h7v3h49v-3h7v-4h2v-3h2v-3h2v3h2v4h2v4h4v-4h3v-4h2v26z" />
          <path fill="#4a976f" d="M0 33h12v2h17v2h42v-2h15v-2h10v15H0z" />
        </>
      )}
      <path fill="#101c3a" d="M0 37h15v1h14v2h39v-2h15v-1h13v11H0z" />
    </svg>
  );
}

export const generateMetadata = staticPageMetadata("/stale-hry");

export default async function IdleGamesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getIdleText(locale);

  return (
    <div className="idle-catalog">
      <GameLibraryNav locale={locale} current="stale-hry" />
      <PxStage className="game-library-browse world-atlas">
        <div className="game-library-content">
          <PxHeader title={t.title} subtitle={t.subtitle} />

          <section aria-labelledby="game-worlds">
            <div className="atlas-key">
              <h2 id="game-worlds" tabIndex={-1} className="game-library-section-title">{worlds[locale]}</h2>
              <span className="atlas-route" aria-hidden />
              <span className="atlas-mode" aria-hidden>
                {solo[locale]}
              </span>
              <a href="#quests" className="game-library-action idle-jump">
                <span>{HUB_TEXT.title[locale]}</span>
              </a>
            </div>
            <p className="game-library-note atlas-account-note">
              <PxIcon name="lock" scale={2} />
              <span>
                <strong>{t.accountRequired}</strong> {t.savedProgress}
              </span>
            </p>
            <div className="game-library-grid">
              {WORLDS.map(({ path, accent }, i) => {
                const game = t.games[i];
                const titleId = `game-world-${i}-title`;
                const descriptionId = `game-world-${i}-description`;
                const modeId = `game-world-${i}-mode`;
                return (
                  <Link
                    key={path}
                    href={`/${locale}/stale-hry/${path}`}
                    aria-labelledby={titleId}
                    aria-describedby={`${descriptionId} ${modeId}`}
                    className="game-library-card"
                    style={{ "--world-accent": accent } as CSSProperties}
                    data-world={path}
                    data-motion-card
                    data-motion-reveal
                  >
                    <div className="atlas-face">
                      <div className="game-library-art" aria-hidden>
                        <Horizon path={path} />
                        <PxScene id={path} className="game-library-scene" />
                      </div>
                      <div className="game-library-card-copy">
                        <h3 id={titleId} className="game-library-card-title">{game.name}</h3>
                        <p id={descriptionId}>{game.description}</p>
                        <span id={modeId} className="sr-only">{solo[locale]}</span>
                        <span className="game-library-card-action" aria-hidden>
                          {t.play}
                        </span>
                      </div>
                      <span className="motion-card-corners" aria-hidden />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          <div className="game-library-community" id="quests" tabIndex={-1}>
            <IdleHub locale={locale} />
          </div>
        </div>
      </PxStage>
    </div>
  );
}
