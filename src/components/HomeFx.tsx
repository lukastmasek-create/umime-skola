"use client";

import { useEffect } from "react";
import { useMotionPreference } from "./useMotionPreference";

// Efekty pro myš: magnetická hlavní tlačítka, 3D náklon karet a paralaxa karet v hero.
// Všechno dobíhá s pružným zpožděním (lerp), takže pohyb nikdy neskáče za kurzorem.
// Mění jen CSS proměnné a vlastnosti translate/transform, nic neposouvá rozložení.
// Respektuje systémové omezení pohybu i přepínač „Animace“ (data-motion="off"). Styly v globals.css a home-motion.css.

const TILT = ".space-page :is(.fx-tilt, .gcard-hover, .about-person, .about-note, .about-problem, .pro-tile, .rp-paper, .home-stat, .home-tpoint)";
const MAGNET = ".space-page .btn-cta, .space-page .fx-magnet";
const MAX_TILT = 7; // stupně

function motionOff(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.getAttribute("data-motion") === "off";
}

// Hodnota, která se plynule blíží cíli. k = podíl vzdálenosti za snímek při 60 fps.
type Spring = { v: number; to: number };
const spring = (v = 0): Spring => ({ v, to: v });
function step(s: Spring, k: number, dt: number) {
  const f = 1 - Math.pow(1 - k, dt / 16.67);
  s.v += (s.to - s.v) * f;
  return Math.abs(s.to - s.v) > 0.01;
}

export function HomeFx() {
  const reduced = useMotionPreference();
  useEffect(() => {
    if (reduced) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const page = document.querySelector<HTMLElement>(".space-page");
    if (!page) return;

    const hero = page.querySelector<HTMLElement>(".gradient-hero");
    const heroCards = hero ? Array.from(hero.querySelectorAll<HTMLElement>(".hs-card")) : [];

    let raf = 0;
    let last = 0;
    let mx = 0;
    let my = 0;
    let target: Element | null = null;
    let active = false;

    const px = spring();
    const py = spring();

    // Rozměry prvků se měří jen jednou, když se nad ně kurzor dostane, a znovu po scrollu nebo změně okna.
    // Ve smyčce se tak nečte rozložení (žádné vynucené přepočty uprostřed snímku).
    const rects = new WeakMap<Element, { gen: number; r: DOMRect }>();
    let rectGen = 0;
    function rectOf(el: Element): DOMRect {
      const hit = rects.get(el);
      if (hit && hit.gen === rectGen) return hit.r;
      const r = el.getBoundingClientRect();
      rects.set(el, { gen: rectGen, r });
      return r;
    }
    function invalidate() {
      rectGen++;
    }

    type Tilt = { el: HTMLElement; rx: Spring; ry: Spring };
    const tilts = new Map<HTMLElement, Tilt>();
    type Mag = { el: HTMLElement; x: Spring; y: Spring; on: boolean };
    const mags = new Map<HTMLElement, Mag>();

    function kick() {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    function frame(now: number) {
      raf = 0;
      const dt = Math.min(48, now - last);
      last = now;
      if (motionOff() || document.hidden) return;
      let moving = false;

      // 3D náklon: aktivní karta se natáčí ke kurzoru, opuštěné se pružně vrací
      const t = active ? (target?.closest<HTMLElement>(TILT) ?? null) : null;
      if (t && !tilts.has(t)) {
        tilts.set(t, { el: t, rx: spring(), ry: spring() });
        t.classList.add("fx-tilt-on"); // drží náklon i během pružného návratu
      }
      for (const it of tilts.values()) {
        const hot = it.el === t;
        if (hot) {
          const r = rectOf(it.el);
          const u = (mx - r.left) / r.width;
          const v = (my - r.top) / r.height;
          it.ry.to = (u - 0.5) * 2 * MAX_TILT;
          it.rx.to = (0.5 - v) * 2 * MAX_TILT;
        } else {
          it.rx.to = 0;
          it.ry.to = 0;
        }
        const a = step(it.rx, 0.16, dt);
        const b = step(it.ry, 0.16, dt);
        it.el.style.setProperty("--rx", `${it.rx.v.toFixed(2)}deg`);
        it.el.style.setProperty("--ry", `${it.ry.v.toFixed(2)}deg`);
        if (a || b) moving = true;
        else if (!hot) {
          it.el.style.removeProperty("--rx");
          it.el.style.removeProperty("--ry");
          it.el.classList.remove("fx-tilt-on");
          tilts.delete(it.el);
        }
      }

      // magnetické tlačítko: natáhne se ke kurzoru přes --mag-x/--mag-y (odděleně od hover translate)
      const m = active ? (target?.closest<HTMLElement>(MAGNET) ?? null) : null;
      if (m && !mags.has(m)) {
        mags.set(m, { el: m, x: spring(), y: spring(), on: false });
        m.classList.add("fx-mag-on");
      }
      for (const it of mags.values()) {
        const hot = it.el === m;
        if (hot) {
          const r = rectOf(it.el);
          it.x.to = (mx - (r.left + r.width / 2)) * 0.2;
          it.y.to = (my - (r.top + r.height / 2)) * 0.28;
        } else {
          it.x.to = 0;
          it.y.to = 0;
        }
        const a = step(it.x, hot ? 0.22 : 0.14, dt);
        const b = step(it.y, hot ? 0.22 : 0.14, dt);
        it.el.style.setProperty("--mag-x", `${it.x.v.toFixed(1)}px`);
        it.el.style.setProperty("--mag-y", `${it.y.v.toFixed(1)}px`);
        if (a || b) moving = true;
        else if (!hot) {
          it.el.style.removeProperty("--mag-x");
          it.el.style.removeProperty("--mag-y");
          it.el.classList.remove("fx-mag-on");
          mags.delete(it.el);
        }
      }

      // paralaxa karet v hero
      if (hero && heroCards.length) {
        const hr = rectOf(hero);
        if (hr.bottom > 0 && hr.top < window.innerHeight) {
          const a = step(px, 0.08, dt);
          const b = step(py, 0.08, dt);
          heroCards.forEach((c, i) => {
            const depth = 10 + (i % 3) * 9;
            c.style.translate = `${(-px.v * depth).toFixed(1)}px ${(-py.v * depth).toFixed(1)}px`;
          });
          if (a || b) moving = true;
        }
      }

      if (moving) raf = requestAnimationFrame(frame);
    }

    function onMove(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      active = true;
      mx = e.clientX;
      my = e.clientY;
      target = e.target as Element | null;
      px.to = mx / window.innerWidth - 0.5;
      py.to = my / window.innerHeight - 0.5;
      if (motionOff()) return;

      kick();
    }
    function onLeave() {
      active = false;
      target = null;
      kick();
    }
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", invalidate, { passive: true, capture: true });
    window.addEventListener("resize", invalidate, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", invalidate, { capture: true });
      window.removeEventListener("resize", invalidate);
      for (const it of tilts.values()) {
        it.el.style.removeProperty("--rx");
        it.el.style.removeProperty("--ry");
        it.el.classList.remove("fx-tilt-on");
      }
      for (const it of mags.values()) {
        it.el.style.removeProperty("--mag-x");
        it.el.style.removeProperty("--mag-y");
        it.el.classList.remove("fx-mag-on");
      }
      heroCards.forEach((c) => c.style.removeProperty("translate"));
    };
  }, [reduced]);

  return null;
}
