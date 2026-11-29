import { autopilot, verticalAngle, type AutopilotConfig, type AutopilotCommand } from "./autopilot";
import { jettisonStage, step, type Env, type FlightState } from "./physics";
import type { RocketInfo } from "./rocket";

export type AttitudeMode = "auto" | "pitch" | "prograde" | "retrograde";

export interface Controls {
  mode: AttitudeMode;
  /** Sklon od místní svislice směrem na východ (stupně), pro režim "pitch". */
  pitchDeg: number;
  throttle: number;
  autoStage: boolean;
  ap: AutopilotConfig;
}

/** Nastaví řízení podle režimu a udělá jeden krok simulace. */
export function advance(s: FlightState, info: RocketInfo, env: Env, dt: number, c: Controls): AutopilotCommand | null {
  let cmd: AutopilotCommand | null = null;
  if (c.mode === "auto") {
    cmd = autopilot(s, info, c.ap, env.planet);
    s.throttle = cmd.throttle;
    s.targetHeading = cmd.heading;
    if (cmd.stage) jettisonStage(s, info);
  } else {
    s.throttle = c.throttle;
    if (c.mode === "pitch") s.targetHeading = verticalAngle(s) + (c.pitchDeg * Math.PI) / 180;
    else if (c.mode === "prograde" && Math.hypot(s.vx, s.vy) > 1) s.targetHeading = Math.atan2(s.vx, s.vy);
    else if (c.mode === "retrograde" && Math.hypot(s.vx, s.vy) > 1) s.targetHeading = Math.atan2(-s.vx, -s.vy);
    if (c.autoStage && s.ignited && (s.fuel[s.stage] ?? 0) <= 0) jettisonStage(s, info);
  }
  step(s, info, env, dt);
  return cmd;
}
