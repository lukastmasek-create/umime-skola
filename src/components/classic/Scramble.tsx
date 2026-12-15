"use client";

import { AnswerFeedback } from "@/components/arena/AnswerFeedback";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ClassicText } from "@/i18n/classic";
import { formatTime, stripDiacritics, toScrambles } from "@/lib/classic-games";
import type { GameQuestion } from "@/i18n/game";
import { FinishCard, GameFrame, useClassicFinish, useTimer, xpFor, type AnswerResult } from "./shared";
import { prefersReducedMotion } from "@/lib/motion";
import { animateTileTransfer } from "./tile-transfer";
import { revealWordFinish } from "./reveal-word-finish";
import "./classic-words.css";

const ROUNDS = 6;
const base = (ch: string) => stripDiacritics(ch).toLocaleUpperCase("cs");

export function Scramble({ t, questions, backHref }: { t: ClassicText; questions: GameQuestion[]; backHref: string }) {
  const [round, setRound] = useState(0);
  const items = useMemo(() => toScrambles(questions, ROUNDS), [questions, round]); // eslint-disable-line react-hooks/exhaustive-deps

  const [index, setIndex] = useState(0);
  const [placed, setPlacedState] = useState<number[]>([]); // indexy použitých písmen v pořadí
  // Zrcadlo v refu: rychlé psaní nesmí vidět starý stav.
  const placedRef = useRef<number[]>([]);
  const answerRack = useRef<HTMLDivElement>(null);
  const letterRack = useRef<HTMLDivElement>(null);
  const transfer = useRef<{ from: DOMRect; target: "slot" | "tile"; index: number } | null>(null);
  const setPlaced = useCallback((v: number[] | ((p: number[]) => number[])) => {
    const previous = placedRef.current;
    const next = typeof v === "function" ? v(previous) : v;
    transfer.current = null;
    if (Math.abs(next.length - previous.length) === 1 && !prefersReducedMotion()) {
      if (next.length > previous.length && previous.every((tile, i) => tile === next[i])) {
        const from = letterRack.current?.querySelector(`[data-word-tile="${next.at(-1)}"]`)?.getBoundingClientRect();
        if (from) transfer.current = { from, target: "slot", index: next.length - 1 };
      } else if (next.length < previous.length) {
        const removedAt = previous.findIndex((tile) => !next.includes(tile));
        const from = answerRack.current?.querySelector(`[data-word-slot="${removedAt}"]`)?.getBoundingClientRect();
        if (from) transfer.current = { from, target: "tile", index: previous[removedAt] };
      }
    }
    placedRef.current = next;
    setPlacedState(next);
  }, []);
  useLayoutEffect(() => {
    const move = transfer.current;
    transfer.current = null;
    if (!move) return;
    const rack = move.target === "slot" ? answerRack : letterRack;
    animateTileTransfer(move.from, rack.current?.querySelector<HTMLElement>(`[data-word-${move.target}="${move.index}"]`));
  }, [placed]);
  const [state, setState] = useState<"playing" | "wrong" | "right" | "revealed">("playing");
  const [wrongCount, setWrongCount] = useState(0);
  const [hints, setHints] = useState(0);
  const [results, setResults] = useState<AnswerResult[]>([]);
  const [mistakes, setMistakes] = useState(0);

  const item = items[index];
  const [finished, setFinished] = useState(false);
  const finalAnswer = index === items.length - 1 && (state === "right" || state === "revealed");
  const { phase: finishPhase, showResults } = useClassicFinish(finished, false);
  const { seconds, reset } = useTimer(items.length > 0 && !finished && !finalAnswer);

  const advance = useCallback(
    (ok: boolean) => {
      if (!item || finished) return;
      if (item.id) setResults((r) => [...r, { id: item.id as string, correct: ok && wrongCount === 0 && hints === 0 }]);
      // Keep the last word and its feedback in place while the board leaves.
      if (index + 1 === items.length) {
        setFinished(true);
        return;
      }
      setIndex((i) => i + 1);
      setPlaced([]);
      setState("playing");
      setWrongCount(0);
      setHints(0);
    },
    [item, finished, index, items.length, wrongCount, hints, setPlaced],
  );

  // Both a typed solution and a last-letter hint already have a feedback beat.
  useEffect(() => {
    if (finished || (state !== "right" && state !== "wrong")) return;
    const timer = window.setTimeout(() => {
      if (state === "right") advance(true);
      else {
        setPlaced([]);
        setState("playing");
      }
    }, state === "right" ? 1300 : 1000);
    return () => window.clearTimeout(timer);
  }, [finished, state, advance, setPlaced]);

  const place = useCallback(
    (tile: number) => {
      const current = placedRef.current;
      if (!item || state !== "playing" || current.includes(tile)) return;
      const next = [...current, tile];
      setPlaced(next);
      if (next.length === item.word.length) {
        const guess = next.map((k) => item.letters[k]).join("");
        // Písmena s háčky a čárkami se při shodě základního znaku tolerují (na klávesnici se čárka špatně hádá).
        if (stripDiacritics(guess) === stripDiacritics(item.word)) {
          setState("right");
        } else {
          setState("wrong");
          setWrongCount((n) => n + 1);
          setMistakes((n) => n + 1);
        }
      }
    },
    [item, state, setPlaced],
  );

  // Psaní na klávesnici: vezme první volné písmeno stejného znaku (diakritiku nerozlišuje); Backspace vrací.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!item || state !== "playing" || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest("input,textarea,select,[contenteditable],dialog")) return;
      if (e.key === "Backspace") {
        setPlaced((p) => p.slice(0, -1));
        return;
      }
      const k = base(e.key);
      if (k.length !== 1 || !/\p{L}/u.test(k)) return;
      const tile = item.letters.findIndex((l, i) => !placedRef.current.includes(i) && base(l) === k);
      if (tile >= 0) place(tile);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, state, place, setPlaced]);

  if (items.length < 3) return <p className="card p-6">{t.noData}</p>;

  function hint() {
    if (!item || state !== "playing") return;
    // Vrátí všechno a doplní další správné písmeno na jeho místo.
    const correctSoFar = placed.filter((tile, k) => item.letters[tile] === item.word[k]);
    const keep = correctSoFar.length === placed.length ? placed : [];
    const need = item.word[keep.length];
    const tile = item.letters.findIndex((l, i) => !keep.includes(i) && l === need);
    if (tile < 0) return;
    setHints((n) => n + 1);
    const next = [...keep, tile];
    setPlaced(next);
    if (next.length === item.word.length) setState("right");
  }

  function giveUp() {
    if (!item) return;
    setState("revealed");
    setMistakes((n) => n + 1);
  }

  function restart() {
    setRound((n) => n + 1);
    setFinished(false);
    setIndex(0);
    setPlaced([]);
    setState("playing");
    setWrongCount(0);
    setHints(0);
    setResults([]);
    setMistakes(0);
    reset();
  }

  const meta = t.games.presmycky;

  return (
    <GameFrame
      finishPhase={finishPhase}
      title={meta.title}
      intro={meta.intro}
      backHref={backHref}
      backLabel={t.back}
      stats={[
        { label: t.time, value: formatTime(seconds) },
        { label: t.round, value: `${Math.min(index + 1, items.length)}/${items.length}` },
        { label: t.mistakes, value: String(mistakes) },
      ]}
    >
      {showResults ? (
        <FinishCard
          t={t}
          xp={xpFor(25, mistakes + results.filter((r) => !r.correct).length, items.length * 2)}
          seconds={seconds}
          stats={[
            { label: t.solved, value: `${results.filter((r) => r.correct).length}/${items.length}` },
            { label: t.mistakes, value: String(mistakes) },
          ]}
          results={results}
          questions={questions}
          onAgain={restart}
          backHref={backHref}
        />
      ) : (
        <div className="card cw-round" ref={finalAnswer && state === "right" ? revealWordFinish : undefined}>
          <p className="cw-prompt">{item.clue}</p>
          <div className="cw-meter">
            <strong>{t.scramble.placeholder}</strong>
            <span className="cw-count">{state === "revealed" ? item.word.length : placed.length}/{item.word.length}</span>
          </div>
          <div ref={answerRack} className={`cw-keys ${state === "wrong" ? "fx-shake" : state === "right" ? "fx-pop" : ""}`} role="group" aria-label={t.scramble.placeholder}>
            {[...item.word].map((_, k) => {
              const tile = placed[k];
              const shown = state === "revealed" || state === "right" ? item.word[k] : tile !== undefined ? item.letters[tile] : "";
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => state === "playing" && tile !== undefined && setPlaced((p) => p.filter((_, i) => i !== k))}
                  disabled={state !== "playing" || tile === undefined}
                  className={shown && state === "playing" ? "cw-tile cw-slot fx-pop" : "cw-tile cw-slot"}
                  data-word-slot={k}
                  data-state={state === "playing" && placed.length === k ? "next" : state}
                  aria-label={shown ? `${t.scramble.clear}: ${shown}, ${k + 1}` : `${t.fill.placeholder} ${k + 1}`}
                >
                  {shown}
                </button>
              );
            })}
          </div>
          {state === "right" && <AnswerFeedback kind="correct" seed={item.word} compact />}
          {state === "wrong" && <AnswerFeedback kind="wrong" seed={`${item.word}-${wrongCount}`} compact />}
          {state === "revealed" ? (
            <div className="flex w-full flex-col items-center gap-3">
              <AnswerFeedback kind="wrong" answer={item.word} explanation={item.explanation} seed={item.word} />
              <button type="button" onClick={() => advance(false)} disabled={finished} className="btn-bouncy btn-primary px-5 py-2.5">
                {index + 1 >= items.length ? t.finish : t.nextRound}
              </button>
            </div>
          ) : (
            <>
              <div className="cw-keys cw-rack" ref={letterRack}>
                {item.letters.map((l, i) => (
                  <button
                    key={i}
                    type="button"
                    disabled={placed.includes(i) || state !== "playing"}
                    onClick={() => place(i)}
                    className="cw-tile"
                    data-word-tile={i}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <div className="cw-actions">
                <button type="button" onClick={() => setPlaced([])} disabled={placed.length === 0 || state !== "playing"} className="btn-bouncy btn-secondary px-4 py-2 text-sm">
                  {t.scramble.clear}
                </button>
                <button type="button" onClick={hint} disabled={state !== "playing"} className="btn-bouncy btn-secondary px-4 py-2 text-sm">
                  {t.scramble.hint}
                </button>
                <button type="button" onClick={giveUp} disabled={state !== "playing"} className="btn-bouncy btn-secondary px-4 py-2 text-sm">
                  {t.showAnswer}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </GameFrame>
  );
}
