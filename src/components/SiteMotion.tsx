"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useMotionPreference } from "./useMotionPreference";
import { startSiteInteractions } from "./site-interactions";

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
  "[data-motion-reveal]",
].join(", ");

export function SiteMotion() {
  const pathname = usePathname();
  const reduced = useMotionPreference();

  // Jemný nástup obsahu při přepnutí stránky; opacity neovlivní position: fixed potomky.
  useEffect(() => {
    const main = document.getElementById("obsah");
    if (!main || reduced) return;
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

  useEffect(() => {
    if (!reduced) return startSiteInteractions();
  }, [reduced]);

  // Keep below-fold content readable before and during enhancement. Observe only new content.
  useEffect(() => {
    const main = document.getElementById("obsah");
    if (!main || reduced || typeof IntersectionObserver === "undefined") return;
    const seen = new WeakSet<Element>();
    const playing = new Set<HTMLElement>();

    function clear(el: HTMLElement) {
      el.classList.remove("sm-in");
      el.style.removeProperty("--sm-d");
      playing.delete(el);
    }

    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort(
        (a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left,
      );
      let rowTop = -Infinity;
      let column = 0;
      for (const { target, boundingClientRect: { top } } of visible) {
        const el = target as HTMLElement;
        observer.unobserve(el);
        if (el.matches(":focus-within") || !el.isConnected) continue;
        column = top - rowTop > 28 ? 0 : column + 1;
        if (column === 0) rowTop = top;
        el.style.setProperty("--sm-d", `${Math.min(column, 3) * 55}ms`);
        el.classList.add("sm-in");
        playing.add(el);
      }
    }, { threshold: 0.06 });

    function observe(el: Element) {
      if (seen.has(el) || !main?.contains(el)) return;
      seen.add(el);
      if (el.closest(".gc-item, dialog, [role=dialog], [data-no-reveal]") || el.parentElement?.closest(REVEAL)) return;
      const rect = el.getBoundingClientRect();
      if (rect.width && rect.height && rect.top >= window.innerHeight) observer.observe(el);
    }

    main.querySelectorAll(REVEAL).forEach(observe);
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.removedNodes) {
          if (!(node instanceof Element) || node.isConnected) continue;
          const removed = Array.from(node.querySelectorAll<HTMLElement>(REVEAL));
          if (node instanceof HTMLElement && node.matches(REVEAL)) removed.push(node);
          for (const el of removed) {
            observer.unobserve(el);
            seen.delete(el);
            if (playing.has(el)) clear(el);
          }
        }
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.matches(REVEAL)) observe(node);
          node.querySelectorAll(REVEAL).forEach(observe);
        }
      }
    });
    function onAnimationEnd(event: AnimationEvent) {
      if (event.animationName === "site-rise" && event.target instanceof HTMLElement && playing.has(event.target)) {
        clear(event.target);
      }
    }
    mutations.observe(main, { childList: true, subtree: true });
    main.addEventListener("animationend", onAnimationEnd);
    main.addEventListener("animationcancel", onAnimationEnd);
    return () => {
      observer.disconnect();
      mutations.disconnect();
      main.removeEventListener("animationend", onAnimationEnd);
      main.removeEventListener("animationcancel", onAnimationEnd);
      for (const el of playing) clear(el);
    };
  }, [pathname, reduced]);

  return null;
}
