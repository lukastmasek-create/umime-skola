"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import type { Locale } from "@/i18n/config";
import type { GameQuestion } from "@/i18n/game";
import { ClassicPractice } from "./ClassicPractice";
import type { ClassicText } from "@/i18n/classic";
import { formatTime } from "@/lib/classic-games";
import { saveBest, readBest, starsFor, type Best } from "@/lib/game-best";
import { prefersReducedMotion } from "@/lib/motion";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { getAvatarModel } from "@/lib/avatars3d";
import { useAccount } from "@/lib/use-account";
import { GameResultStat } from "@/components/arena/GameResultStat";
import { GameStreak } from "@/components/arena/GameLife";
import { emitGameLifecycle } from "@/components/arena/game-life-bus";
import "./classic-arrival.css";

// Která hra, kurz a obtížnost se hraje: FinishCard podle toho ukládá osobní rekord.
export type ClassicSession = {
  game: string;
  locale: Locale;
  pool: GameQuestion[];
  course: string;
  level: number;
  newBestLabel: string;
  bestLabel: string;
  controlsLabel: string;
  controls: string;
  guideHeading: RefObject<HTMLHeadingElement | null>;
};
export const ClassicSessionContext = createContext<ClassicSession | null>(null);

// Classics store base XP as the score. Games without graded answers (e.g.
// Word Search) can have a real record even though they never award stars.
export function classicRecordValue(best: Best | null, xpLabel: string) {
  if (!best) return null;
  if (Number.isInteger(best.stars) && best.stars >= 1 && best.stars <= 3) {
    return <span role="img" aria-label={`${best.stars}/3`}>{"★".repeat(best.stars)}</span>;
  }
  return Number.isFinite(best.score) && best.score > 0 ? `${best.score} ${xpLabel}` : null;
}

export type AnswerResult = { id: string; correct: boolean };
export type ReviewQuestion = { id?: string; prompt: string; options: string[]; correctIndex: number; explanation: string };

// Stopky: běží, dokud je `running`.
export function useTimer(running: boolean) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);
  return { seconds, reset: () => setSeconds(0) };
}

// The game has already stopped its clock and input. Only the presentation
// waits: let the last answer land, then sweep across the board before swapping.
export const CLASSIC_LAST_ANSWER_MS = 650;
const CLASSIC_BOARD_LEAVE_MS = 190;
const CLASSIC_WIPE_LIMIT_MS = 500;
type ClassicFinishPhase = "play" | "feedback" | "leaving" | "results";

function skipWipe() {
  return prefersReducedMotion() || window.matchMedia("(forced-colors: active)").matches || document.hidden;
}

// On a busy device the first painted frame can come well after the timer
// starts. Wait for this board's sheet to cover it, but never stall on lost CSS.
function afterWipeCover(sheet: HTMLElement, show: () => void) {
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const readyAt = performance.now() + CLASSIC_BOARD_LEAVE_MS;
  let timer = window.setTimeout(finish, CLASSIC_WIPE_LIMIT_MS);
  function cleanup() {
    controller.abort();
    window.clearTimeout(timer);
  }
  function finish() {
    cleanup();
    show();
  }
  function covered(event: AnimationEvent) {
    if (event.animationName !== "classic-wipe-cover") return;
    const remaining = readyAt - performance.now();
    if (event.type === "animationcancel" || skipWipe() || remaining <= 0) return finish();
    window.clearTimeout(timer);
    timer = window.setTimeout(finish, remaining);
  }
  sheet.addEventListener("animationend", covered, options);
  sheet.addEventListener("animationcancel", covered, options);
  document.addEventListener("visibilitychange", () => { if (document.hidden) finish(); }, options);
  return cleanup;
}

