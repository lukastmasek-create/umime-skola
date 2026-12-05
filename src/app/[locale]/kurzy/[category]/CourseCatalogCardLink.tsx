"use client";

import Link, { type LinkProps } from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition, type ReactNode } from "react";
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
  const link = useRef<HTMLAnchorElement>(null);
  const [opening, startOpening] = useTransition();

  useEffect(() => {
    const card = link.current;
    if (opening && card) return () => resetOpening(card);
  }, [opening]);

  const openCourse: NonNullable<LinkProps["onNavigate"]> = (event) => {
    const card = link.current;
    const action = card?.querySelector<HTMLElement>(".course-paper-open");
    if (!card || !action || typeof action.getAnimations !== "function" || prefersReducedMotion()) return;
    if (card.closest(".course-catalog")?.querySelector(".course-paper[data-opening]")) {
      event.preventDefault();
      return;
    }

    const width = action.offsetWidth;
    const room = Math.max(0, card.clientWidth - 2 * action.offsetLeft - width);
    const slide = Math.min(10, room / 4);
    card.style.setProperty("--open-start-width", `${width}px`);
    card.style.setProperty("--open-end-width", `${width + room - slide}px`);
    card.style.setProperty("--open-slide", `${slide}px`);
    card.dataset.opening = "";

    const animation = action.getAnimations().find((item) => "animationName" in item && item.animationName === "course-open-slide");
    if (!animation) {
      resetOpening(card);
      return;
    }

    event.preventDefault();
    router.prefetch(href);
    startOpening(async () => {
      await animation.finished.catch(() => {});
      if (card.isConnected) startOpening(() => router.push(href));
    });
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
