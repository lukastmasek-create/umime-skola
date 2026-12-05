"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import type { IslandState, LocationId } from "./types";
import {
  LOCATIONS, TILE, WORLD_HEIGHT, WORLD_WIDTH, canStand, createWorldPainter,
  entrancePoint, findPath, nearbyLocation, nearestWalkable,
  type Camera, type Point, type WorldLocation, type WorldPlayer,
} from "./world";
import "./world.css";

interface IslandWorldProps {
  state: IslandState;
  onVisit: (id: LocationId) => void;
  activeLocation: LocationId | null;
  paused?: boolean;
}

interface Controls {
  travel: (location: WorldLocation) => void;
  point: (point: Point) => void;
  hold: (key: string, value: boolean) => void;
  stop: () => void;
  interact: () => void;
  step: (dx: number, dy: number) => void;
  draw: () => void;
}

const MOVEMENT_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD"]);
const SPEED = 132;

export function IslandWorld({ state, onVisit, activeLocation, paused = false }: IslandWorldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<Controls | null>(null);
  const pointerStart = useRef<Point | null>(null);
  const live = useRef({ state, onVisit, activeLocation, paused });
  const overviewRef = useRef(false);
  const [overview, setOverview] = useState(false);
  const [nearby, setNearby] = useState<LocationId | null>("camp");
  const [destination, setDestination] = useState<LocationId | null>(null);
  const [notice, setNotice] = useState("Vítej na ostrově. V táboře se dozvíš, jak rozsvítit maják.");
  const [canvasAvailable, setCanvasAvailable] = useState(true);

  useEffect(() => {
    live.current = { state, onVisit, activeLocation, paused };
    if (activeLocation || paused) controlsRef.current?.stop();
    controlsRef.current?.draw();
  }, [state, onVisit, activeLocation, paused]);

  useEffect(() => {
    overviewRef.current = overview;
    controlsRef.current?.draw();
  }, [overview]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const frame = frameRef.current;
    if (!canvas || !frame) return;
    const context = canvas.getContext("2d");
    if (!context) { setCanvasAvailable(false); return; }

    const player: WorldPlayer = { ...entrancePoint(LOCATIONS[0]), facing: "down", moving: false };
    let path: Point[] = [];
    let target: WorldLocation | null = null;
    let near: WorldLocation | null = LOCATIONS[0];
    const pressed = new Set<string>();
    const painter = createWorldPainter();
    let cssWidth = 960, cssHeight = 600;
    let camera: Camera = { x: 0, y: 0, scale: 1, width: 960, height: 600 };
    let last = 0, time = 0, raf = 0, lastPaint = -Infinity;
    let onScreen = true, destroyed = false;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let motion = !media.matches && document.documentElement.dataset.motion !== "off";

    function sceneCamera(): Camera {
      const full = Math.min(cssWidth / WORLD_WIDTH, cssHeight / WORLD_HEIGHT);
      const scale = overviewRef.current || cssWidth >= 640 ? full : Math.max(full, cssWidth / 510);
      const visibleWidth = cssWidth / scale, visibleHeight = cssHeight / scale;
      const x = visibleWidth >= WORLD_WIDTH ? (WORLD_WIDTH - visibleWidth) / 2 : Math.max(0, Math.min(WORLD_WIDTH - visibleWidth, player.x - visibleWidth / 2));
      const y = visibleHeight >= WORLD_HEIGHT ? (WORLD_HEIGHT - visibleHeight) / 2 : Math.max(0, Math.min(WORLD_HEIGHT - visibleHeight, player.y - visibleHeight / 2 - 35));
      return { x, y, scale, width: cssWidth, height: cssHeight };
    }

    function draw() {
      if (destroyed || !context || !canvas) return;
      camera = sceneCamera();
      context.setTransform(canvas.width / cssWidth, 0, 0, canvas.height / cssHeight, 0, 0);
      painter(context, { state: live.current.state, player, camera, time, motion, path, destination: target, nearby: near });
    }

    function resize() {
      if (!canvas || !frame) return;
      const bounds = frame.getBoundingClientRect();
      cssWidth = Math.max(1, bounds.width);
      cssHeight = Math.max(1, bounds.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
      draw();
    }

    function disabled() { return live.current.paused || live.current.activeLocation !== null || document.hidden; }

    function clearPath() {
      path = [];
      target = null;
      setDestination(null);
    }

    function updateNearby() {
      const next = nearbyLocation(player);
      if (next?.id !== near?.id) { near = next; setNearby(next?.id ?? null); }
    }

    function moveTo(goal: Point, location: WorldLocation | null) {
      if (disabled()) return;
      const nextPath = findPath(player, goal);
      if (!nextPath) { setNotice("Sem cesta nevede. Vyber jiné místo na pěšině."); return; }
      pressed.clear();
      path = nextPath;
      target = location;
      setDestination(location?.id ?? null);
      setNotice(location ? `Míříš na místo: ${location.title}.` : "Jdeš na vybrané místo.");
      start();
      draw();
    }

    function interact() {
      if (disabled()) return;
      updateNearby();
      if (!near) { setNotice("Dojdi blíž k některému místu. Pomůže ti číslo nad jeho střechou."); return; }
      const id = near.id;
      pressed.clear();
      clearPath();
      player.moving = false;
      live.current.onVisit(id);
    }

    function tick(now: number) {
      raf = 0;
      if (destroyed || document.hidden || !onScreen) { last = 0; return; }
      const dt = last ? Math.min(0.04, (now - last) / 1000) : 0;
      last = now;
      if (!disabled()) time += dt;
      player.moving = false;
      if (!disabled()) {
        let dx = Number(pressed.has("ArrowRight") || pressed.has("KeyD")) - Number(pressed.has("ArrowLeft") || pressed.has("KeyA"));
        let dy = Number(pressed.has("ArrowDown") || pressed.has("KeyS")) - Number(pressed.has("ArrowUp") || pressed.has("KeyW"));
        if (dx || dy) {
          if (path.length) clearPath();
          const length = Math.hypot(dx, dy);
          dx = dx / length * SPEED * dt;
          dy = dy / length * SPEED * dt;
          if (canStand(player.x + dx, player.y)) { player.x += dx; player.moving = true; }
          if (canStand(player.x, player.y + dy)) { player.y += dy; player.moving = true; }
          player.facing = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? "right" : "left" : dy > 0 ? "down" : "up";
        } else if (path.length) {
          const point = path[0], px = point.x - player.x, py = point.y - player.y;
          const distance = Math.hypot(px, py), step = SPEED * dt;
          player.facing = Math.abs(px) > Math.abs(py) ? px > 0 ? "right" : "left" : py > 0 ? "down" : "up";
          if (distance <= step || distance < 0.15) { player.x = point.x; player.y = point.y; path.shift(); }
          else { player.x += px / distance * step; player.y += py / distance * step; }
          player.moving = path.length > 0;
          if (!path.length && target) {
            const arrived = target;
            target = null;
            setDestination(null);
            setNotice(`Jsi na místě: ${arrived.title}.`);
            updateNearby();
            live.current.onVisit(arrived.id);
          }
        }
        updateNearby();
      }
      if (now - lastPaint >= 1000 / 30 || (!motion && !player.moving)) { draw(); lastPaint = now; }
      // Essential walking continues with reduced motion, while idle decoration can sleep.
      if (!disabled() && (motion || path.length || pressed.size)) raf = requestAnimationFrame(tick);
      else { last = 0; draw(); }
    }

    function start() {
      if (!raf && !destroyed && !disabled() && onScreen) raf = requestAnimationFrame(tick);
    }

    function stop() {
      pressed.clear();
      clearPath();
      player.moving = false;
      if (disabled() && raf) { cancelAnimationFrame(raf); raf = 0; last = 0; }
      draw();
    }

    controlsRef.current = {
      travel: (location) => moveTo(entrancePoint(location), location),
      point: (point) => {
        if (disabled()) return;
        const worldPoint = { x: point.x / camera.scale + camera.x, y: point.y / camera.scale + camera.y };
        const location = LOCATIONS.find((loc) => {
          const pos = entrancePoint(loc);
          const top = loc.id === "beacon" ? 137 : loc.id === "observatory" ? 95 : 81;
          return Math.abs(worldPoint.x - pos.x) < 36 && worldPoint.y >= pos.y - top && worldPoint.y <= pos.y + 16;
        });
        const goal = location ? entrancePoint(location) : nearestWalkable(worldPoint);
        if (goal) moveTo(goal, location ?? null);
        else setNotice("Zůstaň na pevnině. Nejbližší cíl vybereš i pod mapou.");
      },
      hold: (key, value) => {
        if (value) {
          if (disabled()) return;
          pressed.add(key);
          if (path.length) clearPath();
          start();
        } else pressed.delete(key);
      },
      stop,
      interact,
      step: (dx, dy) => {
        const goal = nearestWalkable({ x: player.x + dx * TILE, y: player.y + dy * TILE });
        if (goal) moveTo(goal, null);
      },
      draw: () => { draw(); start(); },
    };

    const refreshMotion = () => {
      motion = !media.matches && document.documentElement.dataset.motion !== "off";
      draw();
      start();
    };
    const visibility = () => {
      pressed.clear();
      if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; }
      else { draw(); start(); }
    };
    const blur = () => { pressed.clear(); player.moving = false; };
    const observer = new ResizeObserver(resize);
    observer.observe(frame);
    const intersection = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) { draw(); start(); }
      else { pressed.clear(); if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; }
    }, { rootMargin: "80px" });
    intersection.observe(frame);
    const preference = new MutationObserver(refreshMotion);
    preference.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    media.addEventListener("change", refreshMotion);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", blur);
    resize();
    start();

    return () => {
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      controlsRef.current = null;
      pressed.clear();
      observer.disconnect();
      intersection.disconnect();
      preference.disconnect();
      media.removeEventListener("change", refreshMotion);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("blur", blur);
    };
  }, []);

  const visit = (location: WorldLocation) => {
    if (paused || activeLocation) return;
    if (canvasAvailable) controlsRef.current?.travel(location);
    else onVisit(location.id);
  };

  const keyboard = (event: KeyboardEvent<HTMLCanvasElement>, down: boolean) => {
    if (MOVEMENT_KEYS.has(event.code)) {
      event.preventDefault();
      controlsRef.current?.hold(event.code, down);
    } else if (down && !event.repeat && (event.code === "KeyE" || event.code === "Enter" || event.code === "Space")) {
      event.preventDefault();
      controlsRef.current?.interact();
    }
  };

  const pointer = (event: PointerEvent<HTMLCanvasElement>) => {
    const from = pointerStart.current;
    pointerStart.current = null;
    if (event.button !== 0 || paused || activeLocation) return;
    if (!from || Math.hypot(event.clientX - from.x, event.clientY - from.y) > 10) return;
    event.currentTarget.focus({ preventScroll: true });
    const bounds = event.currentTarget.getBoundingClientRect();
    controlsRef.current?.point({ x: event.clientX - bounds.left, y: event.clientY - bounds.top });
  };

  const near = LOCATIONS.find((location) => location.id === nearby);
  const target = LOCATIONS.find((location) => location.id === destination);
  const blocked = paused || activeLocation !== null;
  const arrows = [
    { key: "ArrowUp", title: "Jít nahoru", icon: "↑", dx: 0, dy: -1 },
    { key: "ArrowLeft", title: "Jít doleva", icon: "←", dx: -1, dy: 0 },
    { key: "ArrowDown", title: "Jít dolů", icon: "↓", dx: 0, dy: 1 },
    { key: "ArrowRight", title: "Jít doprava", icon: "→", dx: 1, dy: 0 },
  ];

  return (
    <section className="island-world" aria-label="Ostrov Lucerna">
      <div className="island-world-toolbar">
        <div className="island-world-weather"><span aria-hidden="true">☾</span> Večer na Lucerně <span className="island-world-weather-dot" aria-hidden="true" /></div>
        <button type="button" className="island-world-map-toggle" aria-pressed={overview} onClick={() => setOverview((value) => !value)}>
          {overview ? "Přiblížit mapu" : "Celý ostrov"}
        </button>
      </div>
      <div ref={frameRef} className="island-world-viewport">
        <canvas
          ref={canvasRef}
          width={960}
          height={600}
          tabIndex={0}
          role="application"
          aria-label="Mapa ostrova. Pohyb šipkami nebo W A S D, interakce klávesou E nebo Enter. Místa lze vybrat také pomocí tlačítek pod mapou."
          aria-describedby="island-world-instructions"
          onKeyDown={(event) => keyboard(event, true)}
          onKeyUp={(event) => keyboard(event, false)}
          onBlur={() => controlsRef.current?.stop()}
          onPointerDown={(event) => { pointerStart.current = { x: event.clientX, y: event.clientY }; }}
          onPointerCancel={() => { pointerStart.current = null; }}
          onPointerUp={pointer}
          className="island-world-canvas"
        >
          Tvůj prohlížeč nezobrazuje mapu. Jednotlivá místa můžeš otevřít tlačítky pod ní.
        </canvas>
        <div className="island-world-compass" aria-hidden="true"><span>S</span><i>✦</i></div>
        <div className="island-world-scene-label" aria-hidden="true"><span>OSTROV</span><strong>Lucerna</strong><small>Za světlem. Za poznáním.</small></div>
        {!canvasAvailable && <p className="island-world-unavailable">Mapa není k dispozici. Všechna místa otevřeš pod ní.</p>}
      </div>
      <div className="island-world-command">
        <div className="island-world-current">
          <span className="island-world-current-label">{target ? "Na cestě" : near ? "Právě u tebe" : "Na průzkumu"}</span>
          <strong>{target?.title ?? near?.title ?? "Mezi stezkami"}</strong>
          <span>{target?.subtitle ?? near?.subtitle ?? "Klikni na místo nebo se vydej po pěšině."}</span>
        </div>
        <button type="button" className="island-world-interact" onClick={() => { if (!canvasAvailable && near) onVisit(near.id); else controlsRef.current?.interact(); }} disabled={!near || blocked}>
          {near ? `Prozkoumat: ${near.title}` : "Dojdi blíž k místu"}<kbd aria-hidden="true">E</kbd>
        </button>
      </div>
      <div className="island-world-mobile-controls" aria-label="Dotykové ovládání pohybu">
        {arrows.map((arrow) => (
          <button
            key={arrow.key}
            type="button"
            aria-label={arrow.title}
            disabled={blocked}
            onPointerDown={(event) => {
              event.preventDefault();
              event.currentTarget.setPointerCapture(event.pointerId);
              controlsRef.current?.hold(arrow.key, true);
            }}
            onPointerUp={() => controlsRef.current?.hold(arrow.key, false)}
            onPointerCancel={() => controlsRef.current?.hold(arrow.key, false)}
            onLostPointerCapture={() => controlsRef.current?.hold(arrow.key, false)}
            onKeyDown={(event) => {
              if (event.key === " " || event.key === "Enter") { event.preventDefault(); controlsRef.current?.hold(arrow.key, true); }
            }}
            onKeyUp={(event) => {
              if (event.key === " " || event.key === "Enter") { event.preventDefault(); controlsRef.current?.hold(arrow.key, false); }
            }}
            onBlur={() => controlsRef.current?.hold(arrow.key, false)}
            onClick={(event) => { if (event.detail === 0) controlsRef.current?.step(arrow.dx, arrow.dy); }}
          >{arrow.icon}</button>
        ))}
      </div>
      <p className="island-world-instructions" id="island-world-instructions">Klikni na mapu a vydej se za světlem. <span>Šipky / WASD = pohyb · E = prozkoumat.</span></p>
      <div className="island-world-destinations" role="group" aria-label="Vyber cíl cesty">
        {LOCATIONS.map((location, index) => (
          <button
            type="button"
            key={location.id}
            className="island-world-destination"
            data-nearby={nearby === location.id || undefined}
            data-target={destination === location.id || undefined}
            style={{ "--island-place": location.color } as CSSProperties}
            disabled={blocked}
            onClick={() => visit(location)}
            aria-label={`Dojít na místo: ${location.title}. ${location.subtitle}`}
          ><span className="island-world-destination-number" aria-hidden="true">{index + 1}</span><span>{location.title}</span><span className="island-world-destination-visited" aria-label={state.visited.includes(location.id) ? "navštíveno" : "neprozkoumáno"}>{state.visited.includes(location.id) ? "✓" : "·"}</span></button>
        ))}
      </div>
      <p className="island-world-status" role="status" aria-live="polite">{notice}</p>
    </section>
  );
}
