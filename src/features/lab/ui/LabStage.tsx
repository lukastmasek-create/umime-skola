"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { readTheme } from "../draw";
import { fmt } from "../format";
import { Runner, SPEEDS } from "../runner";
import { T } from "../text";
import type { LabExperiment, Measurement } from "../types";
import { GraphPanel } from "./GraphPanel";
import { ParamControl } from "./ParamControl";
import { prefersReducedMotion } from "./useReducedMotion";

interface Snapshot {
  v: number;
  params: Record<string, number>;
  measures: Measurement[];
  done: string[];
  notes: Record<string, string>;
  playing: boolean;
  finished: boolean;
  speed: number;
  t: number;
  offscreen: boolean;
}

function makeSnapshot(r: Runner, offscreen: boolean, v: number): Snapshot {
  return {
    v,
    params: r.params,
    measures: r.measures(),
    done: Array.from(r.done),
    notes: Object.fromEntries(r.notes),
    playing: r.playing,
    finished: r.isFinished,
    speed: r.speed,
    t: r.state.t,
    offscreen,
  };
}

const card = "rounded-xl border-2 border-[var(--edge)] bg-[var(--surface)] p-4 text-[var(--foreground)]";
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-blue)]";
const btn = `inline-flex min-h-10 items-center justify-center gap-2 rounded-md border-2 border-[var(--edge)] bg-[var(--surface)] px-3 py-1.5 text-sm font-bold text-[var(--foreground)] hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-50 ${focus}`;

const Icon = ({ d }: { d: string }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden fill="currentColor">
    <path d={d} />
  </svg>
);
const ICON_PLAY = "M4 2.5v11l9-5.5z";
const ICON_PAUSE = "M3.5 2h3v12h-3zM9.5 2h3v12h-3z";
const ICON_STEP = "M3 2.5v11l7-5.5zM11.5 2h2v12h-2z";
const ICON_RESET = "M8 2a6 6 0 1 0 6 6h-2a4 4 0 1 1-1.2-2.8L9 7h5V2l-1.8 1.8A6 6 0 0 0 8 2z";

