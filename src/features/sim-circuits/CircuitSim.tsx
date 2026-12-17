"use client";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useActive, useElementWidth, useHistory, useReducedMotion } from "../sim-shared/hooks";
import { safeGet, safeSet } from "../sim-shared/storage";
import { btn, btnPrimary, card, field } from "../sim-shared/ui";
import { solveDigital } from "./digital";
import { FREEZE_DT, partLabel, solveAnalog } from "./engine";
import {
  addPart,
  addWire,
  clampValue,
  emptyCircuit,
  findFreeSpot,
  movePart,
  parseSI,
  removePart,
  removeWire,
  rotatePart,
  sanitizeCircuit,
  setValue,
  toggleValue,
} from "./editor";
import { CHALLENGES, type CheckResult } from "./challenges";
import { EXAMPLES } from "./examples";
import { hitPart, hitTerminal, hitWire, type Pt } from "./geometry";
import {
  COLS,
  PART_INFO,
  formatSI,
  kindsFor,
  type Circuit,
  type Mode,
  type PartKind,
  type TermRef,
} from "./parts";
import { draw, dotSpeed, readTheme, toGrid, worldSize, type RenderState, type Theme } from "./render";
import { CH_TEXT, PART_NAMES, T } from "./text";

const STORAGE_KEY = "umime-sim-circuits-v1";
const SPEEDS = [0.1, 1, 10, 100];
const PRESETS: Partial<Record<PartKind, number[]>> = {
  battery: [1.5, 3, 5, 9, 12],
  resistor: [10, 47, 100, 220, 330, 470, 1000, 2200, 4700, 10000, 100000],
  capacitor: [1e-5, 4.7e-5, 1e-4, 4.7e-4, 1e-3],
  bulb: [6, 12, 24],
};

type Selection = { type: "part" | "wire"; id: string } | null;
type Drag =
  | { type: "wire"; from: TermRef; sx: number; sy: number; moved: boolean }
  | { type: "move"; id: string; base: Circuit; start: Pt; ox: number; oy: number; moved: boolean }
  | null;

const termName = (c: Circuit, ref: TermRef) => {
  const p = c.parts.find((x) => x.id === ref.part);
  if (!p) return ref.part;
  return `${partLabel(c, p.id)}, svorka ${PART_INFO[p.kind].terminals[ref.t]?.name ?? ref.t}`;
};

function ValueField({ id, kind, value, onCommit }: { id: string; kind: PartKind; value: number; onCommit: (v: number) => void }) {
  const info = PART_INFO[kind];
  const [text, setText] = useState(() => formatSI(value, info.unit));
  const [err, setErr] = useState(false);
  const inputId = useId();
  const commit = () => {
    const v = parseSI(text);
    if (v === null) {
      setErr(true);
      return;
    }
    setErr(false);
    onCommit(v);
    setText(formatSI(clampValue(kind, v), info.unit));
  };
  const presets = PRESETS[kind];
  return (
    <div className="flex flex-wrap items-end gap-2" key={id}>
      <label htmlFor={inputId} className="flex flex-col gap-1 text-sm font-bold">
        {T.value} ({info.unit})
        <input
          id={inputId}
          className={field}
          inputMode="decimal"
          value={text}
          aria-invalid={err}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
          }}
        />
      </label>
      {presets && (
        <select
          aria-label="Běžné hodnoty"
          className={field}
          value=""
          onChange={(e) => {
            const v = Number(e.target.value);
            if (v > 0) {
              onCommit(v);
              setText(formatSI(v, info.unit));
            }
          }}
        >
          <option value="">Běžné hodnoty</option>
          {presets.map((v) => (
            <option key={v} value={v}>
              {formatSI(v, info.unit)}
            </option>
          ))}
        </select>
      )}
      {err && <span className="text-sm font-bold text-[var(--danger)]">Zadej číslo, třeba 4,7k nebo 100u.</span>}
    </div>
  );
}

