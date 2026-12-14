"use client";

import { AnswerFeedback } from "@/components/arena/AnswerFeedback";
import { useContext, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ClassicText } from "@/i18n/classic";
import { formatTime, shuffle, toPairs } from "@/lib/classic-games";
import type { GameQuestion } from "@/i18n/game";
import { pairHints } from "@/i18n/classic-pairs";
import { ClassicSessionContext, FinishCard, GameFrame, useClassicFinish, useTimer, xpFor, type AnswerResult } from "./shared";
import "./classic-pairs.css";

type Card = { key: string; pair: number; kind: "q" | "a"; text: string };

export function Memory({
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
  const locale = useContext(ClassicSessionContext)?.locale ?? "cs";
  const count = difficulty >= 4 ? 8 : 6;
  const [round, setRound] = useState(0);
  const pairs = useMemo(() => toPairs(questions, count), [questions, count, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const cards = useMemo<Card[]>(
    () =>
      shuffle(
        pairs.flatMap((p, i) => [
          { key: `q${i}`, pair: i, kind: "q" as const, text: p.prompt },
          { key: `a${i}`, pair: i, kind: "a" as const, text: p.answer },
        ]),
      ),
    [pairs],
  );
  const pairIds = useMemo(() => pairs.map((p) => p.id), [pairs]);

  const [open, setOpenState] = useState<number[]>([]);
  // Zrcadlo v refu: dvě rychlá klepnutí za sebou nesmí vidět starý stav.
  const openRef = useRef<number[]>([]);
  const setOpen = (v: number[]) => {
    openRef.current = v;
    setOpenState(v);
  };
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [moves, setMoves] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(new Set());
  const [missed, setMissed] = useState<Set<number>>(new Set());
  const [last, setLast] = useState<{ ok: boolean; pair: number; n: number } | null>(null);
  const locked = useRef(false);
  const total = cards.length / 2;
  const mistakes = missed.size;
  const finished = total > 0 && matched.size === total;
  // Stop counting on the final flip, before the pair settles and the cheer plays.
  const finalFlip = matched.size === total - 1 && open.length === 2 && cards[open[0]].pair === cards[open[1]].pair;
  const { seconds, reset } = useTimer(!finished && !finalFlip && total > 0);
  const { phase: finishPhase, showResults } = useClassicFinish(finished, last?.ok === true);

  // On phones, a tap on the last row can otherwise leave the revealed text off-screen.
  const board = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (finished) {
      const cheer = board.current?.querySelector(".afb-head");
      if (cheer && cheer.getBoundingClientRect().bottom > window.innerHeight) {
        cheer.scrollIntoView({ block: "nearest", behavior: "instant" });
      }
      return;
    }
    const readout = board.current?.querySelector<HTMLElement>(".cp-reveal");
    if (readout?.offsetWidth) readout.scrollIntoView({ block: "nearest" });
  }, [open, finished]);

  if (total < 4) return <p className="card p-6">{t.noData}</p>;

  function flip(i: number) {
    const current = openRef.current;
    if (finished || locked.current || current.includes(i) || matched.has(cards[i].pair) || current.length >= 2) return;
    const next = [...current, i];
    setOpen(next);
    if (next.length < 2) return;
    const [a, b] = next;
    locked.current = true;
    setMoves((m) => m + 1);
    if (cards[a].pair === cards[b].pair) {
      window.setTimeout(() => {
        setMatched((m) => new Set(m).add(cards[a].pair));
        setLast((l) => ({ ok: true, pair: cards[a].pair, n: (l?.n ?? 0) + 1 }));
        setOpen([]);
        locked.current = false;
      }, 450);
      return;
    }
    // Pár, který už jsme viděli a zase netrefili, se počítá jako chyba (jedna za pár, ne za tah).
    const nowSeen = new Set(seen);
    const nowMissed = new Set(missed);
    for (const idx of next) {
      const p = cards[idx].pair;
      if (nowSeen.has(p)) nowMissed.add(p);
      nowSeen.add(p);
    }
    // Chyba se ohlásí jen u páru, který už hráč viděl (první odkrytí je normální hledání).
    const repeat = next.find((idx) => nowMissed.has(cards[idx].pair) && !missed.has(cards[idx].pair));
    if (repeat !== undefined) setLast((l) => ({ ok: false, pair: cards[repeat].pair, n: (l?.n ?? 0) + 1 }));
    setSeen(nowSeen);
    setMissed(nowMissed);
    window.setTimeout(() => {
      setOpen([]);
      locked.current = false;
    }, 1000);
  }

  function restart() {
    setRound((n) => n + 1);
    setOpen([]);
    setMatched(new Set());
    setMoves(0);
    setSeen(new Set());
    setMissed(new Set());
    setLast(null);
    locked.current = false;
    reset();
  }

  const results: AnswerResult[] = pairIds.flatMap((id, i) => (id ? [{ id, correct: !missed.has(i) }] : []));
  const meta = t.games.pexeso;
  const first = cards[open[0]];
  const hint = !first ? pairHints.flip : first.kind === "q" ? pairHints.answer : pairHints.question;

  return (
    <GameFrame
      finishPhase={finishPhase}
      title={meta.title}
      intro={meta.intro}
      backHref={backHref}
      backLabel={t.back}
      stats={[
        { label: t.time, value: formatTime(seconds) },
        { label: t.found, value: `${matched.size}/${total}` },
        { label: t.moves, value: String(moves) },
      ]}
    >
      {showResults ? (
        <FinishCard
          t={t}
          xp={xpFor(25, mistakes, total)}
          seconds={seconds}
          stats={[
            { label: t.moves, value: String(moves) },
            { label: t.mistakes, value: String(mistakes) },
          ]}
          results={results}
          questions={questions}
          onAgain={restart}
          backHref={backHref}
        />
      ) : (
        <div className="flex flex-col gap-3" ref={board}>
          <p className="cp-cue" role="status">{finished ? `${t.found}: ${total}/${total}` : hint[locale]}</p>
          <div className="cp-memory">
            {cards.map((c, i) => {
              const isMatched = matched.has(c.pair);
              const faceUp = open.includes(i) || isMatched;
              const kind = c.kind === "q" ? t.tf.question : t.tf.claim;
              const name = `${t.sort.card} ${i + 1}`;
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => flip(i)}
                  aria-label={faceUp ? `${name}, ${kind}: ${c.text}${isMatched ? ", " + t.found : ""}` : name}
                  aria-pressed={faceUp}
                  disabled={finished}
                  aria-disabled={faceUp || open.length === 2}
                  tabIndex={isMatched ? -1 : undefined}
                  className={`cp-tile cp-memory-card ${isMatched && last?.ok && last.pair === c.pair ? "fx-pop" : ""}`}
                  data-state={isMatched ? "done" : faceUp ? c.kind : "back"}
                >
                  {/* Reserve the face's footprint so flipping never moves another tile under a finger. */}
                  <span className="cp-face" aria-hidden>
                    <strong>{isMatched && "✓ "}{kind}</strong>
                    {c.text}
                  </span>
                  <span className="cp-back" aria-hidden>{isMatched ? "✓" : i + 1}</span>
                </button>
              );
            })}
          </div>
          {open.length > 0 && (
            <div className="cp-reveal" aria-hidden>
              {open.map((i) => (
                <p key={i} data-kind={cards[i].kind}>
                  <strong>{i + 1} · {cards[i].kind === "q" ? t.tf.question : t.tf.claim}</strong>
                  {cards[i].text}
                </p>
              ))}
            </div>
          )}
          {last && (
            <AnswerFeedback
              key={last.n}
              kind={last.ok ? "correct" : "wrong"}
              answer={last.ok ? undefined : `${pairs[last.pair]?.prompt} → ${pairs[last.pair]?.answer}`}
              explanation={last.ok ? pairs[last.pair]?.explanation : undefined}
              seed={`${last.n}-${pairs[last.pair]?.answer}`}
              showWhyOnCorrect
              compact={!last.ok}
            />
          )}
        </div>
      )}
    </GameFrame>
  );
}
