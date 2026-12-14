"use client";

import { useMemo, useState } from "react";
import type { ClassicText } from "@/i18n/classic";
import { formatTime, shuffle, shuffleQuestion, type Shuffled } from "@/lib/classic-games";
import type { GameQuestion } from "@/i18n/game";
import { FinishCard, GameFrame, useClassicFinish, useTimer, xpFor, type AnswerResult } from "./shared";
import { QuestionCard } from "./QuestionCard";
import { questionColor } from "./question-color";
import { useQuizAdvance, useQuizPrompt } from "./QuizPlay";

const LADDER = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000];
const SAFE = [3, 6]; // jistý bod po 3. a 6. správně zodpovězené otázce

// Use the ladder position, not the deck offset: skipping keeps the same step.
function StepBadge({ step, decorative }: { step: number; decorative?: boolean }) {
  return <span className="quiz-step" aria-hidden={decorative} style={{ color: questionColor(step) }}>{step}</span>;
}

// Hlas publika: správná odpověď má obvykle převahu, na těžších otázkách menší.
function audience(q: Shuffled, level: number, hidden: number[]): number[] {
  const strength = Math.max(0.35, 0.85 - level * 0.05);
  const live = q.options.map((_, i) => i).filter((i) => !hidden.includes(i));
  const raw = live.map((i) => (i === q.correct ? strength : (1 - strength) * Math.random() + 0.02));
  const total = raw.reduce((a, b) => a + b, 0);
  const votes = q.options.map(() => 0);
  live.forEach((i, k) => {
    votes[i] = Math.round((raw[k] / total) * 100);
  });
  return votes;
}

