"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { prefersReducedMotion } from "@/lib/motion";
import { useMotionPreference } from "./useMotionPreference";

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

const REVEAL_BOUNDARY = ".gc-item, .game-page, dialog, [role=dialog], [data-no-reveal]";

// Route change: the new page settles in with a short fade and rise. Web Animations leave no class or
// inline style behind, so content is fully visible if the animation never runs (no JS, reduced motion).
const ROUTE_ENTER: Keyframe[] = [
  { opacity: 0.35, transform: "translateY(10px)" },
  { opacity: 1, transform: "none" },
];
const ROUTE_TIMING: KeyframeAnimationOptions = { duration: 300, easing: "cubic-bezier(.22, 1, .36, 1)" };

function isLeaderboard(pathname: string) {
  return /^\/[^/]+\/zebricky\/?$/.test(pathname);
}

export function SiteMotion() {
  const router = useRouter();
  const pathname = usePathname();
  const reduced = useMotionPreference();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    function onLink(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || prefersReducedMotion()) return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement) || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
      const from = new URL(location.href);
      const to = new URL(link.href);
      // Other locales have their own root layout, so they use ordinary document navigation.
      if (to.origin !== from.origin || to.pathname.split("/")[1] !== from.pathname.split("/")[1]) return;
      const samePage = from.pathname === to.pathname;
      if (samePage && from.search === to.search) return;
      if (!isLeaderboard(from.pathname) && !isLeaderboard(to.pathname) && !link.hasAttribute("data-voxel-link")) return;

      event.preventDefault();
      const href = to.pathname + to.search + to.hash;
      const navigate = () => router.push(href, { scroll: !samePage || Boolean(to.hash) });
      const rect = link.getBoundingClientRect();
      const origin = event.detail > 0
        ? { x: event.clientX, y: event.clientY }
        : { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      void import("@/lib/voxel-page-transition")
        .then(({ runVoxelPageTransition }) => runVoxelPageTransition({ destination: to, origin, navigate }))
        .catch(navigate);
    }

    // Let existing click handlers close menus and keep Next's prefetching on their links.
    document.addEventListener("click", onLink, true);
    return () => document.removeEventListener("click", onLink, true);
  }, [router]);

  // Layout effect: runs after the new route is in the DOM and before it is painted.
  useLayoutEffect(() => {
    const previous = lastPath.current;
    lastPath.current = pathname;
    if (previous === null || previous === pathname || reduced) return;
    if (isLeaderboard(previous) || isLeaderboard(pathname) || document.querySelector("canvas[data-voxel-transition]")) return;
    const main = document.getElementById("obsah");
    if (!main || typeof main.animate !== "function" || document.visibilityState === "hidden") return;
    // Game screens and fullscreen frames manage their own presentation.
    if (main.querySelector(".game-page, .fs-frame.is-fs-fallback")) return;
    main.getAnimations().forEach((animation) => {
      if (animation.id === "route-enter") animation.cancel();
    });
    const animation = main.animate(ROUTE_ENTER, ROUTE_TIMING);
    animation.id = "route-enter";
    return () => animation.cancel();
  }, [pathname, reduced]);

  // Keep below-fold content readable before and during enhancement. Observe only new content.
  useEffect(() => {
    const main = document.getElementById("obsah");
    if (!main || reduced || typeof IntersectionObserver === "undefined") return;
    const seen = new WeakSet<Element>();
    const belowViewport = new WeakSet<Element>();
    const playing = new Set<HTMLElement>();

    function clear(el: HTMLElement) {
      el.classList.remove("sm-in");
      el.style.removeProperty("--sm-d");
      playing.delete(el);
    }

    const observer = new IntersectionObserver((entries) => {
      const visible: IntersectionObserverEntry[] = [];
      for (const entry of entries) {
        const { target, boundingClientRect: rect } = entry;
        if (entry.isIntersecting) {
          observer.unobserve(target);
          if (belowViewport.has(target)) visible.push(entry);
        } else if (rect.width && rect.height && rect.top >= (entry.rootBounds?.bottom ?? window.innerHeight)) {
          // Use the observer's geometry so newly mounted grids require no synchronous layout reads.
          belowViewport.add(target);
        } else if (!belowViewport.has(target)) {
          observer.unobserve(target);
        }
      }

      visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
      let rowTop = -Infinity;
      let column = 0;
      for (const { target, boundingClientRect: { top } } of visible) {
        const el = target as HTMLElement;
        if (!main.contains(el) || el.matches(":focus-within")) continue;
        column = top - rowTop > 28 ? 0 : column + 1;
        if (column === 0) rowTop = top;
        el.style.setProperty("--sm-d", `${Math.min(column, 4) * 55}ms`);
        el.classList.add("sm-in");
        playing.add(el);
      }
    }, { threshold: 0.06 });

    function observe(el: Element) {
      if (!(el instanceof HTMLElement) || seen.has(el) || !main?.contains(el)) return;
      seen.add(el);
      if (el.closest(REVEAL_BOUNDARY) || el.parentElement?.closest(REVEAL)) return;
      observer.observe(el);
    }

    main.querySelectorAll(REVEAL).forEach(observe);
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        // Gameplay, modal and rendered card internals can update frequently without adding a site reveal.
        if (record.target instanceof Element && record.target.closest(`${REVEAL_BOUNDARY}, ${REVEAL}`)) continue;
        for (const node of record.removedNodes) {
          if (!(node instanceof Element) || main.contains(node) || node.matches(REVEAL_BOUNDARY)) continue;
          const removed = Array.from(node.querySelectorAll<HTMLElement>(REVEAL));
          if (node instanceof HTMLElement && node.matches(REVEAL)) removed.push(node);
          for (const el of removed) {
            observer.unobserve(el);
            seen.delete(el);
            belowViewport.delete(el);
            if (playing.has(el)) clear(el);
          }
        }
        for (const node of record.addedNodes) {
          if (!(node instanceof Element) || !main.contains(node) || node.matches(REVEAL_BOUNDARY)) continue;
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
