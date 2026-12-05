"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { PALETTE_ROWS, isHex } from "@/lib/avatar-custom";
import { contrastRatio, hexToHsv, hsvToHex, normalizeHexInput, readableOn, type Hsv } from "@/lib/color-math";
import "./wardrobe.css";

export type ColorEditorLabels = {
  pad: string;
  hue: string;
  hex: string;
  hexInvalid: string;
  reset: string;
  custom: string;
  contrastOn: string;
  contrastGood: string;
  contrastLow: string;
  current: string;
  original: string;
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

// Pokročilý výběr barvy: plocha sytost/jas, posuvník odstínu, hex, paleta, systémový výběr.
export function ColorEditor({
  value,
  onChange,
  labels,
  shades,
  idPrefix = "wd-color",
}: {
  value: string | undefined;
  onChange: (hex: string | null) => void;
  labels: ColorEditorLabels;
  shades: Record<"light" | "bright" | "dark", string>;
  idPrefix?: string;
}) {
  const [hsv, setHsv] = useState<Hsv>(() => (value ? hexToHsv(value) : null) ?? { h: 0, s: 0, v: 1 });
  const [text, setText] = useState(value ?? "");
  const [invalid, setInvalid] = useState(false);
  const padRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  // Vnější změna (paleta, reset, jiná část): přebrat hodnotu, odstín nechat, když je sytost 0.
  useEffect(() => {
    if (!value) {
      setText("");
      setInvalid(false);
      return;
    }
    setHsv((cur) => {
      if (hsvToHex(cur) === value) return cur;
      const next = hexToHsv(value);
      if (!next) return cur;
      return next.s === 0 || next.v === 0 ? { ...next, h: cur.h } : next;
    });
    setText(value);
    setInvalid(false);
  }, [value]);

  function commit(next: Hsv) {
    setHsv(next);
    const hex = hsvToHex(next);
    setText(hex);
    setInvalid(false);
    onChange(hex);
  }

  function fromPointer(e: PointerEvent<HTMLDivElement>) {
    const r = padRef.current?.getBoundingClientRect();
    if (!r || r.width === 0 || r.height === 0) return;
    commit({ h: hsv.h, s: clamp01((e.clientX - r.left) / r.width), v: clamp01(1 - (e.clientY - r.top) / r.height) });
  }

  function onPadKey(e: KeyboardEvent<HTMLDivElement>) {
    const step = e.shiftKey ? 0.1 : 0.02;
    let { s, v } = hsv;
    switch (e.key) {
      case "ArrowLeft": s -= step; break;
      case "ArrowRight": s += step; break;
      case "ArrowUp": v += step; break;
      case "ArrowDown": v -= step; break;
      case "Home": s = 0; break;
      case "End": s = 1; break;
      case "PageUp": v = 1; break;
      case "PageDown": v = 0; break;
      default: return;
    }
    e.preventDefault();
    commit({ h: hsv.h, s: clamp01(s), v: clamp01(v) });
  }

  function onHex(raw: string) {
    setText(raw);
    const n = normalizeHexInput(raw);
    if (n) {
      setInvalid(false);
      const next = hexToHsv(n);
      if (next) setHsv(next.s === 0 || next.v === 0 ? { ...next, h: hsv.h } : next);
      onChange(n);
    } else setInvalid(raw.trim() !== "");
  }

  function onHexBlur() {
    if (!normalizeHexInput(text)) {
      setText(value ?? "");
      setInvalid(false);
    }
  }

  const shown = value ?? hsvToHex(hsv);
  const ink = readableOn(shown);
  const ratio = contrastRatio(shown, ink);
  const pct = (n: number) => Math.round(n * 100);
  const hueId = `${idPrefix}-hue`;
  const hexId = `${idPrefix}-hex`;

  return (
    <div className="wd-ce">
      <div
        ref={padRef}
        className="wd-ce-pad"
        style={{ ["--wd-hue" as string]: `${Math.round(hsv.h)}` }}
        role="slider"
        tabIndex={0}
        aria-label={labels.pad}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct(hsv.s)}
        aria-valuetext={`${pct(hsv.s)} % / ${pct(hsv.v)} %, ${shown}`}
        onKeyDown={onPadKey}
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.focus();
          fromPointer(e);
        }}
        onPointerMove={(e) => dragging.current && fromPointer(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <span className="wd-ce-thumb" aria-hidden="true" style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: shown }} />
      </div>

      <label className="wd-ce-field" htmlFor={hueId}>
        <span>{labels.hue}</span>
        <input
          id={hueId}
          type="range"
          className="wd-ce-hue"
          min={0}
          max={360}
          step={1}
          value={Math.round(hsv.h)}
          aria-valuetext={`${Math.round(hsv.h)}°`}
          onChange={(e) => commit({ ...hsv, h: Number(e.currentTarget.value) })}
        />
      </label>

      <div className="wd-ce-row">
        <label className="wd-ce-field wd-ce-hexbox" htmlFor={hexId}>
          <span>{labels.hex}</span>
          <input
            id={hexId}
            type="text"
            className="wd-input"
            inputMode="text"
            autoComplete="off"
            spellCheck={false}
            maxLength={7}
            value={text}
            placeholder="#aabbcc"
            aria-invalid={invalid}
            aria-describedby={invalid ? `${hexId}-err` : undefined}
            onChange={(e) => onHex(e.currentTarget.value)}
            onBlur={onHexBlur}
          />
        </label>
        <div className="wd-ce-preview" style={{ background: shown, color: ink }} role="img" aria-label={`${labels.current}: ${shown}`}>
          <strong aria-hidden="true">Aa</strong>
          <span>{ratio.toFixed(1)}:1</span>
        </div>
      </div>
      {invalid && <p id={`${hexId}-err`} className="wd-ce-error" role="alert">{labels.hexInvalid}</p>}
      <p className="wd-ce-contrast sx-muted">
        {labels.contrastOn}: {ratio >= 4.5 ? labels.contrastGood : labels.contrastLow}
      </p>

      <div className="wd-ce-palette">
        {PALETTE_ROWS.map((row) => (
          <div key={row.id} className="wd-ce-swatches" role="group" aria-label={shades[row.id]}>
            {row.colors.map((hex) => (
              <button
                key={hex}
                type="button"
                className="wd-swatch"
                style={{ background: hex }}
                aria-label={hex}
                aria-pressed={value === hex}
                onClick={() => onChange(hex)}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="wd-ce-row">
        <button type="button" className="sx-btn" data-variant="ghost" onClick={() => onChange(null)} aria-pressed={!value}>
          <span aria-hidden="true">↺</span> {labels.reset}
        </button>
        <label className="sx-btn wd-ce-native" data-variant="ghost">
          <span aria-hidden="true" className="wd-ce-native-dot" />
          {labels.custom}
          <input
            type="color"
            className="wd-sr"
            value={value && isHex(value) ? value : "#ffffff"}
            onChange={(e) => isHex(e.currentTarget.value) && onChange(e.currentTarget.value.toLowerCase())}
          />
        </label>
      </div>
    </div>
  );
}
