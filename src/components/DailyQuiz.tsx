"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import {CourseCompanion,useCompanionController} from "@/components/CourseCompanion";
import {CompanionLoading} from "@/components/CompanionMoments";
import { dailyQuizNewDayLabel, dailyQuizRetryLabel, getDailyQuizText } from "@/i18n/daily-quiz";
import { getSubjectText } from "@/i18n/subjects";
import { SUBJECTS } from "@/lib/taxonomy";
import { notifyAccountChanged } from "@/lib/account-events";
import { authEntryHref } from "@/lib/auth-next";
import { AnswerFeedback } from "@/components/arena/AnswerFeedback";
import { QuestionCard } from "@/components/classic/QuestionCard";
import { formatTime } from "@/lib/classic-games";
import { DAY_MS } from "@/lib/gamify";
import type { Locale } from "@/i18n/config";

type Q = { id: string; prompt: string; options: string[] };
type Row = { name: string; score: number; points: number; difficulty: number; seconds: number; you: boolean };
type Config = { subject: string | null; difficulty: number; timed: boolean };
type Load = {
  loggedIn: boolean;
  date?: string;
  started: boolean;
  questions: Q[];
  answers: { id: string; choice: number; correct: boolean }[];
  finished: boolean;
  score: number;
  points: number;
  streak: number;
  bestStreak: number;
  xp: number;
  config: Config | null;
  timedSeconds: number;
  msLeft: number | null;
  seconds: number;
  msToNext: number;
  top: Row[];
  rank: number | null;
};
type LoadedQuiz = Load & { resetAt: number };
type Feedback = { choice: number; correct: boolean; timedOut: boolean; correctIndex: number; explanation: string; gainedXp: number; gainedPoints: number };
type Result = { score: number; points: number; xp: number; bestStreak: number; flawless: boolean; seconds: number; top: Row[]; rank: number | null };
type Local = { date: string; score: number; difficulty: number; subject: string | null; points: number };

const LOCAL_KEY = "dailyquiz-local";

function readLocal(): Local[] {
  try {
    const raw = JSON.parse(window.localStorage.getItem(LOCAL_KEY) ?? "[]");
    return Array.isArray(raw) ? (raw as Local[]).filter((e) => typeof e?.score === "number").slice(0, 14) : [];
  } catch {
    return [];
  }
}

function writeLocal(entry: Local) {
  try {
    const list = [entry, ...readLocal().filter((e) => e.date !== entry.date)].slice(0, 14);
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(list));
  } catch {
    // úložiště nemusí být dostupné
  }
}

