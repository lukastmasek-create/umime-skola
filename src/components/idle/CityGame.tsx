"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useExitPresence } from "@/lib/use-exit-presence";
import { getGamesUiText } from "@/i18n/games-meta";
import { getChallengeText } from "@/i18n/challenge";
import { IdleGate, useIdleDeck } from "./IdleDeck";
import cityAtlas from "../../../public/city/sprites/manifest.json";
import { fillTokens, getCityText } from "@/i18n/city";
import {
  CITY_CATS,
  CITY_ITEMS,
  CITY_SIZE,
  OFFLINE_CAP_HOURS,
  buildMany,
  canMoveTo,
  canPlace,
  computeCity,
  demolishAt,
  footprint,
  getItem,
  moveItem,
  occupancy,
  settleCity,
  type CityCat,
  type CityState,
  type Placed,
} from "@/lib/idle/city";
import { planSchoolBus } from "@/lib/idle/city-bus";
import { notifyAccountChanged } from "@/lib/account-events";
import { prefersReducedMotion } from "@/lib/motion";
import { SpriteStore, TH, TW, drawCity, drawCitySprite, screenToGrid, type Camera, type Ghost } from "@/components/idle/city-render";
import { createTraffic, updateTraffic } from "@/components/idle/city-traffic";
import { EventPill, type EventInfo } from "@/components/idle/EventPill";
import { CitySchoolBus } from "@/components/idle/CitySchoolBus";
import { ChallengePanel } from "@/components/idle/ChallengePanel";
import type { Locale } from "@/i18n/config";
import { LocateFixed } from "lucide-react";
import { parkText } from "@/i18n/city-park";
import { CityParkLab } from "./CityParkLab";
import { parkCenter, previewPark, startParkTrial, type ParkPoint } from "@/lib/idle/city-park";
import { createPlacementVoxels } from "./placement-voxels";

type Payload = {
  state: CityState;
  revision?: number;
  points: number;
  owned: string[];
  level: number;
  learningBonus: number;
  event?: EventInfo;
  now: number;
};

type Load = "loading" | "login" | "unavailable" | "ready";
type Tool = "pan" | "demolish" | string;
// Budova, kterou hráč přesouvá: origin (levý horní roh) a id. Otočení sdílí tlačítko Otočit.
type Moving = { x: number; y: number; id: string };

// Show the same silhouette as on the map, including the hand-drawn buildings
// that do not have a pre-rendered sprite in the atlas.
const tileSprite: Record<string, string> = { road: "road_3", rail: "rail_x", crossing: "crossing_x" };

function CityPreview({ id }: { id: string }) {
  const sprite = tileSprite[id] ?? id;
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = canvas.current;
    const ctx = node?.getContext("2d");
    if (node && ctx) drawCitySprite(ctx, id, node.width, node.height);
  }, [id]);
  if (cityAtlas.sprites.includes(sprite)) {
    return <span aria-hidden className="city-preview" style={{ backgroundImage: `url("/city/sprites/${sprite}.png")` }} />;
  }
  const [w, h] = getItem(id)!.size;
  return <canvas aria-hidden className="city-preview" ref={canvas} width={(w + h) * TW} height={(w + h) * TH + 100} />;
}

const SYNC_EVERY_MS = 60_000;
const MIN_ZOOM = 0.35;
const MAX_ZOOM = 2.2;
const TAP_SLOP = 7;
const DAY_SECONDS = 240;

