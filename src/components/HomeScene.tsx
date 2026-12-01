"use client";

import { useEffect, useRef } from "react";

// Živá pixelová vrstva úvodní scény: oblaka, okvětní lístky z rozkvetlých větví, písmena a čísla
// („znalosti“), které stoupají od hradu, točící se mince s XP, světlušky, papírová vlaštovka a ptáci.
// Čistě dekorativní canvas (aria-hidden, bez událostí), nízké rozlišení zvětšené bez vyhlazení,
// takže sedí k pixel-artovému pozadí. Pauza mimo obrazovku i ve skryté záložce,
// respektuje systémové omezení pohybu i přepínač „Animace“ (data-motion="off").

const PX = 3; // jeden „pixel“ scény = 3 CSS pixely
const INK = "#0b1230";
const SUBJECT = ["#ffc933", "#ff7a5c", "#5ab8ff", "#3ddc97", "#b49cff", "#ff8fd0"];

// 5×7 bitmapové znaky
const FONT: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "π": ["00000", "11111", "01010", "01010", "01010", "01010", "10011"],
  "Σ": ["11111", "10000", "01000", "00100", "01000", "10000", "11111"],
  "√": ["00011", "00010", "00010", "00010", "10100", "01000", "00100"],
  "★": ["00100", "00100", "11111", "01110", "01110", "10001", "10001"],
};
const GLYPHS = Object.keys(FONT);

const PLANE = ["0000011", "0001110", "0111100", "1111111", "0011100", "0000100"];
const BIRD_UP = ["1000001", "0100010", "0011100"];
const BIRD_MID = ["0000000", "1100011", "0011100"];
const BIRD_DN = ["0000000", "0000000", "1111111", "0010100"];

type Cloud = { x: number; y: number; w: number; layer: number; seed: number };
type Petal = { x: number; y: number; vy: number; ph: number; sz: number; col: string; spin: number };
type Mote = { x: number; y: number; vx: number; vy: number; life: number; max: number; g: string; col: string; ph: number; sc: number };
type Coin = { x: number; y: number; vx: number; vy: number; life: number; max: number; ph: number };
type Fly = { x: number; y: number; ang: number; sp: number; ph: number; tw: number };
type Bird = { x: number; y: number; vx: number; ph: number; sc: number };

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

function motionOff(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.getAttribute("data-motion") === "off";
}

