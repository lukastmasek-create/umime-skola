"use client";

import { CourseCompanion, useCompanionController } from "@/components/CourseCompanion";
import { ArcadeLandscape } from "@/components/arena/ArcadeLandscape";
import { ArcadeRecall, type ArcadeMistake } from "@/components/arena/ArcadeRecall";
import "@/components/arena/arcade-recall.css";
import "@/components/arena/galaxy-stage.css";
import { AnswerFeedback } from "@/components/arena/AnswerFeedback";
import { Icon } from "@/components/Icon";
import { getAnswerFeedbackText, pickPhrase } from "@/i18n/answer-feedback";
import { arcadeRecall } from "@/i18n/arcade-recall";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Hourglass, RotateCcw } from "lucide-react";
import { ANSWER_LETTERS, GameAnswerList } from "@/components/arena/GameAnswerList";
import { GameResultStat } from "@/components/arena/GameResultStat";
import { SpaceEngine, GAME_HEIGHT, GAME_WIDTH, SPACE_FIRE_COOLDOWN, type EngineConfig } from "@/lib/space-engine";
import { PacmanEngine } from "@/lib/pacman-engine";
import { SnakeEngine } from "@/lib/snake-engine";
import { BreakoutEngine } from "@/lib/breakout-engine";
import { TetrisEngine } from "@/lib/tetris-engine";
import { MoleEngine } from "@/lib/mole-engine";
import { NinjaEngine } from "@/lib/ninja-engine";
import { MinesweeperEngine } from "@/lib/minesweeper-engine";
import type { HeldKey } from "@/lib/arcade-base";
import { GAME_ARENA_TONE, GAMES, runLength, type GameSlug } from "@/lib/games";
import { readBest, saveBest, starsFor, type Best } from "@/lib/game-best";
import { getGamesUiText } from "@/i18n/games-meta";
import { getArcadeText, isArcadeSlug } from "@/i18n/arcade";
import { getGameText, type GameQuestion, type GameText } from "@/i18n/game";
import { DailyRecap } from "@/components/DailyChallenges";
import { CompletionJourney } from "@/components/CompletionJourney";
import type { Locale } from "@/i18n/config";
import { isMuted, setMuted, sfx, unlockAudio } from "@/lib/game-fx";
import { useExitPresence } from "@/lib/use-exit-presence";
import { rememberSeenRound } from "@/lib/game-rotation-client";

type QuizEngine = {
  destroy(): void;
  setRunning(running: boolean): void;
  setInput(input: Partial<Record<HeldKey, boolean>>): void;
  loadQuestion(options: string[], correctIndex: number, config: EngineConfig, prompt?: string): void;
  popText(text: string, color?: string): void;
  // Vyřadí špatné odpovědi z hry (nápověda 50:50); hra je z plátna odstraní.
  setHint?(eliminated: number[]): void;
  // Obrana galaxie: loď sama doletí k vybrané odpovědi a vystřelí.
  lockTarget?(index: number): void;
  // Hledání min: nová mřížka min a dotaz, zda jsou všechna bezpečná políčka odkryta.
  newBoard?(): void;
  isCleared?(): boolean;
};

type Phase = "intro" | "playing" | "explain" | "result";
type UpgradeKey = "fire" | "life" | "slow";
type Upgrades = Record<UpgradeKey, number>;
type Resolved = { kind: "correct" | "wrong" | "missed"; pts?: number };

// Jak dlouho zůstane vysvětlení na obrazovce, než hra sama pokračuje.
const AUTO_CONTINUE_MS = { correct: 4500, other: 7000 };
const BASE_FIRE_COOLDOWN = 0.35;
const WAVE_COUNTDOWN_BEATS = 3;
const WAVE_COUNTDOWN_BEAT_MS = 900;

// Obtížnost: snadná je výchozí. Zpomaluje hru, prodlužuje čas na otázku, přidává životy a nápovědy.
type Difficulty = "easy" | "normal" | "hard";
const DIFFICULTIES: Record<Difficulty, { speed: number; time: number; lives: number; hints: number; mult: number }> = {
  easy: { speed: 0.62, time: 1.7, lives: 5, hints: 3, mult: 1 },
  normal: { speed: 0.85, time: 1.25, lives: 4, hints: 2, mult: 1.5 },
  hard: { speed: 1.05, time: 1, lives: 3, hints: 1, mult: 2 },
};
const DIFFICULTY_KEY = "game:difficulty";
const MAX_UPGRADE_LEVEL = 3;
const COSTS: Record<UpgradeKey, number[]> = {
  fire: [50, 100, 200],
  life: [80, 160, 320],
  slow: [60, 120, 240],
};
const EMPTY_UPGRADES: Upgrades = { fire: 0, life: 0, slow: 0 };

// Ovládací tlačítka na telefonu u retro her: které klávesy hra používá a jak se jmenují.
type PadSpec = { keys: HeldKey[]; up?: string; down?: string; wide?: boolean };
const PADS: Partial<Record<GameSlug, PadSpec>> = {
  "pac-man": { keys: ["left", "right", "up", "down"] },
  snake: { keys: ["left", "right", "up", "down"] },
  breakout: { keys: ["left", "right", "fire"] },
  tetris: { keys: ["left", "right", "up", "down", "fire"], up: "⟳", down: "▼", wide: true },
  mole: { keys: ["left", "right", "fire"] },
  ninja: { keys: ["left", "right", "up", "down", "fire"] },
};

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareRun(questions: GameQuestion[], count: number): GameQuestion[] {
  return shuffle(questions)
    .slice(0, count)
    .map((q) => {
      const order = shuffle([0, 1, 2, 3]);
      return {
        ...q,
        options: order.map((i) => q.options[i]) as GameQuestion["options"],
        correctIndex: order.indexOf(q.correctIndex),
      };
    });
}

function HoldButton({
  onHold,
  className,
  label,
  children,
}: {
  onHold: (down: boolean) => void;
  className: string;
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onPointerDown={() => onHold(true)}
      onPointerUp={() => onHold(false)}
      onPointerLeave={() => onHold(false)}
      onPointerCancel={() => onHold(false)}
      className={className}
      aria-label={label}
    >
      {children}
    </button>
  );
}

function ResultStars({ stars }: { stars: number }) {
  return (
    <div className="flex gap-1 text-3xl leading-none" role="img" aria-label={`${stars}/3 ★`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className="finish-star" style={{ animationDelay: `${i * 0.18}s`, opacity: i < stars ? 1 : 0.2, filter: i < stars ? undefined : "grayscale(1)" }} aria-hidden>
          ⭐
        </span>
      ))}
    </div>
  );
}

