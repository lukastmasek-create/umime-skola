"use client";

import { useEffect, useState } from "react";
import { pickScenes } from "@/lib/home-scenes";

// Scenes stacked top to bottom behind every homepage section, chosen by local time and season.
// Chosen after mount (needs the visitor's clock), so the server markup is just the dark base.
export function HomeForestBackdrop() {
  const [scenes, setScenes] = useState<string[]>([]);
  useEffect(() => setScenes(pickScenes(new Date(), 3)), []);

  return (
    <div className="hp-home-forest" aria-hidden="true">
      {scenes.map((src) => (
        <span key={src} className="hp-home-scene" style={{ backgroundImage: `url(${src})` }} />
      ))}
      <span className="hp-home-forest-shade" />
    </div>
  );
}
