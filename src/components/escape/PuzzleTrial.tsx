import { useState } from "react";
import type { Locale } from "@/i18n/config";
import { getMechanismText } from "@/i18n/escape-mechanisms";
import { trialText } from "@/i18n/escape-trial";
import { recordMove, redoMove, startTrial, undoMove } from "@/lib/escape/puzzle-trial";
import "./puzzle-trial.css";

export function usePuzzleTrial<T>(initial: T, onEdit: () => void) {
  const [trial, setTrial] = useState(() => startTrial(initial));
  return {
    value: trial.value,
    previous: trial.past[trial.past.length - 1] as T | undefined,
    steps: trial.steps,
    canUndo: trial.past.length > 0,
    canRedo: trial.future.length > 0,
    play(value: T) { setTrial((old) => recordMove(old, value)); onEdit(); },
    undo() { setTrial(undoMove); onEdit(); },
    redo() { setTrial(redoMove); onEdit(); },
    reset() { setTrial(startTrial(initial)); onEdit(); },
  };
}

export function TrialControls({ trial, locale, reset, readout, cancelPick }: {
  trial: Pick<ReturnType<typeof usePuzzleTrial>, "steps" | "canUndo" | "canRedo" | "undo" | "redo" | "reset">;
  locale: Locale;
  reset: string;
  readout?: string;
  cancelPick?: () => void;
}) {
  const t = getMechanismText(locale);
  return (
    <div className="escape-trial">
      <div className="escape-trial-readout" aria-live="polite" aria-atomic="true">
        <span>{t.steps}: <b>{trial.steps}</b></span>
        {readout && <span>{readout}</span>}
      </div>
      <div className="escape-trial-buttons">
        <button type="button" disabled={!trial.canUndo} onClick={() => { cancelPick?.(); trial.undo(); }}>
          <span aria-hidden="true">↶ </span>{t.back}
        </button>
        <button type="button" disabled={!trial.canRedo} onClick={() => { cancelPick?.(); trial.redo(); }}>
          <span aria-hidden="true">↷ </span>{trialText.redo[locale]}
        </button>
        <button type="button" onClick={() => { cancelPick?.(); trial.reset(); }}>{reset}</button>
      </div>
    </div>
  );
}
