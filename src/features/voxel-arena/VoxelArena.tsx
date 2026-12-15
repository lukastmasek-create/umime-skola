"use client";

import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useExitPresence } from "@/lib/use-exit-presence";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CarFront, Crosshair, Footprints, Pause, Plane, Play as PlayIcon, Sailboat, Target } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { GameResultStat } from "@/components/arena/GameResultStat";
import { DEFAULT_AVATAR } from "@/lib/avatars";
import { prefersReducedMotion } from "@/lib/motion";
import { useAccount } from "@/lib/use-account";
import { isSubjectId, makeDeck, SUBJECTS, type Question, type SubjectId } from "@/features/zavod-promen/questions";
import { DODGE_FACTS } from "./questions";
import { FORM_TEXT } from "@/features/zavod-promen/text";
import { FORM_IDS } from "@/features/zavod-promen/track";
import {
  archeryRewards, dodgeReadTime, dodgeRewards, GOLD_BONUS, GOLD_PERIOD, GOLD_START, isGolden,
  advance, ANSWER_INDEXES, ARCHERY_LIMIT, ARENAS, ARROW_FLIGHT, DRAW_TIME, createPlay,
  QUESTIONS_PER_FORM, jump, jumpHeight, LANE_NAMES, LETTERS, MODES, stepLane, targetProgress,
  type AnswerIndex, type Mode, type Move, type Play, type Result, type Target as DodgeTarget,
} from "./game";
import { archeryFlight, dodgeFallback, dodgeFlight, type Flight, type Impact } from "./flight";
import type { ArenaScene, Frame } from "./scene";
import type { TargetLabels } from "./targets";
import styles from "./arena.module.css";

type Run = { seed: number; index: number; deck: Question[]; results: Result[] };
const FORM_ICONS = [Footprints, CarFront, Sailboat, Plane];
const KEYS: Partial<Record<string, Move>> = {
  arrowleft: "left", a: "left", arrowright: "right", d: "right",
  arrowup: "jump", w: "jump", " ": "jump", arrowdown: "crouch", s: "crouch",
};
const CONTROLS = [
  { move: "left", name: "Vlevo", icon: ArrowLeft },
  { move: "jump", name: "Skok", icon: ArrowUp },
  { move: "crouch", name: "Přikrčit", icon: ArrowDown },
  { move: "right", name: "Vpravo", icon: ArrowRight },
] as const;
const HEIGHT_NAMES = { low: "Nízký let", middle: "Střední let", high: "Vysoký let" };
const FEEDBACK = { correct: "Správně!", wrong: "Tahle odpověď není správná", missed: "Správný terč uletěl" };
const SCORE_CORRECT = 100;
const HIT_PENALTY = 20;
const REACTION_TIME = 0.4;
const PREVIEW_DODGE: DodgeTarget = { answer: 1, height: "middle", lane: 0 };

function shoot(play: Play | null, paused: boolean, answer: AnswerIndex) {
  if (!play || paused || play.resolved || play.shot) return;
  const start = play.draw?.answer === answer ? play.draw.start : play.elapsed;
  play.draw = undefined;
  // A tap completes the same animation as a hold. Commit the answer immediately.
  play.shot = { golden: isGolden(play.elapsed), answer, start, at: Math.max(play.elapsed, start + DRAW_TIME) };
}

function randomSeed() {
  return Math.floor(Math.random() * 0x100000000);
}

