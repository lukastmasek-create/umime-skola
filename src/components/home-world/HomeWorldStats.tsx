"use client";

import { useEffect, useState } from "react";
import { PixelGlyph, type GlyphName } from "@/components/home-world/PixelGlyph";
import { getHomeWorldPanelsText, pluralLabel, type PluralForms } from "@/i18n/home-world-panels";
import type { Locale } from "@/i18n/config";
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

  return (
    <section className="uh-wrap uh-stats" aria-label={t.label} aria-busy={loading || undefined}>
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
      </div>
    </section>
  );
}
