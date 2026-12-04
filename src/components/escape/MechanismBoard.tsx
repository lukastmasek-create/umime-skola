"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { getMechanismText } from "@/i18n/escape-mechanisms";
import type { Locale } from "@/i18n/config";
import {
  buildCircuit, circuitConnection, flipLights, neighboringCells, swapTiles, turnPipe, type Mechanism,
} from "@/lib/escape/mechanisms";

type Controls = {
  text: ReturnType<typeof getMechanismText>;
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

function BoardActions({ controls, onReset, valid = true, solved }: {
  controls: Controls;
  onReset: () => void;
  valid?: boolean;
  solved: boolean;
}) {
  return (
    <div className="escape-board-actions">
      <button type="button" className="btn-bouncy bg-[var(--brand-fill)] px-4 py-2 font-bold text-white" disabled={!valid} onClick={() => controls.verdict(solved)}>
        {controls.check}
      </button>
      <button type="button" className="escape-board-secondary" onClick={onReset}>{controls.reset}</button>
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
  const [trail, setTrail] = useState([start]);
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
              disabled={!canStep} onClick={() => setTrail([...trail, index])}>
              {position === index ? "◆" : cell === "S" ? "⚑" : cell === "E" ? "▣" : cell === "." ? "" : cell}
            </button>
          );
        })}
      </div>
      <button type="button" className="escape-board-secondary" disabled={trail.length === 1} onClick={() => setTrail(trail.slice(0, -1))}>{text.back}</button>
      <BoardActions controls={controls} valid={solved} solved={solved} onReset={() => setTrail([start])} />
    </>
  );
}

function CircuitBoard({ spec, controls }: BoardProps<"circuit">) {
  const { text } = controls;
  const [tiles, setTiles] = useState(() => buildCircuit(spec));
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
              data-terminal={terminal !== null} aria-label={`${terminal ?? `${text.tile} ${index + 1}`} ${directions.join(" ")}`}
              disabled={terminal !== null} onClick={() => setTiles(tiles.map((tile, i) => i === index ? turnPipe(tile) : tile))}>
              {neighbors.map((_, side) => (mask & (1 << side)) !== 0 && <span key={side} data-port={side} aria-hidden="true" />)}
              <i aria-hidden="true">{terminal ? index === start ? "◆" : "■" : ""}</i>
            </button>
          ) : <span key={index} className="escape-mechanism-tile" data-terrain="wall" aria-hidden="true" />;
        })}
      </div>
      <BoardActions controls={controls} solved={linked.has(exit)} onReset={() => setTiles(buildCircuit(spec))} />
    </>
  );
}

function MosaicBoard({ spec, controls }: BoardProps<"mosaic">) {
  const { text } = controls;
  const target = spec.pattern.join("").split("");
  const initial = spec.swaps.reduce((board, [a, b]) => swapTiles(board, a, b), target);
  const [tiles, setTiles] = useState(initial);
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
          <button key={index} type="button" className="escape-mechanism-tile" data-stone={tile}
            aria-label={`${text.tile} ${index + 1}: ${shapes[tile]}`} aria-pressed={picked === index}
            onClick={() => {
              if (picked !== null && picked !== index) setTiles(swapTiles(tiles, picked, index));
              setPicked(picked === null ? index : null);
            }}>
            {shapes[tile]}
          </button>
        ))}
      </div>
      <BoardActions controls={controls} solved={solved} onReset={() => { setTiles(initial); setPicked(null); }} />
    </>
  );
}

function BalanceBoard({ spec, controls }: BoardProps<"balance">) {
  const { text } = controls;
  const [picked, setPicked] = useState<number[]>([]);
  const total = picked.reduce((sum, index) => sum + spec.weights[index], 0);
  const canCheck = picked.length === spec.pieces;
  const tilt = Math.sign(total - spec.target) * -7;
  return (
    <>
      <div className="escape-balance" style={{ "--scale-tilt": `${tilt}deg` } as CSSProperties}>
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
              onClick={() => setPicked(onScale ? picked.filter((id) => id !== i) : [...picked, i])}>{weight}</button>
          );
        })}
      </div>
      <BoardActions controls={controls} valid={canCheck} solved={canCheck && total === spec.target} onReset={() => setPicked([])} />
    </>
  );
}

function SwitchBoard({ spec, controls }: BoardProps<"switches">) {
  const { text } = controls;
  const lit = spec.target === "lit";
  const initial = spec.scramble.reduce(flipLights, Array<boolean>(9).fill(lit));
  const [lights, setLights] = useState(initial);
  return (
    <>
      <div className="escape-board-readout">
        <span>{text.target} <strong>{lit ? text.on : text.off}</strong></span>
        <span>{text.current} <strong>{lights.filter((state) => state === lit).length}/9</strong></span>
      </div>
      <div className="escape-mechanism-grid" style={columns(3)}>
        {lights.map((state, index) => (
          <button key={index} type="button" className="escape-mechanism-tile" data-powered={state}
            aria-label={`${text.tile} ${index + 1}`} aria-pressed={state} onClick={() => setLights(flipLights(lights, index))}>
            {state ? "✦" : "·"}
          </button>
        ))}
      </div>
      <BoardActions controls={controls} solved={lights.every((state) => state === lit)} onReset={() => setLights(initial)} />
    </>
  );
}

export function MechanismBoard({ spec, locale, reset, check, verdict }: {
  spec: Mechanism;
  locale: Locale;
  reset: string;
  check: string;
  verdict: (ok: boolean) => void;
}) {
  const controls = { text: getMechanismText(locale), reset, check, verdict };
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
