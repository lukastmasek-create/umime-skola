"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useMotionPreference } from "./useMotionPreference";

// Celostránkový pohyb: světlo za kurzorem na kartách, klikací prstýnek na tlačítkách,
// plynulý nástup bloků pod ohybem (IntersectionObserver bez sekání scroll-timeline) a jemný přechod mezi stránkami.
// Mění jen CSS proměnné a třídy s opacity/translate — nic neposouvá rozložení ani neničí hover/rotate transformace.
// Vypne se při prefers-reduced-motion i při přepínači „Animace“ (data-motion="off").

const CARD = ".card, .px-box-hover, .pro-frame, .sets-tile, .edx-tile, .legal-card, .xc";
const BTN = ".btn-bouncy, .btn-primary, .btn-cta, .px-btn, .lobby-cta";
// Pozn.: .gc-item používá vlastní useReveal, proto ho sem nezařazujeme (zabrání dvojí animaci).
const REVEAL = [
  ".reveal",
  ".card",
  ".gcard",
  ".px-box",
  ".px-inv-item",
  ".pro-frame",
  ".pro-tile",
  ".sets-tile",
  ".edx-tile",
  ".legal-card",
  ".xc",
  ".faq-item",
  ".home-faq-item",
  ".about-point",
  ".about-person",
  ".home-stat",
  ".home-tpoint",
].join(", ");

function motionOff() {
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.getAttribute("data-motion") === "off"
  );
}

export function SiteMotion() {
  const pathname = usePathname();
  const reduced = useMotionPreference();

  // Jemný nástup obsahu při přepnutí stránky; opacity neovlivní position: fixed potomky.
  useEffect(() => {
    const main = document.getElementById("obsah");
    if (!main || motionOff()) return;
    main.classList.remove("sm-page");
    void main.offsetWidth;
    main.classList.add("sm-page");
    const clear = (event?: AnimationEvent) => {
      if (!event || event.target === main) main.classList.remove("sm-page");
    };
    main.addEventListener("animationend", clear);
    const t = window.setTimeout(clear, 500);
    return () => {
      main.removeEventListener("animationend", clear);
      window.clearTimeout(t);
      main.classList.remove("sm-page");
    };
  }, [pathname, reduced]);

  // Světlo na kartách a klikací prstýnek: jen pro myš, jeden posluchač na okno.
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let lit: HTMLElement | null = null;
    let raf = 0;
    let nextCard: HTMLElement | null = null;
    let cx = 0;
    let cy = 0;

    function applySpot() {
      raf = 0;
      if (lit && lit !== nextCard) {
        lit.style.removeProperty("--mx");
        lit.style.removeProperty("--my");
      }
      lit = nextCard;
      if (!lit) return;
      const r = lit.getBoundingClientRect();
      lit.style.setProperty("--mx", `${(cx - r.left).toFixed(1)}px`);
      lit.style.setProperty("--my", `${(cy - r.top).toFixed(1)}px`);
    }

    function onMove(e: PointerEvent) {
      if (e.pointerType !== "mouse" || motionOff()) return;
      cx = e.clientX;
      cy = e.clientY;
      nextCard = (e.target as Element | null)?.closest<HTMLElement>(CARD) ?? null;
      if (!raf) raf = requestAnimationFrame(applySpot);
    }

    function onDown(e: PointerEvent) {
      if (e.pointerType !== "mouse" || e.button !== 0 || motionOff()) return;
      if (!(e.target as Element | null)?.closest(BTN)) return;
      const ring = document.createElement("span");
      ring.className = "sm-ring";
      ring.setAttribute("aria-hidden", "true");
      ring.style.left = `${e.clientX}px`;
      ring.style.top = `${e.clientY}px`;
      document.body.appendChild(ring);
      const rm = () => ring.remove();
      ring.addEventListener("animationend", rm, { once: true });
      window.setTimeout(rm, 700);
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      if (lit) {
        lit.style.removeProperty("--mx");
        lit.style.removeProperty("--my");
      }
    };
  }, []);

  // Plynulý nástup bloků při doscrollování: co je už nad ohybem zůstane rovnou vidět (nulové bliknutí při SSR),
  // co je níž na stránce dostane jednorázový nástup seskupený po řádcích.
  useEffect(() => {
    if (motionOff() || typeof IntersectionObserver === "undefined") return;
    const seen = new WeakSet<Element>();

    const io = new IntersectionObserver(
      (entries) => {
        if (motionOff()) {
          entries.forEach((e) => {
            const el = e.target as HTMLElement;
            el.classList.remove("sm-pre", "sm-in");
            io.unobserve(el);
          });
          return;
        }
        // Seskupíme prvky, které vstoupily do pohledu ve stejném snímku, podle vodorovného řádku,
        // aby mřížky karet nastupovaly zleva doprava bez laviny zpoždění.
        const visible = entries
          .filter((e) => e.isIntersecting)
          .map((e) => ({ el: e.target as HTMLElement, top: e.boundingClientRect.top, left: e.boundingClientRect.left }))
          .sort((a, b) => (Math.abs(a.top - b.top) > 28 ? a.top - b.top : a.left - b.left));

        let rowTop = -Infinity;
        let col = 0;
        for (const item of visible) {
          const { el, top } = item;
          io.unobserve(el);
          if (Math.abs(top - rowTop) > 28) {
            rowTop = top;
            col = 0;
          } else {
            col++;
          }
          const explicitIdx = Number(el.style.getPropertyValue("--i"));
          const slot = Number.isFinite(explicitIdx) && el.style.getPropertyValue("--i") !== "" ? explicitIdx : col;
          const delay = Math.max(0, Math.min(slot, 3)) * 55;
          el.style.setProperty("--sm-d", `${delay}ms`);
          el.classList.remove("sm-pre");
          el.classList.add("sm-in");
          el.addEventListener(
            "animationend",
            () => {
              el.classList.remove("sm-in");
              el.style.removeProperty("--sm-d");
            },
            { once: true },
          );
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
    );

    function scan() {
      if (motionOff()) return;
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>(REVEAL).forEach((el) => {
        if (seen.has(el)) return;
        // Přeskočíme vnořené karty uvnitř už sledované karty a prvky s vlastním useReveal (.gc-item)
        if (el.closest(".gc-item") || el.parentElement?.closest(REVEAL) || el.closest("dialog, [role=dialog], [data-no-reveal]")) {
          seen.add(el);
          return;
        }
        seen.add(el);
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return;
        if (r.top > vh * 0.96) {
          el.classList.add("sm-pre");
          io.observe(el);
        }
      });
    }

    const raf = requestAnimationFrame(scan);
    let scanFrame = 0;
    const mo = new MutationObserver(() => {
      if (!scanFrame) scanFrame = requestAnimationFrame(() => {
        scanFrame = 0;
        scan();
      });
    });
    const main = document.getElementById("obsah");
    if (main) mo.observe(main, { childList: true, subtree: true });

    // Pokud uživatel během prohlížení vypne animace v hlavičce, okamžitě odkryjeme čekající prvky.
    const attrMo = new MutationObserver(() => {
      if (!motionOff()) return;
      document.querySelectorAll<HTMLElement>(".sm-pre, .sm-in").forEach((el) => {
        el.classList.remove("sm-pre", "sm-in");
      });
    });
    attrMo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(scanFrame);
      io.disconnect();
      mo.disconnect();
      attrMo.disconnect();
      document.querySelectorAll<HTMLElement>(".sm-pre").forEach((el) => el.classList.remove("sm-pre"));
    };
  }, [pathname, reduced]);

  return null;
}
