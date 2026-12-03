"use client";

import { useEffect, useState } from "react";
import { CHRISTMAS_SCENES, pickScenes, type PickedScene } from "@/lib/home-scenes";

// Footer backdrop: the same time/season pool as the homepage, a different scene than the page top.
export function FooterScene() {
  const [src, setSrc] = useState<PickedScene | null>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setSrc(pickScenes(new Date(), 3)[2]));
    return () => cancelAnimationFrame(frame);
  }, []);
  if (!src) return null;
  return (
    <span
      className={src === CHRISTMAS_SCENES[2] ? "sf-scene sf-scene--christmas" : "sf-scene"}
      aria-hidden="true"
      style={{ ["--scene" as string]: `url(${src.src})`, ["--scene-m" as string]: `url(${src.mobile ?? src.src})` }}
    />
  );
}
