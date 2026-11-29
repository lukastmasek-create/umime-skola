"use client";

import dynamic from "next/dynamic";
import { useEffect, useId, useMemo, useState } from "react";
import { MODEL_ENTRIES } from "./catalog";
import { searchModels } from "./search";
import { CATEGORY_LABELS, UI } from "./text";
import type { CategoryId, ModelEntry } from "./types";

const Viewer3D = dynamic(() => import("./Viewer3D"), {
  ssr: false,
  loading: () => (
    <div className="enc3d-placeholder" role="status">
      {UI.loading}
    </div>
  ),
});

function hasWebgl(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    return !!gl;
  } catch {
    return false;
  }
}

const CATEGORY_IDS = Object.keys(CATEGORY_LABELS) as CategoryId[];

function Fallback({ models }: { models: ModelEntry[] }) {
  return (
    <section aria-labelledby="enc3d-fallback" className="enc3d-card">
      <h2 id="enc3d-fallback" className="text-xl font-bold">
        {UI.fallbackTitle}
      </h2>
      <p className="mt-1 text-sm text-[var(--muted)]">{UI.noWebgl}</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {models.map((m) => (
          <article key={m.id} className="enc3d-card">
            <h3 className="font-bold">{m.title}</h3>
            <p className="text-sm text-[var(--muted)]">{m.summary}</p>
            <ul className="mt-2 space-y-1 text-sm">
              {m.parts.map((p, i) => (
                <li key={p.id}>
                  <strong>{m.partTexts[i].name}:</strong> {m.partTexts[i].description}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-[var(--muted)]">
              <strong>{UI.accuracy}:</strong> {m.accuracy}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

function ModelPanel({ model, partFilter, onError }: { model: ModelEntry; partFilter: string[]; onError: (m: string) => void }) {
  const id = useId();
  const [selected, setSelected] = useState<string | null>(null);
  const [explode, setExplode] = useState(0);
  const [crossOn, setCrossOn] = useState(!!model.crossSection?.startOn);
  const cs = model.crossSection;
  const [crossPos, setCrossPos] = useState(cs ? (cs.startOn ? 0 : cs.max) : 0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [isolate, setIsolate] = useState(false);
  const [labels, setLabels] = useState(true);
  const [resetKey, setResetKey] = useState(0);

  const selIndex = selected ? model.parts.findIndex((p) => p.id === selected) : -1;
  const selText = selIndex >= 0 ? model.partTexts[selIndex] : null;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-3">
        <div className="enc3d-viewer">
          <Viewer3D
            model={model}
            selected={selected}
            onSelect={setSelected}
            explode={explode}
            crossOn={crossOn}
            crossPos={crossPos}
            playing={playing}
            speed={speed}
            isolate={isolate}
            showLabels={labels}
            resetKey={resetKey}
            onError={onError}
          />
          <p id="enc3d-help" className="enc3d-help">
            {UI.controlsHelp}
          </p>
        </div>

        <div className="enc3d-card grid gap-3 sm:grid-cols-2">
          <label className="block text-sm" htmlFor={`${id}-ex`}>
            <span className="font-bold">{UI.explode}</span> <span className="text-[var(--muted)]">{Math.round(explode * 100)} %</span>
            <input id={`${id}-ex`} type="range" min={0} max={1} step={0.01} value={explode} onChange={(e) => setExplode(Number(e.target.value))} className="mt-1 w-full" aria-describedby={`${id}-exh`} />
            <span id={`${id}-exh`} className="block text-xs text-[var(--muted)]">
              {UI.explodeHint}
            </span>
          </label>

          {cs && (
            <div className="text-sm">
              <label className="flex items-center gap-2 font-bold">
                <input type="checkbox" checked={crossOn} onChange={(e) => setCrossOn(e.target.checked)} />
                {UI.crossSectionOn}
              </label>
              <label className="mt-1 block" htmlFor={`${id}-cs`}>
                <span className="text-[var(--muted)]">{UI.crossSectionPos}</span>
                <input id={`${id}-cs`} type="range" min={cs.min} max={cs.max} step={0.05} value={crossPos} disabled={!crossOn} onChange={(e) => setCrossPos(Number(e.target.value))} className="w-full" />
              </label>
              <span className="block text-xs text-[var(--muted)]">{UI.crossSectionNote}</span>
            </div>
          )}

          {model.animated && (
            <div className="text-sm">
              <div className="flex items-center gap-2">
                <button type="button" className="enc3d-btn" onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>
                  {playing ? UI.pause : UI.play}
                </button>
                <label className="flex flex-1 items-center gap-2" htmlFor={`${id}-sp`}>
                  <span className="text-[var(--muted)]">{UI.speed}</span>
                  <input id={`${id}-sp`} type="range" min={0.1} max={3} step={0.1} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full" />
                </label>
              </div>
              <span className="mt-1 block text-xs text-[var(--muted)]">{UI.paused}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={isolate} onChange={(e) => setIsolate(e.target.checked)} />
              {UI.isolate}
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} />
              {UI.hotspotsOn}
            </label>
            <button type="button" className="enc3d-btn" onClick={() => setResetKey((k) => k + 1)}>
              {UI.resetView}
            </button>
          </div>
        </div>
      </div>

      <aside className="space-y-3" aria-label={UI.parts}>
        <div className="enc3d-card" aria-live="polite">
          {selText ? (
            <>
              <h3 className="font-bold">{selText.name}</h3>
              <p className="mt-1 text-sm">{selText.description}</p>
              <button type="button" className="enc3d-btn mt-2" onClick={() => setSelected(null)}>
                {UI.clearSelection}
              </button>
            </>
          ) : (
            <p className="text-sm text-[var(--muted)]">{UI.noSelection}</p>
          )}
        </div>
        <div className="enc3d-card">
          <h3 className="font-bold">{UI.parts}</h3>
          <ol className="mt-2 space-y-1">
            {model.parts.map((p, i) => {
              const hit = partFilter.includes(p.id);
              return (
                <li key={p.id}>
                  <button type="button" className={`enc3d-part ${selected === p.id ? "is-selected" : ""} ${hit ? "is-hit" : ""}`} aria-pressed={selected === p.id} onClick={() => setSelected(selected === p.id ? null : p.id)}>
                    <span className="enc3d-num" aria-hidden>
                      {i + 1}
                    </span>
                    {model.partTexts[i].name}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="enc3d-card text-sm">
          <h3 className="font-bold">{UI.accuracy}</h3>
          <p className="mt-1 text-[var(--muted)]">{model.accuracy}</p>
        </div>
      </aside>
    </div>
  );
}

export default function Encyclopedia3D() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [modelId, setModelId] = useState(MODEL_ENTRIES[0].id);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Zjištění WebGL je možné až v prohlížeči (po hydrataci).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWebgl(hasWebgl());
  }, []);

  const hits = useMemo(() => searchModels(MODEL_ENTRIES, query, category), [query, category]);
  const current = MODEL_ENTRIES.find((m) => m.id === modelId) ?? MODEL_ENTRIES[0];
  const currentHit = hits.find((h) => h.model.id === current.id);

  return (
    <div className="enc3d-root space-y-4">
      <style>{CSS}</style>
      <div className="enc3d-card">
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-[14rem] flex-1 text-sm font-bold" htmlFor="enc3d-search">
            {UI.search}
            <input id="enc3d-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={UI.searchPlaceholder} className="enc3d-input mt-1 w-full" />
          </label>
          <div role="group" aria-label="Kategorie" className="flex flex-wrap gap-2">
            {(["all", ...CATEGORY_IDS] as const).map((c) => (
              <button key={c} type="button" className={`enc3d-chip ${category === c ? "is-on" : ""}`} aria-pressed={category === c} onClick={() => setCategory(c)}>
                {c === "all" ? UI.allCategories : CATEGORY_LABELS[c]}
              </button>
            ))}
          </div>
        </div>
        <ul className="mt-3 flex flex-wrap gap-2" aria-label={UI.models}>
          {hits.map(({ model, partIds }) => (
            <li key={model.id}>
              <button type="button" className={`enc3d-chip ${model.id === current.id ? "is-on" : ""}`} aria-pressed={model.id === current.id} onClick={() => setModelId(model.id)}>
                {model.title}
                {partIds.length > 0 && <span className="ml-1 text-xs opacity-80">({partIds.length})</span>}
              </button>
            </li>
          ))}
          {hits.length === 0 && <li className="text-sm text-[var(--muted)]">{UI.noResults}</li>}
        </ul>
      </div>

      {webgl === false || error ? (
        <>
          {error && <p role="alert" className="enc3d-card text-sm">{error}</p>}
          <Fallback models={hits.length ? hits.map((h) => h.model) : MODEL_ENTRIES} />
        </>
      ) : webgl === null ? (
        <div className="enc3d-placeholder" role="status">
          {UI.loading}
        </div>
      ) : (
        <section aria-labelledby="enc3d-title">
          <div className="mb-2">
            <h2 id="enc3d-title" className="text-2xl font-bold">
              {current.title} <span className="text-base font-normal text-[var(--muted)]">{current.subtitle}</span>
            </h2>
            <p className="max-w-3xl text-sm">{current.summary}</p>
          </div>
          <ModelPanel key={current.id} model={current} partFilter={currentHit?.partIds ?? []} onError={setError} />
        </section>
      )}
    </div>
  );
}

const CSS = `
.enc3d-card{border:2px solid var(--edge,#3b3f66);border-radius:12px;background:var(--surface,#171a33);padding:12px}
.enc3d-input{border:2px solid var(--edge,#3b3f66);border-radius:8px;background:transparent;color:inherit;padding:8px 10px;font-weight:400}
.enc3d-chip,.enc3d-btn{border:2px solid var(--edge,#3b3f66);border-radius:999px;background:transparent;color:inherit;padding:4px 12px;font-size:.875rem;cursor:pointer}
.enc3d-btn{border-radius:8px}
.enc3d-chip.is-on{background:#7c6cff;border-color:#7c6cff;color:#fff}
.enc3d-chip:focus-visible,.enc3d-btn:focus-visible,.enc3d-part:focus-visible,.enc3d-input:focus-visible,.enc3d-canvas:focus-visible{outline:3px solid #ffd166;outline-offset:2px}
.enc3d-viewer{position:relative}
.enc3d-stage{position:relative;height:min(68vh,36rem);min-height:20rem;border-radius:12px;overflow:hidden;border:2px solid var(--edge,#3b3f66);background:radial-gradient(ellipse at 50% 35%,#2a2f5c 0%,#12142a 70%)}
.enc3d-canvas{position:absolute;inset:0;touch-action:none}
.enc3d-labels{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.enc3d-hotspot{position:absolute;left:0;top:0;width:22px;height:22px;border-radius:50%;border:2px solid #fff;background:rgba(124,108,255,.85);color:#fff;font-size:11px;font-weight:700;line-height:1;pointer-events:auto;cursor:pointer;padding:0}
.enc3d-hotspot.is-selected{background:#ffb703;color:#000;box-shadow:0 0 0 4px rgba(255,183,3,.35)}
.enc3d-help{position:absolute;left:10px;bottom:6px;right:10px;margin:0;font-size:.7rem;color:#c8cbe6;pointer-events:none;text-shadow:0 1px 2px #000}
.enc3d-placeholder{display:flex;align-items:center;justify-content:center;min-height:20rem;border-radius:12px;border:2px dashed var(--edge,#3b3f66);color:var(--muted,#aab)}
.enc3d-part{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border:2px solid transparent;border-radius:8px;background:transparent;color:inherit;padding:4px 6px;font-size:.875rem;cursor:pointer}
.enc3d-part:hover{background:rgba(124,108,255,.15)}
.enc3d-part.is-selected{border-color:#ffb703;background:rgba(255,183,3,.12)}
.enc3d-part.is-hit{text-decoration:underline}
.enc3d-num{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;background:#7c6cff;color:#fff;font-size:11px;font-weight:700;flex:none}
@media (prefers-reduced-motion:reduce){.enc3d-root *{transition:none!important;animation:none!important}}
`;
