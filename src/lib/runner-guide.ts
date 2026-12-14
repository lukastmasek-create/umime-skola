// The guided run adds two stops to the normal path; it never scores a gate.
// Distance is measured from the player to the original collision threshold.
export type GateStep = "auto" | "approach" | "choose" | "cross" | "review";
const THINK_DISTANCE = 7;

export function travelGate(step: GateStep, remaining: number, stride: number) {
  if (step === "review" || step === "choose") return { step, distance: 0 };
  if (step === "approach" && remaining - stride <= THINK_DISTANCE) {
    return { step: "choose" as const, distance: Math.max(0, remaining - THINK_DISTANCE) };
  }
  return { step, distance: stride };
}

export function canSteer(step: GateStep) {
  return step !== "cross" && step !== "review";
}
