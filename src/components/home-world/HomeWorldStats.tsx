"use client";

import { useEffect, useState } from "react";
import { PixelGlyph, type GlyphName } from "@/components/home-world/PixelGlyph";
import { getHomeWorldPanelsText, pluralLabel, type PluralForms } from "@/i18n/home-world-panels";
import { getHomeJourneyText } from "@/i18n/home-journey";
import type { Locale } from "@/i18n/config";
import "./stats.css";

type Stats = { users: number | null; courses: number | null; questions: number | null; worlds: number | null };
const num = (v: unknown) => (typeof v === "number" && Number.isSafeInteger(v) && v >= 0 ? v : null);

// Pruh se souhrnnými počty webu z /api/statistiky. Chybějící číslo = pomlčka, nikdy vymyšlená hodnota.
export function HomeWorldStats({ locale }: { locale: Locale }) {
  const t = getHomeWorldPanelsText(locale).stats;
  const journey = getHomeJourneyText(locale);
  // undefined = načítá se.
  const [stats, setStats] = useState<Stats | undefined>(undefined);
  const [attempt, setAttempt] = useState(0);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    let disposed = false;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12_000);
    const empty: Stats = { users: null, courses: null, questions: null, worlds: null };
    fetch("/api/statistiky", { signal: controller.signal, cache: attempt ? "no-store" : "default" })
      .then((res) => {
        if (!res.ok) throw new Error("Statistics unavailable");
        return res.json();
      })
      .then((data: unknown) => {
        if (disposed) return;
        const d = (data ?? {}) as Record<string, unknown>;
        setStats({ users: num(d.users), courses: num(d.courses), questions: num(d.questions), worlds: num(d.worlds) });
      })
      .catch(() => {
        if (!disposed) setStats((current) => current ?? empty);
      })
      .finally(() => {
        window.clearTimeout(timeout);
        if (!disposed) setFetching(false);
      });
    return () => {
      disposed = true;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [attempt]);

  const items: { key: keyof Stats; glyph: GlyphName; swap?: Record<string, string>; forms: PluralForms; hint?: string }[] = [
    { key: "users", glyph: "people", forms: t.users },
    { key: "courses", glyph: "book", forms: t.courses },
    { key: "questions", glyph: "question", forms: t.questions },
    { key: "worlds", glyph: "gamepad", swap: { s: "P" }, forms: t.worlds, hint: t.worldsHint },
  ];
  const loading = stats === undefined;
  const missing = !!stats && items.some((item) => stats[item.key] === null);
  const retry = () => {
    setFetching(true);
    setAttempt((value) => value + 1);
  };

  return (
    <section className="uh-wrap uh-stats" aria-label={t.label} aria-busy={fetching || undefined}>
      <div className="uh-frame">
        <ul className="uh-frame-in uh-stats-list">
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
                      value.toLocaleString(locale)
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
        {missing && (
          <div className="uh-stats-feedback">
            <p role="status">{fetching ? t.loading : journey.statsError}</p>
            <button type="button" className="uh-retry" onClick={retry} disabled={fetching}>{journey.retry}</button>
          </div>
        )}
      </div>
    </section>
  );
}
