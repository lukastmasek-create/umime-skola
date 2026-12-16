"use client";

import { useEffect, useLayoutEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import type { Locale } from "@/i18n/config";
import { getMechanismText } from "@/i18n/escape-mechanisms";
import { ROOM_PUZZLES, swapTiles } from "@/lib/escape/mechanisms";
import { PxIcon } from "@/components/pixel/PixelKit";
import { trialText } from "@/i18n/escape-trial";
import { TrialControls, usePuzzleTrial } from "./PuzzleTrial";
import { CombinationLock } from "./CombinationLock";
import { MechanismBoard } from "./MechanismBoard";
import { voxelArt } from "./RoomScene";
import type { Puzzle } from "@/lib/escape/types";
import type { EscapeText } from "@/i18n/escape";

type UI = EscapeText["ui"];

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, "");

export function PuzzleModal({
  puzzle,
  roomId,
  locale,
  notes,
  pinnedEvidence,
  help,
  layout,
  ui,
  dangerPercent,
  hintsShown,
  onHint,
  onSolved,
  onWrong,
  onClose,
  closing,
}: {
  puzzle: Puzzle;
  roomId: string;
  locale: Locale;
  notes: { id: string; name: string; note: string }[];
  pinnedEvidence?: { label: string; text: string };
  help: readonly string[];
  layout: number[];
  ui: UI;
  dangerPercent: string;
  hintsShown: number;
  onHint: () => void;
  onSolved: () => void;
  onWrong: () => void;
  onClose: () => void;
  closing: boolean;
}) {
  const profile = ROOM_PUZZLES[roomId];
  const mechanism = profile?.device === puzzle.id ? profile.mechanism : undefined;
  const orderedTiles = profile?.order === "swap";
  const tuner = profile?.choice === "tuner";
  const code = puzzle.type === "code" ? puzzle.answers.find((answer) => /^[0-9]+$/.test(answer)) : undefined;
  const lock = code && profile ? profile.lock : undefined;
  const device = mechanism?.kind ?? {
    code: lock ?? "inscription",
    choice: tuner ? "tuner" : "switchboard",
    order: orderedTiles ? "swap" : "rack",
    match: profile?.match ?? "wires",
  }[puzzle.type];
  // Only surface notes the room has already awarded. A regular prop does
  // not inherit the exit lock's access to the whole notebook.
  const reference = puzzle.id === "door" ? notes
    : roomId === "observatory" && puzzle.id === "e"
      ? notes.filter(({ id }) => puzzle.evidenceIds?.includes(id))
      : [];
  const boardText = getMechanismText(locale);
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const flashTimer = useRef<number | null>(null);
  const [leftPick, setLeftPick] = useState<number | null>(null);
  const [inscription, setInscription] = useState("");
  const [flash, setFlash] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);

  function clearFeedback() {
    // Editing clears the old message, never the room's mistake counter.
    setWrongAttempts(0);
    setFlash(false);
    if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
  }

  // Keep the browser's own text editing/IME undo for free-form inscriptions.
  const trial = usePuzzleTrial({
    digits: "",
    choice: tuner ? 0 : null,
    sequence: orderedTiles ? layout : [],
    assigned: {} as Record<number, number>,
  }, clearFeedback);
  const { choice, sequence, assigned, digits } = trial.value;
  const text = lock ? digits : inscription;
  const setChoice = (next: number) => {
    if (choice !== next) trial.play({ ...trial.value, choice: next });
  };
  const setSequence = (next: number[]) => trial.play({ ...trial.value, sequence: next });
  const setAssigned = (change: (previous: Record<number, number>) => Record<number, number>) =>
    trial.play({ ...trial.value, assigned: change(assigned) });

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      dialog?.close();
      if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
    };
  }, []);

  useLayoutEffect(() => {
    if (closing) dialogRef.current?.close();
  }, [closing]);

  function dismiss() {
    dialogRef.current?.close();
    onClose();
  }

  function verdict(ok: boolean) {
    if (ok) {
      dialogRef.current?.close();
      onSolved();
      return;
    }
    setWrongAttempts((attempts) => attempts + 1);
    setFlash(true);
    if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(false), 900);
    onWrong();
  }

  function check() {
    if (puzzle.type === "code") {
      verdict(puzzle.answers.some((a) => norm(a) === norm(text)));
    } else if (puzzle.type === "choice") {
      if (choice === null) return;
      verdict(choice === puzzle.correct);
    } else if (puzzle.type === "order") {
      if (sequence.length !== puzzle.items.length) return;
      verdict(sequence.every((itemIndex, position) => itemIndex === position));
    } else {
      if (Object.keys(assigned).length !== puzzle.pairs.length) return;
      verdict(puzzle.pairs.every((_, left) => assigned[left] === left));
    }
  }

  const canCheck =
    puzzle.type === "code"
      ? lock && code ? text.length === code.length : text.trim().length > 0
      : puzzle.type === "choice"
        ? choice !== null
        : puzzle.type === "order"
          ? sequence.length === puzzle.items.length
          : Object.keys(assigned).length === puzzle.pairs.length;

  const chip =
    "escape-puzzle-choice border-2 border-[var(--edge)] px-3 py-2 text-left text-sm font-semibold";

  return (
    <dialog
      ref={dialogRef}
      className="escape-voxel-dialog"
      data-device={device}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
    >
      <div className={`escape-voxel-panel escape-puzzle-panel card ${flash ? "outline outline-4 outline-[var(--danger)]" : ""}`}>
        <div className="escape-puzzle-title">
          <h2 id={titleId} className="text-xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
            {puzzle.title}
          </h2>
          <button ref={closeRef} type="button" onClick={dismiss} className="escape-puzzle-close btn-bouncy">
            {ui.close}
          </button>
        </div>
        <div className="escape-puzzle-art" aria-hidden="true">
          <Image
            src={voxelArt(roomId, `puzzles/${puzzle.id}`)}
            alt=""
            width={480}
            height={208}
            loading="eager"
            unoptimized
          />
          <div className="escape-puzzle-device">
            <Image
              src={voxelArt("devices", device)}
              alt=""
              width={240}
              height={176}
              loading="eager"
              unoptimized
            />
          </div>
        </div>
        <p className="mb-4 text-sm text-[var(--muted)]">{mechanism ? help[0] : puzzle.prompt}</p>

        {pinnedEvidence && (
          <aside className="escape-trial-evidence">
            <strong>{pinnedEvidence.label}</strong> {pinnedEvidence.text}
          </aside>
        )}
        {reference.length > 0 && (
          <details className="escape-board-reference mb-4">
            <summary>{ui.notes}</summary>
            <ul className="grid gap-2 text-sm">
              {reference.map((item) => <li key={item.id}><strong>{item.name}</strong> · {item.note}</li>)}
            </ul>
          </details>
        )}
        {mechanism && (
          <MechanismBoard spec={mechanism} locale={locale} reset={ui.reset} check={ui.check} verdict={verdict} onEdit={clearFeedback} />
        )}
        {!mechanism && puzzle.type === "code" && (lock && code ? (
          <CombinationLock style={lock} size={code.length} value={text} label={boardText.dials} erase={trialText.undoDigit[locale]}
            onChange={(next) => { if (next !== digits) trial.play({ ...trial.value, digits: next }); }} />
        ) : (
          <input
            value={text}
            aria-label={puzzle.title}
            onChange={(e) => { setInscription(e.target.value); clearFeedback(); }}
            onKeyDown={(e) => e.key === "Enter" && canCheck && check()}
            placeholder={puzzle.placeholder}
            autoComplete="off"
            spellCheck={false}
            className="escape-puzzle-input w-full border-2 border-[var(--border-soft)] px-3 py-2 text-lg font-bold"
          />
        ))}

        {!mechanism && puzzle.type === "choice" && (tuner ? (
          <div className="escape-tuner">
            <output className="escape-tuner-display" aria-live="polite">
              <small>{boardText.channel} {String((choice ?? 0) + 1).padStart(2, "0")}</small>
              <strong>{puzzle.options[choice ?? 0]}</strong>
            </output>
            <div className="escape-tuner-controls">
              <button
                type="button"
                className="escape-mechanism-tile"
                aria-label={boardText.previousChannel}
                onClick={() => setChoice(((choice ?? 0) + puzzle.options.length - 1) % puzzle.options.length)}
              >
                <span aria-hidden="true">◀</span>
              </button>
              <button
                type="button"
                className="escape-mechanism-tile"
                aria-label={boardText.nextChannel}
                onClick={() => setChoice(((choice ?? 0) + 1) % puzzle.options.length)}
              >
                <span aria-hidden="true">▶</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="escape-choice-switches grid gap-2">
            {puzzle.options.map((option, i) => (
              <button
                key={option}
                type="button"
                aria-pressed={choice === i}
                onClick={() => setChoice(i)}
                className={`${chip} ${choice === i ? "bg-[var(--brand-50)] outline outline-2 outline-[var(--brand-500)]" : "bg-[var(--surface)] hover:bg-[var(--surface-muted)]"}`}
              >
                {option}
              </button>
            ))}
          </div>
        ))}

        {!mechanism && puzzle.type === "order" && (orderedTiles ? (
          <div className="grid gap-3">
            <p className="text-sm text-[var(--muted)]">{boardText.swap}</p>
            <ol className="escape-order-slots">
              {sequence.map((itemIndex, position) => (
                <li key={position}>
                  <button type="button" aria-pressed={leftPick === position} className={chip} onClick={() => {
                    if (leftPick !== null && leftPick !== position) setSequence(swapTiles(sequence, leftPick, position));
                    setLeftPick(leftPick === null ? position : null);
                  }}>
                    <span aria-hidden="true">{position + 1}</span>{puzzle.items[itemIndex]}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-xs text-[var(--faint)]">{ui.orderHint}</p>
            <ol className="flex min-h-12 flex-col gap-1.5">
              {sequence.map((itemIndex, position) => (
                <li key={itemIndex}>
                  <button
                    onClick={() => setSequence(sequence.filter((x) => x !== itemIndex))}
                    className={`${chip} w-full bg-[var(--brand-50)]`}
                  >
                    {position + 1}. {puzzle.items[itemIndex]}
                  </button>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-2">
              {layout
                .filter((itemIndex) => !sequence.includes(itemIndex))
                .map((itemIndex) => (
                  <button
                    key={itemIndex}
                    onClick={() => setSequence([...sequence, itemIndex])}
                    className={`${chip} bg-[var(--surface)] hover:bg-[var(--surface-muted)]`}
                  >
                    {puzzle.items[itemIndex]}
                  </button>
                ))}
            </div>
          </div>
        ))}

        {!mechanism && puzzle.type === "match" && (profile?.match === "drawers" ? (
          <div className="escape-match-drawers">
            {puzzle.pairs.map(([left], index) => (
              <label key={left}>
                <span>{left}</span>
                <select value={assigned[index] ?? ""} onChange={(e) => {
                  const value = e.target.value;
                  setAssigned((previous) => {
                    const next = { ...previous };
                    if (!value) delete next[index];
                    else next[index] = Number(value);
                    return next;
                  });
                }}>
                  <option value="">—</option>
                  {layout.map((right) => (
                    <option key={right} value={right} disabled={Object.entries(assigned).some(([row, value]) => Number(row) !== index && value === right)}>
                      {puzzle.pairs[right][1]}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        ) : (
          <div className="escape-match-wires flex flex-col gap-3">
            <p className="text-xs text-[var(--faint)]">{ui.matchHint}</p>
            <div className="escape-wire-columns">
              <div className="flex flex-col gap-2">
                {puzzle.pairs.map(([left], i) => (
                  <button
                    key={left}
                    type="button"
                    aria-pressed={leftPick === i}
                    data-wired={assigned[i] !== undefined}
                    onClick={() => setLeftPick(leftPick === i ? null : i)}
                    className={`${chip} ${leftPick === i ? "bg-[var(--brand-50)] outline outline-2 outline-[var(--brand-500)]" : "bg-[var(--surface)]"}`}
                  >
                    {left}
                    {assigned[i] !== undefined && (
                      <span className="block text-xs font-normal text-[var(--muted)]">
                        → {puzzle.pairs[assigned[i]][1]}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-2">
                {layout.map((rightIndex) => (
                  <button
                    key={rightIndex}
                    type="button"
                    data-wired={Object.values(assigned).includes(rightIndex)}
                    onClick={() => {
                      if (leftPick === null) return;
                      setAssigned((previous) => {
                        const next = { ...previous };
                        const oldRow = Object.keys(next).find((row) => next[Number(row)] === rightIndex);
                        if (oldRow !== undefined) delete next[Number(oldRow)];
                        next[leftPick] = rightIndex;
                        return next;
                      });
                      setLeftPick(null);
                    }}
                    className={`${chip} bg-[var(--surface)] hover:bg-[var(--surface-muted)]`}
                  >
                    {puzzle.pairs[rightIndex][1]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}

        {!mechanism && (puzzle.type !== "code" || !!lock) && (
          <TrialControls trial={trial} locale={locale} reset={ui.reset} cancelPick={() => setLeftPick(null)}
            readout={puzzle.type === "match" ? `${trialText.pairs[locale]}: ${Object.keys(assigned).length}/${puzzle.pairs.length}`
              : puzzle.type === "order" && !orderedTiles ? `${trialText.placed[locale]}: ${sequence.length}/${puzzle.items.length}`
              : lock && code ? `${boardText.dials}: ${digits.length}/${code.length}` : undefined}
          />
        )}

        {hintsShown > 0 && (
          <ul className="mt-4 flex flex-col gap-1.5">
            {help.slice(0, hintsShown).map((hint) => (
              <li key={hint} className="flex items-start gap-2 bg-[var(--surface-muted)] px-3 py-2 text-sm">
                <PxIcon name="book" scale={2} /> <span>{hint}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="escape-puzzle-actions">
          {!mechanism && <button
            type="button"
            onClick={check}
            disabled={!canCheck}
            className="btn-bouncy bg-[var(--brand-fill)] px-5 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {ui.check}
          </button>}
          <button
            type="button"
            onClick={onHint}
            disabled={hintsShown >= 3}
            className="btn-bouncy accent-fill px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {hintsShown === 0 ? ui.hint : hintsShown >= 3 ? ui.noMoreHints : ui.hintNext}
          </button>
        </div>
        <div role="status" aria-atomic="true" className="text-sm font-semibold text-[var(--danger)]">
          {/* Update the live region on repeat misses without expiring the readable feedback. */}
          {wrongAttempts > 0 && (
            <p key={wrongAttempts} className="escape-puzzle-feedback">
              {ui.wrong} <span className="tabular-nums">{ui.danger}: {dangerPercent}</span>
            </p>
          )}
        </div>
      </div>
    </dialog>
  );
}
