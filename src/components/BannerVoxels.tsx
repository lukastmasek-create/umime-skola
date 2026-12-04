"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { getBannerScene, SPRITES, type ParticleKind, type SpriteKind } from "@/lib/banner-scenes";

const DEFAULT_COLORS: Record<ParticleKind, string[]> = {
  star: ["#ffffff", "#fff3c4", "#b8c1ff"],
  snow: ["#ffffff", "#eef4ff"],
  bubble: ["#d8f4ff", "#ffffff"],
  firefly: ["#d9ff7a", "#ffd24d"],
  ember: ["#ff8a3d", "#ffd24d", "#ff5a3c"],
  leaf: ["#4fb35f", "#8fd070", "#ffbe46"],
  petal: ["#ffc2e0", "#ff9ec7", "#ffffff"],
  sparkle: ["#ffffff", "#ffd24d"],
  rain: ["#cfe0ff"],
  confetti: ["#ff7a8a", "#ffd24d", "#3ddc97", "#5ab8ff", "#a87bff"],
  sand: ["#f0d8a0", "#e0c080"],
};

type Particle = { kind: ParticleKind; x: number; y: number; vx: number; vy: number; phase: number; size: number; color: string };
type Sprite = { kind: SpriteKind; x: number; y: number; dir: 1 | -1; phase: number; speed: number; palette: Record<string, string> };

/** Mix a hex colour toward white (k > 0) or black (k < 0). */
function tint(hex: string, k: number) {
  const n = parseInt(hex.slice(1, 7), 16);
  const ch = (v: number) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k));
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}

/** One cube seen from the front-top-right: front face, lighter top, darker side. */
function cube(g: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) {
  const d = s * .35;
  g.fillStyle = tint(color, .35);
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + d, y - d);
  g.lineTo(x + s + d, y - d);
  g.lineTo(x + s, y);
  g.fill();
  g.fillStyle = tint(color, -.3);
  g.beginPath();
  g.moveTo(x + s, y);
  g.lineTo(x + s + d, y - d);
  g.lineTo(x + s + d, y + s - d);
  g.lineTo(x + s, y + s);
  g.fill();
  g.fillStyle = color;
  g.fillRect(x, y, s, s);
}

