"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Gamepad2, Flame, Users } from "lucide-react";
import { PixelIcon } from "@/components/HomePixelArt";
import type { HomeLobbyText } from "@/i18n/home-lobby";
import "./home-lobby-fantasy.css";

const destinations = {
  farm: "/stale-hry/farma", city: "/stale-hry/mesto", economy: "/stale-hry/ekonomika",
  pets: "/stale-hry/mazlicci", daily: "/denni-kviz", escape: "/unikovky",
  review: "/opakovani", boards: "/zebricky", together: "/hrat-spolecne", shop: "/obchod",
} as const;
type GameKey = keyof typeof destinations;
type TabKey = "play" | "challenge" | "together";
const tabKeys: TabKey[] = ["play", "challenge", "together"];
const gamesByTab: Record<TabKey, GameKey[]> = {
  play: ["farm", "city", "economy", "pets"],
  challenge: ["daily", "escape", "review", "boards"],
  together: ["together", "boards", "shop", "escape"],
};
const tabIcons = { play: Gamepad2, challenge: Flame, together: Users };

function useUntilMidnight() {
  const [remaining, setRemaining] = useState("");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(24, 0, 0, 0);
      const seconds = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
      const pad = (n: number) => String(n).padStart(2, "0");
      setRemaining(`${pad(Math.floor(seconds / 3600))}:${pad(Math.floor(seconds % 3600 / 60))}:${pad(seconds % 60)}`);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  return remaining;
}

function FantasyCard({ game, locale, t, label, remaining }: {
  game: GameKey; locale: string; t: HomeLobbyText; label?: string; remaining: string;
}) {
  const titleId = useId();
  const copy = t.games[game];
  // The complete card and its wooden action are one real link, with no nested controls.
  const action = game === "boards" || game === "shop" ? copy.name : t.playBtn;
  return (
    <Link href={`/${locale}${destinations[game]}`} className="fantasy-entry" data-game={game} aria-labelledby={titleId}>
      <span className="fantasy-art" aria-hidden="true">
        {/* Decorative art is served directly to preserve its crisp pixel clusters. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/home/lobby/${game}-scene-v1.webp`} width={384} height={256} alt="" loading="lazy" decoding="async" draggable={false} />
        <span className="fantasy-motes"><i /><i /><i /></span>
      </span>
      <span className="fantasy-content">
        <span id={titleId} className="fantasy-entry-title">{label ?? copy.name}</span>
        <span className="fantasy-entry-description">{copy.tag}</span>
        {game === "daily" && (
          <span className="fantasy-clock" aria-live="off">
            {t.endsIn} <span>{remaining || "--:--:--"}</span>
          </span>
        )}
        <span className="fantasy-action" aria-hidden="true"><span>{action}</span><span>→</span></span>
      </span>
      <span className="fantasy-corners" aria-hidden="true"><i /><i /><i /><i /></span>
    </Link>
  );
}

export function HomeLobby({ locale, t }: { locale: string; t: HomeLobbyText }) {
  const [tab, setTab] = useState<TabKey>("play");
  const remaining = useUntilMidnight();
  const id = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const navigateTabs = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number;
    if (event.key === "ArrowRight") next = (index + 1) % tabKeys.length;
    else if (event.key === "ArrowLeft") next = (index + tabKeys.length - 1) % tabKeys.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabKeys.length - 1;
    else return;
    event.preventDefault();
    setTab(tabKeys[next]);
    buttons.current[next]?.focus();
  };
  return (
    <section className="fantasy-lobby relative mx-auto max-w-6xl px-4 pb-16 sm:px-6" aria-labelledby={`${id}-title`}>
      <div className="fantasy-shell">
        <div className="fantasy-header">
          <div className="hp-head"><PixelIcon kind="pad" /><h2 id={`${id}-title`} className="fantasy-heading">{t.title}</h2></div>
          <div className="fantasy-tabs" role="tablist" aria-label={t.title}>
            {tabKeys.map((key, index) => {
              const TabIcon = tabIcons[key];
              return <button key={key} ref={el => { buttons.current[index] = el; }} type="button" role="tab"
                id={`${id}-tab-${key}`} aria-controls={`${id}-panel`} aria-selected={tab === key} tabIndex={tab === key ? 0 : -1}
                onClick={() => setTab(key)} onKeyDown={event => navigateTabs(event, index)}>
                <TabIcon size={17} aria-hidden="true" /><span>{t.tabs[key]}</span>
              </button>;
            })}
          </div>
        </div>
        <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${tab}`} className="fantasy-panel">
          <ul key={tab} className="fantasy-grid">
            {gamesByTab[tab].map(game => <li key={game}><FantasyCard game={game} locale={locale} t={t} remaining={remaining} /></li>)}
          </ul>
        </div>
        <ul className="fantasy-grid fantasy-quick" aria-label={t.title}>
          {t.quick.map(({ key, label }) => {
            if (!(key in destinations)) return null;
            return <li key={key}><FantasyCard game={key as GameKey} locale={locale} t={t} label={label} remaining={remaining} /></li>;
          })}
        </ul>
      </div>
    </section>
  );
}
