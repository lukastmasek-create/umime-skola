"use client";

import Link, { type LinkProps } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { tiltLeave, tiltMove } from "@/components/cardTilt";
import { prefersReducedMotion } from "@/lib/motion";

function resetOpening(card: HTMLAnchorElement) {
  delete card.dataset.opening;
  card.style.removeProperty("--open-start-width");
  card.style.removeProperty("--open-end-width");
  card.style.removeProperty("--open-slide");
}

export function CourseCatalogCardLink({ href, children }: { href: string; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const link = useRef<HTMLAnchorElement>(null);
  const clearOpening = useRef<(() => void) | null>(null);

  useLayoutEffect(() => () => clearOpening.current?.(), [href, pathname]);

  const openCourse: NonNullable<LinkProps["onNavigate"]> = async (event) => {
    const card = link.current;
    const action = card?.querySelector<HTMLElement>(".course-paper-open");
    if (!card || !action || typeof action.getAnimations !== "function" || prefersReducedMotion()) return;
    const openingCard = card.closest(".course-catalog")?.querySelector<HTMLAnchorElement>(".course-paper[data-opening]");
    if (openingCard?.dataset.opening === "animating") {
      event.preventDefault();
      return;
    }
    if (openingCard === card) return;
    if (openingCard) resetOpening(openingCard);
    clearOpening.current?.();

    const width = action.offsetWidth;
    const room = Math.max(0, card.clientWidth - 2 * action.offsetLeft - width);
    const slide = Math.min(10, room / 4);
    card.style.setProperty("--open-start-width", `${width}px`);
    card.style.setProperty("--open-end-width", `${width + room - slide}px`);
    card.style.setProperty("--open-slide", `${slide}px`);
    card.dataset.opening = "animating";

    const animation = action.getAnimations().find((item) => "animationName" in item && item.animationName === "course-open-slide");
    if (!animation) {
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
    await animation.finished.catch(() => {});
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
      onNavigate={openCourse}
      onPointerMove={tiltMove}
      onPointerLeave={tiltLeave}
      onPointerCancel={tiltLeave}
    >
      <span className="course-paper-frame" aria-hidden="true" />
      {children}
      <span className="course-paper-light" aria-hidden="true" />
    </Link>
  );
}
