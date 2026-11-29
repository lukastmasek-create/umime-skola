// Four pixel-art scenes stacked top to bottom behind every homepage section.
// Pure CSS: each scene fades into the next, so the page reads as one continuous world.
const SCENES = [
  "/home/world/world-1.webp", // dusk valley
  "/home/world/world-2.webp", // lantern lake
  "/home/world/world-3.webp", // sunny coast
  "/home/world/world-4.webp", // night bridge
];

export function HomeForestBackdrop() {
  return (
    <div className="hp-home-forest" aria-hidden="true">
      {SCENES.map((src) => (
        <span key={src} className="hp-home-scene" style={{ backgroundImage: `url(${src})` }} />
      ))}
      <span className="hp-home-forest-shade" />
    </div>
  );
}
