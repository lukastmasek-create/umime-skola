"use client";

import { useState } from "react";
import { IslandIcon } from "./IslandIcon";
import type { IslandAction, IslandState, PuzzleId } from "./types";
import { UI } from "./ui-text";

const PUZZLES: { id: PuzzleId; title: string; concept: string }[] = [
  { id: "balance", title: "Rovnováha", concept: "Rovnice a stejná hodnota" },
  { id: "fractions", title: "Sluneční kotouč", concept: "Zlomky a části celku" },
  { id: "circuit", title: "Světelný obvod", concept: "Logika A, NEBO" },
];

export function IslandPuzzles({ state, busy, act }: { state: IslandState; busy: boolean; act: (action: IslandAction) => Promise<boolean> }) {
  const [selected, setSelected] = useState<PuzzleId>("balance");
  const [left, setLeft] = useState(1);
  const [right, setRight] = useState(1);
  const [mask, setMask] = useState(0);
  const [switches, setSwitches] = useState([0, 0, 0]);
  const [feedback, setFeedback] = useState("");
  const solved = state.solved.includes(selected);
  const selectedCount = Array.from({ length: 8 }, (_, i) => (mask >> i) & 1).reduce((a, b) => a + b, 0);
  const leftWeight = left * 3 + 2;
  const rightWeight = right * 2 + 4;
  const lit = !!((switches[0] || switches[1]) && switches[2]);

  async function submit() {
    const valid = selected === "balance" ? left > 0 && right > 0 && leftWeight === rightWeight : selected === "fractions" ? selectedCount === 6 : lit;
    if (!valid) {
      setFeedback(selected === "balance" ? "Na každé straně musí být alespoň jeden kámen a obě strany musí vážit stejně." : selected === "fractions" ? "Rozděl osm dílků na čtyři stejné skupiny. Kolik dílků tvoří tři skupiny?" : "Světlo potřebuje uzavřenou alespoň jednu větev a také hlavní vypínač C.");
      return;
    }
    const values = selected === "balance" ? [left, right] : selected === "fractions" ? [mask] : switches;
    if (await act({ type: "solve", puzzle: selected, values })) setFeedback("Mechanismus ožil. Objev patří do tvého zápisníku!");
  }

  return (
    <div className="island-puzzles">
      <p className="island-intro">{UI.observatoryIntro}</p>
      <div className="island-puzzle-tabs" aria-label="Mechanismy hvězdárny">
        {PUZZLES.map((puzzle) => <button key={puzzle.id} type="button" aria-pressed={selected === puzzle.id} onClick={() => { setSelected(puzzle.id); setFeedback(""); }}><span>{state.solved.includes(puzzle.id) ? <IslandIcon name="check" size={17} /> : <IslandIcon name="puzzle" size={17} />}{puzzle.title}</span><small>{puzzle.concept}</small></button>)}
      </div>

      {selected === "balance" && <section aria-label="Váha s kameny">
        <h3>Vyvaž kamennou bránu</h3>
        <p>Vlevo je závaží 2 kg a kameny po 3 kg. Vpravo závaží 4 kg a kameny po 2 kg. Přidej kameny tak, aby se váha vyrovnala.</p>
        <svg className="island-balance" viewBox="0 0 480 200" role="img" aria-label={`Levá miska ${leftWeight} kilogramů, pravá miska ${rightWeight} kilogramů.`}>
          <path d="M210 186h60l-20-108h-20z" fill="#57677b" /><path d="M195 188h90v8h-90z" fill="#8b9bb1" />
          <g transform={`rotate(${Math.max(-12, Math.min(12, (rightWeight - leftWeight) * 2))} 240 70)`}>
            <path d="M65 64h350v12H65z" fill="#e2bc72" /><path d="M240 58h9v24h-18V58z" fill="#fff0c9" />
            {[100, 380].map((x, i) => <g key={x}><path d={`M${x - 37} 76v62m74-62v62`} fill="none" stroke="#b0c8d1" strokeWidth="3" /><path d={`M${x - 49} 134h98l-13 18h-72z`} fill={leftWeight === rightWeight ? "#71d8b0" : "#6e91b0"} />{Array.from({ length: i === 0 ? left : right }, (_, k) => <rect key={k} x={x - 33 + (k % 3) * 23} y={113 - Math.floor(k / 3) * 20} width="19" height="18" rx="3" fill={i === 0 ? "#a69bff" : "#73cbd7"} />)}<text x={x} y="177" textAnchor="middle" fill="#fff1d2" fontSize="16">{i === 0 ? leftWeight : rightWeight} kg</text></g>)}
          </g>
        </svg>
        <div className="island-balance-inputs">
          <label>Levá miska · kámen 3 kg<input type="range" min="0" max="6" value={left} onChange={(e) => setLeft(Number(e.target.value))} /><strong>{left} × 3 + 2 = {leftWeight} kg</strong></label>
          <label>Pravá miska · kámen 2 kg<input type="range" min="0" max="6" value={right} onChange={(e) => setRight(Number(e.target.value))} /><strong>{right} × 2 + 4 = {rightWeight} kg</strong></label>
        </div>
        <p className="island-experiment-readout" aria-live="polite">{leftWeight === rightWeight ? "Misky jsou v rovnováze." : `Rozdíl je ${Math.abs(leftWeight - rightWeight)} kg.`}</p>
      </section>}

      {selected === "fractions" && <section aria-label="Sluneční kotouč se zlomky">
        <h3>Rozsviť tři čtvrtiny slunce</h3>
        <p>Slunce má osm stejných dílků. Vyber tolik, aby svítily přesně tři čtvrtiny celého kotouče.</p>
        <div className="island-fraction-lab">
          <svg viewBox="0 0 200 200" role="img" aria-label={`Vybráno ${selectedCount} z 8 dílků`}>
            <circle cx="100" cy="100" r="93" fill="#263b58" />
            {Array.from({ length: 8 }, (_, i) => {
              const a = i * Math.PI / 4 - Math.PI / 2;
              const b = (i + 1) * Math.PI / 4 - Math.PI / 2;
              return <path key={i} d={`M100 100L${100 + 86 * Math.cos(a)} ${100 + 86 * Math.sin(a)}A86 86 0 0 1 ${100 + 86 * Math.cos(b)} ${100 + 86 * Math.sin(b)}Z`} fill={mask & (1 << i) ? "#ffd57b" : "#405473"} stroke="#152a44" strokeWidth="3" />;
            })}
            <circle cx="100" cy="100" r="28" fill="#10243d" /><text x="100" y="106" textAnchor="middle" fill="#fff2d6" fontSize="19" fontWeight="700">{selectedCount}/8</text>
          </svg>
          <div className="island-fraction-tiles" aria-label="Výběr osmin slunce">
            {Array.from({ length: 8 }, (_, i) => <button key={i} type="button" aria-pressed={!!(mask & (1 << i))} aria-label={`Dílek ${i + 1}`} onClick={() => setMask(mask ^ (1 << i))}>{i + 1}<small>⅛</small></button>)}
          </div>
        </div>
        <p className="island-experiment-readout">Tvůj kotouč: <strong>{selectedCount}/8</strong> · Cíl: <strong>3/4</strong></p>
      </section>}

      {selected === "circuit" && <section aria-label="Logický obvod se třemi vypínači">
        <h3>Dostaň světlo až k čočce</h3>
        <p>Dvě paralelní větve A a B se spojují před hlavním vypínačem C. Vyzkoušej, které cesty vedou proud.</p>
        <svg className="island-circuit" viewBox="0 0 480 190" role="img" aria-label={lit ? "Obvod je uzavřený, světlo svítí." : "Obvod je přerušený, světlo nesvítí."}>
          <path d="M427 119v64H35v-67" fill="none" stroke={lit ? "#ffcf76" : "#3e5770"} strokeWidth="3" />
          <path d="M48 95H95V40H245V95M95 95v55h150V95h165" fill="none" stroke="#3e5770" strokeWidth="5" />
          <path d="M48 95H95" stroke="#ffcf76" strokeWidth="5" />
          {!!switches[0] && <path d="M95 95V40H245V95" fill="none" stroke="#ffcf76" strokeWidth="5" />}
          {!!switches[1] && <path d="M95 95v55h150V95" fill="none" stroke="#ffcf76" strokeWidth="5" />}
          {lit && <path d="M245 95h165" stroke="#ffcf76" strokeWidth="5" />}
          {[{ x: 170, y: 40, index: 0 }, { x: 170, y: 150, index: 1 }, { x: 323, y: 95, index: 2 }].map(({ x, y, index }) => <g key={index}><rect x={x - 25} y={y - 11} width="50" height="22" fill="#13283f" /><path d={`M${x - 22} ${y}l44 ${switches[index] ? 0 : -20}`} stroke={switches[index] ? "#8ee1b3" : "#b3c2d1"} strokeWidth="5" /><text x={x} y={y + 35} textAnchor="middle" fontSize="15" fill="#c4d2e0">{["A", "B", "C"][index]}</text></g>)}
          <rect x="22" y="74" width="26" height="42" rx="5" fill="#bb9ef1" /><path d="M29 88h12m-6-6v12M29 108h12" stroke="#19283e" strokeWidth="2" />
          <circle cx="427" cy="95" r="24" fill={lit ? "#ffe1a0" : "#334d66"} stroke={lit ? "#fff3c7" : "#73879b"} strokeWidth="3" /><path d="m414 82 26 26m0-26-26 26" stroke={lit ? "#ab7926" : "#73879b"} strokeWidth="2" />
        </svg>
        <div className="island-switches">
          {switches.map((value, i) => <button key={i} type="button" role="switch" aria-checked={!!value} onClick={() => setSwitches(switches.map((v, j) => i === j ? 1 - v : v))}><span>{["Větev A", "Větev B", "Vypínač C"][i]}</span><i aria-hidden="true" /><small>{value ? "Zapnuto" : "Vypnuto"}</small></button>)}
        </div>
        <p className="island-experiment-readout" aria-live="polite">(A <strong>NEBO</strong> B) <strong>A ZÁROVEŇ</strong> C = {lit ? "světlo" : "tma"}</p>
      </section>}

      <div className="island-puzzle-bottom">
        {solved ? <p className="island-success"><IslandIcon name="check" />Mechanismus obnoven · můžeš dál experimentovat.</p> : <button type="button" className="island-button" disabled={busy} onClick={() => void submit()}>Obnovit mechanismus<IslandIcon name="spark" size={18} /></button>}
        {!solved && <span className="island-muted">Odměna: 2 krystaly a 4 jiskry</span>}
      </div>
      {feedback && <p className="island-feedback-note" role="status">{feedback}</p>}
    </div>
  );
}
