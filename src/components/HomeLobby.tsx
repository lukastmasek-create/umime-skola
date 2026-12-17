"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, Pause, Play, Gamepad2, Flame, Users } from "lucide-react";
import { dailyQuizMsToReset } from "@/lib/daily-quiz";
import type { HomeLobbyText } from "@/i18n/home-lobby";
import { mountHomeLobbyMotion } from "./home-lobby-motion";
import "./home-lobby.css";

type TabKey = "play" | "challenge" | "together";
type Destination = { path: string; tone: string };
const DESTINATIONS: Record<string, Destination> = {
  farm: { path: "/stale-hry/farma", tone: "mint" },
  city: { path: "/stale-hry/mesto", tone: "sky" },
  economy: { path: "/stale-hry/ekonomika", tone: "coral" },
  pets: { path: "/stale-hry/mazlicci", tone: "violet" },
  daily: { path: "/denni-kviz", tone: "coral" },
  escape: { path: "/unikovky", tone: "sky" },
  review: { path: "/opakovani", tone: "mint" },
  boards: { path: "/zebricky", tone: "gold" },
  together: { path: "/hrat-spolecne", tone: "coral" },
  shop: { path: "/obchod", tone: "violet" },
};
const TAB_KEYS: TabKey[] = ["play", "challenge", "together"];
const TAB_ITEMS: Record<TabKey, string[]> = {
  play: ["farm", "city", "economy", "pets"],
  challenge: ["daily", "escape", "review", "boards"],
  together: ["together", "boards", "shop", "escape"],
};
const TAB_ICONS = { play: Gamepad2, challenge: Flame, together: Users };
const WORLD_STILLS: Record<string, string> = {
  economy: "economy-market",
  pets: "pets-farm",
};

