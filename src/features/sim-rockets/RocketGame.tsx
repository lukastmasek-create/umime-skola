"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useElementSize, useReducedMotion, useSimActive } from "../sim-common/hooks";
import { addPart, commit, movePart, newHistory, parseRocket, redo, removePart, serializeRocket, undo, type History } from "./design";
import { DEFAULT_AP } from "./autopilot";
import { advance, type AttitudeMode, type Controls } from "./control";
import { checkMissionDesign, getMission, missionProgress, MISSIONS } from "./missions";
import { FULL_ENV, ignite, initialState, jettisonStage, PLANET, type FlightState } from "./physics";
import { KIND_ORDER, PARTS, PART_BY_ID, type PartKind } from "./parts";
import { PRESETS } from "./presets";
import { drawLocal, drawMap } from "./render";
import { analyzeRocket, stageDeltaV, totalDeltaV, type RocketDesign } from "./rocket";
import { telemetry, type Telemetry } from "./telemetry";
import { T, fmtKm, fmtMass, fmtMoney, fmtSpeed, fmtTime } from "./text";

const SAVE_KEY = "umime-sim-rockets:save";
const DONE_KEY = "umime-sim-rockets:done";
const SIM_DT = 0.05;
const WARPS = [1, 2, 5, 10, 50, 100];

function storageGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function storageSet(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
function readDone(): string[] {
  try {
    const v = JSON.parse(storageGet(DONE_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

const btn =
  "btn-secondary inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50";
const btnPrimary =
  "btn-primary inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50";
const card = "rounded-xl border-2 border-[var(--edge)] bg-[var(--surface)] p-3";

const KIND_LABEL: Record<PartKind, string> = {
  engine: "Motory",
  tank: "Nádrže",
  decoupler: "Oddělovače",
  payload: "Náklad",
  nose: "Kryt",
};

type Tab = "build" | "fly";

export function RocketGame() {
  const [missionId, setMissionId] = useState(MISSIONS[0].id);
  const [done, setDone] = useState<string[]>(readDone);
  const [hist, setHist] = useState<History<RocketDesign>>(() => newHistory(PRESETS[0].design));
  const [tab, setTab] = useState<Tab>("build");
  const [msg, setMsg] = useState("");
  const mission = getMission(missionId);
  const design = hist.present;
  const info = useMemo(() => analyzeRocket(design), [design]);

  const markDone = useCallback((id: string) => {
    setDone((d) => {
      if (d.includes(id)) return d;
      const next = [...d, id];
      storageSet(DONE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const edit = useCallback((next: RocketDesign, text?: string) => {
    setHist((h) => commit(h, next));
    if (text) setMsg(text);
  }, []);

  const lesson = (T.lessons as Record<string, { title: string; body: string }>)[mission.lesson];
  const objective =
    mission.objective.kind === "altitude"
      ? T.objectives.altitude(mission.objective.meters)
      : mission.objective.kind === "orbit"
        ? T.objectives.orbit(mission.objective.periAlt, mission.objective.apoAlt)
        : T.objectives.free;

  return (
    <div className="space-y-4">
      <nav aria-label={T.missions} className="flex flex-wrap gap-2">
        {MISSIONS.map((m, i) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={m.id === missionId}
            onClick={() => setMissionId(m.id)}
            className={`${btn} ${m.id === missionId ? "!bg-[var(--brand-fill)] !text-white" : ""}`}
          >
            <span className="tabular-nums text-xs opacity-80">{m.objective.kind === "free" ? "∞" : i + 1}</span>
            {m.name}
            {done.includes(m.id) && <span className="sr-only"> ({T.objectiveDone})</span>}
            {done.includes(m.id) && <span aria-hidden className="inline-block h-2 w-2 bg-[var(--accent-green)]" />}
          </button>
        ))}
      </nav>

      <div className={`${card} text-sm`}>
        <p className="font-bold">{mission.brief}</p>
        <p className="mt-1 text-[var(--muted)]">
          {T.objectiveOpen}: {objective}. {T.budget}: {mission.budget === null ? T.unlimited : fmtMoney(mission.budget)}.
          {mission.minPayload > 0 && ` ${T.payload}: min. ${fmtMass(mission.minPayload)}.`}
        </p>
      </div>

      <div role="tablist" aria-label="Režim" className="flex gap-2">
        {(["build", "fly"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            id={`rk-tab-${t}`}
            aria-selected={tab === t}
            aria-controls={`rk-panel-${t}`}
            onClick={() => setTab(t)}
            className={`${btn} ${tab === t ? "!bg-[var(--brand-fill)] !text-white" : ""}`}
          >
            {T.tabs[t]}
          </button>
        ))}
      </div>

      {tab === "build" ? (
        <div id="rk-panel-build" role="tabpanel" aria-labelledby="rk-tab-build">
          <Builder
            design={design}
            info={info}
            hist={hist}
            setHist={setHist}
            edit={edit}
            missionId={missionId}
            msg={msg}
            setMsg={setMsg}
            onFly={() => setTab("fly")}
          />
        </div>
      ) : (
        <div id="rk-panel-fly" role="tabpanel" aria-labelledby="rk-tab-fly">
          <Flight
            key={JSON.stringify(design.parts) + missionId}
            design={design}
            missionId={missionId}
            onBuild={() => setTab("build")}
            onDone={markDone}
          />
        </div>
      )}

      {lesson && (
        <section className="rounded-xl border-2 border-[var(--accent-yellow)] bg-[var(--surface)] p-3 text-sm">
          <h3 className="font-bold">{lesson.title}</h3>
          <p className="mt-1 text-[var(--muted)]">{lesson.body}</p>
        </section>
      )}
      <details className="rounded-xl border-2 border-[var(--border-soft)] bg-[var(--surface)] p-3 text-sm">
        <summary className="cursor-pointer font-bold">{T.basics.title}</summary>
        <dl className="mt-2 grid gap-2 sm:grid-cols-2">
          {T.basics.items.map((it) => (
            <div key={it.h}>
              <dt className="font-bold">{it.h}</dt>
              <dd className="text-[var(--muted)]">{it.p}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  );
}

// ------------------------------------------------------------------ Stavba

function Builder({
  design,
  info,
  hist,
  setHist,
  edit,
  missionId,
  msg,
  setMsg,
  onFly,
}: {
  design: RocketDesign;
  info: ReturnType<typeof analyzeRocket>;
  hist: History<RocketDesign>;
  setHist: (f: (h: History<RocketDesign>) => History<RocketDesign>) => void;
  edit: (d: RocketDesign, text?: string) => void;
  missionId: string;
  msg: string;
  setMsg: (s: string) => void;
  onFly: () => void;
}) {
  const mission = getMission(missionId);
  const dvs = useMemo(() => stageDeltaV(info), [info]);
  const total = useMemo(() => totalDeltaV(info), [info]);
  const missionIssues = checkMissionDesign(mission, info);
  const lowTwr = info.stages.length > 0 && dvs[0] && dvs[0].twr < 1 && info.stages[0].engines.length > 0;
  const stageNoEngine = info.stages.some((s, i) => s.engines.length === 0 && s.fuel > 0 && i < info.stages.length);
  const blocked = info.issues.length > 0;
  const overBudget = mission.budget !== null && info.cost > mission.budget;

  const save = () => setMsg(storageSet(SAVE_KEY, serializeRocket(design)) ? T.saved : T.storageUnavailable);
  const load = () => {
    const raw = storageGet(SAVE_KEY);
    const d = parseRocket(raw);
    if (!d) {
      setMsg(raw === null ? T.nothingSaved : T.storageUnavailable);
      return;
    }
    edit(d, T.loaded);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-3">
        <section className={card} aria-label={T.presets}>
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-[var(--faint)]">{T.presets}</h2>
          <ul className="grid gap-2 sm:grid-cols-3">
            {PRESETS.map((p) => (
              <li key={p.id} className="flex flex-col justify-between gap-2 rounded-lg border border-[var(--border-soft)] p-2 text-xs">
                <div>
                  <p className="text-sm font-bold">{p.name}</p>
                  <p className="text-[var(--muted)]">{p.note}</p>
                </div>
                <button type="button" className={btn} onClick={() => edit(p.design, p.name)}>
                  {T.loadPreset}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className={card} aria-label={T.partsTitle}>
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-[var(--faint)]">{T.partsTitle}</h2>
          {KIND_ORDER.map((kind) => (
            <div key={kind} className="mb-2">
              <h3 className="mb-1 text-xs font-bold text-[var(--muted)]">{KIND_LABEL[kind]}</h3>
              <ul className="grid gap-2 sm:grid-cols-2">
                {PARTS.filter((p) => p.kind === kind).map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => edit(addPart(design, p.id), `${p.name}: ${T.addToTop.toLowerCase()}`)}
                      className="btn-secondary flex w-full items-start gap-2 px-2 py-2 text-left text-xs"
                      title={p.note}
                    >
                      <span aria-hidden className="mt-0.5 inline-block h-4 w-3 shrink-0 border border-black" style={{ background: p.color }} />
                      <span className="min-w-0">
                        <span className="block text-sm font-bold">{p.name}</span>
                        <span className="block font-normal opacity-80">
                          {fmtMass(p.mass + p.fuel)}
                          {p.thrust > 0 && ` · ${Math.round(p.thrust / 1000)} kN · Isp ${p.ispSl}/${p.ispVac} s`}
                          {p.fuel > 0 && ` · palivo ${fmtMass(p.fuel)}`}
                          {` · ${fmtMoney(p.cost)}`}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      </div>

      <div className="space-y-3">
        <section className={card} aria-label={T.stackTitle}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--faint)]">{T.stackTitle}</h2>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btn} disabled={!hist.past.length} onClick={() => setHist((h) => undo(h))}>
                {T.undo}
              </button>
              <button type="button" className={btn} disabled={!hist.future.length} onClick={() => setHist((h) => redo(h))}>
                {T.redo}
              </button>
              <button type="button" className={btn} disabled={!design.parts.length} onClick={() => edit({ parts: [] })}>
                {T.clear}
              </button>
              <button type="button" className={btn} onClick={save}>
                {T.save}
              </button>
              <button type="button" className={btn} onClick={load}>
                {T.load}
              </button>
            </div>
          </div>
          <p role="status" aria-live="polite" className="min-h-[1.25rem] text-xs text-[var(--muted)]">
            {msg}
          </p>
          {design.parts.length === 0 ? (
            <p className="rounded-lg border-2 border-dashed border-[var(--border-soft)] p-4 text-sm text-[var(--muted)]">{T.stackEmpty}</p>
          ) : (
            <StackView design={design} info={info} edit={edit} />
          )}
        </section>

        <section className={card} aria-label={T.stats.title}>
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-[var(--faint)]">{T.stats.title}</h2>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
            <dt className="text-[var(--muted)]">{T.stats.mass}</dt>
            <dd className="text-right font-bold">{fmtMass(info.totalMass)}</dd>
            <dt className="text-[var(--muted)]">{T.stats.fuel}</dt>
            <dd className="text-right">{fmtMass(info.totalFuel)}</dd>
            <dt className="text-[var(--muted)]">{T.stats.payloadMass}</dt>
            <dd className="text-right">{fmtMass(info.payloadMass)}</dd>
            <dt className="text-[var(--muted)]">{T.stats.cost}</dt>
            <dd className={`text-right font-bold ${overBudget ? "text-[var(--danger)]" : ""}`}>{fmtMoney(info.cost)}</dd>
            <dt className="text-[var(--muted)]">{T.stats.twr}</dt>
            <dd className={`text-right font-bold ${lowTwr ? "text-[var(--danger)]" : ""}`}>{dvs[0] ? dvs[0].twr.toFixed(2) : "-"}</dd>
            <dt className="text-[var(--muted)]">{T.stats.dv}</dt>
            <dd className="text-right font-bold">{fmtSpeed(total)}</dd>
            <dt className="text-[var(--muted)]">{T.stats.stages}</dt>
            <dd className="text-right">{info.stages.filter((s) => s.parts.length).length}</dd>
          </dl>
          {mission.budget !== null && (
            <div className="mt-2 h-2 w-full bg-[var(--surface-muted)]" aria-hidden>
              <div className={`h-full ${overBudget ? "bg-[var(--danger-fill)]" : "bg-[var(--accent-green)]"}`} style={{ width: `${Math.min(100, (info.cost / mission.budget) * 100)}%` }} />
            </div>
          )}
          <ul className="mt-2 space-y-1 text-xs" aria-live="polite">
            {info.issues.map((i) => (
              <li key={i} className="text-[var(--danger)]">
                {T.issue[i]}
              </li>
            ))}
            {lowTwr && <li className="text-[var(--warning-text)]">{T.warn.lowTwr}</li>}
            {stageNoEngine && <li className="text-[var(--warning-text)]">{T.warn.stageNoEngine}</li>}
            {missionIssues.includes("budget") && <li className="text-[var(--warning-text)]">{T.warn.budget}</li>}
            {missionIssues.includes("payload") && <li className="text-[var(--warning-text)]">{T.warn.payload}</li>}
          </ul>
        </section>

        {dvs.length > 0 && info.totalFuel > 0 && (
          <section className={card} aria-label={T.dvTable.title}>
            <h2 className="text-sm font-bold">{T.dvTable.title}</h2>
            <p className="mt-1 font-mono text-xs text-[var(--warning-text)]">{T.dvTable.formula}</p>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[420px] text-left text-xs">
                <thead className="text-[var(--faint)]">
                  <tr>
                    <th className="py-1 pr-2">{T.dvTable.stage}</th>
                    <th className="pr-2">{T.dvTable.m0}</th>
                    <th className="pr-2">{T.dvTable.m1}</th>
                    <th className="pr-2">{T.dvTable.isp}</th>
                    <th className="pr-2">{T.dvTable.dv}</th>
                    <th className="pr-2">{T.dvTable.twr}</th>
                    <th>{T.dvTable.burn}</th>
                  </tr>
                </thead>
                <tbody>
                  {dvs.map((d) => (
                    <tr key={d.index} className="border-t border-[var(--border-soft)]">
                      <td className="py-1 pr-2 tabular-nums">{d.index + 1}</td>
                      <td className="pr-2">{fmtMass(d.m0)}</td>
                      <td className="pr-2">{fmtMass(d.m1)}</td>
                      <td className="pr-2">{info.stages[d.index].ispVac.toFixed(0)} s</td>
                      <td className="pr-2 font-bold">{fmtSpeed(d.dv)}</td>
                      <td className="pr-2">{d.twr.toFixed(2)}</td>
                      <td>{fmtTime(d.burnTime)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-[var(--muted)]">{T.dvTable.note}</p>
          </section>
        )}

        <button type="button" className={`${btnPrimary} w-full`} onClick={onFly} disabled={blocked}>
          {T.toFlight}
        </button>
      </div>
    </div>
  );
}

function StackView({ design, info, edit }: { design: RocketDesign; info: ReturnType<typeof analyzeRocket>; edit: (d: RocketDesign, t?: string) => void }) {
  // Zobrazí se shora dolů; číslo stupně podle oddělovačů.
  const stageOf: number[] = [];
  let st = 0;
  for (const id of design.parts) {
    stageOf.push(st);
    if (PART_BY_ID[id]?.kind === "decoupler") st++;
  }
  void info;
  const rows = design.parts.map((id, index) => ({ id, index })).reverse();
  return (
    <ol className="space-y-1" aria-label={T.stackTitle}>
      {rows.map(({ id, index }) => {
        const p = PART_BY_ID[id];
        if (!p) return null;
        const first = index === design.parts.length - 1 || stageOf[index + 1] !== stageOf[index];
        return (
          <li key={`${id}-${index}`}>
            {first && <p className="mb-0.5 mt-1 text-xs font-bold uppercase tracking-widest text-[var(--faint)]">{T.stageLabel} {stageOf[index] + 1}</p>}
            <div className="flex items-center gap-2 rounded-lg border border-[var(--border-soft)] bg-[var(--surface-muted)] p-1.5">
              <span
                aria-hidden
                className="inline-block shrink-0 border-2 border-black"
                style={{ background: p.color, width: Math.max(18, p.diameter * 14), height: Math.max(12, p.length * 5) }}
              />
              <span className="min-w-0 flex-1 text-sm">
                <span className="font-bold">{p.name}</span>
                <span className="ml-2 text-xs text-[var(--muted)]">{fmtMass(p.mass + p.fuel)}</span>
              </span>
              <button type="button" className="btn-secondary px-2 py-1 text-xs" disabled={index === design.parts.length - 1} onClick={() => edit(movePart(design, index, 1))} aria-label={`${T.moveUp}: ${p.name}`}>
                ↑
              </button>
              <button type="button" className="btn-secondary px-2 py-1 text-xs" disabled={index === 0} onClick={() => edit(movePart(design, index, -1))} aria-label={`${T.moveDown}: ${p.name}`}>
                ↓
              </button>
              <button type="button" className="btn-secondary px-2 py-1 text-xs" onClick={() => edit(removePart(design, index))} aria-label={`${T.remove}: ${p.name}`}>
                ×
              </button>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// -------------------------------------------------------------------- Let

type View = "local" | "map";

function Flight({ design, missionId, onBuild, onDone }: { design: RocketDesign; missionId: string; onBuild: () => void; onDone: (id: string) => void }) {
  const info = useMemo(() => analyzeRocket(design), [design]);
  const mission = getMission(missionId);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useElementSize(wrapRef);
  const active = useSimActive(wrapRef);
  const reduced = useReducedMotion();

  const defaultTarget = mission.objective.kind === "orbit" ? Math.max(100_000, (mission.objective.apoAlt ?? 0) + 10_000) : 100_000;
  const [flight, setFlight] = useState<FlightState>(() => initialState(info));
  const simRef = useRef<FlightState>(flight);
  const [tel, setTel] = useState<Telemetry>(() => telemetry(flight, info));
  const [progressDone, setProgressDone] = useState(false);
  const [mode, setMode] = useState<AttitudeMode>("auto");
  const [pitchDeg, setPitchDeg] = useState(0);
  const [throttle, setThrottle] = useState(100);
  const [autoStage, setAutoStage] = useState(true);
  const [targetAlt, setTargetAlt] = useState(defaultTarget);
  const [warp, setWarp] = useState(1);
  const [paused, setPaused] = useState(false);
  const [view, setView] = useState<View>("local");
  const [phase, setPhase] = useState("");
  const [announce, setAnnounce] = useState("");
  const [events, setEvents] = useState(flight.events);

  const controls: Controls = useMemo(
    () => ({ mode, pitchDeg, throttle: throttle / 100, autoStage, ap: { ...DEFAULT_AP, targetAlt } }),
    [mode, pitchDeg, throttle, autoStage, targetAlt],
  );
  const uiRef = useRef({ controls, warp, paused, view, reduced, progressDone, mission, info });
  useEffect(() => {
    uiRef.current = { controls, warp, paused, view, reduced, progressDone, mission, info };
  });
  const timeRef = useRef(0);
  const accRef = useRef(0);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !size.w || !size.h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = Math.round(size.w * dpr);
    const ch = Math.round(size.h * dpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const u = uiRef.current;
    const o = {
      w: size.w,
      h: size.h,
      time: timeRef.current,
      animate: !u.reduced,
      targetPeriAlt: u.mission.objective.kind === "orbit" ? u.mission.objective.periAlt : null,
    };
    if (u.view === "local") drawLocal(ctx, simRef.current, u.info, o);
    else drawMap(ctx, simRef.current, u.info, o);
  }, [size.w, size.h]);

  useEffect(() => {
    draw();
  });

  const syncHud = useCallback(() => {
    const s = simRef.current;
    const u = uiRef.current;
    setTel(telemetry(s, u.info));
    setEvents((prev) => (prev.length === s.events.length ? prev : [...s.events]));
    setFlight({ ...s });
    if (!u.progressDone) {
      const p = missionProgress(u.mission, s, u.info);
      const designOk = checkMissionDesign(u.mission, u.info).length === 0;
      if (p.done && designOk) {
        setProgressDone(true);
        onDone(u.mission.id);
      }
    }
  }, [onDone]);

  const running = flight.status === "flight";
  useEffect(() => {
    if (!active || paused || !running) return;
    let raf = 0;
    let last = performance.now();
    let hudAt = 0;
    const frame = (now: number) => {
      const real = Math.min(0.1, (now - last) / 1000);
      last = now;
      timeRef.current += real;
      const s = simRef.current;
      const u = uiRef.current;
      if (s.status === "flight") {
        const t = telemetry(s, u.info);
        // Vysoké zrychlení času jen mimo atmosféru a bez tahu.
        const maxWarp = t.thrusting || t.alt < PLANET.atmTop ? 10 : 100;
        accRef.current += real * Math.min(u.warp, maxWarp);
        let n = 0;
        while (accRef.current >= SIM_DT && n < 600 && s.status === "flight") {
          const cmd = advance(s, u.info, FULL_ENV, SIM_DT, u.controls);
          if (cmd) setPhaseOnce(cmd.phase);
          accRef.current -= SIM_DT;
          n++;
        }
        if (n >= 600) accRef.current = 0;
      }
      if (now - hudAt > 120 || s.status !== "flight") {
        hudAt = now;
        syncHud();
      }
      draw();
      raf = requestAnimationFrame(frame);
    };
    let lastPhase = "";
    const setPhaseOnce = (p: string) => {
      if (p !== lastPhase) {
        lastPhase = p;
        setPhase(p);
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [active, paused, running, draw, syncHud]);

  const blocked = info.issues.length > 0;
  const launch = () => {
    const s = simRef.current;
    if (s.status !== "pad" || blocked) return;
    ignite(s);
    setPaused(false);
    setAnnounce(T.events.ignite);
    syncHud();
  };
  const stage = () => {
    const s = simRef.current;
    if (s.status === "pad") return launch();
    if (jettisonStage(s, info)) {
      setAnnounce(`${T.events.stage} ${s.stage + 1}`);
      syncHud();
    }
  };
  const reset = () => {
    const s = initialState(info);
    simRef.current = s;
    accRef.current = 0;
    setFlight(s);
    setTel(telemetry(s, info));
    setEvents([]);
    setProgressDone(false);
    setPhase("");
    setPaused(false);
    setAnnounce(T.statusMsg.pad);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === " " || k === "enter") {
      e.preventDefault();
      stage();
    } else if (k === "w") setThrottle((t) => Math.min(100, t + 10));
    else if (k === "s") setThrottle((t) => Math.max(0, t - 10));
    else if (k === "a" || e.key === "ArrowLeft") {
      e.preventDefault();
      setMode((m) => (m === "auto" ? "pitch" : m));
      setPitchDeg((p) => Math.max(-90, p - 2));
    } else if (k === "d" || e.key === "ArrowRight") {
      e.preventDefault();
      setMode((m) => (m === "auto" ? "pitch" : m));
      setPitchDeg((p) => Math.min(180, p + 2));
    } else if (k === "p") setMode((m) => (m === "auto" ? "pitch" : "auto"));
    else if (k === ".") setWarp((w) => WARPS[Math.min(WARPS.length - 1, WARPS.indexOf(w) + 1)] ?? w);
    else if (k === ",") setWarp((w) => WARPS[Math.max(0, WARPS.indexOf(w) - 1)] ?? w);
  };

  const thr = tel.thrusting;
  const status = flight.status;
  const nextAp = mode === "auto" ? phase : "";
  const dvDiff = tel.dvIdeal > 0 ? ((tel.dvSpent - tel.dvIdeal) / tel.dvIdeal) * 100 : 0;
  const prog = missionProgress(mission, flight, info);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-3">
        <div ref={wrapRef} className="relative aspect-[4/3] min-h-[280px] w-full overflow-hidden rounded-xl border-2 border-[var(--edge)] bg-[#05040f] sm:aspect-[16/10]">
          <canvas
            ref={canvasRef}
            tabIndex={0}
            role="application"
            aria-label={`${T.canvasLabel}. ${T.canvasHelp}`}
            aria-describedby="rocket-status"
            onKeyDown={onKey}
            className="absolute inset-0 h-full w-full [image-rendering:pixelated]"
          />
          <div className="pointer-events-none absolute left-2 top-2 flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded bg-black/60 px-2 py-1 text-white">{T.status[status]}</span>
            <span className="rounded bg-black/60 px-2 py-1 text-white">
              {fmtTime(tel.t)} · {fmtKm(tel.alt)} · {fmtSpeed(tel.speed)}
            </span>
            {nextAp && <span className="rounded bg-black/60 px-2 py-1 text-white">{T.phases[nextAp as keyof typeof T.phases]}</span>}
          </div>
          {(progressDone || prog.done) && mission.objective.kind !== "free" && (
            <div className="pointer-events-none absolute right-2 top-2 rounded bg-[var(--accent-green)] px-2 py-1 text-xs font-bold text-black">{T.objectiveDone}</div>
          )}
        </div>
        <p id="rocket-status" role="status" aria-live="polite" className="min-h-[1.25rem] text-sm text-[var(--muted)]">
          {announce || T.statusMsg[status]}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {status === "pad" ? (
            <button type="button" className={btnPrimary} onClick={launch} disabled={blocked}>
              {T.launch}
            </button>
          ) : (
            <button type="button" className={btnPrimary} onClick={stage} disabled={status !== "flight" || tel.stage >= tel.stages - 1}>
              {T.stageBtn}
            </button>
          )}
          <button type="button" className={btn} onClick={() => setPaused((p) => !p)} disabled={status !== "flight"}>
            {paused ? T.resume : T.pause}
          </button>
          <button type="button" className={btn} onClick={reset}>
            {T.reset}
          </button>
          <button type="button" className={btn} onClick={onBuild}>
            {T.toBuild}
          </button>
          <div role="group" aria-label={T.viewLabel} className="ml-auto flex gap-1">
            {(["local", "map"] as const).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`${btn} ${view === v ? "!bg-[var(--brand-fill)] !text-white" : ""}`}>
                {T.views[v]}
              </button>
            ))}
          </div>
        </div>

        <section className={`${card} grid gap-3 sm:grid-cols-2`} aria-label="Řízení">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--faint)]">{T.attitude}</p>
            <div role="radiogroup" aria-label={T.attitude} className="mt-1 grid grid-cols-2 gap-1">
              {(["auto", "pitch", "prograde", "retrograde"] as const).map((m) => (
                <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className={`${btn} !px-2 !py-1.5 !text-xs ${mode === m ? "!bg-[var(--brand-fill)] !text-white" : ""}`}>
                  {T.modes[m]}
                </button>
              ))}
            </div>
            {mode === "pitch" && (
              <label className="mt-2 block text-sm">
                <span className="font-bold">
                  {T.pitch}: {pitchDeg}°
                </span>
                <input type="range" min={-90} max={180} step={1} value={pitchDeg} onChange={(e) => setPitchDeg(Number(e.target.value))} className="mt-1 w-full accent-[var(--accent-yellow)]" />
                <span className="text-xs text-[var(--muted)]">{T.pitchHint}</span>
              </label>
            )}
            {mode === "auto" && (
              <label className="mt-2 block text-sm">
                <span className="font-bold">
                  {T.targetAlt}: {Math.round(targetAlt / 1000)} km
                </span>
                <input type="range" min={80_000} max={400_000} step={5000} value={targetAlt} onChange={(e) => setTargetAlt(Number(e.target.value))} className="mt-1 w-full accent-[var(--accent-yellow)]" />
              </label>
            )}
          </div>
          <div>
            <label className="block text-sm">
              <span className="font-bold">
                {T.throttle}: {mode === "auto" ? Math.round(flight.throttle * 100) : throttle} %
              </span>
              <input type="range" min={0} max={100} step={5} value={throttle} disabled={mode === "auto"} onChange={(e) => setThrottle(Number(e.target.value))} className="mt-1 w-full accent-[var(--accent-yellow)]" />
            </label>
            <label className="mt-2 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={autoStage} onChange={(e) => setAutoStage(e.target.checked)} className="h-4 w-4 accent-[var(--brand-500)]" />
              {T.autoStage}
            </label>
            <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[var(--faint)]">{T.warp}</p>
            <div role="group" aria-label={T.warp} className="mt-1 flex flex-wrap gap-1">
              {WARPS.map((w) => (
                <button key={w} type="button" aria-pressed={warp === w} onClick={() => setWarp(w)} className={`${btn} !px-2 !py-1 !text-xs ${warp === w ? "!bg-[var(--brand-fill)] !text-white" : ""}`}>
                  {w}×
                </button>
              ))}
            </div>
          </div>
        </section>

        {mission.objective.kind !== "free" && (
          <div className={`${card} text-sm`}>
            <p className="font-bold">{progressDone ? T.objectiveDone : T.objectiveOpen}</p>
            <div className="mt-1 h-2 w-full bg-[var(--surface-muted)]" aria-hidden>
              <div className="h-full bg-[var(--accent-green)]" style={{ width: `${Math.round((progressDone ? 1 : prog.ratio) * 100)}%` }} />
            </div>
          </div>
        )}

        <details className="rounded-xl border-2 border-[var(--border-soft)] bg-[var(--surface)] p-3 text-sm" open={events.length > 0}>
          <summary className="cursor-pointer font-bold">{T.eventsTitle}</summary>
          <ol className="mt-2 space-y-1 text-xs">
            {events.map((e, i) => (
              <li key={i}>
                <span className="tabular-nums text-[var(--faint)]">T+{fmtTime(e.t)}</span>{" "}
                {e.code === "stage" ? `${T.events.stage} ${e.arg}` : e.code === "flameout" ? `${T.events.flameout} ${(e.arg ?? 0) + 1}` : e.code === "landed" || e.code === "crashed" ? `${T.events[e.code]} ${(e.arg ?? 0).toFixed(1)} m/s` : T.events.ignite}
              </li>
            ))}
          </ol>
        </details>
      </div>

      <aside className="space-y-3">
        <section className={card} aria-label={T.telemetry.title}>
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-[var(--faint)]">{T.telemetry.title}</h2>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm tabular-nums">
            <Row k={T.telemetry.time} v={`T+${fmtTime(tel.t)}`} />
            <Row k={T.telemetry.alt} v={fmtKm(tel.alt)} />
            <Row k={T.telemetry.speed} v={fmtSpeed(tel.speed)} />
            <Row k={T.telemetry.vspeed} v={fmtSpeed(tel.vRadial)} />
            <Row k={T.telemetry.hspeed} v={fmtSpeed(tel.vTangent)} />
            <Row k={T.telemetry.mass} v={fmtMass(tel.mass)} />
            <Row k={T.telemetry.thrust} v={`${(tel.thrust / 1000).toFixed(0)} kN`} />
            <Row k={T.telemetry.twr} v={tel.twr.toFixed(2)} />
            <Row k={T.telemetry.isp} v={thr ? `${tel.isp.toFixed(0)} s` : "-"} />
            <Row k={T.telemetry.q} v={`${(tel.q / 1000).toFixed(1)} kPa`} />
            <Row k={T.telemetry.drag} v={`${(tel.drag / 1000).toFixed(1)} kN`} />
            <Row k={T.telemetry.g} v={`${tel.g.toFixed(2)} m/s²`} />
            <Row k={T.telemetry.stage} v={`${tel.stage + 1} / ${tel.stages}`} />
            <Row k={T.telemetry.fuelStage} v={`${tel.fuelStageMax > 0 ? Math.round((tel.fuelStage / tel.fuelStageMax) * 100) : 0} %`} />
            <Row k={T.telemetry.heading} v={`${tel.pitchDeg.toFixed(0)}°`} />
            <Row k={T.telemetry.apo} v={tel.bound ? fmtKm(tel.apoAlt) : "∞"} />
            <Row k={T.telemetry.peri} v={fmtKm(tel.periAlt)} />
            <Row k={T.telemetry.period} v={tel.bound ? fmtTime(tel.period) : "-"} />
            <Row k={T.telemetry.maxAlt} v={fmtKm(tel.maxAlt)} />
            <Row k={T.telemetry.maxQ} v={`${(tel.maxQ / 1000).toFixed(1)} kPa`} />
          </dl>
          <div className="mt-2 h-2 w-full bg-[var(--surface-muted)]" aria-hidden>
            <div className="h-full bg-[var(--accent-yellow)]" style={{ width: `${tel.fuelStageMax > 0 ? (tel.fuelStage / tel.fuelStageMax) * 100 : 0}%` }} />
          </div>
        </section>

        <section className={card} aria-label={T.dvCheck.title}>
          <h2 className="mb-1 text-sm font-bold">{T.dvCheck.title}</h2>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm tabular-nums">
            <Row k={T.telemetry.dvLeft} v={fmtSpeed(tel.dvLeft)} />
            <Row k={T.telemetry.dvIdeal} v={fmtSpeed(tel.dvIdeal)} />
            <Row k={T.telemetry.dvSpent} v={fmtSpeed(tel.dvSpent)} />
            <Row k={T.dvCheck.diff} v={`${dvDiff.toFixed(1)} %`} />
          </dl>
          <p className="mt-2 text-xs text-[var(--muted)]">{T.dvCheck.body}</p>
        </section>
      </aside>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <>
      <dt className="text-[var(--muted)]">{k}</dt>
      <dd className="text-right font-bold">{v}</dd>
    </>
  );
}
