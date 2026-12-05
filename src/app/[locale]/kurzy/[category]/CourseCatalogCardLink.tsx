"use client";

import Link, { type LinkProps } from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition, type ReactNode } from "react";
import { tiltLeave, tiltMove } from "@/components/cardTilt";
import { prefersReducedMotion } from "@/lib/motion";

export function CourseCatalogCardLink({ href, children }: { href: string; children: ReactNode }) {
  const router = useRouter();
  const link = useRef<HTMLAnchorElement>(null);
  const motion = useRef<Animation | null>(null);
  const [opening, startOpening] = useTransition();

  useEffect(() => {
    if (!opening) return;
    return () => {
      motion.current?.cancel();
      motion.current = null;
    };
  }, [opening]);

  const openCourse: NonNullable<LinkProps["onNavigate"]> = (event) => {
    const card = link.current;
    const action = card?.querySelector<HTMLElement>(".course-paper-open");
    if (!card || !action || typeof action.animate !== "function" || prefersReducedMotion()) return;

    event.preventDefault();
    if (motion.current || card.closest(".course-catalog")?.querySelector(".course-paper[data-opening]")) return;

    const width = action.offsetWidth;
    const room = Math.max(0, card.clientWidth - 2 * action.offsetLeft - width);
    const slide = Math.min(10, room / 4);
    const stretch = Math.min(64, room - slide);
    const animation = action.animate([
      { width: `${width}px`, translate: "0 0" },
      { width: `${width + stretch}px`, translate: `${slide}px 0` },
    ], { duration: 320, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "forwards" });
    motion.current = animation;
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
      data-opening={opening || undefined}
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
