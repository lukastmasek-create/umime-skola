"use client";

import { useEffect, useRef } from "react";
import { runCanvasLoop } from "@/lib/fx-canvas";

// Tečkované pole (dither), které se vlní a svítí kolem kurzoru. Kreslí se za obsah rodiče.
// Jedna smyčka přes runCanvasLoop: pohyb podle času, pauza mimo obrazovku i ve skrytém panelu,
// mřížka 1:1 s CSS pixely (dither je pixelový, vyšší DPR by jen násobil práci). Při omezení pohybu jeden klidný snímek.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const STEP = 6;

export function DitherBg({ bg = "rgba(0,0,0,0)", dot = "rgba(255,255,255,0.35)", className = "" }: { bg?: string; dot?: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const host = cv?.parentElement;
    const ctx = cv?.getContext("2d");
    if (!cv || !host || !ctx) return;
    const mouse = { x: 0.85, y: 0.2 };
    let w = 1,
      h = 1,
      phase = 0,
      acc = 0,
      still = false;
    let rect: DOMRect | null = null;

    const paint = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = dot;
      const aspect = h / w;
      for (let y = 0; y < h; y += STEP) {
        const ny = y / h;
        const row = ((y / STEP) & 3) * 4;
        for (let x = 0; x < w; x += STEP) {
          const nx = x / w;
          const d = Math.hypot(nx - mouse.x, (ny - mouse.y) * aspect);
          const wave = 0.5 + 0.5 * Math.sin(nx * 9 + phase) * Math.cos(ny * 7 - phase * 0.7);
          const v = Math.max(0, Math.min(1, 0.4 * wave + 0.9 * Math.exp(-d * 4.5)));
          const thr = (BAYER[row + ((x / STEP) & 3)] + 0.5) / 16;
          if (v > thr) ctx.fillRect(x, y, STEP - 2, STEP - 2);
        }
      }
    };

    const stop = runCanvasLoop({
      canvas: cv,
      host,
      pixelScale: 1,
      resize: () => {
        w = cv.width;
        h = cv.height;
        rect = null;
      },
      draw: (dt, _t, isStill) => {
        still = isStill;
        if (isStill) {
          paint();
          return;
        }
        // vlnění je pomalé: překreslit nejvýš 30× za sekundu, rychlost vlny podle času
        phase += dt * 1.5;
        acc += dt;
        if (acc < 1 / 30 && dt > 0) return;
        acc = 0;
        paint();
      },
    });

    const move = (e: PointerEvent) => {
      const r = rect ?? (rect = cv.getBoundingClientRect());
      mouse.x = (e.clientX - r.left) / r.width;
      mouse.y = (e.clientY - r.top) / r.height;
      if (still) paint();
    };
    const forget = () => {
      rect = null;
    };
    host.addEventListener("pointermove", move);
    window.addEventListener("scroll", forget, { passive: true, capture: true });
    return () => {
      stop();
      host.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", forget, { capture: true });
    };
  }, [bg, dot]);
  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
