import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { FPS } from "./theme";
import { BeatCtx } from "./kit/ctx";
import { Headline } from "./kit/Headline";
import { clamp01, sp } from "./kit/motion";
import { SceneView } from "./kit/scenes";
import { Stage } from "./kit/Stage";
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
      {voice && <Audio src={staticFile(`${id}.mp3`)} />}
    </AbsoluteFill>
  );
};
