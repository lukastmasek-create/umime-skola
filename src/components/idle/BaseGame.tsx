"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CHART, SUN, EARTH, WORLDS, positionInChart, orbitOf, flightPath, missionProgress, flightClock } from "./base-flight-geometry";
import "./base-flight-map.css";
import { BaseSystemsLab } from "./BaseSystemsLab";
import { missionText } from "@/i18n/base-milestones";
import { lab } from "@/i18n/base-lab";
import { BaseMissionPlan } from "./BaseMissionPlan";
import { planBaseBerths } from "@/lib/idle/base-berths";
import { prefersReducedMotion } from "@/lib/motion";
import { useExitPresence } from "@/lib/use-exit-presence";
import { Ico } from "./eco-icons";
import { getChallengeText } from "@/i18n/challenge";
import { IdleGate, useIdleDeck } from "./IdleDeck";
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
import { EventPill, type EventInfo } from "@/components/idle/EventPill";
import { cellAt, drawBase, moduleIcon, planetImage, shipIcon } from "@/components/idle/base-render";
import { notifyAccountChanged } from "@/lib/account-events";
import { ChallengePanel } from "@/components/idle/ChallengePanel";
import { tr8, type Locale } from "@/i18n/config";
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
type Tab = "build" | "fleet" | "map" | "codex" | "systems" | "challenges";

const GRID_KEYS = tr8("Šipky: pohyb · Enter: výběr", "Arrows: move · Enter: select", "Pfeile: bewegen · Enter: wählen", "Стрелки: движение · Enter: выбор", "Стрілки: рух · Enter: вибір", "矢印キー：移動 · Enter：選択", "Flechas: mover · Enter: elegir", "Flèches : se déplacer · Entrée : choisir");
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

const pct = (n: number) => `${Math.round(n * 100)} %`;

function Meter({ label, value, note, ok }: { label: string; value: number; note: string; ok: boolean }) {
  return (
    <div>
      <div className="oc-row">
        <span>{label}</span>
        <strong className={ok ? "oc-good" : "oc-warn"}>{note}</strong>
      </div>
      <div className="oc-meter">
        <div className="idle-game-meter" style={{ width: `${Math.round(value * 100)}%`, background: ok ? "var(--game-mint)" : "var(--game-coral)" }} />
      </div>
    </div>
  );
}

function LessonCard({ t, locale, id }: { t: BaseText; locale: Locale; id: string }) {
  const lesson = t.modules[id];
  const def = getModule(id);
  if (!lesson || !def) return null;
  const bits: string[] = [];
  if (def.energy) bits.push(`${t.stats.energy} ${def.energy > 0 ? "+" : ""}${def.energy}`);
  if (def.housing) bits.push(`${t.stats.crew} +${def.housing}`);
  if (def.crew) bits.push(`${t.stats.crew} −${def.crew}`);
  if (def.life) bits.push(`${t.stats.life} +${def.life}`);
  if (def.credits) bits.push(`${t.stats.credits} +${def.credits}/${t.units.hours}`);
  if (def.science) bits.push(`${t.stats.science} +${def.science}/${t.units.hours}`);
  if (def.slots) bits.push(`${t.fleet.slots} +${def.slots}`);
  return (
    <aside className="oc-card oc-stack">
      <h3 className="oc-art-title">
        <Art src={moduleIcon(id)} size={40} />
        {def.names[locale]}
      </h3>
      {bits.length > 0 && <p className="oc-price">{bits.join(" · ")}</p>}
      <p><strong className="oc-good">{t.build.howTitle}</strong><br />{lesson.how}</p>
      <p className="oc-muted"><strong>{t.build.factTitle}</strong><br />{lesson.fact}</p>
    </aside>
  );
}

