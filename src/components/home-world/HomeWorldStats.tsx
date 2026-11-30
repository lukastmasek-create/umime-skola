"use client";

import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { PixelGlyph, type GlyphName } from "@/components/home-world/PixelGlyph";
import { getHomeWorldPanelsText, pluralLabel, type PluralForms } from "@/i18n/home-world-panels";
import type { Locale } from "@/i18n/config";
import { motionOn } from "./HomeWorldJuice";
import "./stats.css";

type Stats = { users: number | null; courses: number | null; questions: number | null; worlds: number | null };
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

// Pruh se souhrnnými počty webu z /api/statistiky. Chybějící číslo = pomlčka, nikdy vymyšlená hodnota.
export function HomeWorldStats({ locale }: { locale: Locale }) {
  const t = getHomeWorldPanelsText(locale).stats;
  // undefined = načítá se.
  const [stats, setStats] = useState<Stats | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    const empty: Stats = { users: null, courses: null, questions: null, worlds: null };
    fetch("/api/statistiky")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: unknown) => {
        if (!alive) return;
        const d = (data ?? {}) as Record<string, unknown>;
        setStats({ users: num(d.users), courses: num(d.courses), questions: num(d.questions), worlds: num(d.worlds) });
      })
      .catch(() => alive && setStats(empty));
    return () => {
      alive = false;
    };
  }, []);

  const items: { key: keyof Stats; glyph: GlyphName; swap?: Record<string, string>; forms: PluralForms; hint?: string }[] = [
    { key: "users", glyph: "people", forms: t.users },
    { key: "courses", glyph: "book", forms: t.courses },
    { key: "questions", glyph: "question", forms: t.questions },
    { key: "worlds", glyph: "gamepad", swap: { s: "P" }, forms: t.worlds, hint: t.worldsHint },
  ];
  const loading = stats === undefined;
  const listRef = useRef<HTMLUListElement>(null);
  const inView = useInView(listRef);

  return (
    <section className="uh-wrap uh-stats" aria-label={t.label} aria-busy={loading || undefined}>
      <div className="uh-frame">
        <ul ref={listRef} className="uh-frame-in uh-stats-list">
          {items.map((item) => {
            const value = stats ? stats[item.key] : null;
            return (
              <li key={item.key} className="uh-stats-item" title={item.hint}>
                <PixelGlyph name={item.glyph} swap={item.swap} size={40} className="uh-stats-ic" />
                <span className="uh-stats-body">
                  <span className="uh-stats-num">
                    {loading ? (
                      <span className="uh-stats-skel" aria-hidden />
                    ) : value === null ? (
                      <>
                        <span aria-hidden>—</span>
                        <span className="uh-sr">{t.unavailable}</span>
                      </>
                    ) : (
                      <CountUp value={value} locale={locale} run={inView} />
                    )}
                  </span>
                  <span className="uh-stats-label">
                    {pluralLabel(locale, item.forms, value)}
                    {item.hint && <span className="uh-sr"> ({item.hint})</span>}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
        {loading && <span className="uh-sr">{t.loading}</span>}
      </div>
    </section>
  );
}

// Jednou přepne na true, jakmile je prvek aspoň zčásti vidět (pak už sledování skončí).
function useInView(ref: RefObject<HTMLElement | null>): boolean {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, seen]);
  return seen;
}

// Číslo „naběhne“ od nuly s ease-out a na konci poskočí. Čtečkám se hned čte jen konečná hodnota.
// Bez animací (prefers-reduced-motion / přepínač webu) se ukáže rovnou výsledek.
function CountUp({ value, locale, run }: { value: number; locale: Locale; run: boolean }) {
  const [shown, setShown] = useState<number | null>(null);
  const [popped, setPopped] = useState(false);

  useEffect(() => {
    if (!run || !motionOn() || value <= 0) return;
    let raf = 0;
    const start = performance.now();
    const duration = Math.min(1800, 900 + Math.log10(value + 1) * 200);
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setShown(null);
        setPopped(true);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, value]);

  // Dokud počítání neskončí, drží nulu (jen při povolených animacích), aby byl vidět celý náběh.
  const display = shown ?? (popped || value <= 0 || !motionOn() ? value : 0);
  const final = value.toLocaleString(locale);
  return (
    <>
      <span className={`uh-stats-count${popped ? " uh-stats-pop" : ""}`} aria-hidden="true">
        {display.toLocaleString(locale)}
      </span>
      <span className="uh-sr">{final}</span>
    </>
  );
}
