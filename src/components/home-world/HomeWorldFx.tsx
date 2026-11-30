"use client";

import { useEffect, useRef } from "react";
import { useMotionPreference } from "@/components/useMotionPreference";
import "./fx-scenery.css";

// „Živá“ úvodní stránka: nástup sekcí při scrollu, paralaxa hero a pozadí, náklon scény za myší
// a tenký ukazatel průběhu čtení. Mění jen třídy, data-atributy a CSS proměnné (transform/opacity).
// Při prefers-reduced-motion i přepínači „Animace“ (data-motion="off") nic nespouští a obsah zůstává vidět:
// skrývací pravidla platí jen pod html.uh-fx, kterou nastavuje až tento efekt.

const CHILDREN: { sel: string; fx: "pop" | "flip" }[] = [
  { sel: ".uh-dash-intro, .uh-dash-level, .uh-dash-tile", fx: "pop" },
  { sel: ".uhs-head, .uhs-card", fx: "pop" },
  { sel: ".uhb-dots, .uhb-bar", fx: "pop" },
  { sel: ".uh-stats-item", fx: "flip" },
];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function HomeWorldFx() {
  const reduced = useMotionPreference();
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const home = barRef.current?.closest<HTMLElement>(".uh-home");
    if (!home || reduced) return;
    const root = document.documentElement;
    root.classList.add("uh-fx");

    const hero = home.querySelector<HTMLElement>(".uh-hero");
    const world = home.querySelector<HTMLElement>(".uh-world");
    const scenes = Array.from(home.querySelectorAll<HTMLElement>(".uh-backdrop-scene"));
    const rates = [0.1, 0.18, 0.26];
    const bar = barRef.current;
    const cleanups: (() => void)[] = [];

    // --- Nástup sekcí -------------------------------------------------------------------------
    const sections = Array.from(home.querySelectorAll<HTMLElement>(".uh-stack > *"));
    const timers: number[] = [];
    const finish = (el: HTMLElement) => el.setAttribute("data-uh-reveal", "done");
    const onEnd = (e: AnimationEvent) => {
      const el = e.target as HTMLElement;
      if (e.animationName.startsWith("uhfx-rv") && el.getAttribute("data-uh-reveal") === "in") finish(el);
    };
    home.addEventListener("animationend", onEnd);
    cleanups.push(() => home.removeEventListener("animationend", onEnd));

    const reveal = (sec: HTMLElement) => {
      if (sec.getAttribute("data-uh-reveal") !== "wait") return;
      sec.setAttribute("data-uh-reveal", "in");
      const kids: HTMLElement[] = [];
      for (const g of CHILDREN) {
        sec.querySelectorAll<HTMLElement>(g.sel).forEach((el, i) => {
          if (el.hasAttribute("data-uh-reveal")) return;
          el.dataset.uhFx = g.fx;
          el.style.setProperty("--uh-i", String(Math.min(i, 10)));
          el.setAttribute("data-uh-reveal", "in");
          kids.push(el);
        });
      }
      // Pojistka pro případ, že animationend nepřijde (skrytý panel, přerušení).
      timers.push(window.setTimeout(() => { finish(sec); kids.forEach(finish); }, 2600));
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.isIntersecting) { reveal(en.target as HTMLElement); io.unobserve(en.target); }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 },
    );
    for (const sec of sections) {
      if (sec.hasAttribute("data-uh-reveal")) continue;
      // Co už je nad oknem (návrat na stránku odscrollovanou dolů), neanimujeme.
      if (sec.getBoundingClientRect().bottom < 0) continue;
      sec.setAttribute("data-uh-reveal", "wait");
      io.observe(sec);
    }
    // Focus do ještě skryté sekce (klávesnice) ji hned odkryje.
    const onFocus = (e: FocusEvent) => {
      const sec = (e.target as HTMLElement).closest<HTMLElement>(".uh-stack > [data-uh-reveal='wait']");
      if (sec) reveal(sec);
    };
    home.addEventListener("focusin", onFocus);
    cleanups.push(() => home.removeEventListener("focusin", onFocus));

    // --- Pauza animací mimo obrazovku ---------------------------------------------------------
    let heroVisible = true;
    const vis = new IntersectionObserver((entries) => {
      for (const en of entries) {
        en.target.classList.toggle("uh-fx-idle", !en.isIntersecting);
        if (en.target === hero) heroVisible = en.isIntersecting;
      }
    });
    if (hero) vis.observe(hero);
    if (world) vis.observe(world);

    // --- Paralaxa a průběh --------------------------------------------------------------------
    let raf = 0;
    let mx = 0, my = 0, tx = 0, ty = 0;
    const frame = () => {
      raf = 0;
      const vh = window.innerHeight;
      const y = window.scrollY;
      if (hero && heroVisible) {
        hero.style.setProperty("--uhfx-par", `${Math.round(clamp(y, 0, hero.offsetHeight) * 0.32)}px`);
      }
      for (let i = 0; i < scenes.length; i++) {
        const r = scenes[i].getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const d = (vh / 2 - (r.top + r.height / 2)) * (rates[i] ?? 0.2);
        scenes[i].style.setProperty("--uhfx-drift", `${Math.round(clamp(d, -60, 60))}px`);
      }
      if (bar) {
        const max = root.scrollHeight - vh;
        bar.style.setProperty("--uhfx-p", String(max > 0 ? clamp(y / max, 0, 1) : 0));
      }
      // Náklon za myší: plynulé dorovnání k cíli.
      mx += (tx - mx) * 0.08;
      my += (ty - my) * 0.08;
      if (hero) {
        hero.style.setProperty("--uhfx-mx", mx.toFixed(3));
        hero.style.setProperty("--uhfx-my", my.toFixed(3));
      }
      if (Math.abs(tx - mx) > 0.002 || Math.abs(ty - my) > 0.002) schedule();
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    cleanups.push(() => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    });
    schedule();

    if (hero && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const r = hero.getBoundingClientRect();
        tx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
        ty = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
        schedule();
      };
      const onLeave = () => { tx = 0; ty = 0; schedule(); };
      hero.addEventListener("pointermove", onMove, { passive: true });
      hero.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        hero.removeEventListener("pointermove", onMove);
        hero.removeEventListener("pointerleave", onLeave);
      });
    }

    return () => {
      cleanups.forEach((fn) => fn());
      io.disconnect();
      vis.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
      if (raf) cancelAnimationFrame(raf);
      root.classList.remove("uh-fx");
      home.querySelectorAll<HTMLElement>("[data-uh-reveal]").forEach((el) => el.removeAttribute("data-uh-reveal"));
      home.querySelectorAll<HTMLElement>(".uh-fx-idle").forEach((el) => el.classList.remove("uh-fx-idle"));
      for (const el of [hero, ...scenes]) {
        el?.style.removeProperty("--uhfx-par");
        el?.style.removeProperty("--uhfx-mx");
        el?.style.removeProperty("--uhfx-my");
        el?.style.removeProperty("--uhfx-drift");
      }
    };
  }, [reduced]);

  return <div ref={barRef} className="uh-fx-progress" aria-hidden="true" />;
}
