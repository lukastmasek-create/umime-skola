import { HomeWorldEffects } from "./HomeWorldEffects";
import "./backdrop.css";

// A single painting shares one coordinate system from hero to footer. Mobile has its own art.
export function HomeWorldBackdrop() {
  return (
    <div className="uh-backdrop" aria-hidden="true">
      <picture>
        <source media="(max-width: 1023px)" srcSet="/home/journey/journey-mobile.webp" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="uh-backdrop-img uh-pixel" src="/home/journey/journey-desktop.webp" width={724} height={2172} alt="" fetchPriority="high" decoding="async" draggable={false} />
      </picture>
      <HomeWorldEffects />
    </div>
  );
}
