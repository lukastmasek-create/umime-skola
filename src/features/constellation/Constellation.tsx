"use client";

import { canvasFontFamily } from "@/lib/canvas-font";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { buildAdjacency, dependentsOf, learningPath, prerequisitesOf, searchNodes } from "./graph";
import { computeLayout } from "./layout";
import { MASTERED_PERCENT, masteryBand } from "./progress";
import { T } from "./text";
import type { ConceptNode, ConstellationData, Mastery, PrereqEdge, ProgressResponse } from "./types";

type Cam = { x: number; y: number; k: number };
type Progress = { state: "loading" | "ok" | "error"; data: ProgressResponse | null };

const MIN_K = 0.25;
const MAX_K = 4;
const nodeRadius = (n: ConceptNode) => 4 + n.level * 1.2;

export default function Constellation({ data }: { data: ConstellationData }) {
  const { nodes, edges, subjects } = data;
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dirty = useRef(true);
  const camRef = useRef<Cam>({ x: 0, y: 0, k: 1 });
  const camTarget = useRef<Cam | null>(null);
  const sizeRef = useRef({ w: 800, h: 560, dpr: 1 });
  const hoverRef = useRef<string | null>(null);
  const kick = useRef<() => void>(() => {});
  // Označí plátno k překreslení a rozběhne smyčku (ta se mimo obrazovku nebo bez změn sama zastaví).
  const invalidate = useCallback(() => {
    dirty.current = true;
    kick.current();
  }, []);

  const [selected, setSelected] = useState<string | null>(null);
  const [subjectFilter, setSubjectFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [progress, setProgress] = useState<Progress>({ state: "loading", data: null });
  const [announce, setAnnounce] = useState("");

  const nodeById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const subjectInfo = useMemo(() => new Map(subjects.map((s) => [s.slug, s])), [subjects]);
  const adj = useMemo(() => buildAdjacency(nodes.map((n) => n.id), edges), [nodes, edges]);
  const pos = useMemo(() => computeLayout(nodes, edges, subjects.map((s) => s.slug)), [nodes, edges, subjects]);
  const edgeByPair = useMemo(() => new Map(edges.map((e) => [`${e.from}>${e.to}`, e])), [edges]);
  const mastery = useMemo<Record<string, Mastery>>(() => progress.data?.mastery ?? {}, [progress.data]);

  const visibleIds = useMemo(() => new Set(nodes.filter((n) => subjectFilter === "all" || n.subject === subjectFilter).map((n) => n.id)), [nodes, subjectFilter]);
  const hits = useMemo(() => searchNodes(nodes, query, (s) => subjectInfo.get(s)?.label ?? s).filter((n) => visibleIds.has(n.id)), [nodes, query, subjectInfo, visibleIds]);
  const hitSet = useMemo(() => new Set(hits.slice(0, 12).map((n) => n.id)), [hits]);

  const pre = useMemo(() => (selected ? prerequisitesOf(adj, selected) : new Set<string>()), [adj, selected]);
  const dep = useMemo(() => (selected ? dependentsOf(adj, selected) : new Set<string>()), [adj, selected]);

  // Stav pro vykreslování držíme v ref, aby se smyčka nemusela při každé změně znovu vytvářet.
  const view = useRef({ selected, subjectFilter, visibleIds, hitSet, pre, dep, mastery });
  useEffect(() => {
    view.current = { selected, subjectFilter, visibleIds, hitSet, pre, dep, mastery };
    invalidate();
  });

  // Skutečný pokrok z vlastního API.
  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/exp/konstelace", { signal: ctrl.signal, credentials: "same-origin" })
      .then((r) => (r.ok ? (r.json() as Promise<ProgressResponse>) : Promise.reject(new Error(String(r.status)))))
      .then((d) => setProgress({ state: "ok", data: d }))
      .catch((e) => {
        if (e?.name !== "AbortError") setProgress({ state: "error", data: null });
      });
    return () => ctrl.abort();
  }, []);

  const fit = useCallback(() => {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const id of visibleIds) {
      const p = pos.get(id);
      if (!p) continue;
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
    }
    if (!isFinite(minX)) return;
    const { w, h } = sizeRef.current;
    const k = Math.min(MAX_K, Math.max(MIN_K, Math.min(w / (maxX - minX + 120), h / (maxY - minY + 120))));
    const target = { x: (minX + maxX) / 2, y: (minY + maxY) / 2, k };
    if (prefersReducedMotion()) camRef.current = target;
    else camTarget.current = target;
    invalidate();
  }, [pos, visibleIds, invalidate]);

  const focusNode = useCallback(
    (id: string, zoom?: number) => {
      const p = pos.get(id);
      if (!p) return;
      const target = { x: p.x, y: p.y, k: Math.min(MAX_K, Math.max(camRef.current.k, zoom ?? 1.3)) };
      if (prefersReducedMotion()) camRef.current = target;
      else camTarget.current = target;
      invalidate();
    },
    [pos, invalidate],
  );

  const select = useCallback(
    (id: string | null, center = false) => {
      setSelected(id);
      const n = id ? nodeById.get(id) : null;
      setAnnounce(n ? T.selected(n.title) : "");
      if (id && center) focusNode(id);
    },
    [nodeById, focusNode],
  );

  useEffect(() => {
    fit();
    // Přizpůsobení jen při změně filtru a po prvním načtení rozměrů.
  }, [fit]);

  // Plátno: rozměry, vstup a vykreslování.
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let reduced = prefersReducedMotion();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = () => (reduced = prefersReducedMotion());
    mq.addEventListener("change", onMq);

    const resize = () => {
      const w = Math.max(200, wrap.clientWidth);
      const h = Math.max(240, wrap.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { w, h, dpr };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      invalidate();
    };
    const ro = new ResizeObserver(() => {
      resize();
      if (!camTarget.current && camRef.current.k === 1 && camRef.current.x === 0 && camRef.current.y === 0) fit();
    });
    ro.observe(wrap);
    resize();
    fit();

    const toWorld = (sx: number, sy: number) => {
      const c = camRef.current;
      const { w, h } = sizeRef.current;
      return { x: (sx - w / 2) / c.k + c.x, y: (sy - h / 2) / c.k + c.y };
    };
    const hit = (sx: number, sy: number): string | null => {
      const wpt = toWorld(sx, sy);
      const k = camRef.current.k;
      let best: string | null = null;
      let bestD = Infinity;
      for (const n of nodes) {
        if (!view.current.visibleIds.has(n.id)) continue;
        const p = pos.get(n.id)!;
        const d = Math.hypot(p.x - wpt.x, p.y - wpt.y);
        const lim = Math.max(nodeRadius(n) + 3, 11 / k);
        if (d < lim && d < bestD) {
          best = n.id;
          bestD = d;
        }
      }
      return best;
    };

    // Ukazatele (tažení, štípnutí).
    const pointers = new Map<number, { x: number; y: number }>();
    let moved = 0;
    let pinch = 0;
    const rectPos = (e: PointerEvent | WheelEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onDown = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, rectPos(e));
      moved = 0;
      camTarget.current = null;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = Math.hypot(a.x - b.x, a.y - b.y);
      }
    };
    const onMove = (e: PointerEvent) => {
      const p = rectPos(e);
      const prev = pointers.get(e.pointerId);
      if (prev) {
        const c = camRef.current;
        if (pointers.size === 1) {
          const dx = p.x - prev.x;
          const dy = p.y - prev.y;
          moved += Math.abs(dx) + Math.abs(dy);
          camRef.current = { ...c, x: c.x - dx / c.k, y: c.y - dy / c.k };
        }
        pointers.set(e.pointerId, p);
        if (pointers.size === 2) {
          const [a, b] = [...pointers.values()];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (pinch > 0) camRef.current = { ...camRef.current, k: Math.min(MAX_K, Math.max(MIN_K, camRef.current.k * (d / pinch))) };
          pinch = d;
          moved += 10;
        }
        invalidate();
      } else {
        const id = hit(p.x, p.y);
        if (id !== hoverRef.current) {
          hoverRef.current = id;
          canvas.style.cursor = id ? "pointer" : "grab";
          invalidate();
        }
      }
    };
    const onUp = (e: PointerEvent) => {
      const p = rectPos(e);
      const was = pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = 0;
      if (was && moved < 6 && pointers.size === 0) {
        const id = hit(p.x, p.y);
        select(id && id === view.current.selected ? null : id);
      }
    };
    const onLeave = () => {
      if (hoverRef.current) {
        hoverRef.current = null;
        invalidate();
      }
    };
    const zoomAt = (factor: number, sx: number, sy: number) => {
      const before = toWorld(sx, sy);
      const k = Math.min(MAX_K, Math.max(MIN_K, camRef.current.k * factor));
      const { w, h } = sizeRef.current;
      camRef.current = { k, x: before.x - (sx - w / 2) / k, y: before.y - (sy - h / 2) / k };
      camTarget.current = null;
      invalidate();
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const p = rectPos(e);
      zoomAt(Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0016)), p.x, p.y);
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    // Klávesnice: další téma ve směru šipky.
    const onKey = (e: KeyboardEvent) => {
      const v = view.current;
      const { w, h } = sizeRef.current;
      if (e.key === "+" || e.key === "=") return void (zoomAt(1.25, w / 2, h / 2), e.preventDefault());
      if (e.key === "-" || e.key === "_") return void (zoomAt(0.8, w / 2, h / 2), e.preventDefault());
      if (e.key === "0") return void (fit(), e.preventDefault());
      if (e.key === "Escape") return void select(null);
      const dir: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const d = dir[e.key];
      if (!d) return;
      e.preventDefault();
      const from = v.selected ? pos.get(v.selected) : toWorld(w / 2, h / 2);
      if (!from) return;
      let best: string | null = null;
      let bestScore = Infinity;
      for (const n of nodes) {
        if (n.id === v.selected || !v.visibleIds.has(n.id)) continue;
        const p = pos.get(n.id)!;
        const dx = p.x - from.x;
        const dy = p.y - from.y;
        const along = dx * d[0] + dy * d[1];
        if (along <= 0.5 && v.selected) continue;
        const across = Math.abs(dx * d[1] - dy * d[0]);
        // Preferujeme blízké uzly ve směru; boční odchylka se trestá víc než vzdálenost.
        const score = Math.max(along, 0) + across * 2;
        if (score < bestScore) {
          bestScore = score;
          best = n.id;
        }
      }
      if (best) select(best, true);
    };
    canvas.addEventListener("keydown", onKey);

    // Pozastavení mimo obrazovku nebo na skryté kartě.
    let onScreen = true;
    const io = new IntersectionObserver((es) => {
      onScreen = es[es.length - 1]?.isIntersecting ?? true;
      if (onScreen) schedule();
    });
    io.observe(wrap);
    const onVis = () => {
      if (!document.hidden) schedule();
    };
    document.addEventListener("visibilitychange", onVis);

    const palette = () => ({ edge: "rgba(160,170,230,0.20)" });

    let raf = 0;
    const frame = (now: number) => {
      raf = 0;
      if (document.hidden || !onScreen) return;
      const v = view.current;
      let animating = false;
      // Plynulý přesun kamery.
      const t = camTarget.current;
      if (t) {
        const c = camRef.current;
        const f = 0.18;
        const next = { x: c.x + (t.x - c.x) * f, y: c.y + (t.y - c.y) * f, k: c.k + (t.k - c.k) * f };
        const done = Math.abs(t.x - next.x) < 0.3 && Math.abs(t.y - next.y) < 0.3 && Math.abs(t.k - next.k) < 0.003;
        camRef.current = done ? t : next;
        if (done) camTarget.current = null;
        else animating = true;
        dirty.current = true;
      }
      const highlight = !!v.selected && (v.pre.size > 0 || v.dep.size > 0);
      const flow = highlight && !reduced;
      if (flow) animating = true;

      if (dirty.current || flow) {
        dirty.current = false;
        draw(ctx, now, flow);
      }
      if (animating || dirty.current) schedule();
    };
    const schedule = () => {
      if (!raf && !document.hidden && onScreen) raf = requestAnimationFrame(frame);
    };
    kick.current = schedule;

    const colors = new Map(subjects.map((s) => [s.slug, s.color]));
    function draw(g: CanvasRenderingContext2D, now: number, flow: boolean) {
      const { w, h, dpr } = sizeRef.current;
      const c = camRef.current;
      const v = view.current;
      const pal = palette();
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      const sx = (x: number) => (x - c.x) * c.k + w / 2;
      const sy = (y: number) => (y - c.y) * c.k + h / 2;
      const inView = (x: number, y: number, m = 40) => x > -m && x < w + m && y > -m && y < h + m;
      const sel = v.selected;

      // Nezvýrazněné hrany (jedním tahem).
      g.lineWidth = 1;
      g.strokeStyle = pal.edge;
      g.beginPath();
      for (const e of edges) {
        const a = pos.get(e.from)!;
        const b = pos.get(e.to)!;
        if (!v.visibleIds.has(e.from) || !v.visibleIds.has(e.to)) continue;
        if (sel && isHighlightEdge(e, sel, v)) continue;
        const ax = sx(a.x), ay = sy(a.y), bx = sx(b.x), by = sy(b.y);
        if (!inView(ax, ay, 200) && !inView(bx, by, 200)) continue;
        g.moveTo(ax, ay);
        g.lineTo(bx, by);
      }
      g.globalAlpha = sel ? 0.45 : 1;
      g.stroke();
      g.globalAlpha = 1;

      // Zvýrazněné cesty: předpoklady zlatě, navazující azurově, s tekoucími tečkami.
      if (sel) {
        for (const e of edges) {
          if (!isHighlightEdge(e, sel, v)) continue;
          const a = pos.get(e.from)!;
          const b = pos.get(e.to)!;
          const ax = sx(a.x), ay = sy(a.y), bx = sx(b.x), by = sy(b.y);
          const up = v.pre.has(e.from) && (v.pre.has(e.to) || e.to === sel);
          g.strokeStyle = up ? "rgba(255,209,102,0.95)" : "rgba(95,214,255,0.95)";
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(ax, ay);
          g.lineTo(bx, by);
          g.stroke();
          if (flow) {
            const phase = (now / 1600 + (Math.abs(Math.round(a.x * 7 + b.y * 3)) % 10) / 10) % 1;
            g.fillStyle = up ? "#fff3c4" : "#d9f6ff";
            g.beginPath();
            g.arc(ax + (bx - ax) * phase, ay + (by - ay) * phase, 2.6, 0, Math.PI * 2);
            g.fill();
          } else {
            // Bez pohybu: šipka uprostřed hrany ukazuje směr „předpoklad -> navazující“.
            const mx = (ax + bx) / 2, my = (ay + by) / 2, ang = Math.atan2(by - ay, bx - ax);
            g.fillStyle = g.strokeStyle;
            g.beginPath();
            g.moveTo(mx + Math.cos(ang) * 5, my + Math.sin(ang) * 5);
            g.lineTo(mx + Math.cos(ang + 2.5) * 5, my + Math.sin(ang + 2.5) * 5);
            g.lineTo(mx + Math.cos(ang - 2.5) * 5, my + Math.sin(ang - 2.5) * 5);
            g.closePath();
            g.fill();
          }
        }
      }

      // Hvězdy.
      const labels: { text: string; x: number; y: number; strong: boolean }[] = [];
      for (const n of nodes) {
        const p = pos.get(n.id)!;
        const x = sx(p.x), y = sy(p.y);
        if (!inView(x, y)) continue;
        const visible = v.visibleIds.has(n.id);
        const m = v.mastery[n.id];
        const band = masteryBand(m);
        const r = nodeRadius(n) * Math.max(0.7, Math.min(1.8, c.k));
        const color = colors.get(n.subject) ?? "#ffffff";
        const related = !sel || n.id === sel || v.pre.has(n.id) || v.dep.has(n.id);
        g.globalAlpha = !visible ? 0.12 : related ? 1 : 0.35;
        if (band === "none") {
          // Bez dat: prázdný kroužek, jen obrys.
          g.strokeStyle = color;
          g.lineWidth = 1.6;
          g.beginPath();
          g.arc(x, y, r, 0, Math.PI * 2);
          g.stroke();
        } else {
          g.fillStyle = color;
          g.globalAlpha *= 0.35 + 0.65 * (m!.best / 100);
          g.shadowColor = color;
          g.shadowBlur = band === "mastered" ? 14 : 5;
          g.beginPath();
          g.arc(x, y, r, 0, Math.PI * 2);
          g.fill();
          g.shadowBlur = 0;
          g.globalAlpha = !visible ? 0.12 : related ? 1 : 0.35;
          // Oblouk kolem hvězdy = podíl nejlepšího výsledku.
          g.strokeStyle = band === "mastered" ? "#7dffb3" : band === "progress" ? "#ffd166" : "#ff8a8a";
          g.lineWidth = 2;
          g.beginPath();
          g.arc(x, y, r + 3, -Math.PI / 2, -Math.PI / 2 + (m!.best / 100) * Math.PI * 2);
          g.stroke();
        }
        if (v.hitSet.has(n.id) && visible) {
          g.globalAlpha = 1;
          g.strokeStyle = "#ffffff";
          g.setLineDash([3, 3]);
          g.lineWidth = 1.5;
          g.beginPath();
          g.arc(x, y, r + 8, 0, Math.PI * 2);
          g.stroke();
          g.setLineDash([]);
        }
        if (n.id === sel || n.id === hoverRef.current) {
          g.globalAlpha = 1;
          g.strokeStyle = "#ffffff";
          g.lineWidth = 2.5;
          g.beginPath();
          g.arc(x, y, r + 7, 0, Math.PI * 2);
          g.stroke();
        }
        g.globalAlpha = 1;
        const focus = n.id === sel || n.id === hoverRef.current || v.hitSet.has(n.id) || (sel && (v.pre.has(n.id) || v.dep.has(n.id)) && c.k > 0.6);
        if (visible && (focus || c.k >= 1.5)) labels.push({ text: n.title, x, y: y + r + 19, strong: !!focus });
      }

      // Názvy předmětů při malém přiblížení.
      if (c.k < 1.1 && v.subjectFilter === "all") {
        g.font = `700 17px ${canvasFontFamily()}`;
        g.textAlign = "center";
        for (const s of subjects) {
          const members = nodes.filter((n) => n.subject === s.slug);
          if (!members.length) continue;
          let cx = 0, cy = 0;
          for (const n of members) {
            const p = pos.get(n.id)!;
            cx += p.x;
            cy += p.y;
          }
          cx /= members.length;
          cy /= members.length;
          g.fillStyle = s.color;
          g.globalAlpha = 0.9;
          g.fillText(s.label, sx(cx), sy(cy) - 30 * Math.max(c.k, 0.6));
        }
        g.globalAlpha = 1;
      }

      // Popisky (nakonec, aby je nepřekrývaly hvězdy).
      g.textAlign = "center";
      for (const l of labels) {
        g.font = `${l.strong ? 700 : 500} 16px ${canvasFontFamily()}`;
        g.lineWidth = 3;
        g.strokeStyle = "rgba(10,12,30,0.85)";
        g.strokeText(l.text, l.x, l.y);
        g.fillStyle = "#f1f2ff";
        g.fillText(l.text, l.x, l.y);
      }
    }
    function isHighlightEdge(e: PrereqEdge, sel: string, v: typeof view.current) {
      const upstream = (e.to === sel || v.pre.has(e.to)) && v.pre.has(e.from);
      const downstream = (e.from === sel || v.dep.has(e.from)) && v.dep.has(e.to);
      return upstream || downstream;
    }

    invalidate();
    schedule();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      kick.current = () => {};
      io.disconnect();
      ro.disconnect();
      mq.removeEventListener("change", onMq);
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("keydown", onKey);
    };
  }, [nodes, edges, subjects, pos, fit, select, invalidate]);

  const sel = selected ? nodeById.get(selected) : undefined;
  const selMastery = selected ? mastery[selected] : undefined;
  const directPre = selected ? (adj.inn.get(selected) ?? []) : [];
  const directDep = selected ? (adj.out.get(selected) ?? []) : [];
  const known = useMemo(() => new Set(Object.entries(mastery).filter(([, m]) => m.best >= MASTERED_PERCENT).map(([id]) => id)), [mastery]);
  const path = useMemo(() => (selected ? learningPath(adj, selected, known) : []), [adj, selected, known]);
  const zoomBy = (f: number) => {
    const c = camRef.current;
    camRef.current = { ...c, k: Math.min(MAX_K, Math.max(MIN_K, c.k * f)) };
    invalidate();
  };

  const NodeButton = ({ id, extra }: { id: string; extra?: string }) => {
    const n = nodeById.get(id)!;
    const b = masteryBand(mastery[id]);
    return (
      <button type="button" className="kon-link" onClick={() => select(id, true)}>
        {n.title}
        <span className="kon-sub"> · {subjectInfo.get(n.subject)?.label}{b === "none" ? "" : ` · ${mastery[id].best} %`}{extra ? ` · ${extra}` : ""}</span>
      </button>
    );
  };

  const statusText =
    progress.state === "loading" ? T.loadingProgress : progress.state === "error" ? T.progressError : !progress.data?.loggedIn ? T.noDataLoggedOut : "";

  return (
    <div className="kon-root space-y-4">
      <style>{CSS}</style>
      <div className="kon-card flex flex-wrap items-end gap-3">
        <label className="min-w-[14rem] flex-1 text-sm font-bold" htmlFor="kon-search">
          {T.search}
          <input
            id="kon-search"
            type="search"
            className="kon-input mt-1 w-full"
            placeholder={T.searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && hits[0]) select(hits[0].id, true);
            }}
            aria-describedby="kon-search-res"
          />
        </label>
        <label className="text-sm font-bold" htmlFor="kon-subject">
          {T.subject}
          <select id="kon-subject" className="kon-input mt-1 block" value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}>
            <option value="all">{T.allSubjects}</option>
            {subjects.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.label} ({s.count})
              </option>
            ))}
          </select>
        </label>
        <div className="flex gap-2" role="group" aria-label="Zobrazení">
          <button type="button" className="kon-btn" onClick={() => zoomBy(1.25)} aria-label={T.zoomIn}>+</button>
          <button type="button" className="kon-btn" onClick={() => zoomBy(0.8)} aria-label={T.zoomOut}>−</button>
          <button type="button" className="kon-btn" onClick={fit}>{T.fit}</button>
        </div>
        <div id="kon-search-res" className="basis-full text-sm" aria-live="polite">
          {query.trim() ? (
            hits.length ? (
              <ul className="flex flex-wrap gap-2">
                {hits.slice(0, 8).map((n) => (
                  <li key={n.id}>
                    <button type="button" className="kon-chip" onClick={() => select(n.id, true)}>
                      {n.title} <span className="kon-sub">· {subjectInfo.get(n.subject)?.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              T.noMatch
            )
          ) : (
            <span className="text-[var(--muted)]">{T.loadedSummary(nodes.length, edges.length)}</span>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div>
          <div ref={wrapRef} className="kon-stage">
            <canvas ref={canvasRef} className="kon-canvas" tabIndex={0} role="application" aria-label={T.mapLabel} aria-describedby="kon-help" style={{ cursor: "grab" }} />
          </div>
          <p id="kon-help" className="mt-2 text-xs text-[var(--muted)]">{T.keyboardHelp}</p>
          <p className="sr-only" role="status" aria-live="polite">{announce}</p>
          <div className="kon-card mt-2 text-xs">
            <strong>{T.legendTitle}:</strong>
            <ul className="mt-1 grid gap-1 sm:grid-cols-2">
              <li>○ {T.legendNone}</li>
              <li>◔ {T.legendStart}</li>
              <li>◑ {T.legendProgress}</li>
              <li>● {T.legendMastered}</li>
            </ul>
            <p className="mt-1 text-[var(--muted)]">{T.legendPrereq} {T.legendNote} {T.basisNote}</p>
          </div>
        </div>

        <aside className="kon-card space-y-3 text-sm" aria-label={T.detail} aria-live="polite">
          {statusText && <p className="text-[var(--muted)]">{statusText}</p>}
          {!sel ? (
            <p className="text-[var(--muted)]">{T.nothingSelected}</p>
          ) : (
            <>
              <div>
                <h2 className="text-lg font-bold leading-tight">{sel.title}</h2>
                <p className="text-[var(--muted)]">{subjectInfo.get(sel.subject)?.label} · {T.level(sel.level)}</p>
                {!visibleIds.has(sel.id) && <p className="text-xs">{T.notVisible}</p>}
              </div>
              <div>
                <h3 className="font-bold">{T.mastery}</h3>
                {selMastery ? (
                  <ul className="mt-1 space-y-0.5">
                    <li>{T.best}: <strong>{selMastery.best} %</strong></li>
                    <li>{T.tests}: {selMastery.tests}</li>
                    {selMastery.last && <li>{T.lastTest}: {selMastery.last}</li>}
                    <li className="text-xs text-[var(--muted)]">{T.fromCourses}: {selMastery.courses.join(", ")}</li>
                  </ul>
                ) : progress.state === "ok" && progress.data?.loggedIn ? (
                  <p className="mt-1">{T.noDataTopic}</p>
                ) : (
                  <p className="mt-1 text-[var(--muted)]">{progress.state === "loading" ? T.loadingProgress : progress.state === "error" ? T.progressError : T.noDataLoggedOut}</p>
                )}
              </div>
              <div>
                <h3 className="font-bold">{T.prerequisites}</h3>
                {directPre.length ? (
                  <ul className="mt-1 space-y-1">
                    {directPre.map((id) => {
                      const e = edgeByPair.get(`${id}>${sel.id}`);
                      return (
                        <li key={id}>
                          <NodeButton id={id} extra={e?.kind === "chronologie" ? T.chronology : undefined} />
                          {e && <span className="block text-xs text-[var(--muted)]">{T.because}: {e.basis}</span>}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="mt-1 text-[var(--muted)]">{T.none}</p>
                )}
              </div>
              <div>
                <h3 className="font-bold">{T.dependents}</h3>
                {directDep.length ? (
                  <ul className="mt-1 space-y-1">
                    {directDep.map((id) => (
                      <li key={id}><NodeButton id={id} /></li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-[var(--muted)]">{T.none}</p>
                )}
              </div>
              {path.length > 1 && (
                <div>
                  <h3 className="font-bold">{T.learnPath}</h3>
                  <p className="text-xs text-[var(--muted)]">{T.learnPathNote}</p>
                  <ol className="mt-1 list-decimal space-y-1 pl-5">
                    {path.map((id) => (
                      <li key={id}><NodeButton id={id} /></li>
                    ))}
                  </ol>
                </div>
              )}
              <a className="kon-btn inline-block" href={`/cs/materialy/${sel.subject}/${sel.slug}`}>{T.openMaterial}</a>
            </>
          )}
        </aside>
      </div>

      <section className="kon-card" aria-labelledby="kon-list-h">
        <h2 id="kon-list-h" className="text-lg font-bold">{T.listTitle}</h2>
        <p className="text-sm text-[var(--muted)]">{T.listLead}</p>
        <div className="kon-list mt-2" tabIndex={0} role="region" aria-label={T.listTitle}>
          {subjects
            .filter((s) => subjectFilter === "all" || s.slug === subjectFilter)
            .map((s) => (
              <div key={s.slug} className="mb-3">
                <h3 className="font-bold" style={{ color: s.color }}>{s.label}</h3>
                <ul className="mt-1 grid gap-1 sm:grid-cols-2">
                  {nodes
                    .filter((n) => n.subject === s.slug)
                    .map((n) => {
                      const pcount = (adj.inn.get(n.id) ?? []).length;
                      const m = mastery[n.id];
                      return (
                        <li key={n.id}>
                          <button type="button" className={`kon-link ${selected === n.id ? "is-sel" : ""}`} aria-pressed={selected === n.id} onClick={() => select(n.id, true)}>
                            {n.title}
                            <span className="kon-sub"> · {T.level(n.level)} · {T.hasPrereq(pcount)} · {m ? `${m.best} %` : "nemáme data"}</span>
                          </button>
                        </li>
                      );
                    })}
                </ul>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}

const CSS = `
.kon-card{border:2px solid var(--edge,#3b3f66);border-radius:12px;background:var(--surface,#171a33);padding:12px}
.kon-input{border:2px solid var(--edge,#3b3f66);border-radius:8px;background:transparent;color:inherit;padding:8px 10px;font-weight:400}
.kon-input option{color:var(--foreground);background:var(--surface)}
.kon-btn,.kon-chip{border:2px solid var(--edge,#3b3f66);border-radius:8px;background:transparent;color:inherit;padding:6px 12px;font-size:1rem;cursor:pointer}
.kon-chip{border-radius:999px;padding:3px 10px}
.kon-btn:hover,.kon-chip:hover{background:rgba(124,108,255,.18)}
.kon-btn:focus-visible,.kon-chip:focus-visible,.kon-input:focus-visible,.kon-link:focus-visible,.kon-canvas:focus-visible,.kon-list:focus-visible{outline:3px solid #ffd166;outline-offset:2px}
.kon-stage{position:relative;height:min(70vh,40rem);min-height:22rem;border-radius:12px;overflow:hidden;border:2px solid var(--edge,#3b3f66);background:radial-gradient(ellipse at 50% 40%,#1d2150 0%,#0b0d22 75%)}
.kon-canvas{display:block;touch-action:none}
.kon-link{background:none;border:0;color:inherit;text-align:left;padding:2px 0;cursor:pointer;text-decoration:underline;text-decoration-color:rgba(160,170,230,.5);text-underline-offset:3px}
.kon-link.is-sel{font-weight:700;text-decoration-color:#ffd166}
.kon-sub{color:var(--muted);font-size:1rem}
.kon-list{max-height:22rem;overflow:auto;padding-right:6px}
`;
