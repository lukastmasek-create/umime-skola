"use client";

import Link, { type LinkProps } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { tiltLeave, tiltMove } from "@/components/cardTilt";
import { prefersReducedMotion } from "@/lib/motion";

function startCardRipple(event: PointerEvent<HTMLAnchorElement>) {
  if ((event.pointerType !== "mouse" && event.pointerType !== "pen") || prefersReducedMotion()) return;
  const card = event.currentTarget;
  const { left, top, width, height } = card.getBoundingClientRect();
  if (!width || !height) return;
  const x = Math.min(1, Math.max(0, (event.clientX - left) / width));
  const y = Math.min(1, Math.max(0, (event.clientY - top) / height));
  card.style.setProperty("--card-cursor-x", `${x * 100}%`);
  card.style.setProperty("--card-cursor-y", `${y * 100}%`);
  card.dataset.ripple = "";
}

function stopCardRipple(event: PointerEvent<HTMLAnchorElement>) {
  delete event.currentTarget.dataset.ripple;
  tiltLeave(event);
}

function resetOpening(card: HTMLAnchorElement) {
  delete card.dataset.opening;
  card.style.removeProperty("--open-start-width");
  card.style.removeProperty("--open-peak-width");
  card.style.removeProperty("--open-travel");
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
    if (!card || !action || typeof card.getAnimations !== "function" || prefersReducedMotion()) return;
    const openingCard = card.closest(".course-catalog")?.querySelector<HTMLAnchorElement>(".course-paper[data-opening]");
    if (openingCard?.dataset.opening === "animating") {
      event.preventDefault();
      return;
    }
    if (openingCard === card) return;
    if (openingCard) resetOpening(openingCard);
    clearOpening.current?.();

    const width = action.offsetWidth;
    const travel = Math.max(0, card.clientWidth - 2 * action.offsetLeft - width);
    card.style.setProperty("--open-start-width", `${width}px`);
    card.style.setProperty("--open-peak-width", `${width + travel}px`);
    card.style.setProperty("--open-travel", `${travel}px`);
    card.dataset.opening = "animating";

    const animations = card.getAnimations({ subtree: true }).filter((item) =>
      "animationName" in item && (item.animationName === "course-open-slide" || item.animationName === "course-open-sweep"),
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
      onNavigate={openCourse}
      onPointerEnter={startCardRipple}
      onPointerMove={tiltMove}
      onPointerLeave={stopCardRipple}
      onPointerCancel={stopCardRipple}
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
