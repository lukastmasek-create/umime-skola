"use client";

import { useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { TrialControls, usePuzzleTrial } from "./PuzzleTrial";
import { trialText } from "@/i18n/escape-trial";
import { getMechanismText } from "@/i18n/escape-mechanisms";
import type { Locale } from "@/i18n/config";
import {
  buildCircuit, circuitConnection, flipLights, neighboringCells, swapTiles, turnPipe, type Mechanism,
} from "@/lib/escape/mechanisms";

type Controls = {
  text: ReturnType<typeof getMechanismText>;
  locale: Locale;
  onEdit: () => void;
  reset: string;
  check: string;
  verdict: (ok: boolean) => void;
};

type BoardProps<Kind extends Mechanism["kind"]> = {
  spec: Extract<Mechanism, { kind: Kind }>;
  controls: Controls;
};

const columns = (count: number): CSSProperties => ({ "--mechanism-columns": count } as CSSProperties);
const shapes: Record<string, string> = { ".": "·", "1": "■", "2": "◆", "3": "✦" };
const neighbors = ["↑", "→", "↓", "←"];

function BoardActions({ controls, trial, readout, cancelPick, valid = true, solved }: {
  controls: Controls;
  trial: ComponentProps<typeof TrialControls>["trial"];
  cancelPick?: () => void;
  readout?: string;
  valid?: boolean;
  solved: boolean;
}) {
  return (
    <div className="escape-board-actions">
      <TrialControls trial={trial} locale={controls.locale} reset={controls.reset} readout={readout} cancelPick={cancelPick} />
      <button type="button" className="btn-bouncy bg-[var(--brand-fill)] px-4 py-2 font-bold text-white" disabled={!valid} onClick={() => controls.verdict(solved)}>
        {controls.check}
      </button>
    </div>
  );
}

function RouteBoard({ spec, controls }: BoardProps<"route">) {
  const { text } = controls;
  const { map, limit } = spec;
  const cells = map.join("").split("");
  const start = cells.indexOf("S");
  const exit = cells.indexOf("E");
  const checkpointCount = cells.filter((cell) => /[1-9]/.test(cell)).length;
  const trial = usePuzzleTrial([start], controls.onEdit);
  const trail = trial.value;
  const position = trail[trail.length - 1];
  const nextCells = neighboringCells(position, map[0].length, map.length);
  const completed = trail.reduce((last, cell) => Number(cells[cell]) === last + 1 ? last + 1 : last, 0);
  const solved = position === exit && completed === checkpointCount;

  return (
    <>
      <div className="escape-board-readout">
        <span>{text.steps} <strong>{trail.length - 1}/{limit}</strong></span>
        <span>{text.target} <strong>{completed}/{checkpointCount}</strong></span>
      </div>
      <div className="escape-mechanism-grid" style={columns(map[0].length)}>
        {cells.map((cell, index) => {
          const label = cell === "S" ? text.start : cell === "E" ? text.exit : /[1-9]/.test(cell) ? cell : `${text.tile} ${index + 1}`;
          const canStep = !solved && nextCells.includes(index) && trail.length <= limit && cell !== "#"
            && !(index === exit && completed < checkpointCount) && !(Number(cell) > completed + 1);
          return cell === "#" ? (
            <span key={index} className="escape-mechanism-tile" data-terrain="wall" aria-hidden="true" />
          ) : (
            <button key={index} type="button" className="escape-mechanism-tile" data-terrain={cell}
              data-current={position === index} data-used={trail.includes(index)} data-reachable={canStep}
              aria-label={label} aria-current={position === index ? "location" : undefined}
              disabled={!canStep} onClick={() => trial.play([...trail, index])}>
              {position === index ? "◆" : cell === "S" ? "⚑" : cell === "E" ? "▣" : cell === "." ? "" : cell}
            </button>
          );
        })}
      </div>
      <BoardActions controls={controls} valid={solved} solved={solved} trial={trial}
        readout={`${trialText.left[controls.locale]}: ${limit - trial.steps}`} />
    </>
  );
}

function CircuitBoard({ spec, controls }: BoardProps<"circuit">) {
  const { text } = controls;
  const trial = usePuzzleTrial(buildCircuit(spec), controls.onEdit);
  const tiles = trial.value;
  const { width, height, path } = spec;
  const start = path[0], exit = path[path.length - 1];
  const linked = circuitConnection(tiles, start, width, height);

  return (
    <>
      <div className="escape-mechanism-grid" style={columns(width)}>
        {tiles.map((mask, index) => {
          const terminal = index === start ? text.start : index === exit ? text.exit : null;
          const directions = neighbors.filter((_, side) => mask & (1 << side));
          return mask ? (
            <button key={index} type="button" className="escape-mechanism-tile escape-circuit-tile" data-powered={linked.has(index)}
              data-terminal={terminal !== null} data-turned={!!trial.previous && trial.previous[index] !== mask} aria-label={`${terminal ?? `${text.tile} ${index + 1}`} ${directions.join(" ")}`}
              disabled={terminal !== null} onClick={() => trial.play(tiles.map((tile, i) => i === index ? turnPipe(tile) : tile))}>
              {neighbors.map((_, side) => (mask & (1 << side)) !== 0 && <span key={side} data-port={side} aria-hidden="true" />)}
              <i aria-hidden="true">{terminal ? index === start ? "◆" : "■" : ""}</i>
            </button>
          ) : <span key={index} className="escape-mechanism-tile" data-terrain="wall" aria-hidden="true" />;
        })}
      </div>
      <BoardActions controls={controls} solved={linked.has(exit)} trial={trial}
        readout={`${trialText.powered[controls.locale]}: ${linked.size}`} />
    </>
  );
}

function MosaicBoard({ spec, controls }: BoardProps<"mosaic">) {
  const { text } = controls;
  const target = spec.pattern.join("").split("");
  const initial = spec.swaps.reduce((board, [a, b]) => swapTiles(board, a, b), target);
  const trial = usePuzzleTrial(initial, controls.onEdit);
  const tiles = trial.value;
  const [picked, setPicked] = useState<number | null>(null);
  const width = spec.pattern[0].length;
  const solved = target.every((tile, index) => tile === tiles[index]);

  return (
    <>
      <details className="escape-board-reference" open>
        <summary>{text.preview}</summary>
        <div className="escape-mechanism-grid" style={columns(width)}>
          {target.map((tile, index) => <span key={index} className="escape-mechanism-tile" data-stone={tile}>{shapes[tile]}</span>)}
        </div>
      </details>
      <div className="escape-mechanism-grid" style={columns(width)}>
        {tiles.map((tile, index) => (
          <button key={index} type="button" className="escape-mechanism-tile" data-stone={tile} data-shifted={!!trial.previous && tile !== trial.previous[index]}
            aria-label={`${text.tile} ${index + 1}: ${shapes[tile]}`} aria-pressed={picked === index}
            onClick={() => {
              if (picked !== null && picked !== index) trial.play(swapTiles(tiles, picked, index));
              setPicked(picked === null ? index : null);
            }}>
            {shapes[tile]}
          </button>
        ))}
      </div>
      <BoardActions controls={controls} solved={solved} trial={trial} cancelPick={() => setPicked(null)} />
    </>
  );
}

function BalanceBoard({ spec, controls }: BoardProps<"balance">) {
  const { text } = controls;
  const trial = usePuzzleTrial<number[]>([], controls.onEdit);
  const picked = trial.value;
  const total = picked.reduce((sum, index) => sum + spec.weights[index], 0);
  const canCheck = picked.length === spec.pieces;
  const tilt = Math.sign(total - spec.target) * -7;
  return (
    <>
      <div className="escape-balance escape-trial-scale" style={{ "--scale-tilt": `${tilt}deg`, "--scale-lift": `${-tilt * 1.4}px` } as CSSProperties}>
        <svg viewBox="0 0 240 72" aria-hidden="true" focusable="false">
          <path fill="#704328" d="M92 63h56v7H92zM114 15h12v48h-12z" />
          <path fill="#ffce76" d="M97 60h46v4H97zM116 14h5v44h-5z" />
          <g className="escape-trial-beam">
            <path fill="#965a33" d="M36 13h168v7H36z" />
            <path fill="#ffdc8a" d="M36 11h168v4H36z" />
            <path fill="#56397a" stroke="#ffe49f" strokeWidth="3" d="M114 8h12v12h-12z" />
          </g>
          {[false, true].map((target) => (
            <g key={String(target)} className={target ? "escape-trial-right" : "escape-trial-left"}>
              <g transform={target ? "translate(200 0)" : "translate(40 0)"}>
                <path d="M-23 45 0 14 23 45" stroke="#fdd682" strokeWidth="2" fill="none" />
                <path fill="#b27145" d="M-27 44h54v6h-5v4h-44v-4h-5z" />
                <path fill="#ffdf84" d="M-27 44h54v3h-54z" />
                {(target ? [0] : picked).map((i, index) => (
                  <g key={i} transform={`translate(${target ? 0 : 11 * (index - (picked.length - 1) / 2)} 44)`}>
                    <path fill={target ? "#ffb858" : "#71cbbc"} d="M-5-9h2v-3h6v3h2v9H-5z" />
                    <path fill="#fff9cd" d="M-4-9h2v6h-2z" />
                    <path fill="#0004" d="M2-9h3v9H2z" />
                  </g>
                ))}
              </g>
            </g>
          ))}
        </svg>
        <div className="escape-board-readout">
          <span>{text.current} <strong>{total}</strong></span>
          <span>{text.target} <strong>{spec.target}</strong></span>
        </div>
      </div>
      <p className="escape-board-count">{text.pieces} <strong>{picked.length}/{spec.pieces}</strong></p>
      <div className="escape-mechanism-grid" style={columns(4)}>
        {spec.weights.map((weight, i) => {
          const onScale = picked.includes(i);
          return (
            <button key={i} type="button" className="escape-mechanism-tile escape-weight"
              aria-pressed={onScale} disabled={!onScale && canCheck}
              onClick={() => trial.play(onScale ? picked.filter((id) => id !== i) : [...picked, i])}>{weight}</button>
          );
        })}
      </div>
      <BoardActions controls={controls} valid={canCheck} solved={canCheck && total === spec.target} trial={trial}
        readout={picked.length ? `${picked.map((i) => spec.weights[i]).join(" + ")} = ${total}` : undefined} />
    </>
  );
}

function SwitchBoard({ spec, controls }: BoardProps<"switches">) {
  const { text } = controls;
  const lit = spec.target === "lit";
  const initial = spec.scramble.reduce(flipLights, Array<boolean>(9).fill(lit));
  const trial = usePuzzleTrial(initial, controls.onEdit);
  const lights = trial.value;
  const changed = lights.filter((state, index) => trial.previous && state !== trial.previous[index]).length;
  return (
    <>
      <div className="escape-board-readout">
        <span>{text.target} <strong>{lit ? text.on : text.off}</strong></span>
        <span>{text.current} <strong>{lights.filter((state) => state === lit).length}/9</strong></span>
      </div>
      <div className="escape-mechanism-grid" style={columns(3)}>
        {lights.map((state, index) => (
          <button key={index} type="button" className="escape-mechanism-tile" data-powered={state} data-shifted={!!trial.previous && state !== trial.previous[index]}
            aria-label={`${text.tile} ${index + 1}`} aria-pressed={state} onClick={() => trial.play(flipLights(lights, index))}>
            <span aria-hidden="true" className="escape-trial-lamp">{state ? "✦" : "·"}</span>
          </button>
        ))}
      </div>
      <BoardActions controls={controls} solved={lights.every((state) => state === lit)} trial={trial}
        readout={`${trialText.changed[controls.locale]}: ${changed}`} />
    </>
  );
}

export function MechanismBoard({ spec, locale, reset, check, verdict, onEdit }: {
  onEdit: () => void;
  spec: Mechanism;
  locale: Locale;
  reset: string;
  check: string;
  verdict: (ok: boolean) => void;
}) {
  const controls = { text: getMechanismText(locale), locale, reset, check, verdict, onEdit };
  let board: ReactNode;
  switch (spec.kind) {
    case "route": board = <RouteBoard spec={spec} controls={controls} />; break;
    case "circuit": board = <CircuitBoard spec={spec} controls={controls} />; break;
    case "mosaic": board = <MosaicBoard spec={spec} controls={controls} />; break;
    case "balance": board = <BalanceBoard spec={spec} controls={controls} />; break;
    case "switches": board = <SwitchBoard spec={spec} controls={controls} />; break;
  }
  return <div className="escape-mechanism">{board}</div>;
}
