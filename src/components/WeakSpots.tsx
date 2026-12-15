"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { getReviewText, reviewPaths } from "@/i18n/review";
import type { Locale } from "@/i18n/config";

type Weak = { courseId: string; title: string; href: string; count: number; due: number; low: number; best: number | null };
type State = "loading" | "hidden" | { weak: Weak[] };

// Slabá místa: kurzy, ve kterých hráč nejvíc chybuje; tlačítko spustí opakování jen z jeho chybných otázek.
export function WeakSpots({ locale, className = "mb-8" }: { locale: Locale; className?: string }) {
  const t = getReviewText(locale);
  const headingId = useId();
  const [state, setState] = useState<State>("loading");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/opakovani?weak=1")
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        setState(d.loggedIn === false || d.error ? "hidden" : { weak: d.weak ?? [] });
      })
      .catch(() => !cancelled && setState("hidden"));
    return () => {
      cancelled = true;
    };
  }, []);

  if (state === "loading" || state === "hidden") return null;
  const heading = { fontFamily: "var(--font-heading)" } as const;
  const max = Math.max(1, ...state.weak.map((w) => w.count));

  return (
    <section className={className} aria-labelledby={headingId}>
      <h2 className="type-h3 review-path-heading" id={headingId} style={heading}>
        {t.weak.title}
      </h2>
      <p className="practice-panel-description review-list-intro">{reviewPaths.listIntro[locale]}</p>
      {state.weak.length === 0 ? (
        <p className="card p-4 text-sm font-semibold text-[var(--muted)]">{t.weak.empty}</p>
      ) : (
        <ul className="review-list-grid">
          {state.weak.map((w, index) => (
            <li key={w.courseId} className="card review-list-card">
              <div className="review-list-card-header">
                <Link href={`/${locale}/kurzy/${w.href}`} className="review-course-name" id={`${headingId}-${index}`}>
                  {w.title}
                </Link>
                {w.due > 0 && <span className="review-due-tag">{t.weak.due.replace("{n}", String(w.due))}</span>}
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-muted)]" aria-hidden>
                <div className="h-full rounded-full bg-[#ff5d73]" style={{ width: `${Math.round((w.count / max) * 100)}%` }} />
              </div>
              <p className="review-card-stats">
                {reviewPaths.trackedCount[locale].replace("{n}", String(w.count))}
                {w.best !== null ? ` · ${t.weak.best.replace("{n}", String(w.best))}` : ""}
              </p>
              <Link
                href={`/${locale}/opakovani?kurz=${encodeURIComponent(w.courseId)}`}
                className="course-action review-course-action"
                aria-describedby={`${headingId}-${index}`}
              >
                {t.weak.practice}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
