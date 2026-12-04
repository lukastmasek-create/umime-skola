"use client";

import { useEffect, useRef } from "react";
import { useMotionPreference } from "./useMotionPreference";

// Karta se za kurzorem naklání v prostoru (perspektiva) a po povrchu jí běží odlesk.
// Jen pro jemný ukazatel (myš) a jen pokud nejsou omezené animace; jinak zůstane rovná.
// Pozice ukazatele se jen uloží; jedna smyčka requestAnimationFrame přečte rozměry karty nejvýš
// jednou za snímek a k cíli plynule dobíhá (lerp). Po odjetí se karta stejně plynule narovná,
// smyčka se zastaví a will-change se uvolní.
export function Tilt({ children, max = 7, className = "" }: { children: React.ReactNode; max?: number; className?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const glare = useRef<HTMLDivElement>(null);
  const reduced = useMotionPreference();

  useEffect(() => {
    const box = outer.current;
    const card = inner.current;
    const shine = glare.current;
    if (!box || !card || !shine || reduced) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches) return;

    let raf = 0;
    let pointer: { x: number; y: number } | null = null;
    let tx = 0, ty = 0, cx = 0, cy = 0, hover = 0, chover = 0;

    const loop = () => {
      raf = 0;
      if (pointer) {
        const r = box.getBoundingClientRect();
        if (r.width && r.height) {
          // reaguje i na kurzor v okolí karty, aby se nakláněla plynule, ne až po vstupu na ni
          const nx = ((pointer.x - r.left) / r.width - 0.5) * 2;
          const ny = ((pointer.y - r.top) / r.height - 0.5) * 2;
          const near = Math.abs(nx) < 2.4 && Math.abs(ny) < 2.4;
          tx = near ? Math.max(-1, Math.min(1, nx)) : 0;
          ty = near ? Math.max(-1, Math.min(1, ny)) : 0;
          hover = Math.abs(nx) <= 1 && Math.abs(ny) <= 1 ? 1 : 0;
        }
        pointer = null;
      }
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      chover += (hover - chover) * 0.12;
      const moving = Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002 || Math.abs(hover - chover) > 0.01;
      card.style.transform = `perspective(900px) rotateX(${(-cy * max).toFixed(2)}deg) rotateY(${(cx * max).toFixed(2)}deg) translateZ(${(chover * 14).toFixed(1)}px)`;
      card.style.willChange = moving ? "transform" : "";
      shine.style.opacity = String(0.1 + chover * 0.3);
      shine.style.setProperty("--tilt-gx", `${(50 + cx * 50).toFixed(1)}%`);
      shine.style.setProperty("--tilt-gy", `${(50 + cy * 50).toFixed(1)}%`);
      if (moving) raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer = { x: e.clientX, y: e.clientY };
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onLeaveWindow = () => {
      pointer = null;
      tx = ty = hover = 0;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeaveWindow);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeaveWindow);
      cancelAnimationFrame(raf);
      card.style.transform = "";
      card.style.willChange = "";
      shine.style.opacity = "0.1";
    };
  }, [max, reduced]);

  return (
    <div ref={outer} className={className}>
      <div ref={inner} className="relative" style={{ transformStyle: "preserve-3d" }}>
        {children}
        <div
          ref={glare}
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-screen"
          style={{
            opacity: 0.1,
            background: "radial-gradient(circle at var(--tilt-gx, 50%) var(--tilt-gy, 50%), rgba(255,255,255,0.55), rgba(255,255,255,0) 55%)",
          }}
        />
      </div>
    </div>
  );
}
