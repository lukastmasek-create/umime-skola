"use client";

import { AnswerFeedback } from "@/components/arena/AnswerFeedback";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ClassicText } from "@/i18n/classic";
import type { GameQuestion } from "@/i18n/game";
import { buildCrossword, stripDiacritics, toWords, type CrossEntry } from "@/lib/classic-games";
import { FinishCard, GameFrame, useClassicFinish, useTimer, xpFor, type AnswerResult } from "./shared";
import { questionColor } from "./question-color";
import { revealWordFinish } from "./reveal-word-finish";
import "./classic-words.css";

const WORDS = [5, 6, 7, 8, 10];
const HINTS = [4, 3, 3, 2, 2];

type Dir = "across" | "down";
const key = (r: number, c: number) => `${r},${c}`;
// Písmeno se počítá i bez diakritiky (Š = S), hotová křížovka pak ukáže správný tvar.
const same = (a: string | undefined, b: string) => !!a && stripDiacritics(a).toUpperCase() === stripDiacritics(b).toUpperCase();

function cellsOf(e: CrossEntry): [number, number][] {
  return [...e.word].map((_, i) => (e.dir === "across" ? [e.row, e.col + i] : [e.row + i, e.col]));
}

// Křížovka z odpovědí kurzu: klikni na políčko nebo otázku a piš. Šipky přesouvají, Tab skočí na další slovo.
export function Crossword({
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
  const level = Math.min(5, Math.max(1, difficulty)) - 1;
  const [round, setRound] = useState(0);
  const puzzle = useMemo(() => buildCrossword(toWords(questions, WORDS[level])), [questions, level, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [sel, setSel] = useState<{ r: number; c: number; dir: Dir } | null>(null);
  const [checked, setChecked] = useState(false);
  const [checks, setChecks] = useState(0);
  const [hints, setHints] = useState(HINTS[level]);
  const [done, setDone] = useState(false);
  const [gaveUp, setGaveUp] = useState(false);
  const timer = useTimer(!done);
  const { phase: finishPhase, showResults } = useClassicFinish(done, !gaveUp);
  const inputRef = useRef<HTMLInputElement>(null);

  const entries = useMemo(() => puzzle?.entries ?? [], [puzzle]);
  const active = useMemo(() => {
    if (!sel) return null;
    return (
      entries.find((e) => e.dir === sel.dir && cellsOf(e).some(([r, c]) => r === sel.r && c === sel.c)) ??
      entries.find((e) => cellsOf(e).some(([r, c]) => r === sel.r && c === sel.c)) ??
      null
    );
  }, [sel, entries]);
  const activeCells = useMemo(() => new Set(active ? cellsOf(active).map(([r, c]) => key(r, c)) : []), [active]);

  // Nově doplněné správné slovo dostane pochvalu a vysvětlení.
  const solvedRef = useRef<Set<string>>(new Set());
  const [last, setLast] = useState<{ entry: CrossEntry; n: number } | null>(null);
  useEffect(() => {
    if (!puzzle) return;
    const now = puzzle.entries.filter((e) => cellsOf(e).every(([r, c]) => same(typed[key(r, c)], puzzle.letters[r][c] as string)));
    const fresh = now.find((e) => !solvedRef.current.has(`${e.num}${e.dir}`));
    solvedRef.current = new Set(now.map((e) => `${e.num}${e.dir}`));
    if (fresh && !gaveUp) setLast((l) => ({ entry: fresh, n: (l?.n ?? 0) + 1 })); // eslint-disable-line react-hooks/set-state-in-effect
  }, [typed, puzzle, gaveUp]);

  useEffect(() => {
    if (!puzzle || sel) return;
    const first = puzzle.entries[0];
    setSel({ r: first.row, c: first.col, dir: first.dir }); // eslint-disable-line react-hooks/set-state-in-effect
  }, [puzzle, sel]);

  if (!puzzle || puzzle.entries.length < 3) return <p className="card p-6">{t.noData}</p>;
  const grid = puzzle;

  const isCell = (r: number, c: number) => r >= 0 && c >= 0 && r < grid.rows && c < grid.cols && grid.letters[r][c] !== null;
  const allFilled = () => {
    for (let r = 0; r < grid.rows; r++) for (let c = 0; c < grid.cols; c++) if (grid.letters[r][c] && !typed[key(r, c)]) return false;
    return true;
  };
  const allRight = (map: Record<string, string>) => {
    for (let r = 0; r < grid.rows; r++) for (let c = 0; c < grid.cols; c++) {
      const L = grid.letters[r][c];
      if (L && !same(map[key(r, c)], L)) return false;
    }
    return true;
  };

  function select(r: number, c: number) {
    if (!isCell(r, c) || done) return;
    // Druhé klepnutí na stejné políčko přepne směr (když tam vede i druhé slovo).
    if (sel && sel.r === r && sel.c === c) {
      const other: Dir = sel.dir === "across" ? "down" : "across";
      const has = entries.some((e) => e.dir === other && cellsOf(e).some(([rr, cc]) => rr === r && cc === c));
      setSel({ r, c, dir: has ? other : sel.dir });
    } else {
      const hasDir = entries.some((e) => e.dir === sel?.dir && cellsOf(e).some(([rr, cc]) => rr === r && cc === c));
      setSel({ r, c, dir: hasDir && sel ? sel.dir : (entries.find((e) => cellsOf(e).some(([rr, cc]) => rr === r && cc === c))?.dir ?? "across") });
    }
    inputRef.current?.focus({ preventScroll: true });
  }

  function step(dr: number, dc: number) {
    if (!sel) return;
    let r = sel.r + dr;
    let c = sel.c + dc;
    while (r >= 0 && c >= 0 && r < grid.rows && c < grid.cols) {
      if (isCell(r, c)) {
        setSel({ r, c, dir: dr !== 0 ? "down" : "across" });
        return;
      }
      r += dr;
      c += dc;
    }
  }

  function advance(back = false) {
    if (!sel || !active) return;
    const cells = cellsOf(active);
    const i = cells.findIndex(([r, c]) => r === sel.r && c === sel.c);
    const next = cells[i + (back ? -1 : 1)];
    if (next) setSel({ r: next[0], c: next[1], dir: active.dir });
  }

  function chooseClue(e: CrossEntry) {
    setSel({ r: e.row, c: e.col, dir: e.dir });
    inputRef.current?.focus({ preventScroll: true });
    inputRef.current?.closest(".cw-play")?.scrollIntoView({ block: "nearest" });
  }

  function write(ch: string) {
    if (!sel || done) return;
    const k = key(sel.r, sel.c);
    if (revealed.has(k)) {
      advance();
      return;
    }
    setTyped((m) => ({ ...m, [k]: ch.toLocaleUpperCase("cs") }));
    setChecked(false);
    advance();
  }

  function onKey(e: React.KeyboardEvent) {
    if (done || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "ArrowRight") step(0, 1);
    else if (e.key === "ArrowLeft") step(0, -1);
    else if (e.key === "ArrowDown") step(1, 0);
    else if (e.key === "ArrowUp") step(-1, 0);
    else if (e.key === "Tab") {
      // Keep Tab for changing clues, but allow keyboard users to leave at both ends.
      const next = active && entries[entries.indexOf(active) + (e.shiftKey ? -1 : 1)];
      if (!next) return;
      chooseClue(next);
    } else if (e.key === "Backspace" || e.key === "Delete") {
      if (!sel) return;
      const k = key(sel.r, sel.c);
      if (typed[k] && !revealed.has(k)) setTyped((m) => ({ ...m, [k]: "" }));
      else advance(true);
      setChecked(false);
    } else if (e.key === "Enter") check();
    else if (e.key.length === 1 && /\p{L}/u.test(e.key)) write(e.key);
    else return;
    e.preventDefault();
  }

  function check() {
    if (done) return;
    setChecks((n) => n + 1);
    setChecked(true);
    // Keep the solved word's feedback mounted: checking it isn't a second answer.
    if (allFilled() && allRight(typed)) setDone(true);
    else setLast(null);
  }

  function reveal() {
    if (!sel || hints <= 0 || done) return;
    const k = key(sel.r, sel.c);
    const L = grid.letters[sel.r][sel.c] as string;
    if (same(typed[k], L) && revealed.has(k)) return;
    const next = { ...typed, [k]: L };
    setTyped(next);
    setRevealed((s) => new Set(s).add(k));
    setHints((h) => h - 1);
    if (allRight(next)) setDone(true);
    else advance();
  }

  function giveUp() {
    const full: Record<string, string> = {};
    for (let r = 0; r < grid.rows; r++) for (let c = 0; c < grid.cols; c++) if (grid.letters[r][c]) full[key(r, c)] = grid.letters[r][c] as string;
    setGaveUp(true);
    setTyped(full);
    setDone(true);
  }

  function restart() {
    setRound((n) => n + 1);
    setTyped({});
    setRevealed(new Set());
    setSel(null);
    setChecked(false);
    setChecks(0);
    setHints(HINTS[level]);
    setDone(false);
    setGaveUp(false);
    setLast(null);
    solvedRef.current = new Set();
    timer.reset();
  }

  const entryRight = (e: CrossEntry) => !gaveUp && cellsOf(e).every(([r, c]) => same(typed[key(r, c)], grid.letters[r][c] as string));
  const results: AnswerResult[] = entries.filter((e) => e.id).map((e) => ({ id: e.id as string, correct: entryRight(e) }));
  const solvedCount = entries.filter(entryRight).length;
  const meta = t.games.krizovka;
  const clueLabel = (e: CrossEntry) => `${e.num}. ${e.dir === "across" ? t.cross.across : t.cross.down}: ${e.clue}`;
  const position = active && sel ? cellsOf(active).findIndex(([r, c]) => sel.r === r && sel.c === c) + 1 : 0;
  const usedHints = HINTS[level] - hints;

  const clueList = (dir: Dir) => (
    <div>
      <h3 className="cw-heading">{dir === "across" ? t.cross.across : t.cross.down}</h3>
      <ol className="cw-list">
        {entries.filter((e) => e.dir === dir).map((e) => (
          <li key={`${e.dir}${e.num}`}>
            <button
              type="button"
              disabled={done}
              onClick={() => chooseClue(e)}
              className="cw-item"
              aria-current={!done && active === e}
            >
              <strong className="cw-index" style={{ color: questionColor(e.num) }}>{e.num}</strong>
              <span className="cw-question">
                <span>{e.clue} <span className="cw-length">({e.word.length})</span></span>
                {entryRight(e) && <b className="cw-found fx-pop">✓</b>}
                {done && !entryRight(e) && <b className="cw-found">{e.word}</b>}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );

  const board = (
    <div className="cw-layout">
      <div className="cw-play">
        {active && !showResults && (
          <div className="cw-prompt cw-clue" aria-live="polite">
            <div className="cw-caption">
              <b className="cw-index" style={{ color: questionColor(active.num) }}>{active.num}</b>
              <span>{active.dir === "across" ? t.cross.across : t.cross.down}</span>
              <span className="cw-count">{active.word.length} {t.letters}</span>
            </div>
            <strong>{active.clue}</strong>
          </div>
        )}
        <div
          className="cw-board cw-cross"
          style={{ gridTemplateColumns: `repeat(${grid.cols}, minmax(0, 1fr))`, maxWidth: `${grid.cols * 2.5}rem` }}
        >
          {!done && (
            <input
              ref={inputRef}
              aria-label={active ? `${clueLabel(active)}, ${position}/${active.word.length}` : meta.title}
              className="cw-capture"
              style={{ gridRow: (sel?.r ?? 0) + 1, gridColumn: (sel?.c ?? 0) + 1 }}
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              onKeyDown={onKey}
              onChange={(e) => {
                const ch = e.target.value.slice(-1);
                if (ch && /\p{L}/u.test(ch)) write(ch);
                e.target.value = "";
              }}
              autoFocus
            />
          )}
          {grid.letters.map((row, r) =>
            row.map((L, c) => {
              if (!L) return null;
              const k = key(r, c);
              const v = typed[k] ?? "";
              const isSel = !done && sel?.r === r && sel?.c === c;
              const wrong = checked && !!v && !same(v, L);
              const shown = done ? L : v;
              const n = grid.nums[r][c];
              return (
                <button
                  key={k}
                  type="button"
                  disabled={done}
                  tabIndex={-1}
                  onClick={() => select(r, c)}
                  className="cw-cell"
                  aria-label={`${r + 1}:${c + 1}, ${shown || t.fill.placeholder}`}
                  aria-current={isSel}
                  data-state={done ? "right" : wrong ? "wrong" : revealed.has(k) ? "hint" : activeCells.has(k) ? "active" : undefined}
                  style={{ gridRow: r + 1, gridColumn: c + 1 }}
                >
                  {n !== null && <small style={{ color: questionColor(n) }}>{n}</small>}
                  <span className={shown && !done ? "fx-pop" : undefined}>{shown}</span>
                </button>
              );
            }),
          )}
        </div>
      </div>
      <div className="cw-side" ref={done && !gaveUp && !showResults && last ? revealWordFinish : undefined}>
        {last && !gaveUp && !showResults && (
          <AnswerFeedback key={last.n} kind="correct" note={done ? t.cross.allRight : last.entry.word} explanation={last.entry.explanation} seed={`${last.n}-${last.entry.word}`} showWhyOnCorrect />
        )}
        {checked && !done && (
          <AnswerFeedback
            key={`check-${checks}`}
            kind="wrong"
            note={t.cross.wrongCells}
            seed={`check-${checks}`}
            compact
          />
        )}
        {!showResults && (
          <div className="cw-actions">
            <button type="button" onClick={check} disabled={done} className="btn-bouncy btn-primary btn-lg">
              {t.cross.check}
            </button>
            <button type="button" onClick={reveal} disabled={done || hints <= 0 || !sel || revealed.has(key(sel.r, sel.c))} className="btn-bouncy btn-secondary btn-lg disabled:opacity-40">
              {t.cross.reveal} ({hints})
            </button>
            <button type="button" onClick={giveUp} disabled={done} className="btn-bouncy btn-secondary btn-lg">
              {t.cross.giveUp}
            </button>
          </div>
        )}
        {clueList("across")}
        {clueList("down")}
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
        { label: t.solved, value: `${solvedCount}/${entries.length}` },
        { label: t.cross.hintsLeft, value: String(hints) },
      ]}
    >
      {showResults ? (
        <FinishCard
          t={t}
          outcome={gaveUp ? "lost" : undefined}
          xp={gaveUp ? 5 : xpFor(10 + entries.length * 3, usedHints + Math.max(0, checks - 1), entries.length)}
          seconds={timer.seconds}
          stats={[
            { label: t.solved, value: `${solvedCount}/${entries.length}` },
            { label: t.cross.hintsLeft, value: String(hints) },
          ]}
          results={results}
          questions={questions}
          onAgain={restart}
          backHref={backHref}
        >
          <details className="game-result-review" open>
            <summary>{meta.title}</summary>
            {board}
          </details>
        </FinishCard>
      ) : board}
    </GameFrame>
  );
}
