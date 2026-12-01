"use client";

// Banner „Objevuj nové světy“: tři výřezy z původní souvislé malby tohoto světa,
// prolínání průhledností, šipky a tečky. Automatické přepínání (7 s) jen při povolených animacích,
// zastaví se při najetí myší nebo fokusu a má viditelné tlačítko pauzy (WCAG 2.2.2).
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { Locale } from "@/i18n/config";
import { getHomeWorldCarouselsText } from "@/i18n/home-world-carousels";
import type { HomeWorldBannerSlideKey } from "@/i18n/home-world-carousels";
import { Chevron, motionAllowed } from "./HomeWorldSubjects";
import "./banner.css";

const SLIDES: { key: HomeWorldBannerSlideKey; path: string; focus: string; image: string; height: number }[] = [
  { key: "worlds", path: "stale-hry", focus: "left", image: "hero-panorama", height: 452 },
  { key: "escape", path: "unikovky", focus: "center", image: "forest-bridge", height: 996 },
  { key: "together", path: "hrat-spolecne", focus: "right", image: "footer-lake", height: 724 },
];
const INTERVAL = 7000;

export function HomeWorldBanner({ locale }: { locale: Locale }) {
  const t = getHomeWorldCarouselsText(locale).banner;
  const baseId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const pointerPlayIntent = useRef<boolean | null>(null);
  const [index, setIndex] = useState(0);
  const [canAutoplay, setCanAutoplay] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(true);
  const [documentVisible, setDocumentVisible] = useState(true);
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

  // Offscreen and background-tab carousels do no work. Focus/manual navigation
  // stops rotation until the visitor explicitly presses Play again.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting), { threshold: 0.15 },
    );
    observer?.observe(section);
    const visibility = () => setDocumentVisible(document.visibilityState === "visible");
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  const running = canAutoplay && playing && !hovered && inView && documentVisible;
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % total), INTERVAL);
    return () => window.clearTimeout(id);
  }, [running, index, total]);

  const go = (i: number) => {
    setPlaying(false);
    setIndex((i + total) % total);
  };

  const onPickerKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(".uh-dot"));
    const current = buttons.indexOf(event.target as HTMLButtonElement);
    if (current < 0) return;
    let next = current;
    if (event.key === "ArrowRight") next = (current + 1) % total;
    else if (event.key === "ArrowLeft") next = (current + total - 1) % total;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = total - 1;
    else return;
    event.preventDefault();
    go(next);
    buttons[next].focus();
  };

  return (
    <section
      id="hrat"
      ref={sectionRef}
      className="uhb uh-wrap"
      aria-label={t.regionLabel}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setPlaying(false)}
    >
      <div className="uh-frame">
        <div className="uhb-stage" role="region" aria-roledescription="carousel" aria-label={t.regionLabel}>
          <div className="uhb-bar">
            {canAutoplay && (
              <button
                type="button"
                className="uhb-play"
                aria-label={playing ? t.pause : t.play}
                title={playing ? t.pause : t.play}
                aria-controls={`${baseId}-slides`}
                onPointerDown={() => { pointerPlayIntent.current = !playing; }}
                onPointerCancel={() => { pointerPlayIntent.current = null; }}
                onBlur={() => { pointerPlayIntent.current = null; }}
                onClick={(event) => {
                  // Pointer focus pauses first; retain the action the button had
                  // when pressed, so clicking Pause cannot accidentally resume it.
                  setPlaying(event.detail > 0 && pointerPlayIntent.current !== null ? pointerPlayIntent.current : !playing);
                  pointerPlayIntent.current = null;
                }}
              >
                {playing ? <PauseIcon /> : <PlayIcon />}
              </button>
            )}
            <div className="uh-dots uhb-dots" onKeyDown={onPickerKeyDown}>
              {SLIDES.map((s, i) => (
                <button
                  key={s.key}
                  type="button"
                  className="uh-dot"
                  aria-label={`${t.goTo(i + 1)}: ${t.slides[s.key].title}`}
                  aria-controls={`${baseId}-s${i}`}
                  aria-current={i === index ? "true" : undefined}
                  onClick={() => go(i)}
                />
              ))}
            </div>
          </div>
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
                    src={s.key === "worlds" ? "/home/reference/world.webp" : `/home/journey/${s.image}.webp`}
                    sizes="(min-width: 1120px) 1072px, calc(100vw - 32px)"
                    width={724}
                    height={s.height}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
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