export function useClassicFinish(complete: boolean, celebrate: boolean): { phase: ClassicFinishPhase; showResults: boolean } {
  const guideHeading = useContext(ClassicSessionContext)?.guideHeading;
  const [step, setStep] = useState<ClassicFinishPhase>("play");
  const phase = !complete ? "play" : step === "play" && celebrate ? "feedback" : step;

  useEffect(() => {
    if (!complete) {
      setStep("play"); // eslint-disable-line react-hooks/set-state-in-effect
      return;
    }
    if (phase === "results") return;
    const leave = () => setStep(skipWipe() ? "results" : "leaving");
    if (phase === "play") {
      leave();
      return;
    }
    if (phase === "feedback") {
      const timer = window.setTimeout(leave, CLASSIC_LAST_ANSWER_MS);
      return () => window.clearTimeout(timer);
    }
    const sheet = guideHeading?.current?.closest(".fs-classic")?.querySelector<HTMLElement>(".classic-wipe-sheet");
    const show = () => setStep("results");
    if (!sheet || skipWipe()) return show();
    return afterWipeCover(sheet, show);
  }, [complete, phase, guideHeading]);
  return { phase, showResults: phase === "results" };
}

// Highlight the opening goal without losing any of the translated rules, including Japanese punctuation.
export function ClassicGoal({ locale, intro }: { locale: Locale; intro: string }) {
  const lead = useMemo(() => {
    if (!Intl.Segmenter) return intro;
    const sentences = new Intl.Segmenter(locale, { granularity: "sentence" }).segment(intro);
    return sentences.containing(0)?.segment ?? intro;
  }, [intro, locale]);
  const rest = intro.slice(lead.length);
  return <><strong>{lead}</strong>{rest && <span className="classic-guide-tail">{rest}</span>}</>;
}

export function ClassicControls({ label, controls }: { label: string; controls: string }) {
  const [open, setOpen] = useState(false);
  const controlsId = useId();
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) panel.current?.scrollIntoView({ block: "nearest" });
  }, [open]);
  return (
    <>
      <button type="button" className="classic-guide-toggle" aria-expanded={open} aria-controls={controlsId} onClick={() => setOpen(!open)}>
        {label}
      </button>
      <div id={controlsId} ref={panel} className="classic-guide-controls" hidden={!open}>
        {controls}
      </div>
    </>
  );
}

function focusGuide(node: HTMLHeadingElement | null) {
  if (!node) return;
  node.focus({ preventScroll: true });
  // On narrow screens bring the board into view after the player scrolled down to Start / Replay.
  node.scrollIntoView({ block: window.matchMedia("(max-width: 639px)").matches ? "start" : "nearest" });
}

function ClassicGuideHeader({ title, intro, session }: { title: string; intro: string; session: ClassicSession }) {
  const goalId = useId();
  const { guideHeading: heading, locale, controlsLabel, controls } = session;
  useEffect(() => {
    // Don't displace a game's own input focus.
    if (document.activeElement === document.body) focusGuide(heading.current);
  }, [heading]);

  return (
    <header className="game-instructions classic-guide-live">
      <h1 ref={heading} tabIndex={-1} aria-describedby={goalId}>{title}</h1>
      <p id={goalId}><ClassicGoal locale={locale} intro={intro} /></p>
      <ClassicControls label={controlsLabel} controls={controls} />
    </header>
  );
}

