"use client";

import dynamic from "next/dynamic";
import { useCallback, useMemo, useRef, useState } from "react";
import { SimErrorBoundary } from "../sim-shared/SimErrorBoundary";
import { hasWebGL, looksLowEnd } from "../sim-shared/webgl";
import { PeriodicTable } from "./PeriodicTable";
import { Molecule2D } from "./Molecule2D";
import { getElement, type Element } from "./elements";
import {
  bondBetween,
  bondKind,
  geometries,
  hillParts,
  layoutMolecule,
  molarMass,
  validate,
  type AtomStatus,
  type Bond,
  type BondOrder,
  type Molecule,
  type Vec3,
} from "./chem";
import { CHALLENGES, PRESET_SPECS, buildPreset, checkChallenge } from "./presets";
import { BOND_KIND_TEXT, CATEGORY_NAMES, CHALLENGE_MISSING, CHALLENGE_TEXT, ELECTRON_GEOMETRY, ORDER_NAMES, SHAPES, T } from "./text";

const Scene3D = dynamic(() => import("./MoleculeScene3D"), { ssr: false });

const BTN =
  "rounded-lg border-2 border-[var(--edge)] bg-[var(--surface)] px-3 py-1.5 text-sm font-bold transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4da3ff] disabled:cursor-not-allowed disabled:opacity-45";
const CARD = "rounded-2xl border-2 border-[var(--edge)] bg-[var(--surface)] p-4";
const STATUS_MARK: Record<AtomStatus, string> = { ok: "✓", open: "…", odd: "?", over: "×" };
const STATUS_CLASS: Record<AtomStatus, string> = { ok: "text-[#3ddc84]", open: "text-[#ffb020]", odd: "text-[#ffb020]", over: "text-[#ff4d4d]" };

const EMPTY: Molecule = { atoms: [], bonds: [] };

function freePosition(mol: Molecule): Vec3 {
  if (mol.atoms.length === 0) return [0, 0, 0];
  const c = mol.atoms.reduce((s, a) => [s[0] + a.pos[0], s[1] + a.pos[1], s[2] + a.pos[2]] as Vec3, [0, 0, 0] as Vec3).map((v) => v / mol.atoms.length) as Vec3;
  let best: Vec3 = [c[0] + 2.4, c[1], c[2]];
  let bestScore = -1;
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 40; i++) {
    const y = 1 - (2 * i) / 39;
    const r = Math.sqrt(1 - y * y);
    const R = 2.2 + Math.min(2, mol.atoms.length * 0.15);
    const p: Vec3 = [c[0] + Math.cos(golden * i) * r * R, c[1] + y * R, c[2] + Math.sin(golden * i) * r * R];
    const score = Math.min(...mol.atoms.map((a) => Math.hypot(a.pos[0] - p[0], a.pos[1] - p[1], a.pos[2] - p[2])));
    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return best;
}

const num = (n: number, d = 2) => n.toFixed(d).replace(".", ",");

