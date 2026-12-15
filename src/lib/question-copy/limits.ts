// User input keeps the editor limits. A server-created snapshot may contain
// full course text: do not cut off the task or make two choices look identical.
// Re-reading a snapshot never re-fetches or rewrites its original questions.
export type QuestionSource = "custom" | "course" | "snapshot";

const COURSE = { prompt: 512, option: 320, explanation: 640 };
const CUSTOM = {
  live: { prompt: 300, option: 120, explanation: 400 },
  teams: { prompt: 400, option: 160, explanation: 400 },
};

export function questionTextLimits(mode: keyof typeof CUSTOM, source: QuestionSource) {
  return source === "course" || source === "snapshot" ? COURSE : CUSTOM[mode];
}
