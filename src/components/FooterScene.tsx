"use client";

import dynamic from "next/dynamic";
import Image from "next/image";

const InfernoEffects = dynamic(() => import("./InfernoEffects"), { ssr: false });

export function FooterScene() {
  return (
    <div className="sf-scene sf-inferno" aria-hidden="true">
      <div className="sf-inferno-world">
        <Image src="/home/inferno.webp" alt="" fill unoptimized />
        <InfernoEffects />
      </div>
    </div>
  );
}
