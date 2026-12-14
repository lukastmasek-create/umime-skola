"use client";

import { AnswerFeedback } from "@/components/arena/AnswerFeedback";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ClassicText } from "@/i18n/classic";
import { formatTime, toStatements, type Statement } from "@/lib/classic-games";
import type { GameQuestion } from "@/i18n/game";
import { FinishCard, GameFrame, useClassicFinish, useTimer, xpFor, type AnswerResult } from "./shared";
import "./classic-pairs.css";

const SWIPE = 90;

type Verdict = { ok: boolean; item: Statement };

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
  const [fly, setFly] = useState<0 | 1 | -1>(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; id: number } | null>(null);
  const busy = useRef(false);

  const finished = items.length > 0 && index >= items.length;
  const finalSwipe = index === items.length - 1 && fly !== 0;
  const { seconds, reset } = useTimer(items.length > 0 && !finished && !finalSwipe);
  const { phase: finishPhase, showResults } = useClassicFinish(finished, last?.ok === true);
  const item = items[index];
  // Keep the last card visible for the handoff, but never feed it back into decide().
  const visibleItem = item ?? last?.item;
  const locked = finalSwipe || finished;
  const mistakes = verdicts.filter((v) => !v.ok);

  const decide = useCallback(
    (says: boolean) => {
      if (!item || busy.current) return;
      busy.current = true;
      drag.current = null;
      setDragging(false);
      setFly(says ? 1 : -1);
      const verdict = { ok: says === item.truth, item };
      window.setTimeout(() => {
        setVerdicts((v) => [...v, verdict]);
        setLast(verdict);
        setIndex((i) => i + 1);
        setFly(0);
        setDx(0);
        busy.current = false;
      }, 220);
    },
    [item],
  );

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
    if (!item || busy.current || drag.current || e.button !== 0 || !e.isPrimary) return;
    drag.current = { x: e.clientX - dx, id: e.pointerId };
    setDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function onMove(e: React.PointerEvent) {
    if (drag.current?.id !== e.pointerId) return;
    setDx(Math.max(-220, Math.min(220, e.clientX - drag.current.x)));
  }
  function onUp(e: React.PointerEvent) {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (e.type === "pointercancel") setDx(0);
    else if (dx > SWIPE) decide(true);
    else if (dx < -SWIPE) decide(false);
    else setDx(0);
  }

  function restart() {
    setRound((n) => n + 1);
    setIndex(0);
    setVerdicts([]);
    setLast(null);
    setDx(0);
    setFly(0);
    busy.current = false;
    reset();
  }

  const results: AnswerResult[] = verdicts.flatMap((v) => (v.item.id ? [{ id: v.item.id, correct: v.ok }] : []));
  const meta = t.games.trideni;
  const offset = fly !== 0 ? fly * 380 : dx;
  const direction = offset > SWIPE ? "right" : offset < -SWIPE ? "left" : undefined;
  const visualOffset = locked ? 0 : offset;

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
          {visibleItem && (
            <>
              <div className="cp-stack">
                {items[index + 1] && <div className="cp-under" aria-hidden />}
                <div
                  role="group"
                  aria-live="polite"
                  aria-atomic="true"
                  aria-label={`${t.sort.card} ${Math.min(index + 1, items.length)}/${items.length}`}
                  onPointerDown={onDown}
                  onPointerMove={onMove}
                  onPointerUp={onUp}
                  onPointerCancel={onUp}
                  className="cp-swipe"
                  style={{
                    transform: `translateX(${visualOffset}px) rotate(${visualOffset / 18}deg)`,
                    transition: dragging ? "none" : "transform 0.22s ease",
                    opacity: fly !== 0 && !locked ? 0 : 1,
                    cursor: locked ? "default" : undefined,
                  }}
                >
                  <p><strong>{t.tf.question}</strong>{visibleItem.question}</p>
                  <p><strong>{t.tf.claim}</strong>{visibleItem.shown}</p>
                </div>
              </div>
              <div className="cp-sort-actions">
                <button type="button" disabled={locked} onClick={() => decide(false)} aria-keyshortcuts="ArrowLeft" className="cp-tile cp-sort-choice">
                  <kbd aria-hidden>←</kbd> {t.sort.wrong}
                </button>
                <button type="button" disabled={locked} onClick={() => decide(true)} aria-keyshortcuts="ArrowRight" className="cp-tile cp-sort-choice">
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
