"use client";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useActive, useElementWidth, useHistory, useReducedMotion } from "../sim-shared/hooks";
import { safeGet, safeSet } from "../sim-shared/storage";
import { btn, btnPrimary, card, field } from "../sim-shared/ui";
import { SubnetCalc } from "./SubnetCalc";
import { NET_CHALLENGES, type CheckResult } from "./challenges";
import {
  findIssues,
  newState,
  ping,
  resolveName,
  routingTable,
  routeText,
  runDhcp,
  traceroute,
  type Ev,
  type NetState,
} from "./engine";
import { formatIPv4, parseIPv4, parseMask } from "./ip";
import {
  GRID_W,
  addCable,
  addDevice,
  autoCable,
  emptyTopology,
  macOf,
  moveDevice,
  portUsed,
  removeCable,
  removeDevice,
  sanitizeTopology,
  updateDevice,
  type Device,
  type DeviceKind,
  type DnsRecord,
  type Topology,
} from "./model";
import { deviceAt, drawNet, readTheme, worldPx, type NetRender, type Packet, type Theme } from "./render";
import { EXAMPLES } from "./scenarios";
import { NCH, NT } from "./text";

const STORAGE_KEY = "umime-sim-network-v1";
const KINDS: DeviceKind[] = ["pc", "switch", "router", "server"];
const SPEEDS = [0.5, 1, 2, 4];

interface Entry {
  id: number;
  header: string;
  events: Ev[];
}

const ipError = (v: string) => (v === "" || parseIPv4(v) !== null ? null : NT.invalidIp);
const maskError = (v: string) => (parseMask(v) !== null ? null : NT.invalidMask);

function TextField({
  label,
  value,
  onCommit,
  validate,
  width = "w-36",
}: {
  label: string;
  value: string;
  onCommit: (v: string) => void;
  validate?: (v: string) => string | null;
  width?: string;
}) {
  const [text, setText] = useState(value);
  const [err, setErr] = useState<string | null>(null);
  const id = useId();
  const commit = () => {
    const e = validate ? validate(text.trim()) : null;
    setErr(e);
    if (!e && text.trim() !== value) onCommit(text.trim());
  };
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-bold">
        {label}
      </label>
      <input
        id={id}
        className={`${field} ${width}`}
        value={text}
        aria-invalid={err !== null}
        aria-describedby={err ? `${id}-e` : undefined}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
        }}
      />
      {err && (
        <span id={`${id}-e`} className="text-xs font-bold text-[var(--danger)]">
          {err}
        </span>
      )}
    </div>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-[40px] items-center gap-2 text-sm font-bold">
      <input type="checkbox" className="h-5 w-5" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

function AddRoute({ onAdd }: { onAdd: (r: { dest: string; mask: string; via: string }) => void }) {
  const [dest, setDest] = useState("");
  const [mask, setMask] = useState("255.255.255.0");
  const [via, setVia] = useState("");
  const bad = parseIPv4(dest) === null || parseMask(mask) === null || parseIPv4(via) === null;
  return (
    <form
      className="mt-2 flex flex-wrap items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!bad) {
          onAdd({ dest, mask, via });
          setDest("");
          setVia("");
        }
      }}
    >
      <label className="flex flex-col gap-1 text-sm font-bold">
        {NT.routeDest}
        <input className={`${field} w-36`} value={dest} onChange={(e) => setDest(e.target.value)} placeholder="192.168.2.0" />
      </label>
      <label className="flex flex-col gap-1 text-sm font-bold">
        {NT.routeMask}
        <input className={`${field} w-36`} value={mask} onChange={(e) => setMask(e.target.value)} />
      </label>
      <label className="flex flex-col gap-1 text-sm font-bold">
        {NT.routeVia}
        <input className={`${field} w-36`} value={via} onChange={(e) => setVia(e.target.value)} placeholder="10.0.0.2" />
      </label>
      <button type="submit" className={btnPrimary} disabled={bad}>
        {NT.addRoute}
      </button>
    </form>
  );
}

function AddRecord({ onAdd }: { onAdd: (r: DnsRecord) => void }) {
  const [name, setName] = useState("");
  const [type, setType] = useState<"A" | "CNAME">("A");
  const [value, setValue] = useState("");
  const bad = name.trim() === "" || value.trim() === "" || (type === "A" && parseIPv4(value.trim()) === null);
  return (
    <form
      className="mt-2 flex flex-wrap items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!bad) {
          onAdd({ name: name.trim(), type, value: value.trim() });
          setName("");
          setValue("");
        }
      }}
    >
      <label className="flex flex-col gap-1 text-sm font-bold">
        {NT.dnsName}
        <input className={`${field} w-44`} value={name} onChange={(e) => setName(e.target.value)} placeholder="www.skola.cz" />
      </label>
      <label className="flex flex-col gap-1 text-sm font-bold">
        {NT.dnsType}
        <select className={field} value={type} onChange={(e) => setType(e.target.value as "A" | "CNAME")}>
          <option value="A">A</option>
          <option value="CNAME">CNAME</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm font-bold">
        {NT.dnsValue}
        <input className={`${field} w-44`} value={value} onChange={(e) => setValue(e.target.value)} />
      </label>
      <button type="submit" className={btnPrimary} disabled={bad}>
        {NT.addRecord}
      </button>
    </form>
  );
}

