"use client";

import { AnswerFeedback } from "@/components/arena/AnswerFeedback";
import { useEffect, useRef, useState } from "react";
import type { ClassicText } from "@/i18n/classic";
import type { GameQuestion } from "@/i18n/game";
import { shuffle, toPairs, type Pair } from "@/lib/classic-games";
import { Board, useBoardStep } from "./Board";
import { FinishCard, GameFrame, useClassicFinish, useTimer, xpFor, type AnswerResult } from "./shared";

const SIZES = [3, 3, 4, 4, 5];
const LIVES = 3;

type Cell = { pair: Pair; state: "open" | "hit" | "missed" };

function buildCard(questions: GameQuestion[], difficulty: number): Cell[] {
  const pairs = toPairs(questions.filter(q => q.options[q.correctIndex].trim().length <= 24), 25);
  let size = SIZES[Math.min(5, Math.max(1, difficulty)) - 1];
  while (size > 3 && pairs.length < size * size) size--;
  return pairs.length >= size * size ? pairs.slice(0, size * size).map((pair) => ({ pair, state: "open" })) : [];
}

function lines(size: number): number[][] {
  const out: number[][] = [];
  for (let i = 0; i < size; i++) {
    out.push(Array.from({ length: size }, (_, k) => i * size + k));
    out.push(Array.from({ length: size }, (_, k) => k * size + i));
  }
  out.push(Array.from({ length: size }, (_, k) => k * size + k));
  out.push(Array.from({ length: size }, (_, k) => k * size + (size - 1 - k)));
  return out;
}

