"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { tiltLeave, tiltMove } from "@/components/cardTilt";

export function CourseCatalogCardLink({ href, accent, children }: { href: string; accent: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      prefetch={false}
      className="card course-paper"
      style={{ "--course-accent": accent } as CSSProperties}
      onPointerMove={tiltMove}
      onPointerLeave={tiltLeave}
      onPointerCancel={tiltLeave}
    >
      {children}
      <span className="course-paper-light" aria-hidden="true" />
    </Link>
  );
}
