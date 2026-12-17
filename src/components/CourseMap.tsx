"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { tr8, type Locale } from "@/i18n/config";
import { getAllGradesLabel, gradeLabel } from "@/i18n/grades";
import { fill } from "@/i18n/profile";
import { getReviewText } from "@/i18n/review";
import { prefersReducedMotion } from "@/lib/motion";
import { courseStatus, MAX_TRACKED, type CourseProgress, type CourseStatus } from "@/lib/review";
import { useExitPresence } from "@/lib/use-exit-presence";
import styles from "./CourseMap.module.css";

export type MapCourse = { id: string; title: string; slug: string; grade: number | null };
export type MapSubject = { value: string; slug: string; label: string; color: string; courses: MapCourse[] };

type MapProgress = { loggedIn?: boolean; due?: number; courses?: Record<string, CourseProgress> };

const continueLabel = tr8("Pokračovat", "Continue", "Weiterlernen", "Продолжить", "Продовжити", "続ける", "Continuar", "Continuer");
const allLabel = tr8("Všechny kurzy", "All courses", "Alle Kurse", "Все курсы", "Усі курси", "すべてのコース", "Todos los cursos", "Tous les cours");
const noMatches = tr8("Tomuto filtru neodpovídá žádný kurz.", "No courses match this filter.", "Keine Kurse entsprechen diesem Filter.", "Нет курсов с таким фильтром.", "Немає курсів за цим фільтром.", "条件に合うコースはありません。", "No hay cursos que coincidan con este filtro.", "Aucun cours ne correspond à ce filtre.");
const gradeFilterLabel = tr8("Třída", "Grade", "Klasse", "Класс", "Клас", "学年", "Curso", "Classe");
const statusFilterLabel = tr8("Stav kurzu", "Course status", "Kursstatus", "Статус курса", "Стан курсу", "コースの進み具合", "Estado del curso", "État du cours");
const resultCountLabel = tr8("Kurzy na mapě", "Courses on the map", "Kurse auf der Karte", "Курсы на карте", "Курси на мапі", "マップ上のコース", "Cursos en el mapa", "Cours sur la carte");
const emptyProgress: Record<string, CourseProgress> = {};

function Terrain({ finished, total, subject }: { finished: number; total: number; subject?: string }) {
  const ratio = total > 0 ? finished / total : 0;
  const stage = ratio >= 1 ? 4 : ratio >= 0.5 ? 3 : ratio >= 0.25 ? 2 : finished > 0 ? 1 : 0;

  return (
    <span className={styles.terrain} data-stage={stage} aria-hidden="true">
      {subject && (
        // eslint-disable-next-line @next/next/no-img-element -- Pre-optimized, decorative subject panorama.
        <img alt="" decoding="async" loading="lazy" fetchPriority="low" src={`/home/subjects/${subject}-bg-v1.webp`} />
      )}
      <span className={styles.ridge} />
      <span className={styles.foothills} />
      <span className={styles.pine} />
      <span className={styles.pine} />
      <span className={styles.pine} />
      <span className={styles.beacon} />
    </span>
  );
}

function Campfire({ locale, data }: { locale: Locale; data: MapProgress | null }) {
  const t = getReviewText(locale);
  const due = data?.due ?? 0;
  const scale = 0.3 + 1.15 * Math.log1p(Math.min(due, MAX_TRACKED)) / Math.log1p(MAX_TRACKED);

  return (
    <Link href={`/${locale}/opakovani`} className={styles.campfire}>
      <span
        className={styles.hearth}
        style={{ "--fire-scale": scale } as CSSProperties}
        data-lit={due > 0}
        aria-hidden="true"
      >
        <span className={styles.fireGlow} />
        <span className={styles.flame} />
        <span className={styles.logs} />
      </span>
      <span className={styles.campfireLabel}>
        <strong>{data?.loggedIn ? fill(t.reviewCta, due) : t.reviewNav}</strong>
        {data?.loggedIn && due === 0 && <small>{t.nothingDue}</small>}
      </span>
    </Link>
  );
}

function CourseTrail({ headingId, open, children }: { headingId: string; open: boolean; children: () => ReactNode }) {
  const presence = useExitPresence(open ? true : null);
  return (
    <div id={`${headingId}-courses`} role="region" aria-labelledby={headingId}
      data-open={open} className={styles.trail} inert={!open} aria-hidden={!open} {...presence.exitProps}>
      <div className={styles.trailInner}>
        {presence.value && <div className={styles.trailContent}>{children()}</div>}
      </div>
    </div>
  );
}

