"use client";

import { useEffect, useState } from "react";
import { pickScenes } from "@/lib/home-scenes";

// Footer backdrop: the same time/season pool as the homepage, a different scene than the page top.
export function FooterScene() {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setSrc(pickScenes(new Date(), 3)[2]));
    return () => cancelAnimationFrame(frame);
  }, []);
  if (!src) return null;
  return <span className="sf-scene" aria-hidden="true" style={{ backgroundImage: `url(${src})` }} />;
}
