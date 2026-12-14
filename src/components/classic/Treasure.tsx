"use client";

import { useMemo, useState } from "react";
import type { ClassicText } from "@/i18n/classic";
import { formatTime, shuffle, shuffleQuestion } from "@/lib/classic-games";
import type { GameQuestion } from "@/i18n/game";
import { FinishCard, GameFrame, useClassicFinish, useTimer, xpFor, type AnswerResult } from "./shared";
import { Board, useBoardStep } from "./Board";
import { QuestionCard } from "./QuestionCard";

type Tile = { kind: "coin" | "chest" | "skull"; value: number };

const COLS = 5;
const ROWS = 4;
const TURNS = 10;
const LIVES = 3;

function makeBoard(skulls: number): Tile[] {
  const tiles: Tile[] = [
    ...Array.from({ length: 3 }, (): Tile => ({ kind: "chest", value: 50 })),
    ...Array.from({ length: skulls }, (): Tile => ({ kind: "skull", value: 0 })),
  ];
  while (tiles.length < COLS * ROWS) tiles.push({ kind: "coin", value: 5 + Math.floor(Math.random() * 3) * 5 });
  return shuffle(tiles);
}

const ICON = { coin: "🪙", chest: "🧰", skull: "💀" } as const;

export function Treasure({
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
  const [round, setRound] = useState(0);
  const deck = useMemo(() => shuffle(questions).slice(0, TURNS).map(shuffleQuestion), [questions, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const board = useMemo(() => makeBoard(difficulty >= 4 ? 5 : difficulty === 3 ? 4 : 3), [difficulty, round]); // eslint-disable-line react-hooks/exhaustive-deps

  const [turn, setTurn] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [phase, setPhase] = useState<"question" | "dig" | "found">("question");
  const [opened, setOpened] = useState<Set<number>>(new Set());
  const [lives, setLives] = useState(LIVES);
  const [gold, setGold] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const [results, setResults] = useState<AnswerResult[]>([]);
  const [wrongs, setWrongs] = useState(0);

  const q = deck[turn];
  const over = lives <= 0 || turn >= deck.length;
  const { phase: finishPhase, showResults } = useClassicFinish(over, phase === "found");
  const cue = useBoardStep(over ? null : `${turn}-${phase}`);
  const { seconds, reset } = useTimer(deck.length >= 6 && !over);

  if (deck.length < 6) return <p className="card p-6">{t.noData}</p>;

  function answer(i: number) {
    if (over || phase !== "question" || picked !== null || !q) return;
    setPicked(i);
    const ok = i === q.correct;
    if (q.id) setResults((r) => [...r, { id: q.id as string, correct: ok }]);
    window.setTimeout(() => {
      setPicked(null);
      if (ok) {
        setPhase("dig");
        setMsg(null);
      } else {
        setWrongs((n) => n + 1);
        setLives((l) => l - 1);
        setMsg(`${t.quiz.wrongAnswer} · ${t.quiz.correctWas}: ${q.options[q.correct]}`);
        setTurn((n) => n + 1);
      }
    }, 1000);
  }

  function dig(k: number) {
    if (phase !== "dig" || opened.has(k)) return;
    const tile = board[k];
    setOpened((o) => new Set(o).add(k));
    if (tile.kind === "skull") {
      setLives((l) => l - 1);
      setMsg(`${t.treasure.skull} · −1 ❤️`);
    } else {
      setGold((g) => g + tile.value);
      setMsg(`${t.treasure[tile.kind]} · +${tile.value}`);
    }
    // Only the final gold find gets a hold. A skull or wrong answer ends normally.
    setPhase(turn + 1 === deck.length && tile.kind !== "skull" ? "found" : "question");
    setTurn((n) => n + 1);
  }

  function restart() {
    setRound((n) => n + 1);
    setTurn(0);
    setPicked(null);
    setPhase("question");
    setOpened(new Set());
    setLives(LIVES);
    setGold(0);
    setMsg(null);
    setResults([]);
    setWrongs(0);
    reset();
  }

  const meta = t.games.poklad;
  const chestsFound = [...opened].filter((k) => board[k].kind === "chest").length;

  return (
    <GameFrame
      finishPhase={finishPhase}
      title={meta.title}
      intro={meta.intro}
      backHref={backHref}
      backLabel={t.back}
      stats={[
        { label: t.time, value: formatTime(seconds) },
        { label: t.treasure.gold, value: String(gold) },
        { label: t.treasure.lives, value: "❤️".repeat(Math.max(0, lives)) || "—" },
        { label: t.treasure.question, value: `${Math.min(turn + 1, deck.length)}/${deck.length}` },
      ]}
    >
      {showResults ? (
        <FinishCard
          t={t}
          highlight={phase === "found"}
          xp={xpFor(Math.min(35, 8 + Math.round(gold / 6)), wrongs, deck.length)}
          seconds={seconds}
          stats={[
            { label: t.treasure.gold, value: String(gold) },
            { label: t.treasure.chest, value: `${chestsFound}/3` },
          ]}
          results={results}
          questions={questions}
          onAgain={restart}
          backHref={backHref}
        />
      ) : (
        <div className="cb-play cb-treasure" data-phase={phase}>
          {!over && (
            <h2 className="cb-cue cb-steps" ref={cue} tabIndex={-1}>
              <span aria-current={phase === "question" ? "step" : undefined}>
                <span className="cb-badge">1{phase === "dig" && " ✓"}</span>{t.treasure.question}
              </span>
              <span aria-current={phase === "dig" ? "step" : undefined}>
                <span className="cb-badge">2</span>{t.quiz.pickTile}
              </span>
            </h2>
          )}
          {msg && <p className="cb-result" role="status">{msg}</p>}
          <div className="cb-layout">
            {!over && phase === "question" && q && (
              <div className="cb-panel">
                <QuestionCard q={q} picked={picked} onPick={answer} compactFeedback />
              </div>
            )}
            <div className="cb-map">
              <Board columns={COLS} label={meta.title}>
                {board.map((tile, k) => {
                  const isOpen = opened.has(k);
                  return (
                    <button
                      key={k}
                      type="button"
                      disabled={phase !== "dig" || isOpen}
                      onClick={() => dig(k)}
                      aria-label={isOpen ? `${k + 1}: ${t.treasure[tile.kind]}` : `${t.quiz.pickTile}: ${k + 1}`}
                      data-open={isOpen ? tile.kind : undefined}
                    >
                      {isOpen ? ICON[tile.kind] : k + 1}
                    </button>
                  );
                })}
              </Board>
              <p className="cb-counts">
                <span>{t.treasure.openedTiles} <strong>{opened.size}/{board.length}</strong></span>
                <span>{t.treasure.chest} <strong>{chestsFound}/3</strong></span>
              </p>
            </div>
          </div>
        </div>
      )}
    </GameFrame>
  );
}
