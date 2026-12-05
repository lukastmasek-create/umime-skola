"use client";

import { useEffect, type MouseEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";

type Props = { href: string; className?: string; children: ReactNode };

/** A link that turns the current page into voxels and lands them as the destination page. */
export function VoxelTransitionLink({ href, className, children }: Props) {
  const router = useRouter();

  useEffect(() => {
    router.prefetch(href);
  }, [router, href]);

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const origin = event.clientX || event.clientY
      ? { x: event.clientX, y: event.clientY }
      : (() => {
          const rect = event.currentTarget.getBoundingClientRect();
          return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        })();
    const pathname = new URL(href, location.href).pathname;
    void import("@/lib/voxel-page-transition")
      .then(({ runVoxelPageTransition }) => runVoxelPageTransition({ pathname, origin, navigate: () => router.push(href) }))
      .catch(() => router.push(href));
  };

  return (
    <a href={href} className={className} onClick={onClick}>
      {children}
    </a>
  );
}