export function BaseGame({ locale }: { locale: Locale }) {
  const t = getBaseText(locale);
  const [load, setLoad] = useState<Load>("loading");
  const [data, setData] = useState<Payload | null>(null);
  const [offset, setOffset] = useState(0);
  const [nowMs, setNowMs] = useState(0);
  const [tool, setTool] = useState<Tool>({ kind: "none" });
  const deck = useIdleDeck<Tab>("build", (next) => {
    if (next === "systems") setTool({ kind: "none" });
  });
  const tab = deck.active;
  const panelRef = useRef<HTMLDivElement>(null);
  const [answering, setAnswering] = useState(false);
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
  const paletteRef = useRef<HTMLSelectElement>(null);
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

  function navigatePlan(target: Tab, options: { moduleId?: string; destId?: string }) {
    setTool({ kind: "none" });
    setSelected(null);
    if (options.moduleId) {
      const selectedModule = getModule(options.moduleId);
      if (selectedModule) {
        setCat(selectedModule.cat);
        setLessonId(selectedModule.id);
      }
    }
    if (options.destId) setDestPick(options.destId);
    deck.jump(target);
    requestAnimationFrame(() => {
      const panel = panelRef.current?.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])');
      const control = options.moduleId ? paletteRef.current : panel;
      control?.focus({ preventScroll: true });
      control?.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }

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
          if (body.action === "answer") setAnswering(false);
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

  const pointerCell = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return cellAt(rect.width, e.clientX - rect.left, e.clientY - rect.top);
  };

  const onCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    hoverRef.current = pointerCell(e);
  };

  const onCanvasLeave = () => {
    hoverRef.current = null;
  };

  const activateCell = (cell: { x: number; y: number } | null) => {
    hoverRef.current = cell;
    if (!cell || !state) return;
    if (tool.kind === "module") {
      const def = getModule(tool.id);
      if (!def) return;
      const [w, h] = footprint(def, rot);
      const x = Math.max(0, Math.min(BASE_SIZE - w, cell.x - Math.floor(w / 2)));
      const y = Math.max(0, Math.min(BASE_SIZE - h, cell.y - Math.floor(h / 2)));
      act({ action: "build", items: [{ id: def.id, x, y, rot }] }, (p) => {
        if (p.idle.includes(p.state.items.length - 1)) toast(t.build.disconnected);
      });
    } else if (tool.kind === "demolish") {
      act({ action: "demolish", tiles: [cell] }, () => setSelected(null));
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

  // A click is committed only at release. Scrolling over the board must never
  // buy (or remove) a module. Keyboard and pointer use the same cell math.
  const onGridKey = (event: React.KeyboardEvent<HTMLCanvasElement>) => {
    const cell = hoverRef.current ?? { x: 8, y: 6 };
    const clampCell = (n: number) => Math.min(BASE_SIZE - 1, Math.max(0, n));
    switch (event.key) {
      case "ArrowLeft": hoverRef.current = { ...cell, x: clampCell(cell.x - 1) }; break;
      case "ArrowRight": hoverRef.current = { ...cell, x: clampCell(cell.x + 1) }; break;
      case "ArrowUp": hoverRef.current = { ...cell, y: clampCell(cell.y - 1) }; break;
      case "ArrowDown": hoverRef.current = { ...cell, y: clampCell(cell.y + 1) }; break;
      case "Enter":
      case " ":
        if (!event.repeat) activateCell(cell);
        break;
      default: return;
    }
    event.preventDefault();
  };

  useEffect(() => {
    if (tab !== "build" || tool.kind === "none") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing) return;
      if (e.target instanceof Element && e.target.closest("dialog, input, select, textarea, [contenteditable]")) return;
      if (e.key === "Escape") {
        e.preventDefault();
        setTool({ kind: "none" });
      }
      if (e.key.toLowerCase() === "r" && tool.kind !== "demolish") setRot((r) => (r === 0 ? 1 : 0));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [tab, tool.kind]);

  const pendingDebrief = state?.debriefs[0] ?? null;
  const debrief = useMemo(() => {
    if (quiz) return { ...quiz, kind: "result" as const };
    if (pendingDebrief) return { ...pendingDebrief, kind: "question" as const };
    return null;
  }, [quiz, pendingDebrief]);
  const debriefPresence = useExitPresence(debrief);
  const visibleDebrief = debriefPresence.value;
  const visibleResult = visibleDebrief?.kind === "result" ? visibleDebrief : null;

  if (load !== "ready" || !data || !state) {
    return <IdleGate locale={locale} slug="zakladna" text={t} intro={t.intro} prompt={t.loginPrompt} load={load}
      retry={() => { setLoad("loading"); void sync(); }} />;
  }

  const { stats, bonus } = data;
  const knownModules = MODULES.filter((m) => state.codex.includes(m.id));
  const knownWorlds = DESTINATIONS.filter((d) => state.codex.includes(d.id));
  const arrived = state.ships.filter((s) => s.mission && s.mission.endsAt <= now).length;
  const docked = state.ships.filter((s) => !s.mission);
  const moduleName = (def: ModuleDef) => def.names[locale];

  const challenge = getChallengeText(locale);
  const fmt = (n: number) => Math.round(n).toLocaleString(locale);
  const cost = (credits: number, points?: number) =>
    `${fmt(credits)} ${challenge.currency.base}${points ? ` · ${t.stats.points}: ${fmt(points)}` : ""}`;
  const selectedModule = selected !== null && state.items[selected] ? getModule(state.items[selected][0]) : null;
  const moving = tool.kind === "move" ? state.items.find(([, x, y]) => x === tool.from.x && y === tool.from.y) : null;
  const placing = tool.kind === "module" ? getModule(tool.id) : moving ? getModule(moving[0]) : null;
  const category = (next: BaseCat) => {
    setCat(next);
    setTool({ kind: "none" });
    setSelected(null);
  };
  const needShips = stats.shipyards < 1 || state.ships.length >= stats.slots;
  const paletteModules = MODULES.filter((m) => m.cat === cat && m.id !== "core");

  const sendShip = (ship: Ship, destId: string) => act({ action: "launch", ship: ship.id, dest: destId });

  const destChoices = (ship: Ship): DestDef[] => {
    const def = getShip(ship.type)!;
    return DESTINATIONS.filter((d) => d.tier <= def.tier && isUnlocked(state, d));
  };

  return (
    <div ref={panelRef} className="oc-game oc-base">
      <header className="oc-card oc-head">
        <h1>{t.title}</h1>
        <dl className="oc-balances">
          <div><dt>{t.stats.credits}</dt><dd>{fmt(state.credits)}</dd></div>
          <div><dt>{t.stats.science}</dt><dd>{fmt(state.science)}</dd></div>
          <div><dt>{t.stats.points}</dt><dd>{fmt(data.points)}</dd></div>
        </dl>
      </header>

      {deck.navigation(t.title, [
        { key: "build", label: t.tabs.build },
        { key: "fleet", label: t.tabs.fleet, ready: arrived },
        { key: "map", label: t.tabs.map },
        { key: "codex", label: t.tabs.codex },
        { key: "systems", label: lab.title[locale] },
        { key: "challenges", label: challenge.title },
      ])}

      <details className="oc-details oc-telemetry">
        <summary>{missionText.plan[locale]}</summary>
        <BaseMissionPlan locale={locale} state={state} stats={stats} level={data.level} points={data.points} idle={data.idle} now={now} onNavigate={navigatePlan} />
      </details>

      {message && !debrief && <div role="status" className="oc-toast">{message}</div>}

      <div {...deck.panel("systems")}>
        {tab === "systems" && <BaseSystemsLab locale={locale} state={state} bonus={bonus} initialId={lessonId} level={data.level} />}
      </div>

      <div {...deck.panel("build")}>
        {tab === "build" && (
          <div className="oc-stack">
            <details className="oc-details oc-telemetry">
              <summary>{t.stats.efficiency}: {pct(stats.efficiency)} · {t.stats.bonuses}</summary>
              <div className="oc-instruments">
                <Meter label={t.stats.energy} value={stats.powerFactor} note={`${stats.energyProduced} / ${stats.energyUsed}`} ok={stats.powerFactor >= 1} />
                <Meter label={t.stats.crew} value={stats.crewFactor} note={`${stats.housing} / ${stats.crewNeeded}`} ok={stats.crewFactor >= 1} />
                <Meter label={t.stats.life} value={stats.lifeFactor} note={`${stats.lifeCapacity} / ${Math.min(stats.housing, stats.crewNeeded)}`} ok={stats.lifeFactor >= 1} />
                <Meter label={t.stats.efficiency} value={stats.efficiency} note={pct(stats.efficiency)} ok={stats.efficiency >= 0.99} />
              </div>
              <p>{t.stats.credits}: +{fmt(stats.creditsPerHour)} {t.stats.perHour} · {t.stats.science}: +{stats.sciencePerHour.toLocaleString(locale, { maximumFractionDigits: 1 })} {t.stats.perHour}</p>
              <p>{t.stats.learning} {pct(bonus.learning)} · {t.stats.pet} {pct(bonus.pet)} · {t.stats.city} {pct(bonus.city)}</p>
              <EventPill event={data.event} locale={locale} />
              <p>{t.intro}</p>
            </details>
            {stats.powerFactor < 1 && <p className="oc-warn">{t.build.lowPower}</p>}
            {stats.crewFactor < 1 && <p className="oc-warn">{t.build.lowCrew}</p>}
            {stats.lifeFactor < 1 && <p className="oc-warn">{t.build.lowLife}</p>}
            <div className="oc-split">
              <section className="oc-card oc-stack">
                {tool.kind === "none" && (
                  <button className="oc-btn oc-main oc-show-modules" type="button" onClick={() => {
                    paletteRef.current?.focus({ preventScroll: true });
                    paletteRef.current?.scrollIntoView({ block: "start" });
                  }}>
                    {t.build.palette}
                  </button>
                )}
                <p className="oc-muted">{tool.kind === "move" ? t.build.moveHint : t.build.hint}</p>
                <div ref={wrapRef} className="oc-board">
                  <canvas
                    ref={canvasRef}
                    onPointerMove={onCanvasMove}
                    onPointerLeave={onCanvasLeave}
                    onClick={(event) => activateCell(pointerCell(event))}
                    onKeyDown={onGridKey}
                    onFocus={() => { hoverRef.current ??= { x: 8, y: 6 }; }}
                    onBlur={onCanvasLeave}
                    tabIndex={0}
                    className="touch-manipulation"
                    style={{ cursor: tool.kind === "demolish" ? "not-allowed" : tool.kind === "module" ? "copy" : tool.kind === "move" ? "move" : "pointer" }}
                    aria-label={`${t.title}. ${GRID_KEYS[locale]}`}
                  />
                  <p>{GRID_KEYS[locale]}</p>
                </div>
                {placing && <strong className="oc-price">{moduleName(placing)} · {footprint(placing, rot).join(" × ")}</strong>}
                {selected !== null && idleSet.has(selected) && <p className="oc-warn">{t.build.disconnected}</p>}
                <div className="oc-options">
                  {placing && <button type="button" onClick={() => setRot((r) => (r === 0 ? 1 : 0))} className="oc-btn">{t.build.rotate} (R)</button>}
                  {tool.kind === "none" && selected !== null && selectedModule && selectedModule.id !== "core" && (
                    <button type="button" onClick={() => startMove(selected)} className="oc-btn oc-main">{t.build.move} · {moduleName(selectedModule)}</button>
                  )}
                  {tool.kind === "none" || tool.kind === "demolish" ? (
                    <button type="button" onClick={() => {
                      setTool({ kind: tool.kind === "demolish" ? "none" : "demolish" });
                      setSelected(null);
                    }} aria-pressed={tool.kind === "demolish"} className="oc-btn oc-demolish">
                      {t.build.demolish}
                    </button>
                  ) : null}
                  {tool.kind !== "none" && <button type="button" onClick={() => setTool({ kind: "none" })} className="oc-btn">{t.build.cancel}</button>}
                </div>
              </section>

              <section className="oc-stack">
                <div className="oc-card oc-stack">
                  <div className="oc-row">
                    <h2>{t.build.palette}</h2>
                    <select className="oc-tool-picker" ref={paletteRef} aria-label={t.build.palette} value={cat} onChange={(event) => category(event.target.value as BaseCat)}>
                      {BASE_CATS.map((c) => <option key={c} value={c}>{t.cats[c]}</option>)}
                    </select>
                  </div>
                  <div className="oc-modules">
                    {paletteModules.map((m) => {
                      const locked = m.level > data.level;
                      const active = tool.kind === "module" && tool.id === m.id;
                      return (
                        <button key={m.id} type="button" disabled={locked}
                          onClick={() => {
                            setTool(active ? { kind: "none" } : { kind: "module", id: m.id });
                            setSelected(null);
                            setLessonId(m.id);
                            setRot(0);
                            if (!active) canvasRef.current?.focus();
                          }}
                          aria-pressed={active}
                          className={`oc-btn oc-module${!locked && tool.kind === "none" && m === paletteModules[0] ? " oc-main" : ""}`}
                        >
                          <Art src={moduleIcon(m.id)} size={58} />
                          <span>{moduleName(m)}</span>
                          <span className="oc-price">
                            {locked ? `${t.build.needLevel} ${m.level}` : cost(m.cost, m.pointsCost)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <LessonCard t={t} locale={locale} id={lessonId} />
              </section>
            </div>
          </div>
        )}
      </div>
      <div {...deck.panel("fleet")}>
        <div className="oc-split">
          <div className="flex flex-col gap-3">
            <h2 className="text-lg font-bold">
              {t.fleet.title} <span className="text-sm font-semibold text-[var(--muted)]">· {t.fleet.slots}: {state.ships.length}/{stats.slots}</span>
            </h2>
            {state.ships.length === 0 && <div className="oc-card oc-muted">{t.fleet.empty}</div>}
            {arrived > 0 && (
              <button type="button" onClick={() => act({ action: "collect" })} className="oc-btn oc-main">
                {t.fleet.collect} ({arrived})
              </button>
            )}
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
                <div key={ship.id} className="oc-card oc-stack">
                  <div className="oc-row">
                    <p className="oc-art-title">
                      <Art src={shipIcon(ship.type)} size={44} />
                      {def.names[locale]}
                    </p>
                    <span className={done ? "oc-good" : "oc-muted"}>
                      {building ? `${t.fleet.building} · ${formatDuration(ship.readyAt - now, t.units)}` : done ? t.fleet.arrived : mission ? t.fleet.onMission : t.fleet.docked}
                    </span>
                  </div>
                  {mission && dest && (
                    <>
                      <p className="text-sm text-[var(--muted)]">→ {dest.names[locale]}{!done && ` · ${t.fleet.returnsIn} ${formatDuration(mission.endsAt - now, t.units)}`}</p>
                      <div className="oc-meter">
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
                      >
                        {choices.map((d) => (
                          <option key={d.id} value={d.id}>{d.names[locale]} · {formatDuration(missionDurationMs(d, def), t.units)}</option>
                        ))}
                      </select>
                      <button type="button" onClick={() => picked && sendShip(ship, picked)} className="oc-btn oc-main">
                        {t.fleet.send}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="text-lg font-bold">{t.fleet.buildShip}</h2>
            {needShips && (
              <div className="oc-stack">
                <p className="oc-warn">{stats.shipyards < 1 ? t.fleet.needShipyard : t.errors["no-hangar-slot"]}</p>
                <button type="button" className="oc-btn oc-main" onClick={() => { category("ships"); deck.jump("build"); }}>
                  {t.tabs.build} · {t.cats.ships}
                </button>
              </div>
            )}
            {SHIPS.map((s) => {
              const locked = s.level > data.level;
              return (
                <div key={s.id} className="oc-card oc-stack">
                  <p className="oc-art-title">
                    <Art src={shipIcon(s.id)} size={36} />
                    {s.names[locale]}
                  </p>
                  <span className="oc-good">{t.fleet.tier} {s.tier} · {t.fleet.speed} ×{s.speed}</span>
                  <p className="text-xs text-[var(--muted)]">{t.ships[s.id].desc}</p>
                  <div className="oc-row">
                    <span className="text-xs font-semibold">
                      {cost(s.cost, s.pointsCost)} · {t.fleet.buildTime} {s.buildMinutes} {t.units.minutes}
                    </span>
                    <button
                      type="button"
                      disabled={locked || needShips}
                      onClick={() => act({ action: "buildShip", type: s.id })}
                      className="oc-btn oc-main"
                    >
                      {locked ? `${t.build.needLevel} ${s.level}` : t.fleet.buildShip}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div {...deck.panel("map")}>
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
      </div>

      <div {...deck.panel("codex")}>
        <div className="oc-stack">
          <p className="max-w-2xl text-sm text-[var(--muted)]">{t.codex.intro}</p>
          <h2>{t.codex.modules} · {knownModules.length}/{MODULES.length}</h2>
          <div className="oc-tiles">
            {knownModules.map((m) => (
              <article key={m.id} className="oc-card">
                <h3 className="oc-art-title"><Art src={moduleIcon(m.id)} size={40} /> {moduleName(m)}</h3>
                <p className="mt-1">{t.modules[m.id].how}</p>
                <p className="mt-2 oc-muted">{t.modules[m.id].fact}</p>
              </article>
            ))}
            {knownModules.length < MODULES.length && <p className="oc-mystery">{t.codex.unknown}: {MODULES.length - knownModules.length}</p>}
          </div>
          <h2>{t.codex.worlds} · {knownWorlds.length}/{DESTINATIONS.length}</h2>
          <div className="oc-tiles">
            {knownWorlds.map((d) => (
              <article key={d.id} className="oc-card">
                <h3 className="oc-art-title"><Art src={planetImage(d.id)} size={40} /> {d.names[locale]}</h3>
                <p className="mt-1">{t.dests[d.id].blurb}</p>
                <p className="mt-2 oc-muted">{t.dests[d.id].fact}</p>
              </article>
            ))}
            {knownWorlds.length < DESTINATIONS.length && <p className="oc-mystery">{t.codex.unknown}: {DESTINATIONS.length - knownWorlds.length}</p>}
          </div>
        </div>
      </div>

      <div {...deck.panel("challenges")}><ChallengePanel game="base" locale={locale} onChange={() => void sync()} /></div>

      {visibleDebrief && (
        <DebriefModal
          key={visibleResult ? "result" : "question"}
          t={t}
          destId={visibleDebrief.dest}
          result={visibleResult}
          bonus={visibleDebrief.science}
          closing={debriefPresence.closing}
          busy={answering}
          error={message}
          onAnswer={(choice) => {
            if (answering) return;
            setAnswering(true);
            setMessage(null);
            act({ action: "answer", choice }, (p) => setQuiz({
              dest: String(p.info?.dest), correct: !!p.info?.correct, correctIndex: Number(p.info?.correctIndex ?? 0),
              science: Number(p.info?.science ?? 0),
            }));
          }}
          onClose={() => setQuiz(null)}
        />
      )}
    </div>
  );
}

function DebriefModal({
  t,
  destId,
  result,
  bonus,
  busy,
  closing,
  error,
  onAnswer,
  onClose,
}: {
  t: BaseText;
  destId: string;
  result: { correct: boolean; correctIndex: number; science: number } | null;
  bonus: number;
  busy: boolean;
  closing: boolean;
  error: string | null;
  onAnswer: (index: number) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = dialog.current;
    return () => node?.close();
  }, []);
  useLayoutEffect(() => {
    const node = dialog.current;
    if (closing) node?.close();
    else if (node && !node.open) node.showModal();
  }, [closing]);

  function finish() {
    // Restore native focus and remove the modal barrier now. Retention only
    // lets the browser paint the closed dialog's exit.
    if (!dialog.current?.open) return;
    dialog.current.close();
    onClose();
  }

  const text = t.dests[destId];
  if (!text) return null;
  return (
    <dialog ref={dialog} aria-label={t.debrief.title} className="oc-debrief" onCancel={(event) => {
      event.preventDefault();
      if (result) finish();
    }}>
      <div className="oc-card">
        <p className="text-xs font-bold uppercase tracking-wide text-[var(--notice-text)]">{t.debrief.title}</p>
        <p className="mt-1 text-lg font-extrabold" style={{ fontFamily: "var(--font-heading)" }}>{text.question}</p>
        <div className="mt-4 flex flex-col gap-2">
          {text.options.map((option, i) => {
            const isCorrect = result ? i === result.correctIndex : false;
            return (
              <button
                key={option}
                type="button"
                disabled={busy || !!result}
                onClick={() => onAnswer(i)}
                className={isCorrect ? "oc-btn oc-correct" : "oc-btn"}
              >
                {option}
              </button>
            );
          })}
        </div>
        {error && <p role="alert" className="oc-warn">{error}</p>}
        {result ? (
          <div className="mt-4 text-sm">
            <p className="font-bold">
              {result.correct ? `${t.debrief.correct} +${result.science} ${t.debrief.science}` : t.debrief.wrong}
            </p>
            <p className="mt-1 text-[var(--muted)]">{text.explanation}</p>
            <button type="button" onClick={finish} className="oc-btn oc-main mt-4">
              {t.debrief.next}
            </button>
          </div>
        ) : (
          <p className="mt-3 text-xs text-[var(--muted)]">{t.debrief.bonus}: +{bonus} {t.debrief.science}</p>
        )}
      </div>
    </dialog>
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
      <section className="flight-atlas oc-card" aria-label={t.map.title}>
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

      <section className="flight-detail oc-card" aria-label={dest.names[locale]}>
        <h3 aria-live="polite" aria-atomic="true">
          <Art key={dest.id} src={planetImage(dest.id)} size={44} />
          {dest.names[locale]}
        </h3>
        <p>{text.blurb}</p>
        <p className="flight-fact">{text.fact}</p>
        <dl>
          <div><dt>{baseReward}</dt><dd>{t.stats.credits}: {dest.credits.toLocaleString(locale)} · {t.stats.science}: {dest.science}</dd></div>
          <div><dt>{t.fleet.tier}</dt><dd>{dest.tier}+</dd></div>
          <div><dt>{t.map.travel}{!craft && " · 1×"}</dt>
            <dd>{flightClock(craft ? missionDurationMs(dest, craft) : dest.baseMinutes * 60_000)}</dd></div>
        </dl>
        {!unlocked ? (
          <button type="button" className="flight-action oc-btn oc-main" disabled={state.science < dest.researchCost} onClick={() => onResearch(dest.id)}>
            {t.map.research} ({t.stats.science}: {dest.researchCost})
            {state.science < dest.researchCost ? ` · ${t.map.needScience}` : ""}
          </button>
        ) : (
          <>
            <strong className="flight-open">{t.map.researched}</strong>
            {chosen ? (
              <>
                <select aria-label={t.map.chooseShip} value={chosen.id} onChange={(e) => setShipId(e.target.value)}>
                  {ready.map((s, i) => {
                    const def = getShip(s.type)!;
                    return <option key={s.id} value={s.id}>{i + 1}. {def.names[locale]} · {def.speed}×</option>;
                  })}
                </select>
                <button type="button" className="flight-action oc-btn oc-main" onClick={() => onSend(chosen.id, dest.id)}>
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