function DifficultyPicker({ t, value, onChange }: { t: GameText; value: Difficulty; onChange: (d: Difficulty) => void }) {
  const labels: Record<Difficulty, string> = { easy: t.easy, normal: t.normal, hard: t.hard };
  const group = useId();
  const hint = useId();
  return (
    <fieldset className="arcade-difficulty" aria-describedby={hint}>
      <legend>{t.difficulty}</legend>
      <div className="arcade-difficulty-options">
        {(Object.keys(labels) as Difficulty[]).map((d) => (
          <label key={d} data-difficulty={d}>
            <input className="sr-only" type="radio" name={group} value={d} checked={value === d} onChange={() => onChange(d)} />
            <span>{labels[d]}</span>
          </label>
        ))}
      </div>
      <p id={hint} className="arcade-difficulty-hint">{t.difficultyHint[value]}</p>
    </fieldset>
  );
}

function UpgradeShop({
  t,
  coins,
  upgrades,
  onBuy,
}: {
  t: GameText;
  coins: number;
  upgrades: Upgrades;
  onBuy: (key: UpgradeKey) => void;
}) {
  const names: Record<UpgradeKey, string> = {
    fire: t.upgradeFire,
    life: t.upgradeLife,
    slow: t.upgradeSlow,
  };
  const heading = useId();
  return (
    <section className="arcade-upgrade-shop" aria-labelledby={heading}>
      <header className="arcade-upgrade-header">
        <h2 id={heading}>{t.upgrades}</h2>
        <p className="arcade-upgrade-balance">
          <Icon name="hero-mince" size={28} />
          {t.courseCoins} <strong>{coins}</strong>
        </p>
      </header>
      <ul className="arcade-upgrade-list" role="list">
        {(Object.keys(names) as UpgradeKey[]).map((key) => {
          const level = upgrades[key];
          const maxed = level >= MAX_UPGRADE_LEVEL;
          const cost = COSTS[key][level];
          const canBuy = !maxed && coins >= cost;
          return (
            <li key={key} className="arcade-upgrade" data-upgrade={key}>
              <div className="arcade-upgrade-heading">
                <span className="arcade-upgrade-icon" aria-hidden="true">
                  {key === "slow" ? <Hourglass size={26} /> : <Icon name={key === "fire" ? "blesk" : "ocean-heart"} size={44} />}
                </span>
                <h3>{names[key]}</h3>
              </div>
              <div className="arcade-upgrade-rank">
                <span>{t.level} {level}/{MAX_UPGRADE_LEVEL}</span>
                <span className="arcade-upgrade-pips" aria-hidden="true">
                  {Array.from({ length: MAX_UPGRADE_LEVEL }, (_, i) => <span key={i} data-filled={i < level || undefined} />)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onBuy(key)}
                disabled={!canBuy}
                className="course-action btn-bouncy arcade-upgrade-buy"
                data-primary
              >
                {maxed ? t.maxed : `${t.buy} · ${cost}`}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function SpaceQuizGame({
  locale,
  courseSlug,
  courseTitle,
  backHref,
  questions,
  game = "space-invaders",
  level = 3,
}: {
  locale: Locale;
  courseSlug: string;
  courseTitle: string;
  backHref: string;
  questions?: GameQuestion[];
  game?: GameSlug;
  // Obtížnost kurzu 1–5: určuje délku kola.
  level?: number;
}) {
  const companion = useCompanionController();
  const base = getGameText(locale);
  const fbText = getAnswerFeedbackText(locale);
  const ui = getGamesUiText(locale);
  const isGalaxy = game === "space-invaders";
  // Had je nekonečná hra: otázky se opakují, dokud hráč nepřijde o všechny životy.
  const endless = game === "snake";
  // Hledání min: hráč si volí políčko, otázky se berou z kola a po špatné odpovědi přijde další.
  const isMine = game === "minesweeper";
  const arcade = isArcadeSlug(game) ? getArcadeText(game, locale) : null;
  const emoji = GAMES.find((g) => g.slug === game)?.emoji ?? "🎮";
  const pad = PADS[game];
  const t: GameText = arcade
    ? {
        ...base,
        title: arcade.title,
        intro: arcade.intro,
        controls: arcade.controls,
        fire: arcade.action,
        upgradeFire: arcade.upgradeAction,
      }
    : base;
  const storageKey = `game:${courseSlug}`;
  const hasCourseQuestions = !!questions && questions.length > 0;
  const source = hasCourseQuestions ? questions : t.questions;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const arenaRef = useRef<HTMLDivElement>(null);
  const galaxyReadRef = useRef<HTMLDivElement>(null);
  const galaxyLayoutRef = useRef<HTMLDivElement>(null);
  const galaxyOverlayRef = useRef<HTMLDivElement>(null);
  const explainSinceRef = useRef(0);
  const nextStepRef = useRef<() => void>(() => {});
  const engineRef = useRef<QuizEngine | null>(null);
  const handlersRef = useRef<{ onHit: (c: boolean, picked: number) => void; onMiss: () => void; onDamage: () => void; onPick: () => void }>({
    onHit: () => {},
    onMiss: () => {},
    onDamage: () => {},
    onPick: () => {},
  });

  const [difficulty, setDifficultyState] = useState<Difficulty>("easy");
  const [hintsLeft, setHintsLeft] = useState(0);
  const [hintOut, setHintOut] = useState<number[] | null>(null);
  const hintUsedRef = useRef(false);
  // Otázky, u kterých hráč chyboval: na konci se ukážou k zopakování a jde je procvičit.
  const [mistakes, setMistakes] = useState<ArcadeMistake[]>([]);
  const [asked, setAsked] = useState(0);
  const [run, setRun] = useState<GameQuestion[]>([]);
  const [phase, setPhase] = useState<Phase>("intro");
  const [countdown, setCountdown] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(DIFFICULTIES.easy.lives);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const answersRef = useRef<{ id: string; correct: boolean }[]>([]);
  const mineNextRef = useRef(0);
  const finishRef = useRef<(survived: boolean) => void>(() => {});
  const [coins, setCoins] = useState(0);
  const [upgrades, setUpgrades] = useState<Upgrades>(EMPTY_UPGRADES);
  const [resolved, setResolved] = useState<Resolved | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  // Osobní rekord pro tuhle hru, kurz a obtížnost; `newBest` po kole, které ho překonalo.
  const [best, setBest] = useState<Best | null>(null);
  const [newBest, setNewBest] = useState(false);
  const [xpGained, setXpGained] = useState(0);
  const [muted, setMutedState] = useState(false);
  const [paused, setPaused] = useState(false);
  const pausePresence = useExitPresence(paused ? true : null);
  const [autoElapsed, setAutoElapsed] = useState(0);
  const autoElapsedRef = useRef(0);
  const pauseToggleRef = useRef<() => void>(() => {});
  const pausedRef = useRef(false);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setMutedState(isMuted());
    try {
      const d = localStorage.getItem(DIFFICULTY_KEY);
      if (d === "easy" || d === "normal" || d === "hard") setDifficultyState(d);
    } catch {
      // bez uložené obtížnosti zůstane snadná
    }
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const saved = JSON.parse(raw);
        if (typeof saved.coins === "number") setCoins(saved.coins);
        if (saved.upgrades) setUpgrades({ ...EMPTY_UPGRADES, ...saved.upgrades });
      }
    } catch {
      // localStorage unavailable or corrupted — start fresh.
    }
    setBest(readBest(game, courseSlug, level));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [storageKey, game, courseSlug, level]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const callbacks = {
      onHit: (index: number, correct: boolean) => handlersRef.current.onHit(correct, index),
      onMiss: () => handlersRef.current.onMiss(),
      onDamage: () => handlersRef.current.onDamage(),
      onPick: () => handlersRef.current.onPick(),
    };
    const engine: QuizEngine =
      game === "pac-man"
          ? new PacmanEngine(canvas, callbacks)
          : game === "snake"
            ? new SnakeEngine(canvas, callbacks)
            : game === "breakout"
              ? new BreakoutEngine(canvas, callbacks)
              : game === "tetris"
                ? new TetrisEngine(canvas, callbacks)
                : game === "mole"
                  ? new MoleEngine(canvas, callbacks)
                  : game === "ninja"
                    ? new NinjaEngine(canvas, callbacks)
                    : game === "minesweeper"
                      ? new MinesweeperEngine(canvas, callbacks)
                      : new SpaceEngine(canvas, callbacks, galaxyOverlayRef.current);
    engineRef.current = engine;
    // Testovací háček: automatické testy (umime-art/../tests) si přes něj vezmou engine.
    if ((window as unknown as { __QUIZ_TEST__?: boolean }).__QUIZ_TEST__) (window as unknown as { __quizEngine?: QuizEngine }).__quizEngine = engine;
    engine.loadQuestion([...ANSWER_LETTERS], 0, {
      fireCooldown: game === "space-invaders" ? SPACE_FIRE_COOLDOWN : BASE_FIRE_COOLDOWN,
      alienSpeedFactor: 1,
    });
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [game]);

  function persist(nextCoins: number, nextUpgrades: Upgrades) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ coins: nextCoins, upgrades: nextUpgrades }));
    } catch {
      // ignore
    }
  }

  function setDifficulty(d: Difficulty) {
    setDifficultyState(d);
    try {
      localStorage.setItem(DIFFICULTY_KEY, d);
    } catch {
      // ignore
    }
  }

  function useHint() {
    const q = run[qIndex];
    if (phase !== "playing" || paused || !q || hintsLeft <= 0 || hintOut) return;
    const wrong = [0, 1, 2, 3].filter((i) => i !== q.correctIndex && i < q.options.length);
    const out = shuffle(wrong).slice(0, 2);
    hintUsedRef.current = true;
    setHintOut(out);
    setHintsLeft((n) => n - 1);
    engineRef.current?.setHint?.(out);
    sfx("pickup");
    companion.emit("hint");
  }

  function loadQuestion(q: GameQuestion, index: number, total: number) {
    hintUsedRef.current = false;
    setHintOut(null);
    engineRef.current?.loadQuestion(
      [...ANSWER_LETTERS],
      q.correctIndex,
      {
        fireCooldown: (isGalaxy ? SPACE_FIRE_COOLDOWN : BASE_FIRE_COOLDOWN) * (1 - 0.2 * upgrades.fire),
        alienSpeedFactor: (1 - 0.15 * upgrades.slow) * DIFFICULTIES[difficulty].speed,
        timeFactor: DIFFICULTIES[difficulty].time,
        round: index,
        answers: isGalaxy ? q.options : undefined,
        boss: total >= 4 && index === total - 1,
      },
    );
  }

  // Chybná otázka se na konci kola ještě jednou objeví (nejvýš dvakrát za kolo): opakování učí.
  const repeatsLeftRef = useRef(0);
  function noteMistake(q: GameQuestion | undefined, picked?: number) {
    if (!q || mistakes.some((m) => m.prompt === q.prompt)) return;
    const selected = picked !== undefined && picked !== q.correctIndex && q.options[picked] ? picked : undefined;
    setMistakes((list) => (list.some((m) => m.prompt === q.prompt) ? list : [...list, { ...q, picked: selected }]));
    if (!endless && repeatsLeftRef.current > 0) {
      repeatsLeftRef.current -= 1;
      const again = prepareRun([q], 1)[0];
      setRun((r) => [...r, again]);
      setToast(t.repeatLater);
      window.setTimeout(() => setToast((m) => (m === t.repeatLater ? null : m)), 3500);
    }
  }

  function startRun(only?: GameQuestion[]) {
    companion.emit("start");
    setToast(null);
    unlockAudio();
    const pool = only && only.length > 0 ? only : source;
    // Zapamatuje si, které otázky se v tomhle kole objeví. Server díky tomu
    // pošle při příští hře jiné – kola se neopakují, dokud je z čeho brát.
    if (only && only.length > 0) {
      // opakování chybné otázky není nové kolo
    } else if (endless || isMine) {
      // nekonečné režimy si otázky berou pořád dokola, tam rotace nemá smysl
    } else {
      rememberSeenRound(courseSlug, level, pool.map((q) => q.id).filter((id): id is string => !!id));
    }
    const newRun = isMine
      ? Array.from({ length: 6 }, () => prepareRun(pool, pool.length)).flat()
      : endless
      ? Array.from({ length: 6 }, () => prepareRun(pool, pool.length)).flat()
      : prepareRun(pool, Math.min(only && only.length > 0 ? only.length : runLength(level), pool.length));
    setMistakes([]);
    setAsked(0);
    repeatsLeftRef.current = 2;
    setRun(newRun);
    setScore(0);
    setLives(DIFFICULTIES[difficulty].lives + upgrades.life);
    setHintsLeft(DIFFICULTIES[difficulty].hints);
    setCombo(0);
    setBestCombo(0);
    answersRef.current = [];
    setQIndex(0);
    setResolved(null);
    setFlash(null);
    setCompleted(false);
    setXpGained(0);
    if (isMine) {
      // Na začátku je hrací pole prázdné: otázka přijde až po výběru políčka.
      engineRef.current?.newBoard?.();
      mineNextRef.current = 0;
      engineRef.current?.loadQuestion([], 0, { fireCooldown: BASE_FIRE_COOLDOWN, alienSpeedFactor: 1 });
    } else {
      loadQuestion(newRun[0], 0, newRun.length);
    }
    startWave();
  }

  function startWave() {
    engineRef.current?.setRunning(!isGalaxy);
    if (isGalaxy) setCountdown(WAVE_COUNTDOWN_BEATS);
    setPaused(false);
    setPhase("playing");
  }

  async function claimXp(amount: number) {
    if (amount <= 0) return;
    try {
      const res = await fetch("/api/xp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "game", amount }),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.gained > 0) setXpGained(data.gained);
    } catch {
      // not logged in or offline: XP is simply not awarded
    }
  }

  function recordAnswer(id: string | undefined, correct: boolean) {
    companion.emit(correct ? "correct" : "incorrect");
    if (id) answersRef.current.push({ id, correct });
  }

  // Chyby z kola se zapíšou do opakování (hostům se nic neuloží).
  function reportAnswers() {
    if (answersRef.current.length === 0) return;
    fetch("/api/opakovani", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ results: answersRef.current }),
    }).catch(() => {});
    answersRef.current = [];
  }

  function finishRun(survived: boolean) {
    companion.emit(survived ? "complete" : "incorrect");
    reportAnswers();
    // Release the engine's window-level Space/Enter bindings for keyboard review.
    engineRef.current?.setRunning(false);
    engineRef.current?.loadQuestion([], 0, {
      fireCooldown: isGalaxy ? SPACE_FIRE_COOLDOWN : BASE_FIRE_COOLDOWN,
      alienSpeedFactor: 1,
    });
    sfx(survived ? "win" : "lose");
    const comboBonus = bestCombo > 1 ? bestCombo * 3 : 0;
    const nextCoins = coins + score + comboBonus;
    setCoins(nextCoins);
    persist(nextCoins, upgrades);
    claimXp(score + comboBonus);
    if (!endless) {
      const right = Math.max(0, asked - mistakes.length);
      const result = { stars: survived ? starsFor(right, Math.max(1, asked)) : 0, score: score + comboBonus };
      const improved = saveBest(game, courseSlug, level, result);
      setNewBest(improved);
      if (improved) setBest(result);
    } else if (saveBest(game, courseSlug, level, { stars: 0, score: score + comboBonus })) {
      setNewBest(true);
      setBest({ stars: 0, score: score + comboBonus });
    } else setNewBest(false);
    setCompleted(survived);
    setPhase("result");
  }

  // Hledání min: další otázka pro právě vybrané políčko (po výběru i po špatné odpovědi).
  function loadMineQuestion() {
    if (run.length === 0) return;
    const idx = mineNextRef.current % run.length;
    mineNextRef.current += 1;
    setQIndex(idx);
    loadQuestion(run[idx], idx, 0);
  }

  function nextStep() {
    const last = qIndex + 1 >= run.length;
    if (lives <= 0 || last) {
      finishRun(lives > 0);
      return;
    }
    const next = qIndex + 1;
    setQIndex(next);
    setResolved(null);
    loadQuestion(run[next], next, run.length);
    startWave();
  }

  function enterExplain() {
    explainSinceRef.current = Date.now();
    autoElapsedRef.current = 0;
    setAutoElapsed(0);
    setPhase("explain");
  }

  function pauseGame() {
    if (phase === "playing") engineRef.current?.setRunning(false);
    setPaused(true);
  }

  function resumeGame() {
    if (phase === "playing" && countdown === 0) engineRef.current?.setRunning(true);
    setPaused(false);
  }

  function endRunEarly() {
    setPaused(false);
    finishRun(false);
  }

  function buy(key: UpgradeKey) {
    const level = upgrades[key];
    if (level >= MAX_UPGRADE_LEVEL) return;
    const cost = COSTS[key][level];
    if (coins < cost) return;
    const nextUpgrades = { ...upgrades, [key]: level + 1 };
    const nextCoins = coins - cost;
    setUpgrades(nextUpgrades);
    setCoins(nextCoins);
    persist(nextCoins, nextUpgrades);
  }

  useEffect(() => {
    nextStepRef.current = nextStep;
    finishRef.current = finishRun;
    pauseToggleRef.current = () => (paused ? resumeGame() : pauseGame());
    pausedRef.current = paused;
    handlersRef.current = {
      onHit: (correct, picked) => {
        if (isMine) {
          const q = run[qIndex];
          recordAnswer(q?.id, correct);
          setAsked((n) => n + 1);
          if (correct) {
            const pts = Math.round(10 * DIFFICULTIES[difficulty].mult);
            setScore((s) => s + pts);
            setCombo((c) => c + 1);
            setBestCombo((b) => Math.max(b, combo + 1));
            engineRef.current?.popText(`+${pts}`, "#7ee0b0");
            if (engineRef.current?.isCleared?.()) {
              // Všechna bezpečná políčka jsou odkrytá: kolo je vyhrané.
              engineRef.current?.setRunning(false);
              window.setTimeout(() => finishRef.current(true), 700);
            }
            return;
          }
          // Špatná odpověď nic nestojí: přijde další otázka pro stejné políčko.
          noteMistake(q, picked);
          setCombo(0);
          setFlash("❌");
          window.setTimeout(() => setFlash(null), 900);
          loadMineQuestion();
          return;
        }
        recordAnswer(run[qIndex]?.id, correct);
        const earn = () => Math.max(1, Math.round((10 + Math.min(combo, 4) * 5) * DIFFICULTIES[difficulty].mult * (hintUsedRef.current ? 0.5 : 1)));
        if (correct && endless) {
          // Nekonečná hra se nezastavuje: krátká zpráva s vysvětlením a hned další otázka.
          const pts = earn();
          setAsked((n) => n + 1);
          setScore((s) => s + pts);
          setCombo((c) => c + 1);
          setBestCombo((b) => Math.max(b, combo + 1));
          engineRef.current?.popText(combo > 0 ? `+${pts}  🔥×${combo + 1}` : `+${pts}`, "#7ee0b0");
          const q = run[qIndex];
          setToast(`${pickPhrase(fbText.cheers, q.id ?? q.prompt)} +${pts} · ${q.options[q.correctIndex]} – ${q.explanation}`);
          window.setTimeout(() => setToast(null), 5000);
          window.setTimeout(() => nextStepRef.current(), 700);
          return;
        }
        if (correct) {
          const pts = earn();
          setAsked((n) => n + 1);
          setScore((s) => s + pts);
          setCombo((c) => c + 1);
          setBestCombo((b) => Math.max(b, combo + 1));
          setResolved({ kind: "correct", pts });
          engineRef.current?.popText(combo > 0 ? `+${pts}  🔥×${combo + 1}` : `+${pts}`, "#7ee0b0");
          enterExplain();
          return;
        }
        noteMistake(run[qIndex], picked);
        const remaining = lives - 1;
        setLives(remaining);
        setCombo(0);
        if (remaining <= 0) {
          engineRef.current?.setRunning(false);
          setAsked((n) => n + 1);
          setResolved({ kind: "wrong" });
          enterExplain();
        } else {
          setFlash(t.wrongLostLife);
          window.setTimeout(() => setFlash(null), 1200);
        }
      },
      onMiss: () => {
        // Hledání min nemá časový limit, takže timeout nenastane; kdyby ano, nic se nestane.
        if (isMine) return;
        recordAnswer(run[qIndex]?.id, false);
        noteMistake(run[qIndex]);
        setAsked((n) => n + 1);
        if (endless && lives - 1 > 0) {
          setLives(lives - 1);
          setCombo(0);
          const q = run[qIndex];
          setToast(`${pickPhrase(fbText.missed, q.id ?? q.prompt)} ${fbText.rightAnswer}: ${q.options[q.correctIndex]} – ${q.explanation}`);
          window.setTimeout(() => setToast(null), 5000);
          window.setTimeout(() => nextStepRef.current(), 400);
          return;
        }
        setLives(lives - 1);
        setCombo(0);
        setResolved({ kind: "missed" });
        enterExplain();
      },
      onPick: () => {
        if (isMine && phase === "playing" && !pausedRef.current) loadMineQuestion();
      },
      onDamage: () => {
        const remaining = lives - 1;
        setLives(remaining);
        setCombo(0);
        if (remaining <= 0) {
          engineRef.current?.setRunning(false);
          setResolved({ kind: "wrong" });
          enterExplain();
        } else {
          setFlash(t.damage);
          window.setTimeout(() => setFlash(null), 1200);
        }
      },
    };
  });

  useEffect(() => {
    if (phase !== "explain" || paused) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" && e.code !== "Enter") return;
      if (isGalaxy) {
        const target = e.target;
        if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        if (!(target instanceof Element) || !arenaRef.current?.contains(target)) return;
        if (target.closest("button, a[href], input, select, textarea, summary, [contenteditable]")) return;
        e.preventDefault();
      }
      if (e.repeat) return;
      if (Date.now() - explainSinceRef.current < 500) return;
      e.preventDefault();
      nextStepRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isGalaxy, phase, paused]);

  // Akční hry jedou po sobě: po vysvětlení se sama načte další otázka,
  // dokud hráč hru nepozastaví. U posledního kola nebo po prohře se nepokračuje.
  useEffect(() => {
    if (isGalaxy || phase !== "explain" || paused || !resolved) return;
    if (lives <= 0 || qIndex + 1 >= run.length) return;
    const delay = resolved.kind === "correct" ? AUTO_CONTINUE_MS.correct : AUTO_CONTINUE_MS.other;
    const id = window.setInterval(() => {
      autoElapsedRef.current += 100;
      setAutoElapsed(autoElapsedRef.current);
      if (autoElapsedRef.current >= delay) {
        window.clearInterval(id);
        nextStepRef.current();
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [isGalaxy, phase, paused, resolved, lives, qIndex, run.length]);

  useEffect(() => {
    if (phase !== "playing" || paused || countdown <= 0) return;
    sfx("tick");
    const id = window.setTimeout(() => {
      if (countdown === 1) engineRef.current?.setRunning(true);
      setCountdown(countdown - 1);
    }, WAVE_COUNTDOWN_BEAT_MS);
    return () => window.clearTimeout(id);
  }, [phase, paused, countdown]);

  useEffect(() => {
    if (!isGalaxy || (phase !== "playing" && phase !== "explain")) return;
    const target = galaxyReadRef.current;
    target?.closest(".galaxy-panel")?.scrollTo(0, 0);
    target?.focus({ preventScroll: true });
  }, [isGalaxy, paused, phase, qIndex]);

  // Na menších obrazovkách začínala loď pod okrajem okna: před každou vlnou se celé hřiště dorovná do výhledu.
  useEffect(() => {
    if (!isGalaxy || phase !== "playing") return;
    const layout = galaxyLayoutRef.current;
    const box = layout?.getBoundingClientRect();
    if (layout && box && (box.top < 0 || box.bottom > window.innerHeight)) layout.scrollIntoView({ block: "end", behavior: "instant" });
  }, [isGalaxy, phase, qIndex]);

  // Pauza klávesou P nebo Esc a automaticky, když hráč přepne na jinou záložku.
  useEffect(() => {
    if (phase !== "playing" && phase !== "explain") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || (e.code !== "KeyP" && e.code !== "Escape")) return;
      e.preventDefault();
      pauseToggleRef.current();
    };
    const onVisibility = () => {
      if (document.hidden && !pausedRef.current) pauseToggleRef.current();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [phase]);

  const question = run[qIndex];
  const promptId = useId();
  const containGameScroll = isGalaxy && phase === "playing" && !paused;
  useEffect(() => {
    const arena = arenaRef.current;
    if (!containGameScroll || !arena) return;
    const canScrollPanel = (target: EventTarget | null) => {
      const panel = target instanceof Element && target.closest(".galaxy-panel");
      return panel && panel.scrollHeight > panel.clientHeight;
    };
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !canScrollPanel(e.target)) e.preventDefault();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(e.code) && !canScrollPanel(e.target)) {
        e.preventDefault();
      }
      if (countdown > 0 && e.code === "Space" && e.target instanceof Element && arena.contains(e.target) &&
          !e.target.closest("button, a[href], input, select, textarea, summary")) {
        e.preventDefault();
      }
    };
    arena.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      arena.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, [containGameScroll, countdown]);
  const showExplanation = phase === "explain" && question && resolved;
  // Use the original option text, never the old letter: repeats reshuffle answers.
  const prior = showExplanation && resolved.kind === "correct"
    ? mistakes.find(m => m.id === question.id && m.prompt === question.prompt &&
        m.options[m.correctIndex] === question.options[question.correctIndex])
    : undefined;
  const lastQuestion = qIndex + 1 >= run.length;
  const runTotal = phase === "intro" ? Math.min(runLength(level), source.length) : run.length;
  const displayedLives = phase === "intro" ? DIFFICULTIES[difficulty].lives + upgrades.life : Math.max(lives, 0);
  const autoContinuing = !isGalaxy && lives > 0 && !lastQuestion;
  const autoDelay = resolved?.kind === "correct" ? AUTO_CONTINUE_MS.correct : AUTO_CONTINUE_MS.other;

  function setHeld(key: HeldKey, down: boolean) {
    engineRef.current?.setInput({ [key]: down });
  }

  const hint = phase === "playing" && hintOut && question && (
    <p className="rounded-xl accent-fill px-4 py-2 text-sm font-semibold">
      💡 {t.hintText.replace("{a}", `„${question.options[hintOut[0]]}“`).replace("{b}", `„${question.options[hintOut[1]]}“`)}
    </p>
  );

  const questionPanel = (phase === "playing" || phase === "explain") && question && (
    <div
      key={qIndex}
      className={`arcade-question ${isGalaxy ? "" : "arena-panel"}`}
      role="region"
      aria-labelledby={promptId}
      tabIndex={0}
      ref={isGalaxy ? galaxyReadRef : undefined}
      style={isGalaxy ? undefined : { borderColor: "rgba(255,201,51,.55)" }}
    >
      <p id={promptId} className="refresh-game-prompt text-lg font-bold">{question.prompt}</p>
      <GameAnswerList
        answers={question.options}
        eliminated={hintOut ?? undefined}
        onPick={isGalaxy && phase === "playing" ? (i) => engineRef.current?.lockTarget?.(i) : undefined}
      />
      {isGalaxy && hint && <div className="mt-2">{hint}</div>}
    </div>
  );

  const intro = phase === "intro" && (
    <div className={`fs-intro flex flex-col gap-3 ${isGalaxy ? "items-start" : "items-center justify-center bg-[var(--surface)] p-4 text-center"}`}>
      {!isGalaxy && <ArcadeLandscape game={game} energy={1} />}
      <section
        className={isGalaxy ? "galaxy-instructions" : "game-instructions w-full max-w-prose text-start"}
        tabIndex={isGalaxy ? 0 : undefined}
        aria-labelledby={isGalaxy ? promptId : undefined}
      >
        {isGalaxy && <ArcadeLandscape game={game} energy={1} />}
        <h2 id={isGalaxy ? promptId : undefined} className={isGalaxy ? "type-h4" : "mb-2"}>{ui.howTo}</h2>
        <p className="text-sm">{t.intro}</p>
        <p className="mt-2 text-sm text-[var(--muted)]">⌨️ {t.controls}</p>
        {isGalaxy && (
          <>
            <p className="mt-2 text-sm text-[var(--muted)]">{t.continueKeys}</p>
            <p className="mt-2 text-sm text-[var(--muted)]">↔ {t.touchControls}</p>
            <p className="mt-2 text-sm text-[var(--muted)]">💡 {t.tipDodge}</p>
          </>
        )}
      </section>
      <button
        type="button"
        onClick={() => startRun()}
        autoFocus={!isGalaxy}
        className="arena-btn shrink-0"
      >
        ▶ {t.start}
      </button>
    </div>
  );

  const pauseClass = isGalaxy
    ? pausePresence.closing ? "absolute inset-0 z-10 items-start overflow-hidden bg-[var(--surface)] p-[inherit]" : "items-start"
    : "absolute inset-0 items-center justify-center-safe overflow-y-auto bg-[var(--background)]/95 p-3 text-center";
  const pause = pausePresence.value && (
    <div
      {...pausePresence.exitProps}
      className={`flex flex-col gap-3 ${pauseClass}`}
      ref={isGalaxy && paused ? galaxyReadRef : undefined}
      tabIndex={isGalaxy ? -1 : undefined}
    >
      <h2 className={isGalaxy ? "type-h4" : "text-2xl font-extrabold"} style={{ fontFamily: "var(--font-heading)" }}>
        ⏸ {t.paused}
      </h2>
      {isGalaxy && <p className="max-w-prose">{t.intro}</p>}
      <p className="max-w-prose text-sm text-[var(--muted)]">⌨️ {t.controls}</p>
      {isGalaxy && <p className="text-sm text-[var(--muted)]">{t.continueKeys}</p>}
      {isGalaxy && <p className="text-sm text-[var(--muted)]">↔ {t.touchControls}</p>}
      <button
        type="button"
        onClick={resumeGame}
        autoFocus={!isGalaxy && paused}
        className="arena-btn shrink-0"
      >
        ▶ {t.resume}
      </button>
      <button
        type="button"
        onClick={endRunEarly}
        className="text-sm font-semibold text-white/80 underline hover:text-white"
      >
        {t.endRun}
      </button>
    </div>
  );

  const nextButton = (
    <button
      type="button"
      onClick={nextStep}
      className="arena-btn"
      aria-keyshortcuts={isGalaxy ? "Enter Space" : undefined}
    >
      {lives <= 0 || lastQuestion ? t.finish : t.next}
    </button>
  );

  const explanation = showExplanation && (
    <div
      className={`flex flex-col gap-3 ${isGalaxy ? "" : "arena-panel"}`}
      ref={isGalaxy ? galaxyReadRef : undefined}
      tabIndex={isGalaxy ? -1 : undefined}
    >
      {isGalaxy && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            {nextButton}
            <p className="text-sm text-[var(--muted)]">{t.continueKeys}</p>
          </div>
          <h2 className="refresh-game-prompt font-bold">{question.prompt}</h2>
        </>
      )}
      <AnswerFeedback
        kind={resolved.kind}
        answer={question.options[question.correctIndex]}
        explanation={question.explanation}
        points={resolved.kind === "correct" ? resolved.pts : undefined}
        seed={question.id ?? question.prompt}
        showWhyOnCorrect
      >
        {prior?.picked !== undefined && prior.options[prior.picked] !== question.options[question.correctIndex] && (
          <p className="arcade-compare">
            {arcadeRecall.inRound[locale]}: <del>{prior.options[prior.picked]}</del>{" "}
            <span aria-hidden="true">→ </span>{fbText.rightAnswer}: <strong>{question.options[question.correctIndex]}</strong>
          </p>
        )}
      </AnswerFeedback>
      {autoContinuing && (
        <div
          className="h-2 overflow-hidden rounded-full bg-[var(--surface-muted)]"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(100 - (autoElapsed / autoDelay) * 100)}
        >
          <div
            className="h-full bg-[var(--brand-fill)]"
            style={{ width: `${Math.max(0, 100 - (autoElapsed / autoDelay) * 100)}%`, transition: "width 0.1s linear" }}
          />
        </div>
      )}
      {!isGalaxy && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            {nextButton}
            {autoContinuing && (
              <button
                type="button"
                onClick={paused ? resumeGame : pauseGame}
                className="btn-bouncy bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold"
              >
                {paused ? `▶ ${t.resume}` : `⏸ ${t.pause}`}
              </button>
            )}
          </div>
          <p className="text-xs text-[var(--faint)]">
            ⎵ {t.pressSpace}
            {autoContinuing ? ` · ${t.autoContinue}` : ""}
          </p>
        </>
      )}
    </div>
  );

  const stage = (
    <div
      className={`fs-stage arena-screen refresh-game-screen relative overflow-hidden rounded-2xl ${isGalaxy ? "galaxy-screen" : ""}`}
      data-intro={phase === "intro"}
      hidden={phase === "result"}
      style={{ "--arcade-aspect": `${GAME_WIDTH} / ${GAME_HEIGHT}` } as CSSProperties}
    >
      <canvas
        key={game}
        ref={canvasRef}
        width={GAME_WIDTH}
        height={GAME_HEIGHT}
        className="block h-auto w-full"
        style={{ aspectRatio: "var(--arcade-aspect)", touchAction: "none" }}
      />
      {isGalaxy && <div ref={galaxyOverlayRef} className="galaxy-overlay" aria-hidden="true" />}
      {toast && !flash && (
        <div className="pointer-events-none absolute inset-x-2 bottom-2 flex justify-center">
          <span className="fx-pop rounded-xl bg-[#7ee0b0] px-3 py-2 text-center text-xs font-semibold text-[#12293b] shadow-lg">
            {toast}
          </span>
        </div>
      )}
      {flash && (
        <div className="game-flash pointer-events-none absolute inset-s-2 inset-e-16 top-3 flex justify-center">
          <span className="pill bg-[var(--danger-fill)] px-4 py-2 text-center text-sm text-white">{flash}</span>
        </div>
      )}
      {phase === "playing" && !paused && (
        <button
          type="button"
          onClick={pauseGame}
          aria-label={t.pause}
          title={`${t.pause} (P)`}
          className="absolute right-2 top-2 flex size-11 items-center justify-center rounded-full border-2 border-white/50 bg-[#101e34] text-sm text-white hover:bg-[#243f60]"
        >
          ⏸
        </button>
      )}
      {!isGalaxy && intro}
      {!isGalaxy && pause}
      {countdown > 0 && phase === "playing" && !paused && (
        <div className="galaxy-countdown" role="status" aria-label={t.start}>
          <span key={countdown}>{countdown}</span>
        </div>
      )}
    </div>
  );

  return (
    <div
      ref={arenaRef}
      className="fs-game arena-stage refresh-game-shell flex flex-col gap-4 p-4 sm:p-6"
      data-arena={GAME_ARENA_TONE[game]}
      data-galaxy={isGalaxy || undefined}
      data-phase={phase}
      data-contain-game-scroll={containGameScroll || undefined}
    >
      <div className="refresh-game-hud flex flex-wrap items-center justify-between gap-2">
        <div className="fs-title arcade-horizon-title">
          <ArcadeLandscape game={game} compact energy={phase === "intro" ? 1 : Math.min(1, combo / 3)} />
          <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
            {t.title}
          </h1>
          <p className="text-sm text-[var(--muted)]">{courseTitle}</p>
        </div>
        <CourseCompanion cue={companion.cue} />
        <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
          <button
            type="button"
            onClick={() => {
              const next = !muted;
              setMuted(next);
              setMutedState(next);
              unlockAudio();
            }}
            aria-pressed={!muted}
            aria-label={t.sound}
            title={t.sound}
            className="pill bg-[var(--surface-muted)] px-3 py-1.5"
          >
            {muted ? "🔇" : "🔊"}
          </button>
          {(phase !== "intro" || isGalaxy) && (
            <>
            <span className="pill bg-[var(--surface-muted)] px-3 py-1.5">
              {t.question} {Math.min(qIndex + 1, runTotal)}
              {endless ? "" : `/${runTotal}`}
            </span>
            <span className="pill bg-[var(--surface-muted)] px-3 py-1.5">
              {t.lives}: {isGalaxy ? `❤️ ${displayedLives}` : "❤️".repeat(displayedLives) || "💀"}
            </span>
            <span className="pill bg-[var(--surface-muted)] px-3 py-1.5">
              {t.score}: {score}
            </span>
            {!isGalaxy && combo > 1 && (
              <span className="pill bg-[var(--accent-yellow)] px-3 py-1.5 text-black">
                🔥 {t.combo} ×{combo}
              </span>
            )}
            {(phase === "playing" || (isGalaxy && phase !== "result")) && (
              <button
                type="button"
                onClick={useHint}
                disabled={phase !== "playing" || hintsLeft <= 0 || !!hintOut || paused}
                title={t.hintUsed}
                className="btn-bouncy rounded-full border-2 border-[var(--border-soft)] bg-[var(--surface)] px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t.hint} · {phase === "intro" ? DIFFICULTIES[difficulty].hints : hintsLeft}
              </button>
            )}
            </>
          )}
        </div>
      </div>

      {isGalaxy ? (
        <div className="galaxy-layout" ref={galaxyLayoutRef} hidden={phase === "result"}>
          <div className="galaxy-panel arena-panel relative" key={`${phase}:${qIndex}`}>
            {phase === "intro" ? intro : !paused && (showExplanation ? explanation : questionPanel)}
            {phase !== "intro" && pause}
          </div>
          {stage}
        </div>
      ) : (
        <>
          {questionPanel}
          {phase === "playing" && qIndex === 0 && !paused && (
            <p className="fs-tip arena-panel game-instructions text-sm">⌨️ {t.controls}</p>
          )}
          {hint}
          {stage}
        </>
      )}

      {phase === "intro" && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            {!endless && !isGalaxy && (
              <span className="pill bg-[var(--surface-muted)] px-3 py-1.5">
                {ui.length}: {Math.min(runLength(level), source.length)} {ui.questions}
              </span>
            )}
            {best && (
              <span className="pill bg-[var(--surface-muted)] px-3 py-1.5">
                🏆 {ui.bestSoFar}: {!endless ? `${"⭐".repeat(best.stars) || "–"} · ` : ""}
                {best.score}
              </span>
            )}
          </div>
          <div className="arcade-round-controls">
            <DifficultyPicker t={t} value={difficulty} onChange={setDifficulty} />
          </div>
          <UpgradeShop t={t} coins={coins} upgrades={upgrades} onBuy={buy} />
          {!hasCourseQuestions && <p className="text-xs text-[var(--faint)]">{t.demoNote}</p>}
        </div>
      )}

      {phase === "playing" && pad && (
        <div className={`fs-pad flex items-center justify-center gap-3 ${pad.wide ? "w-full" : ""}`}>
          {pad.keys.includes("left") && (
            <HoldButton
              onHold={(down) => setHeld("left", down)}
              label="←"
              className={`btn-bouncy h-14 select-none rounded-2xl bg-[var(--surface-muted)] text-2xl ${pad.wide ? "flex-1" : "w-16"}`}
            >
              ◀
            </HoldButton>
          )}
          {(pad.keys.includes("up") || pad.keys.includes("down")) && (
            <div className={`flex gap-2 ${pad.wide ? "flex-1 flex-row" : "flex-col"}`}>
              {pad.keys.includes("up") && (
                <HoldButton
                  onHold={(down) => setHeld("up", down)}
                  label="↑"
                  className={`btn-bouncy select-none rounded-2xl bg-[var(--surface-muted)] text-xl ${pad.wide ? "h-14 flex-1" : "h-12 w-16"}`}
                >
                  {pad.up ?? "▲"}
                </HoldButton>
              )}
              {pad.keys.includes("down") && (
                <HoldButton
                  onHold={(down) => setHeld("down", down)}
                  label="↓"
                  className={`btn-bouncy select-none rounded-2xl bg-[var(--surface-muted)] text-xl ${pad.wide ? "h-14 flex-1" : "h-12 w-16"}`}
                >
                  {pad.down ?? "▼"}
                </HoldButton>
              )}
            </div>
          )}
          {pad.keys.includes("right") && (
            <HoldButton
              onHold={(down) => setHeld("right", down)}
              label="→"
              className={`btn-bouncy h-14 select-none rounded-2xl bg-[var(--surface-muted)] text-2xl ${pad.wide ? "flex-1" : "w-16"}`}
            >
              ▶
            </HoldButton>
          )}
          {pad.keys.includes("fire") && (
            <HoldButton
              onHold={(down) => setHeld("fire", down)}
              className={`btn-bouncy min-h-14 flex-1 select-none rounded-2xl bg-[var(--accent-500)] px-2 py-2 text-sm font-bold text-[#16132b] ${pad.wide ? "" : "sm:max-w-xs"}`}
            >
              {emoji} {t.fire}
            </HoldButton>
          )}
        </div>
      )}

      {(phase === "playing" || (isGalaxy && phase === "explain")) && !pad && (
        <div className="fs-pad flex items-center justify-center gap-2 sm:gap-3" inert={isGalaxy && (phase !== "playing" || paused || countdown > 0)}>
          <HoldButton
            onHold={(down) => setHeld("left", down)}
            label="←"
            className="btn-bouncy h-14 w-14 shrink-0 sm:w-20 select-none rounded-2xl bg-[var(--surface-muted)] text-2xl"
          >
            ◀
          </HoldButton>
          <HoldButton
            onHold={(down) => setHeld("fire", down)}
            className="btn-bouncy min-h-14 flex-1 select-none rounded-2xl bg-[var(--accent-500)] px-2 py-2 text-sm font-bold text-[#16132b] sm:max-w-xs"
          >
            🔫 {t.fire}
          </HoldButton>
          {isGalaxy && (
            <HoldButton
              onHold={(down) => setHeld("up", down)}
              label="↑"
              className="btn-bouncy h-14 w-14 shrink-0 sm:w-20 select-none rounded-2xl bg-[var(--surface-muted)] text-2xl"
            >
              ▲
            </HoldButton>
          )}
          <HoldButton
            onHold={(down) => setHeld("right", down)}
            label="→"
            className="btn-bouncy h-14 w-14 shrink-0 sm:w-20 select-none rounded-2xl bg-[var(--surface-muted)] text-2xl"
          >
            ▶
          </HoldButton>
        </div>
      )}

      {!isGalaxy && explanation}

      {phase === "result" && (
        <div className="game-result">
          <header className="game-result-hero flex flex-col items-start gap-3" data-arena={completed ? undefined : "streak"}>
            <h2 className="font-bold" style={{ fontFamily: "var(--font-heading)" }}>
              {completed ? t.runComplete : `${t.gameOver} 💥`}
            </h2>
            {!endless && asked > 0 && (
              <ResultStars stars={completed ? starsFor(Math.max(0, asked - mistakes.length), asked) : 0} />
            )}
            {asked > 0 && (
              <p className="text-sm font-semibold">
                {t.summary.replace("{a}", String(Math.max(0, asked - mistakes.length))).replace("{b}", String(asked))}
              </p>
            )}
          </header>
          <dl className="game-result-stats">
            <GameResultStat label={t.earned}>+{score}</GameResultStat>
            {bestCombo > 1 && (
              <GameResultStat label={t.combo}>🔥 ×{bestCombo} (+{bestCombo * 3})</GameResultStat>
            )}
            {(newBest || best) && (
              <GameResultStat label={newBest ? ui.newBest : ui.bestSoFar}>
                {best ? `🏆 ${best.score} ${t.score.toLowerCase()}` : "🏆"}
                {best && !endless ? ` · ${"⭐".repeat(best.stars) || "–"}` : ""}
              </GameResultStat>
            )}
          </dl>
          {mistakes.length > 0 ? (
            <ArcadeRecall game={game} locale={locale} mistakes={mistakes} />
          ) : completed && asked > 0 ? (
            <ArcadeLandscape game={game} energy={1} />
          ) : null}
          <div className="game-result-next">
            <div className="arcade-round-controls">
              <DifficultyPicker t={t} value={difficulty} onChange={setDifficulty} />
              <div className="game-result-actions">
                <button type="button" onClick={() => startRun()} className="btn-bouncy game-result-primary font-bold">
                  <RotateCcw size={18} aria-hidden="true" />
                  {t.again}
                </button>
                {mistakes.length > 0 && (
                  <button type="button" onClick={() => startRun(mistakes)} className="btn-bouncy font-semibold">
                    🔁 {t.practiceMistakes} ({mistakes.length})
                  </button>
                )}
                <Link href={backHref} className="btn-bouncy font-semibold">
                  {t.backToCourse}
                </Link>
              </div>
            </div>
            <CompletionJourney locale={locale} xp={xpGained} levelComplete={completed && mistakes.length === 0} />
          </div>
          <DailyRecap locale={locale} refreshKey={xpGained} />
          {mistakes.length > 0 && (
            <details className="game-result-review">
              <summary><span><span aria-hidden="true">📚 </span>{t.reviewTitle} ({mistakes.length})</span></summary>
              <ul className="mt-3 flex flex-col gap-2">
                {mistakes.map((m) => (
                  <li key={m.prompt} className="game-result-review-entry">
                    <p className="font-semibold">{m.prompt}</p>
                    <p className="text-[#ffc933]">✓ {m.options[m.correctIndex]}</p>
                    <p className="text-sm text-[var(--muted)]">{m.explanation}</p>
                  </li>
                ))}
              </ul>
            </details>
          )}
          <UpgradeShop t={t} coins={coins} upgrades={upgrades} onBuy={buy} />
        </div>
      )}
    </div>
  );
}
