"use client";

import { useEffect, useState } from "react";
import { pickScenes } from "@/lib/home-scenes";

// Footer backdrop: the same time/season pool as the homepage, a different scene than the page top.
export function FooterScene() {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => setSrc(pickScenes(new Date(), 2)[1]), []);
  if (!src) return null;
  return (
    <span className="sf-scene" aria-hidden="true">
      <span className="sf-scene-img" style={{ backgroundImage: `url(${src})` }} />
    </span>
  );
}
