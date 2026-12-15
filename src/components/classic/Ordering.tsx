"use client";

import { AnswerFeedback } from "@/components/arena/AnswerFeedback";
import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ClassicText } from "@/i18n/classic";
import type { GameQuestion } from "@/i18n/game";
import { formatTime, shuffle } from "@/lib/classic-games";
import { prefersReducedMotion } from "@/lib/motion";
import { pairHints } from "@/i18n/classic-pairs";
import { ClassicSessionContext, FinishCard, GameFrame, useClassicFinish, useTimer, xpFor } from "./shared";
import { animateTileTransfer } from "./tile-transfer";
import "./classic-pairs.css";

const ROUNDS = 5;

// Položka kola: `id` je správná pozice (0 = první), `text` je to, co hráč vidí.
type Tile = { id: number; text: string };

// Zamíchá položky tak, aby nebyly ve správném pořadí (u dvou a víc položek).
function mixTiles(answer: readonly string[]): Tile[] {
  const tiles = answer.map((text, id) => ({ id, text }));
  const mixed = shuffle(tiles);
  return mixed.every((tile, i) => tile.id === i) ? [...mixed].reverse() : mixed;
}

// Seřaď: v každém kole se položky ukážou zamíchané a hráč na ně klepá od první po poslední.
// Správný klik položku zařadí, špatný se počítá jako chyba. Klávesy 1–4 vybírají položky podle pozice.
export function Ordering({ t, questions, backHref }: { t: ClassicText; questions: GameQuestion[]; backHref: string }) {
  const locale = useContext(ClassicSessionContext)?.locale ?? "cs";
  const [deck, setDeck] = useState<GameQuestion[]>(() => shuffle(questions).slice(0, ROUNDS));
  const [index, setIndex] = useState(0);
  const [placed, setPlaced] = useState<number[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);

  const current = deck[index];
  const tiles = useMemo(() => (current ? mixTiles(current.options) : []), [current]);
  const roundDone = !!current && placed.length === current.options.length;
  const finished = roundDone && index === deck.length - 1;
  const { phase: finishPhase, showResults } = useClassicFinish(finished, finished);
  const { seconds, reset } = useTimer(!finished && deck.length > 0);

  const choices = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);
  const track = useRef<HTMLOListElement>(null);
  const transfer = useRef<{ pos: number; from: DOMRect } | null>(null);
  useLayoutEffect(() => {
    const move = transfer.current;
    transfer.current = null;
    if (move) animateTileTransfer(move.from, track.current?.querySelector<HTMLElement>(`[data-order-position="${move.pos}"]`));
    if (moveFocus.current) choices.current?.querySelector("button")?.focus();
    moveFocus.current = false;
  }, [placed, index]);

  function pick(tile: Tile, keyboard: boolean) {
    if (!current || roundDone || placed.includes(tile.id)) return;
    // Stejně popsané dlaždice jsou zaměnitelné, ale spotřebujeme jen tu vybranou.
    if (tile.text === current.options[placed.length]) {
      if (!prefersReducedMotion()) {
        const from = choices.current?.querySelector(`[data-order-tile="${tile.id}"]`)?.getBoundingClientRect();
        if (from) transfer.current = { pos: placed.length, from };
      }
      moveFocus.current = keyboard;
      setWrong(null);
      setPlaced((p) => [...p, tile.id]);
      return;
    }
    setMistakes((m) => m + 1);
    setWrong(tile.id);
    window.setTimeout(() => setWrong(null), 600);
  }

  function nextRound(keyboard: boolean) {
    if (!roundDone || finished) return;
    moveFocus.current = keyboard;
    setIndex((i) => i + 1);
    setPlaced([]);
    setWrong(null);
  }

  function restart() {
    setDeck(shuffle(questions).slice(0, ROUNDS));
    setIndex(0);
    setPlaced([]);
    setMistakes(0);
    setWrong(null);
    reset();
  }

  useEffect(() => {
    if (finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (e.target instanceof Element && e.target.closest("a, summary, dialog, [role=dialog], input, select, textarea, [contenteditable], button:not(.cp-order-choice)")) return;
      if (roundDone && e.code === "Enter") {
        e.preventDefault();
        nextRound(true);
        return;
      }
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= tiles.length) {
        const tile = tiles[n - 1];
        if (tile) pick(tile, true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished, roundDone, tiles, placed, current]);

  const meta = t.games.razeni;
  const stats = [
    { label: t.time, value: formatTime(seconds) },
    { label: t.ordering.round, value: `${Math.min(index + 1, deck.length)}/${deck.length}` },
    { label: t.mistakes, value: String(mistakes) },
  ];

  return (
    <GameFrame finishPhase={finishPhase} title={meta.title} intro={meta.intro} backHref={backHref} backLabel={t.back} stats={stats}>
      {showResults ? (
        <FinishCard t={t} xp={xpFor(20, mistakes, deck.length)} seconds={seconds} stats={[{ label: t.mistakes, value: String(mistakes) }]} results={[]} onAgain={restart} backHref={backHref} />
      ) : current ? (
        <div className="cp-order">
          <p className="cp-prompt">{current.prompt}</p>
          <ol className="cp-track" ref={track}>
            {current.options.map((text, pos) => (
              <li
                key={pos}
                aria-current={pos === placed.length ? "step" : undefined}
                className={pos < placed.length ? "fx-pop" : undefined}
                data-order-position={pos}
                data-state={pos < placed.length ? "done" : undefined}
              >
                <span>{pos + 1}</span>
                {pos < placed.length ? text : pos === placed.length ? "…" : null}
              </li>
            ))}
          </ol>
          {roundDone ? (
            <div className="cp-ordered">
              <AnswerFeedback kind="correct" seed={`${index}-${current.prompt}`} note={t.ordering.done} explanation={current.explanation} showWhyOnCorrect />
              {!finished && (
                <button type="button" onClick={(event) => nextRound(event.detail === 0)} autoFocus className="arena-btn">
                  {t.ordering.next}
                </button>
              )}
            </div>
          ) : (
            <>
              <p className="cp-cue" role="status">{pairHints.order[locale].replace("{n}", String(placed.length + 1))}</p>
              <div className="cp-choices" ref={choices}>
                {tiles.map((tile, position) => placed.includes(tile.id) ? null : (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={(event) => pick(tile, event.detail === 0)}
                    aria-keyshortcuts={String(position + 1)}
                    data-order-tile={tile.id}
                    className={`cp-tile cp-order-choice ${wrong === tile.id ? "fx-shake" : ""}`}
                    data-state={wrong === tile.id ? "wrong" : undefined}
                  >
                    <kbd>{position + 1}</kbd>
                    {tile.text}
                  </button>
                ))}
              </div>
            </>
          )}
          {wrong !== null && <AnswerFeedback key={mistakes} kind="wrong" seed={`${index}-${mistakes}`} note={t.ordering.wrong} compact />}
        </div>
      ) : null}
    </GameFrame>
  );
}
