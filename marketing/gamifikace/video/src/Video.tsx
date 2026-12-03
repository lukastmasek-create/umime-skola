import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Background } from "./parts";
import { FPS, SCENE_SEC, TOTAL, C } from "./theme";
import { Camera, WipeCtx } from "./fx";
import { Context, Hook, Lazy, Meta, Numbers, Pillars, Points, Result, Win, Xp, End } from "./scenes";

const WIPES = [C.violet, C.yellow, C.blue, C.mint, C.coral, C.violet, C.yellow, C.blue, C.mint, C.coral, C.violet];
const HITS = [0, 0.64, 2.62, 3.65, 5.17, 5.99, 7.25, 9.29, 10.1, 12.0, 12.87, 15.29, 17.29, 18.53, 19.67, 20.47, 21.27, 21.97, 23.04, 23.62, 24.39, 25.12, 26.07, 28.81, 29.31, 30.1, 31.85, 33.76, 35.95];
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