export default function MoleculeApp() {
  const [webgl] = useState(() => hasWebGL());
  const [lowEnd] = useState(() => looksLowEnd());
  const [view, setView] = useState<"3d" | "2d">(() => (hasWebGL() && !looksLowEnd() ? "3d" : "2d"));
  const [sceneState, setSceneState] = useState<"loading" | "ready" | "failed">("loading");
  const [mol, setMol] = useState<Molecule>(EMPTY);
  const [selected, setSelected] = useState<number[]>([]);
  const [info, setInfo] = useState<Element>(() => getElement("O"));
  const [notice, setNotice] = useState("");
  const [challengeId, setChallengeId] = useState<string>(CHALLENGES[0].id);
  const [challengeMsg, setChallengeMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const nextId = useRef(1);

  const effectiveView = webgl && sceneState !== "failed" ? view : "2d";

  const validation = useMemo(() => validate(mol), [mol]);
  const statuses = useMemo(() => {
    const out: Record<number, AtomStatus> = {};
    // Osamělé atomy ve fázi stavění neoznačujeme jako chybu, dokud nejsou aspoň dva.
    for (const a of validation.atoms) out[a.id] = a.status;
    return out;
  }, [validation]);
  const parts = useMemo(() => hillParts(mol), [mol]);
  const geos = useMemo(() => geometries(mol), [mol]);
  const mass = useMemo(() => molarMass(mol), [mol]);

  const addAtom = useCallback((el: Element) => {
    setInfo(el);
    setMol((m) => {
      const id = nextId.current++;
      return { ...m, atoms: [...m.atoms, { id, symbol: el.symbol, pos: freePosition(m) }] };
    });
    setNotice(T.atomAdded(el.name, el.symbol));
  }, []);

  const toggleSelect = useCallback((id: number) => {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id].slice(-2)));
  }, []);

  const moveAtom = useCallback((id: number, pos: Vec3) => {
    setMol((m) => ({ ...m, atoms: m.atoms.map((a) => (a.id === id ? { ...a, pos } : a)) }));
  }, []);

  const pair = selected.length === 2 ? (selected as [number, number]) : null;
  const existing = pair ? bondBetween(mol, pair[0], pair[1]) : undefined;

  function setBond(order: BondOrder) {
    if (!pair) return;
    setMol((m) => {
      const has = bondBetween(m, pair[0], pair[1]);
      const bonds: Bond[] = has
        ? m.bonds.map((b) => (b === has ? { ...b, order } : b))
        : [...m.bonds, { a: pair[0], b: pair[1], order }];
      return { ...m, bonds };
    });
    setNotice(T.bondMade(ORDER_NAMES[order]));
  }

  function removeBond() {
    if (!pair || !existing) return;
    setMol((m) => ({ ...m, bonds: m.bonds.filter((b) => !((b.a === pair[0] && b.b === pair[1]) || (b.a === pair[1] && b.b === pair[0]))) }));
    setNotice(T.bondRemoved);
  }

  function deleteSelected() {
    if (!selected.length) return;
    setMol((m) => ({
      atoms: m.atoms.filter((a) => !selected.includes(a.id)),
      bonds: m.bonds.filter((b) => !selected.includes(b.a) && !selected.includes(b.b)),
    }));
    setSelected([]);
    setNotice(T.atomsDeleted);
  }

  function clearAll() {
    setMol(EMPTY);
    setSelected([]);
    setChallengeMsg(null);
    setNotice(T.cleared);
  }

  function autoLayout() {
    setMol((m) => {
      const pos = layoutMolecule(m);
      return { ...m, atoms: m.atoms.map((a) => ({ ...a, pos: pos.get(a.id) ?? a.pos })) };
    });
    setNotice(T.layoutDone);
  }

  function loadPreset(id: string) {
    const built = buildPreset(id);
    nextId.current = built.atoms.length + 1;
    setMol(built);
    setSelected([]);
    setChallengeMsg(null);
    setNotice(T.presetLoaded(PRESET_SPECS.find((p) => p.id === id)?.name ?? id));
  }

  function runCheck() {
    const ch = CHALLENGES.find((c) => c.id === challengeId)!;
    const r = checkChallenge(mol, ch);
    setChallengeMsg(r.ok ? { ok: true, text: T.challengeSolved } : { ok: false, text: T.challengeNotYet(r.missing.map((m) => CHALLENGE_MISSING[m])) });
  }

  const hasIonic = mol.bonds.some((b) => {
    const A = mol.atoms.find((a) => a.id === b.a)!;
    const B = mol.atoms.find((a) => a.id === b.b)!;
    return bondKind(A.symbol, B.symbol).kind === "ionic";
  });
  const challenge = CHALLENGE_TEXT[challengeId];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
      <header className="mb-5">
        <span className="inline-block rounded-md border-2 border-[var(--edge)] px-2 py-0.5 text-xs font-bold uppercase tracking-widest">{T.badge}</span>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{T.title}</h1>
        <p className="mt-2 max-w-3xl text-[var(--muted)]">{T.subtitle}</p>
      </header>

      <details className={`${CARD} mb-5`}>
        <summary className="cursor-pointer font-bold">{T.limitsTitle}</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--muted)]">
          {T.limits.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </details>

      {!webgl && <p className={`${CARD} mb-4 text-sm`} role="status">{T.noWebgl}</p>}
      {webgl && lowEnd && view === "2d" && <p className={`${CARD} mb-4 text-sm`} role="status">{T.lowEnd}</p>}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="space-y-4">
          <section className={`${CARD} p-3`} aria-label={T.sceneHeading}>
            <div className="relative h-[clamp(280px,48vh,520px)] overflow-hidden rounded-xl" style={{ background: "radial-gradient(120% 90% at 50% 0%, #2c3563 0%, #171c3a 70%)", color: "#dfe6ff" }}>
              {effectiveView === "3d" ? (
                <SimErrorBoundary title={T.errorLabel} hint={T.failedHint}>
                  <Scene3D
                    molecule={mol}
                    selected={selected}
                    statuses={statuses}
                    label={T.sceneLabel}
                    resetLabel={T.resetView}
                    onToggleSelect={toggleSelect}
                    onMoveAtom={moveAtom}
                    onReady={() => setSceneState("ready")}
                    onError={() => setSceneState("failed")}
                  />
                  {sceneState === "loading" && <div className="absolute inset-0 flex items-center justify-center text-sm" role="status">{T.loading}</div>}
                </SimErrorBoundary>
              ) : (
                <Molecule2D molecule={mol} selected={selected} statuses={statuses} onToggleSelect={toggleSelect} label={T.sceneLabel} />
              )}
              {mol.atoms.length === 0 && (
                <p className="pointer-events-none absolute inset-x-0 bottom-3 px-4 text-center text-sm opacity-80">{T.noAtoms}</p>
              )}
            </div>
            <p className="mt-2 text-xs text-[var(--muted)]">{T.sceneHelp}</p>

            <div className="mt-3 flex flex-wrap items-center gap-2" role="toolbar" aria-label={T.bondTools}>
              <button type="button" className={BTN} disabled={!pair} onClick={() => setBond(1)} aria-pressed={existing?.order === 1}>{T.bondSingle}</button>
              <button type="button" className={BTN} disabled={!pair} onClick={() => setBond(2)} aria-pressed={existing?.order === 2}>{T.bondDouble}</button>
              <button type="button" className={BTN} disabled={!pair} onClick={() => setBond(3)} aria-pressed={existing?.order === 3}>{T.bondTriple}</button>
              <button type="button" className={BTN} disabled={!pair || !existing} onClick={removeBond}>{T.bondRemove}</button>
              <span className="mx-1 hidden h-6 w-px bg-[var(--edge)] sm:block" aria-hidden />
              <button type="button" className={BTN} disabled={mol.atoms.length < 2} onClick={autoLayout}>{T.layout}</button>
              <button type="button" className={BTN} disabled={!selected.length} onClick={deleteSelected}>{T.deleteAtom}</button>
              <button type="button" className={BTN} disabled={!mol.atoms.length} onClick={clearAll}>{T.clear}</button>
              {webgl && sceneState !== "failed" && (
                <button type="button" className={BTN} onClick={() => setView((v) => (v === "3d" ? "2d" : "3d"))}>
                  {effectiveView === "3d" ? T.view2d : T.view3d}
                </button>
              )}
            </div>
            <p className="mt-2 text-xs text-[var(--muted)]">{pair ? T.twoSelected : T.needTwo}</p>
            <p className="sr-only" role="status" aria-live="polite">{notice}</p>
          </section>

          <section className={CARD} aria-labelledby="mol-periodic">
            <h2 id="mol-periodic" className="text-lg font-extrabold">{T.periodic}</h2>
            <p className="mb-2 text-sm text-[var(--muted)]">{T.periodicHint}</p>
            <PeriodicTable onAdd={addAtom} onInspect={setInfo} active={info.symbol} />
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-3" aria-live="polite">
              <div className="col-span-2 sm:col-span-3 text-base font-extrabold">{info.name} ({info.symbol})</div>
              <div><dt className="text-xs text-[var(--muted)]">{T.elementInfo.number}</dt><dd>{info.z}</dd></div>
              <div><dt className="text-xs text-[var(--muted)]">{T.elementInfo.mass}</dt><dd>{num(info.mass, 3)}</dd></div>
              <div><dt className="text-xs text-[var(--muted)]">{T.elementInfo.en}</dt><dd>{info.en == null ? T.elementInfo.none : num(info.en)}</dd></div>
              <div><dt className="text-xs text-[var(--muted)]">{T.elementInfo.ve}</dt><dd>{info.ve ?? T.elementInfo.none}</dd></div>
              <div><dt className="text-xs text-[var(--muted)]">{T.elementInfo.valences}</dt><dd>{info.valences[0] === 0 && info.valences.length === 1 ? T.elementInfo.noValence : info.valences.filter((v) => v > 0).join(", ")}</dd></div>
              <div><dt className="text-xs text-[var(--muted)]">{T.elementInfo.category}</dt><dd>{CATEGORY_NAMES[info.category]}</dd></div>
            </dl>
          </section>

          <section className={CARD} aria-labelledby="mol-atoms">
            <h2 id="mol-atoms" className="text-lg font-extrabold">{T.atomCount} ({mol.atoms.length})</h2>
            {mol.atoms.length === 0 ? (
              <p className="mt-1 text-sm text-[var(--muted)]">{T.noAtoms}</p>
            ) : (
              <ul className="mt-2 flex flex-wrap gap-2">
                {mol.atoms.map((a) => {
                  const st = validation.atoms.find((x) => x.id === a.id)!;
                  const isSel = selected.includes(a.id);
                  return (
                    <li key={a.id}>
                      <button type="button" aria-pressed={isSel} onClick={() => toggleSelect(a.id)} className={`${BTN} ${isSel ? "ring-2 ring-[#4da3ff]" : ""}`} title={st.message}>
                        <span className={STATUS_CLASS[st.status]} aria-hidden>{STATUS_MARK[st.status]} </span>
                        {a.symbol}
                        <span className="sr-only"> {getElement(a.symbol).name}, {T.bondSum}: {st.used}, {isSel ? T.selected : T.select}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-4">
          <section className={CARD} aria-labelledby="mol-analysis">
            <h2 id="mol-analysis" className="text-lg font-extrabold">{T.analysis}</h2>
            <div className="mt-2">
              <div className="text-xs text-[var(--muted)]">{T.formula}</div>
              <div className="text-3xl font-extrabold" aria-label={parts.map((p) => `${p.symbol}${p.count > 1 ? " " + p.count : ""}`).join(" ")}>
                {parts.length === 0 ? <span className="text-base font-normal text-[var(--muted)]">{T.emptyFormula}</span> : parts.map((p) => (
                  <span key={p.symbol}>{p.symbol}{p.count > 1 && <sub className="text-xl">{p.count}</sub>}</span>
                ))}
              </div>
              {parts.length > 0 && <div className="text-sm text-[var(--muted)]">{T.mass}: {num(mass, 3)} g/mol</div>}
              <details className="mt-1 text-xs text-[var(--muted)]"><summary className="cursor-pointer">{T.formulaWhy}</summary><p className="mt-1">{T.formulaNote}</p></details>
            </div>

            <h3 className="mt-4 font-bold">{T.validity}</h3>
            {mol.atoms.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">{T.emptyFormula}</p>
            ) : validation.complete ? (
              <p className="text-sm text-[#3ddc84]" role="status">{T.allGood}</p>
            ) : (
              <ul className="mt-1 space-y-1 text-sm" aria-live="polite">
                {validation.atoms.filter((a) => a.status !== "ok").map((a) => (
                  <li key={a.id} className="flex gap-2"><span className={`${STATUS_CLASS[a.status]} font-extrabold`} aria-hidden>{STATUS_MARK[a.status]}</span><span>{a.message}</span></li>
                ))}
                {!validation.connected && <li className="flex gap-2"><span className="font-extrabold text-[#ffb020]" aria-hidden>…</span><span>{validation.problems[validation.problems.length - 1]}</span></li>}
              </ul>
            )}
            <p className="mt-2 flex flex-wrap gap-x-3 text-xs text-[var(--muted)]">
              {(Object.keys(T.legendStatus) as AtomStatus[]).map((k) => (
                <span key={k}><span className={STATUS_CLASS[k]} aria-hidden>{STATUS_MARK[k]}</span> {T.legendStatus[k]}</span>
              ))}
            </p>

            <h3 className="mt-4 font-bold">{T.geometry}</h3>
            {geos.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">{T.geometryEmpty}</p>
            ) : (
              <div className="space-y-3">
                {geos.map((g, i) => {
                  const s = SHAPES[g.shape];
                  return (
                    <div key={g.atomId} className="rounded-xl border border-[var(--edge)]/60 p-3 text-sm">
                      <div className="font-bold">{T.atomLabel(g.symbol, g.atomId)}{i === 0 && geos.length > 1 ? T.mainAtom : ""}</div>
                      <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
                        <dt className="text-[var(--muted)]">{T.neighbors}</dt><dd>{g.neighbors}</dd>
                        <dt className="text-[var(--muted)]">{T.lonePairs}</dt><dd>{g.lonePairs}</dd>
                        <dt className="text-[var(--muted)]">{T.domains}</dt><dd>{g.steric}</dd>
                        {g.steric >= 2 && ELECTRON_GEOMETRY[g.steric] && (<><dt className="text-[var(--muted)]">{T.electronGeometry}</dt><dd>{ELECTRON_GEOMETRY[g.steric]}</dd></>)}
                        <dt className="text-[var(--muted)]">{T.moleculeShape}</dt><dd className="font-bold">{s.name}</dd>
                        {s.angle && (<><dt className="text-[var(--muted)]">{T.idealAngle}</dt><dd>{s.angle}</dd></>)}
                        {s.example && (<><dt className="text-[var(--muted)]">{T.examples}</dt><dd>{s.example}</dd></>)}
                      </dl>
                      {!g.reliable && g.note && <p className="mt-1 text-[#ffb020]">{T.unreliable}: {g.note}</p>}
                    </div>
                  );
                })}
              </div>
            )}

            <h3 className="mt-4 font-bold">{T.bondsHeading}</h3>
            {mol.bonds.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">{T.noBonds}</p>
            ) : (
              <ul className="space-y-1 text-sm">
                {mol.bonds.map((b, i) => {
                  const A = mol.atoms.find((a) => a.id === b.a)!;
                  const B = mol.atoms.find((a) => a.id === b.b)!;
                  const k = bondKind(A.symbol, B.symbol);
                  return (
                    <li key={i}>
                      <span className="font-bold">{A.symbol}{b.order === 1 ? "–" : b.order === 2 ? "=" : "≡"}{B.symbol}</span>: {ORDER_NAMES[b.order]}, {T.deltaEn} {k.delta == null ? "?" : num(k.delta)}, {BOND_KIND_TEXT[k.kind]}
                    </li>
                  );
                })}
              </ul>
            )}
            {hasIonic && <p className="mt-2 rounded-lg border border-[#ffb020] p-2 text-sm" role="note">{T.ionicNote}</p>}
          </section>

          <section className={CARD} aria-labelledby="mol-presets">
            <h2 id="mol-presets" className="text-lg font-extrabold">{T.presets}</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRESET_SPECS.map((p) => (
                <button key={p.id} type="button" className={BTN} onClick={() => loadPreset(p.id)}>{p.name}</button>
              ))}
            </div>
          </section>

          <section className={CARD} aria-labelledby="mol-challenges">
            <h2 id="mol-challenges" className="text-lg font-extrabold">{T.challenges}</h2>
            <label className="mt-2 block text-sm" htmlFor="mol-ch">{T.pickChallenge}</label>
            <select
              id="mol-ch"
              value={challengeId}
              onChange={(e) => {
                setChallengeId(e.target.value);
                setChallengeMsg(null);
                setShowHint(false);
              }}
              className="mt-1 w-full rounded-lg border-2 border-[var(--edge)] bg-[var(--surface)] px-2 py-1.5"
            >
              {CHALLENGES.map((c) => (
                <option key={c.id} value={c.id}>{CHALLENGE_TEXT[c.id].title}</option>
              ))}
            </select>
            <p className="mt-2 text-sm">{challenge.task}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className={BTN} onClick={runCheck}>{T.challengeCheck}</button>
              <button type="button" className={BTN} onClick={() => setShowHint((v) => !v)} aria-expanded={showHint}>{T.challengeShowHint}</button>
            </div>
            {showHint && <p className="mt-2 text-sm text-[var(--muted)]">{challenge.hint}</p>}
            <p className={`mt-2 text-sm ${challengeMsg?.ok ? "text-[#3ddc84]" : "text-[#ffb020]"}`} role="status" aria-live="polite">{challengeMsg?.text}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
