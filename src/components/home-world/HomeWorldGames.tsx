import Link from "next/link";
import type { CSSProperties } from "react";
import type { Locale } from "@/i18n/config";
import { getHomeWorldActivitiesText, type HomeWorldGameKey } from "@/i18n/home-world-activities";
import { getHomeLobbyText, type HomeLobbyText } from "@/i18n/home-lobby";
import "./games.css";

const destinations = [
  { key: "worlds", path: "stale-hry", scene: "/home/journey/hero-panorama.webp", accent: "#ffd17a" },
  { key: "escape", path: "unikovky", scene: lobbyScene("escape"), accent: "#ffb4a1" },
  { key: "together", path: "hrat-spolecne", scene: lobbyScene("together"), accent: "#8ce4c5" },
] satisfies { key: HomeWorldGameKey; path: string; scene: string; accent: string }[];

const shortcuts = [
  { key: "farm", path: "stale-hry/farma", accent: "#8ce4c5" },
  { key: "city", path: "stale-hry/mesto", accent: "#99c9ff" },
  { key: "economy", path: "stale-hry/ekonomika", accent: "#ffc86a" },
  { key: "pets", path: "stale-hry/mazlicci", accent: "#ffb4a1" },
  { key: "daily", path: "denni-kviz", accent: "#ffc86a" },
  { key: "review", path: "opakovani", accent: "#d5b6ff" },
  { key: "boards", path: "zebricky", accent: "#99c9ff" },
  { key: "shop", path: "obchod", accent: "#8ce4c5" },
] satisfies { key: keyof HomeLobbyText["games"]; path: string; accent: string }[];

function lobbyScene(key: string) {
  return `/home/lobby/${key}-scene-v1.webp`;
}

function GameArt({ scene }: { scene: string }) {
  return (
    <div className="uh-game-art">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={scene} width={384} height={256} className="uh-pixel" alt="" loading="lazy" decoding="async" />
    </div>
  );
}

export function HomeWorldGames({ locale }: { locale: Locale }) {
  const { subjects, banner } = getHomeWorldActivitiesText(locale);
  const lobby = getHomeLobbyText(locale);
  return (
    <section id="hrat" className="uh-games uh-wrap" aria-labelledby="uh-games-title">
      <h2 id="uh-games-title" className="uh-h2">{subjects.title}</h2>
      <div className="uh-games-grid">
        {destinations.map(({ key, path, scene, accent }) => {
          const copy = banner.slides[key];
          return (
            <Link
              key={key}
              href={`/${locale}/${path}`}
              className="uh-game uh-tile"
              style={{ "--game-accent": accent } as CSSProperties}
            >
              <GameArt scene={scene} />
              <div className="uh-game-copy">
                <h3>{copy.title}</h3>
                <p>{copy.text}</p>
                <span className="uh-game-action">{copy.cta} <span aria-hidden="true">→</span></span>
              </div>
            </Link>
          );
        })}
      </div>
      <div className="uh-game-shortcuts">
        {shortcuts.map(({ key, path, accent }) => (
          <Link
            key={key}
            href={`/${locale}/${path}`}
            className="uh-game uh-game-shortcut uh-tile"
            style={{ "--game-accent": accent } as CSSProperties}
          >
            <GameArt scene={lobbyScene(key)} />
            <span className="uh-game-shortcut-label">
              {lobby.games[key].name} <span aria-hidden="true">→</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
