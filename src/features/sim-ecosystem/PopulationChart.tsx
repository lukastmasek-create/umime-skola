"use client";

import { canvasFontFamily } from "@/lib/canvas-font";
import { useEffect, useRef } from "react";
import type { Sample } from "./model";
import { T } from "./text";

interface Props {
  history: Sample[];
  /** Referenční měřítka (nejvyšší dosažené hodnoty), aby osa neskákala. */
  scale: { plants: number; herbivores: number; predators: number };
}

const SERIES = [
  { key: "plants", name: T.stats.plants, css: "--cat-3", dash: [] as number[] },
  { key: "herbivores", name: T.stats.herbivores, css: "--cat-1", dash: [6, 3] },
  { key: "predators", name: T.stats.predators, css: "--cat-2", dash: [2, 3] },
] as const;

/** Vlastní graf na plátně: tři čáry s různým čárkováním, aby se daly rozeznat i bez barev. */
export function PopulationChart({ history, scale }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const cs = getComputedStyle(cv);
    const muted = cs.getPropertyValue("--border-soft").trim() || "#888";
    const text = cs.getPropertyValue("--muted").trim() || "#888";
    const padL = 8;
    const padB = 24;
    const padT = 6;
    const gw = w - padL - 6;
    const gh = h - padB - padT;
    ctx.strokeStyle = muted;
    ctx.lineWidth = 1;
    for (let k = 0; k <= 4; k++) {
      const y = padT + (gh * k) / 4;
      ctx.beginPath();
      ctx.moveTo(padL, y + 0.5);
      ctx.lineTo(padL + gw, y + 0.5);
      ctx.stroke();
    }
    if (history.length < 2) return;
    const d0 = history[0].day;
    const d1 = history[history.length - 1].day;
    const span = Math.max(1, d1 - d0);
    // roky na ose x
    ctx.fillStyle = text;
    ctx.font = `16px ${canvasFontFamily()}`;
    ctx.textBaseline = "top";
    const yearStep = Math.max(1, Math.ceil(span / 360 / Math.max(1, Math.floor(gw / 84)))) * 360;
    for (let d = Math.ceil(d0 / yearStep) * yearStep; d <= d1; d += yearStep) {
      const x = padL + ((d - d0) / span) * gw;
      ctx.strokeStyle = muted;
      ctx.beginPath();
      ctx.moveTo(x + 0.5, padT);
      ctx.lineTo(x + 0.5, padT + gh);
      ctx.stroke();
      ctx.fillText(`rok ${d / 360}`, Math.min(x + 3, w - ctx.measureText(`rok ${d / 360}`).width - 3), padT + gh + 3);
    }
    ctx.lineWidth = 2;
    for (const s of SERIES) {
      const color = cs.getPropertyValue(s.css).trim() || "#4a90d9";
      const max = Math.max(1, scale[s.key] * 1.1);
      ctx.strokeStyle = color;
      ctx.setLineDash([...s.dash]);
      ctx.beginPath();
      history.forEach((p, i) => {
        const x = padL + ((p.day - d0) / span) * gw;
        const y = padT + gh - (Math.min(max, p[s.key]) / max) * gh;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }, [history, scale]);

  const last = history[history.length - 1];
  const summary = last
    ? `${T.chartLabel}. Den ${last.day}: rostliny ${Math.round(last.plants)}, býložravci ${Math.round(last.herbivores)}, šelmy ${Math.round(last.predators * 10) / 10}.`
    : T.chartEmpty;

  return (
    <figure className="m-0">
      <canvas ref={ref} role="img" aria-label={summary} className="block h-[220px] w-full rounded-xl bg-[var(--surface-muted)]" />
      <figcaption className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
        {SERIES.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1.5">
            <svg width="26" height="6" aria-hidden>
              <line x1="0" y1="3" x2="26" y2="3" stroke={`var(${s.css})`} strokeWidth="2.5" strokeDasharray={s.dash.join(" ")} />
            </svg>
            {s.name}
          </span>
        ))}
        <span className="basis-full">{T.chartNote}</span>
      </figcaption>
    </figure>
  );
}
