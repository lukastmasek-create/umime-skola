"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useSelectedLayoutSegment } from "next/navigation";

const InfernoEffects = dynamic(() => import("./InfernoEffects"), { ssr: false });

export function FooterScene() {
  // The locale layout persists across navigations. Only its index has no child segment.
  const segment = useSelectedLayoutSegment();
  if (segment === null) {
    return (
      <div className="sf-scene sf-inferno" aria-hidden="true">
        <div className="sf-inferno-world">
          <Image src="/home/inferno.webp" alt="" fill unoptimized />
          <InfernoEffects />
        </div>
      </div>
    );
  }

  return (
    <picture className="sf-scene" aria-hidden="true">
      <source media="(width < 640px)" srcSet="/brand/footer-lake-mobile.webp" />
      <Image src="/brand/footer-lake.webp" alt="" fill unoptimized />
    </picture>
  );
}
