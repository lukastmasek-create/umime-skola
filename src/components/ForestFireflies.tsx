"use client";

import { useEffect, useRef } from "react";
import { FX_PALETTE, runCanvasLoop, seeded } from "@/lib/fx-canvas";

// Světlušky a prach nad lesní scénou úvodní stránky. Pixel-art: canvas má jeden pixel na 3 CSS px a zvětšuje se
// přes image-rendering: pixelated, takže každá jiskra je ostrý čtvereček zarovnaný na mřížku a kreslení stojí
// jen zlomek běžného canvasu. Tři hloubky: vzdálený prach stoupá pomalu, světlušky krouží a pulzují,
// blízké světlušky jsou větší a s myší se posouvají víc (paralaxa). Hustší jsou po stranách, střed s textem
// zůstává klidný. Pozice jsou deterministické (seed). Při omezení pohybu zůstane jeden klidný snímek.

const PX = 3; // CSS px na jeden pixel canvasu

// Vzory záře: 4 = jádro (krémové), 3 = plná barva, 2 a 1 = slábnoucí lem (dither).
const MOTE = ["3"];
const FLY = ["...1...", "...2...", "..232..", "1234321", "..232..", "...2...", "...1..."];
const NEAR = ["....1....", "....2....", "...232...", "..23432..", "123444321", "..23432..", "...232...", "....2....", "....1...."];
const GLINT = [["4"], [".3.", "343", ".3."], FLY];
const ALPHA: Record<string, number> = { "1": 0.16, "2": 0.42, "3": 1, "4": 1 };

function hexRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function sprite(rows: string[], color: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  const h = rows.length;
  const w = rows[0].length;
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (!g) return c;
  const img = g.createImageData(w, h);
  const [r, gg, b] = hexRgb(color);
  const [cr, cg, cb] = hexRgb("#fff8e6");
  rows.forEach((row, y) => {
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      const a = ALPHA[ch];
      if (!a) continue;
      const i = (y * w + x) * 4;
      const core = ch === "4";
      img.data[i] = core ? cr : r;
      img.data[i + 1] = core ? cg : gg;
      img.data[i + 2] = core ? cb : b;
      img.data[i + 3] = Math.round(a * 255);
    }
  });
  g.putImageData(img, 0, 0);
  return c;
}

type Fly = {
  bx: number; // základní poloha 0..1
  by: number;
  layer: 0 | 1 | 2;
  spr: HTMLCanvasElement;
  half: number;
  ph: number;
  sp: number;
  ax: number; // amplituda kroužení v pixelech canvasu
  ay: number;
  pulse: number;
  rise: number; // stoupání (podíl výšky za sekundu), jen prach
};

type Glint = { x: number; y: number; life: number; max: number };

const FAR_COLORS = [FX_PALETTE.sky, FX_PALETTE.violet, FX_PALETTE.cream];
const FLY_COLORS = [FX_PALETTE.gold, FX_PALETTE.mint, FX_PALETTE.gold, FX_PALETTE.cream];
const NEAR_COLORS = [FX_PALETTE.gold, FX_PALETTE.coral, FX_PALETTE.mint];
const DEPTH = [0.35, 0.7, 1.25];
const LAYER_ALPHA = [0.55, 0.85, 1];

// Většina částic po stranách, kde je jen krajina; střed s nadpisem a tlačítky dostane jen pár.
function sideX(r: () => number): number {
  const roll = r();
  if (roll < 0.42) return 0.02 + r() * 0.3;
  if (roll < 0.84) return 0.68 + r() * 0.3;
  return 0.32 + r() * 0.36;
}

