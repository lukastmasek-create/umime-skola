"use client";

import { useEffect, useRef, useState } from "react";
import { getClassicText } from "@/i18n/classic";
import type { Locale } from "@/i18n/config";
import type { GameQuestion } from "@/i18n/game";
import { getGamesUiText } from "@/i18n/games-meta";
import { readBest, type Best } from "@/lib/game-best";
import { GAMES, type ArenaTone, type ClassicSlug } from "@/lib/games";
import { Bingo } from "./classic/Bingo";
import { Blitz } from "./classic/Blitz";
import { Crossword } from "./classic/Crossword";
import { DressUp } from "./classic/DressUp";
import { Fill } from "./classic/Fill";
import { Hangman } from "./classic/Hangman";
import { Matching } from "./classic/Matching";
import { Memory } from "./classic/Memory";
import { Millionaire } from "./classic/Millionaire";
import { Ordering } from "./classic/Ordering";
import { Scramble } from "./classic/Scramble";
import { Defense } from "./classic/Defense";
import { Sorting } from "./classic/Sorting";
import { TicTacToe } from "./classic/TicTacToe";
import { Treasure } from "./classic/Treasure";
import { TrueFalse } from "./classic/TrueFalse";
import { WordSearch } from "./classic/WordSearch";
import { ClassicControls, ClassicGoal, ClassicSessionContext } from "./classic/shared";
import { GameLife } from "./arena/GameLife";
import { CompanionMotionControl } from "./CourseCompanion";
import "./classic/classic-guides.css";

// Give related games a deliberate palette, independent of catalog ordering.
const CLASSIC_TONES: Record<ClassicSlug, ArenaTone> = {
  osmismerka: "streak", krizovka: "streak",
  sibenice: "quiz", doplnovani: "quiz", presmycky: "quiz", pravda: "quiz",
  spojovani: "teams", pexeso: "teams", trideni: "teams", razeni: "teams", piskvorky: "teams",
  milionar: "gold", poklad: "gold", bingo: "gold",
  blesk: "race", obrana: "survival", oblekani: "teams",
};

// Klasické hry nad otázkami kurzu. Nejdřív jednotná úvodní obrazovka (jak hrát, rekord, start),
// pak samotná hra. Míchání je náhodné, proto se vykresluje jen v prohlížeči.
export function ClassicGameInner({
  locale,
  game,
  questions,
  difficulty,
  courseSlug,
  backHref,
  backLabel,
}: {
  locale: Locale;
  game: ClassicSlug;
  questions: GameQuestion[];
  difficulty: number;
  courseSlug: string;
  backHref: string;
  backLabel?: string;
}) {
  const t = getClassicText(locale);
  const ui = getGamesUiText(locale);
  const meta = t.games[game];
  const emoji = GAMES.find((g) => g.slug === game)?.emoji ?? "🎮";
  const guideHeading = useRef<HTMLHeadingElement>(null);
  const [started, setStarted] = useState(false);
  const [best, setBest] = useState<Best | null>(null);

  useEffect(() => {
    setBest(readBest(game, courseSlug, difficulty)); // eslint-disable-line react-hooks/set-state-in-effect
  }, [game, courseSlug, difficulty]);

  useEffect(() => {
    if (started) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.repeat || e.isComposing || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      // Leave links, forms, dialogs and the fullscreen toolbar to their own keyboard handlers.
      if (e.target !== document.body && e.target !== document.documentElement) return;
      e.preventDefault();
      setStarted(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [started]);

  if (!started) {
    return (
      <GameLife tone={CLASSIC_TONES[game]} emoji={emoji} className="fs-classic classic-guide-stage" contentClassName="classic-guide-setup">
        <div className="classic-guide-title">
          <h1>{meta.title}</h1>
          {best && (
            <p className="classic-guide-record">
              {ui.bestSoFar}: <strong>{"★".repeat(best.stars) || "–"}</strong>
            </p>
          )}
        </div>
        <section className="game-instructions classic-guide-goal">
          <h2>{ui.howTo}</h2>
          <p><ClassicGoal locale={locale} intro={meta.intro} /></p>
        </section>
        <div className="classic-guide-actions">
          <button type="button" aria-keyshortcuts="Enter" onClick={() => setStarted(true)} className="arena-btn self-start classic-guide-start">
            {ui.start}
            <kbd aria-hidden="true">Enter</kbd>
          </button>
          <ClassicControls label={t.controlsLabel} controls={t.controls[game]}>
            <CompanionMotionControl locale={locale} />
          </ClassicControls>
        </div>
      </GameLife>
    );
  }

  return (
    <ClassicSessionContext.Provider value={{
      game, locale, pool: questions, course: courseSlug, level: difficulty,
      newBestLabel: ui.newBest, bestLabel: ui.bestSoFar,
      controlsLabel: t.controlsLabel, controls: t.controls[game], guideHeading,
    }}>
      <GameLife tone={CLASSIC_TONES[game]} emoji={emoji} started className="classic-guide-stage">
        <ClassicGameBody t={backLabel ? { ...t, back: `← ${backLabel}` } : t} game={game} questions={questions} difficulty={difficulty} backHref={backHref} />
      </GameLife>
    </ClassicSessionContext.Provider>
  );
}

function ClassicGameBody({
  t,
  game,
  questions,
  difficulty,
  backHref,
}: {
  t: ReturnType<typeof getClassicText>;
  game: ClassicSlug;
  questions: GameQuestion[];
  difficulty: number;
  backHref: string;
}) {
  switch (game) {
    case "osmismerka":
      return <WordSearch t={t} questions={questions} difficulty={difficulty} backHref={backHref} />;
    case "spojovani":
      return <Matching t={t} questions={questions} backHref={backHref} />;
    case "pexeso":
      return <Memory t={t} questions={questions} difficulty={difficulty} backHref={backHref} />;
    case "sibenice":
      return <Hangman t={t} questions={questions} backHref={backHref} />;
    case "trideni":
      return <Sorting t={t} questions={questions} difficulty={difficulty} backHref={backHref} />;
    case "doplnovani":
      return <Fill t={t} questions={questions} difficulty={difficulty} backHref={backHref} />;
    case "milionar":
      return <Millionaire t={t} questions={questions} difficulty={difficulty} backHref={backHref} />;
    case "presmycky":
      return <Scramble t={t} questions={questions} backHref={backHref} />;
    case "blesk":
      return <Blitz t={t} questions={questions} difficulty={difficulty} backHref={backHref} />;
    case "poklad":
      return <Treasure t={t} questions={questions} difficulty={difficulty} backHref={backHref} />;
    case "oblekani":
      return <DressUp t={t} questions={questions} backHref={backHref} />;
    case "obrana":
      return <Defense t={t} questions={questions} backHref={backHref} />;
    case "krizovka":
      return <Crossword t={t} questions={questions} difficulty={difficulty} backHref={backHref} />;
    case "pravda":
      return <TrueFalse t={t} questions={questions} difficulty={difficulty} backHref={backHref} />;
    case "piskvorky":
      return <TicTacToe t={t} questions={questions} difficulty={difficulty} backHref={backHref} />;
    case "bingo":
      return <Bingo t={t} questions={questions} difficulty={difficulty} backHref={backHref} />;
    case "razeni":
      return <Ordering t={t} questions={questions} backHref={backHref} />;
  }
}