// Only this clock rerenders each second, and only while its card is mounted.
function DailyCountdown({ label }: { label: string }) {
  const [left, setLeft] = useState("");
  useEffect(() => {
    let timer: number | undefined;
    const tick = () => {
      const seconds = Math.ceil(dailyQuizMsToReset(Date.now()) / 1000);
      const pad = (n: number) => String(n).padStart(2, "0");
      setLeft(`${pad(Math.floor(seconds / 3600))}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`);
    };
    const sync = () => {
      window.clearInterval(timer);
      if (document.hidden) return;
      tick();
      timer = window.setInterval(tick, 1000);
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return <span className="home-destination-clock" aria-live="off">{label} <span>{left || "--:--:--"}</span></span>;
}

export function HomeLobby({ locale, t }: { locale: string; t: HomeLobbyText }) {
  const [tab, setTab] = useState<TabKey>("play");
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const cardId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [paused, setPaused] = useState(false);
  const motionLabel = paused ? t.scene.resume : t.scene.pause;

  useEffect(() => {
    const heading = headingRef.current;
    const intro = document.getElementById("home-lobby-intro");
    if (location.hash !== "#hrat" || !heading || !intro) return;

    // Signed-in panels above the lobby can arrive after the initial fragment scroll.
    // Keep that landing in view only until the visitor starts interacting.
    const listeners = new AbortController();
    const observer = new ResizeObserver(() => {
      if (location.hash !== "#hrat" || (document.activeElement !== heading && document.activeElement !== document.body)) {
        stop();
        return;
      }
      const top = heading.getBoundingClientRect().top;
      const headerBottom = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0;
      if (top < headerBottom || top + heading.offsetHeight > window.innerHeight) {
        heading.scrollIntoView({ block: "start", behavior: "instant" });
      }
      if (document.activeElement === document.body) heading.focus({ preventScroll: true });
    });
    function stop() {
      observer.disconnect();
      listeners.abort();
    }
    for (const event of ["pointerdown", "touchstart", "wheel", "keydown", "hashchange"]) {
      window.addEventListener(event, stop, { passive: true, signal: listeners.signal });
    }
    observer.observe(intro);
    return stop;
  }, []);

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    // Leave browser and assistive-technology shortcuts to their usual handlers.
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    let next: number;
    switch (event.key) {
      case "ArrowRight": next = (index + 1) % TAB_KEYS.length; break;
      case "ArrowLeft": next = (index + TAB_KEYS.length - 1) % TAB_KEYS.length; break;
      case "Home": next = 0; break;
      case "End": next = TAB_KEYS.length - 1; break;
      default: return;
    }
    event.preventDefault();
    setTab(TAB_KEYS[next]);
    buttons.current[next]?.focus();
  }

  function card(key: string, shortcutLabel?: string) {
    const { path, tone } = DESTINATIONS[key];
    const { name, tag } = t.games[key];
    const compact = shortcutLabel !== undefined;
    const game = tab === "play" && !compact;
    const id = `${cardId}-${compact ? "quick" : tab}-${key}`;
    return (
      <li key={key}>
        <Link
          href={`/${locale}${path}`}
          prefetch={false}
          className="play-scene-card"
          data-tone={tone}
          aria-labelledby={`${id}-title`}
          aria-describedby={`${id}-description`}
        >
          <span className="play-scene-art" aria-hidden="true">
            <Image src={`/home/lobby/${WORLD_STILLS[key] ?? key}-panorama.webp`} alt="" unoptimized fill />
            {game && <video className="play-scene-motion" data-motion-source={`/home/lobby/${key}-motion.mp4`} muted playsInline preload="none" />}
            <canvas width={1020} height={250} data-scene={key} />
          </span>
          <span className="play-scene-copy">
            <span id={`${id}-title`} className="play-scene-name">{shortcutLabel ?? name}</span>
            <span id={`${id}-description`} className="play-scene-description">{tag}</span>
            {key === "daily" && <DailyCountdown label={t.endsIn} />}
            <span className="play-scene-play" aria-hidden="true">
              {game ? <><Play size={17} fill="currentColor" />{t.playBtn}</> : <ArrowRight size={20} strokeWidth={3} />}
            </span>
          </span>
        </Link>
      </li>
    );
  }

  return (
    <section className="home-games pixel-lobby" aria-labelledby="hrat">
      <div className="play-scene-header">
        <div className="home-games-heading">
          <Gamepad2 aria-hidden="true" size={28} />
          <h2 id="hrat" ref={headingRef} className="home-anchor" tabIndex={-1}>{t.title}</h2>
          <button type="button" className="play-scene-toggle" aria-label={motionLabel} title={motionLabel}
            onClick={() => setPaused(value => !value)}>
            {paused ? <Play aria-hidden size={18} fill="currentColor" /> : <Pause aria-hidden size={18} fill="currentColor" />}
          </button>
        </div>
        <div role="tablist" aria-label={t.title} className="home-game-tabs" data-tab={tab}>
          {TAB_KEYS.map((key, index) => {
            const TabIcon = TAB_ICONS[key];
            return (
              <button key={key} ref={(el) => { buttons.current[index] = el; }} type="button" role="tab" id={`home-tab-${key}`} aria-controls={`home-panel-${key}`} aria-selected={tab === key} tabIndex={tab === key ? 0 : -1} onClick={() => setTab(key)} onKeyDown={(event) => navigateTabs(event, index)}>
                <TabIcon aria-hidden="true" size={20} />
                <span>{t.tabs[key]}</span>
              </button>
            );
          })}
        </div>
      </div>
      {TAB_KEYS.map((key) => (
        <div key={key} id={`home-panel-${key}`} role="tabpanel" aria-labelledby={`home-tab-${key}`} hidden={tab !== key}>
          {tab === key && (
            <ul className="play-scene-grid" ref={mountHomeLobbyMotion} data-paused={paused || undefined}>
              {TAB_ITEMS[key].map((game) => card(game))}
            </ul>
          )}
        </div>
      ))}
      <div className="home-game-shortcut-group">
        <h3 id={`${cardId}-shortcuts`} className="home-game-shortcut-heading">{t.quickTitle}</h3>
        <ul className="play-scene-grid home-game-shortcuts" ref={mountHomeLobbyMotion} data-paused={paused || undefined} aria-labelledby={`${cardId}-shortcuts`}>
          {t.quick.map(({ key, label }) => card(key, label))}
        </ul>
      </div>
    </section>
  );
}