export function Millionaire({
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
  const steps = difficulty <= 2 ? 8 : 10;
  const ladder = LADDER.slice(LADDER.length - steps);
  const safe = SAFE;
  const [round, setRound] = useState(0);
  const deck = useMemo(() => shuffle(questions).map(shuffleQuestion), [questions, round]); // eslint-disable-line react-hooks/exhaustive-deps

  const [level, setLevel] = useState(0);
  const [offset, setOffset] = useState(0); // kolik otázek z balíčku už padlo (kvůli přeskočení)
  const [picked, setPicked] = useState<number | null>(null);
  const [hidden, setHidden] = useState<number[]>([]);
  const [votes, setVotes] = useState<number[] | undefined>();
  const [used, setUsed] = useState({ fifty: false, aud: false, skip: false });
  const [end, setEnd] = useState<null | { kind: "lost" | "won" | "took"; points: number }>(null);
  const [results, setResults] = useState<AnswerResult[]>([]);

  const q = deck[level + offset];
  const { prompt, rememberFocus } = useQuizPrompt(level, used);
  const advanceAfterFeedback = useQuizAdvance(!end);
  // The answer already stays revealed for 1.2 s. Only the board exit remains.
  const { phase: finishPhase, showResults } = useClassicFinish(end !== null, false);
  const locked = picked !== null || end !== null;
  const winningPick = level + 1 === steps && picked !== null && picked === q?.correct;
  const { seconds, reset } = useTimer(deck.length > steps && !end && !winningPick);

  if (deck.length < steps + 1) return <p className="card p-6">{t.noData}</p>;

  const pointsNow = level > 0 ? ladder[level - 1] : 0;
  const lastSafe = [...safe].reverse().find((s) => s <= level);
  const safePoints = lastSafe ? ladder[lastSafe - 1] : 0;

  function record(correct: boolean) {
    if (q?.id) setResults((r) => [...r, { id: q.id as string, correct }]);
  }

  function pick(i: number) {
    if (locked || !q) return;
    rememberFocus();
    setPicked(i);
    const ok = i === q.correct;
    record(ok);
    advanceAfterFeedback(() => {
      if (!ok) {
        setEnd({ kind: "lost", points: safePoints });
        return;
      }
      if (level + 1 >= steps) {
        setEnd({ kind: "won", points: ladder[steps - 1] });
        return;
      }
      setLevel((l) => l + 1);
      setPicked(null);
      setHidden([]);
      setVotes(undefined);
    }, 1200);
  }

  function fifty() {
    if (used.fifty || locked || !q) return;
    rememberFocus();
    const wrong = q.options.map((_, i) => i).filter((i) => i !== q.correct);
    setHidden(shuffle(wrong).slice(0, 2));
    setVotes(undefined);
    setUsed((u) => ({ ...u, fifty: true }));
  }
  function ask() {
    if (used.aud || locked || !q) return;
    rememberFocus();
    setVotes(audience(q, level, hidden));
    setUsed((u) => ({ ...u, aud: true }));
  }
  function skip() {
    if (used.skip || locked) return;
    rememberFocus();
    setOffset((o) => o + 1);
    setHidden([]);
    setVotes(undefined);
    setUsed((u) => ({ ...u, skip: true }));
  }

  function restart() {
    setRound((n) => n + 1);
    setLevel(0);
    setOffset(0);
    setPicked(null);
    setHidden([]);
    setVotes(undefined);
    setUsed({ fifty: false, aud: false, skip: false });
    setEnd(null);
    setResults([]);
    reset();
  }

  const meta = t.games.milionar;
  const reachedPoints = end?.points ?? 0;
  const mistakes = results.filter((r) => !r.correct).length;
  const cleared = end?.kind === "won" ? steps : level;

  return (
    <GameFrame
      finishPhase={finishPhase}
      title={meta.title}
      intro={meta.intro}
      backHref={backHref}
      backLabel={t.back}
      stats={[
        { label: t.time, value: formatTime(seconds) },
        { label: t.mil.question, value: `${Math.min(level + 1, steps)}/${steps}` },
        { label: t.quiz.score, value: `${end ? end.points : pointsNow} ${t.mil.points}` },
      ]}
    >
      {showResults && end ? (
        <FinishCard
          t={t}
          xp={xpFor(30, mistakes * 2, Math.max(1, cleared || 1))}
          seconds={seconds}
          stats={[
            { label: t.mil.reached, value: `${cleared}/${steps}` },
            { label: end.kind === "won" ? t.mil.won : t.mil.takeHome, value: `${reachedPoints} ${t.mil.points}` },
          ]}
          results={results}
          questions={questions}
          onAgain={restart}
          backHref={backHref}
          outcome={end.kind === "lost" ? "lost" : end.kind === "won" ? "won" : undefined}
        >
          {end.kind === "lost" && q && (
            <div className="w-full rounded-xl bg-[var(--surface-muted)] p-4 text-sm">
              <p className="font-semibold">
                {t.mil.lost} {reachedPoints} {t.mil.points}
              </p>
              <p className="mt-1">
                {q.prompt} → <span className="font-bold text-[var(--brand-600)]">{q.options[q.correct]}</span>
              </p>
              <p className="text-xs text-[var(--muted)]">{q.explanation}</p>
            </div>
          )}
        </FinishCard>
      ) : (
        <div className="quiz-ascent">
          <div className="card classic-quiz">
            <div className="quiz-tools" role="group" aria-label={t.scramble.hint}>
              <button type="button" onClick={fifty} disabled={used.fifty || locked} data-used={used.fifty}>
                {t.mil.fifty}
              </button>
              <button type="button" onClick={ask} disabled={used.aud || locked} data-used={used.aud}>
                {t.mil.audience}
              </button>
              <button type="button" onClick={skip} disabled={used.skip || locked} data-used={used.skip}>
                {t.mil.skip}
              </button>
            </div>
            {q && (
              <QuestionCard
                q={q} promptRef={prompt} picked={picked} hidden={hidden} onPick={pick} votes={votes} disabled={locked}
                promptBadge={<StepBadge step={level + 1} decorative />}
              />
            )}
            <div className="quiz-bank">
              <span>{t.mil.safe}: <strong>{safePoints}</strong></span>
              {level > 0 && (
                <button
                  type="button"
                  onClick={() => setEnd({ kind: "took", points: pointsNow })}
                  disabled={locked}
                >
                  {t.mil.take} ({pointsNow})
                </button>
              )}
            </div>
          </div>
          <ol className="quiz-ladder" aria-label={t.quiz.score}>
            {ladder.map((amount, i) => {
              const isNow = i === level;
              const isSafe = safe.includes(i + 1);
              return (
                <li
                  key={amount}
                  aria-current={isNow ? "step" : undefined}
                  data-cleared={i < level}
                >
                  <StepBadge step={i + 1} />
                  <span>
                    {amount}
                    {isSafe && <span className="quiz-lock" role="img" aria-label={t.mil.safe} title={t.mil.safe} />}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </GameFrame>
  );
}
