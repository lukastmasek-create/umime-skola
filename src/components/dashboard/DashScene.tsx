"use client";

import { useEffect, useRef } from "react";

// Živá vrstva nad pixelovou noční scénou uvítacího banneru nástěnky: blikající hvězdy a padající hvězdy,
// stoupající jiskry z ohně, třpyt a mlha u vodního sloupu, světlušky, netopýři, písmena a čísla
// („znalosti“) stoupající od hradu a mince s XP od robota. Levá strana s nadpisem zůstává klidná.
// Čistě dekorativní canvas (aria-hidden, bez událostí), nízké rozlišení zvětšené bez vyhlazení.
// Pauza mimo obrazovku i ve skryté záložce; respektuje systémové omezení pohybu i data-motion="off".

const PX = 2; // jeden logický „pixel“ vrstvy = 2 CSS pixely
const S = 2; // zadní buffer v dvojnásobném rozlišení (půl-pixelové detaily, méně kostičkovaný vzhled)
const FRAME_INTERVAL = 1000 / 30 - 1; // Allow for small variations in frame timing.
const GLOW_SIZE = 40;
const INK = "#0b1230";
const SUBJECT = ["#ffc933", "#ff8a6b", "#9fd0ff", "#7cf0d0", "#b49cff", "#ff9fb2"];

const FONT: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "π": ["00000", "11111", "01010", "01010", "01010", "01010", "10011"],
  "Σ": ["11111", "10000", "01000", "00100", "01000", "10000", "11111"],
  "√": ["00011", "00010", "00010", "00010", "10100", "01000", "00100"],
  "★": ["00100", "00100", "11111", "01110", "01110", "10001", "10001"],
};
const GLYPHS = Object.keys(FONT);

const BAT_UP = ["1100000011", "0110000110", "0011001100", "0001111000", "0000110000"];
const BAT_DN = ["0000110000", "0001111000", "0111111110", "1100110011", "1000000001"];

type Star = { x: number; y: number; ph: number; sp: number; big: boolean };
type Shoot = { x: number; y: number; vx: number; vy: number; life: number };
type Ember = { x: number; y: number; vx: number; vy: number; life: number; max: number };
type Mote = { x: number; y: number; vx: number; vy: number; life: number; max: number; g: string; col: string; ph: number; sc: number };
type Coin = { x: number; y: number; vx: number; vy: number; life: number; max: number; ph: number };
type Fly = { x: number; y: number; ang: number; sp: number; ph: number; tw: number };
type Bat = { x: number; y: number; vx: number; ph: number };
type Wisp = { x: number; y: number; w: number; sp: number };

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

function makeGlow(color: string) {
  const glow = document.createElement("canvas");
  glow.width = glow.height = GLOW_SIZE;
  const ctx = glow.getContext("2d");
  if (!ctx) return glow;
  const radius = GLOW_SIZE / 2;
  const gradient = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "transparent");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, GLOW_SIZE, GLOW_SIZE);
  return glow;
}

function makeMist() {
  const mist = document.createElement("canvas");
  mist.width = 80;
  mist.height = 9;
  const ctx = mist.getContext("2d");
  if (!ctx) return mist;
  ctx.fillStyle = "#b8a8ff";
  for (let x = 0; x < mist.width; x++) {
    const h = Math.round(Math.sin(x / (mist.width - 1) * Math.PI) * 3 + Math.sin(x * 0.4) * 0.75);
    ctx.fillRect(x, 4 - h, 1, h * 2 + 1);
  }
  return mist;
}