export function ForestFireflies({ seed = 23 }: { seed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const host = cv?.parentElement;
    const ctx = cv?.getContext("2d");
    if (!cv || !host || !ctx) return;

    const sprites = new Map<string, HTMLCanvasElement>();
    const get = (kind: string, rows: string[], color: string) => {
      const k = `${kind}${color}`;
      let s = sprites.get(k);
      if (!s) {
        s = sprite(rows, color);
        sprites.set(k, s);
      }
      return s;
    };
    const glintFrames = GLINT.map((rows) => get(`g${rows.length}`, rows, FX_PALETTE.cream));

    let W = 1; // rozměry canvasu v jeho pixelech
    let H = 1;
    let flies: Fly[] = [];
    const glints: Glint[] = [
      { x: 0, y: 0, life: 1, max: 0 },
      { x: 0, y: 0, life: 1, max: 0 },
      { x: 0, y: 0, life: 1, max: 0 },
    ];
    let nextGlint = 1.2;
    const lowPower =
      (navigator.hardwareConcurrency || 8) <= 4 ||
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

    const build = (cssW: number, cssH: number) => {
      const r = seeded(seed);
      // hustota podle plochy, s horní mezí; slabší zařízení dostanou polovinu
      let n = Math.round(Math.min(46, Math.max(12, (cssW * cssH) / 26000)));
      if (lowPower) n = Math.round(n / 2);
      flies = Array.from({ length: n }, (_, i) => {
        const layer: 0 | 1 | 2 = i % 5 === 0 ? 2 : i % 2 === 0 ? 0 : 1;
        const colors = layer === 0 ? FAR_COLORS : layer === 1 ? FLY_COLORS : NEAR_COLORS;
        const color = colors[Math.floor(r() * colors.length)];
        const rows = layer === 0 ? MOTE : layer === 1 ? FLY : NEAR;
        return {
          bx: sideX(r),
          by: 0.06 + r() * 0.86,
          layer,
          spr: get(`l${layer}`, rows, color),
          half: (rows.length - 1) >> 1,
          ph: r() * Math.PI * 2,
          sp: 0.18 + r() * 0.34,
          ax: (layer === 0 ? 3 : 7 + layer * 4) * (0.6 + r() * 0.8),
          ay: (layer === 0 ? 2 : 4 + layer * 3) * (0.6 + r() * 0.8),
          pulse: 0.5 + r() * 1.1,
          rise: layer === 0 ? 0.008 + r() * 0.012 : 0,
        };
      });
    };

    // paralaxa podle myši (jen jemný ukazatel), vyhlazená ve smyčce
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      ptr.x = e.clientX / window.innerWidth - 0.5;
      ptr.y = e.clientY / window.innerHeight - 0.5;
    };
    if (fine) window.addEventListener("pointermove", onMove, { passive: true });

    const stop = runCanvasLoop({
      canvas: cv,
      host,
      pixelScale: 1 / PX,
      rootMargin: "60px 0px",
      resize: ({ w, h }) => {
        W = cv.width;
        H = cv.height;
        // přesný násobek mřížky: každý pixel canvasu má na obrazovce stejně velký čtvereček
        cv.style.width = `${W * PX}px`;
        cv.style.height = `${H * PX}px`;
        ctx.imageSmoothingEnabled = false;
        build(w, h);
      },
      draw: (dt, t, still) => {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, W, H);
        const k = Math.min(1, dt * 2.2);
        ptr.sx += (ptr.x - ptr.sx) * k;
        ptr.sy += (ptr.y - ptr.sy) * k;
        const mid = W * 0.5;
        const calm = W * 0.2; // poloviční šířka klidného středu

        for (let i = 0; i < flies.length; i++) {
          const f = flies[i];
          if (!still && f.rise) {
            f.by -= f.rise * dt;
            if (f.by < -0.02) f.by += 1.02;
          }
          const d = DEPTH[f.layer];
          const s = t * f.sp + f.ph;
          const x = f.bx * W + (still ? 0 : Math.sin(s) * f.ax + Math.sin(s * 0.43 + f.ph) * f.ax * 0.5) - ptr.sx * 14 * d;
          const y = f.by * H + (still ? 0 : Math.cos(s * 0.8) * f.ay) - ptr.sy * 9 * d;
          // pulz: rychlé rozsvícení, pomalé dohasínání (jako světluška), prach jen jemně mihotá
          const p = still ? 0.75 : f.layer === 0 ? 0.6 + 0.4 * Math.sin(t * f.pulse * 2 + f.ph) : Math.pow(0.5 + 0.5 * Math.sin(t * f.pulse + f.ph), 3);
          // ve středu nad textem a u spodního okraje slábnou
          const dx = Math.abs(x - mid);
          const centre = dx < calm ? 0.35 + 0.65 * (dx / calm) : 1;
          const edge = Math.min(1, (H - y) / (H * 0.18));
          const a = (0.15 + 0.85 * p) * LAYER_ALPHA[f.layer] * centre * edge;
          if (a <= 0.02) continue;
          ctx.globalAlpha = a;
          ctx.drawImage(f.spr, Math.round(x) - f.half, Math.round(y) - f.half);
        }

        // občasný třpyt: křížek se rozzáří a zhasne (3 snímky), nikdy uprostřed nad textem
        if (!still) {
          nextGlint -= dt;
          if (nextGlint <= 0) {
            nextGlint = 1.4 + Math.random() * 2.6;
            const g = glints.find((q) => q.life >= q.max);
            if (g) {
              const side = Math.random() < 0.5 ? 0.04 + Math.random() * 0.26 : 0.7 + Math.random() * 0.26;
              g.x = Math.round(side * W);
              g.y = Math.round((0.08 + Math.random() * 0.7) * H);
              g.life = 0;
              g.max = 0.55 + Math.random() * 0.3;
            }
          }
          for (let i = 0; i < glints.length; i++) {
            const g = glints[i];
            if (g.life >= g.max) continue;
            g.life += dt;
            const u = Math.min(1, g.life / g.max);
            const fi = u < 0.25 || u > 0.8 ? 0 : u < 0.4 || u > 0.65 ? 1 : 2;
            const spr = glintFrames[fi];
            ctx.globalAlpha = 1 - Math.max(0, u - 0.7) / 0.3;
            ctx.drawImage(spr, g.x - (spr.width >> 1), g.y - (spr.height >> 1));
          }
        }
        ctx.globalAlpha = 1;
      },
    });

    return () => {
      stop();
      if (fine) window.removeEventListener("pointermove", onMove);
    };
  }, [seed]);

  return (
    <div className="hp-forest-fx" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
