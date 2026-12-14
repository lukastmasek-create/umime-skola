"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { tr8 } from "@/i18n/config";
import { CHART, SUN, EARTH, WORLDS, positionInChart, orbitOf, flightPath, missionProgress, flightClock } from "./base-flight-geometry";
import "./base-flight-map.css";
import { formatDuration, getBaseText, type BaseText } from "@/i18n/base";
import {
  BASE_CATS,
  BASE_SIZE,
  DESTINATIONS,
  MODULES,
  SHIPS,
  canMoveTo,
  canPlace,
  footprint,
  getDest,
  getModule,
  getShip,
  isUnlocked,
  missionDurationMs,
  occupancy,
  type BaseCat,
  type BaseState,
  type Bonus,
  type DestDef,
  type ModuleDef,
  type Ship,
} from "@/lib/idle/base";
import { BaseSystemsLab } from "./BaseSystemsLab";
import { lab } from "@/i18n/base-lab";
import { BaseMissionPlan } from "./BaseMissionPlan";
import { EventPill, type EventInfo } from "@/components/idle/EventPill";
import { cellAt, drawBase, moduleIcon, planetImage, shipIcon, CAT_COLORS } from "@/components/idle/base-render";
import { planBaseBerths } from "@/lib/idle/base-berths";
import { prefersReducedMotion } from "@/lib/motion";
import { notifyAccountChanged } from "@/lib/account-events";
import { ChallengePanel } from "@/components/idle/ChallengePanel";
import type { Locale } from "@/i18n/config";
import { EmojiText, Ico } from "./eco-icons";
import { createPlacementVoxels } from "./placement-voxels";

type Stats = {
  energyProduced: number;
  energyUsed: number;
  powerFactor: number;
  housing: number;
  crewNeeded: number;
  crewFactor: number;
  lifeCapacity: number;
  lifeFactor: number;
  efficiency: number;
  creditsPerHour: number;
  sciencePerHour: number;
  slots: number;
  shipyards: number;
  missionBonus: number;
  modules: number;
};

type Payload = {
  state: BaseState;
  revision?: number;
  points: number;
  level: number;
  bonus: Bonus;
  event?: EventInfo;
  now: number;
  stats: Stats;
  idle: number[];
  info?: Record<string, unknown>;
};

function validPayload(value: unknown): value is Payload {
  if (!value || typeof value !== "object") return false;
  const p = value as Partial<Payload>;
  return Number.isFinite(p.now) && (p.revision === undefined || Number.isSafeInteger(p.revision)) &&
    !!p.state && Array.isArray(p.state.items) && Array.isArray(p.state.ships) && Array.isArray(p.state.debriefs) &&
    Array.isArray(p.state.codex) && Array.isArray(p.idle) && !!p.stats && !!p.bonus;
}

type Load = "loading" | "login" | "unavailable" | "ready";
type Tab = "build" | "fleet" | "map" | "codex" | "systems";
// Přesun: from je levý horní roh modulu, který se právě přesouvá.
type Tool = { kind: "none" } | { kind: "module"; id: string } | { kind: "demolish" } | { kind: "move"; from: { x: number; y: number } };

const SYNC_EVERY_MS = 60_000;

// 3D render z public/base (modul, loď); čistě ozdobný, název stojí vždy vedle.
function Art({ src, size }: { src: string; size: number }) {
  // Když obrázek chybí (nová věc bez ilustrace), ukáže se neutrální dlaždice místo rozbité ikony.
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span aria-hidden className="inline-flex shrink-0 items-center justify-center rounded-lg border-2 border-[var(--border-soft)] bg-[var(--surface-muted)] text-[var(--faint)]" style={{ width: size, height: size, fontSize: size * 0.5 }}>
        ◈
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img loading="lazy" decoding="async" src={src} alt="" width={size} height={size} className="shrink-0" style={{ width: size, height: size }} onError={() => setFailed(true)} />;
}

const fmt = (n: number) => Math.round(n).toLocaleString("cs-CZ");
const pct = (n: number) => `${Math.round(n * 100)} %`;

function Meter({ label, value, note, ok }: { label: string; value: number; note: string; ok: boolean }) {
  return (
    <div className="min-w-[8.5rem] flex-1">
      <div className="flex items-baseline justify-between text-xs font-bold">
        <span><EmojiText text={label} /></span>
        <span className="font-semibold text-[var(--muted)]">{note}</span>
      </div>
      <div className="mt-1 h-2.5 overflow-hidden rounded-full border-2 border-[var(--edge)] bg-[var(--surface-muted)]">
        <div className="h-full" style={{ width: `${Math.round(Math.min(1, value) * 100)}%`, background: ok ? "var(--accent-green, #3ddc97)" : "var(--danger)" }} />
      </div>
    </div>
  );
}

function LessonCard({ t, locale, id }: { t: BaseText; locale: Locale; id: string }) {
  const lesson = t.modules[id];
  const def = getModule(id);
  if (!lesson || !def) return null;
  const bits: string[] = [];
  if (def.energy) bits.push(`${def.energy > 0 ? "+" : ""}${def.energy} ⚡`);
  if (def.housing) bits.push(`+${def.housing} 🛏️`);
  if (def.crew) bits.push(`${def.crew} 👩‍🚀`);
  if (def.life) bits.push(`+${def.life} 🫁`);
  if (def.credits) bits.push(`${def.credits} 💰/${t.units.hours}`);
  if (def.science) bits.push(`${def.science} 🔬/${t.units.hours}`);
  if (def.slots) bits.push(`${def.slots} 🚀`);
  return (
    <div className="card p-4 text-sm">
      <p className="flex items-center gap-2 text-base font-extrabold" style={{ fontFamily: "var(--font-heading)" }}>
        <Art src={moduleIcon(id)} size={40} />
        {def.names[locale]}
      </p>
      {bits.length > 0 && <p className="mt-1 text-xs font-semibold text-[var(--muted)]"><EmojiText text={bits.join("  ·  ")} /></p>}
      <p className="mt-3 text-xs font-bold uppercase tracking-wide text-[var(--notice-text)]">{t.build.howTitle}</p>
      <p className="mt-1">{lesson.how}</p>
      <p className="mt-3 text-xs font-bold uppercase tracking-wide text-[var(--notice-text)]">{t.build.factTitle}</p>
      <p className="mt-1 text-[var(--muted)]">{lesson.fact}</p>
    </div>
  );
}