function nightAt(seconds: number): number {
  const x = 0.5 - 0.5 * Math.cos(((seconds % DAY_SECONDS) / DAY_SECONDS) * Math.PI * 2);
  return Math.max(0, Math.min(1, (x - 0.55) / 0.3));
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

type Gesture =
  | { kind: "none" }
  | { kind: "pan"; sx: number; sy: number; cx: number; cy: number; moved: boolean; tap: boolean }
  | { kind: "paint"; tiles: Map<number, { x: number; y: number }>; last: { x: number; y: number } | null; anchor: { gx: number; gy: number } }
  | { kind: "pinch"; dist: number; zoom: number };

export function CityGame({ locale }: { locale: Locale }) {
  const t = getCityText(locale);
  const [load, setLoad] = useState<Load>("loading");
  const [city, setCity] = useState<CityState | null>(null);
  const [points, setPoints] = useState(0);
  const [owned, setOwned] = useState<string[]>([]);
  const [level, setLevel] = useState(1);
  const [bonus, setBonus] = useState(0);
  const [event, setEvent] = useState<EventInfo | null>(null);
  const [showSchoolBusRoute, setShowSchoolBusRoute] = useState(true);
  const [offset, setOffset] = useState(0);
  const [nowMs, setNowMs] = useState(0);
  const [tool, setTool] = useState<Tool>("pan");
  const [rot, setRot] = useState<0 | 1>(0);
  const palette = useIdleDeck<CityCat>("housing");
  const paletteRef = useRef<HTMLElement>(null);
  const challengeRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [parkAt, setParkAt] = useState<ParkPoint | null>(null);
  const [moving, setMoving] = useState<Moving | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cameraRef = useRef<Camera>({ x: 0, y: (CITY_SIZE * TH) / 2, zoom: 0.6 });
  const sizeRef = useRef({ w: 800, h: 520, dpr: 1 });
  const gestureRef = useRef<Gesture>({ kind: "none" });
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const ghostsRef = useRef<Ghost[]>([]);
  const hoverRef = useRef<{ x: number; y: number } | null>(null);
  const trafficRef = useRef(createTraffic());
  const spritesRef = useRef<SpriteStore | null>(null);
  const cameraReadyRef = useRef(false);
  const pendingRef = useRef(0);
  const queueRef = useRef<Promise<void>>(Promise.resolve());

  const confirmedRef = useRef<Payload | null>(null);
  const readGenerationRef = useRef(0);
  const refreshAfterWritesRef = useRef(false);

  const placed = city?.items;
  const schoolBusPlan = useMemo(() => (placed ? planSchoolBus(placed) : null), [placed]);
  const schoolBus = level >= 2 && showSchoolBusRoute ? schoolBusPlan : null;
  const eventBonus = event?.total ?? 0;
  const serverNow = nowMs + offset;
  const liveCoins = useMemo(
    () => (city ? settleCity(city, serverNow, bonus, eventBonus).coins : 0),
    [city, serverNow, bonus, eventBonus],
  );
  const stats = useMemo(() => (city ? computeCity(city, bonus, eventBonus) : null), [city, bonus, eventBonus]);
  const parkTrial = useMemo(() => (
    city && stats && parkAt ? previewPark(city, stats, parkAt, bonus, eventBonus) : null
  ), [city, stats, parkAt, bonus, eventBonus]);
  const occ = useMemo(() => (placed ? occupancy(placed) : new Map<number, number>()), [placed]);
  const notWorking = useMemo(() => {
    const set = new Set<number>();
    stats?.working.forEach((ok, i) => {
      if (!ok) set.add(i);
    });
    return set;
  }, [stats]);

  // Poslední hodnoty pro kreslicí smyčku a pointer události (bez nového vykreslování).
  const latest = useRef({ city, level, points, owned, tool, rot, selected, moving, notWorking, occ, offset, liveCoins, schoolBus, parkTrial });
  useEffect(() => {
    latest.current = { city, level, points, owned, tool, rot, selected, moving, notWorking, occ, offset, liveCoins, schoolBus, parkTrial };
  });

  // Potvrzení z průběhu fronty si zapamatujeme i tehdy, když ještě nemá přepsat náhled.
  const remember = useCallback((data: Payload) => {
    const revision = confirmedRef.current?.revision;
    if (revision !== undefined && (data.revision === undefined || data.revision < revision)) return false;
    confirmedRef.current = data;
    return true;
  }, []);

  const apply = useCallback((data: Payload) => {
    setCity(data.state);
    setPoints(data.points);
    setOwned(data.owned ?? []);
    setLevel(data.level);
    setBonus(data.learningBonus);
    setEvent(data.event ?? null);
    setOffset(data.now - Date.now());
    setNowMs(Date.now());
    setLoad("ready");
  }, []);

  const sync = useCallback(async () => {
    if (pendingRef.current > 0) {
      refreshAfterWritesRef.current = true;
      return;
    }
    // GET nesmí zdržovat zápis. Novější čtení i první lokální úprava ruší jeho platnost.
    const generation = ++readGenerationRef.current;
    const stale = () => generation !== readGenerationRef.current || pendingRef.current > 0;
    try {
      const res = await fetch("/api/stale-hry/mesto", { cache: "no-store" });
      if (stale()) return;
      if (res.status === 401) {
        confirmedRef.current = null;
        setCity(null);
        setLoad("login");
        return;
      }
      if (!res.ok) throw new Error("sync");
      const data: Payload = await res.json();
      if (!data?.state || !Array.isArray(data.state.items)) throw new Error("payload");
      if (!stale() && remember(data)) apply(data);
    } catch {
      if (!stale()) setLoad((current) => (current === "ready" ? current : "unavailable"));
    }
  }, [apply, remember]);

  useEffect(() => {
    const first = window.setTimeout(sync, 0);
    const id = window.setInterval(sync, SYNC_EVERY_MS);
    return () => {
      readGenerationRef.current++;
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
    window.setTimeout(() => setMessage((m) => (m === text ? null : m)), 3500);
  }, []);

  const errorText = useCallback(
    (code: string | undefined) => t.errors[(code as keyof typeof t.errors) ?? "generic"] ?? t.errors.generic,
    [t],
  );

  const enqueue = useCallback(
    (body: Record<string, unknown>) => {
      readGenerationRef.current++;
      pendingRef.current++;
      queueRef.current = queueRef.current.then(async () => {
        try {
          const res = await fetch("/api/stale-hry/mesto", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });
          const json = await res.json().catch(() => null);
          if (!res.ok || !Array.isArray(json?.state?.items)) {
            toast(errorText(json?.error));
            refreshAfterWritesRef.current = true;
            return;
          }
          const previousPoints = confirmedRef.current?.points;
          if (!remember(json)) {
            toast(errorText("conflict"));
            refreshAfterWritesRef.current = true;
            return;
          }
          if (previousPoints !== json.points) notifyAccountChanged();
        } catch {
          toast(t.errors.generic);
          refreshAfterWritesRef.current = true;
        } finally {
          // Jediný odpočet pro každou akci. Po chybě vrať i body a navazuj jen čtením:
          // po výpadku sítě nevíme, zda už server započítal stavbu nebo demolici.
          pendingRef.current--;
          if (pendingRef.current === 0) {
            if (confirmedRef.current) apply(confirmedRef.current);
            if (refreshAfterWritesRef.current) {
              refreshAfterWritesRef.current = false;
              void sync();
            }
          }
        }
      });
    },
    [apply, errorText, remember, sync, t.errors.generic, toast],
  );

  // --- stavění a bourání (okamžitě u sebe, na server se pošle po frontě) ---

  const commitBuild = useCallback(
    (requests: { id: string; x: number; y: number; rot: 0 | 1 }[]) => {
      const d = latest.current;
      if (!d.city || requests.length === 0) return;
      const settled = settleCity(d.city, Date.now() + d.offset, bonus, eventBonus);
      const res = buildMany(settled, requests, { level: d.level, points: d.points, owned: d.owned });
      if (!res.ok) {
        toast(errorText(res.error));
        return;
      }
      setCity(res.state);
      setPoints((p) => p - res.pointsSpent);
      if (res.failed > 0 && res.firstError) toast(errorText(res.firstError));
      enqueue({ action: "build", items: requests });
    },
    [bonus, eventBonus, enqueue, errorText, toast],
  );

  const commitDemolish = useCallback(
    (tiles: { x: number; y: number }[]) => {
      const d = latest.current;
      if (!d.city || tiles.length === 0) return;
      const settled = settleCity(d.city, Date.now() + d.offset, bonus, eventBonus);
      const res = demolishAt(settled, tiles);
      if (!res.ok) return;
      setCity(res.state);
      setSelected(null);
      enqueue({ action: "demolish", tiles });
    },
    [bonus, eventBonus, enqueue],
  );

  // --- přesun (zdarma, bez mincí a bodů; stav na serveru se mění až po potvrzení) ---

  // Levý horní roh přesouvané budovy tak, aby byla kurzorem uprostřed (stejně jako při stavění).
  const moveTarget = (gx: number, gy: number) => {
    const d = latest.current;
    const def = d.moving ? getItem(d.moving.id) : undefined;
    if (!d.moving || !def) return null;
    const [w, h] = footprint(def, d.rot);
    return { id: def.id, x: Math.floor(gx - w / 2 + 0.5), y: Math.floor(gy - h / 2 + 0.5), rot: d.rot };
  };

  const moveGhostAt = (gx: number, gy: number): Ghost[] => {
    const d = latest.current;
    const t = moveTarget(gx, gy);
    if (!t || !d.city || !d.moving) return [];
    const valid = canMoveTo(d.city, d.moving, { x: t.x, y: t.y, rot: t.rot }).ok;
    return [{ id: t.id, x: t.x, y: t.y, rot: t.rot, valid }];
  };

  const commitMoveAt = (gx: number, gy: number) => {
    const d = latest.current;
    const t = moveTarget(gx, gy);
    if (!d.city || !d.moving || !t) return;
    const settled = settleCity(d.city, Date.now() + d.offset, bonus, eventBonus);
    const res = moveItem(settled, d.moving, { x: t.x, y: t.y, rot: t.rot });
    if (!res.ok) {
      // Zůstaneme v režimu přesunu, ať hráč vybere jiné místo.
      toast(errorText(res.error));
      return;
    }
    setCity(res.state);
    setMoving(null);
    ghostsRef.current = [];
    enqueue({ action: "move", from: { x: d.moving.x, y: d.moving.y }, to: { x: t.x, y: t.y, rot: t.rot } });
  };

  const startMove = (entry: Placed) => {
    setMoving({ x: entry[1], y: entry[2], id: entry[0] });
    setRot(entry[3]);
    setSelected(null);
    setTool("pan");
    ghostsRef.current = [];
  };

  const cancelMove = () => {
    setMoving(null);
    ghostsRef.current = [];
  };

  // --- kamera ---

  const clampCamera = useCallback(() => {
    const cam = cameraRef.current;
    cam.zoom = clamp(cam.zoom, MIN_ZOOM, MAX_ZOOM);
    cam.x = clamp(cam.x, -(CITY_SIZE * TW) / 2 - 160, (CITY_SIZE * TW) / 2 + 160);
    cam.y = clamp(cam.y, -120, CITY_SIZE * TH + 160);
  }, []);

  const zoomBy = useCallback(
    (factor: number, sx?: number, sy?: number) => {
      const cam = cameraRef.current;
      const { w, h } = sizeRef.current;
      const px = sx ?? w / 2;
      const py = sy ?? h / 2;
      const wx = (px - w / 2) / cam.zoom + cam.x;
      const wy = (py - h / 2) / cam.zoom + cam.y;
      cam.zoom = clamp(cam.zoom * factor, MIN_ZOOM, MAX_ZOOM);
      cam.x = wx - (px - w / 2) / cam.zoom;
      cam.y = wy - (py - h / 2) / cam.zoom;
      clampCamera();
    },
    [clampCamera],
  );

  const recenter = useCallback(() => {
    const { w } = sizeRef.current;
    const cam = cameraRef.current;
    cam.zoom = clamp(w / (CITY_SIZE * TW * 0.62), 0.4, 1);
    cam.x = 0;
    cam.y = (CITY_SIZE * TH) / 2;
  }, []);

  // --- velikost plátna a kreslicí smyčka ---

  useEffect(() => {
    if (load !== "ready") return;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const spriteStore = new SpriteStore();
    spritesRef.current = spriteStore;
    void spriteStore.init();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      sizeRef.current = { w: rect.width, h: rect.height, dpr };
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      if (!cameraReadyRef.current && rect.width > 0) {
        cameraReadyRef.current = true;
        recenter();
      }
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(wrap);

    const ctx = canvas.getContext("2d")!;
    let raf = 0;
    const placementVoxels = createPlacementVoxels();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animatePlacement = () => !prefersReducedMotion(reducedMotion);
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const d = latest.current;
      if (d.city) {
        const motion = animatePlacement();
        const time = motion ? now / 1000 : 0;
        updateTraffic(trafficRef.current, d.city.items, motion ? dt : 0);
        const { w, h, dpr } = sizeRef.current;
        const mv = d.moving;
        drawCity(ctx, w, h, dpr, cameraRef.current, {
          items: d.city.items,
          notWorking: d.notWorking,
          ghosts: ghostsRef.current,
          hover: hoverRef.current,
          selected: d.selected,
          parkTrial: d.parkTrial,
          hidden: mv ? d.city.items.findIndex(([, x, y]) => x === mv.x && y === mv.y) : null,
          night: nightAt(time),
          darkTerrain: document.documentElement.dataset.theme !== "light",
          time,
          traffic: trafficRef.current,
          sprites: spritesRef.current,
          voxelMotion: placementVoxels(d.city.items, time, motion),
          schoolBus: d.schoolBus,
          reducedMotion: !motion,
        });
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - rect.left, e.clientY - rect.top);
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener("wheel", onWheel);
    };
  }, [load, recenter, zoomBy]);

  // --- ovládání myší a prstem ---

  const gridAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return screenToGrid(cameraRef.current, rect.width, rect.height, clientX - rect.left, clientY - rect.top);
  };

  const buildTool = () => {
    const tl = latest.current.tool;
    return tl !== "pan" && tl !== "demolish" ? getItem(tl) : undefined;
  };

  const ghostFor = (id: string, x: number, y: number, rotation: 0 | 1, coinsLeft: number): Ghost => {
    const d = latest.current;
    const state = d.city ? { ...d.city, coins: coinsLeft } : null;
    const valid = state ? canPlace(state, id, x, y, rotation, { level: d.level, points: d.points, owned: d.owned }, d.occ).ok : false;
    return { id, x, y, rot: rotation, valid };
  };

  const updatePaintGhosts = (g: Extract<Gesture, { kind: "paint" }>) => {
    const d = latest.current;
    if (d.moving) {
      ghostsRef.current = moveGhostAt(g.anchor.gx, g.anchor.gy);
      return;
    }
    const def = buildTool();
    if (!def || !d.city) {
      ghostsRef.current = [];
      return;
    }
    const [w, h] = footprint(def, d.rot);
    if (w * h > 1) {
      const x = Math.floor(g.anchor.gx - w / 2 + 0.5);
      const y = Math.floor(g.anchor.gy - h / 2 + 0.5);
      ghostsRef.current = [ghostFor(def.id, x, y, d.rot, d.liveCoins)];
      return;
    }
    let coins = d.liveCoins;
    ghostsRef.current = [...g.tiles.values()].map((tile) => {
      const ghost = ghostFor(def.id, tile.x, tile.y, d.rot, coins);
      if (ghost.valid) coins -= def.cost;
      return ghost;
    });
  };

  const addPaintTile = (g: Extract<Gesture, { kind: "paint" }>, x: number, y: number) => {
    const from = g.last;
    g.last = { x, y };
    const points: { x: number; y: number }[] = [];
    if (from && (from.x !== x || from.y !== y)) {
      // lineární interpolace, aby při rychlém tažení nevznikly mezery
      const steps = Math.max(Math.abs(x - from.x), Math.abs(y - from.y));
      for (let i = 1; i <= steps; i++) {
        points.push({ x: Math.round(from.x + ((x - from.x) * i) / steps), y: Math.round(from.y + ((y - from.y) * i) / steps) });
      }
    } else {
      points.push({ x, y });
    }
    for (const p of points) {
      if (p.x < 0 || p.y < 0 || p.x >= CITY_SIZE || p.y >= CITY_SIZE) continue;
      if (g.tiles.size >= 80) return;
      g.tiles.set(p.y * CITY_SIZE + p.x, p);
    }
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = e.currentTarget;
    canvas.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2) {
      const [a, b] = [...pointersRef.current.values()];
      gestureRef.current = { kind: "pinch", dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: cameraRef.current.zoom };
      ghostsRef.current = [];
      return;
    }

    const d = latest.current;
    // V režimu přesunu se tahem nepanuje, klik položí budovu.
    const panDrag = e.button === 1 || e.button === 2 || (d.tool === "pan" && !d.moving);
    if (panDrag) {
      gestureRef.current = { kind: "pan", sx: e.clientX, sy: e.clientY, cx: cameraRef.current.x, cy: cameraRef.current.y, moved: false, tap: e.button === 0 };
      return;
    }

    const g = gridAt(e.clientX, e.clientY);
    const paint: Extract<Gesture, { kind: "paint" }> = { kind: "paint", tiles: new Map(), last: null, anchor: { gx: g.gx, gy: g.gy } };
    addPaintTile(paint, Math.floor(g.gx), Math.floor(g.gy));
    gestureRef.current = paint;
    if (d.tool === "demolish") {
      ghostsRef.current = [];
    } else {
      updatePaintGhosts(paint);
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    // A hovering mouse must not be mistaken for another finger on the map.
    const dragging = pointersRef.current.has(e.pointerId);
    if (dragging) pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gestureRef.current;
    const cam = cameraRef.current;

    if (g.kind === "pinch" && pointersRef.current.size >= 2) {
      const [a, b] = [...pointersRef.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (g.dist > 0) {
        const rect = e.currentTarget.getBoundingClientRect();
        const target = clamp(g.zoom * (dist / g.dist), MIN_ZOOM, MAX_ZOOM);
        zoomBy(target / cam.zoom, (a.x + b.x) / 2 - rect.left, (a.y + b.y) / 2 - rect.top);
      }
      return;
    }

    const grid = gridAt(e.clientX, e.clientY);
    const tile = { x: Math.floor(grid.gx), y: Math.floor(grid.gy) };
    hoverRef.current = tile.x >= 0 && tile.y >= 0 && tile.x < CITY_SIZE && tile.y < CITY_SIZE ? tile : null;

    if (g.kind === "pan") {
      const dx = e.clientX - g.sx;
      const dy = e.clientY - g.sy;
      if (Math.hypot(dx, dy) > TAP_SLOP) {
        g.moved = true;
        g.tap = false;
      }
      cam.x = g.cx - dx / cam.zoom;
      cam.y = g.cy - dy / cam.zoom;
      clampCamera();
      return;
    }
    if (g.kind === "paint") {
      g.anchor = { gx: grid.gx, gy: grid.gy };
      addPaintTile(g, tile.x, tile.y);
      if (latest.current.tool !== "demolish") updatePaintGhosts(g);
      return;
    }

    if (latest.current.moving) {
      if (!dragging && e.pointerType === "mouse") ghostsRef.current = moveGhostAt(grid.gx, grid.gy);
      return;
    }

    // jen pohyb myši: ukaž náhled
    const def = buildTool();
    if (def && !dragging && e.pointerType === "mouse" && latest.current.city) {
      const rotation = latest.current.rot;
      const [w, h] = footprint(def, rotation);
      ghostsRef.current = [
        ghostFor(def.id, Math.floor(grid.gx - w / 2 + 0.5), Math.floor(grid.gy - h / 2 + 0.5), rotation, latest.current.liveCoins),
      ];
    }
  };

  const finishPointer = (e: React.PointerEvent<HTMLCanvasElement>, cancelled: boolean) => {
    pointersRef.current.delete(e.pointerId);
    const g = gestureRef.current;
    if (g.kind === "pinch") {
      if (pointersRef.current.size < 2) gestureRef.current = { kind: "none" };
      return;
    }
    gestureRef.current = { kind: "none" };
    if (cancelled) {
      ghostsRef.current = [];
      return;
    }

    if (g.kind === "pan" && g.tap && !g.moved) {
      const grid = gridAt(e.clientX, e.clientY);
      if (latest.current.parkTrial) {
        if (grid.gx >= 0 && grid.gy >= 0 && grid.gx < CITY_SIZE && grid.gy < CITY_SIZE) {
          setParkAt(parkCenter(grid.gx, grid.gy));
        }
        return;
      }
      const index = latest.current.occ.get(Math.floor(grid.gy) * CITY_SIZE + Math.floor(grid.gx));
      const entry = index !== undefined ? latest.current.city?.items[index] : undefined;
      // silnice a koleje se nevybírají, jen se přes ně dá posouvat
      setSelected(index !== undefined && entry && entry[0] !== "road" && entry[0] !== "rail" ? index : null);
      return;
    }

    if (g.kind === "paint") {
      const d = latest.current;
      if (d.moving) {
        commitMoveAt(g.anchor.gx, g.anchor.gy);
        ghostsRef.current = [];
        return;
      }
      if (d.tool === "demolish") {
        commitDemolish([...g.tiles.values()]);
        ghostsRef.current = [];
        return;
      }
      const def = buildTool();
      if (!def) return;
      const [w, h] = footprint(def, d.rot);
      if (w * h > 1) {
        const x = Math.floor(g.anchor.gx - w / 2 + 0.5);
        const y = Math.floor(g.anchor.gy - h / 2 + 0.5);
        commitBuild([{ id: def.id, x, y, rot: d.rot }]);
      } else {
        commitBuild([...g.tiles.values()].map((tile) => ({ id: def.id, x: tile.x, y: tile.y, rot: d.rot })));
      }
      ghostsRef.current = [];
    }
  };

  // klávesy: R otočí, Esc zruší nástroj
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (el?.isContentEditable || el?.closest("input, textarea, select")) return;
      if (el && el !== document.body && !gameRef.current?.contains(el)) return;
      if (e.key === "r" || e.key === "R") setRot((r) => (r === 0 ? 1 : 0));
      const { tool, selected, moving, parkTrial } = latest.current;
      if (e.key === "Escape" && (tool !== "pan" || selected !== null || moving || parkTrial)) {
        e.preventDefault();
        if (el?.closest(".city-selection")) wrapRef.current?.focus({ preventScroll: true });
        else if (el?.closest(".city-park-lab")) gameRef.current?.querySelector<HTMLElement>(".city-park-lab__toggle")?.focus({ preventScroll: true });
        setParkAt(null);
        setTool("pan");
        setSelected(null);
        setMoving(null);
        ghostsRef.current = [];
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const chooseTool = (next: Tool) => {
    setParkAt(null);
    setTool((current) => (current === next ? "pan" : next));
    setSelected(null);
    setMoving(null);
    ghostsRef.current = [];
  };

  const focusPark = (point: ParkPoint) => {
    setParkAt(point);
    const cam = cameraRef.current;
    cam.x = (point.x - point.y) * TW / 2;
    cam.y = (point.x + point.y + 1) * TH / 2;
    // Celý kruh, pokud to velikost displeje dovolí. Při posunu neměníme zoom.
    if (!parkAt) cam.zoom = clamp(sizeRef.current.w / (TW * 9.5), MIN_ZOOM, 1.25);
  };

  const selectedPanel = useMemo(() => {
    if (selected === null || !stats) return null;
    const entry = placed?.[selected];
    const def = entry && getItem(entry[0]);
    return entry && def ? { entry, def, happiness: stats.houseHappiness[selected], offline: notWorking.has(selected) } : null;
  }, [selected, placed, stats, notWorking]);
  const selectionPresence = useExitPresence(selectedPanel);
  // --- vykreslení rozhraní ---

  if (load !== "ready" || !city || !stats || !schoolBusPlan) {
    return (
      <IdleGate
        locale={locale}
        slug="mesto"
        text={t}
        intro={t.subtitle}
        prompt={t.loginRequired}
        load={load}
        retry={() => { setLoad("loading"); void sync(); }}
      />
    );
  }

  const challenge = getChallengeText(locale);
  const moodText = stats.happiness < 30 ? t.mood.sad : stats.happiness < 55 ? t.mood.ok : stats.happiness < 80 ? t.mood.good : t.mood.great;
  const bonusPercent = Math.round(bonus * 100);
  const activeItem = tool !== "pan" && tool !== "demolish" ? getItem(tool) : undefined;
  const items = CITY_ITEMS.filter((i) => i.cat === palette.active);
  const movingDef = moving ? getItem(moving.id) : undefined;
  const rotatable = activeItem ?? movingDef;
  const hint = moving ? t.hintMove : city.items.length <= CITY_SIZE + 2 && !activeItem && tool !== "demolish" ? t.hintStart : tool === "demolish" ? t.hintDemolish : activeItem ? t.hintBuild : t.hintPan;

  const visibleSelection = selectionPresence.value;
  const selectedEntry = visibleSelection?.entry;
  const selectedDef = visibleSelection?.def;

  const statBox = (label: string, value: string, sub?: string) => (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
      {sub && <dd>{sub}</dd>}
    </div>
  );

  const showMap = () => {
    wrapRef.current?.focus({ preventScroll: true });
    wrapRef.current?.scrollIntoView({ block: "nearest" });
  };
  return (
    <div className="oc-game city-game" ref={gameRef}>
      <header className="oc-card city-overview">
        <div className="city-title">
          <h1>{t.title}</h1>
          <button type="button" className="oc-btn" onClick={() => {
            challengeRef.current?.focus({ preventScroll: true });
            challengeRef.current?.scrollIntoView({ block: "start" });
          }}>{challenge.title}</button>
        </div>
        <dl className="city-stats">
          {statBox(t.coins, liveCoins.toLocaleString(locale), fillTokens(t.income, { n: Math.round(stats.incomePerHour).toLocaleString(locale) }))}
          {statBox(t.points, points.toLocaleString(locale), `${t.level} ${level}`)}
          {statBox(t.population, `${stats.population.toLocaleString(locale)} / ${stats.capacity.toLocaleString(locale)}`)}
          {statBox(t.jobs, `${stats.employed.toLocaleString(locale)} / ${stats.jobs.toLocaleString(locale)}`, stats.unemployed > 0 ? `−${stats.unemployed}` : undefined)}
          {statBox(t.happiness, `${Math.round(stats.happiness)} %`, moodText)}
          {statBox(t.buildings, String(stats.buildings), bonusPercent > 0 ? fillTokens(t.learningBonus, { n: bonusPercent }) : undefined)}
        </dl>
        <details className="city-help">
          <summary>{getGamesUiText(locale).howTo}</summary>
          <p>{t.subtitle}</p>
          <p>{t.hintPan} {t.hintBuild}</p>
          <p>{fillTokens(t.offlineNote, { n: OFFLINE_CAP_HOURS })} {t.learningHint}</p>
        </details>
        {event && event.total > 0 && <EventPill event={event} locale={locale} />}
      </header>

      <div className="city-workspace">
        <section className="city-stage" aria-label={t.title}>
          <div className="city-tools">
            <button type="button" className="oc-btn oc-main" onClick={() => {
              palette.jump(palette.active);
              paletteRef.current?.scrollIntoView({ block: "start" });
            }}>{t.modeBuild}</button>
            <button type="button" className="oc-btn" aria-pressed={tool === "pan" && !moving && !parkAt} onClick={() => chooseTool("pan")}>{t.modePan}</button>
            <button type="button" className="oc-btn city-demolish" aria-pressed={tool === "demolish"} onClick={() => chooseTool("demolish")}>{t.modeDemolish}</button>
          </div>
          {rotatable && (
            <div className="city-active">
              <strong>{moving ? t.move : t.modeBuild}: {rotatable.names[locale]} · {footprint(rotatable, rot).join(" × ")}</strong>
              {rotatable.size[0] !== rotatable.size[1] && (
                <button type="button" className="oc-btn" onClick={() => setRot((r) => (r === 0 ? 1 : 0))}>{t.rotate} (R)</button>
              )}
              {moving && <button type="button" className="oc-btn" onClick={cancelMove}>{t.moveCancel}</button>}
            </div>
          )}

          <div ref={wrapRef} className="idle-game-art idle-city-map relative" tabIndex={-1} role="group" aria-label={t.title}>
            <canvas
              ref={canvasRef}
              aria-label={parkAt ? parkText.move[locale] : hint}
              className="block h-full w-full"
              style={{ touchAction: "none", cursor: tool === "pan" && !moving && !parkAt ? "grab" : "crosshair" }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={(e) => finishPointer(e, false)}
              onPointerCancel={(e) => finishPointer(e, true)}
              onPointerLeave={() => {
                hoverRef.current = null;
                if (gestureRef.current.kind === "none") ghostsRef.current = [];
              }}
              onContextMenu={(e) => e.preventDefault()}
            />

            <div className="city-camera">
              <button type="button" className="oc-btn" title={t.zoomIn} aria-label={t.zoomIn} onClick={() => zoomBy(1.25)}>+</button>
              <button type="button" className="oc-btn" title={t.zoomOut} aria-label={t.zoomOut} onClick={() => zoomBy(1 / 1.25)}>−</button>
              <button type="button" className="oc-btn" title={t.recenter} aria-label={t.recenter} onClick={recenter}><LocateFixed aria-hidden size={21} /></button>
            </div>
          </div>

          {selectedDef && selectedEntry && visibleSelection && (
            <div {...selectionPresence.exitProps} className="oc-card city-selection">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">{t.selected}</p>
                  <p className="text-lg font-extrabold">
                    {selectedDef.names[locale]}
                  </p>
                </div>
                <button type="button" onClick={() => { setSelected(null); wrapRef.current?.focus({ preventScroll: true }); }} aria-label={t.close} className="oc-btn">
                  ×
                </button>
              </div>
              <ul className="mt-1 space-y-0.5 text-sm text-[var(--muted)]">
                <li>
                  {t.size}: {footprint(selectedDef, selectedEntry[3]).join(" × ")}
                </li>
                {selectedDef.housing ? (
                  <li>
                    {t.residents}: {selectedDef.housing}
                    {visibleSelection.happiness !== undefined ? ` · ${t.happiness}: ${Math.round(visibleSelection.happiness)} %` : ""}
                  </li>
                ) : null}
                {selectedDef.jobs ? (
                  <li>
                    {t.jobsHere}: {selectedDef.jobs}
                  </li>
                ) : null}
                {selectedDef.edu ? (
                  <li>
                    {t.education}: +{selectedDef.edu}
                  </li>
                ) : null}
                {selectedDef.happy ? (
                  <li>
                    {fillTokens(selectedDef.happy > 0 ? t.effect : t.effectNegative, {
                      n: selectedDef.happy > 0 ? `+${selectedDef.happy * 3}` : `${selectedDef.happy * 3}`,
                      r: selectedDef.radius ?? 0,
                    }).replace("++", "+")}
                  </li>
                ) : null}
                <li className={visibleSelection.offline ? "font-semibold text-[var(--danger)]" : "font-semibold text-[var(--success-text)]"}>
                  {visibleSelection.offline ? (selectedDef.needsRail ? `${t.notConnected} ${t.needsRail}` : t.notConnected) : t.working}
                </li>
              </ul>
              <div className="city-tools mt-2">
                <button type="button" onClick={() => { startMove(selectedEntry); showMap(); }} className="oc-btn oc-main">
                  {t.move}
                </button>
                <button
                  type="button"
                  onClick={() => commitDemolish([{ x: selectedEntry[1], y: selectedEntry[2] }])}
                  className="oc-btn city-demolish"
                >
                  {fillTokens(t.demolish, { n: Math.floor(selectedDef.cost * 0.5) })}
                </button>
              </div>
            </div>
          )}
          {!parkAt && <p className="city-hint" data-danger={tool === "demolish"}>{hint}</p>}
          <CityParkLab
            locale={locale}
            trial={parkTrial}
            population={stats.population}
            toggle={() => {
              chooseTool("pan");
              if (!parkAt) focusPark(startParkTrial(city, stats));
            }}
            nudge={(dx, dy) => {
              if (parkAt) focusPark(parkCenter(parkAt.x + dx, parkAt.y + dy));
            }}
          />
          <CitySchoolBus
            locale={locale}
            level={level}
            plan={schoolBusPlan}
            showRoute={showSchoolBusRoute}
            onShowRouteChange={setShowSchoolBusRoute}
          />
        </section>

        <section ref={paletteRef} className="oc-card city-palette" aria-label={t.modeBuild}>
          <div className="city-title">
            <h2>{t.modeBuild}</h2>
            <span>{t.coins}: <b>{liveCoins.toLocaleString(locale)}</b></span>
          </div>
          {palette.navigation(t.modeBuild, CITY_CATS.map((key) => ({ key, label: t.cats[key] })))}
          {/* Keep every tab target in the document without drawing all 93 previews. */}
          {CITY_CATS.map((key) => key !== palette.active && <div key={key} {...palette.panel(key)} />)}
          <div className="city-list" key={palette.active} {...palette.panel(palette.active)}>
            {items.map((def) => {
              const needsShop = !!def.shop && !owned.includes(def.id);
              const locked = def.level > level || needsShop;
              const active = tool === def.id;
              const poor = !locked && (liveCoins < def.cost || (def.pointsCost ?? 0) > points);
              const price = [
                def.cost > 0 ? `${def.cost.toLocaleString(locale)} ${challenge.currency.city}` : "",
                def.pointsCost ? fillTokens(t.pointsCost, { n: def.pointsCost }) : "",
              ].filter(Boolean).join(" · ");
              return (
                <button
                  key={def.id}
                  type="button"
                  disabled={locked}
                  onClick={() => { chooseTool(def.id); if (!active) requestAnimationFrame(showMap); }}
                  aria-pressed={active}
                  className="oc-btn city-building"
                >
                  <span className="city-figure">
                    <CityPreview id={def.id} />
                    <span>{def.size.join("×")}</span>
                  </span>
                  <span>{def.names[locale]}</span>
                  <span className="city-cost" data-poor={poor}>
                    {locked ? (needsShop ? t.lockedShop : fillTokens(t.lockedLevel, { n: def.level })) : price}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <div ref={challengeRef} tabIndex={-1} className="city-challenges">
        <ChallengePanel game="city" locale={locale} onChange={() => void sync()} />
      </div>

      {message && (
        <div role="status" className="pill fixed inset-x-0 bottom-6 z-50 mx-auto w-fit bg-[var(--danger-fill)] px-4 py-2 text-sm text-white shadow-lg">
          {message}
        </div>
      )}
    </div>
  );
}
