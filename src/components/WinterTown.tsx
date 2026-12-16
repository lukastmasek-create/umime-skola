"use client";

import { useEffect, useRef } from "react";
import { runCanvasLoop, seeded } from "@/lib/fx-canvas";
import { drawStreet, paintTown } from "./winter-art";

export function WinterTown() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const home = canvas?.closest<HTMLElement>(".home-landscape");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !home || !ctx) return;

    const header = document.querySelector(".site-header");
    const observer = new ResizeObserver(([entry]) => {
      home.style.setProperty("--home-header-height", `${entry.target.getBoundingClientRect().height}px`);
    });
    if (header) observer.observe(header);

    const scenery = document.createElement("canvas");
    const background = scenery.getContext("2d");
    if (!background) return () => observer.disconnect();
    const random = seeded(42);
    const flakes = Array.from({ length: 420 }, () => ({
      x: random(), y: random(), speed: 5 + random() * 12, phase: random() * 6,
    }));
    let time = 0;
    let last = -1;
    let stop = 0;
    const refresh = () => {
      if (!stop || document.hidden) return;
      paintTown(background, stop, new Date());
      render(time);
    };
    const render = (t: number) => {
      const { width, height } = canvas;
      ctx.drawImage(scenery, 0, 0);
      drawStreet(ctx, stop, t);
      ctx.fillStyle = "#fff";
      for (let i = 0; i < Math.min(flakes.length, width * height / 420); i++) {
        const { x, y, speed, phase } = flakes[i];
        const left = (x * width + t * 3 + Math.sin(t + phase) * 3 + width) % width;
        const top = (y * height + t * speed) % height;
        ctx.globalAlpha = speed / 21;
        ctx.fillRect(Math.floor(left), Math.floor(top), 1, speed > 16 ? 2 : 1);
      }
      ctx.globalAlpha = 1;
    };
    const dispose = runCanvasLoop({
      canvas,
      pixelScale: 1 / 3,
      resize() {
        scenery.width = canvas.width;
        scenery.height = canvas.height;
        stop = Math.round(canvas.width * (canvas.width < 225 ? .68 : .78));
        paintTown(background, stop, new Date());
      },
      draw(dt, t, still) {
        if (dt && t - last < 1 / 30) return;
        last = t;
        time = still ? 5.2 : t;
        render(time);
      },
    });
    // The local clock keeps working even when motion is disabled.
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      dispose();
    };
  }, []);

  return (
    <div className="winter-world" aria-hidden="true">
      <div className="winter-viewport"><canvas ref={ref} /></div>
    </div>
  );
}
