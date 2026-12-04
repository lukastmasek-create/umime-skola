"use client";

import { useEffect, useRef, useState } from "react";
import { Nebula } from "@/components/SpaceDecor";
import { prefersReducedMotion } from "@/lib/motion";
import { glowSprite } from "@/lib/fx-canvas";

// Živé pozadí úvodní scény. Mlhovina se počítá ve WebGL (fraktální šum s deformací, pomalu se
// vlní a posouvá se za kurzorem); nad ní je 2D vrstva s hvězdami v několika hloubkách, padajícími
// hvězdami, občasnou kometou a kosmickou lodí z Blenderu (umime-art/blender/hrdina_lod.py), která
// letí za kurzorem s pružinou, naklání se do zatáček a za sebou nechává plamen a jiskry.
// Kliknutí ji vymrští. Bez myši (telefon) loď plave po vlastní dráze. Při omezení animací
// v systému zůstane jen statická mlhovina a hvězdy.
// Výkon: záře se kreslí z předkreslených spritů (žádné přechody, stíny ani řetězce barev ve smyčce),
// částice se recyklují ze zásobníku, stopa komety je kruhový buffer, smyčka stojí mimo obrazovku i ve skrytém panelu.

const SHIP_SRC = "/home/hero/lod-strip.webp";
const SHIP_FRAMES = 12;
const SHIP_W = 512;
const SHIP_H = 256;
// Kometa z Blenderu (umime-art/blender/kometa_hero.py): 24 snímků vedle sebe, hlava vpravo dole, ohon vlevo nahoře.
const COMET_SRC = "/home/hero/kometa-strip.webp";
const COMET_FRAMES = 24;
const COMET_S = 384;
const COMET_HEAD = { x: 0.735, y: 0.724 }; // poloha jádra ve snímku (0..1)

const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

// Mlhovina: tři vrstvy deformovaného fbm šumu ve fialové, růžové a azurové; hloubku dává
// posun podle kurzoru. Počítá se v malém rozlišení, mlhovina je hladká, tak to nevadí.
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
in vec2 vUv;
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

void main() {
  float asp = uRes.x / uRes.y;
  vec2 uv = (vUv - 0.5) * vec2(asp, 1.0);
  float t = uTime * 0.04;
  vec2 p = uv * 1.5 + uMouse * 0.06;

  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 3.2 * q + vec2(1.7, 9.2) + t * 0.6), fbm(p + 3.2 * q + vec2(8.3, 2.8) - t * 0.4));
  float f = fbm(p + 3.4 * r);

  vec3 deep = vec3(0.035, 0.03, 0.12);
  vec3 violet = vec3(0.32, 0.14, 0.82);
  vec3 pink = vec3(0.98, 0.28, 0.66);
  vec3 cyan = vec3(0.10, 0.68, 0.98);

  vec3 col = deep;
  float dens = smoothstep(0.18, 0.95, f * f * 1.7 + r.x * 0.35);
  col = mix(col, violet, dens);
  col = mix(col, pink, smoothstep(0.35, 1.0, r.y) * dens * 0.9);
  col = mix(col, cyan, smoothstep(0.45, 1.0, length(q)) * 0.55 * dens);
  // jasná jádra mlhoviny a tmavé prachové pásy
  col += pink * pow(smoothstep(0.55, 1.0, f), 3.0) * 0.5;
  col *= 0.55 + 0.6 * smoothstep(0.1, 0.9, fbm(p * 2.3 + 9.0 * r));
  // vinětace
  col *= 1.0 - 0.55 * dot(uv * vec2(0.7, 1.0), uv * vec2(0.7, 1.0));
  outColor = vec4(col, 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
    throw new Error(gl.getShaderInfoLog(s) ?? "shader");
  return s;
}

type Star = {
  x: number;
  y: number;
  r: number;
  layer: number;
  ph: number;
  sp: number;
  hue: number;
};
type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  kind: 0 | 1 | 2 | 3; // 0 plamen lodi, 1 výbuch, 2 teplý prach komety, 3 ledový prach komety
  drag: number;
};
type Meteor = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  life: number;
  max: number;
};