export function HomeScene() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    let W = 0;
    let H = 0;
    let raf = 0;
    let last = 0;
    let t = 0;
    let visible = true;
    let running = false;
    let small = false;

    const clouds: Cloud[] = [];
    const petals: Petal[] = [];
    const motes: Mote[] = [];
    const coins: Coin[] = [];
    const flies: Fly[] = [];
    const birds: Bird[] = [];
    let plane: { x: number; y: number; vx: number; ph: number; trail: { x: number; y: number }[] } | null = null;
    let planeTimer = 6;
    let birdTimer = 3;
    let moteTimer = 0;
    let coinTimer = 2;
    const mouse = { x: -999, y: -999 };

    const px = (x: number, y: number, w = 1, h = 1) => ctx.fillRect(Math.round(x), Math.round(y), w, h);

    function sprite(rows: string[], x: number, y: number, col: string, flip = false) {
      ctx!.fillStyle = col;
      const n = rows[0].length;
      rows.forEach((r, j) => {
        for (let i = 0; i < r.length; i++) if (r[i] === "1") px(x + (flip ? n - 1 - i : i), y + j);
      });
    }

    function glyph(g: string, x: number, y: number, col: string, sc: number) {
      const rows = FONT[g];
      // tmavý odstín pro čitelnost na světlé obloze, pak barevná vrstva
      ctx!.fillStyle = INK;
      rows.forEach((r, j) => {
        for (let i = 0; i < 5; i++) if (r[i] === "1") px(x + i * sc + sc, y + j * sc + sc, sc, sc);
      });
      ctx!.fillStyle = col;
      rows.forEach((r, j) => {
        for (let i = 0; i < 5; i++) if (r[i] === "1") px(x + i * sc, y + j * sc, sc, sc);
      });
    }

    function cloudPath(c: Cloud) {
      // pixelový oblak: sloupce vyplněné z plochého dna až po nejvyšší z několika kruhových „bublin“
      const col = c.layer ? "#e4ecff" : "#ffffff";
      const sh = c.layer ? "#a9bbea" : "#c4d2f7";
      const w = c.w;
      const nb = 4 + (Math.floor(c.seed) % 2);
      const base = Math.round(w * 0.2);
      for (let i = 0; i < w; i++) {
        let h = 0;
        for (let k = 0; k < nb; k++) {
          const u = (k + 0.5) / nb;
          const cx = u * w + Math.sin(c.seed * (k + 1.7)) * w * 0.05;
          const r = w * (0.11 + 0.07 * (0.5 + 0.5 * Math.sin(c.seed * 1.3 + k * 2.1))) * (1 - Math.abs(u - 0.5) * 0.9) * 1.6;
          const dx = i - cx;
          if (Math.abs(dx) < r) h = Math.max(h, Math.sqrt(r * r - dx * dx) * 0.9);
        }
        h = Math.min(h, base + 6);
        for (let j = 0; j < h; j++) {
          ctx!.fillStyle = j < 2 ? sh : col;
          px(c.x + i, c.y + base - j);
        }
      }
    }

    function resize() {
      const r = host!.getBoundingClientRect();
      small = r.width < 700;
      W = Math.max(1, Math.ceil(r.width / PX));
      H = Math.max(1, Math.ceil(r.height / PX));
      canvas!.width = W;
      canvas!.height = H;
      seed();
      draw(0);
    }

    function seed() {
      clouds.length = 0;
      const n = small ? 4 : 7;
      for (let i = 0; i < n; i++) {
        const layer = i % 2;
        clouds.push({ x: rnd(-20, W), y: rnd(2, Math.min(H * (layer ? 0.3 : 0.2), small ? 22 : 999)), w: Math.round(rnd(layer ? 36 : 46, layer ? 60 : 84) * (small ? 0.6 : 1)), layer, seed: rnd(0, 20) });
      }
      petals.length = 0;
      const pn = small ? 16 : 34;
      for (let i = 0; i < pn; i++) petals.push(newPetal(true));
      flies.length = 0;
      const fn = small ? 9 : 18;
      for (let i = 0; i < fn; i++) {
        const left = i % 3 !== 0;
        flies.push({ x: left ? rnd(0, W * 0.34) : rnd(W * 0.6, W), y: rnd(H * 0.45, H * 0.95), ang: rnd(0, 6.28), sp: rnd(2, 5), ph: rnd(0, 6.28), tw: rnd(1.5, 3.2) });
      }
      motes.length = 0;
      coins.length = 0;
      birds.length = 0;
      plane = null;
    }

    function newPetal(init: boolean): Petal {
      return {
        x: init ? rnd(0, W * 0.7) : rnd(-8, W * 0.3),
        y: init ? rnd(0, H) : rnd(-4, H * 0.35),
        vy: rnd(5, 11),
        ph: rnd(0, 6.28),
        sz: Math.random() < 0.3 ? 3 : 2,
        col: pick(["#ffb3d9", "#ff8fd0", "#ffd0ea", "#ffa0c8"]),
        spin: rnd(1.5, 4),
      };
    }

    function spawnMote() {
      // znalosti vyletují od hradu (vpravo) a z levé větve; šikmo vzhůru
      const fromCastle = Math.random() < 0.7;
      const g = pick(GLYPHS);
      motes.push({
        x: fromCastle ? rnd(W * 0.72, W * 0.92) : rnd(W * 0.04, W * 0.2),
        y: fromCastle ? rnd(H * 0.5, H * 0.72) : rnd(H * 0.55, H * 0.8),
        vx: fromCastle ? rnd(-9, -2) : rnd(2, 8),
        vy: rnd(-13, -7),
        life: 0,
        max: rnd(7, 11),
        g,
        col: pick(SUBJECT),
        ph: rnd(0, 6.28),
        sc: Math.random() < 0.3 ? 3 : 2,
      });
    }

    function spawnCoin() {
      coins.push({ x: rnd(W * 0.74, W * 0.9), y: rnd(H * 0.55, H * 0.7), vx: rnd(-5, 1), vy: rnd(-11, -7), life: 0, max: rnd(5, 8), ph: rnd(0, 6.28) });
    }

    function drawCoin(c: Coin) {
      const a = Math.min(1, c.life / 0.6, (c.max - c.life) / 1.2);
      const spin = Math.abs(Math.cos(c.ph + c.life * 5));
      const hw = Math.max(1, Math.round(spin * 3));
      ctx!.globalAlpha = Math.max(0, a);
      ctx!.fillStyle = INK;
      px(c.x - hw - 1, c.y - 4, hw * 2 + 2, 9);
      px(c.x - hw - 2, c.y - 3, hw * 2 + 4, 7);
      ctx!.fillStyle = "#ffc933";
      px(c.x - hw, c.y - 3, hw * 2, 7);
      px(c.x - hw - 1, c.y - 2, hw * 2 + 2, 5);
      ctx!.fillStyle = "#fff0a0";
      px(c.x - hw, c.y - 2, Math.max(1, hw - 1), 3);
      if (hw >= 2) {
        ctx!.fillStyle = "#c9890f";
        px(c.x, c.y - 1, 1, 3);
      }
      ctx!.globalAlpha = 1;
    }

    function star4(x: number, y: number, r: number, col: string, a: number) {
      ctx!.globalAlpha = a;
      ctx!.fillStyle = col;
      px(x, y);
      for (let i = 1; i <= r; i++) {
        px(x + i, y); px(x - i, y); px(x, y + i); px(x, y - i);
      }
      ctx!.globalAlpha = a * 0.5;
      px(x + 1, y + 1); px(x - 1, y - 1); px(x + 1, y - 1); px(x - 1, y + 1);
      ctx!.globalAlpha = 1;
    }

    // Vzdálenost od textového sloupce uprostřed: glyfy tam slábnou, aby nikdy nerušily čtení.
    function textFade(x: number, y: number) {
      const dx = Math.abs(x - W / 2) / (W * 0.3);
      const dy = Math.abs(y - H * 0.42) / (H * 0.3);
      const d = Math.max(dx, dy * 0.9);
      return Math.min(1, Math.max(0.12, d));
    }

    function update(dt: number) {
      t += dt;
      const wind = 6 + Math.sin(t * 0.35) * 5 + Math.max(0, Math.sin(t * 0.13)) * 6;

      for (const c of clouds) {
        c.x -= dt * (c.layer ? 1.6 : 3.2);
        if (c.x + c.w < -4) { c.x = W + 6; c.y = rnd(2, Math.min(H * (c.layer ? 0.3 : 0.2), small ? 22 : 999)); c.seed = rnd(0, 20); }
      }

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.y += p.vy * dt;
        p.x += (wind * 0.6 + Math.sin(t * 1.4 + p.ph) * 6) * dt;
        const dx = p.x - mouse.x / PX;
        const dy = p.y - mouse.y / PX;
        const d2 = dx * dx + dy * dy;
        if (d2 < 600) { const f = (1 - d2 / 600) * 60 * dt; p.x += dx * f * 0.05; p.y += dy * f * 0.05; }
        if (p.y > H + 4 || p.x > W + 6) petals[i] = newPetal(false);
      }

      moteTimer -= dt;
      if (moteTimer <= 0 && motes.length < (small ? 5 : 11)) { spawnMote(); moteTimer = rnd(0.7, 1.7); }
      for (let i = motes.length - 1; i >= 0; i--) {
        const m = motes[i];
        m.life += dt;
        m.vy *= 1 - dt * 0.06;
        m.x += (m.vx + Math.sin(t * 1.2 + m.ph) * 4) * dt;
        m.y += m.vy * dt;
        const dx = m.x - mouse.x / PX;
        const dy = m.y - mouse.y / PX;
        const d2 = dx * dx + dy * dy;
        if (d2 < 900) { const f = (1 - d2 / 900) * 40 * dt; m.x += dx * f * 0.08; m.y += dy * f * 0.08; }
        if (m.life > m.max) motes.splice(i, 1);
      }

      coinTimer -= dt;
      if (coinTimer <= 0 && coins.length < (small ? 2 : 4)) { spawnCoin(); coinTimer = rnd(2.5, 5); }
      for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i];
        c.life += dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vy += dt * 1.2;
        if (c.life > c.max) coins.splice(i, 1);
      }

      for (const f of flies) {
        f.ang += (Math.sin(t * 0.7 + f.ph) * 2.2) * dt;
        f.x += Math.cos(f.ang) * f.sp * dt;
        f.y += Math.sin(f.ang) * f.sp * dt * 0.7 - 0.6 * dt;
        if (f.x < -4) f.x = W + 4; if (f.x > W + 4) f.x = -4;
        if (f.y < H * 0.4) f.y = H * 0.98; if (f.y > H + 4) f.y = H * 0.5;
      }

      birdTimer -= dt;
      if (birdTimer <= 0 && birds.length < 3) {
        const n = Math.random() < 0.5 ? 2 : 3;
        const y0 = rnd(H * 0.1, H * 0.3);
        for (let i = 0; i < n; i++) birds.push({ x: W + 8 + i * 9, y: y0 + i * 4 + rnd(-2, 2), vx: rnd(-14, -10), ph: rnd(0, 6), sc: 1 });
        birdTimer = rnd(14, 24);
      }
      for (let i = birds.length - 1; i >= 0; i--) {
        const b = birds[i];
        b.x += b.vx * dt;
        b.y += Math.sin(t * 1.3 + b.ph) * 2 * dt;
        if (b.x < -10) birds.splice(i, 1);
      }

      planeTimer -= dt;
      if (!plane && planeTimer <= 0) { plane = { x: -8, y: H * rnd(0.3, 0.5), vx: rnd(14, 18), ph: rnd(0, 6), trail: [] }; planeTimer = rnd(18, 30); }
      if (plane) {
        plane.x += plane.vx * dt;
        plane.y += Math.sin(plane.x * 0.08 + plane.ph) * 10 * dt - 0.5 * dt;
        plane.trail.push({ x: plane.x, y: plane.y + 3 });
        if (plane.trail.length > 26) plane.trail.shift();
        if (plane.x > W + 12) plane = null;
      }
    }

    function draw(frame: number) {
      ctx!.clearRect(0, 0, W, H);

      // světelný kruh kolem slunce: tečkovaný, pulzující
      const sx = W * 0.255;
      const sy = H * 0.28;
      const pulse = Math.sin(t * 1.6) * 0.5 + 0.5;
      for (let a = 0; a < 48; a++) {
        const ang = (a / 48) * 6.283 + t * 0.15;
        const r = 38 + (a % 2 ? 4 : 0) + pulse * 3;
        ctx!.globalAlpha = 0.28 + (a % 3 === 0 ? 0.25 : 0) * pulse;
        ctx!.fillStyle = a % 2 ? "#fff3a8" : "#ffd24d";
        px(sx + Math.cos(ang) * r, sy + Math.sin(ang) * r);
      }
      ctx!.globalAlpha = 1;
      for (let i = 0; i < 5; i++) {
        const ph = t * 1.4 + i * 1.7;
        const a = Math.max(0, Math.sin(ph));
        if (a > 0.05) star4(sx + Math.cos(i * 1.9) * 26, sy + Math.sin(i * 2.3) * 26, a > 0.6 ? 3 : 2, "#fffbe0", a);
      }

      // oblaka (zadní vrstva pomalejší)
      ctx!.globalAlpha = 0.55;
      for (const c of clouds) if (c.layer) cloudPath(c);
      ctx!.globalAlpha = 0.7;
      for (const c of clouds) if (!c.layer) cloudPath(c);
      ctx!.globalAlpha = 1;

      // mlha a vodní třpyt u vodopádu (spodní okraj, vpravo)
      if (!small) {
        for (let i = 0; i < 16; i++) {
          const k = (t * 0.5 + i / 16) % 1;
          const x = W * 0.655 + Math.sin(i * 12.9) * 9 + Math.sin(t + i) * 2;
          const y = H - 2 - k * 22;
          ctx!.globalAlpha = (1 - k) * 0.6;
          ctx!.fillStyle = "#ffffff";
          px(x, y, 2, 1);
        }
        ctx!.globalAlpha = 1;
      }

      // ptáci
      for (const b of birds) {
        const f = Math.floor((t * 5 + b.ph) % 3);
        sprite(f === 0 ? BIRD_UP : f === 1 ? BIRD_MID : BIRD_DN, b.x, b.y, INK);
      }

      // papírová vlaštovka s tečkovanou stopou
      if (plane) {
        plane.trail.forEach((p, i) => {
          if (i % 3) return;
          ctx!.globalAlpha = (i / plane!.trail.length) * 0.7;
          ctx!.fillStyle = "#ffffff";
          px(p.x - 4, p.y);
        });
        ctx!.globalAlpha = 1;
        sprite(PLANE, plane.x + 1, plane.y + 1, INK);
        sprite(PLANE, plane.x, plane.y, "#ffffff");
        ctx!.fillStyle = "#b9cdf8";
        px(plane.x + 3, plane.y + 3, 3, 1);
      }

      // okvětní lístky
      for (const p of petals) {
        const spin = Math.sin(t * p.spin + p.ph);
        const w = spin > 0.3 ? p.sz : spin < -0.3 ? 1 : p.sz - 1;
        ctx!.globalAlpha = 0.9;
        ctx!.fillStyle = p.col;
        px(p.x, p.y, Math.max(1, w), p.sz - 1);
        ctx!.fillStyle = "#e0609f";
        px(p.x, p.y + p.sz - 1, 1, 1);
      }
      ctx!.globalAlpha = 1;

      // písmena a čísla stoupající od hradu
      for (const m of motes) {
        const a = Math.min(1, m.life / 1.2, (m.max - m.life) / 2.2) * textFade(m.x, m.y);
        if (a <= 0.02) continue;
        ctx!.globalAlpha = a;
        glyph(m.g, m.x, m.y, m.col, m.sc);
        if (Math.floor(t * 6 + m.ph) % 7 === 0) star4(m.x - 2, m.y - 2, 1, "#ffffff", a);
      }
      ctx!.globalAlpha = 1;

      for (const c of coins) drawCoin(c);

      // světlušky
      for (const f of flies) {
        const tw = Math.sin(t * f.tw + f.ph) * 0.5 + 0.5;
        ctx!.globalAlpha = 0.25 + tw * 0.15;
        ctx!.fillStyle = "#e9ff8a";
        px(f.x - 1, f.y, 3, 1); px(f.x, f.y - 1, 1, 3);
        ctx!.globalAlpha = 0.45 + tw * 0.55;
        ctx!.fillStyle = tw > 0.7 ? "#ffffff" : "#f6ff9a";
        px(f.x, f.y);
      }
      ctx!.globalAlpha = 1;
      void frame;
    }

    function frame(now: number) {
      raf = 0;
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      update(dt);
      draw(now);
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
    }
    function sync() {
      if (motionOff()) { stop(); ctx!.clearRect(0, 0, W, H); } else start();
    }

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); }, { threshold: 0 });
    io.observe(host);
    const ro = new ResizeObserver(() => resize());
    ro.observe(host);
    const onVis = () => (document.hidden ? stop() : start());
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const onLeave = () => { mouse.x = -999; mouse.y = -999; };
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    mq.addEventListener("change", sync);
    document.addEventListener("visibilitychange", onVis);
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);

    resize();
    sync();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      mq.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", onVis);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} className="home-scene" aria-hidden="true" />;
}
