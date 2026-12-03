import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Background } from "./parts";
import { FPS, SCENE_SEC, TOTAL, C } from "./theme";
import { Camera, WipeCtx } from "./fx";
import { Context, Hook, Lazy, Meta, Numbers, Pillars, Points, Result, Win, Xp, End } from "./scenes";

const WIPES = [C.violet, C.yellow, C.blue, C.mint, C.coral, C.violet, C.yellow, C.blue, C.mint, C.coral, C.violet];
const HITS = [0, 0.63, 2.61, 3.71, 5.22, 6.05, 7.29, 9.31, 10.1, 12.03, 12.88, 15.3, 17.22, 18.43, 19.65, 20.43, 21.13, 21.86, 22.97, 23.6, 24.34, 25.04, 25.93, 28.62, 29.08, 29.83, 31.6, 33.58, 35.75];
const SCENES = [Hook, Lazy, Meta, Numbers, Result, Pillars, Points, Xp, Win, Context, End];

export const Gamifikace: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <Camera hits={HITS} fps={FPS} total={TOTAL}>
    {SCENES.map((S, i) => {
      const from = Math.round(SCENE_SEC[i] * FPS);
      const to = Math.round(SCENE_SEC[i + 1] * FPS);
      return (
        <Sequence key={i} from={from} durationInFrames={to - from}>
          <WipeCtx.Provider value={WIPES[i]}>
            <S from={from} />
          </WipeCtx.Provider>
        </Sequence>
      );
    })}
    </Camera>
    <Audio src={staticFile("voice.mp3")} />
  </AbsoluteFill>
);
