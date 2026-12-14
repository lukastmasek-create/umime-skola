// Local, immutable input snapshots only. No answers, hints, attempts, or score
// are ever recorded here. Checking a puzzle still goes through PuzzleModal.
export type Trial<T> = { value: T; past: T[]; future: T[]; steps: number };
const MAX_UNDO = 48;

export function startTrial<T>(value: T): Trial<T> {
  return { value, past: [], future: [], steps: 0 };
}

export function recordMove<T>(trial: Trial<T>, value: T): Trial<T> {
  if (value === trial.value) return trial;
  return { value, past: [...trial.past, trial.value].slice(-MAX_UNDO), future: [], steps: trial.steps + 1 };
}

export function undoMove<T>(trial: Trial<T>): Trial<T> {
  const { past, future, value, steps } = trial;
  if (!past.length) return trial;
  return { value: past[past.length - 1], past: past.slice(0, -1), future: [...future, value], steps: steps - 1 };
}

export function redoMove<T>(trial: Trial<T>): Trial<T> {
  const { past, future, value, steps } = trial;
  if (!future.length) return trial;
  return { value: future[future.length - 1], past: [...past, value], future: future.slice(0, -1), steps: steps + 1 };
}
