"use client";

// Sekce „Co si dnes zahrajeme?“: vodorovný karusel barevných karet předmětů (scroll-snap),
// šipky po stranách a tečky stránek spočítané z viditelné šířky (ResizeObserver).
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { Locale } from "@/i18n/config";
import { getSubjectText } from "@/i18n/subjects";
import { getHomeWorldCarouselsText } from "@/i18n/home-world-carousels";
import type { HomeWorldCoreSubjectKey } from "@/i18n/home-world-carousels";
import type { SubjectValue } from "@/lib/taxonomy";
import { PixelGlyph } from "./PixelGlyph";
import type { GlyphName } from "./PixelGlyph";
import "./subjects.css";

type Card = {
  slug: string;
  value: SubjectValue;
  glyph: GlyphName;
  core?: HomeWorldCoreSubjectKey;
  // světlejší a tmavší konec přechodu, okraj
  c1: string;
  c2: string;
  edge: string;
};

const CARDS: Card[] = [
  { slug: "matematika", value: "MATEMATIKA", glyph: "math", core: "math", c1: "#5aa0ff", c2: "#1f48e0", edge: "#0f2a8a" },
  { slug: "cestina", value: "CESTINA", glyph: "quill", core: "czech", c1: "#ff5470", c2: "#c4123f", edge: "#5e0822" },
  { slug: "anglictina", value: "ANGLICTINA", glyph: "ukflag", core: "english", c1: "#7d6bff", c2: "#3a22e0", edge: "#1c1080" },
  { slug: "prirodopis", value: "PRIRODOPIS", glyph: "leaf", core: "nature", c1: "#3fdc5a", c2: "#139a36", edge: "#0a5220" },
  { slug: "dejepis", value: "DEJEPIS", glyph: "crown", core: "history", c1: "#ff9a2e", c2: "#c4560a", edge: "#5e2806" },
  { slug: "fyzika", value: "FYZIKA", glyph: "gear", core: "tech", c1: "#b06bff", c2: "#7024f0", edge: "#3a1294" },
  { slug: "zemepis", value: "ZEMEPIS", glyph: "globe", c1: "#1fd8c6", c2: "#0a8f86", edge: "#044a45" },
  { slug: "chemie", value: "CHEMIE", glyph: "flask", c1: "#ff4fd8", c2: "#b0129c", edge: "#5c0a52" },
  { slug: "literatura", value: "LITERATURA", glyph: "book", c1: "#ff6a9a", c2: "#e02066", edge: "#760e36" },
  { slug: "nemcina", value: "NEMCINA", glyph: "deflag", c1: "#ffc23d", c2: "#e07a08", edge: "#6e3a04" },
  { slug: "hudebka", value: "HUDEBKA", glyph: "note", c1: "#ffd84a", c2: "#9a4cff", edge: "#40188a" },
];

export function HomeWorldSubjects({ locale }: { locale: Locale }) {
  const t = getHomeWorldCarouselsText(locale).subjects;
  const labels = getSubjectText(locale).labels;
  const trackRef = useRef<HTMLDivElement>(null);
  const trackId = useId();
  const headingId = useId();
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const w = Math.max(1, el.clientWidth);
    const count = max <= 1 ? 1 : Math.ceil(max / w - 0.05) + 1;
    setPages(count);
    setAtStart(el.scrollLeft <= 1);
    setAtEnd(el.scrollLeft >= max - 1);
    setPage(el.scrollLeft >= max - 1 ? count - 1 : Math.min(count - 1, Math.round(el.scrollLeft / w)));
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [measure]);

  const scrollByPage = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth, behavior: scrollBehavior() });
  };
  const goTo = (i: number) => {
    const el = trackRef.current;
    if (el) el.scrollTo({ left: Math.min(i * el.clientWidth, el.scrollWidth - el.clientWidth), behavior: scrollBehavior() });
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") { e.preventDefault(); scrollByPage(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); scrollByPage(-1); }
  };

  return (
    <section className="uhs uh-wrap" aria-labelledby={headingId}>
      <div className="uh-frame">
        <div className="uh-frame-in">
          <div className="uhs-head">
            <h2 id={headingId} className="uh-h2 uhs-title">
              <PixelGlyph name="gamepad" size={40} swap={{ s: "P" }} />
              <span>{t.title}</span>
            </h2>
            <Link href={`/${locale}/kurzy`} className="uhs-all">
              {t.showAll} <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="uhs-car" role="region" aria-roledescription="carousel" aria-label={t.regionLabel}>
            <button type="button" className="uh-arrow uhs-prev" aria-label={t.prev} aria-controls={trackId} disabled={atStart} onClick={() => scrollByPage(-1)}>
              <Chevron dir="left" />
            </button>
            <div id={trackId} ref={trackRef} className="uhs-track" onKeyDown={onKeyDown}>
              {CARDS.map((c) => {
                const real = labels[c.value];
                const name = c.core ? t.names[c.core] : real;
                return (
                  <Link
                    key={c.slug}
                    href={`/${locale}/kurzy/zakladni?predmet=${c.slug}#vyber-kurzu`}
                    className="uhs-card"
                    style={{ ["--c1" as string]: c.c1, ["--c2" as string]: c.c2, ["--edge" as string]: c.edge }}
                  >
                    <span className="uhs-face">
                      <span className="uhs-shine" aria-hidden="true" />
                      <PixelGlyph name={c.glyph} size={44} className="uhs-glyph" />
                      <span className="uhs-label">
                        {name}
                        {name !== real && <span className="uh-sr"> – {t.realSubject(real)}</span>}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
            <button type="button" className="uh-arrow uhs-next" aria-label={t.next} aria-controls={trackId} disabled={atEnd} onClick={() => scrollByPage(1)}>
              <Chevron dir="right" />
            </button>
            <div className="uh-dots uhs-dots">
              {pages > 1 &&
                Array.from({ length: pages }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    className="uh-dot"
                    aria-label={t.page(i + 1)}
                    aria-controls={trackId}
                    aria-current={i === page ? "true" : undefined}
                    onClick={() => goTo(i)}
                  />
                ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Plynulý posun jen tehdy, když uživatel nevypnul animace (systémově ani přepínačem webu).
export function motionAllowed(): boolean {
  if (typeof window === "undefined") return false;
  if (document.documentElement.dataset.motion === "off") return false;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function scrollBehavior(): ScrollBehavior {
  return motionAllowed() ? "smooth" : "auto";
}

// Pixelová šipka (sdílená i bannerem).
export function Chevron({ dir }: { dir: "left" | "right" }) {
  const d = dir === "left" ? "M9 2h2v2H9zM7 4h2v2H7zM5 6h2v2H5zM7 8h2v2H7zM9 10h2v2H9z" : "M5 2h2v2H5zM7 4h2v2H7zM9 6h2v2H9zM7 8h2v2H7zM5 10h2v2H5z";
  return (
    <svg width="18" height="18" viewBox="0 0 16 14" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      <path d={d} fill="currentColor" />
    </svg>
  );
}
