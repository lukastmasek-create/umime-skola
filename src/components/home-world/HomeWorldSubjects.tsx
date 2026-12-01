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
  { slug: "matematika", value: "MATEMATIKA", glyph: "math", core: "math", c1: "#4f8dff", c2: "#2550c9", edge: "#132c7a" },
  { slug: "cestina", value: "CESTINA", glyph: "quill", core: "czech", c1: "#e04a5f", c2: "#9c1d3a", edge: "#560c20" },
  { slug: "anglictina", value: "ANGLICTINA", glyph: "ukflag", core: "english", c1: "#6c63ff", c2: "#3b2fc4", edge: "#1f1873" },
  { slug: "prirodopis", value: "PRIRODOPIS", glyph: "leaf", core: "nature", c1: "#4fc860", c2: "#1f8a3a", edge: "#0d4a1e" },
  { slug: "dejepis", value: "DEJEPIS", glyph: "crown", core: "history", c1: "#e08a3a", c2: "#9a4d17", edge: "#55280a" },
  { slug: "fyzika", value: "FYZIKA", glyph: "gear", core: "tech", c1: "#a46bff", c2: "#6a35d6", edge: "#36188a" },
  { slug: "zemepis", value: "ZEMEPIS", glyph: "globe", c1: "#2cc2b4", c2: "#11807a", edge: "#06423f" },
  { slug: "chemie", value: "CHEMIE", glyph: "flask", c1: "#e052c8", c2: "#9b228c", edge: "#560f4e" },
  { slug: "literatura", value: "LITERATURA", glyph: "book", c1: "#ff6f96", c2: "#c93565", edge: "#6e1434" },
  { slug: "nemcina", value: "NEMCINA", glyph: "deflag", c1: "#f5b23a", c2: "#c4740f", edge: "#6b3c05" },
  { slug: "hudebka", value: "HUDEBKA", glyph: "note", c1: "#e9c94a", c2: "#8a4fd6", edge: "#3f1f7a" },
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
    const offsets = pageOffsets(el);
    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    const closest = offsets.reduce((best, offset, i) =>
      Math.abs(offset - el.scrollLeft) < Math.abs(offsets[best] - el.scrollLeft) ? i : best, 0);
    setPages(offsets.length);
    setAtStart(el.scrollLeft <= 1);
    setAtEnd(el.scrollLeft >= max - 1);
    setPage(closest);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    measure();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    ro?.observe(el);
    window.addEventListener("resize", measure);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
      el.removeEventListener("scroll", measure);
    };
  }, [measure]);

  const scrollByPage = (dir: 1 | -1) => {
    goTo(page + dir);
  };
  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const offsets = pageOffsets(el);
    el.scrollTo({ left: offsets[Math.max(0, Math.min(i, offsets.length - 1))], behavior: scrollBehavior() });
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const cards = Array.from(e.currentTarget.querySelectorAll<HTMLAnchorElement>(".uhs-card"));
    const current = cards.indexOf(e.target as HTMLAnchorElement);
    if (current < 0) return;
    let next = current;
    if (e.key === "ArrowRight") next = Math.min(cards.length - 1, current + 1);
    else if (e.key === "ArrowLeft") next = Math.max(0, current - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = cards.length - 1;
    else return;
    e.preventDefault();
    cards[next].focus({ preventScroll: true });
    cards[next].scrollIntoView({ behavior: scrollBehavior(), block: "nearest", inline: "nearest" });
  };

  return (
    <section id="predmety" className="uhs uh-wrap" aria-labelledby={headingId}>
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
            <p className="uh-sr" aria-live="polite" aria-atomic="true">{t.page(page + 1)}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// Align each page with complete cards, including the final partial page. Using the
// actual card geometry keeps arrows and dots in sync after a resize or font change.
function pageOffsets(el: HTMLDivElement): number[] {
  const max = Math.max(0, el.scrollWidth - el.clientWidth);
  const card = el.querySelector<HTMLAnchorElement>(".uhs-card");
  if (max <= 1 || !card) return [0];
  const styles = getComputedStyle(el);
  const gap = Number.parseFloat(styles.columnGap) || 0;
  const padding = (Number.parseFloat(styles.paddingLeft) || 0) + (Number.parseFloat(styles.paddingRight) || 0);
  const step = card.getBoundingClientRect().width + gap;
  const perPage = Math.max(1, Math.floor((el.clientWidth - padding + gap) / step + 0.01));
  const offsets = [0];
  for (let offset = perPage * step; offset < max - 1; offset += perPage * step) offsets.push(offset);
  offsets.push(max);
  return offsets;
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