export function GameFrame({
  title,
  intro,
  backHref,
  backLabel,
  stats,
  finishPhase,
  children,
}: {
  title: string;
  intro: string;
  backHref: string;
  backLabel: string;
  stats?: { label: string; value: string; streak?: number }[];
  finishPhase?: ClassicFinishPhase;
  children: ReactNode;
}) {
  const session = useContext(ClassicSessionContext);
  const wipe = useRef<HTMLSpanElement>(null);
  const wipeTop = useRef(0);
  // Reveal only if a sweep covered the board. Retire the marker once
  // the sheet has passed so changing motion settings won't replay it.
  useLayoutEffect(() => {
    const layer = wipe.current;
    if (!layer) return;
    if (finishPhase === "leaving") {
      layer.style.removeProperty("--wipe-y");
      layer.dataset.drawn = "";
      wipeTop.current = layer.getBoundingClientRect().top;
      return;
    }
    if (finishPhase !== "results" || skipWipe() || !layer.hasAttribute("data-drawn")) {
      delete layer.dataset.drawn;
      return;
    }
    // Let the local record finish its synchronous layout update: it can
    // change the fullscreen scroll limit after focus, but before paint.
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled || wipe.current !== layer || !layer.isConnected || !layer.hasAttribute("data-drawn")) return;
      const dy = wipeTop.current - layer.getBoundingClientRect().top;
      if (dy) layer.style.setProperty("--wipe-y", `${dy / (layer.currentCSSZoom || 1)}px`);
    });
    // A suppressed animation emits no end event. Retire the marker even
    // then, so restoring styles cannot replay the wipe over the scorecard.
    const retire = () => { delete layer.dataset.drawn; };
    const expiry = window.setTimeout(retire, CLASSIC_WIPE_LIMIT_MS);
    const clear = (event: AnimationEvent) => {
      if (event.animationName !== "classic-wipe-reveal") return;
      window.clearTimeout(expiry);
      retire();
    };
    layer.addEventListener("animationend", clear);
    layer.addEventListener("animationcancel", clear);
    return () => {
      cancelled = true;
      window.clearTimeout(expiry);
      layer.removeEventListener("animationend", clear);
      layer.removeEventListener("animationcancel", clear);
    };
  }, [finishPhase]);
  return (
    <div
      className="fs-classic flex flex-col gap-3"
      data-finish-phase={finishPhase}
      style={session && finishPhase ? { "--classic-leave": `${CLASSIC_BOARD_LEAVE_MS}ms` } as CSSProperties : undefined}
    >
      {session ? (
        <ClassicGuideHeader title={title} intro={intro} session={session} />
      ) : (
        <header className="game-instructions flex flex-wrap items-center gap-x-4 gap-y-1">
          <Link href={backHref} className="text-sm font-medium text-[var(--faint)] hover:text-[var(--foreground)]">
            {backLabel}
          </Link>
          <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
            {title}
          </h1>
          <p className="min-w-0 flex-[1_1_20rem] text-sm text-[var(--muted)]">{intro}</p>
        </header>
      )}
      {stats && (
        <div className={session ? "classic-guide-stats" : "flex flex-wrap gap-2"}>
          {stats.map((s) => {
            if (session && s.streak !== undefined) {
              return <GameStreak key={s.label} locale={session.locale} label={s.label} count={s.streak} value={s.value} />;
            }
            const value = /^\d+:\d\d$/.test(s.value)
              ? <span className="tabular-nums">{s.value}</span>
              : <span key={s.value} className="glife-stat tabular-nums">{s.value}</span>;
            return session ? (
              <span key={s.label} className="classic-guide-stat">
                <span>{s.label}</span> <strong>{value}</strong>
              </span>
            ) : (
              <span key={s.label} className="pill bg-[var(--surface-muted)] px-3 py-1.5 text-sm font-semibold">
                {s.label}: {value}
              </span>
            );
          })}
          {session && !stats.some((s) => s.streak !== undefined) && <GameStreak locale={session.locale} />}
        </div>
      )}
      {children}
      {session && finishPhase && (
        <span className="classic-wipe" aria-hidden="true" ref={wipe}>
          <span className="classic-wipe-sheet" />
        </span>
      )}
    </div>
  );
}

