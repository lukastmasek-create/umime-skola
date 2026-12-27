"use client";

import { deferInitialRead } from "@/lib/defer-initial-read";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { getReviewText, reviewPaths } from "@/i18n/review";
import { tr8, type Locale } from "@/i18n/config";
import "./weak-spots.css";

const loadError = tr8(
  "Kurzy k procvičení se nepodařilo načíst.",
  "Could not load courses to practise.",
  "Die Kurse zum Üben konnten nicht geladen werden.",
  "Не удалось загрузить курсы для тренировки.",
  "Не вдалося завантажити курси для тренування.",
  "練習するコースを読み込めませんでした。",
  "No se pudieron cargar los cursos para practicar.",
  "Impossible de charger les cours à pratiquer.",
);
const retry = tr8(
  "Načíst kurzy znovu", "Reload practice courses", "Übungskurse neu laden", "Загрузить курсы снова",
  "Завантажити курси знову", "練習するコースを再読み込み", "Volver a cargar los cursos", "Recharger les cours",
);
const retrying = tr8(
  "Načítám kurzy k procvičení…", "Loading practice courses…", "Übungskurse werden geladen…",
  "Загружаем курсы для тренировки…", "Завантажуємо курси для тренування…", "練習するコースを読み込んでいます…",
  "Cargando los cursos para practicar…", "Chargement des cours à pratiquer…",
);

type Weak = { courseId: string; title: string; href: string; count: number; due: number; best: number | null };

function isWeakEntry(entry: unknown): entry is Weak {
  if (!entry || typeof entry !== "object") return false;
  const { courseId, title, href, count, due, best } = entry as Partial<Weak>;
  return typeof courseId === "string" && typeof title === "string" && typeof href === "string" &&
    Number.isInteger(count) && Number.isInteger(due) &&
    (best === null || (typeof best === "number" && Number.isFinite(best)));
}
type State = "loading" | "hidden" | "error" | { weak: Weak[] };

// Slabá místa: kurzy, ve kterých hráč nejvíc chybuje; tlačítko spustí opakování jen z jeho chybných otázek.
export function WeakSpots({ locale, className = "mb-8", viewer }: {
  locale: Locale;
  className?: string;
  // A transport failure cannot distinguish a guest from a signed-in learner.
  viewer: boolean | undefined;
}) {
  const t = getReviewText(locale);
  const headingId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const retryRef = useRef<HTMLButtonElement>(null);
  const request = useRef<AbortController | null>(null);
  const restoreFocus = useRef(false);
  const [state, setState] = useState<State>("loading");
  const [pending, setPending] = useState(false);

  const read = useCallback(async (isRetry = false) => {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    if (isRetry) setPending(true);
    function settle(next: State) {
      if (controller.signal.aborted || request.current !== controller) return;
      request.current = null;
      if (typeof next === "object" && retryRef.current === document.activeElement) {
        restoreFocus.current = true;
      }
      setPending(false);
      setState(next);
    }
    try {
      const response = await fetch("/api/opakovani?weak=1", { cache: "no-store", signal: controller.signal });
      if (!response.ok) return settle("error");
      const data = await response.json();
      if (data?.loggedIn === false) return settle("hidden");
      if (data?.loggedIn !== true || data.error || !Array.isArray(data.weak) || !data.weak.every(isWeakEntry)) return settle("error");
      settle({ weak: data.weak });
    } catch {
      settle("error");
    }
  }, []);

  useEffect(() => {
    const cancel = deferInitialRead(read);
    return () => {
      cancel();
      request.current?.abort();
      request.current = null;
      restoreFocus.current = false;
    };
  }, [read]);

  useEffect(() => {
    if (!restoreFocus.current || typeof state !== "object") return;
    restoreFocus.current = false;
    headingRef.current?.focus();
  }, [state]);

  if (viewer === false || state === "loading" || state === "hidden") return null;
  if (state === "error") {
    if (viewer !== true) return null;
    return (
      <section className={className} aria-labelledby={headingId}>
        <h2 className="type-h3 review-path-heading" id={headingId}>{t.weak.title}</h2>
        <div className="card weak-spots-retry">
          <p role="status">{pending ? retrying[locale] : loadError[locale]}</p>
          <button
            ref={retryRef}
            type="button"
            className="course-action weak-spots-retry-button"
            aria-disabled={pending || undefined}
            onClick={() => void read(true)}
          >
            {retry[locale]}
          </button>
        </div>
      </section>
    );
  }
  const heading = { fontFamily: "var(--font-heading)" } as const;
  const max = Math.max(1, ...state.weak.map((w) => w.count));

  return (
    <section className={className} aria-labelledby={headingId}>
      <h2 ref={headingRef} tabIndex={-1} className="type-h3 review-path-heading weak-spots-retry-target" id={headingId} style={heading}>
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
