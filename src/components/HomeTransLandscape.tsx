import { useId } from "react";
import { CatRunner, RobotRunner } from "@/components/HomeSceneRunners";

const ART = "/home/cinematic-level-banner.webp";

function ArtImage({ x = 0 }: { x?: number }) {
  return <image href={ART} x={x} y={0} width={2172} height={724} />;
}

function AnimatedGround() {
  const id = useId().replace(/:/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;
  return (
    <svg className="hp-trans-animated-ground" viewBox="0 484 2172 240" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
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
      {/* Remove the flattened figures before rendering articulated characters. */}
      <g mask={ref("robot-patch")}><ArtImage x={-124} /></g>
      <g mask={ref("cat-patch")}><ArtImage x={-260} /></g>
      <g className="hp-actor-route hp-route-robot">
        <g transform="translate(800 628)">
          <ellipse className="hp-actor-shadow" cx="0" cy="3" rx="40" ry="4" fill="#030d20" opacity=".35" />
          <g className="hp-actor-facing hp-facing-robot">
            <g transform="scale(1.8)"><RobotRunner /></g>
          </g>
        </g>
      </g>
      <g className="hp-actor-route hp-route-cat">
        <g transform="translate(1065 628)">
          <ellipse className="hp-actor-shadow" cx="0" cy="3" rx="64" ry="4" fill="#030d20" opacity=".35" />
          <g className="hp-actor-facing hp-facing-cat">
            <g transform="scale(1.8)"><CatRunner /></g>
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
