import React, { Suspense } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { FPS, H, W } from "./theme";
import { BeatCtx } from "./kit/ctx";
import { Headline } from "./kit/Headline";
import { clamp01, sp } from "./kit/motion";
import { SceneView } from "./kit/scenes";
import { Stage, cameraAt } from "./kit/Stage";
import { Pet, StarBurst } from "./three/Pets";
import { VIDEOS } from "./videos";

export type VideoProps = { id: string; starts: number[]; total: number; voice: boolean };

const OVERLAP = 9; // last frames of a beat: it flies out through the camera inside the pause before the next line

const BeatShell: React.FC<{ id: string; index: number; dur: number }> = ({ id, index, dur }) => {
  const beats = VIDEOS[id].beats;
  const beat = beats[index];
  const last = index === beats.length - 1;
  const t = useCurrentFrame() / FPS;
  const e = last ? 0 : clamp01((t - (dur - OVERLAP / FPS)) / (OVERLAP / FPS));
  const s = sp(t, { damping: 15, stiffness: 100 });
  return (
    <BeatCtx.Provider value={{ t, dur, accent: beat.accent }}>
      <AbsoluteFill style={{ transformStyle: "preserve-3d", transformOrigin: "540px 1050px", transform: `translateZ(${e * e * 1500}px) rotateY(${e * 16}deg)` }}>
        {beat.head && <Headline kicker={beat.kicker} lines={beat.head} accent={beat.accent} />}
        <div style={{ position: "absolute", left: 540, top: 1110, width: 0, height: 0, transformStyle: "preserve-3d", transform: `translateZ(${(1 - s) * -900}px) rotateX(${(1 - s) * -20}deg)` }}>
          <SceneView scene={beat.scene} />
        </div>
      </AbsoluteFill>
    </BeatCtx.Provider>
  );
};


// One persistent WebGL layer over the CSS scene. Its camera mirrors the CSS one (distance 1700 px, same orbit,
// dolly and roll), so the bpy models move with the cards. World units are screen pixels, y up, origin at the
// card centre.
const CAM_D = 1700;
const FOV = (2 * Math.atan(H / 2 / CAM_D) * 180) / Math.PI;
const DEG = Math.PI / 180;

const SIZE: Record<string, number> = { trofej: 0.72, kniha: 0.92 };

const ModelsLayer: React.FC<{ id: string; starts: number[]; total: number; kicks: number[] }> = ({ id, starts, total, kicks }) => {
  const beats = VIDEOS[id].beats;
  const t = useCurrentFrame() / FPS;
  const cam = cameraAt(t, starts, kicks);
  let idx = 0;
  starts.forEach((s, i) => {
    if (t >= s) idx = i;
  });
  const beat = beats[idx];
  const local = t - starts[idx];
  const dur = (starts[idx + 1] ?? total) - starts[idx];
  const pet = beat.pet;
  const x = pet ? (pet.side === "r" ? 310 : -310) : 0;
  const y = -610;
  return (
    <ThreeCanvas width={W} height={H} camera={{ fov: FOV, position: [0, 0, CAM_D], near: 100, far: 6000 }} style={{ position: "absolute", inset: 0 }}>
      <ambientLight intensity={0.85} />
      <directionalLight position={[-500, 900, 900]} intensity={1.7} />
      <directionalLight position={[600, -200, 500]} intensity={0.55} color="#8fb4ff" />
      <group position={[0, -90, cam.z]} rotation={[-cam.rx * DEG, cam.ry * DEG, -cam.roll * DEG]}>
        <Suspense fallback={null}>
          {pet && (
            <>
              <Pet key={idx} model={pet.model} x={x} y={y} z={170} px={330 * (SIZE[pet.model] ?? 1)} t={local} dur={dur} mood={pet.mood} kicks={beat.kicks ?? []} />
              {pet.mood === "cheer" && (beat.kicks ?? []).map((k) => <StarBurst key={k} x={x} y={y + 260} z={170} at={k} t={local} />)}
            </>
          )}
        </Suspense>
      </group>
    </ThreeCanvas>
  );
};

export const Video: React.FC<VideoProps> = ({ id, starts, total, voice }) => {
  const beats = VIDEOS[id].beats;
  const kicks = beats.flatMap((b, i) => (b.kicks ?? []).map((k) => starts[i] + k));
  return (
    <AbsoluteFill style={{ background: "#080b2a" }}>
      <Stage cuts={starts} accents={beats.map((b) => b.accent)} kicks={kicks}>
        {beats.map((b, i) => {
          const from = Math.round(starts[i] * FPS);
          const end = i === beats.length - 1 ? Math.round(total * FPS) : Math.round(starts[i + 1] * FPS);
          const dur = (end - from) / FPS;
          return (
            <Sequence key={i} from={from} durationInFrames={end - from}>
              <BeatShell id={id} index={i} dur={dur} />
            </Sequence>
          );
        })}
      </Stage>
      <ModelsLayer id={id} starts={starts} total={total} kicks={kicks} />
      {voice && <Audio src={staticFile(`${id}.mp3`)} />}
    </AbsoluteFill>
  );
};
