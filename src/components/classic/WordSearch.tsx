"use client";

import { AnswerFeedback } from "@/components/arena/AnswerFeedback";
import { useMemo, useRef, useState } from "react";
import type { ClassicText } from "@/i18n/classic";
import { buildWordSearch, formatTime, toWords } from "@/lib/classic-games";
import type { GameQuestion } from "@/i18n/game";
import { FinishCard, GameFrame, useClassicFinish, useTimer, xpFor } from "./shared";
import { questionColor } from "./question-color";
import { revealWordFinish } from "./reveal-word-finish";
import "./classic-words.css";

type Cell = [number, number];
const sameCell = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1];

// A crossing belongs to every solved word, not just the most recent one.
function foundFill(colors: string[]) {
  if (colors.length === 1) return colors[0];
  const band = 100 / colors.length;
  const stops = colors.map((color, i) => `${color} ${i * band}% ${(i + 1) * band}%`);
  return `linear-gradient(135deg, ${stops.join(", ")})`;
}

// Úsečka mezi dvěma políčky, jen když leží na řádku, sloupci nebo úhlopříčce.
function lineCells(a: Cell, b: Cell): Cell[] {
  const dr = b[0] - a[0];
  const dc = b[1] - a[1];
  if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return [a];
  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  const sr = Math.sign(dr);
  const sc = Math.sign(dc);
  return Array.from({ length: steps + 1 }, (_, i): Cell => [a[0] + sr * i, a[1] + sc * i]);
}

