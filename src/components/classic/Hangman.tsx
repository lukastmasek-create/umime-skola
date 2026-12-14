"use client";

import { AnswerFeedback } from "@/components/arena/AnswerFeedback";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ClassicText } from "@/i18n/classic";
import { formatTime, stripDiacritics, toHangman } from "@/lib/classic-games";
import type { GameQuestion } from "@/i18n/game";
import { FinishCard, GameFrame, useClassicFinish, useTimer, xpFor, type AnswerResult } from "./shared";
import { revealWordFinish } from "./reveal-word-finish";
import "./classic-words.css";

const ROUNDS = 5;
const MAX_WRONG = 6;
const ALPHABET = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

const base = (ch: string) => stripDiacritics(ch).toLocaleUpperCase("cs");
const isLetter = (ch: string) => /\p{L}/u.test(ch);

function Gallows({ wrong }: { wrong: number }) {
  const part = "stroke-[var(--foreground)]";
  return (
    <svg viewBox="0 0 120 130" className="cw-gallows" fill="none" strokeWidth="4" strokeLinecap="round" aria-hidden>
      <path d="M10 124H70M30 124V12H85V28" className="stroke-[var(--faint)]" />
      {wrong > 0 && <circle cx="85" cy="40" r="12" className={part} />}
      {wrong > 1 && <path d="M85 52V84" className={part} />}
      {wrong > 2 && <path d="M85 60L68 74" className={part} />}
      {wrong > 3 && <path d="M85 60L102 74" className={part} />}
      {wrong > 4 && <path d="M85 84L70 108" className={part} />}
      {wrong > 5 && <path d="M85 84L100 108" className={part} />}
    </svg>
  );
}

export function Hangman({ t, questions, backHref }: { t: ClassicText; questions: GameQuestion[]; backHref: string }) {
  const [round, setRound] = useState(0);
  const items = useMemo(() => toHangman(questions, ROUNDS), [questions, round]); // eslint-disable-line react-hooks/exhaustive-deps

  const [index, setIndex] = useState(0);
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const [results, setResults] = useState<AnswerResult[]>([]);
  const [totalWrong, setTotalWrong] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [over, setOver] = useState(false);

  const item = items[index];
  const answerLetters = item ? [...item.answer] : [];
  const wrongLetters = item ? [...guessed].filter((g) => !answerLetters.some((ch) => base(ch) === g)) : [];
  const wrong = wrongLetters.length;
  const won = !!item && answerLetters.every((ch) => !isLetter(ch) || guessed.has(base(ch)));
  const lost = wrong >= MAX_WRONG;
  const roundDone = won || lost;
  const finished = over;
  const finalAnswer = roundDone && index === items.length - 1;
  const { phase: finishPhase, showResults } = useClassicFinish(finished, false);
  const { seconds, reset } = useTimer(items.length > 0 && !finished && !finalAnswer);

  const guess = useCallback(
    (letter: string) => {
      if (!item || roundDone || guessed.has(letter)) return;
      const next = new Set(guessed).add(letter);
      setGuessed(next);
      const wrongNow = [...next].filter((g) => !answerLetters.some((ch) => base(ch) === g)).length;
      const solvedNow = answerLetters.every((ch) => !isLetter(ch) || next.has(base(ch)));
      if (solvedNow || wrongNow >= MAX_WRONG) {
        setTotalWrong((n) => n + wrongNow);
        if (solvedNow) setSolvedCount((n) => n + 1);
        if (item.id) setResults((r) => [...r, { id: item.id as string, correct: solvedNow }]);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [item, roundDone, guessed],
  );

  // Fyzická klávesnice (písmena s diakritikou se berou jako základní písmeno).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest("input,textarea,select,[contenteditable],dialog")) return;
      const k = base(e.key);
      if (k.length === 1 && ALPHABET.includes(k)) guess(k);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [guess]);

  if (items.length < 3) return <p className="card p-6">{t.noData}</p>;

  function next() {
    if (finished) return;
    if (index + 1 >= items.length) {
      setOver(true);
      return;
    }
    setIndex((i) => i + 1);
    setGuessed(new Set());
  }

  function restart() {
    setRound((n) => n + 1);
    setIndex(0);
    setGuessed(new Set());
    setResults([]);
    setTotalWrong(0);
    setSolvedCount(0);
    setOver(false);
    reset();
  }

  const meta = t.games.sibenice;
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
        { label: t.solved, value: String(solvedCount) },
      ]}
    >
      {showResults ? (
        <FinishCard
          t={t}
          xp={xpFor(25, totalWrong, items.length * 3)}
          seconds={seconds}
          stats={[
            { label: t.solved, value: `${solvedCount}/${items.length}` },
            { label: t.mistakes, value: String(totalWrong) },
          ]}
          results={results}
          questions={questions}
          onAgain={restart}
          backHref={backHref}
        />
      ) : (
        <div className="card cw-round">
          <p className="cw-prompt">{item.prompt}</p>
          <div className="cw-hangman">
            <Gallows wrong={wrong} />
            <p className="cw-lives" aria-live="polite">
              <span>{t.triesLeft}</span>
              <strong className="cw-count" data-low={MAX_WRONG - wrong <= 2}>{MAX_WRONG - wrong}</strong>
              {wrongLetters.length > 0 && <span className="cw-misses">× {wrongLetters.join(" ")}</span>}
            </p>
            <div className="cw-answer" aria-live="polite" aria-label={roundDone ? item.answer : undefined}>
              {item.answer.split(" ").map((word, wi) => (
                <span key={wi} className="cw-word">
                  {[...word].map((ch, ci) => {
                    const shown = !isLetter(ch) || guessed.has(base(ch)) || roundDone;
                    const missedLetter = roundDone && isLetter(ch) && !guessed.has(base(ch));
                    return (
                      <span
                        key={ci}
                        className={shown && !missedLetter && isLetter(ch) ? "cw-letter fx-pop" : "cw-letter"}
                        data-state={missedLetter ? "wrong" : shown ? "right" : undefined}
                      >
                        {shown ? ch.toLocaleUpperCase("cs") : ""}
                      </span>
                    );
                  })}
                </span>
              ))}
            </div>
          </div>

          {roundDone ? (
            <div className="flex flex-col items-start gap-3" ref={finalAnswer && won ? revealWordFinish : undefined}>
              <AnswerFeedback
                kind={won ? "correct" : "wrong"}
                answer={item.answer}
                explanation={item.explanation}
                seed={`${index}-${item.answer}`}
                showWhyOnCorrect
              />
              <button type="button" onClick={next} disabled={finished} className="btn-bouncy btn-primary btn-lg">
                {index + 1 >= items.length ? t.finish : t.nextRound}
              </button>
            </div>
          ) : (
            <div className="cw-keys">
              {ALPHABET.map((l) => {
                const used = guessed.has(l);
                const hit = used && answerLetters.some((ch) => base(ch) === l);
                return (
                  <button
                    key={l}
                    type="button"
                    disabled={used}
                    onClick={() => guess(l)}
                    className={used && !hit ? "cw-tile fx-shake" : "cw-tile"}
                    data-state={used ? (hit ? "right" : "wrong") : undefined}
                  >
                    {l}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </GameFrame>
  );
}
