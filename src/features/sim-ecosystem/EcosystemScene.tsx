"use client";

import { useEffect, useRef } from "react";
import { SCENE_H, SCENE_W, drawScene, type SceneInput } from "./sprites";
import { T } from "./text";

interface Props {
  input: SceneInput;
  /** Animace běží jen když je to povoleno a scéna je vidět. */
  animate: boolean;
}

const FPS = 20;

export function EcosystemScene({ input, animate }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef(input);
  const clock = useRef(0);

  useEffect(() => {
    inputRef.current = input;
  }, [input]);

  // Jedno překreslení při každé změně stavu (i když stojí animace).
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (ctx) drawScene(ctx, input, clock.current);
  }, [input]);

  useEffect(() => {
    if (!animate) return;
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.5, (now - last) / 1000);
      last = now;
      acc += dt;
      if (acc >= 1 / FPS) {
        clock.current += acc;
        acc = 0;
        drawScene(ctx, inputRef.current, clock.current);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animate]);

  return (
    <canvas
      ref={ref}
      width={SCENE_W}
      height={SCENE_H}
      role="img"
      aria-label={T.sceneLabel}
      className="block aspect-[16/9] w-full rounded-xl border-2 border-[var(--edge)]"
      style={{ imageRendering: "pixelated" }}
    />
  );
}