function QuizReset({ locale, resetAt }: { locale: Locale; resetAt: number }) {
  const t = getDailyQuizText(locale);
  const [minutesLeft, setMinutesLeft] = useState(() => Math.max(0, Math.ceil((resetAt - Date.now()) / 60_000)));

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function sync() {
      clearTimeout(timer);
      const left = Math.max(0, resetAt - Date.now());
      const minutes = Math.ceil(left / 60_000);
      setMinutesLeft(minutes);
      if (minutes > 0) timer = setTimeout(sync, left - (minutes - 1) * 60_000);
    }

    sync();
    window.addEventListener("pageshow", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pageshow", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [resetAt]);

  if (minutesLeft === 0) {
    // Keep the previous result visible until the learner chooses to load the new day.
    return (
      <a href={`/${locale}/denni-kviz`} className="btn-secondary inline-flex min-h-11 max-w-full items-center px-5 py-2 text-sm font-bold">
        {dailyQuizNewDayLabel[locale]}
      </a>
    );
  }

  const left = `${Math.floor(minutesLeft / 60)} h ${minutesLeft % 60} min`;
  return <p className="text-sm tabular-nums text-[var(--muted)]">{t.tomorrow.replace("{t}", left)}</p>;
}

// Denní kvíz: výběr tématu a obtížnosti (1–5), deset otázek, volitelně na čas. Odpovědi ověřuje server (api/denni-kviz),
// za správné jsou XP a body, série bezchybných odpovědí dává bonus, na konci žebříček dne.
export function DailyQuiz({ locale }: { locale: Locale }) {
  const t = getDailyQuizText(locale);
  const {cue,emit}=useCompanionController();
  const labels = getSubjectText(locale).labels;
  const [data, setData] = useState<LoadedQuiz | "loading" | "error">("loading");
  const [index, setIndex] = useState(0);
  const [fb, setFb] = useState<Feedback | null>(null);
  const [busy, setBusy] = useState(false);
  const [starting, setStarting] = useState(false);
  const [setupError, setSetupError] = useState("");
  const [subject, setSubject] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState(3);
  const [timed, setTimed] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [points, setPoints] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [pending, setPending] = useState<Result | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [msLeft, setMsLeft] = useState<number | null>(null);
  const [local, setLocal] = useState<Local[]>([]);
  const t0 = useRef(0);
  const deadline = useRef(0);
  const timeoutFired = useRef(false);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const focusNextStep = useRef(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/denni-kviz")
      .then((r) => r.json())
      .then((d: Load & { error?: string }) => {
        if (cancelled) return;
        if (d.error) return setData("error");
        const dayStart = d.date ? Date.parse(`${d.date}T00:00:00Z`) : NaN;
        const resetAt = Number.isFinite(dayStart) ? dayStart + DAY_MS : Date.now() + d.msToNext;
        setData({ ...d, resetAt });
        setLocal(readLocal());
        if (d.started && !d.finished) {
          setIndex(Math.min(d.answers.length, d.questions.length - 1));
          setScore(d.score);
          setStreak(d.streak);
          setPoints(d.points);
          t0.current = performance.now() - d.seconds * 1000;
          if (d.msLeft !== null) deadline.current = performance.now() + d.msLeft;
        }
      })
      .catch(() => !cancelled && setData("error"));
    return () => {
      cancelled = true;
    };
  }, []);

  const playing = typeof data === "object" && data.loggedIn && data.started && !data.finished && !result;
  const timedRun = typeof data === "object" && !!data.config?.timed;
  const quizDate=typeof data==="object"?data.date??"today":null;
  useEffect(()=>{if(playing&&quizDate)emit("start","daily-start:"+quizDate);},[playing,quizDate,emit]);

  useEffect(() => {
    if (!focusNextStep.current || !stepHeading.current) return;
    focusNextStep.current = false;
    stepHeading.current.focus();
  }, [playing, index, result]);

  useEffect(() => {
    if (!playing || pending) return;
    const id = window.setInterval(() => {
      setElapsed(Math.round((performance.now() - t0.current) / 1000));
      if (timedRun && !fb) setMsLeft(Math.max(0, deadline.current - performance.now()));
    }, 200);
    return () => window.clearInterval(id);
  }, [playing, pending, timedRun, fb]);

  const answer = useCallback(
    async (choice: number) => {
      if (typeof data !== "object") return;
      const q = data.questions[index];
      if (busy || fb || !q) return;
      setBusy(true);
      try {
        const res = await fetch("/api/denni-kviz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: q.id, choice }) });
        const d = await res.json();
        if (!res.ok) return setData("error");
        if(typeof d.correct==="boolean")emit(d.correct?"correct":"incorrect",`daily:${data.date??"today"}:${q.id}`);
        setFb({ choice, correct: d.correct, timedOut: d.timedOut, correctIndex: d.correctIndex, explanation: d.explanation, gainedXp: d.gainedXp, gainedPoints: d.gainedPoints });
        setScore(d.score);
        setStreak(d.streak);
        setPoints(d.totalPoints);
        if (d.finished) {
          setPending({ score: d.score, points: d.totalPoints, xp: d.totalXp, bestStreak: d.bestStreak, flawless: d.flawless, seconds: d.seconds, top: d.top, rank: d.rank });
          writeLocal({ date: new Date().toISOString().slice(0, 10), score: d.score, difficulty: data.config?.difficulty ?? 3, subject: data.config?.subject ?? null, points: d.totalPoints });
          setLocal(readLocal());
        }
        if (d.gainedXp > 0 || d.gainedPoints > 0) notifyAccountChanged();
      } catch {
        setData("error");
      } finally {
        setBusy(false);
      }
    },
    [data, index, busy, fb,emit],
  );

  // Časový režim: po vypršení limitu se odešle prázdná odpověď.
  useEffect(() => {
    if (!playing || !timedRun || fb || busy || pending || msLeft === null) return;
    if (msLeft <= 0 && !timeoutFired.current) {
      timeoutFired.current = true;
      void answer(-1);
    }
  }, [msLeft, playing, timedRun, fb, busy, pending, answer]);

  function loadError() {
    return (
      <div className="card flex flex-col items-start gap-3 p-6">
        <p role="alert" className="text-[var(--muted)]">{t.error}</p>
        {/* Reload the saved quiz state instead of repeating an answer submission. */}
        <a
          href={`/${locale}/denni-kviz`}
          className="btn-primary inline-flex min-h-11 max-w-full items-center px-5 py-2 text-sm font-bold"
        >
          {dailyQuizRetryLabel[locale]}
        </a>
      </div>
    );
  }

  if (data === "loading") return <div className="card h-48 grid place-items-center"><CompanionLoading locale={locale}/></div>;
  if (data === "error") return loadError();

  const heading = { fontFamily: "var(--font-heading)" } as const;
  const subjectName = (value: string | null) => (value ? labels[value as keyof typeof labels] : t.allTopics);

  async function start() {
    if (starting) return;
    setStarting(true);
    setSetupError("");
    try {
      const res = await fetch("/api/denni-kviz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "start", subject, difficulty, timed }) });
      const d = await res.json();
      if (!res.ok) {
        setSetupError(d.error === "not-enough" ? t.notEnough : t.error);
        return;
      }
      t0.current = performance.now();
      deadline.current = performance.now() + (d.msLeft ?? 0);
      timeoutFired.current = false;
      setMsLeft(d.msLeft);
      setIndex(0);
      setScore(0);
      setStreak(0);
      setPoints(0);
      focusNextStep.current = true;
      setData((cur) => (typeof cur === "object" ? { ...cur, started: true, questions: d.questions, config: d.config, timedSeconds: d.timedSeconds, answers: [] } : cur));
    } catch {
      setSetupError(t.error);
    } finally {
      setStarting(false);
    }
  }

  const stars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);

  const board = (rows: Row[], rank: number | null) => (
    <div className="card p-5">
      <h2 className="mb-3 text-lg font-bold" style={heading}>
        🏆 {t.top}
      </h2>
      {rows.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">{t.empty}</p>
      ) : (
        <ol className="flex flex-col gap-1.5">
          {rows.map((r, i) => (
            <li key={`${r.name}-${i}`} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold ${r.you ? "accent-fill" : "bg-[var(--surface-muted)]"}`}>
              <span className="w-6 text-center font-extrabold">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate">
                {r.name}
                {r.you ? ` (${t.you})` : ""}
              </span>
              <span className="hidden text-xs tracking-tighter opacity-70 sm:inline" title={t.difficulty}>
                {stars(r.difficulty)}
              </span>
              <span className="tabular-nums">{r.score}/10</span>
              <span className="w-16 text-right font-extrabold tabular-nums">
                {r.points} <span className="text-xs font-semibold opacity-70">{t.pointsShort}</span>
              </span>
              <span className="w-14 text-right tabular-nums text-xs opacity-70">{formatTime(r.seconds)}</span>
            </li>
          ))}
        </ol>
      )}
      {rank && <p className="mt-3 text-sm font-bold">{t.rank.replace("{n}", String(rank))}</p>}
    </div>
  );

  const localPanel = (
    <div className="card p-5">
      <h2 className="mb-3 text-lg font-bold" style={heading}>
        📊 {t.localTitle}
      </h2>
      {local.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">{t.localEmpty}</p>
      ) : (
        <>
          <p className="mb-2 text-sm font-bold">{t.localBest.replace("{n}", String(Math.max(...local.map((e) => e.score))))}</p>
          <ul className="flex flex-wrap gap-2">
            {local.slice(0, 7).map((e) => (
              <li key={e.date} className="pill bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-semibold" title={`${subjectName(e.subject)} · ${stars(e.difficulty)}`}>
                {e.date.slice(5).replace("-", ". ")}. · <span className="font-extrabold tabular-nums">{e.score}/10</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );

  const finishedView = (r: Result, showGain: boolean) => (
    <div className="game-result">
      <header className="game-result-hero flex flex-col items-start gap-3">
        <h2 ref={stepHeading} tabIndex={-1} className="scroll-mt-24 rounded-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring,var(--brand-500))]" style={heading}>
          {t.score.replace("{n}", String(r.score))}
        </h2>
        {r.flawless && <p className="text-sm font-bold text-[var(--game-gold)]">🌟 {t.flawless}</p>}
        <QuizReset locale={locale} resetAt={data.resetAt} />
      </header>
      <ul className="game-result-stats">
        <li>{t.time} <strong className="text-xl tabular-nums text-[var(--foreground)]">{formatTime(r.seconds)}</strong></li>
        <li>{t.bestStreak.replace("{n}", String(r.bestStreak))}</li>
        <li>{t.points.replace("{n}", String(r.points))}</li>
        {showGain && r.xp > 0 && <li>{t.gained.replace("{n}", String(r.xp))}</li>}
      </ul>
      <div className="companion-inline-slot"><CourseCompanion cue={cue} locale={locale}/></div>
      {board(r.top, r.rank)}
      {localPanel}
    </div>
  );

  if (result) return finishedView(result, true);
  if (data.finished) {
    return finishedView({ score: data.score, points: data.points, xp: data.xp, bestStreak: data.bestStreak, flawless: data.score === 10, seconds: data.seconds, top: data.top, rank: data.rank }, true);
  }

  if (!data.loggedIn) {
    return (
      <div className="flex flex-col gap-4">
        <div className="card flex flex-col items-start gap-3 p-6">
          <p className="login-prompt-text">{t.guest}</p>
          <Link href={authEntryHref(locale, "prihlaseni", { next: `/${locale}/denni-kviz` })} className="login-prompt-action">
            {t.login}
          </Link>
        </div>
        {board(data.top, null)}
      </div>
    );
  }

  if (!data.started) {
    return (
      <div className="flex flex-col gap-4">
        <div className="card flex flex-col gap-5 p-6">
          <h2 className="text-xl font-bold" style={heading}>
            {t.setupTitle}
          </h2>

          <fieldset>
            <legend className="mb-2 text-sm font-bold">{t.topic}</legend>
            <div className="flex flex-wrap gap-2">
              {[{ value: null as string | null, slug: "daily" }, ...SUBJECTS].map((s) => {
                const active = subject === s.value;
                return (
                  <button
                    key={s.value ?? "all"}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSubject(s.value)}
                    className={`pill px-3 py-1.5 text-sm font-semibold transition ${active ? "bg-[var(--brand-fill)] text-white" : "bg-[var(--surface-muted)] hover:-translate-y-0.5"}`}
                  >
                    <Icon name={s.slug} size={22} className="mr-1.5 align-middle" />{subjectName(s.value)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-sm font-bold">{t.difficulty}: {t.levels[difficulty - 1]}</legend>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <label
                  key={n}
                  className={`pill flex min-h-11 cursor-pointer items-center gap-2 px-3 py-1.5 text-sm font-bold ${difficulty === n ? "accent-fill" : "bg-[var(--surface-muted)]"}`}
                >
                  <input
                    type="radio"
                    name="daily-quiz-difficulty"
                    checked={difficulty === n}
                    onChange={() => setDifficulty(n)}
                    aria-label={`${n} – ${t.levels[n - 1]}`}
                    className="h-4 w-4 shrink-0"
                    style={{ accentColor: "var(--foreground)" }}
                  />
                  <span aria-hidden="true">{n} ★</span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="game-instructions flex cursor-pointer items-center gap-3 text-sm font-semibold">
            <input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} className="h-5 w-5 shrink-0" />
            <span>
              ⏱ {t.timedLabel} <span className="font-normal text-[var(--muted)]">({t.timedHint.replace("{s}", String(data.timedSeconds))})</span>
            </span>
          </label>

          <p role="status" className={setupError ? "text-sm font-bold text-[#ff5d73]" : "sr-only"}>{setupError}</p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="btn-bouncy btn-primary btn-lg" onClick={start} aria-disabled={starting}>
              {starting ? t.starting : t.start}
            </button>
            <QuizReset locale={locale} resetAt={data.resetAt} />
          </div>
        </div>
        {board(data.top, data.rank)}
        {localPanel}
      </div>
    );
  }

  const q = data.questions[index];
  if (!q) return loadError();

  function next() {
    focusNextStep.current = true;
    setFb(null);
    setIndex((i) => i + 1);
    timeoutFired.current = false;
    if (timedRun) {
      deadline.current = performance.now() + data.timedSeconds * 1000;
      setMsLeft(data.timedSeconds * 1000);
    }
  }

  function showResult() {
    if (!pending) return;
    focusNextStep.current = true;
    emit("complete","daily-complete:"+(quizDate??"today"));
    setResult(pending);
  }

  const total = data.questions.length;
  const limitMs = data.timedSeconds * 1000;
  const shown = { id: q.id, prompt: q.prompt, options: q.options, correct: fb ? fb.correctIndex : -1, explanation: "" };
  return (
    <div className="flex flex-col gap-4">
      <div className="companion-inline-slot"><CourseCompanion cue={cue} locale={locale}/></div>
      <div className="refresh-game-hud flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
        <span>{t.question.replace("{a}", String(index + 1)).replace("{b}", String(total))}</span>
        <span className="flex flex-wrap items-center gap-2">
          <span className="pill bg-[var(--surface-muted)] px-2.5 py-1 tabular-nums">✅ {t.scoreNow.replace("{n}", String(score))}</span>
          {streak >= 2 && <span className="pill accent-fill px-2.5 py-1">{t.streak.replace("{n}", String(streak))}</span>}
          <span className="pill bg-[var(--surface-muted)] px-2.5 py-1 tabular-nums">
            {points} {t.pointsShort}
          </span>
          <span className="tabular-nums text-[var(--muted)]">⏱ {formatTime(elapsed)}</span>
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-muted)]" aria-hidden>
        <div className="h-full rounded-full bg-[var(--brand-fill)] transition-[width]" style={{ width: `${((index + (fb ? 1 : 0)) / total) * 100}%` }} />
      </div>
      {timedRun && (
        <div className="flex items-center gap-2" aria-label={t.timedLabel}>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--surface-muted)]" aria-hidden>
            <div
              className="h-full rounded-full transition-[width] duration-200"
              style={{ width: `${fb ? 0 : Math.min(100, ((msLeft ?? limitMs) / limitMs) * 100)}%`, background: (msLeft ?? limitMs) < 5000 ? "#ff5d73" : "var(--accent-500)" }}
            />
          </div>
          <span className="w-8 text-right text-sm font-bold tabular-nums">{fb ? "" : Math.ceil((msLeft ?? limitMs) / 1000)}</span>
        </div>
      )}
      <div className="card refresh-game-question p-4">
        <QuestionCard q={shown} picked={fb && fb.choice >= 0 ? fb.choice : fb ? 99 : null} onPick={answer} disabled={busy} promptRef={stepHeading} feedback={false} />
        {fb && (
          <div className="mt-3 flex flex-col gap-2">
            <AnswerFeedback
              kind={fb.correct ? "correct" : fb.timedOut ? "timeUp" : "wrong"}
              answer={q.options[fb.correctIndex]}
              explanation={fb.explanation}
              seed={q.id}
              showWhyOnCorrect
              note={fb.gainedPoints > 0 || fb.gainedXp > 0 ? `${t.points.replace("{n}", String(fb.gainedPoints))} · ${t.gained.replace("{n}", String(fb.gainedXp))}` : undefined}
            />
            <button type="button" onClick={pending ? showResult : next} className="btn-bouncy btn-primary self-start px-5 py-2 text-sm font-bold">
              {pending ? t.finish : t.next}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
