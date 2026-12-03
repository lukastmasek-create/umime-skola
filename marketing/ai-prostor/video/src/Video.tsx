import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Background } from "./parts";
import { BOUNDS } from "./theme";
import { Careful, End, Explain, Grade, Hook, Modes, Photo, Quiz, Voice } from "./scenes";

const SCENES = [Hook, Photo, Explain, Voice, Modes, Quiz, Grade, Careful, End];

export const AiProstor: React.FC = () => (
  <AbsoluteFill>
    <Background />
    {SCENES.map((S, i) => (
      <Sequence key={i} from={BOUNDS[i]} durationInFrames={BOUNDS[i + 1] - BOUNDS[i]}>
        <S />
      </Sequence>
    ))}
    <Audio src={staticFile("voice.mp3")} />
  </AbsoluteFill>
);
