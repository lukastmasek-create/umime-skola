"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { EcosystemScene } from "./EcosystemScene";
import { PopulationChart } from "./PopulationChart";
import { explain } from "./explain";
import {
  DEFAULT_INITIAL,
  DEFAULT_PARAMS,
  YEAR,
  balance,
  carryingCapacity,
  createState,
  disturb,
  runDays,
  seasonOf,
  seasonTemp,
  type DisturbanceKind,
  type InitialPopulations,
  type SimParams,
  type SimState,
} from "./model";
import type { SceneInput } from "./sprites";
import { T } from "./text";

function subscribeMedia(query: string) {
  return (cb: () => void) => {
    const m = window.matchMedia(query);
    m.addEventListener("change", cb);
    return () => m.removeEventListener("change", cb);
  };
}
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeMedia("(prefers-reduced-motion: reduce)"),
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}
function useTabHidden(): boolean {
  return useSyncExternalStore(
    (cb) => {
      document.addEventListener("visibilitychange", cb);
      return () => document.removeEventListener("visibilitychange", cb);
    },
    () => document.hidden,
    () => false,
  );
}

const DISTURBANCES: DisturbanceKind[] = ["drought", "fire", "disease", "invasive", "weeding"];
const TONE_STYLE = {
  good: "border-[var(--accent-green)]",
  warn: "border-[var(--accent-yellow)]",
  bad: "border-[var(--danger)]",
  info: "border-[var(--border-soft)]",
} as const;

function Slider(props: {
  label: string;
  hint: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold">
          {props.label}
        </label>
        <output htmlFor={id} className="text-sm tabular-nums text-[var(--muted)]">
          {props.value}
          {props.unit ? ` ${props.unit}` : ""}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={props.min}
        max={props.max}
        step={props.step ?? 1}
        value={props.value}
        aria-describedby={`${id}-hint`}
        onChange={(e) => props.onChange(Number(e.target.value))}
        className="h-8 w-full cursor-pointer accent-[var(--brand-500)]"
      />
      <p id={`${id}-hint`} className="-mt-1 text-xs text-[var(--faint)]">
        {props.hint}
      </p>
    </div>
  );
}

const card = "rounded-2xl border-2 border-[var(--edge)] bg-[var(--surface)] p-4 sm:p-5";
const btn =
  "inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-[var(--edge)] bg-[var(--surface-muted)] px-4 py-2 text-sm font-bold hover:bg-[var(--brand-50)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-500)] disabled:opacity-50";
const btnPrimary = `${btn} !bg-[var(--brand-fill)] !text-white hover:!bg-[var(--brand-600)]`;

