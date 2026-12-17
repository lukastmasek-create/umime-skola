"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useElementSize, useReducedMotion, useSimActive } from "../sim-common/hooks";
import {
  addMember,
  addNodeAt,
  checkDeck,
  commit,
  designCost,
  emptyDesign,
  newHistory,
  parseDesign,
  pruneLooseNodes,
  redo,
  removeMember,
  removeNode,
  serializeDesign,
  snap,
  undo,
  GRID,
  inBuildArea,
  type History,
} from "./design";
import { analyze, MATERIALS, memberLength, rigidityCount, totalMass, type Analysis, type BridgeDesign, type MaterialId } from "./engine";
import { analyzeAt, preflight, startCrossing, stepCrossing, type CrossState } from "./crossing";
import { LEVELS, getLevel, type Level } from "./levels";
import { drawBridge, makeView, pickMember, toWorld, type View } from "./render";
import { T, fmtForce, fmtMoney } from "./text";

const SAVE_PREFIX = "umime-sim-bridges:save:";
const DONE_KEY = "umime-sim-bridges:done";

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

type Tool = "build" | "erase";
type Phase = "edit" | "running" | "success" | "failed";

const btn =
  "btn-secondary inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50";
const btnPrimary =
  "btn-primary inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50";

export function BridgeGame() {
  const [levelId, setLevelId] = useState(LEVELS[0].id);
  const [done, setDone] = useState<string[]>(readDone);
  const level = getLevel(levelId);
  const markDone = useCallback((id: string) => {
    setDone((d) => {
      if (d.includes(id)) return d;
      const next = [...d, id];
      storageSet(DONE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);
  return (
    <div className="space-y-4">
      <nav aria-label={T.levelLabel} className="flex flex-wrap gap-2">
        {LEVELS.map((l, i) => (
          <button
            key={l.id}
            type="button"
            aria-pressed={l.id === levelId}
            onClick={() => setLevelId(l.id)}
            className={`${btn} ${l.id === levelId ? "!bg-[var(--brand-fill)] !text-white" : ""}`}
          >
            <span className="tabular-nums text-xs opacity-80">{l.sandbox ? "∞" : i + 1}</span>
            {l.name}
            {done.includes(l.id) && <span className="sr-only"> ({T.completed})</span>}
            {done.includes(l.id) && <span aria-hidden className="inline-block h-2 w-2 bg-[var(--accent-green)]" />}
          </button>
        ))}
      </nav>
      <Workbench key={level.id} level={level} onDone={markDone} onNext={(id) => setLevelId(id)} />
    </div>
  );
}

function Workbench({ level, onDone, onNext }: { level: Level; onDone: (id: string) => void; onNext: (id: string) => void }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useElementSize(wrapRef);
  const active = useSimActive(wrapRef);
  const reduced = useReducedMotion();

  const [hist, setHist] = useState<History<BridgeDesign>>(() => newHistory(emptyDesign(level)));
  const design = hist.present;
  const [tool, setTool] = useState<Tool>("build");
  const [mat, setMat] = useState<MaterialId>(level.materials.includes("road") ? "road" : level.materials[0]);
  const [cursor, setCursor] = useState({ x: level.span / 2, y: 0 });
  const [pending, setPending] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [stress, setStress] = useState(true);
  const [mass, setMass] = useState(level.vehicle.mass);
  const [previewX, setPreviewX] = useState(level.span / 2 + level.vehicle.wheelbase / 2);
  const [phase, setPhase] = useState<Phase>("edit");
  const [hud, setHud] = useState({ x: 0, maxUtil: 0 });
  const [issues, setIssues] = useState<string[]>([]);
  const [unstable, setUnstable] = useState<number[]>([]);

  const [cross, setCrossState] = useState<CrossState | null>(null);
  const crossRef = useRef<CrossState | null>(null);
  const setCross = useCallback((c: CrossState | null) => {
    crossRef.current = c;
    setCrossState(c);
  }, []);
  const timeRef = useRef(0);
  const stateRef = useRef({ design, tool, cursor, pending, hover, stress, previewX, mass, phase, reduced });
  useEffect(() => {
    stateRef.current = { design, tool, cursor, pending, hover, stress, previewX, mass, phase, reduced };
  });
  const viewRef = useRef<View | null>(null);

  const cost = useMemo(() => designCost(design), [design]);
  const deck = useMemo(() => checkDeck(design, level), [design, level]);
  const rigid = useMemo(() => rigidityCount(design), [design]);

  // Náhledová analýza v úpravách (vlastní tíha + vozidlo v zvolené poloze).
  const editAnalysis: Analysis | null = useMemo(() => {
    if (!design.members.length) return null;
    return phase === "edit" ? analyzeAt(design, level, previewX, mass).analysis : analyze(design);
  }, [design, level, previewX, mass, phase]);

  const say = useCallback((text: string) => setMsg(text), []);

  const commitDesign = useCallback((next: BridgeDesign) => {
    setHist((h) => commit(h, next));
    setIssues([]);
    setUnstable([]);
  }, []);

  const doAction = useCallback(
    (wx: number, wy: number, tol: number) => {
      const s = stateRef.current;
      if (s.phase !== "edit") return;
      if (s.tool === "erase") {
        const node = s.design.nodes.find((n) => !n.locked && Math.hypot(n.x - wx, n.y - wy) <= tol);
        if (node) {
          commitDesign(pruneLooseNodes(removeNode(s.design, node.id)));
          setPending(null);
          say(T.stepMsg.erased);
          return;
        }
        const mid = pickMember(s.design, wx, wy, tol);
        if (mid !== null) {
          commitDesign(pruneLooseNodes(removeMember(s.design, mid)));
          say(T.stepMsg.erased);
          return;
        }
        say(T.stepMsg.nothingThere);
        return;
      }
      // Stavění
      const sx = snap(wx);
      const sy = snap(wy);
      if (!inBuildArea(level, sx, sy)) {
        say(T.editError.outOfArea);
        return;
      }
      const nr = addNodeAt(s.design, level, sx, sy);
      if (nr.error || nr.nodeId === undefined) {
        say(nr.error ? T.editError[nr.error] : T.editError.outOfArea);
        return;
      }
      if (s.pending === null) {
        commitDesign(nr.design);
        setPending(nr.nodeId);
        say(T.stepMsg.startPicked);
        return;
      }
      if (s.pending === nr.nodeId) {
        setPending(null);
        say(T.stepMsg.cancelled);
        return;
      }
      const mr = addMember(nr.design, level, s.pending, nr.nodeId, mat);
      if (mr.error) {
        say(T.editError[mr.error]);
        return;
      }
      commitDesign(mr.design);
      setPending(nr.nodeId);
      say(T.stepMsg.memberAdded);
    },
    [level, mat, commitDesign, say],
  );

  // ---- Kreslení ----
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
    const view = makeView(level, size.w, size.h);
    viewRef.current = view;
    const s = stateRef.current;
    const cross = crossRef.current;
    let analysis: Analysis | null;
    if (cross && cross.analysis) analysis = cross.analysis;
    else if (s.design.members.length) analysis = s.phase === "edit" ? analyzeAt(s.design, level, s.previewX, s.mass).analysis : analyze(s.design);
    else analysis = null;
    drawBridge(ctx, view, {
      level,
      design: s.design,
      analysis,
      cross,
      stress: s.stress,
      previewX: s.phase === "edit" ? s.previewX : null,
      cursor: s.phase === "edit" ? s.cursor : null,
      pendingNode: s.pending,
      hoverMember: s.tool === "erase" ? s.hover : null,
      selectedMember: null,
      time: timeRef.current,
      animate: !s.reduced,
      peak: cross && cross.status === "success" ? cross.peakUtil : null,
    });
  }, [level, size.w, size.h]);

  // Překreslení při každé změně stavu (bez smyčky).
  useEffect(() => {
    draw();
  });

  // Smyčka: běží jen když je simulace na obrazovce a probíhá jízda nebo animace vody.
  useEffect(() => {
    if (!active) return;
    if (phase !== "running" && reduced) return;
    let raf = 0;
    let last = performance.now();
    let hudAt = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      timeRef.current += dt;
      const cross = crossRef.current;
      const s = stateRef.current;
      if (cross && (cross.status === "running" || cross.status === "failed")) {
        const sub = 3;
        for (let i = 0; i < sub; i++) stepCrossing(cross, s.design, level, dt / sub);
        if (cross.status !== "running" && s.phase === "running") {
          const st: string = cross.status;
          if (st === "failed" && s.reduced) for (let k = 0; k < 80; k++) stepCrossing(cross, s.design, level, 0.05);
          setPhase(st === "success" ? "success" : "failed");
          if (st === "success") onDone(level.id);
          setHud({ x: cross.x, maxUtil: cross.maxUtil });
        } else if (now - hudAt > 120) {
          hudAt = now;
          setHud({ x: cross.x, maxUtil: cross.maxUtil });
        }
      }
      draw();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [active, phase, reduced, level, draw, onDone]);

  // ---- Akce ----
  const startRun = () => {
    const pf = preflight(design, level, cost.total);
    if (pf.issues.length) {
      setIssues(pf.issues.map((i) => T.preflight[i]));
      setUnstable(pf.unstableNodes);
      say(pf.issues.map((i) => T.preflight[i]).join(" "));
      return;
    }
    setIssues([]);
    setPending(null);
    setCross(startCrossing(level, mass));
    setHud({ x: 0, maxUtil: 0 });
    setPhase("running");
    say(T.statusRunning);
  };

  const backToEdit = () => {
    setCross(null);
    setPhase("edit");
    say(T.statusReady);
  };

  const skip = () => {
    const c = crossRef.current;
    if (!c) return;
    let g = 0;
    while (c.status === "running" && g++ < 20000) stepCrossing(c, design, level, 0.05);
    for (let i = 0; i < 80 && c.status === "failed"; i++) stepCrossing(c, design, level, 0.05);
    setPhase(c.status === "success" ? "success" : "failed");
    if (c.status === "success") onDone(level.id);
    setHud({ x: c.x, maxUtil: c.maxUtil });
  };

  const doUndo = useCallback(() => {
    setHist((h) => undo(h));
    setPending(null);
    say(T.stepMsg.undone);
  }, [say]);
  const doRedo = useCallback(() => {
    setHist((h) => redo(h));
    setPending(null);
    say(T.stepMsg.redone);
  }, [say]);

  const save = () => {
    const ok = storageSet(SAVE_PREFIX + level.id, serializeDesign(level.id, design));
    say(ok ? T.saved : T.storageUnavailable);
  };
  const load = () => {
    const raw = storageGet(SAVE_PREFIX + level.id);
    const d = parseDesign(raw, level);
    if (!d) {
      say(raw === null ? T.nothingSaved : T.storageUnavailable);
      return;
    }
    commitDesign(d);
    setPending(null);
    say(T.loaded);
  };
  const clear = () => {
    commitDesign(emptyDesign(level));
    setPending(null);
    say(T.stepMsg.cleared);
  };

  // ---- Vstupy na plátně ----
  const eventToWorld = (e: React.PointerEvent | React.MouseEvent) => {
    const view = viewRef.current;
    const canvas = canvasRef.current;
    if (!view || !canvas) return null;
    const r = canvas.getBoundingClientRect();
    return toWorld(view, e.clientX - r.left, e.clientY - r.top);
  };
  const tolPx = () => 14 / (viewRef.current?.scale ?? 20);

  const onClick = (e: React.MouseEvent) => {
    const w = eventToWorld(e);
    if (!w) return;
    setCursor({ x: snap(w[0]), y: snap(w[1]) });
    doAction(w[0], w[1], tolPx());
  };
  const onMove = (e: React.PointerEvent) => {
    if (phase !== "edit") return;
    const w = eventToWorld(e);
    if (!w) return;
    const c = { x: snap(w[0]), y: snap(w[1]) };
    setCursor((p) => (p.x === c.x && p.y === c.y ? p : c));
    if (tool === "erase") setHover(pickMember(design, w[0], w[1], tolPx()));
  };

  const onKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? GRID * 4 : GRID;
    const move = (dx: number, dy: number) => {
      e.preventDefault();
      setCursor((c) => {
        const nx = Math.max(-0.0, Math.min(level.span, c.x + dx));
        const ny = Math.max(-level.depth, Math.min(14, c.y + dy));
        return { x: nx, y: ny };
      });
    };
    if (e.key === "ArrowLeft") move(-step, 0);
    else if (e.key === "ArrowRight") move(step, 0);
    else if (e.key === "ArrowUp") move(0, step);
    else if (e.key === "ArrowDown") move(0, -step);
    else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      doAction(cursor.x, cursor.y, 0.3);
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      const old = tool;
      if (old !== "erase") {
        const s = stateRef.current;
        const node = s.design.nodes.find((n) => !n.locked && Math.hypot(n.x - cursor.x, n.y - cursor.y) <= 0.3);
        const mid = node ? null : pickMember(s.design, cursor.x, cursor.y, 0.4);
        if (node) commitDesign(pruneLooseNodes(removeNode(s.design, node.id)));
        else if (mid !== null) commitDesign(pruneLooseNodes(removeMember(s.design, mid)));
        say(node || mid !== null ? T.stepMsg.erased : T.stepMsg.nothingThere);
      } else doAction(cursor.x, cursor.y, 0.4);
    } else if (e.key === "Escape") {
      setPending(null);
      say(T.stepMsg.cancelled);
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) doRedo();
      else doUndo();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
      e.preventDefault();
      doRedo();
    } else if (/^[1-4]$/.test(e.key) && !e.ctrlKey && !e.metaKey) {
      const m = level.materials[Number(e.key) - 1];
      if (m) {
        setMat(m);
        say(T.materials[m].name);
      }
    }
  };

  const overBudget = level.budget !== null && cost.total > level.budget;
  const canEdit = phase === "edit";
  const idx = LEVELS.findIndex((l) => l.id === level.id);
  const nextLevel = LEVELS[idx + 1];
  const lesson = (T.lessons as Record<string, { title: string; body: string }>)[level.lesson];
  const activeAnalysis = cross?.analysis ?? editAnalysis;
  const maxUtilNow = activeAnalysis ? Math.max(0, ...activeAnalysis.util.filter(Number.isFinite)) : 0;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="max-w-prose text-sm text-[var(--muted)]">{level.blurb}</p>
          <p className="text-sm font-bold">
            {level.vehicle.name}: {(canEdit ? mass : cross?.mass ?? mass).toLocaleString("cs-CZ")} kg
          </p>
        </div>

        <div
          ref={wrapRef}
          className="relative aspect-[4/3] min-h-[260px] w-full overflow-hidden rounded-xl border-2 border-[var(--edge)] bg-[#1a2352] sm:aspect-[16/10]"
        >
          <canvas
            ref={canvasRef}
            tabIndex={0}
            role="application"
            aria-label={`${T.canvasLabel}. ${T.canvasHelp}`}
            aria-describedby="bridge-status"
            onClick={onClick}
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
            onKeyDown={onKey}
            className="absolute inset-0 h-full w-full cursor-crosshair touch-manipulation [image-rendering:pixelated]"
            style={{ width: "100%", height: "100%" }}
          />
          {phase !== "edit" && (
            <div className="pointer-events-none absolute left-2 right-2 top-2 flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="rounded bg-black/60 px-2 py-1 text-white">
                {phase === "running" ? T.statusRunning : phase === "success" ? T.statusSuccess : T.statusFailed}
              </span>
              <span className="rounded bg-black/60 px-2 py-1 text-white">
                {T.maxUtil}: {Math.round(Math.min(hud.maxUtil, 9) * 100)} %
              </span>
            </div>
          )}
        </div>
        <p id="bridge-status" role="status" aria-live="polite" className="min-h-[1.25rem] text-sm text-[var(--muted)]">
          {msg}
        </p>

        {issues.length > 0 && (
          <ul role="alert" className="list-disc rounded-lg border-2 border-[var(--danger)] bg-[var(--surface)] p-3 pl-7 text-sm">
            {issues.map((i) => (
              <li key={i}>{i}</li>
            ))}
            {unstable.length > 0 && <li>{T.joints}: {unstable.join(", ")}</li>}
          </ul>
        )}

        {/* Ovládání */}
        <div className="flex flex-wrap items-center gap-2">
          {canEdit ? (
            <button type="button" className={btnPrimary} onClick={startRun}>
              {T.run}
            </button>
          ) : (
            <>
              <button type="button" className={btnPrimary} onClick={backToEdit}>
                {T.stop}
              </button>
              {phase === "running" && (
                <button type="button" className={btn} onClick={skip}>
                  {T.skip}
                </button>
              )}
              {phase === "failed" && (
                <button type="button" className={btn} onClick={startRun}>
                  {T.retryRun}
                </button>
              )}
              {phase === "success" && nextLevel && (
                <button type="button" className={btn} onClick={() => onNext(nextLevel.id)}>
                  {T.next}
                </button>
              )}
            </>
          )}
          <span className="mx-1 hidden h-6 w-px bg-[var(--border-soft)] sm:inline-block" aria-hidden />
          <button type="button" className={btn} onClick={doUndo} disabled={!canEdit || !hist.past.length}>
            {T.undo}
          </button>
          <button type="button" className={btn} onClick={doRedo} disabled={!canEdit || !hist.future.length}>
            {T.redo}
          </button>
          <button type="button" className={btn} onClick={save} disabled={!canEdit}>
            {T.save}
          </button>
          <button type="button" className={btn} onClick={load} disabled={!canEdit}>
            {T.load}
          </button>
          <button type="button" className={btn} onClick={clear} disabled={!canEdit || !design.members.length}>
            {T.clear}
          </button>
        </div>

        {phase !== "edit" && phase !== "running" && (
          <section
            aria-label={T.statusTitle}
            className={`rounded-xl border-2 p-4 ${phase === "success" ? "border-[var(--accent-green)]" : "border-[var(--danger)]"} bg-[var(--surface)]`}
          >
            <h3 className="text-lg font-bold">{phase === "success" ? T.statusSuccess : T.statusFailed}</h3>
            {phase === "failed" && cross?.reason && <p className="mt-1 text-sm">{T.reason[cross.reason]}</p>}
            <p className="mt-1 text-sm text-[var(--muted)]">
              {T.maxUtil}: {Math.round(Math.min(cross?.maxUtil ?? 0, 9) * 100)} %, {T.cost}: {fmtMoney(cost.total)}
              {level.budget !== null && ` / ${fmtMoney(level.budget)}`}
            </p>
          </section>
        )}

        <details className="rounded-xl border-2 border-[var(--border-soft)] bg-[var(--surface)] p-3">
          <summary className="cursor-pointer font-bold">{T.list}</summary>
          {design.members.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--muted)]">{T.listEmpty}</p>
          ) : (
            <div className="mt-2 max-h-64 overflow-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[var(--faint)]">
                    <th className="py-1 pr-2">{T.listColumns.id}</th>
                    <th className="pr-2">{T.listColumns.mat}</th>
                    <th className="pr-2">{T.listColumns.len}</th>
                    <th className="pr-2">{T.listColumns.force}</th>
                    <th className="pr-2">{T.listColumns.util}</th>
                    <th>{T.listColumns.del}</th>
                  </tr>
                </thead>
                <tbody>
                  {design.members.map((m, i) => {
                    const f = activeAnalysis?.force[i];
                    const u = activeAnalysis?.util[i];
                    return (
                      <tr key={m.id} className="border-t border-[var(--border-soft)]">
                        <td className="py-1 pr-2 tabular-nums">{m.id}</td>
                        <td className="pr-2">{T.materials[m.mat].name}</td>
                        <td className="pr-2">{memberLength(design, m).toFixed(1)} m</td>
                        <td className="pr-2">
                          {f === undefined ? "-" : activeAnalysis?.slack[i] ? T.slack : `${fmtForce(Math.abs(f))} ${f >= 0 ? T.tension : T.compression}`}
                        </td>
                        <td className="pr-2">{u === undefined || !Number.isFinite(u) ? "-" : `${Math.round(u * 100)} %`}</td>
                        <td>
                          <button
                            type="button"
                            className="underline disabled:opacity-40"
                            disabled={!canEdit}
                            onClick={() => {
                              commitDesign(pruneLooseNodes(removeMember(design, m.id)));
                              say(T.stepMsg.erased);
                            }}
                          >
                            {T.remove}
                            <span className="sr-only"> {m.id}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </details>
      </div>

      {/* Boční panel */}
      <aside className="space-y-3">
        <section className="rounded-xl border-2 border-[var(--edge)] bg-[var(--surface)] p-3">
          <div className="mb-2 flex gap-2" role="group" aria-label="Nástroj">
            {(["build", "erase"] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={tool === t}
                disabled={!canEdit}
                onClick={() => {
                  setTool(t);
                  setPending(null);
                }}
                className={`${btn} flex-1 ${tool === t ? "!bg-[var(--brand-fill)] !text-white" : ""}`}
              >
                {T.tools[t]}
              </button>
            ))}
          </div>
          <p className="mb-3 text-xs text-[var(--muted)]">{T.toolHint[tool]}</p>
          <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[var(--faint)]">{T.materialLabel}</p>
          <div role="group" aria-label={T.materialLabel} className="grid grid-cols-2 gap-2">
            {level.materials.map((id, i) => {
              const m = MATERIALS[id];
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={mat === id}
                  disabled={!canEdit}
                  onClick={() => {
                    setMat(id);
                    setTool("build");
                  }}
                  title={T.materials[id].note}
                  className={`${btn} !justify-start !text-left ${mat === id ? "!bg-[var(--brand-fill)] !text-white" : ""}`}
                >
                  <span aria-hidden className="inline-block h-3 w-3 shrink-0 border border-black" style={{ background: m.color }} />
                  <span className="min-w-0">
                    <span className="block leading-tight">
                      <span className="tabular-nums text-xs opacity-70">{i + 1} </span>
                      {T.materials[id].name}
                    </span>
                    <span className="block text-xs font-normal opacity-80">
                      {m.costPerM} Kč/m · {Math.round(m.tensionCap / 1000)} kN
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-[var(--muted)]">{T.materials[mat].note}</p>
        </section>

        <section className="rounded-xl border-2 border-[var(--edge)] bg-[var(--surface)] p-3 text-sm">
          <dl className="grid grid-cols-2 gap-x-3 gap-y-1">
            <dt className="text-[var(--muted)]">{T.cost}</dt>
            <dd className={`text-right font-bold ${overBudget ? "text-[var(--danger)]" : ""}`}>{fmtMoney(cost.total)}</dd>
            <dt className="text-[var(--muted)]">{T.budget}</dt>
            <dd className="text-right font-bold">{level.budget === null ? T.unlimited : fmtMoney(level.budget)}</dd>
            <dt className="text-[var(--muted)]">{T.mass}</dt>
            <dd className="text-right">{Math.round(totalMass(design)).toLocaleString("cs-CZ")} kg</dd>
            <dt className="text-[var(--muted)]">{T.members} / {T.joints}</dt>
            <dd className="text-right">
              {design.members.length} / {rigid.joints}
            </dd>
          </dl>
          {level.budget !== null && (
            <div className="mt-2 h-2 w-full bg-[var(--surface-muted)]" aria-hidden>
              <div
                className={`h-full ${overBudget ? "bg-[var(--danger-fill)]" : "bg-[var(--accent-green)]"}`}
                style={{ width: `${Math.min(100, (cost.total / level.budget) * 100)}%` }}
              />
            </div>
          )}
          {design.members.length > 0 && (
            <p className="mt-2 text-xs text-[var(--muted)]">
              {rigid.enough ? T.rigidityOk : T.rigidityLow} ({rigid.members} + {rigid.reactions} {rigid.enough ? "≥" : "<"} {2 * rigid.joints})
            </p>
          )}
          {!deck.continuous && design.members.length > 0 && <p className="mt-1 text-xs text-[var(--warning-text)]">{T.preflight.noDeck}</p>}
        </section>

        <section className="space-y-2 rounded-xl border-2 border-[var(--edge)] bg-[var(--surface)] p-3 text-sm">
          {canEdit && (
            <label className="block">
              <span className="font-bold">{T.previewPos}</span>
              <input
                type="range"
                min={-level.vehicle.wheelbase}
                max={level.span + level.vehicle.wheelbase}
                step={0.5}
                value={previewX}
                onChange={(e) => setPreviewX(Number(e.target.value))}
                className="mt-1 w-full accent-[var(--accent-yellow)]"
                aria-valuetext={`${previewX.toFixed(1)} m`}
              />
              <span className="text-xs text-[var(--muted)]">{T.previewHint}</span>
            </label>
          )}
          {level.sandbox && canEdit && (
            <label className="block">
              <span className="font-bold">
                {T.vehicleMass}: {mass.toLocaleString("cs-CZ")} kg
              </span>
              <input
                type="range"
                min={500}
                max={40000}
                step={500}
                value={mass}
                onChange={(e) => setMass(Number(e.target.value))}
                className="mt-1 w-full accent-[var(--accent-yellow)]"
              />
            </label>
          )}
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={stress} onChange={(e) => setStress(e.target.checked)} className="h-4 w-4 accent-[var(--brand-500)]" />
            <span className="font-bold">{T.showLegend}</span>
          </label>
          <div className="space-y-1 text-xs">
            <p className="font-bold">{T.legendTitle}</p>
            <LegendRow color="rgb(255,90,60)" label={T.legendTension} />
            <LegendRow color="rgb(61,139,255)" label={T.legendCompression} />
            <LegendRow color="rgb(110,108,130)" label={T.legendSlack} dashed />
            <p className="pt-1 text-[var(--muted)]">{T.legendNote}</p>
            {activeAnalysis && (
              <p className="pt-1 font-bold">
                {T.maxUtil}: {Math.round(Math.min(maxUtilNow, 9) * 100)} %
              </p>
            )}
          </div>
        </section>

        {lesson && (
          <section className="rounded-xl border-2 border-[var(--accent-yellow)] bg-[var(--surface)] p-3 text-sm">
            <h3 className="font-bold">{lesson.title}</h3>
            <p className="mt-1 text-[var(--muted)]">{lesson.body}</p>
          </section>
        )}
        <details className="rounded-xl border-2 border-[var(--border-soft)] bg-[var(--surface)] p-3 text-sm">
          <summary className="cursor-pointer font-bold">{T.basics.title}</summary>
          <dl className="mt-2 space-y-2">
            {T.basics.items.map((it) => (
              <div key={it.h}>
                <dt className="font-bold">{it.h}</dt>
                <dd className="text-[var(--muted)]">{it.p}</dd>
              </div>
            ))}
          </dl>
        </details>
      </aside>
    </div>
  );
}

function LegendRow({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <p className="flex items-center gap-2">
      <span
        aria-hidden
        className="inline-block h-1.5 w-8 shrink-0"
        style={{ background: dashed ? `repeating-linear-gradient(90deg, ${color} 0 4px, transparent 4px 8px)` : color }}
      />
      {label}
    </p>
  );
}