export default function VoxelArena({ mode }: { mode: Mode }) {
  const [account] = useAccount();
  const avatar = account?.loggedIn ? account.avatar : DEFAULT_AVATAR;
  const [subject, setSubject] = useState<SubjectId>("mix");
  const [run, setRun] = useState<Run | null>(null);
  const [summary, setSummary] = useState(false);
  const [paused, setPaused] = useState(false);
  const [currentHits, setCurrentHits] = useState(0);
  const [incoming, setIncoming] = useState("");
  const [reading, setReading] = useState(false);
  const [notice, setNotice] = useState(false);
  const cabinet = useRef<HTMLDivElement>(null);
  const subjectSelect = useRef<HTMLSelectElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const scene = useRef<ArenaScene | null>(null);
  const play = useRef<Play | null>(null);
  const aim = useRef<AnswerIndex | null>(null);
  const held = useRef(new Map<string, Move>());
  const stop = useRef(false);
  const questionTitle = useRef<HTMLHeadingElement>(null);
  const overlayTitle = useRef<HTMLHeadingElement>(null);
  const startButton = useRef<HTMLButtonElement>(null);
  const targets = useRef<(HTMLElement | null)[]>([]);
  const goldMeter = useRef<HTMLDivElement>(null);
  const timer = useRef<HTMLSpanElement>(null);
  const track = useRef<HTMLSpanElement>(null);
  const fallbackPlayer = useRef<HTMLDivElement>(null);

  const isArchery = mode === "archery";
  const config = MODES[mode];
  const alternate = MODES[isArchery ? "dodge" : "archery"];
  const index = run?.index ?? 0;
  const round = run?.deck[index];
  const feedback = run?.results[index];
  const active = !!round && !feedback;
  const pausePresence = useExitPresence(paused && active ? true : null);
  const rounds = FORM_IDS.length * QUESTIONS_PER_FORM[mode];
  const formIndex = Math.floor(index / QUESTIONS_PER_FORM[mode]);
  const form = FORM_IDS[formIndex];
  const FormIcon = FORM_ICONS[formIndex];
  const correct = run?.results.filter((result) => result.outcome === "correct").length ?? 0;
  const hits = (run?.results.reduce((sum, result) => sum + result.hits, 0) ?? 0) + currentHits;
  const rewards = archeryRewards(isArchery && run ? run.results : []);
  const cleanCatches = dodgeRewards(!isArchery && run ? run.results : []);
  const score = Math.max(0, rewards.bonus + cleanCatches.bonus + correct * SCORE_CORRECT - hits * HIT_PENALTY);

  const prepare = (question: Question, index: number, seed: number) => {
    aim.current = null;
    play.current = createPlay(question, index, seed, mode, index ? play.current?.destination : 0);
    stop.current = false;
    held.current.clear();
    setReading(mode === "dodge");
    setPaused(false);
    setIncoming("");
    setNotice(false);
    setCurrentHits(0);
  };

  const acceptDodgeHit = useEffectEvent((result: Result) => {
    if (!run) return;
    const results = [...run.results, result];
    const nextIndex = run.index + 1;
    if (nextIndex === run.deck.length) {
      setCurrentHits(0);
      setRun({ ...run, results });
      setSummary(true);
      return;
    }
    prepare(run.deck[nextIndex], nextIndex, run.seed);
    setRun({ ...run, results, index: nextIndex });
  });

  useEffect(() => {
    const host = world.current;
    if (!host) return;
    const controller = new AbortController();
    import("./scene").then(async ({ createScene }) => {
      if (controller.signal.aborted) return;
      const view = await createScene(host, avatar, mode, controller.signal);
      if (controller.signal.aborted) view.dispose();
      else scene.current = view;
    }).catch(() => {
      // The DOM arena and its controls also work without WebGL.
    });
    return () => {
      controller.abort();
      scene.current?.dispose();
      scene.current = null;
    };
  }, [avatar, mode]);

  const runSeed = run?.seed;
  useEffect(() => {
    if (mode === "dodge" && runSeed !== undefined && window.matchMedia("(max-width: 860px)").matches) {
      cabinet.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [mode, runSeed]);

  useEffect(() => {
    if (paused || feedback || summary) overlayTitle.current?.focus({ preventScroll: true });
    else if (active) questionTitle.current?.focus({ preventScroll: true });
  }, [active, index, paused, feedback, summary, run?.seed]);

  useEffect(() => {
    const systemMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const clearAim = () => {
      aim.current = null;
      if (play.current) play.current.draw = undefined;
    };
    const togglePause = (value: boolean) => {
      clearAim();
      stop.current = value;
      held.current.clear();
      setPaused(value);
    };

    const keyDown = (event: KeyboardEvent) => {
      const current = play.current;
      if (!current || current.resolved || event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
      if (mode === "dodge" && event.target instanceof Element && event.target.closest(
        'input, textarea, select, [contenteditable]:not([contenteditable="false"]), dialog[open], [role="dialog"], [role="menu"]',
      )) return;
      if (event.key === "Escape" && !event.repeat) {
        event.preventDefault();
        togglePause(!stop.current);
        return;
      }
      if (stop.current) return;

      if (mode === "archery") {
        const answer = ANSWER_INDEXES.find((option) => String(option + 1) === event.key);
        if (answer !== undefined && !event.repeat) {
          event.preventDefault();
          shoot(current, false, answer);
        }
        return;
      }

      const key = event.key.toLowerCase();
      const move = KEYS[key];
      if (!move || (key === " " && event.target instanceof HTMLButtonElement)) return;
      event.preventDefault();
      if (move === "left" || move === "right") {
        if (!event.repeat) stepLane(current, move);
      } else if (move === "jump") {
        if (!event.repeat) jump(current);
      } else {
        held.current.set(key, move);
      }
    };
    const keyUp = (event: KeyboardEvent) => {
      held.current.delete(event.key.toLowerCase());
    };
    const onBlur = () => {
      clearAim();
      held.current.clear();
    };
    const onVisibility = () => {
      if (document.hidden && play.current && !play.current.resolved) togglePause(true);
    };

    const moves = new Set<Move>();
    let animation = 0;
    let last = 0;
    let lastDraw = 0;
    let sceneryTime = 0;
    let lastNotice = 0;
    let lastTarget = "";
    let lastPlay: Play | null = null;
    let projected: TargetLabels | null = null;
    let reaction: { golden?: boolean; flight: Flight; kind: Impact["kind"]; at: number } | null = null;
    let pending: { result: Result; at: number } | null = null;
    const tick = (now: number) => {
      const delta = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      const current = play.current;
      const still = prefersReducedMotion(systemMotion);
      const frozen = stop.current;
      if (current !== lastPlay) {
        lastPlay = current;
        lastTarget = "";
        lastNotice = 0;
        reaction = null;
        pending = null;
      }

      if (!frozen) {
        sceneryTime += delta;
        if (current && !current.resolved) {
          const previousTarget = current.nextTarget;
          moves.clear();
          for (const move of held.current.values()) moves.add(move);
          const wasReading = mode === "dodge" && current.elapsed < current.readTime;
          const event = advance(current, mode, delta, moves);
          if (wasReading && current.elapsed >= current.readTime) setReading(false);
          if (mode === "dodge" && current.nextTarget !== previousTarget) {
            const target = current.wave[previousTarget];
            const kind = event === "collision" ? "wrong" : event?.outcome === "correct" ? "correct" : "pass";
            reaction = { kind, flight: dodgeFlight(target, 1, current.form, still), at: sceneryTime };
          } else if (mode === "archery" && event && event !== "collision" && current.shot) {
            const hit = current.shot.at + ARROW_FLIGHT;
            const flight = archeryFlight(current.shot.answer, hit, current.form, still);
            reaction = { golden: event.golden, kind: event.outcome === "correct" ? "correct" : "wrong", flight, at: sceneryTime };
          }
          if (event === "collision") {
            lastNotice = current.elapsed + 1;
            setCurrentHits(current.collisions);
            setNotice(true);
          } else if (event) {
            if (mode === "dodge" && event.outcome === "correct") {
              acceptDodgeHit(event);
              // Keep the burst alive across the handoff, but forget the previous flight.
              lastPlay = play.current;
              lastTarget = "";
              lastNotice = 0;
            } else {
              pending = { result: event, at: sceneryTime };
            }
            setNotice(false);
            setIncoming("");
            held.current.clear();
          }
        }
      }

      if (pending && (still || !reaction || sceneryTime - pending.at >= REACTION_TIME)) {
        const { result } = pending;
        setRun((previous) => previous ? { ...previous, results: [...previous.results, result] } : null);
        setCurrentHits(0);
        pending = null;
      }

      const form = current?.form ?? "walk";
      const flights: Flight[] = [];
      let shot: Frame["shot"] = null;
      let focus: Frame["focus"] = null;
      let incomingTarget: DodgeTarget | undefined;
      let progress = 0;

      if (mode === "archery") {
        if (!current || !current.resolved) {
          const time = current ? current.elapsed : sceneryTime;
          for (const option of ANSWER_INDEXES) flights.push(archeryFlight(option, time, form, still));
        }
        if (current && !current.resolved) {
          const meter = goldMeter.current;
          if (meter && current.shot) {
            meter.toggleAttribute("data-gold", current.shot.golden);
          } else if (meter) {
            const phase = current.elapsed % GOLD_PERIOD;
            const golden = isGolden(current.elapsed);
            meter.toggleAttribute("data-gold", golden);
            const fill = golden ? (GOLD_PERIOD - phase) / (GOLD_PERIOD - GOLD_START) : phase / GOLD_START;
            meter.style.setProperty("--charge", String(still ? Number(golden) : fill));
          }
          const selection = current.shot ?? current.draw;
          const option = selection?.answer ?? aim.current;
          if (option !== null) {
            focus = {
              target: flights[option],
              tension: selection ? Math.min(1, (current.elapsed - selection.start) / DRAW_TIME) : 0,
            };
          }
          if (current.shot) {
            const impactTime = current.shot.at + ARROW_FLIGHT;
            shot = {
              golden: current.shot.golden,
              target: archeryFlight(current.shot.answer, impactTime, form, still),
              progress: Math.min(1, (current.elapsed - current.shot.at) / ARROW_FLIGHT),
            };
          }
          const remaining = Math.max(0, ARCHERY_LIMIT - current.elapsed);
          const seconds = `${Math.ceil(remaining)} s`;
          if (timer.current && timer.current.textContent !== seconds) timer.current.textContent = seconds;
          if (track.current) track.current.style.transform = `scaleX(${remaining / ARCHERY_LIMIT})`;
        }
      } else if (!current) {
        const drift = still ? 0 : Math.sin(sceneryTime * 1.6) * 0.07;
        flights.push(dodgeFlight(PREVIEW_DODGE, 0.71 + drift, form, still));
      } else if (!current.resolved) {
        progress = targetProgress(current);
        incomingTarget = progress >= 0 && progress < 1 ? current.wave[current.nextTarget] : undefined;
        if (incomingTarget) flights.push(dodgeFlight(incomingTarget, progress, form, still));
        const label = incomingTarget ? `${LANE_NAMES[incomingTarget.lane + 1]} · ${HEIGHT_NAMES[incomingTarget.height]}: ${current.question.options[incomingTarget.answer]}` : "";
        if (label !== lastTarget) {
          lastTarget = label;
          setIncoming(label);
        }
        if (timer.current) {
          const counter = current.elapsed < current.readTime
            ? `Start za ${Math.ceil(current.readTime - current.elapsed)} s`
            : `Terč ${current.nextTarget + 1} / 3`;
          if (timer.current.textContent !== counter) timer.current.textContent = counter;
        }
        if (track.current) {
          const fraction = current.elapsed < current.readTime ? 1 - current.elapsed / current.readTime : Math.max(0, progress);
          track.current.style.transform = `scaleX(${fraction})`;
        }
        if (lastNotice && current.elapsed >= lastNotice) {
          lastNotice = 0;
          setNotice(false);
        }
      }

      const lift = current ? jumpHeight(current) : 0;
      if (fallbackPlayer.current) {
        const lane = current?.lane ?? 0;
        fallbackPlayer.current.style.left = `${50 + lane * 28}%`;
        fallbackPlayer.current.style.transform = `translate(-50%, ${lift * -28}px) scaleY(${1 - (current?.duck ?? 0) * 0.51})`;
      }

      if (scene.current && now - lastDraw >= 1000 / 30) {
        let impact: Impact | null = null;
        if (reaction) {
          const age = sceneryTime - reaction.at;
          if (age < REACTION_TIME) {
            const { kind, flight } = reaction;
            impact = { age, kind, golden: reaction.golden, flight: kind === "pass" ? { ...flight, z: flight.z + age * 22 } : flight };
          }
        }
        projected = scene.current.draw({
          time: sceneryTime,
          delta: lastDraw ? Math.min((now - lastDraw) / 1000, 0.05) : 0,
          form,
          lane: current?.lane ?? 0, lift, duck: current?.duck ?? 0, still, paused: frozen, focus, shot, flights, impact,
        });
        lastDraw = now;
      } else if (!scene.current) {
        projected = null;
      }

      for (const option of ANSWER_INDEXES) {
        const element = targets.current[option];
        if (!element) continue;
        const flight = flights.find((target) => target.answer === option);
        element.hidden = !flight;
        if (!flight) continue;
        const label = projected?.[option];
        const fallback = incomingTarget ? dodgeFallback(incomingTarget, flight, still) : { x: flight.x, y: flight.y, scale: 1 };
        const x = label?.x ?? fallback.x;
        element.style.left = incomingTarget ? `clamp(34%, ${x}%, 66%)` : `${x}%`;
        const y = label?.y ?? fallback.y;
        element.style.top = incomingTarget ? `max(40%, ${y}%)` : `${y}%`;
        element.style.setProperty("--target-span", `${label?.height ?? 0}px`);
        element.style.setProperty("--target-width", `${label?.width ?? 0}px`);
        element.style.setProperty("--target-scale", String(label ? 1 : fallback.scale));
        if (incomingTarget) {
          element.dataset.heightLabel = `${LANE_NAMES[incomingTarget.lane + 1]} · ${HEIGHT_NAMES[incomingTarget.height]}`;
          const remaining = (1 - progress) * (current?.travel ?? 0);
          element.toggleAttribute("data-approaching", remaining <= 0.62);
          element.style.setProperty("--arrival", String(progress));
        }
      }
      animation = requestAnimationFrame(tick);
    };

    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibility);
    animation = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animation);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [mode]);

  const start = () => {
    const seed = randomSeed();
    const deck = makeDeck(subject, rounds, seed, isArchery ? undefined : DODGE_FACTS);
    prepare(deck[0], 0, seed);
    setSummary(false);
    setRun({ seed, index: 0, deck, results: [] });
  };

  const next = () => {
    if (!run || !feedback) return;
    if (run.index + 1 === rounds) {
      setSummary(true);
      return;
    }
    const nextIndex = run.index + 1;
    prepare(run.deck[nextIndex], nextIndex, run.seed);
    setRun({ ...run, index: nextIndex });
  };

  const reset = (focusSubject = false) => {
    play.current = null;
    setReading(false);
    stop.current = false;
    held.current.clear();
    setRun(null);
    setSummary(false);
    setPaused(false);
    setIncoming("");
    setNotice(false);
    setCurrentHits(0);
    requestAnimationFrame(() => (focusSubject ? subjectSelect : startButton).current?.focus());
  };

  const toggle = () => {
    if (!active || !play.current || play.current.resolved) return;
    play.current.draw = undefined;
    aim.current = null;
    stop.current = !stop.current;
    held.current.clear();
    setPaused(stop.current);
  };

  const moveStart = (key: string, move: Move) => {
    const current = play.current;
    if (!current || current.resolved || stop.current) return;
    if (move === "left" || move === "right") stepLane(current, move);
    else if (move === "jump") jump(current);
    else held.current.set(key, move);
  };

  const touchKey = (event: ReactKeyboardEvent<HTMLButtonElement>, move: Move, down: boolean) => {
    if (![" ", "Enter"].includes(event.key)) return;
    event.preventDefault();
    const key = `control-${move}`;
    if (!down) held.current.delete(key);
    else if (!event.repeat) moveStart(key, move);
  };

  return (
    <section className={styles.root} data-mode={mode} data-running={active} aria-labelledby="va-title">
      <nav className={styles.nav} aria-label="Hry s proměnami">
        <Link href="/cs/zavod-promen">Závod proměn</Link>
        <Link href={`/cs/${MODES.archery.path}`} aria-current={isArchery ? "page" : undefined}>Lukostřelba</Link>
        <Link href={`/cs/${MODES.dodge.path}`} aria-current={isArchery ? undefined : "page"}>Uhni!</Link>
      </nav>
      <header className={styles.title}>
        {isArchery ? <Crosshair aria-hidden="true" /> : <Target aria-hidden="true" />}
        <div>
          <h1 className="type-h1" id="va-title">{config.title}</h1>
          <p>{config.description}</p>
        </div>
      </header>

      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          {!active && !feedback && !summary && (
            <div className={styles.panel}>
              <label className={styles.sectionTitle} htmlFor="va-subject">Téma otázek</label>
              <select id="va-subject" ref={subjectSelect} value={subject} onChange={(event) => {
                if (isSubjectId(event.target.value)) setSubject(event.target.value);
              }}>
                {SUBJECTS.map((item) => <option value={item.id} key={item.id}>{item.title}</option>)}
              </select>
              <p>{!isArchery && subject === "mix" ? "Střídej přírodu, násobilku, rychlost a počítání." : SUBJECTS.find((item) => item.id === subject)?.description}</p>
            </div>
          )}
          <div className={styles.panel}>
            <h2 className={styles.sectionTitle}>Jak hrát</h2>
            {isArchery ? (
              <ul className={styles.instructions}>
                <li><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> nebo klikni na terč a vystřel.</li>
                <li>Na každou otázku máš {ARCHERY_LIMIT} sekund.</li>
                <li>Vystřel, když hvězda zezlatne. Za správnou odpověď získáš dalších {GOLD_BONUS} bodů.</li>
                <li>Za každou další správnou odpověď v řadě roste bonus o 10 bodů až na +30.</li>
              </ul>
            ) : (
              <ul className={styles.instructions}>
                <li><kbd>←</kbd> <kbd>→</kbd> Jeden stisk = jeden pruh.</li>
                <li>Správná odpověď? Zůstaň v jejím pruhu. Neskákej ani se nekrč.</li>
                <li>Chybné odpovědi se vyhni změnou pruhu. Nízký terč přeskoč <kbd>↑</kbd>, pod vysokým podrž <kbd>↓</kbd>.</li>
                <li>Chytej správné terče bez zásahu a získej body navíc za sérii.</li>
              </ul>
            )}
          </div>
          <div className={styles.panel}>
            <h2 className={styles.sectionTitle}>Proměny</h2>
            <ol className={styles.forms}>
              {FORM_IDS.map((id, i) => {
                const Icon = FORM_ICONS[i];
                return (
                  <li key={id} aria-current={id === form ? "step" : undefined}>
                    <Icon aria-hidden="true" />
                    <span>{FORM_TEXT[id].name}</span>
                    <span className={styles.formName}>{ARENAS[id].name}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </aside>

        <div className={styles.cabinet} data-form={form} ref={cabinet}>
          <div className={styles.hud}>
            <span className={styles.arenaName}><span aria-hidden="true" />{ARENAS[form].name}</span>
            <div className={styles.stats}>
              <span>Body <strong>{score}</strong></span>
              <span>Otázka <strong>{run ? index + 1 : 0}/{rounds}</strong></span>
              {!isArchery && run && <span>Série <strong>{currentHits ? 0 : cleanCatches.streak}</strong></span>}
              {active && <button type="button" className={styles.iconButton} aria-label={paused ? "Pokračovat" : "Pozastavit"} onClick={toggle}>
                {paused ? <PlayIcon aria-hidden="true" /> : <Pause aria-hidden="true" />}
              </button>}
            </div>
          </div>

          {active && round && (
            <div className={styles.question}>
              <h2 ref={questionTitle} tabIndex={-1}>
                {reading && <span className="sr-only">{round.prompt}</span>}
                {reading ? <span aria-hidden="true">Přečti si otázku</span> : round.prompt}
              </h2>
              <span className={styles.counter} ref={timer} key={index}>{isArchery ? `${ARCHERY_LIMIT} s` : `Start za ${dodgeReadTime(round)} s`}</span>
              <span className={styles.track} key={`track-${index}`} aria-hidden="true"><span ref={track} /></span>
            </div>
          )}

          <div className={styles.stage} data-phase={summary ? "summary" : feedback ? "feedback" : active ? "play" : "ready"}>
            <div className={styles.world} ref={world} aria-hidden="true">
              <div className={styles.fallback} aria-hidden="true">
                <div className={styles.fallbackPlayer} ref={fallbackPlayer}>
                  {form === "walk" ? <Avatar id={avatar} size={86} /> : <FormIcon />}
                  {isArchery && <span className={styles.fallbackBow} />}
                </div>
              </div>
            </div>
            {isArchery && active && !paused && (
              <div className={styles.goldMeter} key={index} ref={goldMeter}>
                <span>★ +{GOLD_BONUS}</span>
                <i aria-hidden="true" />
                <strong>Série {rewards.streak}</strong>
              </div>
            )}
            <span className={styles.sun} aria-hidden="true" />

            {!run && (
              <>
                <div className={styles.previewTargets} aria-hidden="true">
                  {LETTERS.map((letter, option) => <span key={letter} data-option={option}>{letter}</span>)}
                </div>
                <div className={styles.startLayer}>
                  {!isArchery && <p className={styles.readyHint}>Chyť správnou odpověď. Ostatním uhni.</p>}
                  <button type="button" className={styles.primary} onClick={start} ref={startButton}><PlayIcon aria-hidden="true" /> Spustit hru</button>
                </div>
              </>
            )}

            {active && reading && round && !paused && (
              <div className={styles.briefing}>
                <span>{run?.results[index - 1]?.outcome === "correct" ? `✓ Správně! +${SCORE_CORRECT + cleanCatches.last}` : `Otázka ${index + 1} / ${rounds}`}</span>
                <strong aria-hidden="true">{round.prompt}</strong>
                <ol className={styles.briefingChoices} aria-label="Možnosti odpovědi">
                  {round.options.map((option, i) => <li key={i}><b>{LETTERS[i]}</b><span>{option}</span></li>)}
                </ol>
              </div>
            )}

            {active && round && !paused && (
              <div className={styles.targets} key={index}>
                {ANSWER_INDEXES.map((option) => {
                  const ref = (element: HTMLElement | null) => { targets.current[option] = element; };
                  const answer = <span className={styles.answer}>
                    <span className={styles.badge} aria-hidden="true">{LETTERS[option]}</span>
                    <span>{round.options[option]}</span>
                    {!isArchery && <span className={styles.arrival} aria-hidden="true" />}
                  </span>;
                  if (isArchery) {
                    return <button type="button" className={styles.target} data-option={option} key={option} ref={ref}
                      aria-label={`${LETTERS[option]}: ${round.options[option]}`}
                      aria-keyshortcuts={String(option + 1)}
                      onPointerEnter={() => { aim.current = option; }}
                      onPointerLeave={() => { if (aim.current === option) aim.current = null; }}
                      onFocus={() => { aim.current = option; }}
                      onBlur={() => { if (aim.current === option) aim.current = null; }}
                      onPointerDown={(event) => {
                        const current = play.current;
                        if (!event.isPrimary || event.button !== 0 || !current || current.resolved ||
                            current.shot || current.draw || stop.current) return;
                        event.currentTarget.setPointerCapture(event.pointerId);
                        current.draw = { answer: option, start: current.elapsed, pointer: event.pointerId };
                      }}
                      onPointerUp={(event) => {
                        if (play.current?.draw?.pointer === event.pointerId) shoot(play.current, stop.current, option);
                      }}
                      onLostPointerCapture={(event) => {
                        const current = play.current;
                        if (current?.draw?.pointer === event.pointerId) current.draw = undefined;
                      }}
                      onClick={(event) => {
                        if (event.detail === 0) shoot(play.current, stop.current, option);
                      }}>
                      <span className={styles.targetFace} aria-hidden="true" />
                      {answer}
                    </button>;
                  }
                  return <div className={styles.target} data-option={option} key={option} hidden ref={ref}>
                    {answer}
                  </div>;
                })}
              </div>
            )}

            {notice && active && !paused && <p className={styles.notice}>Chybný terč tě trefil · −{HIT_PENALTY} bodů</p>}
            {mode === "dodge" && <span className="sr-only" role="status">{incoming}</span>}

            {pausePresence.value && !feedback && !summary && (
              <div className={styles.overlay} {...pausePresence.exitProps}>
                <div className={styles.dialog}>
                  <h2 tabIndex={-1} ref={overlayTitle}>Pozastaveno</h2>
                  <div className={styles.actions}>
                    <button className={styles.primary} type="button" onClick={toggle}>Pokračovat</button>
                    <button className={styles.secondary} type="button" onClick={() => reset()}>Ukončit hru</button>
                  </div>
                </div>
              </div>
            )}

            {feedback && !summary && (
              <div className={styles.overlay}>
                <div className={styles.dialog} data-outcome={feedback.outcome}>
                  <h2 tabIndex={-1} ref={overlayTitle}>{FEEDBACK[feedback.outcome]}</h2>
                  {isArchery && feedback.outcome === "correct" && (
                    <p className={styles.reward}>
                      {feedback.golden ? "★ Zlatý zásah" : "Zásah"} · +{SCORE_CORRECT + rewards.last} bodů
                      {rewards.streak > 1 && ` · Série ${rewards.streak}`}
                    </p>
                  )}
                  <p><strong>{!isArchery && "Správně: "}{feedback.question.options[feedback.question.correct]}</strong></p>
                  <p>{feedback.question.explain}</p>
                  <button type="button" className={styles.primary} onClick={next}>
                    {index + 1 === rounds ? "Zobrazit výsledky" : "Další otázka"}
                  </button>
                </div>
              </div>
            )}

            {summary && run && (
              <div className={styles.overlay}>
                <div className={`${styles.dialog} game-result`}>
                  <header className="game-result-hero">
                    <h2 tabIndex={-1} ref={overlayTitle}>Dohráno!</h2>
                  </header>
                  <dl className="game-result-stats">
                    <GameResultStat label="Správné odpovědi">{correct} / {rounds}</GameResultStat>
                    <GameResultStat label="Body">{score}</GameResultStat>
                    {isArchery && <GameResultStat label="Zlaté zásahy">{rewards.stars}</GameResultStat>}
                    {isArchery && <GameResultStat label="Nejdelší série">{rewards.best}</GameResultStat>}
                    {!isArchery && <GameResultStat label="Zásahy od chybných terčů">{hits}</GameResultStat>}
                    {!isArchery && <GameResultStat label="Nejdelší čistá série">{cleanCatches.best}</GameResultStat>}
                  </dl>
                  <div className="game-result-actions">
                    <button type="button" className={`${styles.primary} game-result-primary`} onClick={start}>Hrát znovu</button>
                    <button type="button" className={styles.secondary} onClick={() => reset(true)}>Změnit téma</button>
                    <Link className={styles.secondary} href={`/cs/${alternate.path}`}>{alternate.title}</Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {isArchery ? (
            <div className={styles.footer}><Crosshair aria-hidden="true" /> Klikni na terč nebo použij 1–3. Zlatá hvězda přidá {GOLD_BONUS} bodů!</div>
          ) : (
            <div className={styles.pad} aria-label="Pohyb postavy" role="group">
              {CONTROLS.map(({ move, name, icon: Icon }) => (
                <button type="button" key={move} disabled={!active || paused}
                  onPointerDown={(event) => {
                    if (event.button !== 0) return;
                    event.currentTarget.setPointerCapture(event.pointerId);
                    moveStart(`pointer-${event.pointerId}`, move);
                  }}
                  onPointerUp={(event) => { held.current.delete(`pointer-${event.pointerId}`); }}
                  onPointerCancel={(event) => { held.current.delete(`pointer-${event.pointerId}`); }}
                  onLostPointerCapture={(event) => { held.current.delete(`pointer-${event.pointerId}`); }}
                  onClick={(event) => {
                    if (event.detail === 0 && move !== "crouch") moveStart(`click-${move}`, move);
                  }}
                  onKeyDown={(event) => touchKey(event, move, true)}
                  onKeyUp={(event) => touchKey(event, move, false)}
                  onBlur={() => { held.current.delete(`control-${move}`); }}
                ><Icon aria-hidden="true" /> <span>{name}</span></button>
              ))}
            </div>
          )}
        </div>
      </div>

      {summary && run && run.results.some((result) => result.outcome !== "correct") && (
        <section className={styles.review} aria-labelledby="va-review">
          <h2 className={styles.sectionTitle} id="va-review">K procvičení</h2>
          <ul>
            {run.results.filter((result) => result.outcome !== "correct").map(({ question }) => (
              <li key={question.prompt}><strong>{question.prompt}</strong>{!isArchery && <p>Správně: {question.options[question.correct]}</p>}<p>{question.explain}</p></li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}
