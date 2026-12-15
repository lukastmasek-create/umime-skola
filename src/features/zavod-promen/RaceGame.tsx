"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type Ref } from "react";
import { useExitPresence } from "@/lib/use-exit-presence";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import {CourseCompanion,useCompanionController} from "@/components/CourseCompanion";
import {CompanionLoading} from "@/components/CompanionMoments";
import type {CompanionCue} from "@/lib/companion-reactions";
import { AVATARS, DEFAULT_AVATAR, getAvatar } from "@/lib/avatars";
import { useAccount } from "@/lib/use-account";
import type { FinishEvent, GateEvent, HudState, RaceEngine, RacerConfig } from "./engine";
import { isSubjectId, makeDeck, SUBJECTS, type Question, type SubjectId } from "./questions";
import { buildTrack, FORM_IDS, formatTime, makeRng, shuffle, TERRAIN_FORM, TERRAINS, terrainOrder, type FormId, type Track } from "./track";
import { FORM_TEXT, RIVAL_NAMES, T, TERRAIN_TEXT } from "./text";
import "./race.css";

type TempoId = "calm" | "normal" | "fast";
const TEMPO: Record<TempoId, number> = { calm: 0.75, normal: 1, fast: 1.2 };
const TEMPO_IDS: TempoId[] = ["calm", "normal", "fast"];
const SEGMENTS = 10;
const SETTINGS_KEY = "umime:zavod-promen:settings";
const bestKey = (subject: SubjectId, tempo: TempoId) => `umime:zavod-promen:best:${subject}:${tempo}`;

// Každý avatar jednou (seznam obsahuje i starší duplicitní záznamy).
const PICKABLE = AVATARS.filter((a, i) => AVATARS.findIndex((b) => b.id === a.id) === i);

type Settings = { avatar: string; subject: SubjectId; tempo: TempoId };
type Run = { key: number; seed: number; settings: Settings; track: Track; deck: Question[]; racers: RacerConfig[] };
type Feedback = { id: number; event: GateEvent };

function readSettings(): Settings | null {
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "null") as Partial<Settings> | null;
    if (!raw) return null;
    return {
      avatar: PICKABLE.some((a) => a.id === raw.avatar) ? (raw.avatar as string) : DEFAULT_AVATAR,
      subject: typeof raw.subject === "string" && isSubjectId(raw.subject) ? raw.subject : "mix",
      tempo: raw.tempo && raw.tempo in TEMPO ? raw.tempo : "normal",
    };
  } catch {
    return null;
  }
}

