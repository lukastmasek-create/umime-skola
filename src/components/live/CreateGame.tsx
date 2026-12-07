"use client";

import { MODES, isChoice, isSyncMode } from "@/lib/live/logic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { fmt, getLiveText, liveCoursePicker } from "@/i18n/live";
import { getDictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import type { LiveMode, SetItem } from "@/lib/live/types";
import { liveApi, saveHost } from "./api";
import { errorText } from "./LiveRoom";
import { CountGlyph, CourseGlyph, DifficultyGlyph, SearchGlyph, SetGlyph } from "./FormIcons";
import { MODE_ACCENT } from "./shared";

// Barvy karet režimů: stejná paleta jako karty na homepage.

type Course = { slug: string; title: string; category: string; subject: string | null; grade: number | null; questions: number };
type SetRow = { id: string; title: string; questions: SetItem[] };

/** Dlaždice bento mřížky: vstupní animace na obalu, zvednutí a ikona na vnitřní kartě (hero-in by jinak přebil hover). */
function BentoTile({ accent, icon, title, span = "", delay = 0, children }: { accent: string; icon: ReactNode; title: string; span?: string; delay?: number; children: ReactNode }) {
  return (
    <div className={`hero-in ${span}`} style={{ ["--d" as string]: `${delay}s` } as CSSProperties}>
      <div
        className="group flex h-full flex-col gap-3 rounded-[22px] border-2 border-[var(--ink)] p-4 shadow-[7px_9px_0_rgba(8,8,24,0.55)] transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[11px_14px_0_rgba(8,8,24,0.55)] focus-within:-translate-y-1 focus-within:shadow-[11px_14px_0_rgba(8,8,24,0.55)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
        style={{ background: `color-mix(in srgb, ${accent} 15%, #1b1a30)` }}
      >
        <div className="flex items-center gap-3">
          <span
            className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-2 border-[var(--ink)] shadow-[3px_4px_0_rgba(8,8,24,0.5)] transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transition-none"
            style={{ background: `color-mix(in srgb, ${accent} 42%, #1b1a30)` }}
          >
            {icon}
          </span>
          <span className="text-sm font-extrabold uppercase tracking-wider" style={{ color: accent }}>
            {title}
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

export function CreateGame({ locale, initialMode = "QUIZ" }: { locale: Locale; initialMode?: LiveMode }) {
  const t = getLiveText(locale);
  const router = useRouter();
  const [source, setSource] = useState<"course" | "set">("course");
  const sourceId = useId();
  const [courseResult, setCourseResult] = useState<Course[] | null | "error">(null);
  const [courseAttempt, setCourseAttempt] = useState(0);
  const courseSearch = useRef<HTMLInputElement>(null);
  const [sets, setSets] = useState<SetRow[] | null | "login">(null);
  const [query, setQuery] = useState("");
  const [slug, setSlug] = useState("");
  const [focusedCourse, setFocusedCourse] = useState<string | null>(null);
  const [setId, setSetId] = useState("");
  const [difficulty, setDifficulty] = useState(0);
  const [count, setCount] = useState(10);
  const [mode, setMode] = useState<LiveMode>(initialMode);
  const pendingModeFocus = useRef<HTMLButtonElement>(null);
  const [seconds, setSeconds] = useState(20);
  const [raceTarget, setRaceTarget] = useState(10);
  const [durationMin, setDurationMin] = useState(5);
  const [lives, setLives] = useState(3);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      try {
        const response = await fetch("/api/live/courses", { signal: controller.signal });
        if (!response.ok) throw new Error("Course list unavailable");
        const rows: unknown = await response.json();
        if (!Array.isArray(rows)) throw new Error("Unexpected course list");
        if (!controller.signal.aborted) setCourseResult(rows as Course[]);
      } catch {
        if (!controller.signal.aborted) setCourseResult("error");
      }
    })();
    return () => controller.abort();
  }, [courseAttempt]);

  useEffect(() => {
    let alive = true;
    void liveApi<{ sets: SetRow[] }>("/sets").then(s => {
      if (!alive) return;
      if (s.ok) setSets(s.sets);
      else setSets(s.status === 401 ? "login" : []);
    });
    return () => { alive = false; };
  }, []);

  const courses = Array.isArray(courseResult) ? courseResult : null;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (courses ?? []).filter((c) => !q || c.title.toLowerCase().includes(q)).slice(0, 200);
  }, [courses, query]);

  const courseTabStop = filtered.find(c => c.slug === (focusedCourse ?? slug))?.slug ?? filtered[0]?.slug;

  function moveCourse(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const last = filtered.length - 1;
    const next = e.key === "ArrowDown" ? Math.min(last, index + 1)
      : e.key === "ArrowUp" ? Math.max(0, index - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : null;
    if (next === null) return;
    e.preventDefault();
    e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('button[role="option"]')[next]?.focus();
  }

  const courseStatus = courseResult === "error" ? liveCoursePicker.error[locale]
    : courseResult === null ? t.create.loading
    : courseResult.length === 0 ? liveCoursePicker.empty[locale]
    : filtered.length === 0 ? liveCoursePicker.noMatches[locale]
    : "";

  function retryCourses() {
    courseSearch.current?.focus();
    setCourseResult(null);
    setCourseAttempt(attempt => attempt + 1);
  }

  const chosenCourse = courses?.find((c) => c.slug === slug);
  const chosenSet = Array.isArray(sets) ? sets.find((s) => s.id === setId) : undefined;
  const available = source === "course" ? chosenCourse?.questions : chosenSet?.questions.filter(isChoice).length;
  const ready = source === "course" ? !!slug : !!setId;

  useLayoutEffect(() => {
    pendingModeFocus.current?.focus();
    pendingModeFocus.current = null;
  }, [mode]);

  function moveMode(e: KeyboardEvent<HTMLButtonElement>, currentMode: LiveMode) {
    const direction = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1
      : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1
      : 0;
    if (!direction || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const group = e.currentTarget.parentElement;
    const index = (MODES.indexOf(currentMode) + direction + MODES.length) % MODES.length;
    const next = group?.querySelectorAll<HTMLButtonElement>('button[role="radio"]')[index];
    if (!next) return;
    e.preventDefault();
    pendingModeFocus.current = next;
    setMode(MODES[index]);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    setError(null);
    const body = {
      mode,
      source: source === "course" ? { type: "course", slug, difficulty: difficulty || undefined, count } : { type: "set", id: setId, count },
      settings: { seconds, raceTarget, durationMin, lives },
    };
    const r = await liveApi<{ pin: string; hostSecret: string }>("/rooms", { body });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    saveHost(r.pin, r.hostSecret);
    router.push(`/${locale}/hrat-spolecne/${r.pin}`);
  }

  // Samotné pole je průhledné: papírovou kartu kolem něj (BentoTile) nese okraj, barvu i stín.
  const fieldInner = "w-full bg-transparent text-base text-[#f4f3ff] outline-none [&_option]:bg-[#1b1a30]";
  const label = "flex flex-col gap-1 text-sm font-semibold";

  return (
    <form onSubmit={submit} className="arena-stage mx-auto flex max-w-4xl flex-col gap-6 p-4 sm:p-8" data-arena={mode.toLowerCase()}>
      <div>
        <h1 className="mb-1 text-3xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
          {t.create.title}
        </h1>
        <p className="game-instructions mt-3">{t.create.subtitle}</p>
      </div>

      <div className="lobby-panel text-[#f4f3ff]" style={{ ["--ink" as string]: "rgba(244,239,227,0.88)" } as CSSProperties}>
        <h2 id={sourceId} className="mb-8 text-center text-3xl font-bold tracking-tight sm:text-4xl" style={{ fontFamily: "var(--font-heading)" }}>
          {t.create.source}
        </h2>

        <div role="radiogroup" aria-labelledby={sourceId} className="mx-auto mb-6 grid max-w-xl grid-cols-2 gap-4">
          {(["course", "set"] as const).map((s, i) => {
            const accent = s === "course" ? "#8fd0ff" : "#c9a8ff";
            const on = source === s;
            const id = `${sourceId}-${s}`;
            return (
              <div key={s} className="hero-in relative min-w-0" style={{ ["--d" as string]: `${i * 0.08}s` } as CSSProperties}>
                <input
                  id={id}
                  type="radio"
                  name={`${sourceId}-source`}
                  value={s}
                  checked={on}
                  onChange={() => setSource(s)}
                  className="peer sr-only"
                />
                <label
                  htmlFor={id}
                  className="group relative flex h-full w-full cursor-pointer flex-col items-center gap-2 rounded-[22px] border-2 border-[var(--ink)] p-3 text-center shadow-[7px_9px_0_rgba(8,8,24,0.55)] transition-[transform,box-shadow,background] duration-300 ease-out wrap-anywhere hover:-translate-y-1 hover:shadow-[11px_14px_0_rgba(8,8,24,0.55)] active:translate-y-0 active:scale-[0.98] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-solid peer-focus-visible:outline-[#ffd86b] motion-reduce:transition-none sm:p-4"
                  style={{
                    background: `color-mix(in srgb, ${accent} ${on ? 40 : 15}%, #1b1a30)`,
                    borderColor: on ? accent : undefined,
                  }}
                >
                  {on && <span aria-hidden="true" className="absolute end-2 top-1 text-sm font-bold" style={{ color: accent }}>✓</span>}
                  <span aria-hidden="true" className="grid h-14 w-14 place-items-center rounded-2xl border-2 border-[var(--ink)] transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transition-none" style={{ background: `color-mix(in srgb, ${accent} 42%, #1b1a30)` }}>
                    {s === "course" ? <CourseGlyph size={38} /> : <SetGlyph size={38} />}
                  </span>
                  <span className="font-extrabold">{s === "course" ? t.create.fromCourse : t.create.fromSet}</span>
                </label>
              </div>
            );
          })}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {source === "course" ? (
            <BentoTile accent="#8fd0ff" icon={<SearchGlyph size={34} />} title={t.create.course} span="sm:col-span-2" delay={0.12}>
              <input
                ref={courseSearch}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.create.search}
                aria-label={t.create.search}
                className={fieldInner}
              />
              <p role="status" className={courseStatus ? "text-sm text-[var(--muted)]" : "sr-only"}>{courseStatus}</p>
              {courseResult === "error" && (
                <button type="button" onClick={retryCourses} className="btn-bouncy min-h-11 self-start bg-[var(--surface)] px-4 py-2 font-semibold text-[var(--foreground)]">
                  {liveCoursePicker.retry[locale]}
                </button>
              )}
              {filtered.length > 0 && (
                <div role="listbox" aria-label={t.create.course} onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setFocusedCourse(null);
                }} className="live-scroll max-h-72 overflow-y-auto rounded-xl bg-[#0b1030]/60 p-1.5" style={{ ["--ac" as string]: "#8fd0ff" } as CSSProperties}>
                  {filtered.map((c, i) => {
                    const on = c.slug === slug;
                    return (
                      <button
                        key={c.slug}
                        type="button"
                        role="option"
                        aria-selected={on}
                        tabIndex={c.slug === courseTabStop ? 0 : -1}
                        onFocus={() => setFocusedCourse(c.slug)}
                        onKeyDown={(e) => moveCourse(e, i)}
                        onClick={() => setSlug(c.slug)}
                        className="live-item flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--ac)_18%,transparent)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-[#ffd86b]"
                        style={{ animationDelay: `${Math.min(i, 14) * 0.03}s`, background: on ? "color-mix(in srgb, var(--ac) 35%, transparent)" : undefined }}
                      >
                        <span className="min-w-0 wrap-anywhere">{c.title}</span>
                        {c.grade ? <span className="shrink-0 text-xs opacity-70">{c.grade}.</span> : null}
                      </button>
                    );
                  })}
                </div>
              )}
            </BentoTile>
          ) : sets === "login" ? (
            <p className="sm:col-span-2 login-prompt-text">
              {t.create.loginForSets}{" "}
              <Link href={`/${locale}/prihlaseni`}>
                {getDictionary(locale).nav.login}
              </Link>
            </p>
          ) : (
            <BentoTile accent="#c9a8ff" icon={<SetGlyph size={34} />} title={t.create.fromSet} span="sm:col-span-2" delay={0.12}>
              {Array.isArray(sets) && sets.length === 0 && <p className="text-[var(--muted)]">{t.create.noSets}</p>}
              {Array.isArray(sets) && sets.length > 0 && (
                <select value={setId} onChange={(e) => setSetId(e.target.value)} size={Math.min(6, sets.length + 1)} aria-label={t.create.fromSet} className={fieldInner}>
                  {sets.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title} ({s.questions.length})
                    </option>
                  ))}
                </select>
              )}
              <Link href={`/${locale}/hrat-spolecne/sady`} className="text-sm font-bold text-[var(--brand-600)] hover:underline">
                {t.create.manageSets} →
              </Link>
            </BentoTile>
          )}

          {source === "course" && (
            <BentoTile accent="#ffc933" icon={<DifficultyGlyph size={34} />} title={t.create.difficulty} delay={0.2}>
              <select value={difficulty} onChange={(e) => setDifficulty(Number(e.target.value))} className={fieldInner}>
                <option value={0}>{t.create.anyDifficulty}</option>
                {[1, 2, 3, 4, 5].map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </BentoTile>
          )}

          <BentoTile accent="#ff8a6b" icon={<CountGlyph size={34} />} title={t.create.count} delay={source === "course" ? 0.28 : 0.2}>
            <input type="number" min={1} max={100} value={count} onChange={(e) => setCount(Math.max(1, Math.min(100, Number(e.target.value) || 1)))} className={fieldInner} />
            {available !== undefined && <span className="text-xs font-normal text-[var(--muted)]">{fmt(t.create.available, { n: available })}</span>}
          </BentoTile>
        </div>
      </div>

      <div className="lobby-panel">
        <h2 className="mb-10 text-center text-3xl font-bold tracking-tight sm:text-4xl" style={{ fontFamily: "var(--font-heading)" }}>
          {t.create.mode}
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3" role="radiogroup" aria-label={t.create.mode}>
          {MODES.map((m) => (
            <button key={m} type="button" role="radio" aria-checked={mode === m} tabIndex={mode === m ? 0 : -1} onKeyDown={(e) => moveMode(e, m)} onClick={() => setMode(m)} className="arena-mode" style={{ ["--mode" as string]: MODE_ACCENT[m] }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/arena/emblem-${m.toLowerCase()}.webp`} alt="" width={88} height={88} decoding="async" />
              <span className="flex items-center justify-between gap-2 font-black">
                {t.create.modes[m].name}
                <span aria-hidden>{mode === m ? "✓" : ""}</span>
              </span>
              <span className="text-xs leading-snug" style={{ color: "#cfc8e4" }}>{t.create.modes[m].description}</span>
            </button>
          ))}
        </div>
      </div>

      <section className="arena-panel flex flex-col gap-4">
        <h3 className="font-bold">{t.create.settings}</h3>
        {isSyncMode(mode) ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>
              {t.create.seconds}: {seconds} s
              <input type="range" min={5} max={60} step={5} value={seconds} onChange={(e) => setSeconds(Number(e.target.value))} />
            </label>
            {mode === "SURVIVAL" && (
              <label className={label}>
                {t.create.lives}: {lives}
                <input type="range" min={1} max={5} value={lives} onChange={(e) => setLives(Number(e.target.value))} />
              </label>
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {mode === "RACE" && (
              <label className={label}>
                {t.create.raceTarget}: {raceTarget}
                <input type="range" min={3} max={30} value={raceTarget} onChange={(e) => setRaceTarget(Number(e.target.value))} />
              </label>
            )}
            <label className={label}>
              {t.create.duration}: {durationMin} {t.create.minutes}
              <input type="range" min={1} max={20} value={durationMin} onChange={(e) => setDurationMin(Number(e.target.value))} />
            </label>
          </div>
        )}
      </section>

      {error && (
        <p role="alert" className="font-semibold text-[var(--danger)]">
          {errorText(t, error)}
        </p>
      )}
      <button type="submit" disabled={busy || !ready} className="arena-btn self-start">
        {busy ? t.create.creating : t.create.submit}
      </button>
    </form>
  );
}
