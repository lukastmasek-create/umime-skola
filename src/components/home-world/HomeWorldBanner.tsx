"use client";

// Banner „Objevuj nové světy“: tři snímky se stejnou malbou (hrad / západ slunce / hory),
// prolínání průhledností, šipky a tečky. Automatické přepínání (7 s) jen při povolených animacích,
// zastaví se při najetí myší nebo fokusu a má viditelné tlačítko pauzy (WCAG 2.2.2).
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import type { Locale } from "@/i18n/config";
import { getHomeWorldCarouselsText } from "@/i18n/home-world-carousels";
import type { HomeWorldBannerSlideKey } from "@/i18n/home-world-carousels";
import { Chevron, motionAllowed } from "./HomeWorldSubjects";
import "./banner.css";

const SLIDES: { key: HomeWorldBannerSlideKey; path: string; focus: string }[] = [
  { key: "worlds", path: "stale-hry", focus: "left" },
  { key: "escape", path: "unikovky", focus: "center" },
  { key: "together", path: "hrat-spolecne", focus: "right" },
];
const INTERVAL = 7000;

export function HomeWorldBanner({ locale }: { locale: Locale }) {
  const t = getHomeWorldCarouselsText(locale).banner;
  const baseId = useId();
  const [index, setIndex] = useState(0);
  const [canAutoplay, setCanAutoplay] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const total = SLIDES.length;

  // Zjistí, zda smí běžet automatika; reaguje na změnu systémového nastavení i přepínače webu.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setCanAutoplay(motionAllowed());
    update();
    mq.addEventListener("change", update);
    const mo = new MutationObserver(update);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    return () => {
      mq.removeEventListener("change", update);
      mo.disconnect();
    };
  }, []);

  const running = canAutoplay && playing && !hovered && !focused;
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % total), INTERVAL);
    return () => window.clearTimeout(id);
  }, [running, index, total]);

  const go = (i: number) => setIndex((i + total) % total);

  return (
    <section
      className="uhb uh-wrap"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div className="uh-frame">
        <div className="uhb-stage" role="region" aria-roledescription="carousel" aria-label={t.regionLabel}>
          <div id={`${baseId}-slides`} className="uhb-slides" aria-live={running ? "off" : "polite"}>
            {SLIDES.map((s, i) => {
              const active = i === index;
              const copy = t.slides[s.key];
              return (
                <div
                  key={s.key}
                  id={`${baseId}-s${i}`}
                  className={`uhb-slide uhb-f-${s.focus}`}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={t.slideOf(i + 1, total)}
                  aria-hidden={active ? undefined : true}
                  inert={!active}
                  data-active={active ? "true" : undefined}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="uhb-img uh-pixel"
                    src="/home/ucime/banner-full.webp"
                    srcSet="/home/ucime/banner-960.webp 960w, /home/ucime/banner-full.webp 2000w"
                    sizes="(min-width: 1120px) 1072px, calc(100vw - 32px)"
                    width={2000}
                    height={667}
                    loading="lazy"
                    decoding="async"
                    alt=""
                  />
                  <div className="uhb-copy">
                    <h2 className="uhb-title">{copy.title}</h2>
                    <p className="uhb-text">{copy.text}</p>
                    <Link href={`/${locale}/${s.path}`} className="uhb-cta">
                      {copy.cta} <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <button type="button" className="uh-arrow uhb-prev" aria-label={t.prev} aria-controls={`${baseId}-slides`} onClick={() => go(index - 1)}>
            <Chevron dir="left" />
          </button>
          <button type="button" className="uh-arrow uhb-next" aria-label={t.next} aria-controls={`${baseId}-slides`} onClick={() => go(index + 1)}>
            <Chevron dir="right" />
          </button>

          <div className="uhb-bar">
            {canAutoplay && (
              <button
                type="button"
                className="uhb-play"
                aria-label={playing ? t.pause : t.play}
                aria-pressed={!playing}
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? <PauseIcon /> : <PlayIcon />}
              </button>
            )}
            <div className="uh-dots uhb-dots">
              {SLIDES.map((s, i) => (
                <button
                  key={s.key}
                  type="button"
                  className="uh-dot"
                  aria-label={t.goTo(i + 1)}
                  aria-controls={`${baseId}-s${i}`}
                  aria-current={i === index ? "true" : undefined}
                  onClick={() => go(i)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PauseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      <path d="M2 1h4v12H2zM8 1h4v12H8z" fill="currentColor" />
    </svg>
  );
}
function PlayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      <path d="M2 1h2v12H2zM4 2h2v10H4zM6 3h2v8H6zM8 4h2v6H8zM10 5h2v4h-2z" fill="currentColor" />
    </svg>
  );
}