export default function NetworkSim() {
  const hist = useHistory<Topology>(emptyTopology());
  const topo = hist.present;
  const [sel, setSel] = useState<string | null>(null);
  const [armed, setArmed] = useState<DeviceKind | null>(null);
  const [cableMode, setCableMode] = useState(false);
  const [cableFrom, setCableFrom] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [net, setNet] = useState<NetState>(newState());
  const [entries, setEntries] = useState<Entry[]>([]);
  const [shown, setShown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [src, setSrc] = useState("");
  const [target, setTarget] = useState("");
  const [portA, setPortA] = useState("");
  const [portB, setPortB] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [check, setCheck] = useState<CheckResult | null>(null);
  const [exampleId, setExampleId] = useState(EXAMPLES[0].id);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const active = useActive(wrapRef);
  const width = useElementWidth(wrapRef, 960);
  const scale = Math.max(0.75, Math.min(1.25, width / GRID_W));

  const dev = topo.devices.find((d) => d.id === sel) ?? null;
  const issues = useMemo(() => findIssues(topo), [topo]);
  const hosts = topo.devices.filter((d) => d.kind !== "switch");
  const srcId = hosts.some((d) => d.id === src) ? src : hosts[0]?.id ?? "";

  const live = useRef({
    topo,
    sel,
    cableFrom,
    scale,
    speed,
    active,
    ghost: null as NetRender["ghost"],
    packet: null as Packet | null,
    flash: null as string | null,
  });
  const dirty = useRef(true);
  const topoRef = useRef(topo);
  const anim = useRef<{ events: Ev[]; idx: number; elapsed: number; dur: number; ev: Ev | null } | null>(null);
  const dragRef = useRef<{ id: string; base: Topology; dx: number; dy: number; moved: boolean; sx: number; sy: number } | null>(null);
  const themeRef = useRef<{ t: Theme; at: number } | null>(null);

  useEffect(() => {
    const l = live.current;
    l.topo = topo;
    l.sel = sel;
    l.cableFrom = cableFrom;
    l.scale = scale;
    l.speed = speed;
    l.active = active;
    topoRef.current = topo;
    dirty.current = true;
  });

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { w, h } = worldPx(scale);
    cv.width = Math.floor(w * dpr);
    cv.height = Math.floor(h * dpr);
    cv.style.width = `${w}px`;
    cv.style.height = `${h}px`;
    dirty.current = true;
  }, [scale]);

  const renderNow = useCallback(() => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const L = live.current;
    const now = performance.now();
    if (!themeRef.current || now - themeRef.current.at > 800) themeRef.current = { t: readTheme(cv), at: now };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawNet(ctx, { topo: L.topo, scale: L.scale, selected: L.sel, cableFrom: L.cableFrom, packet: L.packet, flash: L.flash, ghost: L.ghost }, themeRef.current.t);
  }, []);

  // Animace paketů: stojí mimo obrazovku i na skryté kartě.
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const a = anim.current;
      const L = live.current;
      if (a) {
        a.elapsed += dt * L.speed;
        if (a.idx < 0 || a.elapsed >= a.dur) {
          a.idx += 1;
          if (a.idx >= a.events.length) {
            anim.current = null;
            L.packet = null;
            L.flash = null;
            setShown(a.events.length);
            setBusy(false);
          } else {
            const ev = a.events[a.idx];
            a.ev = ev;
            a.elapsed = 0;
            a.dur = ev.path && ev.path.length > 1 ? 0.45 * (ev.path.length - 1) : 0.2;
            setShown(a.idx + 1);
          }
        }
        const cur = anim.current;
        if (cur?.ev?.path && cur.ev.path.length > 1) {
          const ids = cur.ev.path;
          const pts = ids.map((id) => L.topo.devices.find((d) => d.id === id)).filter((d): d is Device => !!d);
          if (pts.length > 1) {
            const p = Math.min(1, cur.elapsed / cur.dur) * (pts.length - 1);
            const i = Math.min(Math.floor(p), pts.length - 2);
            const k = p - i;
            L.packet = { x: pts[i].x + (pts[i + 1].x - pts[i].x) * k, y: pts[i].y + (pts[i + 1].y - pts[i].y) * k, phase: cur.ev.phase ?? "request", ok: cur.ev.ok };
            L.flash = k > 0.8 && i === pts.length - 2 ? pts[pts.length - 1].id : null;
          }
        } else {
          L.packet = null;
          L.flash = null;
        }
        dirty.current = true;
      }
      if (dirty.current) {
        dirty.current = false;
        renderNow();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, renderNow]);

  const apply = useCallback(
    (next: Topology | null, msg?: string) => {
      if (!next) return;
      hist.push(next);
      if (msg) setStatus(msg);
    },
    [hist],
  );
  const patch = (id: string, fn: (d: Device) => Device) => apply(updateDevice(topoRef.current, id, fn));

  const place = useCallback(
    (kind: DeviceKind, x?: number, y?: number) => {
      const t = topoRef.current;
      const px = x ?? 120 + ((t.devices.length * 140) % (GRID_W - 200));
      const py = y ?? 90 + Math.floor((t.devices.length * 140) / (GRID_W - 200)) * 110;
      const r = addDevice(t, kind, px, py);
      hist.push(r.topo);
      setSel(r.id);
      setStatus(NT.added(NT.kinds[kind]));
    },
    [hist],
  );

  const startRun = (header: string, events: Ev[], nextNet: NetState) => {
    setNet(nextNet);
    const entry: Entry = { id: Date.now() + Math.random(), header, events };
    setEntries((prev) => [...prev.slice(-7), entry]);
    if (reduced || !active || events.length === 0) {
      setShown(events.length);
      setBusy(false);
      anim.current = null;
      return;
    }
    setShown(0);
    setBusy(true);
    anim.current = { events, idx: -1, elapsed: 0, dur: 0, ev: null };
  };
  const skipAnim = () => {
    const a = anim.current;
    anim.current = null;
    live.current.packet = null;
    live.current.flash = null;
    if (a) setShown(a.events.length);
    setBusy(false);
    dirty.current = true;
  };

  const needSrc = () => {
    if (!srcId) {
      setStatus(NT.needSource);
      return null;
    }
    return topo.devices.find((d) => d.id === srcId) ?? null;
  };
  const runPing = () => {
    const s = needSrc();
    if (!s) return;
    if (!target.trim()) return setStatus(NT.needTarget);
    const st = structuredClone(net);
    const r = ping(topo, st, s.id, target);
    startRun(`${s.name}> ping ${target.trim()}`, r.events, st);
  };
  const runTrace = () => {
    const s = needSrc();
    if (!s) return;
    if (!target.trim()) return setStatus(NT.needTarget);
    const st = structuredClone(net);
    const r = traceroute(topo, st, s.id, target);
    const lines: Ev[] = r.hops.map((h) => ({ kind: "info", ok: h.deviceId !== null, text: h.text }));
    startRun(`${s.name}> traceroute ${target.trim()}`, [...r.events, ...lines], st);
  };
  const runNs = () => {
    const s = needSrc();
    if (!s) return;
    if (!target.trim()) return setStatus(NT.needTarget);
    const st = structuredClone(net);
    const log: Ev[] = [];
    resolveName(topo, st, s.id, target, log);
    startRun(`${s.name}> nslookup ${target.trim()}`, log, st);
  };
  const runDhcpFor = (d: Device, iface: number) => {
    const r = runDhcp(topo, d.id, iface);
    if (r.ok) hist.push(r.topo);
    startRun(`${d.name}> dhcp ${d.ifaces[iface].name}`, r.events, net);
  };

  const eventPoint = (e: { clientX: number; clientY: number }) => {
    const r = canvasRef.current?.getBoundingClientRect();
    return { x: (e.clientX - (r?.left ?? 0)) / scale, y: (e.clientY - (r?.top ?? 0)) / scale };
  };

  const clickDevice = (id: string) => {
    if (cableMode) {
      if (!cableFrom) {
        setCableFrom(id);
        const d = topoRef.current.devices.find((x) => x.id === id);
        setStatus(NT.cablePending(d?.name ?? id));
      } else if (cableFrom === id) {
        setCableFrom(null);
      } else {
        const next = autoCable(topoRef.current, cableFrom, id);
        if (next) apply(next, NT.cableAdded);
        else setStatus(NT.cableRejected);
        setCableFrom(null);
      }
    }
    setSel(id);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const p = eventPoint(e);
    const t = topoRef.current;
    const id = deviceAt(t, p.x, p.y);
    if (armed && !id) {
      place(armed, p.x, p.y);
      setArmed(null);
      live.current.ghost = null;
      return;
    }
    if (!id) {
      setSel(null);
      setCableFrom(null);
      return;
    }
    clickDevice(id);
    const d = t.devices.find((x) => x.id === id);
    if (d && !cableMode && e.pointerType !== "touch") {
      dragRef.current = { id, base: t, dx: d.x - p.x, dy: d.y - p.y, moved: false, sx: e.clientX, sy: e.clientY };
      canvasRef.current?.setPointerCapture(e.pointerId);
    }
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const p = eventPoint(e);
    const d = dragRef.current;
    if (d) {
      if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 4) d.moved = true;
      if (d.moved) hist.replace(moveDevice(topoRef.current, d.id, p.x + d.dx, p.y + d.dy));
    } else if (armed) {
      live.current.ghost = { kind: armed, x: p.x, y: p.y };
      dirty.current = true;
    }
  };
  const onPointerUp = () => {
    const d = dragRef.current;
    dragRef.current = null;
    if (d?.moved) hist.push(topoRef.current, d.base);
  };
  const onPointerCancel = () => {
    const d = dragRef.current;
    dragRef.current = null;
    if (d) hist.replace(d.base);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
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
      setCableFrom(null);
      setSel(null);
      live.current.ghost = null;
      return;
    }
    if (!dev) return;
    const step: Record<string, [number, number]> = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] };
    if (step[e.key]) {
      e.preventDefault();
      apply(moveDevice(topoRef.current, dev.id, dev.x + step[e.key][0], dev.y + step[e.key][1]));
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      apply(removeDevice(topoRef.current, dev.id));
      setSel(null);
    }
  };

  const save = () => setStatus(safeSet(STORAGE_KEY, JSON.stringify({ v: 1, topo })) ? NT.saved : NT.saveFailed);
  const load = () => {
    const raw = safeGet(STORAGE_KEY);
    if (!raw) return setStatus(NT.nothingSaved);
    try {
      const t = sanitizeTopology((JSON.parse(raw) as { topo?: unknown }).topo);
      if (!t) throw new Error("bad");
      hist.push(t);
      setNet(newState());
      setSel(null);
      setStatus(NT.loaded);
    } catch {
      setStatus(NT.loadBroken);
    }
  };

  const ports = topo.devices.flatMap((d) =>
    d.ifaces.map((f, i) => ({ value: `${d.id}:${i}`, label: `${d.name} ${f.name}${portUsed(topo, d.id, i) ? ` (${NT.ifaceCabled})` : ""}`, used: portUsed(topo, d.id, i) })),
  );
  const parsePort = (v: string) => {
    const [d, i] = v.split(":");
    return d && i !== undefined ? { dev: d, iface: Number(i) } : null;
  };

  const challenge = NET_CHALLENGES.find((c) => c.id === challengeId) ?? null;
  const lastEntry = entries[entries.length - 1];

  return (
    <div className="flex flex-col gap-4 text-[var(--foreground)]">
      <div role="note" className={`${card} border-[var(--accent-yellow)]`}>
        <p className="font-bold">{NT.disclaimerTitle}</p>
        <p className="mt-1 text-sm text-[var(--muted)]">{NT.disclaimer}</p>
      </div>

      <div className={`${card} flex flex-wrap items-center gap-2`} role="toolbar" aria-label={NT.toolbar}>
        <button type="button" className={btn} onClick={hist.undo} disabled={!hist.canUndo}>
          {NT.undo}
        </button>
        <button type="button" className={btn} onClick={hist.redo} disabled={!hist.canRedo}>
          {NT.redo}
        </button>
        <button type="button" className={btn} onClick={save}>
          {NT.save}
        </button>
        <button type="button" className={btn} onClick={load}>
          {NT.load}
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => {
            apply(emptyTopology(), NT.cleared);
            setSel(null);
            setNet(newState());
          }}
        >
          {NT.clear}
        </button>
        <label className="flex min-w-0 max-w-full flex-wrap items-center gap-1 text-sm font-bold">
          {NT.examples}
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
            if (ex) {
              apply(ex.build(), `${NT.loadExample}: ${ex.title}.`);
              setNet(newState());
              setSel(null);
            }
          }}
        >
          {NT.loadExample}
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
      {armed && <p className="text-sm font-bold">{NT.armed(NT.kinds[armed])}</p>}
      {reduced && <p className="text-sm text-[var(--muted)]">{NT.motionOff}</p>}
      {!active && <p className="text-sm text-[var(--muted)]">{NT.paused}</p>}

      <div className="grid gap-4 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <section className={card} aria-labelledby="np-h">
          <h2 id="np-h" className="text-lg font-bold">
            {NT.palette}
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">{NT.paletteHelp}</p>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {KINDS.map((k) => (
              <li key={k} className="flex flex-wrap gap-1">
                <button
                  type="button"
                  draggable
                  aria-pressed={armed === k}
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", k)}
                  onClick={() => setArmed((a) => (a === k ? null : k))}
                  className={`${btn} flex-auto justify-start ${armed === k ? "!bg-[var(--brand-100)]" : ""}`}
                >
                  {NT.kinds[k]}
                </button>
                <button type="button" className={btn} onClick={() => place(k)} aria-label={`${NT.add}: ${NT.kinds[k]}`}>
                  {NT.add}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-3 border-t-2 border-[var(--border-soft)] pt-3">
            <button
              type="button"
              className={`${btn} w-full ${cableMode ? "!bg-[var(--brand-100)]" : ""}`}
              aria-pressed={cableMode}
              onClick={() => {
                setCableMode((m) => !m);
                setCableFrom(null);
                setStatus(!cableMode ? NT.cableModeOn : "");
              }}
            >
              {NT.cableMode}
            </button>
          </div>
        </section>

        <div className="min-w-0">
          <div ref={wrapRef} className="max-h-[75vh] overflow-auto rounded-2xl border-2 border-[var(--edge)] bg-[var(--surface)]">
            <canvas
              ref={canvasRef}
              tabIndex={0}
              role="application"
              aria-label={NT.canvasLabel}
              className="block cursor-default select-none focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-[var(--brand-500)]"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerCancel}
              onKeyDown={onKeyDown}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const k = e.dataTransfer.getData("text/plain") as DeviceKind;
                if (KINDS.includes(k)) {
                  const p = eventPoint(e);
                  place(k, p.x, p.y);
                }
              }}
            />
          </div>
          <p className="mt-2 text-xs text-[var(--muted)]">{NT.touchNote}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className={card} aria-labelledby="nd-h">
          <h2 id="nd-h" className="text-lg font-bold">
            {NT.devices}
          </h2>
          {topo.devices.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--muted)]">{NT.noDevices}</p>
          ) : (
            <ul className="mt-2 flex flex-wrap gap-2">
              {topo.devices.map((d) => (
                <li key={d.id}>
                  <button
                    type="button"
                    aria-pressed={sel === d.id}
                    className={`${btn} ${sel === d.id ? "!bg-[var(--brand-100)]" : ""}`}
                    onClick={() => clickDevice(d.id)}
                  >
                    {d.name} · {NT.kinds[d.kind]}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <h3 className="mt-4 text-base font-bold">{NT.selected}</h3>
          {dev ? (
            <div className="mt-2 flex flex-col gap-3">
              <div className="flex flex-wrap items-end gap-2">
                <TextField key={`${dev.id}-n-${dev.name}`} label={NT.name} value={dev.name} width="w-32" validate={(v) => (v === "" ? "Zadej název" : null)} onCommit={(v) => patch(dev.id, (d) => ({ ...d, name: v.slice(0, 24) }))} />
                {([[-10, 0, NT.moveLeft], [10, 0, NT.moveRight], [0, -10, NT.moveUp], [0, 10, NT.moveDown]] as [number, number, string][]).map(([dx, dy, label]) => (
                  <button key={label} type="button" className={btn} onClick={() => apply(moveDevice(topo, dev.id, dev.x + dx, dev.y + dy))}>
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  className={btn}
                  onClick={() => {
                    apply(removeDevice(topo, dev.id));
                    setSel(null);
                  }}
                >
                  {NT.remove}
                </button>
              </div>
              {dev.kind === "switch" ? (
                <ul className="grid grid-cols-2 gap-1 text-sm sm:grid-cols-4">
                  {dev.ifaces.map((f, i) => (
                    <li key={f.name}>
                      <Check label={`${f.name}${portUsed(topo, dev.id, i) ? ` (${NT.ifaceCabled})` : ""}`} checked={f.up} onChange={(v) => patch(dev.id, (d) => ({ ...d, ifaces: d.ifaces.map((x, k) => (k === i ? { ...x, up: v } : x)) }))} />
                    </li>
                  ))}
                </ul>
              ) : (
                <>
                  {dev.ifaces.map((f, i) => (
                    <fieldset key={f.name} className="rounded-xl border-2 border-[var(--border-soft)] p-3">
                      <legend className="px-1 text-sm font-bold">
                        {NT.ifaceTitle} {f.name} ({portUsed(topo, dev.id, i) ? NT.ifaceCabled : NT.ifaceFree}) · {macOf(dev, i)}
                      </legend>
                      <div className="flex flex-wrap items-end gap-3">
                        <TextField key={`${dev.id}-${i}-ip-${f.ip}`} label={NT.ip} value={f.ip} validate={ipError} onCommit={(v) => patch(dev.id, (d) => ({ ...d, ifaces: d.ifaces.map((x, k) => (k === i ? { ...x, ip: v } : x)) }))} />
                        <TextField key={`${dev.id}-${i}-m-${f.mask}`} label={NT.mask} value={f.mask} validate={maskError} onCommit={(v) => patch(dev.id, (d) => ({ ...d, ifaces: d.ifaces.map((x, k) => (k === i ? { ...x, mask: v } : x)) }))} />
                        <Check label={NT.up} checked={f.up} onChange={(v) => patch(dev.id, (d) => ({ ...d, ifaces: d.ifaces.map((x, k) => (k === i ? { ...x, up: v } : x)) }))} />
                        {dev.kind !== "router" && <Check label={NT.dhcpClient} checked={f.dhcp} onChange={(v) => patch(dev.id, (d) => ({ ...d, ifaces: d.ifaces.map((x, k) => (k === i ? { ...x, dhcp: v } : x)) }))} />}
                        {f.dhcp && (
                          <button type="button" className={btnPrimary} onClick={() => runDhcpFor(dev, i)} disabled={busy}>
                            {NT.dhcpRun}
                          </button>
                        )}
                      </div>
                    </fieldset>
                  ))}
                  <div className="flex flex-wrap gap-3">
                    <TextField key={`${dev.id}-gw-${dev.gateway}`} label={NT.gateway} value={dev.gateway} validate={ipError} onCommit={(v) => patch(dev.id, (d) => ({ ...d, gateway: v }))} />
                    {dev.kind !== "router" && <TextField key={`${dev.id}-dns-${dev.dnsServer}`} label={NT.dnsServer} value={dev.dnsServer} validate={ipError} onCommit={(v) => patch(dev.id, (d) => ({ ...d, dnsServer: v }))} />}
                  </div>

                  <div>
                    <h4 className="text-sm font-bold">{NT.routesTitle}</h4>
                    {dev.routes.length === 0 ? (
                      <p className="text-sm text-[var(--muted)]">{NT.noRoutes}</p>
                    ) : (
                      <ul className="mt-1 flex flex-col gap-1 text-sm">
                        {dev.routes.map((r, i) => (
                          <li key={`${r.dest}-${i}`} className="flex items-center justify-between gap-2">
                            <span className="tabular-nums">
                              {r.dest} {r.mask} → {r.via}
                            </span>
                            <button type="button" className={btn} onClick={() => patch(dev.id, (d) => ({ ...d, routes: d.routes.filter((_, k) => k !== i) }))} aria-label={`${NT.remove}: ${r.dest}`}>
                              {NT.remove}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <AddRoute onAdd={(r) => patch(dev.id, (d) => ({ ...d, routes: [...d.routes, r] }))} />
                  </div>

                  {dev.kind === "server" && (
                    <div>
                      <h4 className="text-sm font-bold">{NT.dnsTitle}</h4>
                      <Check label={NT.dnsEnabled} checked={dev.dnsEnabled} onChange={(v) => patch(dev.id, (d) => ({ ...d, dnsEnabled: v }))} />
                      {dev.dnsRecords.length === 0 ? (
                        <p className="text-sm text-[var(--muted)]">{NT.noRecords}</p>
                      ) : (
                        <ul className="mt-1 flex flex-col gap-1 text-sm">
                          {dev.dnsRecords.map((r, i) => (
                            <li key={`${r.name}-${i}`} className="flex items-center justify-between gap-2">
                              <span className="tabular-nums">
                                {r.name} {r.type} {r.value}
                              </span>
                              <button type="button" className={btn} onClick={() => patch(dev.id, (d) => ({ ...d, dnsRecords: d.dnsRecords.filter((_, k) => k !== i) }))} aria-label={`${NT.remove}: ${r.name}`}>
                                {NT.remove}
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                      <AddRecord onAdd={(r) => patch(dev.id, (d) => ({ ...d, dnsRecords: [...d.dnsRecords, r] }))} />
                    </div>
                  )}

                  {(dev.kind === "server" || dev.kind === "router") && (
                    <div>
                      <h4 className="text-sm font-bold">{NT.dhcpTitle}</h4>
                      <Check label={NT.dhcpEnabled} checked={dev.dhcp.enabled} onChange={(v) => patch(dev.id, (d) => ({ ...d, dhcp: { ...d.dhcp, enabled: v } }))} />
                      <div className="mt-1 flex flex-wrap items-end gap-3">
                        <label className="flex flex-col gap-1 text-sm font-bold">
                          {NT.dhcpIface}
                          <select className={field} value={dev.dhcp.iface} onChange={(e) => patch(dev.id, (d) => ({ ...d, dhcp: { ...d.dhcp, iface: Number(e.target.value) } }))}>
                            {dev.ifaces.map((f, i) => (
                              <option key={f.name} value={i}>
                                {f.name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <TextField key={`${dev.id}-ds-${dev.dhcp.start}`} label={NT.dhcpStart} value={dev.dhcp.start} validate={ipError} onCommit={(v) => patch(dev.id, (d) => ({ ...d, dhcp: { ...d.dhcp, start: v } }))} />
                        <TextField key={`${dev.id}-de-${dev.dhcp.end}`} label={NT.dhcpEnd} value={dev.dhcp.end} validate={ipError} onCommit={(v) => patch(dev.id, (d) => ({ ...d, dhcp: { ...d.dhcp, end: v } }))} />
                        <TextField key={`${dev.id}-dm-${dev.dhcp.mask}`} label={NT.dhcpMask} value={dev.dhcp.mask} validate={maskError} onCommit={(v) => patch(dev.id, (d) => ({ ...d, dhcp: { ...d.dhcp, mask: v } }))} />
                        <TextField key={`${dev.id}-dg-${dev.dhcp.gateway}`} label={NT.dhcpGateway} value={dev.dhcp.gateway} validate={ipError} onCommit={(v) => patch(dev.id, (d) => ({ ...d, dhcp: { ...d.dhcp, gateway: v } }))} />
                        <TextField key={`${dev.id}-dd-${dev.dhcp.dns}`} label={NT.dhcpDns} value={dev.dhcp.dns} validate={ipError} onCommit={(v) => patch(dev.id, (d) => ({ ...d, dhcp: { ...d.dhcp, dns: v } }))} />
                      </div>
                      <p className="mt-1 text-sm">
                        <strong>{NT.dhcpLeases}:</strong>{" "}
                        {Object.keys(dev.dhcp.leases).length === 0 ? NT.noLeases : Object.entries(dev.dhcp.leases).map(([m, ip]) => `${ip} (${m})`).join(", ")}
                      </p>
                    </div>
                  )}

                  <div>
                    <h4 className="text-sm font-bold">{NT.tables}</h4>
                    <p className="mt-1 text-sm font-bold">{NT.routingTable}</p>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b-2 border-[var(--edge)]">
                            <th className="py-1 pr-3">{NT.colDest}</th>
                            <th className="py-1 pr-3">{NT.colVia}</th>
                            <th className="py-1 pr-3">{NT.colIface}</th>
                            <th className="py-1">{NT.colType}</th>
                          </tr>
                        </thead>
                        <tbody className="tabular-nums">
                          {routingTable(dev).map((r, i) => (
                            <tr key={i} className="border-b border-[var(--border-soft)]">
                              <td className="py-1 pr-3">{routeText(r)}</td>
                              <td className="py-1 pr-3">{r.via === null ? NT.directly : formatIPv4(r.via)}</td>
                              <td className="py-1 pr-3">{r.iface >= 0 ? dev.ifaces[r.iface].name : "–"}</td>
                              <td className="py-1 font-sans">{r.usable ? (r.kind === "C" ? NT.connectedRoute : r.kind === "S" ? NT.staticRoute : NT.defaultRoute) : NT.unusableRoute}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className="mt-2 text-sm font-bold">{NT.arpTable}</p>
                    {Object.keys(net.arp[dev.id] ?? {}).length === 0 ? (
                      <p className="text-sm text-[var(--muted)]">{NT.noArp}</p>
                    ) : (
                      <ul className="text-sm tabular-nums">
                        {Object.entries(net.arp[dev.id]).map(([ip, mac]) => (
                          <li key={ip}>
                            {ip} → {mac}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              )}
            </div>
          ) : (
            <p className="mt-2 text-sm text-[var(--muted)]">{NT.noSelection}</p>
          )}
        </section>

        <div className="flex flex-col gap-4">
          <section className={card} aria-labelledby="nc-h">
            <h2 id="nc-h" className="text-lg font-bold">
              {NT.cabling}
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">{NT.cablingHelp}</p>
            <form
              className="mt-3 flex flex-wrap items-end gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const a = parsePort(portA);
                const b = parsePort(portB);
                if (!a || !b) return;
                const next = addCable(topo, a, b);
                if (next) apply(next, NT.cableAdded);
                else setStatus(NT.cableRejected);
              }}
            >
              {([[NT.from, portA, setPortA], [NT.to, portB, setPortB]] as const).map(([label, val, set]) => (
                <label key={label} className="flex flex-col gap-1 text-sm font-bold">
                  {label}
                  <select className={field} value={val} onChange={(e) => set(e.target.value)}>
                    <option value="">{NT.choosePort}</option>
                    {ports.map((p) => (
                      <option key={p.value} value={p.value} disabled={p.used}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <button type="submit" className={btnPrimary} disabled={!portA || !portB}>
                {NT.connect}
              </button>
            </form>
            <h3 className="mt-4 text-base font-bold">{NT.cablesList}</h3>
            {topo.cables.length === 0 ? (
              <p className="mt-1 text-sm text-[var(--muted)]">{NT.noCables}</p>
            ) : (
              <ul className="mt-1 flex max-h-44 flex-col gap-1 overflow-auto text-sm">
                {topo.cables.map((c) => {
                  const a = topo.devices.find((d) => d.id === c.a.dev);
                  const b = topo.devices.find((d) => d.id === c.b.dev);
                  const text = `${a?.name} ${a?.ifaces[c.a.iface]?.name} – ${b?.name} ${b?.ifaces[c.b.iface]?.name}`;
                  return (
                    <li key={c.id} className="flex items-center justify-between gap-2">
                      <span>{text}</span>
                      <button type="button" className={btn} onClick={() => apply(removeCable(topo, c.id))} aria-label={`${NT.removeCable}: ${text}`}>
                        {NT.removeCable}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className={card} aria-labelledby="ni-h">
            <h2 id="ni-h" className="text-lg font-bold">
              {NT.issues}
            </h2>
            <div aria-live="polite">
              {issues.filter((i) => i.severity !== "info").length === 0 ? (
                <p className="mt-2 text-sm text-[var(--muted)]">{NT.noIssues}</p>
              ) : (
                <ul className="mt-2 flex flex-col gap-2">
                  {issues
                    .filter((i) => i.severity !== "info")
                    .map((i, k) => (
                      <li key={`${i.code}-${k}`} className={`rounded-lg border-2 px-3 py-2 text-sm ${i.severity === "error" ? "border-[var(--danger)]" : "border-[var(--accent-yellow)]"}`}>
                        <strong>{i.severity === "error" ? "Chyba: " : "Pozor: "}</strong>
                        {i.text}
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>

      <section className={card} aria-labelledby="ncon-h">
        <h2 id="ncon-h" className="text-lg font-bold">
          {NT.console}
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">{NT.consoleHelp}</p>
        <form
          className="mt-3 flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            runPing();
          }}
        >
          <label className="flex flex-col gap-1 text-sm font-bold">
            {NT.source}
            <select className={field} value={srcId} onChange={(e) => setSrc(e.target.value)}>
              {hosts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-bold">
            {NT.target}
            <input className={`${field} w-56`} value={target} onChange={(e) => setTarget(e.target.value)} placeholder="192.168.2.10 nebo www.skola.cz" />
          </label>
          <button type="submit" className={btnPrimary} disabled={busy || hosts.length === 0}>
            {NT.ping}
          </button>
          <button type="button" className={btn} onClick={runTrace} disabled={busy || hosts.length === 0}>
            {NT.traceroute}
          </button>
          <button type="button" className={btn} onClick={runNs} disabled={busy || hosts.length === 0}>
            {NT.nslookup}
          </button>
          <label className="flex flex-col gap-1 text-sm font-bold">
            {NT.speed}
            <select className={field} value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
              {SPEEDS.map((s) => (
                <option key={s} value={s}>
                  {String(s).replace(".", ",")}×
                </option>
              ))}
            </select>
          </label>
          {busy && (
            <button type="button" className={btn} onClick={skipAnim}>
              {NT.skipAnim}
            </button>
          )}
          <button
            type="button"
            className={btn}
            onClick={() => {
              skipAnim();
              setEntries([]);
            }}
          >
            {NT.clearLog}
          </button>
        </form>
        <div className="mt-3 max-h-80 overflow-auto rounded-xl border-2 border-[var(--border-soft)] bg-[var(--surface-muted)] p-3 tabular-nums text-sm" role="log" aria-live="polite" aria-label={NT.console} tabIndex={0}>
          {entries.length === 0 && <p className="text-[var(--muted)]">{NT.logEmpty}</p>}
          {entries.map((en) => {
            const count = en === lastEntry ? Math.min(shown, en.events.length) : en.events.length;
            return (
              <div key={en.id} className="mb-3">
                <p className="font-bold">{en.header}</p>
                <ol className="mt-1 flex flex-col gap-0.5">
                  {en.events.slice(0, count).map((ev, i) => (
                    <li key={i} className={ev.ok ? "" : "text-[var(--danger)]"}>
                      <span className="text-[var(--muted)]">{ev.phase === "reply" ? "← " : ev.phase === "request" ? "→ " : "  "}</span>
                      {ev.ok ? "" : "Chyba: "}
                      {ev.text}
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>
      </section>

      <SubnetCalc />

      <section className={card} aria-labelledby="nch-h">
        <h2 id="nch-h" className="text-lg font-bold">
          {NT.challenges}
        </h2>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-sm font-bold">
            {NT.challenges}
            <select
              className={field}
              value={challengeId}
              onChange={(e) => {
                setChallengeId(e.target.value);
                setCheck(null);
              }}
            >
              <option value="">{NT.freeMode}</option>
              {NET_CHALLENGES.map((c) => (
                <option key={c.id} value={c.id}>
                  {NCH[c.id].title}
                </option>
              ))}
            </select>
          </label>
          {challenge && (
            <>
              <button
                type="button"
                className={btn}
                onClick={() => {
                  hist.push(challenge.start());
                  setNet(newState());
                  setSel(null);
                  setCheck(null);
                  setEntries([]);
                  setStatus(`${NT.challengeStart}: ${NCH[challenge.id].title}.`);
                }}
              >
                {NT.challengeStart}
              </button>
              <button
                type="button"
                className={btnPrimary}
                onClick={() => {
                  const r = challenge.check(topo);
                  setCheck(r);
                  setStatus(r.ok ? NT.challengeDone : NT.challengeOpen);
                }}
              >
                {NT.challengeCheck}
              </button>
            </>
          )}
        </div>
        {challenge ? (
          <div className="mt-3 flex flex-col gap-2 text-sm">
            <p>{NCH[challenge.id].goal}</p>
            <details>
              <summary className="cursor-pointer font-bold">{NT.challengeHint}</summary>
              <p className="mt-1 text-[var(--muted)]">{NCH[challenge.id].hint}</p>
            </details>
            {check && (
              <div aria-live="polite">
                <p className="font-bold">
                  {NT.checkResults}: {check.ok ? NT.challengeDone : NT.challengeOpen}
                </p>
                <ul className="mt-1 flex flex-col gap-1">
                  {check.items.map((i, k) => (
                    <li key={k} className="flex gap-2">
                      <span className={`font-bold ${i.ok ? "text-[var(--success-text)]" : "text-[var(--danger)]"}`}>{i.ok ? "Ano" : "Ne"}</span>
                      <span>{i.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <p className="mt-2 text-sm text-[var(--muted)]">{NT.freeModeHint}</p>
        )}
      </section>
    </div>
  );
}