// Konec hry: vyzvedne XP za aktivitu a zapíše chybné otázky do opakování (hostům se nic neuloží).
export function FinishCard({
  t,
  xp,
  seconds,
  stats,
  results,
  questions,
  onAgain,
  backHref,
  outcome,
  highlight,
  children,
}: {
  t: ClassicText;
  xp: number;
  seconds: number;
  stats: { label: string; value: string }[];
  results: AnswerResult[];
  questions?: ReviewQuestion[];
  onAgain: () => void;
  backHref: string;
  // Výsledek hry, když ho hra zná (prohra, výhra); jinak se odhadne z úspěšnosti odpovědí.
  outcome?: "won" | "lost";
  // Visual only: some games know when a board was completed, but have no win/loss outcome.
  highlight?: boolean;
  children?: ReactNode;
}) {
  const [gained, setGained] = useState(0);
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    emitGameLifecycle(outcome === "lost" ? "incorrect" : "complete");
    if (xp > 0) {
      fetch("/api/xp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "game", amount: xp }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.gained > 0) setGained(data.gained);
        })
        .catch(() => {});
    }
    if (results.length > 0) {
      fetch("/api/opakovani", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ results }),
      }).catch(() => {});
    }
  }, [xp, results]);

  const [account] = useAccount();
  const [copied, setCopied] = useState(false);
  const hadMistakes = results.some((r) => !r.correct);
  const total = results.length;
  const right = results.filter((r) => r.correct).length;
  const pct = total ? Math.round((right / total) * 100) : 0;
  const session = useContext(ClassicSessionContext);
  const classicResult = session !== null;
  const stampStars = classicResult && (outcome === "won" || (!outcome && highlight));
  const resultHeading = useRef<HTMLHeadingElement>(null);
  // Finish any focus scroll while the sheet still covers the old board.
  useLayoutEffect(() => {
    if (!classicResult) return;
    const heading = resultHeading.current;
    const active = document.activeElement;
    if (!heading || (active !== document.body && !heading.closest(".classic-guide-stage")?.contains(active))) return;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [classicResult]);
  const [record, setRecord] = useState<{ best: Best | null; isNew: boolean }>({ best: null, isNew: false });
  const recordValue = classicRecordValue(record.best, t.xpLabel);
  const savedRef = useRef(false);
  // Lay out the local record before the first result paint so a new row
  // cannot push Replay out from under the pointer on narrow screens.
  useLayoutEffect(() => {
    if (!session || savedRef.current) return;
    savedRef.current = true;
    const result = { stars: starsFor(right, total), score: xp };
    const isNew = saveBest(session.game, session.course, session.level, result);
    setRecord({ best: isNew ? result : readBest(session.game, session.course, session.level), isNew });
  }, [session, right, total, xp]);
  let streak = 0;
  let run = 0;
  for (const r of results) {
    run = r.correct ? run + 1 : 0;
    streak = Math.max(streak, run);
  }
  const level: 0 | 1 | 2 | 3 = pct === 100 ? 3 : pct >= 75 ? 2 : pct >= 40 ? 1 : 0;
  // Nálada avatara hráče: prohra = smutek, výhra (nebo všechno správně) = radost; remíza a průměr bez reakce.
  const mood: "sad" | "happy" | undefined = outcome ? (outcome === "lost" ? "sad" : "happy") : total > 0 ? (level === 0 ? "sad" : level === 3 ? "happy" : undefined) : undefined;
  // The account summary may arrive after the scorecard. Never insert a new
  // row above focused controls while the player is choosing their next step.
  const equippedAvatar = account?.loggedIn ? account.avatar : null;
  const [entryAvatar] = useState(equippedAvatar);
  const myAvatar = classicResult ? entryAvatar : equippedAvatar;
  const portrait = myAvatar && getAvatarModel(myAvatar) && mood ? (
    <ProfileAvatar id={myAvatar} label={t.doneTitle} mood={mood} className={classicResult ? "h-full w-full" : "h-[170px] w-[130px]"} svgSize={classicResult ? 112 : 72} />
  ) : null;
  const byId = new Map((questions ?? []).filter((q) => q.id).map((q) => [q.id as string, q]));
  const misses: { q: ReviewQuestion; yours?: string }[] = [];
  const seen = new Set<string>();
  for (const r of results) {
    const q = byId.get(r.id);
    if (r.correct || !q || seen.has(r.id)) continue;
    seen.add(r.id);
    misses.push({ q });
  }

  async function share() {
    const score = total ? `${right}/${total}` : String(xp) + " " + t.xpLabel;
    const text = t.end.shareText.replace("{score}", score);
    try {
      if (navigator.share) await navigator.share({ text, url: window.location.href });
      else {
        await navigator.clipboard.writeText(`${text} ${window.location.href}`);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      /* sdílení zrušeno */
    }
  }
  return (
    <div className="game-result">
      <header className={`game-result-hero flex flex-wrap items-center justify-between gap-4${classicResult && portrait ? " classic-result-podium" : ""}`}>
        {classicResult && <span aria-hidden className="classic-result-accent" />}
        <div className="classic-result-copy min-w-0">
          <h2 ref={resultHeading} tabIndex={classicResult ? -1 : undefined} className="font-bold" style={{ fontFamily: "var(--font-heading)" }}>{t.doneTitle}</h2>
          {total > 0 && (
            <div className="classic-result-rating mt-3 flex flex-wrap items-center gap-3">
              <div className="flex gap-1 text-3xl leading-none" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="finish-star"
                    data-earned={stampStars && i < level ? true : undefined}
                    style={{ animationDelay: `${classicResult ? 140 + i * 40 : i * 180}ms`, opacity: i < level ? 1 : 0.2, filter: i < level ? undefined : "grayscale(1)" }}
                  >
                    ⭐
                  </span>
                ))}
              </div>
              <span className="font-bold text-[var(--game-gold)]">{t.end.stars[level]}</span>
            </div>
          )}
        </div>
        {classicResult && portrait ? <div className="classic-result-avatar">{portrait}</div> : portrait}
      </header>
      <dl className="game-result-stats">
        <GameResultStat label={t.time}>{formatTime(seconds)}</GameResultStat>
        {stats.map((s) => (
          <GameResultStat key={s.label} label={s.label}>{s.value}</GameResultStat>
        ))}
        {total > 0 && <GameResultStat label={t.end.accuracy}>{pct} %</GameResultStat>}
        {streak > 1 && <GameResultStat label={t.end.streak}>🔥 {streak}</GameResultStat>}
        {session && recordValue && (
          <GameResultStat label={record.isNew ? session.newBestLabel : session.bestLabel}>
            {recordValue}
          </GameResultStat>
        )}
        {!classicResult && gained > 0 && <GameResultStat label={t.xpLabel}>+{gained}</GameResultStat>}
      </dl>
      <div className="game-result-actions">
        <button
          type="button"
          className="btn-bouncy game-result-primary font-bold"
          onClick={() => {
            if (session) {
              emitGameLifecycle("start");
              focusGuide(session.guideHeading.current);
            }
            onAgain();
          }}
        >
          {t.again}
        </button>
        <Link href={backHref} className="btn-bouncy font-semibold">
          {t.back}
        </Link>
        <button type="button" onClick={share} className="btn-bouncy font-semibold">
          {copied ? t.end.copied : t.end.share}
        </button>
      </div>
      {/* Confirmed XP fits the separator without shifting Replay, Practice or reviews. */}
      {classicResult && (
        <div className="classic-result-divider">
          {gained > 0 && (
            <dl className="classic-result-reward">
              <GameResultStat label={t.xpLabel}>+{gained}</GameResultStat>
            </dl>
          )}
        </div>
      )}
      {session && (
        <ClassicPractice
          game={session.game}
          locale={session.locale}
          questions={session.pool}
          results={results}
          t={t}
        />
      )}
      {hadMistakes && misses.length === 0 && <p className="text-sm text-[var(--muted)]">{t.reviewHint}</p>}
      {misses.length > 0 && (
        <details className="game-result-review">
          <summary>{t.end.mistakesTitle}</summary>
          <p className="mt-3 text-sm text-[var(--muted)]">{t.reviewHint}</p>
          <ul className="mt-3 flex flex-col gap-2">
            {misses.slice(0, 6).map(({ q }) => (
              <li key={q.id} className="game-result-review-entry">
                <p className="font-bold">{q.prompt}</p>
                <p className="mt-1">
                  <span className="font-semibold text-[var(--muted)]">{t.end.correct}:</span> <span className="font-bold">{q.options[q.correctIndex]}</span>
                </p>
                {q.explanation && (
                  <p className="mt-1 text-[var(--muted)]">
                    <span className="font-semibold">{t.end.why}:</span> {q.explanation}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}
      {children}
    </div>
  );
}

// Odměna za hru: základ + bonus za rychlost a čistotu, strop určuje server.
export function xpFor(base: number, mistakes: number, items: number): number {
  const accuracy = Math.max(0.3, 1 - mistakes / Math.max(1, items * 2));
  return Math.max(5, Math.round(base * accuracy));
}
