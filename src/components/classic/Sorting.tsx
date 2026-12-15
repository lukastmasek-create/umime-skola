"use client";

import { AnswerFeedback } from "@/components/arena/AnswerFeedback";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { ClassicText } from "@/i18n/classic";
import { formatTime, toStatements, type Statement } from "@/lib/classic-games";
import { prefersReducedMotion } from "@/lib/motion";
import { useExitMotionEnabled } from "@/lib/use-exit-presence";
import type { GameQuestion } from "@/i18n/game";
import { FinishCard, GameFrame, useClassicFinish, useTimer, xpFor, type AnswerResult } from "./shared";
import "./classic-pairs.css";

const SWIPE = 90;
const SWIPE_EXIT_FALLBACK_MS = 300;
const dragOffset = (offset: number) => Math.max(-220, Math.min(220, offset));

type Verdict = { ok: boolean; item: Statement };
type Departure = { side: -1 | 1; index: number; verdict: Verdict };

export function Sorting({
  t,
  questions,
  difficulty,
  backHref,
}: {
  t: ClassicText;
  questions: GameQuestion[];
  difficulty: number;
  backHref: string;
}) {
  const count = difficulty <= 2 ? 8 : difficulty === 3 ? 10 : 12;
  const [round, setRound] = useState(0);
  const items = useMemo(() => toStatements(questions, count), [questions, count, round]); // eslint-disable-line react-hooks/exhaustive-deps

  const [index, setIndex] = useState(0);
  const [verdicts, setVerdicts] = useState<Verdict[]>([]);
  const [last, setLast] = useState<Verdict | null>(null);
  const [dx, setDx] = useState(0);
  const [leaving, setLeaving] = useState<Departure | null>(null);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; id: number } | null>(null);
  const pending = useRef<Departure | null>(null);
  const committedIndex = useRef(-1);
  const motion = useExitMotionEnabled();

  const finished = items.length > 0 && index >= items.length;
  const finalSwipe = index === items.length - 1 && leaving !== null;
  const { seconds, reset } = useTimer(items.length > 0 && !finished && !finalSwipe);
  const { phase: finishPhase, showResults } = useClassicFinish(finished, last?.ok === true);
  const item = items[index];
  const locked = leaving !== null || finished;
  const mistakes = verdicts.filter((v) => !v.ok);

  const commit = useCallback((departure: Departure) => {
    if (pending.current !== departure) return;
    pending.current = null;
    committedIndex.current = departure.index;
    setVerdicts((v) => [...v, departure.verdict]);
    setLast(departure.verdict);
    setIndex((i) => i + 1);
    setLeaving(null);
    setDx(0);
  }, []);

  const decide = useCallback((says: boolean) => {
    if (!item || pending.current || drag.current || committedIndex.current === index) return;
    const departure: Departure = { side: says ? 1 : -1, index, verdict: { ok: says === item.truth, item } };
    pending.current = departure;
    if (prefersReducedMotion() || document.hidden) commit(departure);
    else setLeaving(departure);
  }, [commit, index, item]);

  useEffect(() => {
    if (!leaving) return;
    // Maintain one score/advance even if the active transition is cancelled.
    if (!motion) {
      commit(leaving);
      return;
    }
    const finish = () => commit(leaving);
    const onVisibility = () => { if (document.hidden) finish(); };
    const timeout = window.setTimeout(finish, SWIPE_EXIT_FALLBACK_MS);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [commit, leaving, motion]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!item || e.defaultPrevented || e.repeat || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target instanceof Element && e.target.closest("a, summary, dialog, [role=dialog], input, select, textarea, [contenteditable], button:not(.cp-sort-choice)")) return;
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      decide(e.key === "ArrowRight");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [decide, item]);

  if (items.length < 4) return <p className="card p-6">{t.noData}</p>;

  function onDown(e: React.PointerEvent) {
    if (!item || pending.current || drag.current || e.button !== 0 || !e.isPrimary) return;
    drag.current = { x: e.clientX - dx, id: e.pointerId };
    setDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function onMove(e: React.PointerEvent) {
    if (drag.current?.id !== e.pointerId) return;
    setDx(dragOffset(e.clientX - drag.current.x));
  }
  function onUp(e: React.PointerEvent) {
    const start = drag.current;
    if (start?.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
    const release = e.type === "pointerup" ? e.clientX - start.x : 0;
    if (Math.abs(release) >= SWIPE) decide(release > 0);
    else setDx(0);
  }

  function restart() {
    setRound((n) => n + 1);
    setIndex(0);
    setVerdicts([]);
    setLast(null);
    setDx(0);
    setLeaving(null);
    setDragging(false);
    drag.current = null;
    pending.current = null;
    committedIndex.current = -1;
    reset();
  }

  const results: AnswerResult[] = verdicts.flatMap((v) => (v.item.id ? [{ id: v.item.id, correct: v.ok }] : []));
  const meta = t.games.trideni;
  const direction = leaving ? (leaving.side > 0 ? "right" : "left")
    : dx >= SWIPE ? "right" : dx <= -SWIPE ? "left" : undefined;
  const swipeStyle = {
    "--cp-swipe-x": `${dx}px`,
    "--cp-swipe-angle": `${dx / 18}deg`,
    "--cp-swipe-side": leaving?.side,
  } as CSSProperties;

  return (
    <GameFrame
      finishPhase={finishPhase}
      title={meta.title}
      intro={meta.intro}
      backHref={backHref}
      backLabel={t.back}
      stats={[
        { label: t.time, value: formatTime(seconds) },
        { label: t.solved, value: `${Math.min(index, items.length)}/${items.length}` },
        { label: t.mistakes, value: String(mistakes.length) },
      ]}
    >
      {showResults ? (
        <FinishCard
          t={t}
          xp={xpFor(25, mistakes.length, items.length)}
          seconds={seconds}
          stats={[{ label: t.mistakes, value: String(mistakes.length) }]}
          results={results}
          questions={questions}
          onAgain={restart}
          backHref={backHref}
        >
          {mistakes.length > 0 && (
            <div className="flex w-full flex-col gap-2 rounded-xl bg-[var(--surface-muted)] p-4 text-sm">
              <p className="font-semibold">{t.sort.review}</p>
              <ul className="flex flex-col gap-2">
                {mistakes.map((m) => (
                  <li key={m.item.question} className="rounded-lg bg-[var(--surface)] p-3">
                    <p className="font-semibold">{m.item.question}</p>
                    <p className="text-[var(--brand-600)]">✓ {m.item.correct}</p>
                    <p className="text-xs text-[var(--muted)]">{m.item.explanation}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </FinishCard>
      ) : (
        <div className="cp-sort" data-direction={direction}>
          {item && (
            <>
              <div
                className="cp-stack"
                role="group"
                aria-live="polite"
                aria-atomic="true"
                aria-label={`${t.sort.card} ${index + 1}/${items.length}`}
              >
                {items[index + 1] && <div className="cp-under" aria-hidden />}
                <div
                  key={index}
                  onPointerDown={onDown}
                  onPointerMove={onMove}
                  onPointerUp={onUp}
                  onPointerCancel={onUp}
                  onLostPointerCapture={onUp}
                  onTransitionEnd={(event) => {
                    if (leaving && event.target === event.currentTarget && event.propertyName === "transform") commit(leaving);
                  }}
                  className="cp-swipe"
                  data-dragging={dragging || undefined}
                  data-leaving={leaving !== null || undefined}
                  data-dealt={index > 0 || undefined}
                  style={swipeStyle}
                >
                  <p><strong>{t.tf.question}</strong>{item.question}</p>
                  <p><strong>{t.tf.claim}</strong>{item.shown}</p>
                </div>
              </div>
              <div className="cp-sort-actions">
                <button type="button" aria-disabled={locked || undefined} onClick={() => decide(false)} aria-keyshortcuts="ArrowLeft" className="cp-tile cp-sort-choice">
                  <kbd aria-hidden>←</kbd> {t.sort.wrong}
                </button>
                <button type="button" aria-disabled={locked || undefined} onClick={() => decide(true)} aria-keyshortcuts="ArrowRight" className="cp-tile cp-sort-choice">
                  {t.sort.right} <kbd aria-hidden>→</kbd>
                </button>
              </div>
            </>
          )}
          {last && (!finished || last.ok) && (
            <div>
              <AnswerFeedback
                key={index}
                kind={last.ok ? "correct" : "wrong"}
                answer={last.item.correct}
                explanation={last.item.explanation}
                seed={last.item.id ?? last.item.correct}
                compact
              />
            </div>
          )}
        </div>
      )}
    </GameFrame>
  );
}