export default function CircuitSim() {
  const hist = useHistory<Circuit>(emptyCircuit());
  const circuit = hist.present;
  const [mode, setMode] = useState<Mode>("analog");
  const [sel, setSel] = useState<Selection>(null);
  const [armed, setArmed] = useState<PartKind | null>(null);
  const [pending, setPending] = useState<TermRef | null>(null);
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [snap, setSnap] = useState<{ caps: Record<string, number>; t: number }>({ caps: {}, t: 0 });
  const [status, setStatus] = useState("");
  const [challengeId, setChallengeId] = useState<string>("");
  const [check, setCheck] = useState<CheckResult | null>(null);
  const [exampleId, setExampleId] = useState(EXAMPLES[0].id);
  const [wireFrom, setWireFrom] = useState("");
  const [wireTo, setWireTo] = useState("");

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const active = useActive(wrapRef);
  const width = useElementWidth(wrapRef, 900);
  const cell = Math.max(18, Math.min(32, Math.floor(width / (COLS + 1))));

  const hasCaps = mode === "analog" && circuit.parts.some((p) => p.kind === "capacitor");
  const analog = useMemo(
    () => (mode === "analog" ? solveAnalog(circuit, hasCaps ? { dt: FREEZE_DT, caps: snap.caps } : {}) : null),
    [circuit, mode, hasCaps, snap.caps],
  );
  const digital = useMemo(() => (mode === "digital" ? solveDigital(circuit) : null), [circuit, mode]);
  const visible = useCallback((p: { kind: PartKind }) => PART_INFO[p.kind].modes.includes(mode), [mode]);
  const shownParts = circuit.parts.filter(visible);
  const selPart = sel?.type === "part" ? circuit.parts.find((p) => p.id === sel.id) ?? null : null;
  const selWire = sel?.type === "wire" ? circuit.wires.find((w) => w.id === sel.id) ?? null : null;

  // Živý stav pro smyčku kreslení (refy se zapisují jen v efektech).
  const live = useRef({
    circuit,
    mode,
    analog,
    digital,
    sel,
    pending,
    running,
    speed,
    hasCaps,
    cell,
    reduced,
    active,
    ghost: null as RenderState["ghost"],
    hover: null as TermRef | null,
    dragWire: null as RenderState["dragWire"],
  });
  const dirty = useRef(true);
  const phases = useRef<Record<string, number>>({});
  const capsRef = useRef<Record<string, number>>({});
  const timeRef = useRef(0);
  const dragRef = useRef<Drag>(null);
  const themeRef = useRef<{ t: Theme; at: number } | null>(null);
  const circuitRef = useRef(circuit);

  useEffect(() => {
    const l = live.current;
    l.circuit = circuit;
    l.mode = mode;
    l.analog = analog;
    l.digital = digital;
    l.sel = sel;
    l.pending = pending;
    l.running = running;
    l.speed = speed;
    l.hasCaps = hasCaps;
    l.cell = cell;
    l.reduced = reduced;
    l.active = active;
    circuitRef.current = circuit;
    dirty.current = true;
  });

  // Velikost plátna podle rozlišení displeje.
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { w, h } = worldSize(cell);
    cv.width = Math.floor(w * dpr);
    cv.height = Math.floor(h * dpr);
    cv.style.width = `${w}px`;
    cv.style.height = `${h}px`;
    dirty.current = true;
  }, [cell]);

  const renderNow = useCallback(() => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const L = live.current;
    const now = performance.now();
    if (!themeRef.current || now - themeRef.current.at > 800) themeRef.current = { t: readTheme(cv), at: now };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(
      ctx,
      {
        circuit: L.circuit,
        mode: L.mode,
        cell: L.cell,
        analog: L.analog,
        digital: L.digital,
        selectedPart: L.sel?.type === "part" ? L.sel.id : null,
        selectedWire: L.sel?.type === "wire" ? L.sel.id : null,
        pending: L.pending,
        hover: L.hover,
        dragWire: L.dragWire,
        phases: phases.current,
        reduced: L.reduced,
        ghost: L.ghost,
      },
      themeRef.current.t,
    );
  }, []);

  // Smyčka: kroky kondenzátorů, pohyb teček, překreslení. Stojí, když je plátno mimo obrazovku nebo karta skrytá.
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let last = performance.now();
    let lastSnap = last;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const L = live.current;
      let animating = false;
      if (L.mode === "analog" && L.running) {
        if (L.hasCaps) {
          const total = dt * L.speed;
          const n = Math.max(1, Math.min(200, Math.ceil(total / 0.002)));
          let caps = capsRef.current;
          for (let i = 0; i < n; i++) {
            const r = solveAnalog(L.circuit, { dt: total / n, caps });
            if (!r.ok) break;
            caps = r.caps;
          }
          capsRef.current = caps;
          timeRef.current += total;
          animating = true;
          if (now - lastSnap > 100) {
            lastSnap = now;
            setSnap({ caps: { ...caps }, t: timeRef.current });
          }
        }
        const a = L.analog;
        if (a && !L.reduced) {
          for (const [id, i] of Object.entries(a.wireCurrent)) {
            if (Math.abs(i) > 1e-6) {
              phases.current[id] = (phases.current[id] ?? 0) + dotSpeed(i) * dt;
              animating = true;
            }
          }
          for (const [id, i] of Object.entries(a.current)) {
            if (Math.abs(i) > 1e-6) phases.current[`part:${id}`] = (phases.current[`part:${id}`] ?? 0) + dotSpeed(i) * dt;
          }
        }
      }
      if (animating || dirty.current) {
        dirty.current = false;
        renderNow();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, renderNow]);

  // Načtení uloženého obvodu při startu se nedělá samo, jen na tlačítko (žádné překvapení).
  const apply = useCallback(
    (next: Circuit | null, msg?: string) => {
      if (!next) return;
      hist.push(next);
      if (msg) setStatus(msg);
    },
    [hist],
  );

  const select = (s: Selection) => {
    setSel(s);
    dirty.current = true;
  };

  const place = useCallback(
    (kind: PartKind, at?: Pt) => {
      const spot = at ?? findFreeSpot(circuitRef.current, kind);
      const { circuit: next, id } = addPart(circuitRef.current, kind, spot.x, spot.y);
      hist.push(next);
      setSel({ type: "part", id });
      setStatus(T.placed(PART_NAMES[kind]));
    },
    [hist],
  );

  const connect = useCallback(
    (a: TermRef, b: TermRef) => {
      const next = addWire(circuitRef.current, a, b);
      if (!next) {
        setStatus(T.wireRejected);
        return;
      }
      hist.push(next);
      setStatus(T.wireAdded);
    },
    [hist],
  );

  const eventGrid = (e: { clientX: number; clientY: number }): Pt => {
    const r = canvasRef.current?.getBoundingClientRect();
    return toGrid(cell, { x: e.clientX - (r?.left ?? 0), y: e.clientY - (r?.top ?? 0) });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const g = eventGrid(e);
    const c = circuitRef.current;
    const term = hitTerminal(c, g, visible);
    if (armed && !term) {
      place(armed, { x: Math.round(g.x), y: Math.round(g.y) });
      setArmed(null);
      live.current.ghost = null;
      return;
    }
    if (term) {
      dragRef.current = { type: "wire", from: term, sx: e.clientX, sy: e.clientY, moved: false };
      canvasRef.current?.setPointerCapture(e.pointerId);
      return;
    }
    const pid = hitPart(c, g, visible);
    if (pid) {
      setSel({ type: "part", id: pid });
      const part = c.parts.find((p) => p.id === pid);
      if (part && e.pointerType !== "touch") {
        dragRef.current = { type: "move", id: pid, base: c, start: g, ox: part.x, oy: part.y, moved: false };
        canvasRef.current?.setPointerCapture(e.pointerId);
      }
      return;
    }
    const wid = hitWire(c, g);
    setSel(wid ? { type: "wire", id: wid } : null);
    if (!wid) setPending(null);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const g = eventGrid(e);
    const c = circuitRef.current;
    const L = live.current;
    const d = dragRef.current;
    if (d?.type === "wire") {
      if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 4) d.moved = true;
      L.dragWire = d.moved ? { from: d.from, to: g } : null;
      L.hover = hitTerminal(c, g, visible);
    } else if (d?.type === "move") {
      const nx = d.ox + Math.round(g.x - d.start.x);
      const ny = d.oy + Math.round(g.y - d.start.y);
      const moved = movePart(c, d.id, nx, ny);
      const p = moved.parts.find((q) => q.id === d.id);
      if (p && (p.x !== d.ox || p.y !== d.oy)) d.moved = true;
      hist.replace(moved);
    } else {
      L.hover = hitTerminal(c, g, visible);
      L.ghost = armed ? { kind: armed, x: Math.round(g.x), y: Math.round(g.y) } : null;
    }
    dirty.current = true;
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = dragRef.current;
    dragRef.current = null;
    const L = live.current;
    L.dragWire = null;
    dirty.current = true;
    if (!d) return;
    const g = eventGrid(e);
    const c = circuitRef.current;
    if (d.type === "move") {
      if (d.moved) hist.push(c, d.base);
      return;
    }
    const target = hitTerminal(c, g, visible);
    if (d.moved && target && !(target.part === d.from.part && target.t === d.from.t)) {
      connect(d.from, target);
      setPending(null);
      return;
    }
    if (!d.moved) {
      // klik na svorku: dvoukrokové propojení
      const cur = live.current.pending;
      if (cur && !(cur.part === d.from.part && cur.t === d.from.t)) {
        connect(cur, d.from);
        setPending(null);
      } else if (cur) {
        setPending(null);
      } else {
        setPending(d.from);
        setStatus(T.wirePending(termName(c, d.from)));
      }
    }
  };

  const onPointerCancel = () => {
    const d = dragRef.current;
    dragRef.current = null;
    live.current.dragWire = null;
    if (d?.type === "move") hist.replace(d.base);
    dirty.current = true;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const c = circuitRef.current;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) hist.redo();
      else hist.undo();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
      e.preventDefault();
      hist.redo();
      return;
    }
    if (e.key === "Escape") {
      setArmed(null);
      setPending(null);
      setSel(null);
      live.current.ghost = null;
      return;
    }
    if (selWire && (e.key === "Delete" || e.key === "Backspace")) {
      e.preventDefault();
      apply(removeWire(c, selWire.id));
      setSel(null);
      return;
    }
    if (!selPart) return;
    const step: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (step[e.key]) {
      e.preventDefault();
      const [dx, dy] = step[e.key];
      apply(movePart(c, selPart.id, selPart.x + dx, selPart.y + dy));
    } else if (e.key.toLowerCase() === "r") {
      apply(rotatePart(c, selPart.id));
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      apply(removePart(c, selPart.id));
      setSel(null);
    } else if (e.key === "Enter" && (selPart.kind === "switch" || selPart.kind === "input")) {
      e.preventDefault();
      apply(toggleValue(c, selPart.id));
    }
  };

  const changeMode = (m: Mode) => {
    if (m === mode) return;
    setMode(m);
    setSel(null);
    setArmed(null);
    setPending(null);
    setCheck(null);
    setStatus("");
  };

  const save = () => {
    const ok = safeSet(STORAGE_KEY, JSON.stringify({ v: 1, mode, circuit }));
    setStatus(ok ? T.saved : T.saveFailed);
  };
  const load = () => {
    const raw = safeGet(STORAGE_KEY);
    if (!raw) {
      setStatus(T.nothingSaved);
      return;
    }
    try {
      const data = JSON.parse(raw) as { mode?: Mode; circuit?: unknown };
      const c = sanitizeCircuit(data.circuit);
      if (!c) throw new Error("bad");
      hist.push(c);
      setMode(data.mode === "digital" ? "digital" : "analog");
      setSel(null);
      setStatus(T.loaded);
    } catch {
      setStatus(T.loadBroken);
    }
  };
  const discharge = () => {
    capsRef.current = {};
    timeRef.current = 0;
    setSnap({ caps: {}, t: 0 });
  };
  const stepOnce = () => {
    const total = 0.05 * speed;
    const n = Math.min(100, Math.max(1, Math.ceil(total / 0.002)));
    let caps = capsRef.current;
    for (let i = 0; i < n; i++) {
      const r = solveAnalog(circuitRef.current, { dt: total / n, caps });
      if (!r.ok) break;
      caps = r.caps;
    }
    capsRef.current = caps;
    timeRef.current += total;
    setSnap({ caps: { ...caps }, t: timeRef.current });
  };

  const loadChallenge = (id: string) => {
    const ch = CHALLENGES.find((x) => x.id === id);
    if (!ch) return;
    setMode(ch.mode);
    hist.push(ch.start());
    discharge();
    setSel(null);
    setCheck(null);
    setStatus(`Zadání načteno: ${CH_TEXT[id].title}.`);
  };
  const runCheck = () => {
    const ch = CHALLENGES.find((x) => x.id === challengeId);
    if (!ch) return;
    const r = ch.check(circuit);
    setCheck(r);
    setStatus(r.ok ? T.challengeDone : T.challengeOpen);
  };
  const challenge = CHALLENGES.find((x) => x.id === challengeId) ?? null;

  const terminals = shownParts.flatMap((p) => PART_INFO[p.kind].terminals.map((_, t) => ({ value: `${p.id}:${t}`, label: termName(circuit, { part: p.id, t }) })));
  const parseRef = (v: string): TermRef | null => {
    const [part, t] = v.split(":");
    return part && t !== undefined ? { part, t: Number(t) } : null;
  };

  const warnings = (analog?.warnings ?? digital?.warnings ?? []);
  const selectedAnalogPart = selPart && analog ? analog : null;

  return (
    <div className="flex flex-col gap-4 text-[var(--foreground)]">
      <div role="note" className={`${card} border-[var(--accent-yellow)]`}>
        <p className="font-bold">{T.disclaimerTitle}</p>
        <p className="mt-1 text-sm text-[var(--muted)]">{T.disclaimer}</p>
      </div>

      {/* Nástroje */}
      <div className={`${card} flex flex-wrap items-center gap-2`} role="toolbar" aria-label={T.toolbar}>
        <div role="group" aria-label={T.modeLabel} className="flex overflow-hidden rounded-xl border-2 border-[var(--edge)]">
          {(["analog", "digital"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => changeMode(m)}
              className={`min-h-[40px] px-3 text-sm font-bold focus-visible:outline focus-visible:outline-3 focus-visible:outline-[var(--brand-500)] ${mode === m ? "bg-[var(--brand-fill)] text-white" : "bg-[var(--surface)]"}`}
            >
              {m === "analog" ? T.modeAnalog : T.modeDigital}
            </button>
          ))}
        </div>
        <button type="button" className={btn} onClick={hist.undo} disabled={!hist.canUndo}>
          {T.undo}
        </button>
        <button type="button" className={btn} onClick={hist.redo} disabled={!hist.canRedo}>
          {T.redo}
        </button>
        {mode === "analog" && (
          <>
            <button type="button" className={btnPrimary} onClick={() => setRunning((r) => !r)} aria-pressed={running}>
              {running ? T.pause : T.run}
            </button>
            <button type="button" className={btn} onClick={stepOnce} disabled={running || !hasCaps}>
              {T.step}
            </button>
            <label className="flex items-center gap-1 text-sm font-bold">
              {T.speed}
              <select className={field} value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
                {SPEEDS.map((s) => (
                  <option key={s} value={s}>
                    {String(s).replace(".", ",")}×
                  </option>
                ))}
              </select>
            </label>
            {hasCaps && (
              <>
                <button type="button" className={btn} onClick={discharge}>
                  {T.discharge}
                </button>
                <span className="text-sm text-[var(--muted)]">
                  {T.simTime}: <strong>{formatSI(snap.t, "s")}</strong>
                </span>
              </>
            )}
          </>
        )}
        <span className="mx-1 hidden h-6 w-px bg-[var(--border-soft)] sm:block" aria-hidden />
        <button type="button" className={btn} onClick={save}>
          {T.save}
        </button>
        <button type="button" className={btn} onClick={load}>
          {T.load}
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => {
            apply(emptyCircuit(), T.cleared);
            setSel(null);
            discharge();
          }}
        >
          {T.clear}
        </button>
        <label className="flex min-w-0 max-w-full flex-wrap items-center gap-1 text-sm font-bold">
          {T.examples}
          <select className={`${field} min-w-0 max-w-full`} value={exampleId} onChange={(e) => setExampleId(e.target.value)}>
            {EXAMPLES.map((x) => (
              <option key={x.id} value={x.id}>
                {x.title}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className={btn}
          onClick={() => {
            const ex = EXAMPLES.find((x) => x.id === exampleId);
            if (!ex) return;
            setMode(ex.mode);
            apply(ex.build(), `Příklad načten: ${ex.title}.`);
            discharge();
            setSel(null);
          }}
        >
          {T.loadExample}
        </button>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
      {status && (
        <p className="text-sm font-bold text-[var(--brand-600)]" aria-hidden>
          {status}
        </p>
      )}
      {armed && <p className="text-sm font-bold">{T.armed(PART_NAMES[armed])}</p>}
      {reduced && <p className="text-sm text-[var(--muted)]">{T.motionOff}</p>}
      {!active && <p className="text-sm text-[var(--muted)]">{T.paused}</p>}

      <div className="grid gap-4 lg:grid-cols-[17rem_minmax(0,1fr)]">
        {/* Paleta */}
        <section className={card} aria-labelledby="pal-h">
          <h2 id="pal-h" className="text-lg font-bold">
            {T.palette}
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">{T.paletteHelp}</p>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {kindsFor(mode).map((k) => (
              <li key={k} className="flex flex-wrap gap-1">
                <button
                  type="button"
                  draggable
                  aria-pressed={armed === k}
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", k)}
                  onClick={() => setArmed((a) => (a === k ? null : k))}
                  className={`${btn} flex-auto justify-start ${armed === k ? "!bg-[var(--brand-100)]" : ""}`}
                >
                  {PART_NAMES[k]}
                </button>
                <button type="button" className={btn} onClick={() => place(k)} aria-label={`${T.add}: ${PART_NAMES[k]}`}>
                  {T.add}
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Plocha */}
        <div className="min-w-0">
          <div
            ref={wrapRef}
            className="max-h-[75vh] overflow-auto rounded-2xl border-2 border-[var(--edge)] bg-[var(--surface)]"
          >
            <canvas
              ref={canvasRef}
              tabIndex={0}
              role="application"
              aria-label={T.canvasLabel}
              className="block cursor-crosshair select-none focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-[var(--brand-500)]"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerCancel}
              onKeyDown={onKeyDown}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const k = e.dataTransfer.getData("text/plain") as PartKind;
                if (k in PART_INFO && kindsFor(mode).includes(k)) {
                  const g = eventGrid(e);
                  place(k, { x: Math.round(g.x), y: Math.round(g.y) });
                }
              }}
            />
          </div>
          <p className="mt-2 text-xs text-[var(--muted)]">{T.touchNote}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Součástky a vybraná */}
        <section className={card} aria-labelledby="parts-h">
          <h2 id="parts-h" className="text-lg font-bold">
            {T.partsList}
          </h2>
          {shownParts.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--muted)]">{T.partsEmpty}</p>
          ) : (
            <ul className="mt-2 flex flex-wrap gap-2">
              {shownParts.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-pressed={sel?.type === "part" && sel.id === p.id}
                    className={`${btn} ${sel?.type === "part" && sel.id === p.id ? "!bg-[var(--brand-100)]" : ""}`}
                    onClick={() => select({ type: "part", id: p.id })}
                  >
                    {partLabel(circuit, p.id)}
                    {PART_INFO[p.kind].editable ? ` · ${formatSI(p.value, PART_INFO[p.kind].unit)}` : ""}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <h3 className="mt-4 text-base font-bold">{T.selected}</h3>
          {selPart ? (
            <div className="mt-2 flex flex-col gap-3">
              <p className="text-sm font-bold">{partLabel(circuit, selPart.id)}</p>
              {PART_INFO[selPart.kind].editable && (
                <ValueField
                  key={`${selPart.id}:${selPart.value}`}
                  id={selPart.id}
                  kind={selPart.kind}
                  value={selPart.value}
                  onCommit={(v) => apply(setValue(circuit, selPart.id, v))}
                />
              )}
              {(selPart.kind === "switch" || selPart.kind === "input") && (
                <button type="button" className={btnPrimary} onClick={() => apply(toggleValue(circuit, selPart.id))}>
                  {T.toggle}:{" "}
                  {selPart.kind === "switch" ? (selPart.value >= 0.5 ? T.switchClosed : T.switchOpen) : selPart.value >= 0.5 ? T.inputHigh : T.inputLow}
                </button>
              )}
              <div className="flex flex-wrap gap-2">
                <button type="button" className={btn} onClick={() => apply(rotatePart(circuit, selPart.id))}>
                  {T.rotate}
                </button>
                <button type="button" className={btn} onClick={() => apply(movePart(circuit, selPart.id, selPart.x - 1, selPart.y))}>
                  {T.moveLeft}
                </button>
                <button type="button" className={btn} onClick={() => apply(movePart(circuit, selPart.id, selPart.x + 1, selPart.y))}>
                  {T.moveRight}
                </button>
                <button type="button" className={btn} onClick={() => apply(movePart(circuit, selPart.id, selPart.x, selPart.y - 1))}>
                  {T.moveUp}
                </button>
                <button type="button" className={btn} onClick={() => apply(movePart(circuit, selPart.id, selPart.x, selPart.y + 1))}>
                  {T.moveDown}
                </button>
                <button
                  type="button"
                  className={btn}
                  onClick={() => {
                    apply(removePart(circuit, selPart.id));
                    setSel(null);
                  }}
                >
                  {T.remove}
                </button>
              </div>
              {selectedAnalogPart && (
                <p className="text-sm text-[var(--muted)]">
                  U = {formatSI(selectedAnalogPart.voltage[selPart.id] ?? 0, "V")}, I = {formatSI(selectedAnalogPart.current[selPart.id] ?? 0, "A")}, P ={" "}
                  {formatSI(selectedAnalogPart.power[selPart.id] ?? 0, "W")}
                </p>
              )}
            </div>
          ) : selWire ? (
            <div className="mt-2 flex items-center gap-2">
              <p className="text-sm">
                {termName(circuit, selWire.a)} – {termName(circuit, selWire.b)}
              </p>
              <button
                type="button"
                className={btn}
                onClick={() => {
                  apply(removeWire(circuit, selWire.id));
                  setSel(null);
                }}
              >
                {T.removeWire}
              </button>
            </div>
          ) : (
            <p className="mt-2 text-sm text-[var(--muted)]">{T.noSelection}</p>
          )}
        </section>

        {/* Vodiče bez tažení */}
        <section className={card} aria-labelledby="wire-h">
          <h2 id="wire-h" className="text-lg font-bold">
            {T.wiring}
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">{T.wiringHelp}</p>
          <form
            className="mt-3 flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const a = parseRef(wireFrom);
              const b = parseRef(wireTo);
              if (a && b) connect(a, b);
            }}
          >
            <label className="flex flex-col gap-1 text-sm font-bold">
              {T.from}
              <select className={field} value={wireFrom} onChange={(e) => setWireFrom(e.target.value)}>
                <option value="">{T.chooseTerminal}</option>
                {terminals.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm font-bold">
              {T.to}
              <select className={field} value={wireTo} onChange={(e) => setWireTo(e.target.value)}>
                <option value="">{T.chooseTerminal}</option>
                {terminals.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className={btnPrimary} disabled={!wireFrom || !wireTo}>
              {T.connect}
            </button>
          </form>
          <h3 className="mt-4 text-base font-bold">{T.wiresList}</h3>
          {circuit.wires.length === 0 ? (
            <p className="mt-1 text-sm text-[var(--muted)]">{T.noWires}</p>
          ) : (
            <ul className="mt-1 flex max-h-48 flex-col gap-1 overflow-auto text-sm">
              {circuit.wires.map((w) => (
                <li key={w.id} className="flex items-center justify-between gap-2">
                  <button type="button" className="text-left underline" onClick={() => select({ type: "wire", id: w.id })}>
                    {termName(circuit, w.a)} – {termName(circuit, w.b)}
                  </button>
                  <button type="button" className={btn} onClick={() => apply(removeWire(circuit, w.id))} aria-label={`${T.removeWire}: ${termName(circuit, w.a)} – ${termName(circuit, w.b)}`}>
                    {T.remove}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Hodnoty */}
        <section className={card} aria-labelledby="read-h">
          <h2 id="read-h" className="text-lg font-bold">
            {T.readings}
          </h2>
          {mode === "analog" && analog && shownParts.length > 0 ? (
            <>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">{T.branchCurrents}</caption>
                  <thead>
                    <tr className="border-b-2 border-[var(--edge)]">
                      <th scope="col" className="py-1 pr-3">{T.colPart}</th>
                      <th scope="col" className="py-1 pr-3">{T.colVoltage}</th>
                      <th scope="col" className="py-1 pr-3">{T.colCurrent}</th>
                      <th scope="col" className="py-1">{T.colPower}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shownParts.map((p) => (
                      <tr key={p.id} className="border-b border-[var(--border-soft)]">
                        <th scope="row" className="py-1 pr-3 font-bold">{partLabel(circuit, p.id)}</th>
                        <td className="py-1 pr-3">{formatSI(analog.voltage[p.id] ?? 0, "V")}</td>
                        <td className="py-1 pr-3">{formatSI(analog.current[p.id] ?? 0, "A")}</td>
                        <td className="py-1">{formatSI(analog.power[p.id] ?? 0, "W")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h3 className="mt-3 text-base font-bold">{T.nodeVoltages}</h3>
              <ul className="mt-1 flex flex-col gap-0.5 text-sm">
                {nodeList(circuit, analog).map((n) => (
                  <li key={n.net}>
                    <strong>{n.net === 0 ? T.ground : `Uzel ${n.net}`}</strong>: {formatSI(n.v, "V")}
                    <span className="text-[var(--muted)]"> ({n.names})</span>
                  </li>
                ))}
              </ul>
            </>
          ) : mode === "digital" && digital ? (
            <ul className="mt-2 flex flex-col gap-1 text-sm">
              {shownParts.length === 0 && <li className="text-[var(--muted)]">{T.noReadings}</li>}
              {shownParts.map((p) => {
                const out = PART_INFO[p.kind].logic?.output ?? (p.kind === "input" ? 0 : 0);
                const v = digital.term[`${p.id}:${out}`];
                return (
                  <li key={p.id}>
                    <strong>{partLabel(circuit, p.id)}</strong>:{" "}
                    {p.kind === "led" ? (digital.lit[p.id] ? T.lit : T.notLit) : v === null || v === undefined ? T.logicUnknown : v}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-[var(--muted)]">{T.noReadings}</p>
          )}
        </section>

        {/* Upozornění */}
        <section className={card} aria-labelledby="warn-h">
          <h2 id="warn-h" className="text-lg font-bold">
            {T.warnings}
          </h2>
          <div aria-live="polite">
            {warnings.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--muted)]">{T.noWarnings}</p>
            ) : (
              <ul className="mt-2 flex flex-col gap-2">
                {warnings.map((w) => (
                  <li
                    key={w.code + w.text}
                    className={`rounded-lg border-2 px-3 py-2 text-sm ${w.severity === "error" ? "border-[var(--danger)]" : w.severity === "warn" ? "border-[var(--accent-yellow)]" : "border-[var(--border-soft)]"}`}
                  >
                    <strong>{w.severity === "error" ? "Chyba: " : w.severity === "warn" ? "Pozor: " : "Tip: "}</strong>
                    {w.text}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* Úkoly */}
      <section className={card} aria-labelledby="ch-h">
        <h2 id="ch-h" className="text-lg font-bold">
          {T.challenges}
        </h2>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-sm font-bold">
            {T.challenges}
            <select
              className={field}
              value={challengeId}
              onChange={(e) => {
                setChallengeId(e.target.value);
                setCheck(null);
              }}
            >
              <option value="">{T.freeMode}</option>
              {CHALLENGES.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {CH_TEXT[ch.id].title}
                </option>
              ))}
            </select>
          </label>
          {challenge && (
            <>
              <button type="button" className={btn} onClick={() => loadChallenge(challenge.id)}>
                {T.challengeStart}
              </button>
              <button type="button" className={btnPrimary} onClick={runCheck}>
                {T.challengeCheck}
              </button>
            </>
          )}
        </div>
        {challenge ? (
          <div className="mt-3 flex flex-col gap-2 text-sm">
            <p>{CH_TEXT[challenge.id].goal}</p>
            <details>
              <summary className="cursor-pointer font-bold">{T.challengeHint}</summary>
              <p className="mt-1 text-[var(--muted)]">{CH_TEXT[challenge.id].hint}</p>
            </details>
            {check && (
              <div aria-live="polite">
                <p className="font-bold">
                  {T.checkResults}: {check.ok ? T.challengeDone : T.challengeOpen}
                </p>
                <ul className="mt-1 flex flex-col gap-1">
                  {check.items.map((i, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className={`font-bold ${i.ok ? "text-[var(--success-text)]" : "text-[var(--danger)]"}`}>{i.ok ? "Ano" : "Ne"}</span>
                      <span>{i.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <p className="mt-2 text-sm text-[var(--muted)]">{T.freeModeHint}</p>
        )}
      </section>
    </div>
  );
}

function nodeList(c: Circuit, r: ReturnType<typeof solveAnalog>) {
  const groups = new Map<number, { v: number; names: string[] }>();
  for (const [key, net] of Object.entries(r.termNet)) {
    const [pid, t] = key.split(":");
    const p = c.parts.find((x) => x.id === pid);
    if (!p) continue;
    const g = groups.get(net) ?? { v: r.termV[key] ?? 0, names: [] };
    g.names.push(`${partLabel(c, pid)} ${PART_INFO[p.kind].terminals[Number(t)]?.name ?? t}`);
    groups.set(net, g);
  }
  return [...groups.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([net, g]) => ({ net, v: g.v, names: g.names.slice(0, 4).join(", ") + (g.names.length > 4 ? ", …" : "") }));
}