// Bingo: na kartě jsou odpovědi, hráč k vylosované otázce najde tu správnou. Řada, sloupec nebo
// úhlopříčka = BINGO. Tři chyby hru ukončí, plná karta je vítězství.
export function Bingo({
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
  const [cells, setCells] = useState<Cell[]>(() => buildCard(questions, difficulty));
  // Velikost karty se odvodí z počtu políček (při málu krátkých odpovědí je karta menší).
  const size = Math.round(Math.sqrt(cells.length));
  const [order, setOrder] = useState<number[]>(() => shuffle(cells.map((_, i) => i)));
  const [turn, setTurn] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [flash, setFlash] = useState<{ idx: number; ok: boolean } | null>(null);
  const [reveal, setReveal] = useState<number | null>(null);
  const [results, setResults] = useState<AnswerResult[]>([]);
  const [bingoPop, setBingoPop] = useState(0);
  // A narrow 5×5 board can fit just two letters per tile. Let the player
  // switch between readable answers and their real positions at any time.
  const [answerView, setAnswerView] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 36rem)").matches);
  const [busy, setBusy] = useState(false);
  const settleTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(settleTimer.current), []);

  const all = lines(size);
  const done = lives <= 0 || turn >= order.length;
  const lastHit = turn === order.length && cells[order[turn - 1]]?.state === "hit";
  const { phase: finishPhase, showResults } = useClassicFinish(done, lastHit);
  const cue = useBoardStep(done ? null : turn);
  const timer = useTimer(!done);
  const doneLines = all.filter((l) => l.every((i) => cells[i]?.state === "hit"));
  const current = cells[order[turn]];

  if (cells.length < 9) return <p className="card p-6">{t.noData}</p>;

  function pick(idx: number) {
    if (done || busy || cells[idx].state !== "open") return;
    const target = order[turn];
    const ok = idx === target;
    const id = cells[target].pair.id;
    if (id) setResults((r) => [...r, { id, correct: ok }]);
    setFlash({ idx, ok });
    setBusy(true);
    if (!ok) {
      setLives((n) => n - 1);
      setReveal(target);
    }
    const before = all.filter((l) => l.every((i) => cells[i].state === "hit")).length;
    const next = cells.map((c, i) => (i === target ? { ...c, state: ok ? ("hit" as const) : ("missed" as const) } : c));
    const after = all.filter((l) => l.every((i) => next[i].state === "hit")).length;
    settleTimer.current = window.setTimeout(
      () => {
        setCells(next);
        if (after > before) setBingoPop((n) => n + 1);
        setFlash(null);
        setReveal(null);
        setTurn((n) => n + 1);
        setBusy(false);
      },
      ok ? 800 : 2600,
    );
  }

  function restart() {
    // A third miss opens results before the regular reveal timeout would settle.
    window.clearTimeout(settleTimer.current);
    const nextCells = buildCard(questions, difficulty);
    setCells(nextCells);
    setOrder(shuffle(nextCells.map((_, i) => i)));
    setTurn(0);
    setLives(LIVES);
    setResults([]);
    setBingoPop(0);
    setFlash(null);
    setReveal(null);
    setBusy(false);
    timer.reset();
  }

  const meta = t.games.bingo;
  const hits = cells.filter((c) => c.state === "hit").length;
  const wrong = results.filter((r) => !r.correct).length;
  const full = hits === cells.length;
  const longest = Math.max(...cells.map(({ pair }) => pair.answer.length));
  const offerList = longest * size > 15;
  const list = offerList && answerView && !done;

  const play = (
    <div className="cb-play cb-bingo">
      {done && !showResults && (
        <p className="cb-cue" role="status">{full ? t.bingo.full : `${t.quiz.correctN}: ${hits}/${cells.length}`}</p>
      )}
      {!done && current && (
        <>
          <h2 className="cb-cue" ref={cue} tabIndex={-1}>
            <span className="cb-badge">{turn + 1}/{order.length}</span>
            <span>{t.bingo.find}</span>
            <span className="cb-prompt" key={turn}>{current.pair.prompt}</span>
          </h2>
          {flash?.ok && <AnswerFeedback kind="correct" seed={`${turn}-${current.pair.answer}`} compact />}
          {reveal !== null && (
            <AnswerFeedback kind="wrong" answer={cells[reveal].pair.answer} explanation={cells[reveal].pair.explanation} seed={cells[reveal].pair.answer} compact />
          )}
          {offerList && (
            <div className="cb-views">
              <button type="button" aria-pressed={!list} onClick={() => setAnswerView(false)}>{t.bingo.card}</button>
              <button type="button" aria-pressed={list} onClick={() => setAnswerView(true)}>{t.matching.answers}</button>
            </div>
          )}
        </>
      )}
      <div className="cb-map" data-list={list || undefined}>
        {bingoPop > 0 && !showResults && (
          <span key={bingoPop} aria-hidden className="bingo-pop">{t.bingo.bingo}</span>
        )}
        <Board columns={list ? (longest > 10 ? 1 : 2) : size} label={list ? t.matching.answers : t.bingo.card}>
          {cells.map((c, i) => {
            const inLine = doneLines.some((l) => l.includes(i));
            const picked = flash?.idx === i;
            const hit = c.state === "hit" || (picked && flash?.ok);
            const miss = c.state === "missed" || (picked && !flash?.ok);
            return (
              <button
                key={i}
                type="button"
                onClick={() => pick(i)}
                disabled={done || c.state !== "open"}
                aria-disabled={busy || undefined}
                data-answer={inLine ? "line" : hit || reveal === i ? "hit" : miss ? "miss" : undefined}
              >
                {c.pair.answer}
                {hit && <strong> ✓</strong>}
                {miss && <strong> ×</strong>}
              </button>
            );
          })}
        </Board>
      </div>
    </div>
  );

  return (
    <GameFrame
      finishPhase={finishPhase}
      title={meta.title}
      intro={meta.intro}
      backHref={backHref}
      backLabel={t.back}
      stats={[
        { label: t.bingo.lives, value: "❤️".repeat(Math.max(0, lives)) || "💀" },
        { label: t.bingo.lines, value: String(doneLines.length) },
        { label: t.quiz.correctN, value: `${hits}/${cells.length}` },
      ]}
    >
      {showResults ? (
        <FinishCard
          t={t}
          highlight={full}
          xp={xpFor(8 + hits * 2 + doneLines.length * 5, wrong, cells.length)}
          seconds={timer.seconds}
          stats={[
            { label: t.bingo.lines, value: String(doneLines.length) },
            { label: t.mistakes, value: String(wrong) },
          ]}
          results={results}
          questions={questions}
          onAgain={restart}
          backHref={backHref}
        >
          {full && <p className="text-xl font-bold">{t.bingo.full}</p>}
          <details open className="game-result-review">
            <summary>{t.bingo.card}</summary>
            {play}
          </details>
        </FinishCard>
      ) : play}
    </GameFrame>
  );
}
