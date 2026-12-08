"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Gamepad2, Flame, Users } from "lucide-react";
import { dailyQuizMsToReset } from "@/lib/daily-quiz";
import {CompanionGuide} from "@/components/CompanionMoments";
import {isLocale} from "@/i18n/config";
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

// Adjacent segments meet at their horizontal midpoint even when a translated card grows.
function TrailSegment() {
  const curve = "M 50 0 C 57 16 65 28 65 50 S 57 84 50 100";
  return (
    <svg className="home-trail-segment" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">
      <path d={curve} vectorEffect="non-scaling-stroke" stroke="#122c35" strokeWidth="10" />
      <path d={curve} vectorEffect="non-scaling-stroke" stroke="#fdd78c" strokeWidth="3" strokeDasharray="4 8" strokeLinecap="round" />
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
  const [destinationKey,setDestinationKey]=useState<string|null>(null);
  useEffect(()=>setDestinationKey(null),[tab]);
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
          onPointerEnter={event=>{if(event.pointerType==="mouse")setDestinationKey(key);}}
          onPointerLeave={()=>setDestinationKey(current=>current===key?null:current)}
          onFocus={()=>setDestinationKey(key)}
          onBlur={()=>setDestinationKey(current=>current===key?null:current)}
        >
          <span className="home-destination-art" aria-hidden="true">
            <Image
              src={`/home/lobby/${key}-scene-v1.webp`}
              alt=""
              width={640}
              height={360}
              sizes={compact
                ? "auto, (max-width: 40rem) 30vw, (max-width: 76rem) 15vw, 11rem"
                : "auto, (max-width: 40rem) calc(100vw - 3.85rem), (max-width: 56rem) 46vw, (max-width: 76rem) 29vw, 22rem"}
              loading="lazy"
            />
            <span className="motion-card-corners" aria-hidden="true" />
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
      <CompanionGuide locale={isLocale(locale)?locale:"en"} destination={destinationKey?t.games[destinationKey]?.name:undefined}/>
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
        <div key={key} id={`home-panel-${key}`} role="tabpanel" aria-labelledby={`home-tab-${key}`} hidden={tab !== key} tabIndex={0}>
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
