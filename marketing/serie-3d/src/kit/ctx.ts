import { createContext, useContext } from "react";
import type { Accent } from "../theme";

export type Cam = { rx: number; ry: number; z: number };
export const CamCtx = createContext<Cam>({ rx: 0, ry: 0, z: 0 });
export const useCam = () => useContext(CamCtx);

// t = seconds since the beat started, dur = beat length in seconds.
export type BeatInfo = { t: number; dur: number; accent: Accent };
export const BeatCtx = createContext<BeatInfo>({ t: 0, dur: 3, accent: "blue" });
export const useBeat = () => useContext(BeatCtx);
