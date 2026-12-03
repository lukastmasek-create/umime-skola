"use client";

import { useEffect, useState } from "react";
import { pickScenes, type PickedScene } from "@/lib/home-scenes";

// Scenes stacked top to bottom behind every homepage section, chosen by local time and season.
// Chosen after mount (needs the visitor's clock), so the server markup is just the dark base.
export function HomeForestBackdrop() {
  const [scenes, setScenes] = useState<PickedScene[]>([]);
  useEffect(() => setScenes(pickScenes(new Date(), 2)), []);

  return (
    <div className="hp-home-forest" aria-hidden="true">
      {scenes.map(({ src, mobile }) => (
        <span
          key={src}
          className="hp-home-scene"
          style={{ ["--scene" as string]: `url(${src})`, ["--scene-m" as string]: `url(${mobile ?? src})` }}
        />
      ))}
      <span className="hp-home-forest-shade" />
    </div>
  );
}
