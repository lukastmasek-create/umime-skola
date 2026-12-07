import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { FPS } from "./theme";
import { Pet, type ModelId, type Mood } from "./three/Pets";

// Dev gallery: every model side by side. Set the mood in the Studio props, kick at 1.0 s.
const IDS: ModelId[] = ["voxy", "kote", "hvezda", "kniha", "trofej"];

export const ModelTest: React.FC<{ mood: Mood; amp: number }> = ({ mood, amp }) => {
  const t = useCurrentFrame() / FPS;
  const D = 2400;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(110% 90% at 50% 45%, #1f2a86 0%, #0d1243 100%)" }}>
      <ThreeCanvas width={1920} height={1080} style={{ position: "absolute", inset: 0 }} camera={{ fov: (2 * Math.atan(540 / D) * 180) / Math.PI, position: [0, 0, D], near: 100, far: 8000 }}>
        <ambientLight intensity={0.85} />
        <directionalLight position={[-500, 900, 900]} intensity={1.7} />
        <directionalLight position={[600, -200, 500]} intensity={0.55} color="#8fb4ff" />
          {IDS.map((m, i) => (
            <Pet key={m} model={m} side="r" x={(i - 2) * 380} y={-330} z={0} px={420} t={t} dur={99} mood={mood} kicks={[1.0]} taps={[0.3]} look={[{ at: 0, cam: true }, { at: 2.5, x: 1500, y: 300 }]} amp={amp} />
          ))}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