export default function LabStage({ experiment }: { experiment: LabExperiment }) {
  const [runner] = useState(() => {
    const r = new Runner(experiment);
    r.setPlaying(!prefersReducedMotion());
    return r;
  });
  const [reduced] = useState(prefersReducedMotion);
  const [snap, setSnap] = useState<Snapshot>(() => makeSnapshot(runner, false, 0));
  const [mode, setMode] = useState<"guided" | "free">("guided");
  const [fatal, setFatal] = useState<unknown>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const kickRef = useRef<() => void>(() => {});
  const versionRef = useRef(0);

  useEffect(() => {
    const root = rootRef.current, canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0, last = 0, lastSnap = 0, frames = 0;
    let visible = true, hidden = document.hidden, dirty = true;
    let theme = readTheme(root);
    const active = () => visible && !hidden;

    const publish = () => {
      versionRef.current++;
      setSnap(makeSnapshot(runner, !active(), versionRef.current));
    };

    const render = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (w < 2 || h < 2) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (++frames % 120 === 0) theme = readTheme(root);
      try {
        experiment.draw(ctx, runner.state, runner.params, { w, h }, theme, runner.hist);
      } catch (e) {
        setFatal(e);
      }
    };

    const tick = (now: number) => {
      raf = 0;
      if (!active()) return;
      const dt = last ? (now - last) / 1000 : 0;
      last = now;
      if (runner.playing) {
        runner.advance(dt);
        dirty = true;
      }
      if (dirty) {
        render();
        dirty = false;
      }
      if (!runner.playing || now - lastSnap > 100) {
        lastSnap = now;
        publish();
      }
      if (runner.playing) schedule();
    };

    function schedule() {
      if (!raf && active()) raf = requestAnimationFrame(tick);
    }

    const kick = () => {
      dirty = true;
      last = 0;
      schedule();
      publish();
    };
    kickRef.current = kick;

    const onVisible = () => {
      hidden = document.hidden;
      if (active()) {
        last = 0;
        dirty = true;
        schedule();
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      publish();
    };
    document.addEventListener("visibilitychange", onVisible);

    const io = new IntersectionObserver((entries) => {
      const e = entries[entries.length - 1];
      if (!e || e.isIntersecting === visible) return;
      visible = e.isIntersecting;
      onVisible();
    });
    io.observe(root);

    const ro = new ResizeObserver(() => {
      dirty = true;
      schedule();
    });
    ro.observe(canvas);

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onScheme = () => {
      theme = readTheme(root);
      dirty = true;
      schedule();
    };
    mq.addEventListener("change", onScheme);

    schedule();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      kickRef.current = () => {};
      document.removeEventListener("visibilitychange", onVisible);
      io.disconnect();
      ro.disconnect();
      mq.removeEventListener("change", onScheme);
    };
  }, [runner, experiment]);

  if (fatal) throw fatal;

  const act = (fn: () => void) => {
    fn();
    kickRef.current();
  };

  const togglePlay = () =>
    act(() => {
      if (runner.isFinished) runner.reset();
      runner.setPlaying(!runner.playing);
    });
  const stepOnce = () =>
    act(() => {
      runner.setPlaying(false);
      runner.run(Math.max(1, Math.round(runner.timeScale / 60 / runner.dt)));
    });
  const reset = () => act(() => runner.reset());

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === " " && tag !== "BUTTON" && !(e.target as HTMLElement).isContentEditable && (e.target as HTMLElement).getAttribute("role") !== "img") {
      e.preventDefault();
      togglePlay();
    } else if (e.key === "r" || e.key === "R") {
      reset();
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      if ((e.target as HTMLElement).getAttribute("role") === "img") return;
      const i = SPEEDS.indexOf(runner.speed as (typeof SPEEDS)[number]);
      const n = SPEEDS[Math.min(SPEEDS.length - 1, Math.max(0, i + (e.key === "ArrowUp" ? 1 : -1)))];
      act(() => runner.setSpeed(n));
      e.preventDefault();
    }
  };

  const doneCount = experiment.objectives.filter((o) => snap.done.includes(o.id)).length;

  return (
    <div ref={rootRef} onKeyDown={onKeyDown} className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_23rem]" role="group" aria-label={`${T.ui.stage}: ${experiment.title}`}>
      {/* scéna */}
      <div className="min-w-0 space-y-3">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border-2 border-[var(--edge)] bg-[var(--surface)] sm:aspect-[16/10]">
          <canvas ref={canvasRef} role="img" aria-label={`${T.ui.canvasLabel}: ${experiment.title}. ${experiment.summary}`} className="absolute inset-0 block h-full w-full" />
          {snap.offscreen && <p className="absolute inset-x-0 bottom-0 bg-[var(--surface)]/90 p-2 text-center text-xs text-[var(--muted)]">{T.ui.offscreen}</p>}
        </div>
        <div className={`${card} flex flex-wrap items-center gap-2 !p-3`} role="toolbar" aria-label={T.ui.stage}>
          <button type="button" onClick={togglePlay} aria-pressed={snap.playing && !snap.finished} className={`${btn} min-w-[7.5rem] !bg-[var(--accent-yellow)] !text-[#16132b]`}>
            <Icon d={snap.playing && !snap.finished ? ICON_PAUSE : ICON_PLAY} />
            {snap.playing && !snap.finished ? T.ui.pause : T.ui.play}
          </button>
          <button type="button" onClick={stepOnce} disabled={snap.finished} className={btn}>
            <Icon d={ICON_STEP} />
            {T.ui.step}
          </button>
          <button type="button" onClick={reset} className={btn}>
            <Icon d={ICON_RESET} />
            {T.ui.reset}
          </button>
          <label className="ml-auto flex items-center gap-2 text-sm font-semibold">
            {T.ui.speed}
            <select
              aria-label={T.ui.speedLabel}
              value={snap.speed}
              onChange={(e) => act(() => runner.setSpeed(Number(e.target.value)))}
              className={`rounded-md border-2 border-[var(--edge)] bg-[var(--surface)] px-2 py-1.5 text-sm ${focus}`}
            >
              {SPEEDS.map((s) => (
                <option key={s} value={s}>
                  {fmt(s, s < 1 ? 2 : 0)}×
                </option>
              ))}
            </select>
          </label>
          <p className="w-full text-xs text-[var(--muted)]" role="status">
            {snap.finished ? T.ui.finished : snap.playing ? T.ui.running : T.ui.paused} · t = {fmt(snap.t, snap.t < 100 ? 2 : 0)} s
            {reduced && <span className="block">{T.ui.reducedMotion}</span>}
          </p>
          <p className="w-full text-xs text-[var(--muted)]">{T.ui.shortcuts}</p>
        </div>
      </div>

      {/* postranní panel */}
      <div className="min-w-0 space-y-4 lg:row-span-2">
        <section className={card} aria-labelledby="lab-params">
          <h2 id="lab-params" className="mb-3 text-base font-bold">
            {T.ui.params}
          </h2>
          <div className="space-y-4">
            {experiment.params.map((d) => (
              <ParamControl key={d.id} def={d} value={snap.params[d.id]} onChange={(v) => act(() => runner.setParam(d.id, v))} />
            ))}
          </div>
        </section>

        <section className={card} aria-labelledby="lab-instruments">
          <h2 id="lab-instruments" className="mb-3 text-base font-bold">
            {T.ui.instruments}
          </h2>
          <dl className="grid grid-cols-2 gap-2">
            {snap.measures.map((m) => (
              <div key={m.id} className="min-w-0 rounded-lg border border-[var(--grid-edge,rgba(120,120,140,0.5))] bg-[var(--surface-muted)] p-2">
                <dt className="text-xs leading-tight text-[var(--muted)]">{m.label}</dt>
                <dd className="mt-1 text-lg font-bold tabular-nums leading-tight">
                  {Number.isFinite(m.value) ? fmt(m.value, m.digits ?? 2) : T.ui.noValue}
                  {Number.isFinite(m.value) && m.unit && <span className="ml-1 text-xs font-normal text-[var(--muted)]">{m.unit}</span>}
                  {m.note && <span className="block text-xs font-normal text-[var(--muted)]">{m.note}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={card} aria-labelledby="lab-objectives">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 id="lab-objectives" className="text-base font-bold">
              {T.ui.objectives}
              {mode === "guided" && (
                <span className="ml-2 text-sm font-normal text-[var(--muted)]">
                  {doneCount}/{experiment.objectives.length} {T.ui.objectivesDone}
                </span>
              )}
            </h2>
            <div role="group" aria-label={T.ui.modeLabel} className="inline-flex overflow-hidden rounded-md border-2 border-[var(--edge)]">
              {(["guided", "free"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mode === m}
                  onClick={() => setMode(m)}
                  className={`px-2.5 py-1 text-xs font-bold ${focus} ${mode === m ? "bg-[var(--accent-yellow)] text-[#16132b]" : "bg-[var(--surface)] text-[var(--foreground)]"}`}
                >
                  {m === "guided" ? T.ui.modeGuided : T.ui.modeFree}
                </button>
              ))}
            </div>
          </div>
          {mode === "free" ? (
            <p className="text-sm text-[var(--muted)]">{T.ui.freeText}</p>
          ) : (
            <>
              <ol className="space-y-2">
                {experiment.objectives.map((o) => {
                  const ok = snap.done.includes(o.id);
                  return (
                    <li key={o.id} className={`rounded-lg border-2 p-2.5 ${ok ? "border-[var(--accent-green)] bg-[var(--surface-muted)]" : "border-[var(--grid-edge,rgba(120,120,140,0.5))]"}`}>
                      <div className="flex items-start gap-2">
                        <span
                          aria-hidden
                          className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 text-xs font-black ${ok ? "border-[var(--accent-green)] bg-[var(--accent-green)] text-white" : "border-[var(--muted)]"}`}
                        >
                          {ok ? "✓" : ""}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold leading-snug">
                            {o.title}
                            <span className="sr-only"> — {ok ? T.ui.done : T.ui.todo}</span>
                          </p>
                          {snap.notes[o.id] && <p className="mt-0.5 text-xs tabular-nums text-[var(--muted)]">{snap.notes[o.id]}</p>}
                          {!ok && (
                            <details className="mt-1">
                              <summary className={`cursor-pointer text-xs font-semibold text-[var(--muted)] ${focus}`}>{T.ui.hintLabel}</summary>
                              <p className="mt-1 text-xs text-[var(--muted)]">{o.hint}</p>
                            </details>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
              <button type="button" onClick={() => act(() => runner.resetObjectives())} className={`${btn} mt-3 !min-h-9 text-xs`}>
                {T.ui.resetObjectives}
              </button>
            </>
          )}
        </section>
      </div>

      {/* grafy, vzorce, vysvětlení */}
      <div className="min-w-0 space-y-4">
        <section aria-labelledby="lab-graphs">
          <h2 id="lab-graphs" className="mb-2 text-base font-bold text-[var(--foreground)]">
            {T.ui.graphs}
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {experiment.graphs.map((g) => (
              <GraphPanel key={g.id} def={g} runner={runner} version={snap.v} />
            ))}
          </div>
        </section>

        <section className={card} aria-labelledby="lab-formulas">
          <h2 id="lab-formulas" className="mb-2 text-base font-bold">
            {T.ui.formulas}
          </h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {experiment.formulas.map((f) => (
              <li key={f.id} className="rounded-lg bg-[var(--surface-muted)] p-2.5">
                <p className="text-xs text-[var(--muted)]">{f.label}</p>
                <p className="mt-0.5 break-words font-mono text-sm font-semibold">{f.expr}</p>
                {f.value && (
                  <p className="mt-0.5 text-xs tabular-nums text-[var(--muted)]">
                    {T.ui.measuredNow}: <span className="font-bold text-[var(--foreground)]">{f.value(runner.state, snap.params)}</span>
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className={card} aria-labelledby="lab-explain">
          <h2 id="lab-explain" className="mb-2 text-base font-bold">
            {T.ui.explain}
          </h2>
          <div className="space-y-2 text-sm leading-relaxed text-[var(--foreground)]">
            {experiment.explain.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
