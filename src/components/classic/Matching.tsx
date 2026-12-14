"use client";

import { AnswerFeedback } from "@/components/arena/AnswerFeedback";
import { useContext, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ClassicText } from "@/i18n/classic";
import { formatTime, shuffle, toPairs } from "@/lib/classic-games";
import type { GameQuestion } from "@/i18n/game";
import { pairHints } from "@/i18n/classic-pairs";
import { ClassicSessionContext, FinishCard, GameFrame, useClassicFinish, useTimer, xpFor, type AnswerResult } from "./shared";
import "./classic-pairs.css";

const PAIRS = 6;

export function Matching({ t, questions, backHref }: { t: ClassicText; questions: GameQuestion[]; backHref: string }) {
  const locale = useContext(ClassicSessionContext)?.locale ?? "cs";
  const [round, setRound] = useState(0);
  const pairs = useMemo(() => toPairs(questions, PAIRS), [questions, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const left = useMemo(() => shuffle(pairs.map((_, i) => i)), [pairs]);
  const right = useMemo(() => shuffle(pairs.map((_, i) => i)), [pairs]);

  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [wrong, setWrong] = useState<{ l: number; r: number } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [missed, setMissed] = useState<Set<number>>(new Set());
  const [last, setLast] = useState<{ ok: boolean; i: number; n: number } | null>(null);
  const finished = pairs.length > 0 && done.size === pairs.length;
  const { phase: finishPhase, showResults } = useClassicFinish(finished, last?.ok === true);
  const { seconds, reset } = useTimer(!finished && pairs.length > 0);

  // Keyboard activation moves between the two piles, not through all remaining questions.
  const board = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);
  useLayoutEffect(() => {
    if (finished) {
      moveFocus.current = false;
      const cheer = board.current?.querySelector(".afb-head");
      if (cheer && cheer.getBoundingClientRect().bottom > window.innerHeight) {
        cheer.scrollIntoView({ block: "nearest", behavior: "instant" });
      }
      return;
    }
    if (!moveFocus.current) {
      if (picked !== null) board.current?.querySelector(".cp-match-question[aria-pressed=true]")?.scrollIntoView({ block: "nearest" });
      return;
    }
    moveFocus.current = false;
    const target = picked === null ? ".cp-match-question:enabled" : ".cp-match-answer:enabled";
    board.current?.querySelector<HTMLButtonElement>(target)?.focus();
  }, [picked, finished]);

  if (pairs.length < 4) return <p className="card p-6">{t.noData}</p>;

  function pickRight(r: number) {
    if (finished || picked === null || done.has(r)) return;
    if (picked === r) {
      setDone((d) => new Set(d).add(r));
      setPicked(null);
      setLast((l) => ({ ok: true, i: r, n: (l?.n ?? 0) + 1 }));
    } else {
      setLast((l) => ({ ok: false, i: picked, n: (l?.n ?? 0) + 1 }));
      setMistakes((m) => m + 1);
      setMissed((m) => new Set(m).add(picked));
      setWrong({ l: picked, r });
      window.setTimeout(() => setWrong(null), 600);
    }
  }

  function restart() {
    setRound((n) => n + 1);
    setDone(new Set());
    setPicked(null);
    setWrong(null);
    setMistakes(0);
    setMissed(new Set());
    setLast(null);
    reset();
  }

  const results: AnswerResult[] = pairs.flatMap((p, i) => (p.id ? [{ id: p.id, correct: !missed.has(i) }] : []));
  const meta = t.games.spojovani;

  return (
    <GameFrame
      finishPhase={finishPhase}
      title={meta.title}
      intro={meta.intro}
      backHref={backHref}
      backLabel={t.back}
      stats={[
        { label: t.time, value: formatTime(seconds) },
        { label: t.solved, value: `${done.size}/${pairs.length}` },
        { label: t.mistakes, value: String(mistakes) },
      ]}
    >
      {showResults ? (
        <FinishCard
          t={t}
          xp={xpFor(25, mistakes, pairs.length)}
          seconds={seconds}
          stats={[{ label: t.mistakes, value: String(mistakes) }]}
          results={results}
          questions={questions}
          onAgain={restart}
          backHref={backHref}
        />
      ) : (
        <div className="flex flex-col gap-3" ref={board}>
          <div className="cp-match" data-picked={picked !== null}>
            <div role="group" aria-label={t.matching.questions}>
              <p className="cp-step" aria-current={!finished && picked === null ? "step" : undefined}>
                <span>1</span> {t.matching.questions}
              </p>
              {left.map((i) => (
                <button
                  key={i}
                  type="button"
                  disabled={done.has(i)}
                  aria-pressed={picked === i}
                  onClick={(event) => {
                    moveFocus.current = event.detail === 0 && picked !== i;
                    setPicked(picked === i ? null : i);
                  }}
                  className={`cp-tile cp-match-question ${wrong?.l === i ? "fx-shake" : last?.ok && last.i === i ? "fx-pop" : ""}`}
                  data-state={done.has(i) ? "done" : wrong?.l === i ? "wrong" : undefined}
                >
                  {done.has(i) && <span aria-hidden>✓ </span>}
                  {pairs[i].prompt}
                  {picked === i && <span className="cp-change">{pairHints.change[locale]}</span>}
                </button>
              ))}
            </div>
            <div role="group" aria-label={t.matching.answers}>
              <p className="cp-step" aria-current={picked !== null ? "step" : undefined}>
                <span>2</span> {t.matching.answers}
              </p>
              {right.map((i) => (
                <button
                  key={i}
                  type="button"
                  disabled={done.has(i) || picked === null}
                  onClick={(event) => {
                    moveFocus.current = event.detail === 0 && picked === i;
                    pickRight(i);
                  }}
                  className={`cp-tile cp-match-answer ${wrong?.r === i ? "fx-shake" : last?.ok && last.i === i ? "fx-pop" : ""}`}
                  data-state={done.has(i) ? "done" : wrong?.r === i ? "wrong" : undefined}
                >
                  {done.has(i) && <span aria-hidden>✓ </span>}
                  {pairs[i].answer}
                </button>
              ))}
            </div>
          </div>
          {last && (
            <AnswerFeedback
              key={last.n}
              kind={last.ok ? "correct" : "wrong"}
              seed={`${last.n}-${pairs[last.i]?.answer}`}
              explanation={last.ok ? pairs[last.i]?.explanation : undefined}
              showWhyOnCorrect
              compact={!last.ok}
            />
          )}
        </div>
      )}
    </GameFrame>
  );
}
