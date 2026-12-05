"use client";

import Link, { type LinkProps } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { tiltLeave, tiltMove } from "@/components/cardTilt";
import { prefersReducedMotion } from "@/lib/motion";

function resetOpening(card: HTMLAnchorElement) {
  delete card.dataset.opening;
  card.style.removeProperty("--card-cursor-x");
  card.style.removeProperty("--card-cursor-y");
}

export function CourseCatalogCardLink({ href, children }: { href: string; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const link = useRef<HTMLAnchorElement>(null);
  const clickOrigin = useRef<{ x: number; y: number } | null>(null);
  const clearOpening = useRef<(() => void) | null>(null);

  useLayoutEffect(() => () => clearOpening.current?.(), [href, pathname]);

  const openCourse: NonNullable<LinkProps["onNavigate"]> = async (event) => {
    const origin = clickOrigin.current;
    clickOrigin.current = null;
    const card = link.current;
    if (!card || typeof card.getAnimations !== "function" || prefersReducedMotion()) return;
    const openingCard = card.closest(".course-catalog")?.querySelector<HTMLAnchorElement>(".course-paper[data-opening]");
    if (openingCard?.dataset.opening === "animating") {
      event.preventDefault();
      return;
    }
    if (openingCard === card) return;
    if (openingCard) resetOpening(openingCard);
    clearOpening.current?.();

    if (origin) {
      const { left, top, width, height } = card.getBoundingClientRect();
      if (width && height) {
        const x = Math.min(1, Math.max(0, (origin.x - left) / width));
        const y = Math.min(1, Math.max(0, (origin.y - top) / height));
        card.style.setProperty("--card-cursor-x", `${x * 100}%`);
        card.style.setProperty("--card-cursor-y", `${y * 100}%`);
      }
    }
    card.dataset.opening = "animating";

    const animations = card.getAnimations({ subtree: true }).filter((item) =>
      "animationName" in item && typeof item.animationName === "string" && item.animationName.startsWith("course-card-"),
    );
    if (!animations.length) {
      resetOpening(card);
      return;
    }

    event.preventDefault();
    const restore = new AbortController();
    clearOpening.current = () => {
      restore.abort();
      resetOpening(card);
      clearOpening.current = null;
    };
    window.addEventListener("popstate", clearOpening.current, { signal: restore.signal });
    window.addEventListener("pageshow", clearOpening.current, { signal: restore.signal });

    router.prefetch(href);
    await Promise.allSettled(animations.map((animation) => animation.finished));
    if (!restore.signal.aborted && card.isConnected && card.dataset.opening === "animating") {
      // Navigation can keep this catalog visible while the destination is still loading.
      card.dataset.opening = "settled";
      router.push(href);
    }
  };

  return (
    <Link
      ref={link}
      href={href}
      prefetch={false}
      className="card course-paper"
      onClick={(event) => {
        clickOrigin.current = event.detail > 0 ? { x: event.clientX, y: event.clientY } : null;
      }}
      onNavigate={openCourse}
      onPointerMove={tiltMove}
      onPointerLeave={tiltLeave}
      onPointerCancel={tiltLeave}
    >
      <span className="course-paper-frame" aria-hidden="true" />
      <span className="course-paper-effects" aria-hidden="true">
        <span className="course-paper-ripple" />
      </span>
      {children}
      <span className="course-paper-light" aria-hidden="true" />
    </Link>
  );
}
