"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { Gamepad2, Flame, Users } from "lucide-react";
import { dailyQuizMsToReset } from "@/lib/daily-quiz";
import type { HomeLobbyText } from "@/i18n/home-lobby";
import "./home-trail.css";
import "./home-world-map.css";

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

const OPEN_DESTINATION: Record<string, string> = {
  cs: "Otevřít", en: "Open", de: "Öffnen", ru: "Открыть",
  uk: "Відкрити", ja: "開く", es: "Abrir", fr: "Ouvrir",
};

function TrailMark({ destination }: { destination: string }) {
  return (
    <svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" fillRule="evenodd">
      <path d={TRAIL_MARKS[destination]} />
    </svg>
  );
}

function TrailSquirrel() {
  return (
    <span className="wm-squirrel" aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false">
        <path d="M4 4h2V2h7v2h2v3h-2v3h3V8h2V6h3v2h2v7h-3v2h-3v3h-5v-2H8v-2H5v-3H3v-2H2V7h2z" fill="#172236" />
        <path d="M6 4h7v2h2v2h-3v2h-1v2h4v-2h3V8h3v6h-3v2h-4v2h-2v-2H8v-2H6v-2H4V8h2z" fill="#e99a46" />
        <path d="M7 4h5v2H8v2H5V7h2zm8 8h3v-2h2v3h-2v2h-3z" fill="#ffd385" />
        <path d="M11 12h3v4h-3v-1H9v-2h2z" fill="#fff0b0" />
        <path d="M6 8h2v2H6zm-2 2h2v1H4z" fill="#172236" />
        <path d="M8 16h3v4H7v-2h1zm6 1h3v3h-4v-2h1z" fill="#c16032" />
      </svg>
    </span>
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

// Keep real destination links in the initial document. Once hydrated, the
// stops select a preview and the feature's separate action opens the game.
function subscribeToHydration() {
  return () => {};
}
const hydratedSnapshot = () => true;
const serverSnapshot = () => false;

function FeaturedMap({ tab, locale, t }: { tab: TabKey; locale: string; t: HomeLobbyText }) {
  const keys = TAB_ITEMS[tab];
  const [picked, setPicked] = useState<string | null>(null);
  const selected = picked ?? keys[0];
  const item = DESTINATIONS[selected];
  const copy = t.games[selected];
  const id = useId();
  const hydrated = useSyncExternalStore(subscribeToHydration, hydratedSnapshot, serverSnapshot);
  const action = ["boards", "shop", "review"].includes(selected)
    ? OPEN_DESTINATION[locale] ?? OPEN_DESTINATION.en
    : t.playBtn;
  const number = (index: number) => String(index).padStart(2, "0");

  return (
    <div className="wm-map">
      <div className="wm-stops" role="group" aria-labelledby={`home-tab-${tab}`}>
        {keys.map((key, index) => {
          const active = selected === key;
          const destination = DESTINATIONS[key];
          const contents = (
            <>
              <span className="wm-number" aria-hidden="true">{number(index + 1)}</span>
              <span className="wm-sign" aria-hidden="true"><TrailMark destination={key} /></span>
              <span className="wm-label">{t.games[key].name}</span>
              {active && <TrailSquirrel />}
            </>
          );
          return hydrated ? (
            <button type="button" className="wm-stop" data-stop-tone={destination.tone} key={key}
              aria-pressed={active} onClick={() => { if (!active) setPicked(key); }}>
              {contents}
            </button>
          ) : (
            <Link href={`/${locale}${destination.path}`} className="wm-stop" prefetch={false}
              data-stop-tone={destination.tone} data-wm-current={active ? "" : undefined} key={key}>
              {contents}
            </Link>
          );
        })}
      </div>
      <div className="wm-feature" data-stop-tone={item.tone} data-wm-arrive={picked ? "" : undefined}>
        <div className="wm-art" aria-hidden="true">
          <Image key={selected} src={`/home/lobby/${selected}-scene-v1.webp`} alt=""
            width={384} height={256} unoptimized loading="lazy" />
        </div>
        <div className="wm-detail">
          <div className="wm-meta" aria-hidden="true">
            <span className="wm-insignia"><TrailMark destination={selected} /></span>
            <span className="wm-index">{number(keys.indexOf(selected) + 1)} / {number(keys.length)}</span>
          </div>
          <h3 id={`${id}-title`} className="wm-title">{copy.name}</h3>
          <p id={`${id}-description`} className="wm-description">{copy.tag}</p>
          {selected === "daily" && <DailyCountdown label={t.endsIn} />}
          <Link className="wm-play" href={`/${locale}${item.path}`}
            aria-labelledby={`${id}-action ${id}-title`} aria-describedby={`${id}-description`}>
            <span id={`${id}-action`}>{action}</span>
            <span className="wm-action-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
      <span className="wm-sr" aria-live="polite" aria-atomic="true">{picked ? copy.name : ""}</span>
    </div>
  );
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

  function shortcut(key: string, label: string) {
    const item = DESTINATIONS[key];
    const copy = t.games[key];
    const id = `${cardId}-quick-${key}`;
    const titleId = `${id}-title`;
    const descriptionId = `${id}-description`;
    return (
      <li key={key}>
        <Link
          href={`/${locale}${item.path}`}
          className="home-destination home-main-frame home-destination--compact"
          data-tone={key === "boards" ? "sky" : item.tone}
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
              sizes="36px"
              loading="lazy"
            />
            <span className="home-trail-mark">
              <TrailMark destination={key} />
            </span>
          </span>
          <span className="home-destination-copy">
            <span id={titleId} className="home-destination-title">{label || copy.name}</span>
            <span id={descriptionId} className="home-destination-description">{copy.tag}</span>
            {key === "daily" && <DailyCountdown label={t.endsIn} />}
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
      {TAB_KEYS.map((key) => (
        <div key={key} id={`home-panel-${key}`} role="tabpanel" aria-labelledby={`home-tab-${key}`} hidden={tab !== key}>
          {tab === key && <FeaturedMap tab={key} locale={locale} t={t} />}
        </div>
      ))}
      <div className="home-game-shortcut-group">
        <h3 id={`${cardId}-shortcuts`} className="home-game-shortcut-heading">{t.quickTitle}</h3>
        <ul className="home-game-grid home-game-shortcuts" aria-labelledby={`${cardId}-shortcuts`}>
          {t.quick.map(({ key, label }) => shortcut(key, label))}
        </ul>
      </div>
    </section>
  );
}
