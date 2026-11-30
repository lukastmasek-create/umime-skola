"use client";

// Drobné „arkádové“ efekty celé úvodní stránky, bez vlastního vykreslování:
// 1) jiskry z pixelových čtverečků při kliknutí na tlačítka, karty a čipy,
// 2) naklopení karty předmětu a odlesk podle ukazatele (jen myš / přesný ukazatel),
// 3) pozastavení nekonečných smyček v sekcích mimo obrazovku (atribut data-uh-idle="off").
// Vše se vypne při prefers-reduced-motion i přepínači webu (html[data-motion="off"]).
import { useEffect } from "react";

const SPARK_TARGETS =
  ".uh-home :is(.uh-hero-btn, .uh-hero-chip, .uhs-card, .uhs-all, .uh-dash-cta, .uh-dash-link, .uhb-cta, .uh-arrow, .uh-dot, .uhb-play), .uh-footer-soc";
const TILT_TARGETS = ".uh-home .uhs-card";
const SPARK_COLORS = ["#ffd23f", "#ff9a1f", "#ff4fd8", "#b18cff", "#3de0ff", "#fff3d6"];

export function motionOn(): boolean {
  if (typeof window === "undefined") return false;
  if (document.documentElement.dataset.motion === "off") return false;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function burst(x: number, y: number) {
  const count = 12;
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.setAttribute("aria-hidden", "true");
    const size = i % 3 === 0 ? 10 : i % 3 === 1 ? 7 : 5;
    const color = SPARK_COLORS[i % SPARK_COLORS.length];
    Object.assign(el.style, {
      position: "fixed",
      left: `${Math.round(x - size / 2)}px`,
      top: `${Math.round(y - size / 2)}px`,
      width: `${size}px`,
      height: `${size}px`,
      background: color,
      boxShadow: `0 0 0 2px #1a1033, 0 0 10px 2px ${color}`,
      pointerEvents: "none",
      zIndex: "2147483000",
      willChange: "transform, opacity",
    } satisfies Partial<CSSStyleDeclaration>);
    document.body.appendChild(el);
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 40 + Math.random() * 46;
    // Zaokrouhlení na celé pixely drží „pixelový“ vzhled.
    const dx = Math.round(Math.cos(angle) * dist);
    const dy = Math.round(Math.sin(angle) * dist);
    const anim = el.animate(
      [
        { transform: "translate(0, 0) scale(1)", opacity: 1 },
        { transform: `translate(${Math.round(dx * 0.7)}px, ${Math.round(dy * 0.7)}px) scale(1)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy + 10}px) scale(.3)`, opacity: 0 },
      ],
      { duration: 600 + Math.random() * 260, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" },
    );
    const done = () => el.remove();
    anim.onfinish = done;
    anim.oncancel = done;
  }
}

export function HomeWorldJuice() {
  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    const onClick = (e: MouseEvent) => {
      if (!motionOn()) return;
      const target = (e.target as Element | null)?.closest?.(SPARK_TARGETS);
      if (!target || (target as HTMLButtonElement).disabled) return;
      let { clientX: x, clientY: y } = e;
      // Klávesnice (Enter/mezerník) nemá souřadnice: jiskry vyletí ze středu prvku.
      if (e.detail === 0 || (x === 0 && y === 0)) {
        const r = target.getBoundingClientRect();
        x = r.left + r.width / 2;
        y = r.top + r.height / 2;
      }
      burst(x, y);
    };

    let raf = 0;
    let pending: { card: HTMLElement; x: number; y: number } | null = null;
    const applyTilt = () => {
      raf = 0;
      if (!pending) return;
      const { card, x, y } = pending;
      pending = null;
      const r = card.getBoundingClientRect();
      const px = Math.min(1, Math.max(0, (x - r.left) / r.width));
      const py = Math.min(1, Math.max(0, (y - r.top) / r.height));
      card.style.setProperty("--uh-mx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--uh-my", `${(py * 100).toFixed(1)}%`);
      card.style.setProperty("--uh-ry", `${((px - 0.5) * 16).toFixed(2)}deg`);
      card.style.setProperty("--uh-rx", `${((0.5 - py) * 14).toFixed(2)}deg`);
      card.dataset.uhTilt = "on";
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !finePointer.matches || !motionOn()) return;
      const card = (e.target as Element | null)?.closest?.(TILT_TARGETS) as HTMLElement | null;
      if (!card) return;
      pending = { card, x: e.clientX, y: e.clientY };
      if (!raf) raf = requestAnimationFrame(applyTilt);
    };
    const onOut = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest?.(TILT_TARGETS) as HTMLElement | null;
      if (!card || card.contains(e.relatedTarget as Node | null)) return;
      delete card.dataset.uhTilt;
      for (const p of ["--uh-mx", "--uh-my", "--uh-rx", "--uh-ry"]) card.style.removeProperty(p);
    };

    document.addEventListener("click", onClick, { capture: true, passive: true });
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerout", onOut, { passive: true });

    // Sekce mimo obrazovku: smyčky stojí (levnější vykreslování). 120px rezerva, aby se rozběhly včas.
    let io: IntersectionObserver | null = null;
    const sections = document.querySelectorAll<HTMLElement>(".uh-home section");
    if ("IntersectionObserver" in window && sections.length) {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const el = entry.target as HTMLElement;
            if (entry.isIntersecting) delete el.dataset.uhIdle;
            else el.dataset.uhIdle = "off";
          }
        },
        { rootMargin: "120px 0px" },
      );
      sections.forEach((s) => io?.observe(s));
    }

    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onOut);
      if (raf) cancelAnimationFrame(raf);
      io?.disconnect();
      sections.forEach((s) => delete s.dataset.uhIdle);
    };
  }, []);

  return null;
}