// Živá kostičková vrstva nad pozadím profilu. Při vypnutém pohybu se nakreslí jediný klidný snímek,
// mimo obrazovku a ve skryté kartě se nekreslí.
export function BannerVoxels({ id }: { id: string | null | undefined }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const scene = getBannerScene(id);
    let w = 0, h = 0, unit = 4;
    let particles: Particle[] = [];
    let sprites: Sprite[] = [];
    let flash = 0;

    const spawnParticle = (kind: ParticleKind, colors: string[], anywhere: boolean): Particle => {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const p: Particle = { kind, x: Math.random() * w, y: Math.random() * h, vx: 0, vy: 0, phase: Math.random() * Math.PI * 2, size: unit * (.6 + Math.random() * .7), color };
      if (kind === "snow") { p.vy = 12 + Math.random() * 18; p.vx = -4 + Math.random() * 8; }
      else if (kind === "bubble") { p.vy = -(10 + Math.random() * 16); p.size *= .9; }
      else if (kind === "firefly") { p.vx = -6 + Math.random() * 12; p.vy = -4 + Math.random() * 8; }
      else if (kind === "ember") { p.vy = -(16 + Math.random() * 26); p.vx = -4 + Math.random() * 8; p.size *= .7; }
      else if (kind === "leaf" || kind === "petal") { p.vy = 14 + Math.random() * 12; p.vx = 8 + Math.random() * 10; }
      else if (kind === "rain") { p.vy = 260 + Math.random() * 120; p.vx = -60; p.size = unit * .5; }
      else if (kind === "confetti") { p.vy = 20 + Math.random() * 22; p.vx = -6 + Math.random() * 12; p.size *= .8; }
      else if (kind === "sand") { p.vx = 30 + Math.random() * 40; p.vy = -2 + Math.random() * 4; p.size *= .5; }
      else if (kind === "star") p.size *= .55;
      if (!anywhere) {
        if (p.vy > 0) p.y = -p.size * 2;
        else if (p.vy < 0) p.y = h + p.size * 2;
        if (kind === "sand") p.x = -p.size * 2;
      }
      return p;
    };

    const spawnSprite = (kind: SpriteKind, colors: string[] | undefined, anywhere: boolean): Sprite => {
      const def = SPRITES[kind];
      const keys = Object.keys(def.palette);
      const palette = Object.fromEntries(keys.map((k, i) => [k, colors?.[i] ?? def.palette[k]]));
      const dir: 1 | -1 = kind === "cloud" || kind === "comet" || Math.random() < .5 ? 1 : -1;
      const width = def.frames[0][0].length * unit * def.scale * 1.4;
      const band = kind === "fish" || kind === "jelly" || kind === "boat" ? [.45, .8] : kind === "cloud" || kind === "comet" ? [.05, .4] : [.1, .6];
      return {
        kind, dir, palette, phase: Math.random() * 10,
        speed: def.speed * (.75 + Math.random() * .5) * (unit / 4),
        x: anywhere ? Math.random() * w : dir > 0 ? -width : w + width,
        y: h * (band[0] + Math.random() * (band[1] - band[0])),
      };
    };

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      unit = Math.max(3, Math.round(h / 40));
      const narrow = w < 640 ? .55 : 1;
      particles = scene.particles.flatMap(({ kind, count, colors }) =>
        Array.from({ length: Math.round(count * narrow) }, () => spawnParticle(kind, colors ?? DEFAULT_COLORS[kind], true)));
      sprites = scene.sprites.flatMap(({ kind, count, colors }) =>
        Array.from({ length: Math.max(1, Math.round(count * narrow)) }, () => spawnSprite(kind, colors, true)));
    };

    const drawSprite = (s: Sprite, t: number) => {
      const def = SPRITES[s.kind];
      const frame = def.frames[Math.floor(t * 4 + s.phase) % def.frames.length];
      const size = unit * def.scale;
      const y0 = s.y + Math.sin(t * 1.6 + s.phase) * def.bob * (unit / 4);
      frame.forEach((row, r) => {
        for (let c = 0; c < row.length; c++) {
          const key = row[s.dir > 0 ? row.length - 1 - c : c];
          const color = s.palette[key];
          if (color) cube(g, s.x + c * size, y0 + r * size, size, color);
        }
      });
      if (s.kind === "comet") for (let i = 1; i < 7; i++) {
        g.globalAlpha = .5 - i * .07;
        cube(g, s.x - s.dir * i * size * 1.3, y0 + size * (1 + i * .25), size * (1 - i * .1), "#ffd24d");
        g.globalAlpha = 1;
      }
    };

    const drawParticle = (p: Particle, t: number) => {
      const twinkle = .5 + .5 * Math.sin(t * 3 + p.phase);
      if (p.kind === "rain") {
        g.strokeStyle = "rgba(207,224,255,.55)";
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x + p.vx * .03, p.y + p.vy * .03);
        g.stroke();
        return;
      }
      if (p.kind === "star" || p.kind === "sparkle" || p.kind === "firefly") {
        const s = p.size * (p.kind === "star" ? .6 + twinkle * .6 : .5 + twinkle);
        g.globalAlpha = p.kind === "star" ? .45 + twinkle * .55 : twinkle;
        if (p.kind !== "star") {
          g.fillStyle = p.color;
          g.globalAlpha *= .25;
          g.fillRect(p.x - s, p.y - s, s * 3, s * 3);
          g.globalAlpha = twinkle;
        }
        cube(g, p.x, p.y, s, p.color);
        g.globalAlpha = 1;
        return;
      }
      if (p.kind === "bubble") {
        g.globalAlpha = .7;
        g.strokeStyle = p.color;
        g.lineWidth = 1;
        g.strokeRect(p.x, p.y, p.size, p.size);
        g.fillStyle = "rgba(255,255,255,.6)";
        g.fillRect(p.x + 1, p.y + 1, p.size * .3, p.size * .3);
        g.globalAlpha = 1;
        return;
      }
      if (p.kind === "ember") g.globalAlpha = Math.max(0, Math.min(1, p.y / h + .2));
      cube(g, p.x, p.y, p.size, p.color);
      g.globalAlpha = 1;
    };

    const step = (dt: number, t: number) => {
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.kind === "star" || p.kind === "sparkle") continue;
        const sway = p.kind === "leaf" || p.kind === "petal" || p.kind === "snow" || p.kind === "confetti" ? Math.sin(t * 2 + p.phase) * 14 : 0;
        const wobble = p.kind === "bubble" ? Math.sin(t * 3 + p.phase) * 8 : 0;
        const wander = p.kind === "firefly" ? Math.sin(t * .9 + p.phase) * 10 : 0;
        p.x += (p.vx + sway + wobble) * dt;
        p.y += (p.vy + wander) * dt;
        const out = p.y > h + 20 || p.y < -20 || p.x > w + 20 || p.x < -20;
        if (out) particles[i] = p.kind === "firefly" ? { ...p, x: Math.random() * w, y: Math.random() * h } : spawnParticle(p.kind, [p.color], false);
      }
      for (let i = 0; i < sprites.length; i++) {
        const s = sprites[i];
        s.x += s.dir * s.speed * dt;
        const width = SPRITES[s.kind].frames[0][0].length * unit * SPRITES[s.kind].scale * 1.4;
        if (s.x > w + width * 1.5 || s.x < -width * 1.5) {
          const fresh = spawnSprite(s.kind, Object.values(s.palette), false);
          fresh.palette = s.palette;
          sprites[i] = fresh;
        }
      }
      if (scene.lightning) {
        flash = Math.max(0, flash - dt * 3);
        if (Math.random() < dt * .18) flash = 1;
      }
    };

    const draw = (t: number) => {
      g.clearRect(0, 0, w, h);
      if (flash > 0) {
        g.fillStyle = `rgba(255,255,255,${flash * .35})`;
        g.fillRect(0, 0, w, h);
      }
      for (const p of particles) if (p.kind === "star") drawParticle(p, t);
      for (const s of sprites) if (s.kind === "cloud") drawSprite(s, t);
      for (const s of sprites) if (s.kind !== "cloud") drawSprite(s, t);
      for (const p of particles) if (p.kind !== "star") drawParticle(p, t);
    };

    setup();
    const still = prefersReducedMotion();
    let raf = 0;
    let running = false;
    let last = performance.now();
    let time = 0;
    const loop = (now: number) => {
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      time += dt;
      step(dt, time);
      draw(time);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || still) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    draw(0);
    const visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting && !document.hidden ? start() : stop()));
    visibility.observe(canvas);
    const onHidden = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onHidden);
    const resize = new ResizeObserver(() => {
      setup();
      draw(time);
    });
    resize.observe(canvas);
    return () => {
      stop();
      visibility.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", onHidden);
    };
  }, [id]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