// Recyklace částic: odumřelá částice se vrátí do zásobníku a příští výtrysk ji znovu použije.
function spawn(list: Spark[], free: Spark[], cap: number): Spark | null {
  if (list.length >= cap) return null;
  const s: Spark = free.pop() ?? { x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, size: 1, kind: 0, drag: 1.6 };
  list.push(s);
  return s;
}
function kill(list: Spark[], free: Spark[], i: number) {
  const s = list[i];
  list[i] = list[list.length - 1];
  list.pop();
  free.push(s);
}

// Předkreslená stopa padající hvězdy (vodorovně, hlava vpravo); ve smyčce se jen otočí a natáhne.
let streakSprite: HTMLCanvasElement | null = null;
function meteorStreak(): HTMLCanvasElement {
  if (streakSprite) return streakSprite;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 8;
  const g = c.getContext("2d");
  if (g) {
    const lg = g.createLinearGradient(256, 0, 0, 0);
    lg.addColorStop(0, "rgba(255,255,255,0.95)");
    lg.addColorStop(0.2, "rgba(160,200,255,0.5)");
    lg.addColorStop(1, "rgba(120,150,255,0)");
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(0, 4);
    g.lineTo(252, 1.6);
    g.arc(252, 4, 2.4, -Math.PI / 2, Math.PI / 2);
    g.lineTo(0, 4);
    g.fill();
  }
  streakSprite = c;
  return c;
}

const TAU = Math.PI * 2;

