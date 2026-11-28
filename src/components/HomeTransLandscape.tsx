import { useId } from "react";

// Reuse the approved image for both scenery and clipped character layers.
// Local SVG IDs prevent the four homepage dividers from sharing clip paths.
const ART = "/home/cinematic-level-banner.webp";

function ArtImage({ x = 0, clipPath }: { x?: number; clipPath?: string }) {
  return <image href={ART} x={x} y={0} width={2172} height={724} clipPath={clipPath} />;
}

function AnimatedGround() {
  const id = useId().replace(/:/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;
  return (
    <svg className="hp-trans-animated-ground" viewBox="0 484 2172 240" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={`${id}-robot-body`}>
          <path d="M805 519h14v20h-14zM773 540h65v5h7v43h-7v8h-14v9h-47v-9h-15v-8h-10v-16h13v-27h8z" />
        </clipPath>
        <clipPath id={`${id}-robot-left-leg`}><path d="M776 603h23v9h-10v13h-36v-8h15v-7h8z" /></clipPath>
        <clipPath id={`${id}-robot-right-leg`}><path d="M809 603h16v7h8v7h10v8h-23v-8h-11z" /></clipPath>
        <clipPath id={`${id}-cat-body`}>
          <path d="M1010 572h67v-29h5v-10h12v10h17v-6h11v9h12v9h7v29h-8v9h-29v12h-95z" />
        </clipPath>
        <clipPath id={`${id}-cat-tail`}><path d="M991 542h17v10h-6v17h10v10h10v14h-15v-9h-10v-11h-8v-22h2z" /></clipPath>
        <clipPath id={`${id}-cat-left-leg`}><path d="M1006 602h27v11h-12v10h-27v-8h12z" /></clipPath>
        <clipPath id={`${id}-cat-right-leg`}><path d="M1064 602h36v7h13v8h-10v8h-16v-9h-13v-7h-10z" /></clipPath>
        <linearGradient id={`${id}-patch-fade`}>
          <stop offset="0" stopColor="white" stopOpacity="0" />
          <stop offset=".07" stopColor="white" />
          <stop offset=".93" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id={`${id}-robot-patch`} maskUnits="userSpaceOnUse" x="738" y="510" width="122" height="120">
          <rect x="738" y="510" width="122" height="120" fill={ref("patch-fade")} />
        </mask>
        <mask id={`${id}-cat-patch`} maskUnits="userSpaceOnUse" x="978" y="525" width="174" height="105">
          <rect x="978" y="525" width="174" height="105" fill={ref("patch-fade")} />
        </mask>
      </defs>
      <ArtImage />
      {/* Quiet forest areas from the same image cover the painted-in figures. */}
      <g mask={ref("robot-patch")}><ArtImage x={-124} /></g>
      <g mask={ref("cat-patch")}><ArtImage x={-260} /></g>
      <g className="hp-actor-route hp-route-robot">
        <ellipse className="hp-actor-shadow hp-robot-shadow" cx="800" cy="628" rx="40" ry="4" fill="#030d20" opacity=".35" />
        <g transform="translate(800 628)">
          <g className="hp-actor-facing hp-facing-robot">
            <g transform="translate(-800 -628)">
      <g className="hp-actor hp-actor-robot">
        <g className="hp-actor-body"><ArtImage clipPath={ref("robot-body")} /></g>
        <g className="hp-actor-leg hp-actor-leg-a"><ArtImage clipPath={ref("robot-left-leg")} /></g>
        <g className="hp-actor-leg hp-actor-leg-b"><ArtImage clipPath={ref("robot-right-leg")} /></g>
        <path className="hp-robot-blink" d="M787 559h10v12h-10zm29 0h10v12h-10z" fill="#15374e" />
        <rect className="hp-robot-signal" x="810" y="523" width="4" height="4" fill="#fff2b0" />
      </g>
            </g>
          </g>
        </g>
      </g>
      <g className="hp-actor-route hp-route-cat">
        <ellipse className="hp-actor-shadow hp-cat-shadow" cx="1065" cy="628" rx="64" ry="4" fill="#030d20" opacity=".35" />
        <g transform="translate(1065 628)">
          <g className="hp-actor-facing hp-facing-cat">
            <g transform="translate(-1065 -628)">
      <g className="hp-actor hp-actor-cat">
        <g className="hp-cat-tail"><ArtImage clipPath={ref("cat-tail")} /></g>
        <g className="hp-actor-body"><ArtImage clipPath={ref("cat-body")} /></g>
        <g className="hp-actor-leg hp-actor-leg-a"><ArtImage clipPath={ref("cat-left-leg")} /></g>
        <g className="hp-actor-leg hp-actor-leg-b"><ArtImage clipPath={ref("cat-right-leg")} /></g>
        <path className="hp-cat-blink" d="M1100 563h7v7h-7zm21 0h7v7h-7z" fill="#eea34b" />
      </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

export function HomeTransLandscape({ foreground = false }: { foreground?: boolean }) {
  return (
    <div className={foreground ? "hp-trans-reference-ground" : "hp-trans-landscape"} aria-hidden="true">
      {foreground ? <AnimatedGround /> : <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hp-trans-reference-art" src={ART} alt="" width={2172} height={724} loading="lazy" decoding="async" draggable={false} />
        <span className="hp-trans-firefly hp-trans-firefly-a" />
        <span className="hp-trans-firefly hp-trans-firefly-b" />
        <span className="hp-trans-firefly hp-trans-firefly-c" />
        <span className="hp-trans-sky-lantern" />
      </>}
    </div>
  );
}
