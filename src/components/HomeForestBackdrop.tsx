// A single fixed forest world remains behind every homepage section.
// SVG viewBoxes restrict each layer to scenery: the image's UI is never shown.
const ART = "/home/cinematic-level-banner.webp";

export function HomeForestBackdrop() {
  return (
    <div className="hp-home-forest" aria-hidden="true">
      <svg className="hp-home-forest-sky" viewBox="0 0 2172 240" preserveAspectRatio="xMidYMid slice" focusable="false">
        <image href={ART} width={2172} height={724} />
      </svg>
      <svg className="hp-home-forest-middle" viewBox="0 80 2172 150" preserveAspectRatio="xMinYMid slice" focusable="false">
        <image href={ART} width={2172} height={724} />
      </svg>
      <svg className="hp-home-forest-near" viewBox="0 130 2172 105" preserveAspectRatio="xMaxYMid slice" focusable="false">
        <image href={ART} width={2172} height={724} />
      </svg>
      <span className="hp-home-forest-shade" />
    </div>
  );
}