export function HeroSky({
  comet: withComet = true,
  ship: withShip = true,
}: { comet?: boolean; ship?: boolean } = {}) {
  const gl$ = useRef<HTMLCanvasElement>(null);
  const fx$ = useRef<HTMLCanvasElement>(null);
  const ship$ = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const glCv = gl$.current;
    const fxCv = fx$.current;
    const shipCv = ship$.current;
    const host = glCv?.parentElement;
    if (!glCv || !fxCv || !shipCv || !host) return;
    let reduced = prefersReducedMotion();
    const fine = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    let disposed = false;
    let raf = 0;
    let visible = true;

    // --- WebGL mlhovina ---
    // WebGL se zapne až po prvním vykreslení (idle), aby nebrzdil načtení stránky.
    let gl: WebGL2RenderingContext | null = null;
    let u: (n: string) => WebGLUniformLocation | null = () => null;
    let uTime: WebGLUniformLocation | null = null;
    let uMouse: WebGLUniformLocation | null = null;
    let glOk = false;
    const initGL = () => {
      if (disposed) return;
      const g = glCv.getContext("webgl2", {
        alpha: false,
        antialias: false,
        powerPreference: "low-power",
      });
      gl = g;
      if (g) {
        try {
          const prog = g.createProgram()!;
          g.attachShader(prog, compile(g, g.VERTEX_SHADER, VERT));
          g.attachShader(prog, compile(g, g.FRAGMENT_SHADER, FRAG));
          g.linkProgram(prog);
          if (!g.getProgramParameter(prog, g.LINK_STATUS))
            throw new Error("link");
          g.useProgram(prog);
          const buf = g.createBuffer();
          g.bindBuffer(g.ARRAY_BUFFER, buf);
          g.bufferData(
            g.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
            g.STATIC_DRAW,
          );
          const loc = g.getAttribLocation(prog, "aPos");
          g.enableVertexAttribArray(loc);
          g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
          u = (n) => g.getUniformLocation(prog, n);
          uTime = u("uTime");
          uMouse = u("uMouse");
          glOk = true;
          // mlhovina vznikla až po prvním měření: hned ji nastavit na skutečnou velikost
          if (W > 0) {
            resize(W, H);
            if (!raf) draw(performance.now());
          }
        } catch {
          setFallback(true);
        }
      } else {
        setFallback(true);
      }
    };
    const idleId: number | undefined = (
      window as Window & {
        requestIdleCallback?: (
          cb: () => void,
          o?: { timeout: number },
        ) => number;
      }
    ).requestIdleCallback
      ? (
          window as Window & {
            requestIdleCallback: (
              cb: () => void,
              o?: { timeout: number },
            ) => number;
          }
        ).requestIdleCallback(initGL, { timeout: 800 })
      : undefined;
    const idleTimer =
      idleId === undefined ? window.setTimeout(initGL, 120) : undefined;

    // --- 2D vrstva ---
    const ctx = fxCv.getContext("2d")!;
    const sctx = shipCv.getContext("2d")!; // loď a jiskry jsou nad obsahem stránky
    let W = 0,
      H = 0,
      dpr = 1;
    const resize = (w: number, h: number) => {
      W = Math.max(1, w);
      H = Math.max(1, h);
      dpr = Math.min(window.devicePixelRatio || 1, 1.25); // 2D vrstvy se mažou celé každý snímek
      fxCv.width = shipCv.width = Math.round(W * dpr);
      fxCv.height = shipCv.height = Math.round(H * dpr);
      if (gl && glOk) {
        const scale = 0.42; // mlhovina je hladká, stačí malé rozlišení
        glCv.width = Math.max(2, Math.round(W * scale));
        glCv.height = Math.max(2, Math.round(H * scale));
        gl.viewport(0, 0, glCv.width, glCv.height);
        gl.uniform2f(u("uRes"), glCv.width, glCv.height);
      }
    };
    // poloha hostitele pro přepočet kurzoru: měří se jednou a znovu až po scrollu nebo změně velikosti
    let hostRect: DOMRect | null = null;
    const hostBox = () => hostRect ?? (hostRect = host.getBoundingClientRect());
    const forgetRect = () => {
      hostRect = null;
    };

    // záře: jeden předkreslený sprite na barvu, kreslí se s globalAlpha
    const G_WHITE = glowSprite("255,255,255");
    const G_BLUE = glowSprite("188,214,255");
    const G_WARM = glowSprite("255,233,176");
    const G_FLAME = [glowSprite("120,150,255"), glowSprite("255,190,70"), glowSprite("255,246,210")];
    const G_PINK = glowSprite("255,150,200");
    const G_DUST_WARM = glowSprite("255,226,170");
    const G_DUST_COOL = glowSprite("200,228,255");
    const G_SHIP = glowSprite("150,170,255", 0.05);
    const G_COMET = glowSprite("150,200,255", 0.05);
    const STREAK = meteorStreak();

    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    // hvězdy seřazené podle barvy: fillStyle se mění jen třikrát za snímek
    const stars: Star[] = Array.from({ length: 150 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: i % 17 === 0 ? rnd(1.6, 2.4) : rnd(0.5, 1.3),
      layer: i % 3,
      ph: Math.random() * TAU,
      sp: rnd(0.6, 2.2),
      hue: Math.random() < 0.2 ? 210 : Math.random() < 0.3 ? 40 : 0,
    })).sort((a, b) => a.hue - b.hue);
    const sparks: Spark[] = [];
    const cdust: Spark[] = [];
    const free: Spark[] = [];
    const meteors: Meteor[] = [];
    let nextMeteor = 1.2;
    let comet: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      boost: number;
      seed: number;
    } | null = null;
    let nextComet = withComet ? 2 : Infinity;
    // stopa komety: kruhový buffer pozic hlavy za poslední chvíli (bez alokací ve smyčce)
    const TRAIL_LIFE = 1.6;
    const TRAIL_CAP = 512;
    const trX = new Float64Array(TRAIL_CAP);
    const trY = new Float64Array(TRAIL_CAP);
    const trT = new Float64Array(TRAIL_CAP);
    let trHead = 0; // index nejstaršího záznamu
    let trLen = 0;
    const trAt = (i: number) => (trHead + i) % TRAIL_CAP;
    const STREAKS = 36;
    const TRAIL_SEEDS = Array.from({ length: STREAKS }, () => Math.random());
    let posX = 0,
      posY = 0;
    // pozice na stopě ve stáří `age` (interpolace v historii pozic hlavy), výsledek v posX/posY
    const posAt = (age: number, sec: number, fx: number, fy: number) => {
      const target = sec - age;
      for (let i = trLen - 1; i > 0; i--) {
        const a = trAt(i - 1);
        if (trT[a] <= target) {
          const b = trAt(i);
          const f = (target - trT[a]) / Math.max(1e-6, trT[b] - trT[a]);
          posX = trX[a] + (trX[b] - trX[a]) * f;
          posY = trY[a] + (trY[b] - trY[a]) * f;
          return;
        }
      }
      if (trLen) {
        posX = trX[trHead];
        posY = trY[trHead];
      } else {
        posX = fx;
        posY = fy;
      }
    };
    const cometImg = new Image();
    let cometReady = false;
    cometImg.onload = () => {
      cometReady = true;
    };
    cometImg.src = COMET_SRC;

    // loď: poloha, rychlost, natočení a cíl
    const ship = { x: 0, y: 0, vx: 0, vy: 0, ang: 0, roll: 0, boost: 0 };
    let placed = false;
    const mouse = { x: 0, y: 0, inside: false, nx: 0, ny: 0, sx: 0, sy: 0 };
    const sprite = new Image();
    let spriteReady = false;
    sprite.onload = () => {
      spriteReady = true;
    };
    sprite.src = SHIP_SRC;

    const onMove = (e: PointerEvent) => {
      const r = hostBox();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.inside =
        mouse.x >= 0 &&
        mouse.y >= 0 &&
        mouse.x <= r.width &&
        mouse.y <= r.height;
      mouse.nx = (mouse.x / r.width) * 2 - 1;
      mouse.ny = (mouse.y / r.height) * 2 - 1;
      if (!raf) kick();
    };
    const onLeave = () => {
      mouse.inside = false;
    };
    const burst = (x: number, y: number, n: number, power: number) => {
      for (let i = 0; i < n; i++) {
        const s = spawn(sparks, free, 420);
        if (!s) break;
        const a = Math.random() * TAU,
          v = rnd(40, power);
        s.x = x;
        s.y = y;
        s.vx = Math.cos(a) * v;
        s.vy = Math.sin(a) * v;
        s.life = 0;
        s.max = rnd(0.5, 1.1);
        s.size = rnd(1.5, 3.2);
        s.kind = 1;
        s.drag = 1.6;
      }
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("a,button,input,[role=button]"))
        return;
      const r = hostBox();
      const x = e.clientX - r.left,
        y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) return;
      if (comet && Math.hypot(x - comet.x, y - comet.y) < 140) {
        // kliknutí na kometu: sprška ledových jisker a kometa na chvíli přidá
        comet.boost = 1.6;
        for (let i = 0; i < 42; i++) {
          const d = spawn(cdust, free, 420);
          if (!d) break;
          const a = Math.random() * TAU,
            v = rnd(60, 420);
          d.x = comet.x;
          d.y = comet.y;
          d.vx = Math.cos(a) * v;
          d.vy = Math.sin(a) * v;
          d.life = 0;
          d.max = rnd(0.7, 1.6);
          d.size = rnd(1.6, 3.6);
          d.kind = Math.random() < 0.35 ? 2 : 3;
          d.drag = 0.9;
        }
        if (!raf) kick();
        return;
      }
      if (!withShip) return;
      const dx = x - ship.x,
        dy = y - ship.y;
      const d = Math.hypot(dx, dy) || 1;
      ship.vx += (dx / d) * 900;
      ship.vy += (dy / d) * 900;
      ship.boost = 1;
      burst(ship.x, ship.y, 36, 360);
      if (!raf) kick();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("scroll", forgetRect, { passive: true, capture: true });
    host.addEventListener("pointerleave", onLeave);

    // záře z předkresleného spritu: střed (x, y), poloměr r, průhlednost a
    const glow = (c: CanvasRenderingContext2D, img: HTMLCanvasElement, x: number, y: number, r: number, a: number) => {
      if (a <= 0.01) return;
      c.globalAlpha = a > 1 ? 1 : a;
      c.drawImage(img, x - r, y - r, r * 2, r * 2);
    };

    let emitAcc = 0; // zlomek částice plamene přenesený do dalšího snímku
    let lastT = performance.now();
    const t0 = lastT;
    const draw = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000));
      lastT = now;
      const sec = (now - t0) / 1000;

      // plynulé sledování kurzoru pro paralaxu
      mouse.sx += (mouse.nx - mouse.sx) * Math.min(1, dt * 3);
      mouse.sy += (mouse.ny - mouse.sy) * Math.min(1, dt * 3);

      if (gl && glOk) {
        gl.uniform1f(uTime, reduced ? 14 : sec);
        gl.uniform2f(uMouse, mouse.sx, mouse.sy);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sctx.globalAlpha = 1;
      sctx.clearRect(0, 0, W, H);

      // hvězdy ve třech hloubkách: dál = pomalejší a méně citlivé na kurzor; velké mají měkkou záři a paprsky
      let hue = -1;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const depth = 0.25 + s.layer * 0.35;
        const drift = reduced ? 0 : sec * (2 + s.layer * 3);
        const x = (((s.x * W - drift - mouse.sx * 24 * depth) % W) + W) % W;
        const y = s.y * H - mouse.sy * 16 * depth;
        const tw = reduced ? 0.8 : 0.55 + 0.45 * Math.sin(sec * s.sp + s.ph);
        if (s.hue !== hue) {
          hue = s.hue;
          ctx.fillStyle = hue === 210 ? "#bcd6ff" : hue === 40 ? "#ffe9b0" : "#ffffff";
        }
        const size = s.r * (0.7 + depth * 0.5) * 2;
        if (s.r > 1.5) {
          glow(ctx, hue === 210 ? G_BLUE : hue === 40 ? G_WARM : G_WHITE, x, y, s.r * 6, tw * 0.55);
          // paprsky u největších hvězd: při záblesku se protáhnou
          const ray = s.r * (3 + 2.2 * tw);
          ctx.globalAlpha = tw * 0.4;
          ctx.fillRect(x - ray, y - 0.4, ray * 2, 0.8);
          ctx.fillRect(x - 0.4, y - ray, 0.8, ray * 2);
        }
        ctx.globalAlpha = tw * (0.45 + depth * 0.5);
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;

      if (!reduced) {
        // --- padající hvězdy ---
        nextMeteor -= dt;
        if (nextMeteor <= 0) {
          nextMeteor = rnd(2.5, 7);
          const a = rnd(0.35, 0.7);
          const v = rnd(700, 1100);
          meteors.push({
            x: rnd(-0.1, 0.8) * W,
            y: rnd(-40, 0.3 * H),
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            len: rnd(160, 340),
            life: 0,
            max: rnd(0.7, 1.2),
          });
        }
        ctx.globalCompositeOperation = "lighter";
        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          m.life += dt;
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.life > m.max) {
            meteors[i] = meteors[meteors.length - 1];
            meteors.pop();
            continue;
          }
          const k = Math.sin((m.life / m.max) * Math.PI);
          const n = Math.hypot(m.vx, m.vy) || 1;
          const cx = m.vx / n,
            cy = m.vy / n;
          // stopa: předkreslený pruh otočený po směru letu
          ctx.setTransform(dpr * cx, dpr * cy, -dpr * cy, dpr * cx, dpr * m.x, dpr * m.y);
          ctx.globalAlpha = k;
          ctx.drawImage(STREAK, -m.len, -2.2, m.len, 4.4);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          glow(ctx, G_WHITE, m.x, m.y, 9, k);
        }

        // --- kometa z Blenderu: prolétá z pravého horního rohu doleva dolů, u kurzoru zrychlí ---
        nextComet -= dt;
        if (!comet && nextComet <= 0 && cometReady) {
          comet = {
            x: W + 260,
            y: rnd(0.05, 0.1) * H,
            vx: -rnd(75, 100),
            vy: rnd(7, 13),
            boost: 0,
            seed: Math.random() * 100,
          };
          nextComet = rnd(24, 38);
        }
        if (comet) {
          const near =
            mouse.inside &&
            fine &&
            Math.hypot(mouse.x - comet.x, mouse.y - comet.y) < 260;
          comet.boost +=
            ((near ? 1 : 0) - comet.boost) * Math.min(1, dt * (near ? 3 : 0.8));
          const speed = 1 + 1.7 * comet.boost;
          comet.x += comet.vx * speed * dt;
          comet.y += comet.vy * speed * dt;
          if (comet.x < -420 || comet.y > H + 300) {
            comet = null;
            trLen = 0;
            trHead = 0;
          } else {
            const scale =
              Math.min(1.05, Math.max(0.55, W / 1300)) *
              (1 + 0.07 * Math.min(1, comet.boost));
            // paralaxa: kometa je daleko, kurzor ji posouvá jen jemně
            const px = comet.x + mouse.sx * 18;
            const py = comet.y + mouse.sy * 12;
            const frame = Math.floor((sec * 14) % COMET_FRAMES);
            const size = COMET_S * scale;
            // směr letu (aktuální rychlost včetně zrychlení u kurzoru)
            const vxN = comet.vx * speed,
              vyN = comet.vy * speed;
            const vLen = Math.hypot(vxN, vyN) || 1;
            const ux = vxN / vLen,
              uy = vyN / vLen;
            // sprite je zrcadlený a jádro leží v bodě COMET_HEAD; otočíme ho kolem jádra tak,
            // aby ohon (v obrázku mířil doprava nahoru) vždy mířil přesně proti směru letu
            const angle = Math.atan2(-uy, -ux) - Math.atan2(-0.62, 0.78);
            const hx = COMET_HEAD.x * size,
              hy = COMET_HEAD.y * size;
            // animovaná stopa: pamatujeme si, kde hlava byla, a kreslíme pás od hlavy dozadu
            // (zužuje se, bliká a postupně hasne), takže vždy sleduje skutečnou dráhu komety
            if (trLen === TRAIL_CAP) {
              trHead = (trHead + 1) % TRAIL_CAP;
              trLen--;
            }
            const slot = trAt(trLen);
            trX[slot] = px;
            trY[slot] = py;
            trT[slot] = sec;
            trLen++;
            while (trLen && sec - trT[trHead] > TRAIL_LIFE) {
              trHead = (trHead + 1) % TRAIL_CAP;
              trLen--;
            }
            ctx.globalCompositeOperation = "lighter";
            ctx.lineCap = "round";
            // tok částic: každá proudí od hlavy dozadu po stopě a pořád se pohybuje
            // (věk se stále mění), boční chvění je malé a jiné u každé částice
            for (let k = 0; k < STREAKS; k++) {
              const uu = (sec * 0.55 + TRAIL_SEEDS[k]) % 1; // 0 u hlavy, 1 na konci
              const age = uu * TRAIL_LIFE;
              const age2 = Math.min(TRAIL_LIFE, age + 0.06); // krátká úsečka = pohyb
              posAt(age, sec, px, py);
              const p0x = posX,
                p0y = posY;
              posAt(age2, sec, px, py);
              const nx = -(posY - p0y),
                ny = posX - p0x;
              const nl = Math.hypot(nx, ny) || 1;
              const wob =
                Math.sin(sec * (3 + k * 0.13) + k) * (4 + 10 * uu) * scale;
              const ox = (nx / nl) * wob,
                oy = (ny / nl) * wob;
              const fade =
                Math.pow(1 - uu, 1.4) * (0.7 + 0.3 * Math.sin(sec * 11 + k));
              ctx.strokeStyle = k % 3 === 0 ? "rgb(255,236,190)" : "rgb(190,220,255)";
              ctx.globalAlpha = 0.7 * fade;
              ctx.lineWidth = (1.2 + 2.2 * (1 - uu)) * scale;
              ctx.beginPath();
              ctx.moveTo(p0x + ox, p0y + oy);
              ctx.lineTo(posX + ox, posY + oy);
              ctx.stroke();
            }
            const fadeIn = Math.max(0, Math.min(
              1,
              (W + 260 - comet.x) / 160,
              (comet.x + 420) / 200,
            ));
            // měkké halo místo shadowBlur (ten se počítá znovu v každém snímku)
            glow(ctx, G_COMET, px, py, 90 * scale, 0.55 * fadeIn);
            ctx.globalCompositeOperation = "source-over";
            ctx.globalAlpha = fadeIn;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(angle);
            ctx.scale(-1, 1);
            ctx.drawImage(
              cometImg,
              frame * COMET_S,
              0,
              COMET_S,
              COMET_S,
              -hx,
              -hy,
              size,
              size,
            );
            ctx.restore();
            ctx.globalAlpha = 1;
            // občas z komety odletí padající hvězda
            if (Math.random() < dt * 0.35)
              nextMeteor = Math.min(nextMeteor, 0.05);
          }
        }
        ctx.globalCompositeOperation = "lighter";
        for (let i = cdust.length - 1; i >= 0; i--) {
          const d = cdust[i];
          d.life += dt;
          if (d.life >= d.max) {
            kill(cdust, free, i);
            continue;
          }
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.vx *= 1 - dt * d.drag;
          d.vy *= 1 - dt * d.drag;
          const k = 1 - d.life / d.max;
          glow(ctx, d.kind === 2 ? G_DUST_WARM : G_DUST_COOL, d.x, d.y, d.size * 3, 0.85 * k);
        }
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
      }

      // --- loď ---
      if (!placed) {
        ship.x = W * 0.2;
        ship.y = H * 0.7;
        placed = true;
      }
      let tx: number, ty: number;
      if (mouse.inside && fine) {
        tx = mouse.x;
        ty = mouse.y;
      } else {
        // volná plavba: široká osmička přes celou scénu
        tx = W * (0.5 + 0.36 * Math.sin(sec * 0.23));
        ty = H * (0.5 + 0.3 * Math.sin(sec * 0.37 + 1));
      }
      if (!reduced && withShip) {
        const k = mouse.inside && fine ? 7 : 3.2;
        ship.vx += ((tx - ship.x) * k - ship.vx * 3.1) * dt;
        ship.vy += ((ty - ship.y) * k - ship.vy * 3.1) * dt;
        const sp = Math.hypot(ship.vx, ship.vy);
        const maxSp = 760;
        if (sp > maxSp) {
          ship.vx *= maxSp / sp;
          ship.vy *= maxSp / sp;
        }
        ship.x += ship.vx * dt;
        ship.y += ship.vy * dt;
        // míří po směru letu; při zastavení se vyrovná mírně nahoru doprava
        const targetAng = sp > 40 ? Math.atan2(ship.vy, ship.vx) : -0.15;
        const da = ((targetAng - ship.ang + Math.PI * 3) % TAU) - Math.PI;
        ship.roll += (da * 0.9 - ship.roll) * Math.min(1, dt * 6);
        ship.ang += da * Math.min(1, dt * (sp > 40 ? 7 : 2));
        ship.boost = Math.max(0, ship.boost - dt * 1.6);

        // jiskry a plamen za lodí: počet podle času (stejně hustý plamen při 60 i 144 Hz)
        const tailX = ship.x - Math.cos(ship.ang) * 70,
          tailY = ship.y - Math.sin(ship.ang) * 70;
        emitAcc += (sp > 120 ? 180 : 60) * dt;
        while (emitAcc >= 1) {
          emitAcc -= 1;
          const s = spawn(sparks, free, 420);
          if (!s) break;
          const back = ship.ang + Math.PI + rnd(-0.28, 0.28);
          const v = rnd(70, 190) + sp * 0.15;
          s.x = tailX;
          s.y = tailY;
          s.vx = Math.cos(back) * v;
          s.vy = Math.sin(back) * v;
          s.life = 0;
          s.max = rnd(0.45, 0.95);
          s.size = rnd(1.4, 3.6);
          s.kind = 0;
          s.drag = 1.6;
        }
        if (emitAcc > 1) emitAcc = 0;
      }
      sctx.globalCompositeOperation = "lighter";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.max) {
          kill(sparks, free, i);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 1 - dt * s.drag;
        s.vy *= 1 - dt * s.drag;
        const k = 1 - s.life / s.max;
        // plamen přechází z bílé přes žlutou a oranžovou do modré
        const img =
          s.kind === 0
            ? G_FLAME[k > 0.7 ? 2 : k > 0.4 ? 1 : 0]
            : k > 0.5
              ? G_WHITE
              : G_PINK;
        glow(sctx, img, s.x, s.y, s.size * (0.6 + k * 1.8) * 2.2, 0.85 * k);
      }
      sctx.globalCompositeOperation = "source-over";
      sctx.globalAlpha = 1;

      if (spriteReady && withShip) {
        // na telefonu je loď menší, aby nezakrývala text a tlačítka hero
        const scale = (W < 640 ? 0.26 : 0.4) + ship.boost * 0.05;
        const frame = Math.floor((reduced ? 0 : sec * 24) % SHIP_FRAMES);
        // halo pod lodí (místo shadowBlur, který se přepočítává v každém snímku); při výtrysku zesílí
        sctx.globalCompositeOperation = "lighter";
        glow(sctx, G_SHIP, ship.x, ship.y, SHIP_W * scale * 0.6, 0.4 + ship.boost * 0.35);
        sctx.globalCompositeOperation = "source-over";
        sctx.globalAlpha = 1;
        sctx.save();
        sctx.translate(ship.x, ship.y);
        sctx.rotate(ship.ang);
        // příčný náklon do zatáčky jako mírné zploštění výšky
        sctx.scale(1, 1 - Math.min(0.14, Math.abs(ship.roll) * 0.12));
        sctx.drawImage(
          sprite,
          frame * SHIP_W,
          0,
          SHIP_W,
          SHIP_H,
          -SHIP_W * scale * 0.42,
          -SHIP_H * scale * 0.5,
          SHIP_W * scale,
          SHIP_H * scale,
        );
        sctx.restore();
      }

      if (visible && !reduced && !document.hidden) raf = requestAnimationFrame(draw);
      else raf = 0;
    };
    function kick() {
      if (!raf && visible && !disposed && !reduced && !document.hidden) {
        lastT = performance.now();
        raf = requestAnimationFrame(draw);
      }
    }

    const ro = new ResizeObserver((entries) => {
      const e = entries[entries.length - 1];
      resize(e.contentRect.width, e.contentRect.height);
      forgetRect();
      if (reduced || !visible) draw(performance.now());
      kick();
    });
    ro.observe(host);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      kick();
    });
    io.observe(host);
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else kick();
    };
    document.addEventListener("visibilitychange", onVisibility);
    // přepínač „Animace“ nebo systémová preference za běhu: zastavit na klidném snímku, nebo znovu rozběhnout
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => {
      const next = prefersReducedMotion();
      if (next === reduced) return;
      reduced = next;
      if (reduced) {
        cancelAnimationFrame(raf);
        raf = 0;
        draw(performance.now());
      } else kick();
    };
    media.addEventListener("change", onMotion);
    const mo = new MutationObserver(onMotion);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      if (idleId !== undefined)
        (
          window as Window & { cancelIdleCallback?: (id: number) => void }
        ).cancelIdleCallback?.(idleId);
      if (idleTimer !== undefined) window.clearTimeout(idleTimer);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      media.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", forgetRect, { capture: true });
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [withComet, withShip]);

  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 select-none overflow-hidden"
      >
        {fallback && <Nebula className="absolute inset-0 h-full" />}
        <canvas
          ref={gl$}
          className="absolute inset-0 h-full w-full"
          style={{ display: fallback ? "none" : undefined }}
        />
        <canvas ref={fx$} className="absolute inset-0 h-full w-full" />
      </div>
      <canvas
        ref={ship$}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 h-full w-full select-none"
      />
    </>
  );
}
