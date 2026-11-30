"use client";

import { useEffect, useRef, useState } from "react";
import { pickHomeScenes, type HomeScene } from "@/lib/home-scenes";
import { SceneFx } from "@/components/SceneFx";

// Scenes stacked top to bottom behind every homepage section, chosen by local time and season.
// Chosen after mount (needs the visitor's clock), so the server markup is just the dark base.
export function HomeForestBackdrop() {
  const [scenes, setScenes] = useState<HomeScene[]>([]);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const id = requestAnimationFrame(() => setScenes(pickHomeScenes(new Date(), 7)));
    return () => cancelAnimationFrame(id);
  }, []);

  // Only scenes near the screen animate, the rest are paused (saves battery on phones).
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => ((e.target as HTMLElement).dataset.live = e.isIntersecting ? "1" : "")),
      { rootMargin: "20% 0px" },
    );
    el.querySelectorAll(".hp-home-scene").forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [scenes]);

  return (
    <div className="hp-home-forest" aria-hidden="true" ref={root}>
      {scenes.map((sc) => (
        <span key={sc.src} className="hp-home-scene">
          <span className="hp-home-scene-img" style={{ backgroundImage: `url(${sc.src})` }}>
            <SceneFx scene={sc} />
          </span>
        </span>
      ))}
      <span className="hp-home-forest-shade" />
    </div>
  );
}
