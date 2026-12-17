"use client";

import { canvasFontFamily } from "@/lib/canvas-font";
import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { niceStep, readTheme } from "../draw";
import { fmt } from "../format";
import { buildGraphData, readoutAt } from "../graph-data";
import type { Runner } from "../runner";
import { T } from "../text";
import type { BaseState, GraphDef } from "../types";

const M = { l: 75, r: 20, t: 34, b: 50 };

const tick = (v: number, step: number) => {
  const a = Math.abs(v);
  if (a !== 0 && (a >= 1e5 || a < 1e-3)) return v.toExponential(1).replace(".", ",").replace("-", "−");
  return fmt(v, Math.max(0, Math.min(4, -Math.floor(Math.log10(step) + 1e-9))));
};

/** Interaktivní graf kreslený na canvas. Kurzor lze řídit myší, dotykem i šipkami. */
export function GraphPanel({ def, runner, version }: { def: GraphDef<BaseState>; runner: Runner; version: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [cursor, setCursor] = useState<number | null>(null);

  const data = useMemo(
    () => buildGraphData(def, runner.state, runner.params, runner.hist),
    // version se mění při každém novém snímku historie
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [def, runner, version],
  );
  const readout = cursor === null ? null : readoutAt(data, cursor);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c?.parentElement) return;
    const parent = c.parentElement;
    const ro = new ResizeObserver(() => setBox({ w: parent.clientWidth, h: parent.clientHeight }));
    ro.observe(parent);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || box.w < 10 || box.h < 10) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(box.w * dpr);
    c.height = Math.round(box.h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const th = readTheme(c);
    const { w, h } = box;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, w, h);
    const pw = w - M.l - M.r, ph = h - M.t - M.b;
    const [x0, x1] = data.xr, [y0, y1] = data.yr;
    const X = (x: number) => M.l + ((x - x0) / (x1 - x0)) * pw;
    const Y = (y: number) => M.t + ph - ((y - y0) / (y1 - y0)) * ph;
    ctx.font = `16px ${canvasFontFamily()}`;
    // mřížka a popisky os
    const sx = niceStep(x1 - x0, Math.max(2, Math.floor(pw / 98))), sy = niceStep(y1 - y0, Math.max(2, Math.floor(ph / 40)));
    ctx.strokeStyle = th.grid;
    ctx.lineWidth = 1;
    ctx.fillStyle = th.muted;
    ctx.textAlign = "center";
    for (let x = Math.ceil(x0 / sx) * sx; x <= x1 + sx * 1e-6; x += sx) {
      ctx.beginPath();
      ctx.moveTo(X(x), M.t);
      ctx.lineTo(X(x), M.t + ph);
      ctx.stroke();
      ctx.fillText(tick(Math.abs(x) < sx * 1e-6 ? 0 : x, sx), X(x), M.t + ph + 20);
    }
    ctx.textAlign = "right";
    for (let y = Math.ceil(y0 / sy) * sy; y <= y1 + sy * 1e-6; y += sy) {
      ctx.beginPath();
      ctx.moveTo(M.l, Y(y));
      ctx.lineTo(M.l + pw, Y(y));
      ctx.stroke();
      ctx.fillText(tick(Math.abs(y) < sy * 1e-6 ? 0 : y, sy), M.l - 5, Y(y) + 4);
    }
    ctx.strokeStyle = th.edge;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(M.l, M.t, pw, ph);
    ctx.fillStyle = th.fg;
    ctx.textAlign = "center";
    ctx.fillText(def.xLabel, M.l + pw / 2, h - 5);
    ctx.textAlign = "left";
    ctx.fillText(def.yLabel, M.l, 14);
    // čáry
    ctx.save();
    ctx.beginPath();
    ctx.rect(M.l, M.t, pw, ph);
    ctx.clip();
    for (const l of data.lines) {
      ctx.strokeStyle = l.color;
      ctx.lineWidth = l.dashed ? 1.6 : 2.2;
      ctx.setLineDash(l.dashed ? [5, 4] : []);
      ctx.beginPath();
      let pen = false;
      for (const q of l.pts) {
        if (!Number.isFinite(q.x) || !Number.isFinite(q.y)) {
          pen = false;
          continue;
        }
        if (pen) ctx.lineTo(X(q.x), Y(q.y));
        else ctx.moveTo(X(q.x), Y(q.y));
        pen = true;
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
    if (data.marker) {
      ctx.beginPath();
      ctx.arc(X(data.marker.x), Y(data.marker.y), 5, 0, Math.PI * 2);
      ctx.fillStyle = "#ff5a3c";
      ctx.fill();
      ctx.strokeStyle = th.fg;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    // kurzor
    if (cursor !== null) {
      const r = readoutAt(data, cursor);
      ctx.strokeStyle = th.fg;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(X(r.x), M.t);
      ctx.lineTo(X(r.x), M.t + ph);
      ctx.stroke();
      ctx.setLineDash([]);
      for (const row of r.rows) {
        ctx.beginPath();
        ctx.arc(X(row.x), Y(row.y), 4, 0, Math.PI * 2);
        ctx.fillStyle = row.color;
        ctx.fill();
        ctx.strokeStyle = th.fg;
        ctx.stroke();
      }
    }
    if (data.empty) {
      ctx.fillStyle = th.muted;
      ctx.textAlign = "center";
      ctx.fillText(T.ui.graphEmpty, w / 2, h / 2);
    }
  }, [box, data, cursor, def.xLabel, def.yLabel]);

  const setFromPointer = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const pw = r.width - M.l - M.r;
    setCursor(Math.min(1, Math.max(0, (e.clientX - r.left - M.l) / pw)));
  };

  const onKey = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const step = e.shiftKey ? 0.1 : 0.02;
    if (e.key === "ArrowLeft") setCursor((v) => Math.max(0, (v ?? 1) - step));
    else if (e.key === "ArrowRight") setCursor((v) => Math.min(1, (v ?? 0) + step));
    else if (e.key === "Home") setCursor(0);
    else if (e.key === "End") setCursor(1);
    else if (e.key === "Escape") setCursor(null);
    else return;
    e.preventDefault();
  };

  return (
    <figure className="min-w-0 rounded-xl border-2 border-[var(--edge)] bg-[var(--surface)] p-3">
      <figcaption className="mb-1 flex flex-wrap items-baseline justify-between gap-x-3 text-sm font-bold text-[var(--foreground)]">
        <span>{def.title}</span>
        <span className="flex flex-wrap gap-x-3 text-xs font-normal text-[var(--muted)]">
          {data.lines.map((l) => (
            <span key={l.id} className="inline-flex items-center gap-1">
              <span aria-hidden className="inline-block h-0.5 w-4" style={{ background: l.color, borderTop: l.dashed ? `2px dashed ${l.color}` : undefined, height: l.dashed ? 0 : 2 }} />
              {l.label}
            </span>
          ))}
        </span>
      </figcaption>
      <div className="relative h-52 w-full sm:h-56">
        <canvas
          ref={canvasRef}
          role="img"
          tabIndex={0}
          aria-label={`${def.title}. ${T.ui.graphCursor}`}
          className="block h-full w-full touch-pan-y rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-blue)]"
          onPointerMove={setFromPointer}
          onPointerDown={setFromPointer}
          onPointerLeave={() => setCursor(null)}
          onKeyDown={onKey}
        />
      </div>
      <p className="mt-1 min-h-[1.25rem] text-xs tabular-nums text-[var(--muted)]" aria-live="polite" aria-atomic="true">
        {readout && readout.rows.length > 0
          ? `${def.xLabel.replace(/\s*\[.*\]/, "")} = ${fmt(readout.x, 3)} · ${readout.rows.map((r) => `${r.label}: ${fmt(r.y, 3)}`).join(" · ")}`
          : readout
            ? `${def.xLabel.replace(/\s*\[.*\]/, "")} = ${fmt(readout.x, 3)}`
            : ""}
      </p>
    </figure>
  );
}