export default function Ecosystem() {
  const reduced = useReducedMotion();
  const tabHidden = useTabHidden();
  const rootRef = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);

  const [params, setParams] = useState<SimParams>(DEFAULT_PARAMS);
  const [init, setInit] = useState<InitialPopulations>(DEFAULT_INITIAL);
  const [seed, setSeed] = useState(2024);
  const [speed, setSpeed] = useState(12);
  const [running, setRunning] = useState(false);

  const [first] = useState(() => createState(DEFAULT_PARAMS, DEFAULT_INITIAL, 2024));
  const simRef = useRef<SimState>(first);
  const paramsRef = useRef(params);
  const textDay = useRef(0);
  const [snap, setSnap] = useState<SimState>(first);
  const [textSnap, setTextSnap] = useState<SimState>(first);

  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const publish = useCallback((s: SimState, force: boolean) => {
    simRef.current = s;
    setSnap(s);
    if (force || Math.floor(s.day / 7) !== Math.floor(textDay.current / 7)) {
      textDay.current = s.day;
      setTextSnap(s);
    }
  }, []);

  const active = running && onScreen && !tabHidden;

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let lastUi = 0;
    const tick = (now: number) => {
      acc += Math.min(0.25, (now - last) / 1000) * speed;
      last = now;
      const n = Math.min(40, Math.floor(acc));
      if (n > 0) {
        acc -= n;
        simRef.current = runDays(simRef.current, paramsRef.current, n);
        if (now - lastUi > 70) {
          lastUi = now;
          publish(simRef.current, false);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, speed, publish]);

  const restart = useCallback(
    (nextInit: InitialPopulations, nextSeed: number, nextParams: SimParams) => {
      publish(createState(nextParams, nextInit, nextSeed), true);
    },
    [publish],
  );

  const setEnv = (patch: Partial<SimParams>) => {
    const next = { ...params, ...patch };
    paramsRef.current = next;
    setParams(next);
  };
  const setPop = (patch: Partial<InitialPopulations>) => {
    const next = { ...init, ...patch };
    setInit(next);
    setRunning(false);
    restart(next, seed, params);
  };
  const doDisturb = (k: DisturbanceKind) => publish(disturb(simRef.current, k), true);
  const stepWeek = () => publish(runDays(simRef.current, paramsRef.current, 7), true);

  const bal = useMemo(() => balance(snap, params), [snap, params]);
  const insights = useMemo(() => explain(textSnap, params), [textSnap, params]);

  const scene: SceneInput = useMemo(() => {
    const season = seasonOf(snap.day);
    const rain = params.rainfall * Math.exp(snap.weather) * (snap.droughtLeft > 0 ? 0.08 : 1);
    const fire = [...snap.events].reverse().find((e) => e.kind === "fire");
    return {
      day: snap.day,
      season,
      plants: snap.plants,
      invasive: snap.invasive,
      herbivores: snap.herbivores,
      predators: snap.predators,
      capacity: carryingCapacity(params.food),
      soilWater: snap.soilWater,
      temp: seasonTemp(snap.day, params),
      droughtActive: snap.droughtLeft > 0,
      sick: snap.diseaseLeft > 0,
      rainy: rain > 62 && season !== 0 && snap.day > 0,
      fireAge: fire ? snap.day - fire.day : null,
    };
  }, [snap, params]);

  const chartScale = useMemo(
    () => ({
      plants: Math.max(carryingCapacity(params.food), snap.peak.plants),
      herbivores: Math.max(40, snap.peak.herbivores),
      predators: Math.max(5, snap.peak.predators),
    }),
    [params.food, snap.peak],
  );

  const year = Math.floor(snap.day / YEAR) + 1;
  const dayInYear = snap.day % YEAR;
  const fmt1 = (n: number) => (Math.round(n * 10) / 10).toString().replace(".", ",");

  return (
    <div ref={rootRef} className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="grid min-w-0 content-start gap-5">
        <section className={card} aria-label={T.title}>
          <EcosystemScene input={scene} animate={!reduced && onScreen && !tabHidden} />
          <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
            {[
              [T.stats.day, `${dayInYear + 1}. den, ${year}. rok (${T.seasons[seasonOf(snap.day)]})`],
              [T.stats.plants, Math.round(snap.plants + snap.invasive).toString() + (snap.invasive > 1 ? ` (z toho plevel ${Math.round(snap.invasive)})` : "")],
              [T.stats.herbivores, snap.herbivores > 0 ? Math.round(snap.herbivores).toString() : T.stats.extinct],
              [T.stats.predators, snap.predators > 0 ? fmt1(snap.predators) : T.stats.extinct],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-[var(--surface-muted)] px-3 py-2">
                <dt className="text-xs text-[var(--faint)]">{k}</dt>
                <dd className="font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          {(reduced || !onScreen || tabHidden) && (
            <p className="mt-2 text-xs text-[var(--muted)]" role="status">
              {reduced ? T.reducedMotion : T.hiddenPaused}
            </p>
          )}
        </section>

        <section className={card}>
          <h2 className="mb-3 text-lg font-bold">{T.chartTitle}</h2>
          <PopulationChart history={snap.history} scale={chartScale} />
        </section>

        <section className={card} aria-live="polite">
          <h2 className="mb-3 text-lg font-bold">{T.insightsTitle}</h2>
          <ul className="grid gap-2">
            {insights.map((i) => (
              <li key={i.id} className={`rounded-lg border-l-4 bg-[var(--surface-muted)] px-3 py-2 text-sm leading-relaxed ${TONE_STYLE[i.tone]}`}>
                <span className="mr-2 text-xs font-bold uppercase tracking-wide text-[var(--faint)]">{T.insightTone[i.tone]}</span>
                {i.text}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid min-w-0 content-start gap-5">
        <section className={card}>
          <h2 className="mb-3 text-lg font-bold">{T.controls}</h2>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnPrimary} onClick={() => setRunning((r) => !r)} aria-pressed={running}>
              {running ? T.pause : T.play}
            </button>
            <button type="button" className={btn} onClick={stepWeek}>
              {T.step}
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                setRunning(false);
                restart(init, seed, params);
              }}
            >
              {T.restart}
            </button>
          </div>
          <div className="mt-3 grid gap-3">
            <Slider label={T.speed} unit={T.speedUnit} hint="" value={speed} min={2} max={60} onChange={setSpeed} />
            <div className="flex items-end gap-2">
              <label className="grid flex-1 text-sm font-semibold">
                {T.seed}
                <input
                  type="number"
                  inputMode="numeric"
                  value={seed}
                  onChange={(e) => setSeed(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
                  className="mt-1 min-h-11 rounded-lg border-2 border-[var(--field-border)] bg-[var(--surface)] px-3"
                />
              </label>
              <button
                type="button"
                className={btn}
                onClick={() => {
                  const next = Math.floor(Math.random() * 99999) + 1;
                  setSeed(next);
                  setRunning(false);
                  restart(init, next, params);
                }}
              >
                {T.newSeed}
              </button>
            </div>
          </div>
        </section>

        <section className={card} role="group" aria-labelledby="bal-h">
          <h2 id="bal-h" className="text-lg font-bold">
            {T.balanceTitle}
          </h2>
          <div
            role="meter"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={bal.score}
            aria-valuetext={T.balanceDesc(bal.score, T.balanceLabels[bal.label])}
            aria-label={T.balanceTitle}
            className="mt-2 h-4 overflow-hidden rounded-full bg-[var(--surface-muted)]"
          >
            <div
              className="h-full transition-[width] duration-500 motion-reduce:transition-none"
              style={{
                width: `${bal.score}%`,
                background: bal.score >= 75 ? "var(--accent-green)" : bal.score >= 50 ? "var(--accent-yellow)" : "var(--danger)",
              }}
            />
          </div>
          <p className="mt-2 font-bold">
            {bal.score} / 100 · {T.balanceLabels[bal.label]}
          </p>
          <ul className="mt-2 grid gap-1 text-xs text-[var(--muted)]">
            {(Object.keys(bal.parts) as (keyof typeof bal.parts)[]).map((k) => (
              <li key={k} className="flex justify-between gap-3">
                <span>{T.balanceParts[k]}</span>
                <span className="tabular-nums">{Math.round(bal.parts[k] * 100)} %</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={card}>
          <h2 className="mb-3 text-lg font-bold">{T.envTitle}</h2>
          <div className="grid gap-3">
            <Slider {...T.sliders.temperature} value={params.temperature} min={-5} max={25} onChange={(v) => setEnv({ temperature: v })} />
            <Slider {...T.sliders.rainfall} value={params.rainfall} min={0} max={100} onChange={(v) => setEnv({ rainfall: v })} />
            <Slider {...T.sliders.food} value={params.food} min={0} max={100} onChange={(v) => setEnv({ food: v })} />
            <Slider {...T.sliders.water} value={params.water} min={0} max={100} onChange={(v) => setEnv({ water: v })} />
          </div>
        </section>

        <section className={card}>
          <h2 className="mb-1 text-lg font-bold">{T.disturbTitle}</h2>
          <p className="mb-3 text-xs text-[var(--faint)]">{T.disturbHint}</p>
          <div className="grid grid-cols-2 gap-2">
            {DISTURBANCES.map((k) => (
              <button key={k} type="button" className={btn} onClick={() => doDisturb(k)} title={T.disturbances[k].hint} aria-label={`${T.disturbances[k].label}. ${T.disturbances[k].hint}`}>
                {T.disturbances[k].label}
              </button>
            ))}
          </div>
        </section>

        <section className={card}>
          <h2 className="mb-1 text-lg font-bold">{T.popTitle}</h2>
          <p className="mb-3 text-xs text-[var(--faint)]">{T.popHint}</p>
          <div className="grid gap-3">
            <Slider {...T.sliders.plants} value={init.plants} min={0} max={1000} step={10} onChange={(v) => setPop({ plants: v })} />
            <Slider {...T.sliders.herbivores} value={init.herbivores} min={0} max={200} onChange={(v) => setPop({ herbivores: v })} />
            <Slider {...T.sliders.predators} value={init.predators} min={0} max={30} onChange={(v) => setPop({ predators: v })} />
          </div>
        </section>
      </div>
    </div>
  );
}
