"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Gamepad2, Flame, Users } from "lucide-react";
import { dailyQuizMsToReset } from "@/lib/daily-quiz";
import type { HomeLobbyText } from "@/i18n/home-lobby";
import "./home-trail.css";

type TabKey = "play" | "challenge" | "together";
type Destination = { key: string; path: string; tone: string };
const DESTINATIONS: Record<string, Destination> = {
  farm: { key: "farm", path: "/stale-hry/farma", tone: "mint" },
  city: { key: "city", path: "/stale-hry/mesto", tone: "sky" },
  economy: { key: "economy", path: "/stale-hry/ekonomika", tone: "coral" },
  pets: { key: "pets", path: "/stale-hry/mazlicci", tone: "violet" },
  daily: { key: "daily", path: "/denni-kviz", tone: "gold" },
  escape: { key: "escape", path: "/unikovky", tone: "sky" },
  review: { key: "review", path: "/opakovani", tone: "mint" },
  boards: { key: "boards", path: "/zebricky", tone: "gold" },
  together: { key: "together", path: "/hrat-spolecne", tone: "coral" },
  shop: { key: "shop", path: "/obchod", tone: "violet" },
};
const TAB_KEYS: TabKey[] = ["play", "challenge", "together"];
const TAB_ITEMS: Record<TabKey, string[]> = {
  play: ["farm", "city", "economy", "pets"],
  challenge: ["daily", "escape", "review", "boards"],
  together: ["together", "boards", "shop", "escape"],
};
const TAB_ICONS = { play: Gamepad2, challenge: Flame, together: Users };

// Tiny, square-edged trail signs. Each silhouette is drawn on the same 16px grid.
const TRAIL_MARKS: Record<string, string> = {
  farm: "M7 14V9H4V8H2V3H5V4H7V7H9V5H11V4H14V9H12V10H9V14Z",
  city: "M1 14V7H5V2H11V6H15V14ZM7 4V6H9V4ZM3 9V11H5V9ZM7 8V10H9V8ZM11 8V10H13V8ZM7 12V14H9V12Z",
  economy: "M4 3H12V4H14V6H12V7H4V6H2V4H4ZM2 8H4V9H12V8H14V10H12V11H4V10H2ZM2 12H4V13H12V12H14V13H12V14H4V13H2Z",
  pets: "M2 5H5V8H2ZM6 2H10V6H6ZM11 5H14V8H11ZM5 9H7V7H9V9H11V11H12V14H4V11H5Z",
  daily: "M7 1H9V5H11V7H15V9H11V11H9V15H7V11H5V9H1V7H5V5H7Z",
  escape: "M4 2H12V4H14V14H10V10H8V14H2V4H4ZM5 5V8H7V5ZM9 5V8H11V5Z",
  review: "M2 3H6V4H8V5H9V4H11V3H14V12H11V13H9V14H7V13H5V12H2ZM4 5V10H6V11H7V7H6V6H5V5ZM11 5V6H10V7H9V11H10V10H12V5Z",
  boards: "M5 7H10V3H14V14H2V10H5ZM7 9V11H9V9ZM11 5V7H13V5Z",
  together: "M3 2H6V6H3ZM10 3H13V7H10ZM2 8H7V9H8V14H1V9H2ZM10 9H14V10H15V14H9V10H10Z",
  shop: "M3 5H6V2H10V5H13V7H14V14H2V7H3ZM7 3V5H9V3ZM6 8V10H10V8Z",
};

// Adjacent segments meet at their horizontal midpoint even when a translated card grows.
function TrailSegment() {
  const curve = "M 50 0 C 57 16 65 28 65 50 S 57 84 50 100";
  return (
    <svg className="home-trail-segment" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">
      <path d={curve} vectorEffect="non-scaling-stroke" stroke="#0a1c29" strokeWidth="13" />
      <path d={curve} vectorEffect="non-scaling-stroke" stroke="#3b5350" strokeWidth="8" />
      <path d={curve} vectorEffect="non-scaling-stroke" stroke="#bf955f" strokeWidth="2" strokeDasharray="3 7" />
    </svg>
  );
}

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

  function destination(key: string, label?: string, compact = false) {
    const item = DESTINATIONS[key];
    const copy = t.games[key];
    // Some destinations appear both in a tab panel and in the shortcut grid.
    const id = `${cardId}-${compact ? "quick" : "panel"}-${key}`;
    const titleId = `${id}-title`;
    const descriptionId = `${id}-description`;
    return (
      <li key={key}>
        {!compact && <TrailSegment />}
        <Link
          href={`/${locale}${item.path}`}
          className={`home-destination home-main-frame${compact ? " home-destination--compact" : ""}`}
          data-tone={compact && key === "boards" ? "sky" : item.tone}
          data-motion-card
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
        >
          <span className="home-destination-art" aria-hidden="true">
            <Image
              src={`/home/lobby/${key}-scene-v1.webp`}
              alt=""
              width={384}
              height={256}
              sizes={compact
                ? "auto, (max-width: 40rem) 40vw, (max-width: 76rem) 20vw, 14rem"
                : "auto, (max-width: 40rem) calc(100vw - 3.85rem), (max-width: 56rem) 46vw, (max-width: 76rem) 29vw, 22rem"}
              loading="lazy"
            />
            <span className="home-trail-mark">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" fillRule="evenodd" focusable="false">
                <path d={TRAIL_MARKS[key]} />
              </svg>
            </span>
          </span>
          <span className="home-destination-copy">
            <span id={titleId} className="home-destination-title">{label || copy.name}</span>
            <span id={descriptionId} className="home-destination-description">{copy.tag}</span>
            {key === "daily" && <DailyCountdown label={t.endsIn} />}
            <span className="home-destination-action" aria-hidden="true">{compact || key === "boards" || key === "shop" || key === "review" ? label || copy.name : t.playBtn}</span>
          </span>
        </Link>
      </li>
    );
  }

  return (
    <section className="home-games home-trail" aria-labelledby="hrat">
      <div className="home-games-heading" data-motion-reveal>
        <Gamepad2 aria-hidden="true" size={28} />
        <h2 id="hrat" ref={headingRef} className="home-anchor" tabIndex={-1}>{t.title}</h2>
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
      {/* Each panel starts with a destination link, so Tab can reach it directly. */}
      {TAB_KEYS.map((key) => (
        <div key={key} id={`home-panel-${key}`} role="tabpanel" aria-labelledby={`home-tab-${key}`} hidden={tab !== key}>
          {tab === key && <ul className="home-game-grid home-trail-stops">{TAB_ITEMS[key].map((item) => destination(item))}</ul>}
        </div>
      ))}
      <div className="home-game-shortcut-group">
        <h3 id={`${cardId}-shortcuts`} className="home-game-shortcut-heading">{t.quickTitle}</h3>
        <ul className="home-game-grid home-game-shortcuts" aria-labelledby={`${cardId}-shortcuts`}>
          {t.quick.map(({ key, label }) => destination(key, label, true))}
        </ul>
      </div>
    </section>
  );
}
