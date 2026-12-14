"use client";

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import "./classic-boards.css";

// After a move the old control may be disabled or gone. Read the next goal before
// its controls, unless the player already moved away (e.g. back to the toolbar).
export function useBoardStep(step: string | number | null) {
  const cue = useRef<HTMLHeadingElement>(null);
  const previous = useRef(step);
  useEffect(() => {
    const changed = step !== previous.current;
    previous.current = step;
    const target = cue.current;
    if (!changed || step === null || !target) return;
    if (document.activeElement !== document.body && !target.closest(".cb-play")?.contains(document.activeElement)) return;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "nearest" });
  }, [step]);
  return cue;
}

// Native buttons keep Tab/Enter/Space. Arrow keys stay on the same row/column,
// skipping tiles already played without wrapping across the edge of the board.
export function Board({
  columns,
  label,
  children,
}: {
  columns: number;
  label: string;
  children: ReactNode;
}) {
  function navigate(e: KeyboardEvent<HTMLDivElement>) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
    const dx = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const dy = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!dx && !dy) return;
    const tiles = Array.from(e.currentTarget.querySelectorAll("button"));
    if (!(e.target instanceof HTMLButtonElement)) return;
    const at = tiles.indexOf(e.target);
    if (at < 0) return;
    e.preventDefault();
    for (let i = at + dx + dy * columns; tiles[i]; i += dx + dy * columns) {
      if (dx && Math.floor(i / columns) !== Math.floor(at / columns)) break;
      if (!tiles[i].disabled) {
        tiles[i].focus();
        break;
      }
    }
  }

  return (
    <div
      role="group"
      aria-label={label}
      className="cb-grid"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      onKeyDown={navigate}
    >
      {children}
    </div>
  );
}
