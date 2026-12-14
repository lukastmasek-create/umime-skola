"use client";

import { AnswerFeedback } from "@/components/arena/AnswerFeedback";
import { useMemo, useRef, useState } from "react";
import type { ClassicText } from "@/i18n/classic";
import { formatTime, normalizeAnswer, shuffle, toGaps, type Gap } from "@/lib/classic-games";
import type { GameQuestion } from "@/i18n/game";
import { FinishCard, GameFrame, useClassicFinish, useTimer, xpFor, type AnswerResult } from "./shared";
import { questionColor } from "./question-color";
import { revealWordFinish } from "./reveal-word-finish";
import "./classic-words.css";

const ROWS = 6;
const MAX_TRIES = 2;

type RowState = { done: boolean; ok: boolean; wrong: number; value: string; revealed: boolean };
const fresh = (): RowState => ({ done: false, ok: false, wrong: 0, value: "", revealed: false });

export function Fill({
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
  const typing = difficulty >= 3;
  const [round, setRound] = useState(0);
  const data = useMemo(() => {
    const { gaps, extras } = toGaps(questions, ROWS, typing ? 26 : 34);
    return { gaps, bank: shuffle([...gaps.map((g) => g.answer), ...(typing ? [] : extras)]) };
  }, [questions, typing, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const { gaps, bank } = data;

  const [rows, setRows] = useState<RowState[]>(() => gaps.map(fresh));
  const [lastSolved, setLastSolved] = useState<number | null>(null);
  const [rowsFor, setRowsFor] = useState(gaps);
  if (rowsFor !== gaps) {
    // nová hra: stav se přepočítá hned při vykreslení, ne v efektu
    setRowsFor(gaps);
    setRows(gaps.map(fresh));
    setLastSolved(null);
  }
  const [chip, setChip] = useState<number | null>(null);
  const [usedChips, setUsedChips] = useState<Set<number>>(new Set());
  const [flash, setFlash] = useState<number | null>(null);
  const bankRef = useRef<HTMLDivElement>(null);
  const gapRef = useRef<HTMLButtonElement | null>(null);

  const finished = gaps.length > 0 && rows.length === gaps.length && rows.every((r) => r.done);
  const { seconds, reset } = useTimer(gaps.length > 0 && !finished);
  const { phase: finishPhase, showResults } = useClassicFinish(finished, lastSolved !== null);
  const mistakes = rows.reduce((n, r) => n + r.wrong, 0);

  if (gaps.length < 4) return <p className="card p-6">{t.noData}</p>;

  function mark(i: number, patch: Partial<RowState>) {
    // Gaps can be solved in any order; a final automatic reveal isn't a win.
    if (patch.done) setLastSolved(patch.ok ? i : null);
    setRows((rs) => rs.map((r, k) => (k === i ? { ...r, ...patch } : r)));
  }

  function fail(i: number, wrongNow: number) {
    setFlash(i);
    window.setTimeout(() => setFlash((f) => (f === i ? null : f)), 500);
    if (typing && wrongNow >= MAX_TRIES) mark(i, { wrong: wrongNow, done: true, ok: false, revealed: true });
    else mark(i, { wrong: wrongNow });
  }

  function tryChip(i: number, chipIndex: number) {
    if (rows[i].done) return;
    if (normalizeAnswer(bank[chipIndex]) === normalizeAnswer(gaps[i].answer)) {
      mark(i, { done: true, ok: true, value: bank[chipIndex] });
      setUsedChips((u) => new Set(u).add(chipIndex));
      setChip(null);
    } else {
      fail(i, rows[i].wrong + 1);
    }
  }

  function checkTyped(i: number) {
    const r = rows[i];
    if (r.done || r.value.trim() === "") return;
    if (normalizeAnswer(r.value) === normalizeAnswer(gaps[i].answer)) mark(i, { done: true, ok: true });
    else fail(i, r.wrong + 1);
  }

  function restart() {
    gapRef.current = null;
    setRound((n) => n + 1);
    setChip(null);
    setUsedChips(new Set());
    setFlash(null);
    reset();
  }

  const results: AnswerResult[] = gaps.flatMap((g, i) => (g.id && rows[i] ? [{ id: g.id, correct: rows[i].wrong === 0 }] : []));
  const meta = t.games.doplnovani;
  const solved = rows.filter((r) => r.done).length;

  return (
    <GameFrame
      finishPhase={finishPhase}
      title={meta.title}
      intro={meta.intro}
      backHref={backHref}
      backLabel={t.back}
      stats={[
        { label: t.time, value: formatTime(seconds) },
        { label: t.solved, value: `${solved}/${gaps.length}` },
        { label: t.mistakes, value: String(mistakes) },
      ]}
    >
      {showResults ? (
        <FinishCard
          t={t}
          xp={xpFor(25, mistakes, gaps.length)}
          seconds={seconds}
          stats={[{ label: t.mistakes, value: String(mistakes) }]}
          results={results}
          questions={questions}
          onAgain={restart}
          backHref={backHref}
        />
      ) : (
        <div className={`cw-fill${typing ? "" : " cw-with-bank"}`}>
          {!typing && (
            <div className="card cw-bank" ref={bankRef}>
              <h3 className="cw-heading">{t.fill.bank}</h3>
              <p>{t.fill.pickWord}</p>
              <div className="cw-chips">
                {bank.map((word, k) => (
                  <button
                    key={`${word}-${k}`}
                    type="button"
                    disabled={finished || usedChips.has(k)}
                    aria-pressed={chip === k}
                    onClick={() => {
                      setChip(chip === k ? null : k);
                      gapRef.current?.focus();
                      gapRef.current = null;
                    }}
                    className="cw-chip"
                  >
                    {usedChips.has(k) ? "✓ " : ""}{word}
                  </button>
                ))}
              </div>
            </div>
          )}
          <ol className="cw-list">
            {gaps.map((g: Gap, i) => {
              const r = rows[i] ?? fresh();
              const bad = flash === i;
              const label = `${i + 1}. ${g.before} ${t.fill.placeholder} ${g.after}`;
              const state = r.done ? (r.ok ? "right" : "wrong") : bad ? "wrong" : undefined;
              return (
                <li key={g.id ?? i} className="card cw-row" data-state={state} ref={finished && lastSolved === i ? revealWordFinish : undefined}>
                  <div className="cw-sentence">
                    <strong className="cw-index" style={{ color: questionColor(i + 1) }}>{i + 1}</strong>{" "}
                    {g.before && <span>{g.before}</span>}
                    {r.done ? (
                      <b className="cw-solution fx-pop">{r.ok ? "✓" : "↺"} {r.revealed ? g.answer : r.value}</b>
                    ) : typing ? (
                      <span className={bad ? "cw-typing fx-shake" : "cw-typing"}>
                        <input
                          value={r.value}
                          onChange={(e) => mark(i, { value: e.target.value })}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.nativeEvent.isComposing && !e.repeat) checkTyped(i);
                          }}
                          placeholder={t.fill.placeholder}
                          aria-label={label}
                          autoComplete="off"
                          size={Math.max(8, Math.min(g.answer.length + 2, 26))}
                        />
                        <button type="button" onClick={() => checkTyped(i)} disabled={!r.value.trim()} className="btn-bouncy btn-primary">
                          {t.fill.check}
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={(event) => {
                          if (chip !== null) tryChip(i, chip);
                          else {
                            // Return to this gap after picking a word, without grading an accidental tap.
                            gapRef.current = event.currentTarget;
                            bankRef.current?.querySelector<HTMLButtonElement>("button:enabled")?.focus();
                          }
                        }}
                        className={bad ? "cw-gap fx-shake" : "cw-gap"}
                        aria-label={chip === null ? `${label} · ${t.fill.pickWord}` : `${label} · ${bank[chip]}`}
                        data-ready={chip !== null}
                      >
                        {bad ? "↺ " : ""}{t.fill.placeholder}
                      </button>
                    )}
                    {g.after && <span>{g.after}</span>}
                  </div>
                  {typing && !r.done && r.wrong > 0 && (
                    <p className="cw-retry" role="status">{t.triesLeft}: {MAX_TRIES - r.wrong}</p>
                  )}
                  {!typing && bad && !r.done && <p className="cw-retry" role="status">↺ {t.fill.pickWord}</p>}
                  {r.done && (
                    <AnswerFeedback kind={r.ok ? "correct" : "wrong"} answer={g.answer} explanation={g.explanation} seed={g.id ?? g.answer} compact />
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </GameFrame>
  );
}