export function WordSearch({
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
  const puzzle = useMemo(() => {
    const words = toWords(questions, difficulty >= 4 ? 8 : 6);
    return words.length >= 4 ? buildWordSearch(words, difficulty) : null;
  }, [questions, difficulty, round]); // eslint-disable-line react-hooks/exhaustive-deps

  const [anchor, setAnchor] = useState<Cell | null>(null);
  const [cur, setCur] = useState<Cell | null>(null);
  const [found, setFound] = useState<Map<number, Cell[]>>(() => new Map());
  const [last, setLast] = useState<{ ok: boolean; i: number; n: number } | null>(null);
  const [tries, setTries] = useState(0);
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; start: Cell; end: Cell; pending: Cell | null } | null>(null);
  const [cursor, setCursor] = useState<Cell>([0, 0]);
  const [clue, setClue] = useState(0);
  const finished = !!puzzle && found.size === puzzle.placed.length;
  const { seconds, reset } = useTimer(!!puzzle && !finished);
  const { phase: finishPhase, showResults } = useClassicFinish(finished, last?.ok === true);

  if (!puzzle || puzzle.placed.length < 4) return <p className="card p-6">{t.noData}</p>;
  const { grid, placed } = puzzle;
  const size = grid.length;

  const foundCells = new Map<string, string[]>();
  found.forEach((path, wi) => {
    const color = questionColor(wi + 1);
    path.forEach(([r, c]) => {
      const key = `${r},${c}`;
      foundCells.set(key, [...(foundCells.get(key) ?? []), color]);
    });
  });
  const selection = anchor && cur ? lineCells(anchor, cur) : [];
  const selected = new Set(selection.map(([r, c]) => `${r},${c}`));

  function cellAt(x: number, y: number): Cell | null {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-cell]");
    if (!el || !board.current?.contains(el)) return null;
    const [r, c] = (el.dataset.cell ?? "").split(",").map(Number);
    return Number.isFinite(r) && Number.isFinite(c) ? [r, c] : null;
  }

  function commit(a: Cell, b: Cell) {
    drag.current = null;
    if (finished) return;
    const cells = lineCells(a, b);
    // Resolve the actual line before spelling: KOS and SOK can both be clues.
    // Also accept incidental matches (LES inside PRALES) and paint that path.
    const onPath = (from: Cell, to: Cell) => placed.findIndex(({ cells: path }) =>
      sameCell(path[0], from) && sameCell(path[path.length - 1], to),
    );
    const direct = onPath(a, b);
    const reverse = onPath(b, a);
    let idx: number;
    if (direct >= 0 || reverse >= 0) {
      // Opposite answers may share the whole line. Prefer the selected clue,
      // but never use a solved line to award a different word elsewhere.
      const order = reverse === clue ? [reverse, direct] : [direct, reverse];
      idx = order.find((i) => i >= 0 && !found.has(i)) ?? -1;
    } else {
      const match = (word: string) => placed.findIndex((p, i) => !found.has(i) && p.word === word);
      const text = cells.map(([r, c]) => grid[r][c]).join("");
      idx = match(text);
      if (idx < 0) idx = match([...text].reverse().join(""));
    }
    if (idx >= 0) {
      setFound((f) => f.has(idx) ? f : new Map(f).set(idx, cells));
      if (idx === clue) {
        const next = placed.findIndex((_, i) => i !== idx && !found.has(i));
        if (next >= 0) setClue(next);
      }
      setLast((l) => ({ ok: true, i: idx, n: (l?.n ?? 0) + 1 }));
    } else if (cells.length > 2) {
      setTries((n) => n + 1);
      setLast((l) => ({ ok: false, i: -1, n: (l?.n ?? 0) + 1 }));
    } else if (cells.length > 1) setTries((n) => n + 1);
    setAnchor(null);
    setCur(null);
  }

  // One stop in the Tab order. Arrows preview a line; Enter/Space activate a
  // native button just like a tap, without firing twice after a pointer drag.
  function pick(cell: Cell) {
    if (anchor) commit(anchor, cell);
    else {
      setAnchor(cell);
      setCur(cell);
    }
  }

  function onKey(e: React.KeyboardEvent<HTMLButtonElement>, r: number, c: number) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Escape" && anchor) {
      e.preventDefault();
      e.stopPropagation();
      drag.current = null;
      setAnchor(null);
      setCur(null);
      return;
    }
    if (e.key === "ArrowUp") r--;
    else if (e.key === "ArrowDown") r++;
    else if (e.key === "ArrowLeft") c--;
    else if (e.key === "ArrowRight") c++;
    else return;
    e.preventDefault();
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    board.current?.querySelector<HTMLButtonElement>(`[data-cell="${r},${c}"]`)?.focus();
    if (anchor) setCur([r, c]);
  }

  function down(e: React.PointerEvent<HTMLDivElement>) {
    if (finished || !e.isPrimary || e.button !== 0 || drag.current) return;
    const cell = cellAt(e.clientX, e.clientY);
    if (!cell) return;
    // A previous tap is only the first endpoint if this gesture is a tap too.
    // Always start a fresh drag, even on a selected or already solved letter.
    drag.current = { id: e.pointerId, start: cell, end: cell, pending: anchor };
    e.currentTarget.setPointerCapture(e.pointerId);
    setAnchor(cell);
    setCur(cell);
  }

  function move(e: React.PointerEvent) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const cell = cellAt(e.clientX, e.clientY);
    if (cell && !sameCell(cell, d.end)) {
      d.end = cell;
      setCur(cell);
    }
  }

  function up(e: React.PointerEvent) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (e.type !== "pointerup") {
      setAnchor(null);
      setCur(null);
    } else {
      const end = cellAt(e.clientX, e.clientY) ?? d.end;
      if (!sameCell(d.start, end)) commit(d.start, end);
      else if (d.pending) commit(d.pending, d.start);
    }
  }

  function restart() {
    setRound((n) => n + 1);
    setFound(new Map());
    setLast(null);
    setAnchor(null);
    setCur(null);
    setTries(0);
    setCursor([0, 0]);
    setClue(0);
    drag.current = null;
    reset();
  }

  const meta = t.games.osmismerka;
  return (
    <GameFrame
      finishPhase={finishPhase}
      title={meta.title}
      intro={meta.intro}
      backHref={backHref}
      backLabel={t.back}
      stats={[
        { label: t.time, value: formatTime(seconds) },
        { label: t.found, value: `${found.size}/${placed.length}` },
      ]}
    >
      {showResults ? (
        <FinishCard
          t={t}
          xp={xpFor(25, Math.floor(tries / 2), placed.length)}
          seconds={seconds}
          stats={[{ label: t.found, value: `${placed.length}/${placed.length}` }]}
          results={[]}
          onAgain={restart}
          backHref={backHref}
        />
      ) : (
        <div className="cw-layout">
          <div className="cw-play">
            <div className="cw-prompt cw-clue" aria-live="polite">
              <div className="cw-caption">
                <b className="cw-index" style={{ color: questionColor(clue + 1) }}>{clue + 1}</b>
                <span className="cw-count">{placed[clue].word.length} {t.letters}</span>
              </div>
              <strong>{placed[clue].clue}</strong>
            </div>
            <div
              ref={board}
              role="group"
              aria-label={meta.title}
              className="cw-board cw-search"
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              onLostPointerCapture={(e) => { if (e.target === e.currentTarget) up(e); }}
              style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
            >
              {grid.flatMap((row, r) =>
                row.map((letter, c) => {
                  const key = `${r},${c}`;
                  const colors = foundCells.get(key);
                  const isSel = selected.has(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      data-cell={key}
                      data-found={colors ? "" : undefined}
                      className="cw-cell"
                      disabled={finished}
                      tabIndex={cursor[0] === r && cursor[1] === c ? 0 : -1}
                      aria-label={`${letter}, ${r + 1}:${c + 1}`}
                      aria-pressed={isSel}
                      onFocus={() => setCursor([r, c])}
                      onKeyDown={(e) => onKey(e, r, c)}
                      onClick={(e) => { if (e.detail === 0) pick([r, c]); }}
                      style={colors && !isSel ? { background: foundFill(colors), color: "var(--game-ink)" } : undefined}
                    >
                      <span>{letter}</span>
                    </button>
                  );
                }),
              )}
            </div>
          </div>
          <div className="cw-side" ref={finished ? revealWordFinish : undefined}>
            {last && (
              <AnswerFeedback
                key={last.n}
                kind={last.ok ? "correct" : "wrong"}
                note={last.ok ? placed[last.i]?.word : undefined}
                explanation={last.ok ? placed[last.i]?.explanation : undefined}
                seed={`${last.n}-${last.ok ? placed[last.i]?.word : "x"}`}
                showWhyOnCorrect
                compact={!last.ok}
              />
            )}
            <ol className="cw-list">
              {placed.map((p, i) => {
                const color = questionColor(i + 1);
                const isFound = found.has(i);
                return (
                  <li key={p.word}>
                    <button
                      type="button"
                      className={`cw-item ${last?.ok && last.i === i ? "fx-pop" : ""}`}
                      disabled={isFound}
                      aria-current={clue === i}
                      onClick={() => {
                        setClue(i);
                        board.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus({ preventScroll: true });
                        board.current?.parentElement?.scrollIntoView({ block: "nearest" });
                      }}
                      style={isFound ? { borderColor: color } : undefined}
                    >
                      <strong className="cw-index" style={{ color }}>{i + 1}</strong>
                      <span className="cw-question">
                        <span>{p.clue} <span className="cw-length">({p.word.length})</span></span>
                        {isFound && <b className="cw-found" style={{ background: color }}>✓ {p.word}</b>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      )}
    </GameFrame>
  );
}