function readBest(subject: SubjectId, tempo: TempoId): number | null {
  try {
    const value = Number(localStorage.getItem(bestKey(subject, tempo)));
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

function makeRun(settings: Settings, key: number): Run {
  const seed = (Date.now() ^ (Math.random() * 0x7fffffff)) >>> 0;
  const rng = makeRng(seed);
  const track = buildTrack(terrainOrder(SEGMENTS, rng));
  const deck = makeDeck(settings.subject, track.gates.length, seed ^ 0x9e3779b9);
  const others = shuffle(PICKABLE.filter((a) => a.id !== settings.avatar), rng).slice(0, 3);
  const names = shuffle(RIVAL_NAMES, rng);
  const skills = [
    { accuracy: 0.86, pace: 0.965, lead: 0.9, reaction: 0.35 },
    { accuracy: 0.72, pace: 0.94, lead: 0.6, reaction: 0.5 },
    { accuracy: 0.58, pace: 0.915, lead: 0.3, reaction: 0.7 },
  ];
  const racers: RacerConfig[] = [
    { id: "player", name: T.you, avatar: settings.avatar, player: true },
    ...others.map((a, i) => {
      const s = skills[i];
      const wiggle = () => 0.94 + rng() * 0.12;
      return {
        id: `rival-${i}`, name: names[i], avatar: a.id, player: false,
        skill: { accuracy: Math.min(0.95, s.accuracy * wiggle()), pace: s.pace, lead: s.lead * wiggle(), reaction: s.reaction * wiggle() },
      };
    }),
  ];
  return { key, seed, settings, track, deck, racers };
}

export default function RaceGame() {
  const [account] = useAccount();
  const [settings, setSettings] = useState<Settings>({ avatar: DEFAULT_AVATAR, subject: "mix", tempo: "normal" });
  const [touched, setTouched] = useState(false);
  const [run, setRun] = useState<Run | null>(null);
  const startButton = useRef<HTMLButtonElement>(null);
  const returnToSetup = useRef(false);

  useEffect(() => {
    if (!run && returnToSetup.current) {
      returnToSetup.current = false;
      startButton.current?.focus();
    }
  }, [run]);

  // Uložené nastavení, jinak avatar z účtu.
  useEffect(() => {
    const saved = readSettings();
    if (saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- uložená volba z localStorage až po hydrataci
      setSettings(saved);
      setTouched(true);
    }
  }, []);
  useEffect(() => {
    if (touched || !account || !account.loggedIn) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- avatar z účtu se načítá až na klientu
    if (PICKABLE.some((a) => a.id === account.avatar)) setSettings((s) => ({ ...s, avatar: account.avatar }));
  }, [account, touched]);

  const update = (patch: Partial<Settings>) => {
    setTouched(true);
    setSettings((s) => {
      const next = { ...s, ...patch };
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch {
        // Bez localStorage se nastavení jen neuloží.
      }
      return next;
    });
  };

  const start = () => setRun((previous) => makeRun(settings, (previous?.key ?? 0) + 1));

  return (
    <div className="zp-root">
      {run ? (
        <RaceStage
          key={run.key}
          run={run}
          onAgain={() => setRun((previous) => makeRun(previous?.settings ?? settings, (previous?.key ?? 0) + 1))}
          onSettings={() => {
            returnToSetup.current = true;
            setRun(null);
          }}
        />
      ) : (
        <Menu settings={settings} update={update} onStart={start} startButton={startButton} />
      )}
    </div>
  );
}

function Menu({ settings, update, onStart, startButton }: {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  onStart: () => void;
  startButton: Ref<HTMLButtonElement>;
}) {
  const chosen = getAvatar(settings.avatar);
  return (
    <section className="zp-menu" aria-labelledby="zp-title">
      <header className="zp-menu-head">
        <p className="zp-kicker">{T.kicker}</p>
        <h1 id="zp-title" className="zp-title">{T.pageTitle}</h1>
        <p className="zp-lead">{T.lead}</p>
        <nav className="zp-related" aria-label="Další hry s proměnami">
          <Link href="/cs/lukostrelba">Lukostřelba</Link>
          <Link href="/cs/uhni">Uhni!</Link>
        </nav>
      </header>

      <div className="zp-menu-grid">
        <fieldset className="zp-panel zp-avatars">
          <legend className="zp-legend">{T.chooseAvatar}</legend>
          <div className="zp-chosen">
            <Avatar id={chosen.id} size={72} />
            <strong>{chosen.names.cs}</strong>
          </div>
          <div className="zp-avatar-grid" role="radiogroup" aria-label={T.chooseAvatar}>
            {PICKABLE.map((a) => (
              <button
                key={a.id}
                type="button"
                role="radio"
                aria-checked={a.id === settings.avatar}
                aria-label={a.names.cs}
                title={a.names.cs}
                className="zp-avatar"
                onClick={() => update({ avatar: a.id })}
              >
                <Avatar id={a.id} size={44} />
              </button>
            ))}
          </div>
        </fieldset>

        <div className="zp-menu-side">
          <fieldset className="zp-panel">
            <legend className="zp-legend">{T.chooseSubject}</legend>
            <div className="zp-options">
              {SUBJECTS.map((s) => (
                <label key={s.id} className="zp-option">
                  <input type="radio" name="zp-subject" value={s.id} checked={settings.subject === s.id} onChange={() => update({ subject: s.id })} />
                  <span>
                    <strong>{s.title}</strong> <em>{s.grade}</em>
                    <small>{s.description}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="zp-panel">
            <legend className="zp-legend">{T.chooseTempo}</legend>
            <div className="zp-tempo">
              {TEMPO_IDS.map((id) => (
                <label key={id} className="zp-option zp-option-small">
                  <input type="radio" name="zp-tempo" value={id} checked={settings.tempo === id} onChange={() => update({ tempo: id })} />
                  <span>
                    <strong>{T.tempo[id]}</strong>
                    <small>{T.tempoHint[id]}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="zp-panel zp-how">
            <h2 className="zp-legend">{T.howTitle}</h2>
            <ul className="zp-forms-legend">
              {FORM_IDS.map((form) => {
                const terrain = TERRAINS.find((t) => TERRAIN_FORM[t] === form) ?? "path";
                return (
                  <li key={form}>
                    <kbd>{FORM_TEXT[form].key}</kbd>
                    <FormIcon form={form} />
                    <span>
                      <strong>{FORM_TEXT[form].name}</strong> · {TERRAIN_TEXT[terrain].name}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p>{T.howSteer}</p>
            <p>{T.howForm}</p>
            <p>{T.howGate}</p>
          </div>

          <button type="button" ref={startButton} className="zp-start" onClick={onStart}>
            {T.start}
          </button>
        </div>
      </div>
    </section>
  );
}

function FormIcon({ form }: { form: FormId }) {
  // Jednoduché pixelové ikonky tvarů (8 × 8), kreslené jako SVG.
  const rows: Record<FormId, string[]> = {
    walk: ["...##...", "...##...", "..####..", ".#.##.#.", "...##...", "..#..#..", "..#..#..", ".##..##."],
    car: ["........", "..####..", ".#.##.#.", "########", "########", ".##..##.", ".##..##.", "........"],
    boat: ["....#...", "....##..", "....###.", "....#...", "########", ".######.", "..####..", "~~~~~~~~"],
    plane: ["........", "...#....", "...##...", "#######.", "########", "...##...", "...#....", "........"],
  };
  return (
    <svg className="zp-form-icon" viewBox="0 0 8 8" aria-hidden shapeRendering="crispEdges">
      {rows[form].flatMap((row, y) =>
        [...row].map((ch, x) =>
          ch === "#" ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="currentColor" /> : ch === "~" ? <rect key={`${x}-${y}`} x={x} y={y + 0.5} width={1} height={0.5} fill="#5aa8ff" /> : null,
        ),
      )}
    </svg>
  );
}

function RaceStage({ run, onAgain, onSettings }: { run: Run; onAgain: () => void; onSettings: () => void }) {
  const {cue,emit}=useCompanionController();
  const raceRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasHost = useRef<HTMLDivElement>(null);
  const pauseButton = useRef<HTMLButtonElement>(null);
  const pauseDialog = useRef<HTMLDialogElement>(null);
  const engineRef = useRef<RaceEngine | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [hud, setHud] = useState<HudState | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [result, setResult] = useState<FinishEvent | null>(null);
  const [paused, setPaused] = useState(false);
  const [go, setGo] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [best, setBest] = useState<{ time: number | null; isNew: boolean }>({ time: null, isNew: false });
  const feedbackId = useRef(0);
  const phaseRef = useRef<HudState["phase"] | null>(null);

  useEffect(() => {
    if (run.key > 1) raceRef.current?.focus({ preventScroll: true });
  }, [run.key]);

  useEffect(() => {
    const host = canvasHost.current;
    if (!host) return;
    const loading = new AbortController();
    let alive = true;
    let engine: RaceEngine | null = null;
    (async () => {
      try {
        const { createRaceEngine } = await import("./engine");
        if (!alive) return;
        engine = await createRaceEngine(
          { container: host, track: run.track, deck: run.deck, racers: run.racers, tempo: TEMPO[run.settings.tempo], seed: run.seed, signal: loading.signal },
          {
            onHud: (next) => {
              if (!alive) return;
              if (phaseRef.current === "countdown" && next.phase === "race"){setGo(true);emit("start","race:"+run.key);}
              phaseRef.current = next.phase;
              setHud(next);
            },
            onGate: (event) => {if(!alive)return;const id=++feedbackId.current;setFeedback({id,event});emit(event.correct?"correct":"incorrect",`race:${run.key}:gate:${id}`);},
            onFinish: (event) => {
              if(!alive)return;
              emit("complete","race-finish:"+run.key);
              const key = bestKey(run.settings.subject, run.settings.tempo);
              const previous = readBest(run.settings.subject, run.settings.tempo);
              const isNew = previous === null || event.time < previous;
              if (isNew) {
                try {
                  localStorage.setItem(key, String(event.time));
                } catch {
                  // Bez localStorage se rekord jen neuloží.
                }
              }
              setBest({ time: isNew ? event.time : previous, isNew });
              setResult(event);
            },
          },
        );
        if (!alive) {
          engine.dispose();
          return;
        }
        engineRef.current = engine;
        setStatus("ready");
        engine.start();
      } catch {
        if (alive) setStatus("error");
      }
    })();
    return () => {
      alive = false;
      loading.abort();
      engineRef.current = null;
      engine?.dispose();
    };
  }, [run,emit]);

  useEffect(() => {
    if (!go) return;
    const id = window.setTimeout(() => setGo(false), 900);
    return () => window.clearTimeout(id);
  }, [go]);

  useEffect(() => {
    if (!feedback) return;
    const id = window.setTimeout(() => setFeedback((f) => (f?.id === feedback.id ? null : f)), feedback.event.correct ? 1800 : 5200);
    return () => window.clearTimeout(id);
  }, [feedback]);

  const racing = status === "ready" && !result;
  const pausePresence = useExitPresence(paused && racing ? true : null);

  const togglePause = useCallback((value?: boolean) => {
    setPaused((p) => {
      const next = value ?? !p;
      engineRef.current?.setPaused(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const dialog = pauseDialog.current;
    if (!paused || !racing || !dialog) return;
    const active = document.activeElement;
    const opener = active instanceof HTMLElement && stageRef.current?.contains(active) ? active : pauseButton.current;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [paused, racing]);

  // Klávesy: ← → / A D pruhy, 1–4 proměny, P nebo Esc pauza.
  useEffect(() => {
    if (!racing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const engine = engineRef.current;
      if (!engine) return;
      const key = e.key.toLowerCase();
      if (key === "p" || key === "escape") {
        // Escape is handled by the open dialog or by the browser's native fullscreen.
        if (e.repeat || (key === "escape" && (paused || document.fullscreenElement))) return;
        e.preventDefault();
        togglePause();
        return;
      }
      if (paused) return;
      if (key === "arrowleft" || key === "a") {
        e.preventDefault();
        engine.steer(-1);
      } else if (key === "arrowright" || key === "d") {
        e.preventDefault();
        engine.steer(1);
      } else if (["1", "2", "3", "4"].includes(key)) {
        e.preventDefault();
        engine.transform(FORM_IDS[Number(key) - 1]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [racing, paused, togglePause]);

  // Odchod ze záložky nebo okna závod pozastaví.
  useEffect(() => {
    if (!racing) return;
    const hide = () => {
      if (document.hidden) togglePause(true);
    };
    const blur = () => togglePause(true);
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("blur", blur);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("blur", blur);
    };
  }, [racing, togglePause]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === stageRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen?.();
    else void el.requestFullscreen?.().catch(() => {});
  };

  // Přejetí prstem po trati mění pruh.
  const swipe = useRef<{ x: number; id: number } | null>(null);
  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.target !== e.currentTarget && !(e.target as HTMLElement).closest(".zp-canvas")) return;
    swipe.current = { x: e.clientX, id: e.pointerId };
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start || start.id !== e.pointerId || paused) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 32) engineRef.current?.steer(dx < 0 ? -1 : 1);
  };

  const question = hud && hud.gate >= 0 ? run.deck[hud.gate] : null;
  const gateNumber = hud && hud.gate >= 0 ? hud.gate + 1 : run.deck.length;
  const showCountdown = hud?.phase === "countdown" && status === "ready";

  return (
    <section ref={raceRef} className="zp-race" aria-label={T.pageTitle} tabIndex={-1}>
      <div
        ref={stageRef}
        className={`zp-stage${fullscreen ? " is-fullscreen" : ""}${hud?.boost ? " is-boost" : ""}`}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          swipe.current = null;
        }}
      >
        <div ref={canvasHost} className="zp-canvas" />

        {status === "loading" && (
          <div className="zp-overlay"><CompanionLoading label={T.loading} avatarOverride={run.settings.avatar}/></div>
        )}
        {status === "error" && (
          <div className="zp-overlay" role="alert">
            <p>{T.webglError}</p>
            <button type="button" className="zp-btn" onClick={onSettings}>{T.settings}</button>
          </div>
        )}

        {status === "ready" && hud && !result && (
          <>
            <div className="zp-hud-top">
              <div className="zp-chip zp-place" aria-label={`${T.standings}: ${T.place(hud.place, hud.racers.length)}`}>
                <strong>{hud.place}.</strong>
                <span>z {hud.racers.length}</span>
              </div>
              <div className="zp-progress" aria-hidden>
                <div className="zp-progress-line" />
                {hud.racers.map((r) => (
                  <span key={r.id} className={`zp-progress-dot${r.player ? " is-player" : ""}`} style={{ left: `${r.progress * 100}%` }}>
                    <Avatar id={r.avatar} size={r.player ? 30 : 24} />
                  </span>
                ))}
                <span className="zp-progress-flag" />
              </div>
              <div className="zp-hud-right">
                <div className="zp-chip zp-time">
                  <span className="sr-only">{T.time}: </span>
                  {formatTime(hud.time)}
                </div>
                <button ref={pauseButton} type="button" className="zp-icon-btn" onClick={() => togglePause()} aria-label={T.pause} aria-haspopup="dialog" title={`${T.pause} (P)`}>
                  {paused ? "▶" : "❚❚"}
                </button>
                <button type="button" className="zp-icon-btn" onClick={toggleFullscreen} aria-label={fullscreen ? T.exitFullscreen : T.fullscreen} title={fullscreen ? T.exitFullscreen : T.fullscreen}>
                  {fullscreen ? "⤡" : "⤢"}
                </button>
              </div>
            </div>

            {question && hud.phase !== "finish" && (
              <div className="zp-question" aria-live="polite">
                <p className="zp-question-head">
                  {T.question(gateNumber, run.deck.length)} · <span>{question.topic}</span>
                </p>
                <p className="zp-question-text">{question.prompt}</p>
                <div className="zp-answers">
                  {question.options.map((option, i) => (
                    <button
                      key={i}
                      type="button"
                      className={`zp-answer zp-answer-${i}${hud.lane === i ? " is-lane" : ""}`}
                      onClick={() => engineRef.current?.setLane(i)}
                      aria-pressed={hud.lane === i}
                      aria-label={`${T.lanes[i]}: ${T.letters[i]} ${option}`}
                    >
                      <b>{T.letters[i]}</b>
                      <span>{option}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="zp-center" aria-hidden>
              {showCountdown && <div className="zp-count" key={Math.ceil(hud.countdown)}>{Math.max(1, Math.ceil(hud.countdown))}</div>}
              {go && <div className="zp-count zp-go">{T.countdownGo}</div>}
            </div>

            {feedback && (
              <div className={`zp-feedback ${feedback.event.correct ? "is-right" : "is-wrong"}`} role="status" key={feedback.id}>
                {cue.kind !== "idle" && <CourseCompanion cue={cue} avatarOverride={run.settings.avatar} light settings={false}/>}
                <strong>{feedback.event.correct ? T.right : T.wrong}</strong>
                {!feedback.event.correct && (
                  <>
                    <span>
                      {T.rightAnswer} <b>{T.letters[feedback.event.question.correct]} {feedback.event.question.options[feedback.event.question.correct]}</b>
                    </span>
                    <small>{feedback.event.question.explain}</small>
                  </>
                )}
              </div>
            )}

            {(hud.upcoming || hud.wrongForm) && hud.phase === "race" && (
              <div className={`zp-warning${hud.wrongForm && !hud.morphing ? " is-wrong" : ""}`}>
                {hud.wrongForm && !hud.morphing
                  ? T.wrongForm(TERRAIN_TEXT[hud.terrain].name, FORM_TEXT[TERRAIN_FORM[hud.terrain]].hint, FORM_TEXT[TERRAIN_FORM[hud.terrain]].key)
                  : hud.upcoming
                    ? T.upcoming(TERRAIN_TEXT[hud.upcoming.terrain].name.toLowerCase(), FORM_TEXT[TERRAIN_FORM[hud.upcoming.terrain]].to, hud.upcoming.meters)
                    : null}
              </div>
            )}

            <div className="zp-hud-bottom">
              <button type="button" className="zp-steer" onClick={() => engineRef.current?.steer(-1)} aria-label={T.steerLeft}>
                ◀
              </button>
              <div className="zp-forms" role="group" aria-label="Proměna">
                {FORM_IDS.map((form) => (
                  <button
                    key={form}
                    type="button"
                    className={`zp-form${hud.form === form ? " is-active" : ""}${hud.recommended === form && hud.form !== form ? " is-hint" : ""}`}
                    onClick={() => engineRef.current?.transform(form)}
                    aria-pressed={hud.form === form}
                  >
                    <FormIcon form={form} />
                    <span>{FORM_TEXT[form].name}</span>
                    <kbd>{FORM_TEXT[form].key}</kbd>
                  </button>
                ))}
              </div>
              <div className="zp-speed" aria-hidden>
                <strong>{hud.speedKmh}</strong>
                <span>{T.speed}</span>
              </div>
              <button type="button" className="zp-steer" onClick={() => engineRef.current?.steer(1)} aria-label={T.steerRight}>
                ▶
              </button>
            </div>

            {pausePresence.value && (
              <dialog
                ref={pauseDialog}
                className="zp-pause"
                aria-labelledby="zp-pause-title"
                onCancel={(event) => {
                  event.preventDefault();
                  togglePause(false);
                }}
              >
                <h2 id="zp-pause-title">{T.paused}</h2>
                <button type="button" className="zp-start" onClick={() => togglePause(false)}>{T.resume}</button>
                <button type="button" className="zp-btn" onClick={onSettings}>{T.quit}</button>
              </dialog>
            )}
          </>
        )}

        {result && <Results result={result} best={best} deckLength={run.deck.length} onAgain={onAgain} onSettings={onSettings} avatarId={run.settings.avatar} cue={cue} />}
      </div>
    </section>
  );
}

function Results({
  result, best, deckLength, onAgain, onSettings,avatarId,cue,
}: {
  avatarId:string;
  cue:CompanionCue;
  result: FinishEvent;
  best: { time: number | null; isNew: boolean };
  deckLength: number;
  onAgain: () => void;
  onSettings: () => void;
}) {
  const correct = result.answers.filter((a) => a.correct).length;
  const missed = result.answers.filter((a) => !a.correct);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    titleRef.current?.focus({ preventScroll: true });
    dialog.scrollTop = 0;
    return () => dialog.close();
  }, []);
  const medal = result.place === 1 ? "is-gold" : result.place === 2 ? "is-silver" : result.place === 3 ? "is-bronze" : "";
  return (
    <dialog
      ref={dialogRef}
      className="zp-results"
      aria-labelledby="zp-result-title"
      onCancel={(event) => {
        event.preventDefault();
        onSettings();
      }}
    >
      <div className="zp-result-card game-result">
        <header className="game-result-hero" data-arena={result.place === 1 ? "race" : undefined}>
          <p className="zp-kicker">{T.finishTitle}</p>
          <h2 ref={titleRef} id="zp-result-title" tabIndex={-1} className={`zp-result-place ${medal}`}>{T.resultPlace(result.place)}</h2>
        </header>
        {cue.kind !== "idle" && (
          <div className="companion-inline-slot center"><CourseCompanion cue={cue} avatarOverride={avatarId} light settings={false}/></div>
        )}
        <dl className="game-result-stats">
          <div>
            <dt>{T.resultTime}</dt>
            <dd>{formatTime(result.time)}</dd>
          </div>
          <div>
            <dt>{best.isNew ? T.resultNewBest : T.resultBest}</dt>
            <dd>{best.time !== null ? formatTime(best.time) : "–"}</dd>
          </div>
          <div>
            <dt>{T.resultAnswers}</dt>
            <dd>{correct} / {deckLength}</dd>
          </div>
          <div>
            <dt>{T.resultForms}</dt>
            <dd>{result.transforms}</dd>
          </div>
        </dl>

        <div className="game-result-actions">
          <button type="button" className="zp-start game-result-primary" onClick={onAgain}>{T.again}</button>
          <button type="button" className="zp-btn" onClick={onSettings}>{T.settings}</button>
        </div>

        <section>
          <h3 className="zp-legend">{T.standings}</h3>
          <ol className="zp-standings">
            {result.standings.map((s) => (
              <li key={s.id} className={s.player ? "is-player" : ""}>
                <Avatar id={s.avatar} size={32} />
                <span>{s.name}</span>
                <span className="zp-standing-time">{s.finished ? formatTime(s.time) : `~${formatTime(s.time)}`}</span>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h3 className="zp-legend">{T.resultReview}</h3>
          {missed.length === 0 ? (
            <p className="zp-perfect">{T.resultPerfect}</p>
          ) : (
            <ul className="zp-review">
              {missed.map((a) => (
                <li key={a.gate}>
                  <p className="zp-review-q">{a.question.prompt}</p>
                  <p>
                    <span className="zp-review-wrong">{a.question.options[a.chosen]}</span>
                    <span aria-hidden> → </span>
                    <span className="zp-review-right">{a.question.options[a.question.correct]}</span>
                  </p>
                  <p className="zp-review-explain">{a.question.explain}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </dialog>
  );
}
