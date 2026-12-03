"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function pageBlocks(parent: Element) {
  return Array.from(parent.children).filter(
    (el): el is HTMLElement => el instanceof HTMLElement && !el.matches("script, style, link, template, [hidden]"),
  );
}

export function OffscreenPause() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.getElementById("obsah");
    if (!root || typeof IntersectionObserver === "undefined") return;
    let wrapper: HTMLElement | null = null;
    let blocks = new Set<HTMLElement>();
    let frame = 0;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const block = entry.target as HTMLElement;
          if (blocks.has(block)) block.classList.toggle("anim-idle", !entry.isIntersecting);
        }
      },
      { rootMargin: "300px 0px" },
    );

    function syncBlocks() {
      frame = 0;
      if (!root) return;
      const top = pageBlocks(root);
      const nextWrapper = top.length === 1 ? top[0] : null;
      if (nextWrapper !== wrapper) {
        wrapper = nextWrapper;
        mutations.disconnect();
        mutations.observe(root, { childList: true });
        if (wrapper) mutations.observe(wrapper, { childList: true });
      }

      const inner = wrapper ? pageBlocks(wrapper) : [];
      const next = new Set(inner.length ? inner : top);
      for (const block of blocks) {
        if (next.has(block)) continue;
        io.unobserve(block);
        block.classList.remove("anim-idle");
      }
      for (const block of next) {
        if (!blocks.has(block)) io.observe(block);
      }
      blocks = next;
    }

    // Streamed route sections can mount later. Watch the page and its immediate wrapper only.
    const mutations = new MutationObserver(() => {
      if (!frame) frame = requestAnimationFrame(syncBlocks);
    });
    mutations.observe(root, { childList: true });
    syncBlocks();

    return () => {
      io.disconnect();
      mutations.disconnect();
      if (frame) cancelAnimationFrame(frame);
      for (const block of blocks) block.classList.remove("anim-idle");
    };
  }, [pathname]);

  return null;
}
