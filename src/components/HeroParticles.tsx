"use client";

import { useEffect, useRef } from "react";
import { FX_PALETTE, glowSprite, runCanvasLoop } from "@/lib/fx-canvas";

// Částice za hrdinou úvodní stránky: body spojené čárami se k ukazateli přitahují. Canvas leží za obsahem
// a nechytá myš, ukazatel se sleduje na celém okně. Bez pohybu (systémové omezení nebo přepínač animací)
// se vykreslí jen jeden klidný snímek.
// Výkon: jedna smyčka (runCanvasLoop) s pauzou mimo obrazovku a ve skrytém panelu, fyzika podle času
// (stejná rychlost při 60 i 144 Hz), spojnice se třídí do košů průhlednosti v předem alokovaném poli
// (žádné Path2D ani řetězce barev ve smyčce) a body mají předkreslenou měkkou záři.
const N = 58;
const BUCKETS = 6;
const LINK = 90;
const BUCKET_STYLE = Array.from({ length: BUCKETS }, (_, b) => `rgba(160,190,255,${(((b + 0.5) / BUCKETS) * 0.35).toFixed(3)})`);

export function HeroParticles({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const frac = (v: number) => v - Math.floor(v);
    const pts = Array.from({ length: N }, (_, i) => {
      const x = 0.03 + 0.94 * frac(Math.sin(i * 12.9898 + 1.3) * 43758.5453);
      const y = 0.05 + 0.9 * frac(Math.sin(i * 78.233 + 4.1) * 24634.6345);
      return { x, y, hx: x, hy: y, vx: 0, vy: 0 };
    });
    const bucketOf = new Int8Array(N * N);
    const dot = glowSprite("255,210,77", 0.3);
    const mouse = { x: -1, y: -1 };
    let w = 1;
    let h = 1;
    let dpr = 1;
    let rect: DOMRect | null = null;

    const stop = runCanvasLoop({
      canvas: cv,
      host: cv,
      maxDpr: 1.5,
      resize: (s) => {
        w = s.w;
        h = s.h;
        dpr = s.dpr;
        rect = null;
      },
      draw: (dt, _t, still) => {
        // fyzika kalibrovaná na 60 fps, přepočtená na skutečný čas snímku
        const f = still ? 0 : dt * 60;
        const damp = Math.pow(0.95, f);
        for (const p of pts) {
          if (!f) break;
          if (mouse.x >= 0) {
            const dx = mouse.x - p.x * w;
            const dy = mouse.y - p.y * h;
            const d = Math.hypot(dx, dy) || 1;
            if (d < 160) {
              p.vx += (dx / d) * 0.05 * f;
              p.vy += (dy / d) * 0.05 * f;
            }
          }
          p.vx += (p.hx - p.x) * 0.0016 * f;
          p.vy += (p.hy - p.y) * 0.0016 * f;
          p.vx *= damp;
          p.vy *= damp;
          p.x += (p.vx / w) * 60 * f;
          p.y += (p.vy / h) * 60 * f;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, w, h);
        // spojnice: jednou spočítat koš každé dvojice, pak jeden tah na koš
        for (let i = 0; i < N; i++) {
          for (let j = i + 1; j < N; j++) {
            const d = Math.hypot((pts[i].x - pts[j].x) * w, (pts[i].y - pts[j].y) * h);
            bucketOf[i * N + j] = d < LINK ? Math.min(BUCKETS - 1, Math.floor((1 - d / LINK) * BUCKETS)) : -1;
          }
        }
        ctx.lineWidth = 1;
        for (let b = 0; b < BUCKETS; b++) {
          ctx.beginPath();
          let any = false;
          for (let i = 0; i < N; i++) {
            for (let j = i + 1; j < N; j++) {
              if (bucketOf[i * N + j] !== b) continue;
              ctx.moveTo(pts[i].x * w, pts[i].y * h);
              ctx.lineTo(pts[j].x * w, pts[j].y * h);
              any = true;
            }
          }
          if (!any) continue;
          ctx.strokeStyle = BUCKET_STYLE[b];
          ctx.stroke();
        }
        // body: ostré jádro a slabá záře
        ctx.fillStyle = FX_PALETTE.gold;
        for (const p of pts) {
          const x = p.x * w;
          const y = p.y * h;
          ctx.globalAlpha = 0.45;
          ctx.drawImage(dot, x - 7, y - 7, 14, 14);
          ctx.globalAlpha = 0.9;
          ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
        }
        ctx.globalAlpha = 1;
      },
    });

    function move(e: PointerEvent) {
      const r = rect ?? (rect = cv!.getBoundingClientRect());
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      if (mouse.x < 0 || mouse.y < 0 || mouse.x > r.width || mouse.y > r.height) {
        mouse.x = -1;
        mouse.y = -1;
      }
    }
    const forget = () => {
      rect = null;
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", forget, { passive: true, capture: true });
    return () => {
      stop();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", forget, { capture: true });
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 h-full w-full ${className}`} />;
}