export function BaseGame({ locale }: { locale: Locale }) {
  const t = getBaseText(locale);
  const [load, setLoad] = useState<Load>("loading");
  const [data, setData] = useState<Payload | null>(null);
  const [offset, setOffset] = useState(0);
  const [nowMs, setNowMs] = useState(0);
  const [tab, setTab] = useState<Tab>("build");
  const [tool, setTool] = useState<Tool>({ kind: "none" });
  const [rot, setRot] = useState<0 | 1>(0);
  const [cat, setCat] = useState<BaseCat>("energy");
  const [lessonId, setLessonId] = useState<string>("core");
  const [selected, setSelected] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [destPick, setDestPick] = useState<string>("moon");
  const [shipPick, setShipPick] = useState<Record<string, string>>({});
  const [quiz, setQuiz] = useState<{ correct: boolean; correctIndex: number; dest: string; science: number } | null>(null);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef({ px: 520, dpr: 1 });
  const hoverRef = useRef<{ x: number; y: number } | null>(null);
  const pendingRef = useRef(0);
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const confirmedRevision = useRef<number | undefined>(undefined);
  const readGeneration = useRef(0);
  const refreshAfterWrites = useRef(false);

  const state = data?.state ?? null;
  const occ = useMemo(() => (state ? occupancy(state.items) : new Map<number, number>()), [state]);
  const idleSet = useMemo(() => new Set(data?.idle ?? []), [data]);
  const now = nowMs + offset;
  const berths = useMemo(() => (state ? planBaseBerths(state.items, state.ships, idleSet, now) : []), [state, idleSet, now]);

  const latest = useRef({ state, tool, rot, selected, idleSet, data, berths });
  useEffect(() => {
    latest.current = { state, tool, rot, selected, idleSet, data, berths };
  });

  const apply = useCallback((payload: Payload) => {
    // Pozdě natočené čtení nesmí přepsat už potvrzenou stavbu, let ani odměnu.
    const previous = confirmedRevision.current;
    if (previous !== undefined && (payload.revision === undefined || payload.revision < previous)) return false;
    confirmedRevision.current = payload.revision;
    setData(payload);
    setOffset(payload.now - Date.now());
    setNowMs(Date.now());
    setLoad("ready");
    return true;
  }, []);

  const setLogin = useCallback(() => {
    confirmedRevision.current = undefined;
    setData(null);
    setLoad("login");
  }, []);

  const sync = useCallback(async () => {
    if (pendingRef.current > 0) {
      refreshAfterWrites.current = true;
      return;
    }
    const generation = ++readGeneration.current;
    const stale = () => generation !== readGeneration.current || pendingRef.current > 0;
    try {
      const res = await fetch("/api/stale-hry/zakladna", { cache: "no-store" });
      if (stale()) return;
      if (res.status === 401) {
        setLogin();
        return;
      }
      if (!res.ok) throw new Error("sync");
      const payload = await res.json();
      if (!validPayload(payload)) throw new Error("payload");
      if (!stale()) apply(payload);
    } catch {
      if (!stale()) setLoad((c) => (c === "ready" ? c : "unavailable"));
    }
  }, [apply, setLogin]);

  useEffect(() => {
    const first = window.setTimeout(sync, 0);
    const id = window.setInterval(sync, SYNC_EVERY_MS);
    return () => {
      readGeneration.current++;
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [sync]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const toast = useCallback((text: string) => {
    setMessage(text);
    window.setTimeout(() => setMessage((m) => (m === text ? null : m)), 4000);
  }, []);

  const navigatePlan = useCallback((target: Tab, options: { moduleId?: string; destId?: string }) => {
    setTool({ kind: "none" });
    setSelected(null);
    if (options.moduleId) {
      const module = getModule(options.moduleId);
      if (module) {
        setCat(module.cat);
        setLessonId(module.id);
      }
    }
    if (options.destId) setDestPick(options.destId);
    setTab(target);
    requestAnimationFrame(() => {
      panelRef.current?.focus({ preventScroll: true });
      panelRef.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    });
  }, []);

  const errorText = useCallback((code: string | undefined) => t.errors[(code as keyof typeof t.errors) ?? "unavailable"] ?? t.errors.unavailable, [t]);

  const act = useCallback(
    (body: Record<string, unknown>, after?: (p: Payload) => void) => {
      readGeneration.current++;
      pendingRef.current++;
      queueRef.current = queueRef.current.then(async () => {
        try {
          const res = await fetch("/api/stale-hry/zakladna", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });
          const payload = await res.json().catch(() => null);
          if (res.status === 401) {
            setLogin();
            return;
          }
          if (!res.ok || !validPayload(payload)) {
            toast(errorText(payload?.error));
            if (res.ok || res.status === 409 || res.status >= 500) refreshAfterWrites.current = true;
            return;
          }
          if (!apply(payload)) {
            toast(errorText("conflict"));
            refreshAfterWrites.current = true;
            return;
          }
          if (body.action === "build" || body.action === "buildShip") notifyAccountChanged();
          after?.(payload);
        } catch {
          toast(errorText("unavailable"));
          // Po výpadku není jisté, zda byl zápis potvrzen. Obnovit čtením, nikdy automaticky neopakovat.
          refreshAfterWrites.current = true;
        } finally {
          pendingRef.current--;
          if (pendingRef.current === 0 && refreshAfterWrites.current) {
            refreshAfterWrites.current = false;
            void sync();
          }
        }
      });
    },
    [apply, errorText, setLogin, sync, toast],
  );

  // --- plátno ---

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || load !== "ready" || tab !== "build") return;
    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const px = Math.max(1, Math.min(640, Math.floor(wrap.clientWidth)));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      sizeRef.current = { px, dpr };
      canvas.width = Math.round(px * dpr);
      canvas.height = Math.round(px * dpr);
      canvas.style.width = `${px}px`;
      canvas.style.height = `${px}px`;
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(wrap);
    let raf = 0;
    const placementVoxels = createPlacementVoxels();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    const loop = () => {
      const canvas = canvasRef.current;
      const l = latest.current;
      if (canvas && l.state) {
        const { px, dpr } = sizeRef.current;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          let ghost = null;
          const hover = hoverRef.current;
          const from = l.tool.kind === "move" ? l.tool.from : null;
          const movingIndex = from ? l.state.items.findIndex(([, x, y]) => x === from.x && y === from.y) : -1;
          if (from && movingIndex >= 0 && hover) {
            const def = getModule(l.state.items[movingIndex][0]);
            if (def) {
              const [w, h] = footprint(def, l.rot);
              const gx = Math.max(0, Math.min(BASE_SIZE - w, hover.x - Math.floor(w / 2)));
              const gy = Math.max(0, Math.min(BASE_SIZE - h, hover.y - Math.floor(h / 2)));
              ghost = { id: def.id, x: gx, y: gy, rot: l.rot, valid: canMoveTo(l.state, from, { x: gx, y: gy, rot: l.rot }).ok };
            }
          }
          if (l.tool.kind === "module" && hover && l.data) {
            const def = getModule(l.tool.id);
            if (def) {
              const [w, h] = footprint(def, l.rot);
              const gx = Math.max(0, Math.min(BASE_SIZE - w, hover.x - Math.floor(w / 2)));
              const gy = Math.max(0, Math.min(BASE_SIZE - h, hover.y - Math.floor(h / 2)));
              ghost = { id: def.id, x: gx, y: gy, rot: l.rot, valid: canPlace(l.state, def.id, gx, gy, l.rot, { level: l.data.level, points: l.data.points }).ok };
            }
          }
          const time = (performance.now() - start) / 1000;
          const still = prefersReducedMotion(reducedMotion);
          drawBase(ctx, px, dpr, {
            items: l.state.items,
            idle: l.idleSet,
            ghost,
            hover: l.tool.kind === "module" ? null : hover,
            selected: l.selected,
            hidden: movingIndex >= 0 ? movingIndex : null,
            demolish: l.tool.kind === "demolish",
            berths: l.berths,
            time: still ? 0 : time,
            reducedMotion: still,
            voxelMotion: placementVoxels(l.state.items, time, !still),
          });
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [load, tab]);

  const pointerCell = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return cellAt(rect.width, e.clientX - rect.left, e.clientY - rect.top);
  };

  const onCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    hoverRef.current = pointerCell(e);
  };

  const onCanvasLeave = () => {
    hoverRef.current = null;
  };

  const onCanvasClick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cell = pointerCell(e);
    hoverRef.current = cell;
    if (!cell || !state) return;
    if (tool.kind === "module") {
      const def = getModule(tool.id);
      if (!def) return;
      const [w, h] = footprint(def, rot);
      const x = Math.max(0, Math.min(BASE_SIZE - w, cell.x - Math.floor(w / 2)));
      const y = Math.max(0, Math.min(BASE_SIZE - h, cell.y - Math.floor(h / 2)));
      act({ action: "build", items: [{ id: def.id, x, y, rot }] }, (p) => {
        if (!p.state.codex.includes(def.id)) return;
        setLessonId(def.id);
      });
    } else if (tool.kind === "demolish") {
      act({ action: "demolish", tiles: [cell] });
    } else if (tool.kind === "move") {
      const from = tool.from;
      const entry = state.items.find(([, x, y]) => x === from.x && y === from.y);
      const def = entry ? getModule(entry[0]) : undefined;
      if (!def) return;
      const [w, h] = footprint(def, rot);
      const x = Math.max(0, Math.min(BASE_SIZE - w, cell.x - Math.floor(w / 2)));
      const y = Math.max(0, Math.min(BASE_SIZE - h, cell.y - Math.floor(h / 2)));
      // Po úspěchu se režim přesunu ukončí; při chybě zůstane, ať hráč zkusí jiné místo.
      act({ action: "move", from, to: { x, y, rot } }, () => setTool({ kind: "none" }));
    } else {
      const index = occ.get(cell.y * BASE_SIZE + cell.x);
      setSelected(index ?? null);
      if (index !== undefined) setLessonId(state.items[index][0]);
    }
  };

  const startMove = (index: number) => {
    const entry = state?.items[index];
    if (!entry || entry[0] === "core") return;
    setTool({ kind: "move", from: { x: entry[1], y: entry[2] } });
    setRot(entry[3]);
    setSelected(null);
  };

  // klávesa R otáčí vybraný modul
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
      if (e.target instanceof HTMLElement && (e.target.isContentEditable || e.target.closest("input,textarea,select"))) return;
      const activeTool = latest.current.tool.kind;
      if (e.key.toLowerCase() === "r" && (activeTool === "module" || activeTool === "move")) setRot((r) => (r === 0 ? 1 : 0));
      if (e.key === "Escape" && activeTool !== "none") setTool({ kind: "none" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (load === "loading") return <p className="text-[var(--muted)]">{t.loading}</p>;
  if (load === "login") {
    return (
      <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
        <p className="login-prompt-text">{t.loginPrompt}</p>
        <Link href={`/${locale}/prihlaseni`} className="login-prompt-action">
          {t.login}
        </Link>
      </div>
    );
  }
  if (load === "unavailable" || !data || !state) return <div className="card p-6 text-center text-[var(--muted)]">{t.unavailable}</div>;

  const { stats, bonus } = data;
  const debrief = state.debriefs[0] ?? null;
  const arrived = state.ships.filter((s) => s.mission && s.mission.endsAt <= now).length;
  const docked = state.ships.filter((s) => !s.mission);
  const moduleName = (def: ModuleDef) => def.names[locale];

  const tabBtn = (id: Tab, label: string, badge?: number) => (
    <button
      key={id}
      type="button"
      onClick={() => {
        if (id === "systems") setTool({ kind: "none" });
        setTab(id);
      }}
      aria-pressed={tab === id}
      className={`pill px-4 py-2 text-sm font-bold ${tab === id ? "bg-[var(--brand-fill)] text-white" : "bg-[var(--surface-muted)] text-[var(--muted)] hover:bg-[var(--brand-50)]"}`}
    >
      {label}
      {badge ? <span className="ml-1.5 rounded-full accent-fill px-1.5 text-xs">{badge}</span> : null}
    </button>
  );

  const paletteModules = MODULES.filter((m) => m.cat === cat && m.id !== "core");

  const sendShip = (ship: Ship, destId: string) => act({ action: "launch", ship: ship.id, dest: destId });

  const destChoices = (ship: Ship): DestDef[] => {
    const def = getShip(ship.type)!;
    return DESTINATIONS.filter((d) => d.tier <= def.tier && isUnlocked(state, d));
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-3xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
          {t.title}
        </h1>
        <p className="game-instructions mt-2 max-w-2xl">{t.intro}</p>
      </div>

      {/* zdroje */}
      <div className="card flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-bold">
          <span><Ico e="💰" /> {fmt(state.credits)} <span className="text-xs font-semibold text-[var(--muted)]">{t.stats.credits} (+{fmt(stats.creditsPerHour)} {t.stats.perHour})</span></span>
          <span><Ico e="🔬" /> {fmt(state.science)} <span className="text-xs font-semibold text-[var(--muted)]">{t.stats.science} (+{stats.sciencePerHour.toFixed(1)} {t.stats.perHour})</span></span>
          <span><Ico e="⭐" /> {fmt(data.points)} <span className="text-xs font-semibold text-[var(--muted)]">{t.stats.points}</span></span>
          <span className="text-xs font-semibold text-[var(--muted)]">
            {t.stats.bonuses}: {t.stats.learning} {pct(bonus.learning)} · {t.stats.pet} {pct(bonus.pet)} · {t.stats.city} {pct(bonus.city)}
          </span>
          <EventPill event={data.event} locale={locale} />
        </div>
        <div className="flex flex-wrap gap-4">
          <Meter label={`⚡ ${t.stats.energy}`} value={stats.powerFactor} note={`${stats.energyProduced} / ${stats.energyUsed}`} ok={stats.powerFactor >= 1} />
          <Meter label={`👩‍🚀 ${t.stats.crew}`} value={stats.crewFactor} note={`${stats.housing} / ${stats.crewNeeded}`} ok={stats.crewFactor >= 1} />
          <Meter label={`🫁 ${t.stats.life}`} value={stats.lifeFactor} note={`${stats.lifeCapacity}`} ok={stats.lifeFactor >= 1} />
          <Meter label={t.stats.efficiency} value={stats.efficiency} note={pct(stats.efficiency)} ok={stats.efficiency >= 0.99} />
        </div>
        {stats.powerFactor < 1 && <p className="text-xs font-semibold text-[var(--danger)]">{t.build.lowPower}</p>}
        {stats.crewFactor < 1 && <p className="text-xs font-semibold text-[var(--danger)]">{t.build.lowCrew}</p>}
        {stats.lifeFactor < 1 && <p className="text-xs font-semibold text-[var(--danger)]">{t.build.lowLife}</p>}
      </div>

      <BaseMissionPlan locale={locale} state={state} stats={stats} level={data.level} points={data.points} idle={data.idle} now={now} onNavigate={navigatePlan} />

      <div className="flex flex-wrap gap-2">
        {tabBtn("build", t.tabs.build)}
        {tabBtn("fleet", t.tabs.fleet, arrived)}
        {tabBtn("map", t.tabs.map)}
        {tabBtn("codex", t.tabs.codex)}
        {tabBtn("systems", lab.title[locale])}
      </div>

      {message && (
        <div role="status" className="rounded-xl border-2 border-[var(--edge)] accent-fill px-4 py-2 text-sm font-bold">
          {message}
        </div>
      )}

      <div ref={panelRef} tabIndex={-1} role="region" aria-label={tab === "systems" ? lab.title[locale] : t.tabs[tab]} className="min-w-0">
      {tab === "systems" && (
        <BaseSystemsLab locale={locale} state={state} bonus={bonus} initialId={lessonId} level={data.level} />
      )}
      {tab === "build" && (
        <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
          <div ref={wrapRef} className="flex flex-col items-center gap-3">
            <canvas
              ref={canvasRef}
              onPointerMove={onCanvasMove}
              onPointerLeave={onCanvasLeave}
              onPointerDown={onCanvasClick}
              className="touch-manipulation rounded-2xl border-2 border-[var(--edge)] shadow-[0_4px_0_var(--shadow-ink)]"
              style={{ cursor: tool.kind === "demolish" ? "not-allowed" : tool.kind === "module" ? "copy" : tool.kind === "move" ? "move" : "pointer" }}
              aria-label={t.title}
            />
            <p className="max-w-xl text-center text-xs text-[var(--muted)]">{t.build.hint}</p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5">
              {BASE_CATS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCat(c)}
                  aria-pressed={cat === c}
                  className={`pill px-3 py-1.5 text-xs font-bold ${cat === c ? "text-[#16132b]" : "bg-[var(--surface-muted)] text-[var(--muted)]"}`}
                  style={cat === c ? { background: CAT_COLORS[c] } : undefined}
                >
                  {t.cats[c]}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {paletteModules.map((m) => {
                const locked = m.level > data.level;
                const active = tool.kind === "module" && tool.id === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setTool({ kind: "module", id: m.id });
                      setLessonId(m.id);
                    }}
                    aria-pressed={active}
                    className={`flex flex-col gap-0.5 rounded-xl border-2 border-[var(--edge)] p-2 text-left text-xs shadow-[0_3px_0_var(--shadow-ink)] ${active ? "accent-fill" : "bg-[var(--surface)] hover:bg-[var(--surface-muted)]"} ${locked ? "opacity-55" : ""}`}
                  >
                    <Art src={moduleIcon(m.id)} size={40} />
                    <span className="font-bold">{moduleName(m)}</span>
                    <span className="text-xs opacity-80">
                      {locked ? `${t.build.needLevel} ${m.level}` : `💰 ${fmt(m.cost)}${m.pointsCost ? ` · <Ico e="⭐" /> ${m.pointsCost}` : ""}`}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setTool({ kind: "demolish" })} aria-pressed={tool.kind === "demolish"} className={`btn-bouncy px-3 py-1.5 text-xs font-bold ${tool.kind === "demolish" ? "bg-[var(--danger-fill)] text-white" : "bg-[var(--surface)]"}`}>
                <Ico e="🗑" /> {t.build.demolish}
              </button>
              <button type="button" onClick={() => setRot((r) => (r === 0 ? 1 : 0))} className="btn-bouncy bg-[var(--surface)] px-3 py-1.5 text-xs font-bold">
                ⟳ {t.build.rotate} (R)
              </button>
              <button
                type="button"
                onClick={() => selected !== null && startMove(selected)}
                disabled={selected === null || state.items[selected]?.[0] === "core"}
                aria-pressed={tool.kind === "move"}
                className={`btn-bouncy px-3 py-1.5 text-xs font-bold disabled:opacity-50 ${tool.kind === "move" ? "accent-fill" : "bg-[var(--surface)]"}`}
              >
                <Ico e="🚚" /> {t.build.move}
              </button>
              {tool.kind !== "none" && (
                <button type="button" onClick={() => setTool({ kind: "none" })} className="btn-bouncy bg-[var(--surface)] px-3 py-1.5 text-xs font-bold">
                  <Ico e="✕" /> {t.build.cancel}
                </button>
              )}
            </div>

            {tool.kind === "move" && <p className="text-xs font-semibold text-[var(--muted)]">{t.build.moveHint}</p>}
            <LessonCard t={t} locale={locale} id={lessonId} />
            {selected !== null && idleSet.has(selected) && <p className="text-xs font-semibold text-[var(--danger)]">{t.build.disconnected}</p>}
          </div>
        </div>
      )}

      {tab === "fleet" && (
        <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
          <div className="flex flex-col gap-3">
            <h2 className="text-lg font-bold">
              {t.fleet.title} <span className="text-sm font-semibold text-[var(--muted)]">· {t.fleet.slots}: {state.ships.length}/{stats.slots}</span>
            </h2>
            {state.ships.length === 0 && <div className="card p-5 text-sm text-[var(--muted)]">{t.fleet.empty}</div>}
            {state.ships.map((ship) => {
              const def = getShip(ship.type)!;
              const building = ship.readyAt > now;
              const mission = ship.mission;
              const done = mission && mission.endsAt <= now;
              const dest = mission ? getDest(mission.dest) : null;
              const total = mission ? mission.endsAt - mission.startedAt : 0;
              const progress = mission ? Math.min(1, Math.max(0, (now - mission.startedAt) / Math.max(1, total))) : 0;
              const choices = destChoices(ship);
              const picked = shipPick[ship.id] && choices.some((c) => c.id === shipPick[ship.id]) ? shipPick[ship.id] : choices[choices.length - 1]?.id;
              return (
                <div key={ship.id} className="card flex flex-col gap-2 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex items-center gap-2 font-bold">
                      <Art src={shipIcon(ship.type)} size={44} />
                      {def.names[locale]}
                    </p>
                    <span className="pill bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-bold">
                      {building ? `${t.fleet.building} · ${formatDuration(ship.readyAt - now, t.units)}` : done ? t.fleet.arrived : mission ? t.fleet.onMission : t.fleet.docked}
                    </span>
                  </div>
                  {mission && dest && (
                    <>
                      <p className="text-sm text-[var(--muted)]">→ {dest.names[locale]}{!done && ` · ${t.fleet.returnsIn} ${formatDuration(mission.endsAt - now, t.units)}`}</p>
                      <div className="h-2.5 overflow-hidden rounded-full border-2 border-[var(--edge)] bg-[var(--surface-muted)]">
                        <div className="h-full bg-[var(--accent-500)]" style={{ width: `${Math.round(progress * 100)}%` }} />
                      </div>
                    </>
                  )}
                  {!building && !mission && choices.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={t.fleet.chooseDest}
                        value={picked}
                        onChange={(e) => setShipPick((p) => ({ ...p, [ship.id]: e.target.value }))}
                        className="rounded-xl border-2 border-[var(--edge)] bg-[var(--surface)] px-3 py-1.5 text-sm font-semibold"
                      >
                        {choices.map((d) => (
                          <option key={d.id} value={d.id}>{d.names[locale]} · {formatDuration(missionDurationMs(d, def), t.units)}</option>
                        ))}
                      </select>
                      <button type="button" onClick={() => picked && sendShip(ship, picked)} className="btn-bouncy bg-[var(--brand-fill)] px-4 py-1.5 text-sm font-bold text-white">
                        {t.fleet.send}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            {arrived > 0 && (
              <button type="button" onClick={() => act({ action: "collect" })} className="btn-bouncy self-start accent-fill px-5 py-2 font-bold">
                <Ico e="🎁" /> {t.fleet.collect} ({arrived})
              </button>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="text-lg font-bold">{t.fleet.buildShip}</h2>
            {stats.shipyards < 1 && <p className="text-xs font-semibold text-[var(--danger)]">{t.fleet.needShipyard}</p>}
            {SHIPS.map((s) => {
              const locked = s.level > data.level;
              return (
                <div key={s.id} className={`card flex flex-col gap-1 p-3 text-sm ${locked ? "opacity-55" : ""}`}>
                  <p className="flex items-center gap-2 font-bold">
                    <Art src={shipIcon(s.id)} size={36} />
                    {s.names[locale]}
                    <span className="text-xs font-semibold text-[var(--muted)]">{t.fleet.tier} {s.tier} · {t.fleet.speed} ×{s.speed}</span>
                  </p>
                  <p className="text-xs text-[var(--muted)]">{t.ships[s.id].desc}</p>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">
                      <Ico e="💰" /> {fmt(s.cost)}{s.pointsCost ? ` · ⭐ ${s.pointsCost}` : ""} · {t.fleet.buildTime} {s.buildMinutes} {t.units.minutes}
                    </span>
                    <button
                      type="button"
                      disabled={locked || stats.shipyards < 1}
                      onClick={() => act({ action: "buildShip", type: s.id })}
                      className="btn-bouncy bg-[var(--brand-fill)] px-3 py-1 text-xs font-bold text-white disabled:opacity-50"
                    >
                      {locked ? `${t.build.needLevel} ${s.level}` : t.fleet.buildShip}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "map" && (
        <SpaceMap
          t={t}
          locale={locale}
          state={state}
          now={now}
          destPick={destPick}
          onPick={setDestPick}
          docked={docked}
          onResearch={(id) => act({ action: "research", dest: id })}
          onSend={(shipId, destId) => act({ action: "launch", ship: shipId, dest: destId })}
        />
      )}

      {tab === "codex" && (
        <div className="flex flex-col gap-4">
          <p className="max-w-2xl text-sm text-[var(--muted)]">{t.codex.intro}</p>
          <h2 className="text-lg font-bold">{t.codex.modules}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((m) => {
              const known = state.codex.includes(m.id);
              return (
                <div key={m.id} className={`card p-3 text-sm ${known ? "" : "opacity-50"}`}>
                  <p className="flex items-center gap-2 font-bold">{known ? <><Art src={moduleIcon(m.id)} size={32} /> {moduleName(m)}</> : `? ${t.codex.unknown}`}</p>
                  {known && (
                    <>
                      <p className="mt-1">{t.modules[m.id].how}</p>
                      <p className="mt-2 text-xs text-[var(--muted)]"><Ico e="💡" /> {t.modules[m.id].fact}</p>
                    </>
                  )}
                </div>
              );
            })}
          </div>
          <h2 className="text-lg font-bold">{t.codex.worlds}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DESTINATIONS.map((d) => {
              const known = state.codex.includes(d.id);
              return (
                <div key={d.id} className={`card p-3 text-sm ${known ? "" : "opacity-50"}`}>
                  <p className="flex items-center gap-2 font-bold">
                    <span className="inline-block h-4 w-4 rounded-full" style={{ background: known ? d.color : "#555" }} aria-hidden />
                    {known ? d.names[locale] : `? ${t.codex.unknown}`}
                  </p>
                  {known && (
                    <>
                      <p className="mt-1">{t.dests[d.id].blurb}</p>
                      <p className="mt-2 text-xs text-[var(--muted)]"><Ico e="💡" /> {t.dests[d.id].fact}</p>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      </div>

      <ChallengePanel game="base" locale={locale} onChange={() => void sync()} />

      {debrief && (
        <DebriefModal
          t={t}
          destId={debrief.dest}
          result={quiz && quiz.dest === debrief.dest ? quiz : null}
          bonus={debrief.science}
          onAnswer={(i) => act({ action: "answer", choice: i }, (p) => setQuiz({ dest: String(p.info?.dest), correct: !!p.info?.correct, correctIndex: Number(p.info?.correctIndex ?? 0), science: Number(p.info?.science ?? 0) }))}
          onClose={() => setQuiz(null)}
        />
      )}
      {!debrief && quiz && (
        <DebriefModal t={t} destId={quiz.dest} result={quiz} bonus={quiz.science} onAnswer={() => {}} onClose={() => setQuiz(null)} />
      )}
    </div>
  );
}

function DebriefModal({
  t,
  destId,
  result,
  bonus,
  onAnswer,
  onClose,
}: {
  t: BaseText;
  destId: string;
  result: { correct: boolean; correctIndex: number; science: number } | null;
  bonus: number;
  onAnswer: (index: number) => void;
  onClose: () => void;
}) {
  const text = t.dests[destId];
  if (!text) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label={t.debrief.title} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="card max-h-[90vh] w-full max-w-lg overflow-y-auto p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-[var(--notice-text)]">{t.debrief.title}</p>
        <p className="mt-1 text-lg font-extrabold" style={{ fontFamily: "var(--font-heading)" }}>{text.question}</p>
        <div className="mt-4 flex flex-col gap-2">
          {text.options.map((option, i) => {
            const isCorrect = result ? i === result.correctIndex : false;
            return (
              <button
                key={option}
                type="button"
                disabled={!!result}
                onClick={() => onAnswer(i)}
                className={`rounded-xl border-2 border-[var(--edge)] px-3 py-2 text-left text-sm font-semibold ${result ? (isCorrect ? "bg-[#3ddc97] text-[#16132b]" : "bg-[var(--surface-muted)] opacity-70") : "bg-[var(--surface)] hover:bg-[var(--surface-muted)]"}`}
              >
                {option}
              </button>
            );
          })}
        </div>
        {result ? (
          <div className="mt-4 text-sm">
            <p className="font-bold">
              {result.correct ? `${t.debrief.correct} +${result.science} ${t.debrief.science}` : t.debrief.wrong}
            </p>
            <p className="mt-1 text-[var(--muted)]">{text.explanation}</p>
            <button type="button" onClick={onClose} className="btn-bouncy mt-4 bg-[var(--brand-fill)] px-4 py-2 font-bold text-white">
              {t.debrief.next}
            </button>
          </div>
        ) : (
          <p className="mt-3 text-xs text-[var(--muted)]">{t.debrief.bonus}: +{bonus} {t.debrief.science}</p>
        )}
      </div>
    </div>
  );
}

function SpaceMap({
  t,
  locale,
  state,
  now,
  destPick,
  onPick,
  docked,
  onResearch,
  onSend,
}: {
  t: BaseText;
  locale: Locale;
  state: BaseState;
  now: number;
  destPick: string;
  onPick: (id: string) => void;
  docked: Ship[];
  onResearch: (id: string) => void;
  onSend: (shipId: string, destId: string) => void;
}) {
  const [shipId, setShipId] = useState<string>("");
  const dest = getDest(destPick) ?? DESTINATIONS[0];
  const text = t.dests[dest.id];
  const unlocked = isUnlocked(state, dest);
  const compatible = (s: Ship) => getShip(s.type)!.tier >= dest.tier;
  const ready = docked.filter((s) => compatible(s) && s.readyAt <= now);
  const chosen = ready.find((s) => s.id === shipId) ?? ready[0];
  const building = docked.filter(compatible).reduce((time, s) => Math.min(time, s.readyAt), Infinity);
  const ships = state.ships.filter((s) => s.mission && getDest(s.mission.dest));
  const traffic = new Map<string, number>();
  const flights = ships.map((ship) => {
    const mission = ship.mission!;
    const target = getDest(mission.dest)!;
    const count = traffic.get(target.id) ?? 0;
    traffic.set(target.id, count + 1);
    const lane = [0, 20, -20, 36, -36][count % 5];
    return { ship, mission, target, progress: missionProgress(now, mission), path: flightPath(target.id, lane) };
  });
  const craft = unlocked && chosen && getShip(chosen.type);
  const baseReward = tr8("Základní odměna", "Base reward", "Grundbelohnung", "Базовая награда", "Базова нагорода", "基本報酬", "Recompensa base", "Récompense de base")[locale];
  const scaleNote = tr8("Schéma není v měřítku", "Not to scale", "Nicht maßstabsgetreu", "Не в масштабе", "Не в масштабі", "縮尺は模式的です", "No está a escala", "Schéma non à l’échelle")[locale];

  return (
    <div className="flight-deck">
      <section className="flight-atlas card" aria-label={t.map.title}>
        <div className="flight-chart" role="group" aria-label={t.fleet.chooseDest}>
          <svg className="flight-layer" viewBox={`0 0 ${CHART.width} ${CHART.height}`} aria-hidden="true">
            {Array.from({ length: 136 }, (_, i) => (
              <circle key={i} cx={(i * 197 + i * i) % CHART.width} cy={(i * 97 + i * i * 7) % CHART.height}
                r={0.55 + (i % 5) * 0.3} fill={i % 4 ? "#dcecff" : "#ffd794"} opacity={0.17 + (i % 6) / 10} />
            ))}
            {["earth", ...DESTINATIONS.map((d) => d.id)].map((id) => (
              <ellipse key={id} {...orbitOf(id)} fill="none" stroke={id === dest.id ? "#95f4ff" : "#a6caef"}
                strokeOpacity={id === dest.id ? 0.53 : 0.19} strokeWidth={id === dest.id ? 1.8 : 1}
                strokeDasharray={["moon", "europa", "titan"].includes(id) ? "4 5" : "none"} />
            ))}
            {!traffic.has(dest.id) && (
              <path d={flightPath(dest.id)} fill="none" stroke="#ffdf94" strokeWidth="2.5" strokeDasharray="3 7" strokeLinecap="round" />
            )}
          </svg>

          {(["sun", "earth"] as const).map((id) => (
            <div key={id} className={`flight-world flight-${id}`} style={positionInChart(id === "sun" ? SUN : EARTH)}>
              <span className="flight-body"><Art src={planetImage(id)} size={id === "sun" ? 96 : 56} /></span>
              <span className="flight-caption">{t.map[id]}</span>
            </div>
          ))}
          {DESTINATIONS.map((d) => {
            const open = isUnlocked(state, d);
            return (
              <button key={d.id} type="button" className="flight-world" data-upper={WORLDS[d.id].y < EARTH.y} style={positionInChart(WORLDS[d.id])}
                aria-label={d.names[locale]} aria-pressed={d.id === dest.id}
                title={`${d.names[locale]} · ${open ? t.map.researched : t.map.locked}`}
                onClick={() => onPick(d.id)}>
                <span className="flight-body" style={{ color: d.color }}>
                  <Art src={planetImage(d.id)} size={50} />
                  {!open && <span className="flight-lock"><Ico e="🔒" size={16} /></span>}
                </span>
                <span className="flight-caption">{d.names[locale]}</span>
              </button>
            );
          })}
          <svg className="flight-layer" viewBox={`0 0 ${CHART.width} ${CHART.height}`} aria-hidden="true">
            {flights.map(({ ship, mission, progress, path }) => (
              <FlightTrace key={ship.id} type={ship.type} path={path} progress={progress}
                duration={mission.endsAt - mission.startedAt} />
            ))}
          </svg>
        </div>
        <div className="flight-footer">
          <select className="flight-picker" aria-label={t.fleet.chooseDest} value={dest.id} onChange={(e) => onPick(e.target.value)}>
            {DESTINATIONS.map((d) => <option key={d.id} value={d.id}>{d.names[locale]}</option>)}
          </select>
          <p>{t.map.hint} <span>({scaleNote})</span></p>
        </div>
      </section>

      <section className="flight-detail card" aria-label={dest.names[locale]}>
        <h3 aria-live="polite" aria-atomic="true">
          <Art key={dest.id} src={planetImage(dest.id)} size={44} />
          {dest.names[locale]}
        </h3>
        <p>{text.blurb}</p>
        <p className="flight-fact"><Ico e="💡" /> {text.fact}</p>
        <dl>
          <div><dt>{baseReward}</dt><dd><Ico e="💰" /> {fmt(dest.credits)} · <Ico e="🔬" /> {dest.science}</dd></div>
          <div><dt>{t.fleet.tier}</dt><dd>{dest.tier}+</dd></div>
          <div><dt>{t.map.travel}{!craft && " · 1×"}</dt>
            <dd>{flightClock(craft ? missionDurationMs(dest, craft) : dest.baseMinutes * 60_000)}</dd></div>
        </dl>
        {!unlocked ? (
          <button type="button" className="flight-action" disabled={state.science < dest.researchCost} onClick={() => onResearch(dest.id)}>
            <Ico e="🔬" /> {t.map.research} ({dest.researchCost})
            {state.science < dest.researchCost ? ` · ${t.map.needScience}` : ""}
          </button>
        ) : (
          <>
            <strong className="flight-open">✓ {t.map.researched}</strong>
            {chosen ? (
              <>
                <select aria-label={t.map.chooseShip} value={chosen.id} onChange={(e) => setShipId(e.target.value)}>
                  {ready.map((s, i) => {
                    const def = getShip(s.type)!;
                    return <option key={s.id} value={s.id}>{i + 1}. {def.names[locale]} · {def.speed}×</option>;
                  })}
                </select>
                <button type="button" className="flight-action" onClick={() => onSend(chosen.id, dest.id)}>
                  {t.fleet.send}
                </button>
              </>
            ) : (
              <p>{Number.isFinite(building) ? `${t.fleet.building} · ${flightClock(building - now)}`
                : state.ships.length && !state.ships.some(compatible) ? t.map.tooWeak : t.map.noShip}</p>
            )}
          </>
        )}
      </section>

      {flights.length > 0 && (
        <ul className="flight-log" aria-label={t.fleet.title}>
          {flights.map(({ ship, mission, target, progress }) => (
            <li key={ship.id}>
              <button type="button" aria-pressed={target.id === dest.id} onClick={() => onPick(target.id)}>
                <Art src={shipIcon(ship.type)} size={36} />
                <span>{getShip(ship.type)!.names[locale]} → {target.names[locale]}</span>
                <strong>{progress === 1 ? t.fleet.arrived : `${t.fleet.returnsIn} ${flightClock(mission.endsAt - now)} · ${Math.floor(progress * 100)}%`}</strong>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// CSS drives the ship and trail along the same curve without re-rendering
// React every frame. Re-seek from the server timestamps at mount, after tab
// suspension or a motion preference change, and on authoritative corrections.
function FlightTrace({ type, path, progress, duration }: { type: Ship["type"]; path: string; progress: number; duration: number }) {
  const ref = useRef<SVGGElement>(null);
  const seek = useCallback(() => {
    const elapsed = progress * duration;
    for (const animation of ref.current?.getAnimations?.({ subtree: true }) ?? []) {
      if (Math.abs(Number(animation.currentTime) - elapsed) > 120) animation.currentTime = elapsed;
    }
  }, [progress, duration]);
  useEffect(seek, [seek]);
  const timing = { animationDuration: `${duration}ms` };
  return (
    <g ref={ref} onAnimationStart={seek} fill="none" strokeLinecap="round">
      <path d={path} stroke="#83d8ff" strokeOpacity="0.74" strokeWidth="2" strokeDasharray="3 7" />
      {progress === 1 ? (
        <path d={path} stroke="#64e6bb" strokeWidth="3" />
      ) : (
        <>
          <path d={path} pathLength={1} className="flight-trail" stroke="#70eeff" strokeWidth="3" strokeDasharray="1" style={timing} />
          <g className="flight-craft" style={{ ...timing, offsetPath: `path("${path}")` }}>
            <path d="M-5 -3 L-27 0 L-5 3" fill="#6fefff" />
            <circle r="5" fill="#fffce1" />
            <image href={shipIcon(type)} x={-18} y={-18} width={36} height={36} transform="rotate(32)" />
          </g>
        </>
      )}
    </g>
  );
}
