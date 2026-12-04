import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Background } from "./parts";
import { FPS, SCENE_SEC, TOTAL, C } from "./theme";
import { Camera, WipeCtx } from "./fx";
import { Hook, Advent, Prizes, Late, Eve, Markets, Meteors, City, End } from "./scenes";

const WIPES = [C.coral, C.mint, C.yellow, C.blue, C.coral, C.mint, C.violet, C.yellow, C.coral];
// Spoken beats (seconds) that get a camera punch.
const HITS = [0, 1.44, 3.0, 4.8, 6.36, 8.08, 9.54, 10.18, 10.82, 11.6, 12.48, 13.1, 14.64, 16.14, 17.68, 19.0, 19.94, 21.28, 22.4, 23.94, 25.36, 26.42, 28.02, 29.12, 30.02, 32.3, 33.9, 35.3, 37.14, 38.4, 39.64, 40.3, 41.28, 43.26];
const SCENES = [Hook, Advent, Prizes, Late, Eve, Markets, Meteors, City, End];

export const Vanoce: React.FC = () => (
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
    <Audio src={staticFile("voice-trim.mp3")} />
  </AbsoluteFill>
);