export function CourseMap({ locale, subjects }: { locale: Locale; subjects: MapSubject[] }) {
  const t = getReviewText(locale);
  const [data, setData] = useState<MapProgress | null>(null);
  const [selection, setSelection] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<CourseStatus | "all">("all");
  const [gradeFilter, setGradeFilter] = useState<number | null>(null);
  const mapId = useId();
  const pendingScroll = useRef<{ button: HTMLButtonElement; top: number } | null>(null);

  useLayoutEffect(() => {
    const target = pendingScroll.current;
    pendingScroll.current = null;
    if (!selection || !target) return;
    // Keep the chosen button under the pointer when the previous subject
    // collapses above it. A long subject can be thousands of pixels tall.
    const { button, top } = target;
    const shift = button.getBoundingClientRect().top - top;
    if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: "instant" });
    const frame = requestAnimationFrame(() => {
      button.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "instant" : "smooth" });
    });
    return () => cancelAnimationFrame(frame);
  }, [selection]);

  useEffect(() => {
    let request: AbortController | undefined;

    async function loadProgress() {
      request?.abort();
      const controller = new AbortController();
      request = controller;

      try {
        const response = await fetch("/api/opakovani?map=1", { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("Could not load course progress");
        const result: MapProgress = await response.json();
        if (!controller.signal.aborted) setData(result);
      } catch {
        if (!controller.signal.aborted) setData((previous) => previous ?? {});
      }
    }

    function restoreProgress(event: PageTransitionEvent) {
      if (event.persisted) {
        setSelection(null);
        void loadProgress();
      }
    }

    void loadProgress();
    window.addEventListener("pageshow", restoreProgress);

    return () => {
      request?.abort();
      window.removeEventListener("pageshow", restoreProgress);
    };
  }, []);

  const progress = data?.courses ?? emptyProgress;
  const href = (course: MapCourse) => `/${locale}/kurzy/zakladni/${course.slug}`;
  const label: Record<CourseStatus, string> = { new: t.statusNew, started: t.statusStarted, done: t.statusDone };
  const routes = subjects.map((subject) => {
    const checkpoints = subject.courses.map((course) => ({ course, status: courseStatus(progress[course.id]) }));
    const finished = checkpoints.filter(({ status }) => status === "done").length;
    const touched = checkpoints.some(({ status }) => status !== "new");
    return { subject, checkpoints, finished, touched };
  });

  const started = routes.flatMap(({ subject, checkpoints }) =>
    checkpoints.filter(({ status }) => status === "started").map(({ course }) => ({ subject, course })),
  );
  started.sort((a, b) => {
    const timestamp = (id: string) => progress[id].lastAt ?? (Date.parse(progress[id].last) || 0);
    return timestamp(b.course.id) - timestamp(a.course.id);
  });
  const nextRoute = routes.find(({ touched, finished, checkpoints }) => touched && finished < checkpoints.length)
    ?? routes.find(({ finished, checkpoints }) => finished < checkpoints.length);
  const nextCourse = nextRoute?.checkpoints.find(({ status }) => status === "new")?.course;
  const next = started[0] ?? (nextRoute && nextCourse ? { subject: nextRoute.subject, course: nextCourse } : undefined);
  const resumeDifficulty = next && progress[next.course.id]?.difficulty;
  const availableGrades = [...new Set(
    subjects.flatMap(({ courses }) => courses.flatMap(({ grade }) => grade ? [grade] : [])),
  )].sort((a, b) => a - b);
  const gradeRoutes = gradeFilter === null ? routes : routes.flatMap((route) => {
    const checkpoints = route.checkpoints.filter(({ course }) => course.grade === gradeFilter);
    if (checkpoints.length === 0) return [];
    return [{ ...route, checkpoints, finished: checkpoints.filter(({ status }) => status === "done").length }];
  });
  const visibleRoutes = gradeRoutes.filter(({ checkpoints }) => statusFilter === "all" || checkpoints.some(({ status }) => status === statusFilter));
  const counts = { all: 0, new: 0, started: 0, done: 0 };
  for (const { checkpoints } of gradeRoutes) {
    for (const { status } of checkpoints) {
      counts.all++;
      counts[status]++;
    }
  }

  const done = routes.reduce((count, route) => count + route.finished, 0);
  const total = subjects.reduce((count, subject) => count + subject.courses.length, 0);

  return (
    <div className={`${styles.map} refresh-map`}>
      <div className={styles.overview}>
        <Terrain finished={done} total={total} />
        <div className={styles.journey}>
          {data?.loggedIn && <p className={styles.total}>{fill(t.progress, `${done} / ${total}`)}</p>}
          {data && next && (
            <>
              <p className={styles.eyebrow}>{started.length > 0 ? t.statusStarted : t.recommended}</p>
              <p className={styles.nextTitle}>{next.course.title}</p>
              <p className={styles.nextSubject}>{next.subject.label}</p>
              <Link href={resumeDifficulty ? `${href(next.course)}/test/${resumeDifficulty}` : href(next.course)} className={styles.continue}>
                {continueLabel[locale]} <span aria-hidden="true">→</span>
              </Link>
            </>
          )}
        </div>
        <Campfire locale={locale} data={data} />
      </div>

      {routes.length > 0 && (
        <div className={styles.filters}>
          {availableGrades.length > 0 && (
            <label className={styles.gradeFilter}>
              {gradeFilterLabel[locale]}
              <select value={gradeFilter ?? ""} onChange={(event) => {
                setGradeFilter(event.target.value === "" ? null : Number(event.target.value));
                setSelection(null);
              }}>
                <option value="">{getAllGradesLabel(locale)}</option>
                {availableGrades.map((grade) => (
                  <option key={grade} value={grade}>{gradeLabel(locale, "zakladni", grade)}</option>
                ))}
              </select>
            </label>
          )}
          <fieldset className={styles.statusFilter}>
            <legend>{statusFilterLabel[locale]}</legend>
            <ul className={`${styles.legend} refresh-map-filters`}>
              {(["all", "new", "started", "done"] as const).map((status) => (
                <li key={status}>
                  <button type="button" aria-pressed={statusFilter === status} onClick={() => { setStatusFilter(status); setSelection(null); }}>
                    {status !== "all" && <span className={styles.marker} data-status={status} aria-hidden="true" />}
                    {status === "all" ? allLabel[locale] : label[status]}
                    <span className="refresh-filter-count">{counts[status]}</span>
                  </button>
                </li>
              ))}
            </ul>
          </fieldset>
        </div>
      )}

      <p className={styles.resultCount} role="status">
        {counts[statusFilter] === 0 && statusFilter !== "all"
          ? noMatches[locale]
          : `${resultCountLabel[locale]}: ${counts[statusFilter]}`}
      </p>
      <div className={styles.regions}>
        {visibleRoutes.map(({ subject, checkpoints, finished }) => {
          const open = selection === subject.value;
          const headingId = `${mapId}-${subject.slug}`;

          return (
            <section key={subject.value} className={styles.region} style={{ "--region": subject.color } as CSSProperties}>
              <h2 className={styles.regionHeading}>
                <button
                  id={headingId}
                  type="button"
                  className={styles.regionButton}
                  aria-expanded={open}
                  aria-controls={`${headingId}-courses`}
                  onClick={({ currentTarget: button }) => {
                    pendingScroll.current = open ? null : { button, top: button.getBoundingClientRect().top };
                    setSelection(open ? null : subject.value);
                  }}
                >
                  <Terrain finished={finished} total={checkpoints.length} subject={subject.slug} />
                  <span className={styles.subjectIcon}><Icon name={subject.slug} size={38} /></span>
                  <span className={styles.subject}>{subject.label}</span>
                  <span className={styles.count}>{finished}/{checkpoints.length}</span>
                  <span className={styles.expand} aria-hidden="true">{open ? "−" : "+"}</span>
                  <span className={`${styles.progress} refresh-map-progress`} aria-hidden="true" style={{ width: `${100 * finished / checkpoints.length}%` }} />
                </button>
              </h2>
              <CourseTrail headingId={headingId} open={open}>
                {() => {
                  const grades = new Map<number | null, typeof checkpoints>();
                  for (const checkpoint of checkpoints) {
                    if (statusFilter !== "all" && checkpoint.status !== statusFilter) continue;
                    const grade = checkpoint.course.grade || null;
                    const group = grades.get(grade);
                    if (group) group.push(checkpoint);
                    else grades.set(grade, [checkpoint]);
                  }
                  return [...grades].sort(([a], [b]) => (a ?? 0) - (b ?? 0)).map(([grade, group]) => (
                    <div key={grade ?? "ungraded"} className={styles.grade}>
                      {grade !== null && <h3 className={styles.gradeLabel}>{gradeLabel(locale, "zakladni", grade)}</h3>}
                      <ul className={styles.checkpoints}>
                        {group.map(({ course, status }) => (
                          <li key={course.id}>
                            <Link href={href(course)} prefetch={false} className={styles.checkpoint} data-status={status}>
                              <span className={styles.marker} data-status={status} aria-hidden="true" />
                              <span className={styles.checkpointInfo}>
                                <strong>{course.title}</strong>
                                <small>
                                  {label[status]}
                                  {status !== "new" && ` · ${fill(t.best, progress[course.id].best)}`}
                                </small>
                              </span>
                              <span className={styles.arrow} aria-hidden="true">→</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ));
                }}
              </CourseTrail>
            </section>
          );
        })}
      </div>
    </div>
  );
}