export function DashScene() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;
    const glows = [makeGlow("rgba(159, 208, 255, .16)"), makeGlow("rgba(255, 201, 51, .16)")];
    const mist = makeMist();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motionOff = () => mq.matches || document.documentElement.dataset.motion === "off";

    let W = 0;
    let H = 0;
    let raf = 0;
    let last = 0;
    let t = 0;
    let visible = false;
    let running = false;
    let narrow = false;

    const stars: Star[] = [];
    const shoots: Shoot[] = [];
    const embers: Ember[] = [];
    const motes: Mote[] = [];
    const coins: Coin[] = [];
    const flies: Fly[] = [];
    const bats: Bat[] = [];
    const wisps: Wisp[] = [];
    let shootTimer = 3;
    let batTimer = 5;
    let moteTimer = 1;
    let coinTimer = 3;
    let emberTimer = 0;
    const mouse = { x: -999, y: -999 };
    let pointer: { x: number; y: number } | null = null;
    let pointerBounds: DOMRect | null = null;

    const px = (x: number, y: number, w = 1, h = 1) => ctx.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, w, h);
    // kotvy scény (podíl šířky/výšky banneru) odpovídají DashHeroScene
    const fx = {
      fire: () => ({ x: W * 0.81, y: H * 0.78 }),
      fountain: () => W * 0.575,
      castle: () => ({ x0: W * 0.72, x1: W * 0.9, y: H * 0.5 }),
      robot: () => ({ x: W * 0.765, y: H * 0.7 }),
      ground: () => H * 0.88,
    };

    function sprite(rows: string[], x: number, y: number, col: string) {
      ctx!.fillStyle = col;
      rows.forEach((r, j) => {
        for (let i = 0; i < r.length; i++) if (r[i] === "1") px(x + i, y + j);
      });
    }

    function glyph(g: string, x: number, y: number, col: string, sc: number) {
      const rows = FONT[g];
      ctx!.fillStyle = INK;
      rows.forEach((r, j) => {
        for (let i = 0; i < 5; i++) if (r[i] === "1") px(x + i * sc + 1, y + j * sc + 1, sc, sc);
      });
      ctx!.fillStyle = col;
      rows.forEach((r, j) => {
        for (let i = 0; i < 5; i++) if (r[i] === "1") px(x + i * sc, y + j * sc, sc, sc);
      });
    }

    function seed() {
      stars.length = 0;
      const sn = Math.min(narrow ? 48 : 128, Math.round(W * H / 520));
      for (let i = 0; i < sn; i++) {
        // hvězdy hlavně v horní části oblohy, vlevo řidčeji
        const x = rnd(0, W);
        if (x < W * 0.4 && Math.random() < 0.55) continue;
        stars.push({ x, y: rnd(0, H * 0.62), ph: rnd(0, 6.28), sp: rnd(0.8, 2.6), big: x > W * 0.45 && Math.random() < 0.12 });
      }
      wisps.length = 0;
      for (let i = 0; i < (narrow ? 2 : 4); i++) wisps.push({ x: rnd(0, W), y: rnd(H * 0.12, H * 0.5), w: Math.round(rnd(40, 80)), sp: rnd(0.8, 1.8) });
      flies.length = 0;
      const fn = narrow ? 8 : 16;
      for (let i = 0; i < fn; i++) flies.push({ x: rnd(W * 0.45, W), y: rnd(H * 0.55, H * 0.9), ang: rnd(0, 6.28), sp: rnd(2, 5), ph: rnd(0, 6.28), tw: rnd(1.5, 3.2) });
      shoots.length = embers.length = motes.length = coins.length = bats.length = 0;
    }

    function resize() {
      pointerBounds = null;
      const { clientWidth, clientHeight } = canvas!;
      const width = Math.max(1, Math.ceil(clientWidth / PX));
      const height = Math.max(1, Math.ceil(clientHeight / PX));
      if (W === width && H === height) return;
      narrow = clientWidth < 640;
      W = width;
      H = height;
      canvas!.width = W * S;
      canvas!.height = H * S;
      ctx!.setTransform(S, 0, 0, S, 0, 0);
      ctx!.imageSmoothingEnabled = false;
      seed();
    }

    function spawnMote() {
      const c = fx.castle();
      motes.push({
        x: rnd(c.x0, c.x1), y: c.y + rnd(0, H * 0.25),
        vx: rnd(-7, 3), vy: rnd(-12, -6), life: 0, max: rnd(5, 8),
        g: pick(GLYPHS), col: pick(SUBJECT), ph: rnd(0, 6.28), sc: Math.random() < 0.35 ? 3 : 2,
      });
    }

    function spawnCoin() {
      const r = fx.robot();
      coins.push({ x: r.x, y: r.y, vx: rnd(-6, -1), vy: rnd(-16, -10), life: 0, max: rnd(2.6, 3.6), ph: rnd(0, 6.28) });
    }

    function star4(x: number, y: number, r: number, col: string, a: number) {
      ctx!.globalAlpha = a;
      ctx!.fillStyle = col;
      px(x, y);
      for (let i = 1; i <= r; i++) { px(x + i, y); px(x - i, y); px(x, y + i); px(x, y - i); }
      ctx!.globalAlpha = 1;
    }

    function drawCoin(c: Coin) {
      const a = Math.max(0, Math.min(1, c.life / 0.3, (c.max - c.life) / 0.8));
      const hw = Math.max(1, Math.round(Math.abs(Math.cos(c.ph + c.life * 6)) * 2.4));
      ctx!.globalAlpha = a;
      ctx!.fillStyle = INK;
      px(c.x - hw - 1, c.y - 3, hw * 2 + 2, 7);
      ctx!.fillStyle = "#ffc933";
      px(c.x - hw, c.y - 3, hw * 2, 7);
      ctx!.fillStyle = "#fff0a0";
      px(c.x - hw, c.y - 2, Math.max(1, hw - 1), 3);
      ctx!.globalAlpha = 1;
    }

    // Čtecí zóna (levá strana s nadpisem): glyfy tam slábnou na minimum.
    const calm = (x: number, y = 0) => (narrow ? (y < H * 0.5 ? 1 : 0.12) : Math.min(1, Math.max(0, (x / W - 0.42) / 0.2)));

    function update(dt: number) {
      t += dt;

      for (const w of wisps) {
        w.x += w.sp * dt;
        if (w.x - w.w > W) { w.x = -w.w; w.y = rnd(H * 0.12, H * 0.5); }
      }

      shootTimer -= dt;
      if (shootTimer <= 0 && shoots.length < 2) {
        shoots.push({ x: rnd(W * 0.5, W * 0.95), y: rnd(2, H * 0.3), vx: rnd(-70, -48), vy: rnd(22, 34), life: 0 });
        shootTimer = rnd(5, 11);
      }
      for (let i = shoots.length - 1; i >= 0; i--) {
        const s = shoots[i];
        s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.life > 1.1 || s.x < -10 || s.y > H) shoots.splice(i, 1);
      }

      emberTimer -= dt;
      if (emberTimer <= 0 && embers.length < 26) {
        const f = fx.fire();
        embers.push({ x: f.x + rnd(-2, 2), y: f.y, vx: rnd(-2, 4), vy: rnd(-16, -7), life: 0, max: rnd(1.2, 2.6) });
        emberTimer = rnd(0.08, 0.2);
      }
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.life += dt; e.x += (e.vx + Math.sin(t * 5 + e.max * 9) * 3) * dt; e.y += e.vy * dt;
        if (e.life > e.max) embers.splice(i, 1);
      }

      moteTimer -= dt;
      if (moteTimer <= 0 && motes.length < (narrow ? 4 : 8)) { spawnMote(); moteTimer = rnd(0.9, 1.9); }
      for (let i = motes.length - 1; i >= 0; i--) {
        const m = motes[i];
        m.life += dt;
        m.x += (m.vx + Math.sin(t * 1.4 + m.ph) * 3) * dt;
        m.y += m.vy * dt;
        const dx = m.x - mouse.x / PX, dy = m.y - mouse.y / PX, d2 = dx * dx + dy * dy;
        if (d2 < 700) { const f = (1 - d2 / 700) * 3; m.x += dx * f * dt; m.y += dy * f * dt; }
        if (m.life > m.max || m.y < -8) motes.splice(i, 1);
      }

      coinTimer -= dt;
      if (coinTimer <= 0 && coins.length < 2) { spawnCoin(); coinTimer = rnd(3.5, 6.5); }
      for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i];
        c.life += dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 22 * dt;
        if (c.life > c.max) coins.splice(i, 1);
      }

      for (const f of flies) {
        f.ang += Math.sin(t * 0.7 + f.ph) * 2.2 * dt;
        f.x += Math.cos(f.ang) * f.sp * dt;
        f.y += Math.sin(f.ang) * f.sp * dt * 0.7;
        const g = fx.ground();
        if (f.x < W * 0.4) f.x = W + 2; if (f.x > W + 4) f.x = W * 0.42;
        if (f.y < H * 0.5) f.y = H * 0.5; if (f.y > g) f.y = g;
      }

      batTimer -= dt;
      if (batTimer <= 0 && bats.length < 2) {
        bats.push({ x: -8, y: rnd(H * 0.1, H * 0.4), vx: rnd(18, 26), ph: rnd(0, 6) });
        batTimer = rnd(12, 22);
      }
      for (let i = bats.length - 1; i >= 0; i--) {
        const b = bats[i];
        b.x += b.vx * dt; b.y += Math.sin(t * 2 + b.ph) * 8 * dt;
        if (b.x > W + 10) bats.splice(i, 1);
      }
    }

    function draw() {
      ctx!.clearRect(0, 0, W, H);

      // Reuse the glow textures as the lights drift.
      for (let i = 0; i < (narrow ? 3 : 7); i++) {
        const k = (t * 0.02 + i / 7) % 1;
        const bx = W * (0.5 + 0.48 * ((i * 0.37) % 1)) + Math.sin(t * 0.4 + i) * 6;
        const by = H * (1.05 - k * 1.1);
        const rad = 10 + (i % 3) * 5;
        ctx!.drawImage(glows[i % 2], bx - rad, by - rad, rad * 2, rad * 2);
      }

      // hvězdy
      for (const s of stars) {
        const tw = Math.sin(t * s.sp + s.ph) * 0.5 + 0.5;
        if (s.big) {
          if (tw > 0.35) star4(s.x, s.y, tw > 0.8 ? 3 : 2, "#fff6c8", tw);
        } else {
          ctx!.globalAlpha = 0.25 + tw * 0.65;
          ctx!.fillStyle = tw > 0.85 ? "#ffffff" : "#bcd0ff";
          px(s.x, s.y);
        }
      }
      ctx!.globalAlpha = 1;

      // noční mlžné pásy
      for (const w of wisps) {
        ctx!.globalAlpha = 0.07 * (0.4 + calm(w.x + w.w / 2) * 0.6);
        ctx!.drawImage(mist, Math.round(w.x), Math.round(w.y) - 4, w.w, mist.height);
      }
      ctx!.globalAlpha = 1;

      // padající hvězdy
      for (const s of shoots) {
        const a = Math.max(0, 1 - s.life / 1.1);
        for (let i = 0; i < 14; i++) {
          ctx!.globalAlpha = a * (1 - i / 14);
          ctx!.fillStyle = i < 2 ? "#ffffff" : "#9fd0ff";
          px(s.x - (s.vx / 70) * i * 1.6, s.y - (s.vy / 70) * i * 1.6);
        }
      }
      ctx!.globalAlpha = 1;

      // netopýři přes měsíc a hrad
      for (const b of bats) sprite(Math.floor(t * 6 + b.ph) % 2 ? BAT_UP : BAT_DN, b.x, b.y, INK);

      // třpyt a mlha u vodního sloupu
      const fxp = fx.fountain();
      const gy = fx.ground();
      for (let i = 0; i < 18; i++) {
        const k = (t * 0.9 + i / 18) % 1;
        ctx!.globalAlpha = 0.25 + (i % 3) * 0.12;
        ctx!.fillStyle = "#e4f3ff";
        px(fxp + Math.sin(i * 7.3) * 2, H * 0.16 + k * (gy - H * 0.2), 1, 2);
      }
      for (let i = 0; i < 14; i++) {
        const k = (t * 0.6 + i / 14) % 1;
        ctx!.globalAlpha = (1 - k) * 0.55;
        ctx!.fillStyle = "#cfe8ff";
        px(fxp + Math.sin(i * 12.9) * (6 + k * 8), gy - 2 - k * 10, 2, 1);
      }
      ctx!.globalAlpha = 1;

      // jiskry z ohně: žlutá → oranžová → červená → tmavý kouř
      for (const e of embers) {
        const k = e.life / e.max;
        ctx!.globalAlpha = Math.min(1, (1 - k) * 1.6);
        ctx!.fillStyle = k < 0.3 ? "#ffe08b" : k < 0.6 ? "#ff8a6b" : k < 0.85 ? "#e5484d" : "#6b5a7a";
        px(e.x, e.y, k < 0.4 ? 2 : 1, k < 0.4 ? 2 : 1);
      }
      const f = fx.fire();
      ctx!.globalAlpha = 0.12 + Math.sin(t * 9) * 0.04;
      ctx!.fillStyle = "#ffb050";
      for (let r = 14; r > 4; r -= 3) px(f.x - r, f.y - r * 0.4, r * 2, r * 0.8 + 3);
      ctx!.globalAlpha = 1;

      // písmena a čísla od hradu
      for (const m of motes) {
        const a = Math.min(1, m.life / 1, (m.max - m.life) / 1.6) * calm(m.x, m.y);
        if (a <= 0.02) continue;
        ctx!.globalAlpha = a;
        glyph(m.g, m.x, m.y, m.col, m.sc);
        if (Math.floor(t * 6 + m.ph) % 8 === 0) star4(m.x - 2, m.y - 2, 1, "#ffffff", a);
      }
      ctx!.globalAlpha = 1;

      for (const c of coins) drawCoin(c);

      // světlušky
      for (const fl of flies) {
        const tw = Math.sin(t * fl.tw + fl.ph) * 0.5 + 0.5;
        ctx!.globalAlpha = (0.2 + tw * 0.15) * calm(fl.x);
        ctx!.fillStyle = "#e9ff8a";
        px(fl.x - 1, fl.y, 3, 1); px(fl.x, fl.y - 1, 1, 3);
        ctx!.globalAlpha = (0.4 + tw * 0.6) * calm(fl.x);
        ctx!.fillStyle = tw > 0.7 ? "#ffffff" : "#f6ff9a";
        px(fl.x, fl.y);
      }
      ctx!.globalAlpha = 1;
    }

    function frame(now: number) {
      if (!running) return;
      const elapsed = now - last;
      if (elapsed >= FRAME_INTERVAL) {
        last = now;
        if (pointer) {
          const r = pointerBounds ??= host!.getBoundingClientRect();
          mouse.x = pointer.x - r.left;
          mouse.y = pointer.y - r.top;
          pointer = null;
        }
        update(Math.min(0.05, elapsed / 1000));
        draw();
      }
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (running || !visible || document.hidden || motionOff()) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      onLeave();
    }
    function sync() {
      if (motionOff()) { stop(); ctx!.clearRect(0, 0, W, H); } else start();
    }

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); });
    io.observe(host);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    const onMove = (e: PointerEvent) => {
      if (running && e.pointerType === "mouse") pointer = { x: e.clientX, y: e.clientY };
    };
    const onLeave = () => { pointer = null; pointerBounds = null; mouse.x = -999; mouse.y = -999; };
    const onScroll = () => { pointerBounds = null; };
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    mq.addEventListener("change", sync);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("scroll", onScroll, { passive: true });
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);

    resize();
    sync();

    return () => {
      stop();
      io.disconnect(); ro.disconnect(); mo.disconnect();
      mq.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("scroll", onScroll);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} className="dash-hero-fx" aria-hidden="true" />;
}
