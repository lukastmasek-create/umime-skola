"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { tiltLeave, tiltMove } from "@/components/cardTilt";

export function CourseCatalogCardLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      prefetch={false}
      className="card course-paper"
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
