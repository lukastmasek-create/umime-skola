"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useMotionPreference } from "./useMotionPreference";

// Smooth mouse wheels; touch, keyboard, nested panels and games retain native input.
export function SmoothScroll() {
  const reduced = useMotionPreference();
  const pathname = usePathname();
  useEffect(() => {
    // The illustrated home keeps the browser's native wheel, touch and keyboard scrolling.
    if (reduced || /^\/(cs|en|de|ru|uk|ja|es|fr)\/?$/.test(pathname)) return;
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.14,
      smoothWheel: true,
      syncTouch: false,
      allowNestedScroll: true,
      prevent: node => node.matches("dialog, [role=dialog], [data-lenis-prevent], canvas, iframe, textarea, select, [contenteditable=true]"),
    });
    // Native dialogs and modal overlays must not move the page behind them.
    let frame = 0;
    const sync = () => {
      frame = 0;
      const blocked = !!document.querySelector('dialog[open], [aria-modal="true"]') ||
        [document.body, document.documentElement].some(el => getComputedStyle(el).overflowY === "hidden");
      if (blocked) lenis.stop();
      else lenis.start();
    };
    const observer = new MutationObserver(() => {
      if (!frame) frame = requestAnimationFrame(sync);
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["open", "aria-modal"] });
    const locks = new MutationObserver(sync);
    locks.observe(document.body, { attributes: true, attributeFilter: ["style"] });
    locks.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
    sync();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); locks.disconnect(); lenis.destroy(); };
  }, [reduced, pathname]);
  return null;
}
