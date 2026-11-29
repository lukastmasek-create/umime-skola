"use client";

import dynamic from "next/dynamic";
import { useCallback, useMemo, useRef, useState } from "react";
import { SimErrorBoundary } from "../sim-shared/SimErrorBoundary";
import { hasWebGL, looksLowEnd, reducedMotion } from "../sim-shared/webgl";
import { DEFECTS, MACHINES, defectsFor, installable, installedWithDefect, isComplete, partIds, requirementsOf, tryInstall, type MachineId } from "./assembly";
import {
  BIKE,
  ENGINE,
  GEARBOX,
  GEARBOX_ORDER,
  beltSkipShiftDeg,
  clockDailyError,
  cylinderPsi,
  deg,
  escapeWheelAngle,
  gearboxRatio,
  handAnglesFromEscape,
  mod,
  pendulumLength,
  pendulumPeriod,
  pistonPosition,
  speedKmh,
  sprocketRadius,
  strokeAt,
  valveLift,
  type GearId,
} from "./kinematics";
import { DEFECT_TEXT, MACHINE_INFO, MACHINE_TABS, PARTS, UI } from "./text";
import type { SceneMode } from "./MachineScene3D";

const Scene3D = dynamic(() => import("./MachineScene3D"), { ssr: false });

const BTN =
  "rounded-lg border-2 border-[var(--edge)] bg-[var(--surface)] px-3 py-1.5 text-sm font-bold transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4da3ff] disabled:cursor-not-allowed disabled:opacity-45";
const CARD = "rounded-2xl border-2 border-[var(--edge)] bg-[var(--surface)] p-4";
const SELECT = "mt-1 w-full rounded-lg border-2 border-[var(--edge)] bg-[var(--surface)] px-2 py-1.5 text-sm";

const f0 = (n: number) => Math.round(n).toString();
const f1 = (n: number) => n.toFixed(1).replace(".", ",");
const f2 = (n: number) => n.toFixed(2).replace(".", ",");
const pad = (n: number) => String(Math.floor(n)).padStart(2, "0");

const MODES: SceneMode[] = ["inspect", "assemble", "run", "defect"];

type RunSpec = { label: string; min: number; max: number; step: number; initial: number; unit: string; toRate: (v: number) => number };
const RUN_SPEC: Record<MachineId, RunSpec> = {
  engine: { label: "Otáčky kliky (silně zpomaleno)", min: 5, max: 120, step: 1, initial: 30, unit: "ot/min", toRate: (v) => (v * Math.PI * 2) / 60 },
  gearbox: { label: "Otáčky vstupu (zpomaleno)", min: 5, max: 120, step: 1, initial: 30, unit: "ot/min", toRate: (v) => (v * Math.PI * 2) / 60 },
  clock: { label: "Rychlost času", min: 1, max: 60, step: 1, initial: 1, unit: "×", toRate: (v) => v },
  bicycle: { label: UI.cadence + " (zpomaleno)", min: 5, max: 120, step: 1, initial: 30, unit: "ot/min", toRate: (v) => (v * Math.PI * 2) / 60 },
};

/** Délka hodnoty posuvníku úhlu / času pro každý stroj. */
const PHASE_SPAN: Record<MachineId, { max: number; unit: string; toPhase: (v: number) => number; fromPhase: (p: number) => number }> = {
  engine: { max: 720, unit: "°", toPhase: (v) => (v * Math.PI) / 180, fromPhase: (p) => mod(deg(p), 720) },
  gearbox: { max: 360, unit: "°", toPhase: (v) => (v * Math.PI) / 180, fromPhase: (p) => mod(deg(p), 360) },
  clock: { max: 120, unit: "s", toPhase: (v) => v, fromPhase: (p) => mod(p, 120) },
  bicycle: { max: 360, unit: "°", toPhase: (v) => (v * Math.PI) / 180, fromPhase: (p) => mod(deg(p), 360) },
};

export default function MachinesApp() {
  const [webgl] = useState(() => hasWebGL());
  const [lowEnd] = useState(() => looksLowEnd());
  const [reduced] = useState(() => reducedMotion());
  const [show3d, setShow3d] = useState(() => hasWebGL() && !looksLowEnd());
  const [sceneState, setSceneState] = useState<"loading" | "ready" | "failed">("loading");
  const [machine, setMachine] = useState<MachineId>("engine");
  const [mode, setMode] = useState<SceneMode>("inspect");
  const [cylinders, setCylinders] = useState(1);
  const [built, setBuilt] = useState<ReadonlySet<string>>(() => new Set());
  const [explode, setExplode] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [carried, setCarried] = useState<string | null>(null);
  const [hintOn, setHintOn] = useState(false);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState<Record<MachineId, number>>({ engine: 30, gearbox: 30, clock: 1, bicycle: 30 });
  const [phase, setPhase] = useState(0);
  const [phaseSet, setPhaseSet] = useState({ value: 0, nonce: 0 });
  const [gear, setGear] = useState<GearId>("1");
  const [ring, setRing] = useState(1);
  const [cog, setCog] = useState(4);
  const [defectIdx, setDefectIdx] = useState(0);
  const [answer, setAnswer] = useState<{ ok: boolean; text: string } | null>(null);
  const [showDefectHint, setShowDefectHint] = useState(false);
  const [notice, setNotice] = useState("");
  const phaseRef = useRef(0);

  const scene = show3d && webgl && sceneState !== "failed";
  const defects = useMemo(() => defectsFor(machine), [machine]);
  const defect = mode === "defect" ? defects[defectIdx % defects.length] : null;
  const allParts = useMemo(() => partIds(machine), [machine]);
  const installed = useMemo<ReadonlySet<string>>(() => {
    if (mode === "assemble") return built;
    if (mode === "defect") return installedWithDefect(machine, defect);
    return new Set(allParts);
  }, [mode, built, machine, defect, allParts]);
  const complete = isComplete(machine, built);
  const nextParts = useMemo(() => installable(machine, built), [machine, built]);
  const text = PARTS[machine];
  const info = MACHINE_INFO[machine];
  const spec = RUN_SPEC[machine];
  const span = PHASE_SPAN[machine];

  const setPhaseExternal = useCallback((value: number) => {
    phaseRef.current = value;
    setPhase(value);
    setPhaseSet((s) => ({ value, nonce: s.nonce + 1 }));
  }, []);

  const handlePhase = useCallback((p: number) => {
    phaseRef.current = p;
    setPhase(p);
  }, []);

  function changeMachine(id: MachineId) {
    setMachine(id);
    setSelected(null);
    setCarried(null);
    setHintOn(false);
    setBuilt(new Set());
    setAnswer(null);
    setShowDefectHint(false);
    setDefectIdx(0);
    setRunning(false);
    setExplode(0);
    setSceneState("loading");
    setPhaseExternal(0);
    setNotice(MACHINE_INFO[id].title);
  }

  function changeMode(next: SceneMode) {
    setMode(next);
    setCarried(null);
    setHintOn(false);
    setSelected(null);
    setAnswer(null);
    setShowDefectHint(false);
    if (next === "assemble") {
      setExplode(0);
      setRunning(false);
      setPhaseExternal(0);
    } else if (next === "run" || next === "defect") {
      setExplode(0);
      setRunning(!reduced);
    } else {
      setRunning(false);
    }
  }

  function attemptInstall(id: string): boolean {
    const r = tryInstall(machine, built, id);
    if (r.ok) {
      const next = new Set(built);
      next.add(id);
      setBuilt(next);
      setCarried(null);
      setHintOn(false);
      setSelected(id);
      setNotice(isComplete(machine, next) ? `${UI.installed_ok(text[id].name)} ${UI.assemblyDone}` : UI.installed_ok(text[id].name));
      return true;
    }
    if (r.reason === "already") setNotice(UI.alreadyInstalled(text[id].name));
    else if (r.reason === "order") {
      setNotice(UI.orderFail(text[id].name, r.missing.map((m) => text[m].name), text[id].orderWhy));
    }
    return false;
  }

  const handlePick = useCallback(
    (id: string | null) => {
      if (id == null) {
        setSelected(null);
        return;
      }
      if (mode === "assemble" && !built.has(id)) {
        setCarried(id);
        setNotice(UI.carry(PARTS[machine][id].name));
      }
      setSelected(id);
    },
    [mode, built, machine],
  );

  function pickFromList(id: string) {
    handlePick(id);
  }

  function checkDefect() {
    if (!defect || !selected) {
      setAnswer({ ok: false, text: UI.defectPick });
      return;
    }
    const ok = selected === defect.part;
    setAnswer({ ok, text: ok ? UI.defectCorrect : UI.defectWrong });
  }

  // ---------- údaje pro popis dění ----------
  const readout = useMemo(() => {
    const rows: [string, string][] = [];
    if (machine === "engine") {
      const psi = mod(deg(phase), 720);
      const shift = defect?.id === "engine-belt-skip" ? beltSkipShiftDeg(2) : 0;
      rows.push(["Úhel kliky v cyklu", `${f0(psi)}° z 720°`]);
      for (let k = 1; k <= cylinders; k++) {
        const pk = cylinderPsi(psi, k, cylinders);
        rows.push([cylinders > 1 ? `Válec ${k}` : "Válec", `${UI.strokeNames[strokeAt(pk)]} (${f0(pk)}°)`]);
      }
      const th = (psi * Math.PI) / 180;
      rows.push(["Píst (válec 1), vzdálenost čepu od osy", `${f2(pistonPosition(th))} (rozsah ${f2(ENGINE.rodL - ENGINE.crankR)} až ${f2(ENGINE.rodL + ENGINE.crankR)}, zdvih ${f2(2 * ENGINE.crankR)})`]);
      const camPsi = defect?.id === "engine-no-belt" ? 270 : psi - shift;
      rows.push(["Vačkový hřídel", defect?.id === "engine-no-belt" ? "stojí (chybí řemen)" : `${f0(mod(camPsi / 2, 360))}° (polovina úhlu kliky)`]);
      const pc = cylinderPsi(camPsi, 1, cylinders);
      rows.push(["Zdvih ventilů (válec 1)", `sací ${f2(valveLift("intake", pc))}, výfukový ${f2(valveLift("exhaust", pc))} z ${f2(ENGINE.valveLift)}`]);
    } else if (machine === "gearbox") {
      const r = gearboxRatio(gear);
      const rpmIn = speed.gearbox;
      rows.push(["Stupeň", gear === "N" ? "neutrál: žádné kolo není spojené s výstupem" : gear === "R" ? "zpátečka" : `${gear}.`]);
      rows.push(["Vstup", `${f0(rpmIn)} ot/min`]);
      rows.push(["Předloha", `${f1((rpmIn * GEARBOX.inputTeeth) / GEARBOX.inputCounterTeeth)} ot/min, opačný smysl než vstup`]);
      if (r == null) rows.push(["Výstup", "stojí"]);
      else {
        const ratioText = gear === "R" ? `(${GEARBOX.inputCounterTeeth}/${GEARBOX.inputTeeth}) · (${GEARBOX.reverse.outputTeeth}/${GEARBOX.reverse.counterTeeth})` : `(${GEARBOX.inputCounterTeeth}/${GEARBOX.inputTeeth}) · (${GEARBOX.pairs[gear][1]}/${GEARBOX.pairs[gear][0]})`;
        rows.push(["Převodový poměr", `i = ${ratioText} = ${f2(Math.abs(r))} : 1`]);
        rows.push(["Výstup", `${f1(Math.abs(rpmIn / r))} ot/min, ${gear === "R" ? "opačný smysl než vstup (tři záběry)" : "stejný smysl jako vstup (dva záběry)"}`]);
      }
    } else if (machine === "clock") {
      const short = defect?.id === "clock-short-pendulum";
      const governed = !defect || defect.id !== "clock-no-anchor";
      const T = pendulumPeriod(pendulumLength(2) * (short ? 0.9 : 1));
      const esc = governed ? escapeWheelAngle(phase, T) : phase * (Math.PI / 2);
      const h = handAnglesFromEscape(esc);
      const hh = Math.floor(mod(h.hour / (Math.PI * 2), 1) * 12);
      const mm = Math.floor(mod(h.minute / (Math.PI * 2), 1) * 60);
      const ss = Math.floor(mod(h.second / (Math.PI * 2), 1) * 60);
      rows.push(["Uplynulý čas", `${pad(phase / 60)} min ${pad(mod(phase, 60))} s`]);
      rows.push(["Hodiny ukazují", `${pad(hh === 0 ? 12 : hh)}:${pad(mm)}:${pad(ss)}`]);
      rows.push(["Perioda kyvadla", governed ? `${f2(T)} s` : "žádné kyvadlo"]);
      rows.push(["Unášecí kolo", `${f0(mod(deg(esc), 360))}°, jeden půlkmit = 6°`]);
      if (short) rows.push(["Chyba chodu", `předbíhají asi ${f0(clockDailyError(pendulumLength(2) * 0.9, pendulumLength(2)) / 60)} min za den`]);
    } else {
      const R = BIKE.chainrings[ring];
      const C = BIKE.cassette[cog];
      const rpm = speed.bicycle;
      const ratio = R / C;
      rows.push(["Převod", `${R} / ${C} = ${f2(ratio)} : 1`]);
      rows.push(["Otáčky kola", `${f1(rpm * ratio)} ot/min při šlapání ${f0(rpm)} ot/min`]);
      rows.push(["Rychlost při kadenci 90 ot/min", `${f1(speedKmh(90, R, C))} km/h (kolo o poloměru ${f0(BIKE.wheelRadius * 10)} cm)`]);
      rows.push(["Rychlost řetězu", `${f2(((rpm * 2 * Math.PI) / 60) * sprocketRadius(R) / 10)} m/s (obvod převodníku, stejně rychle jede i po pastorku)`]);
      if (R === 34 && C <= 13) rows.push(["Upozornění", "Křížení řetězu (malý převodník a malý pastorek): řetěz je šikmo, zbytečně se opotřebuje."]);
      if (R === 50 && C >= 24) rows.push(["Upozornění", "Křížení řetězu (velký převodník a velký pastorek): řetěz je šikmo, zbytečně se opotřebuje."]);
    }
    return rows;
  }, [machine, phase, cylinders, defect, gear, ring, cog, speed]);

  const sel = selected ? text[selected] : null;
  const selReq = selected ? requirementsOf(machine, selected) : [];
  const defectText = defect ? DEFECT_TEXT[defect.id] : null;
  const phaseVal = span.fromPhase(phase);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
      <header className="mb-5">
        <span className="inline-block rounded-md border-2 border-[var(--edge)] px-2 py-0.5 text-xs font-bold uppercase tracking-widest">{UI.badge}</span>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{UI.pageTitle}</h1>
        <p className="mt-2 max-w-3xl text-[var(--muted)]">{UI.pageSubtitle}</p>
      </header>

      {!webgl && <p className={`${CARD} mb-4 text-sm`} role="status">{UI.noWebgl}</p>}
      {webgl && lowEnd && !show3d && <p className={`${CARD} mb-4 text-sm`} role="status">{UI.lowEnd}</p>}
      {reduced && <p className={`${CARD} mb-4 text-sm`} role="note">{UI.reducedNote}</p>}

      <div role="group" aria-label={UI.machineTabs} className="mb-3 flex flex-wrap gap-2">
        {MACHINE_TABS.map((t) => (
          <button key={t.id} type="button" aria-pressed={machine === t.id} className={`${BTN} ${machine === t.id ? "ring-2 ring-[#4da3ff]" : ""}`} onClick={() => changeMachine(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className={`${CARD} mb-4`}>
        <h2 className="text-xl font-extrabold">{info.title}</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">{info.intro}</p>
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer font-bold">{UI.limitsTitle}</summary>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-[var(--muted)]">
            {info.limits.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </details>
      </div>

      <div role="group" aria-label="Režim" className="mb-3 flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} className={`${BTN} ${mode === m ? "ring-2 ring-[#4da3ff]" : ""}`} onClick={() => changeMode(m)}>
            {UI.modes[m]}
          </button>
        ))}
      </div>
      <p className="mb-4 text-sm text-[var(--muted)]">{UI.modeHelp[mode]}</p>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="space-y-4">
          <section className={`${CARD} p-3`} aria-label="Scéna">
            {scene ? (
              <div className="relative h-[clamp(300px,52vh,560px)] overflow-hidden rounded-xl" style={{ background: "radial-gradient(120% 90% at 50% 0%, #2c3563 0%, #171c3a 70%)" }}>
                <SimErrorBoundary title={UI.errorLabel} hint={UI.failedHint}>
                  <Scene3D
                    machine={machine}
                    cylinders={cylinders}
                    installed={installed}
                    mode={mode}
                    explode={explode}
                    selected={selected}
                    hint={hintOn ? (nextParts[0] ?? null) : null}
                    carried={carried}
                    running={running}
                    rate={spec.toRate(speed[machine])}
                    phaseSet={phaseSet}
                    defect={defect?.id ?? null}
                    gear={gear}
                    ring={ring}
                    cog={cog}
                    label={UI.sceneLabel}
                    onPick={handlePick}
                    onInstallAttempt={attemptInstall}
                    onPhase={handlePhase}
                    onReady={() => setSceneState("ready")}
                    onError={() => setSceneState("failed")}
                  />
                </SimErrorBoundary>
                {sceneState === "loading" && <div className="absolute inset-0 flex items-center justify-center text-sm text-[#dfe6ff]" role="status">{UI.loading}</div>}
              </div>
            ) : (
              <p className="rounded-xl border border-[var(--edge)]/60 p-4 text-sm text-[var(--muted)]" role="status">
                {sceneState === "failed" ? UI.failedTitle + " " + UI.failedHint : webgl ? UI.lowEnd : UI.noWebgl}
              </p>
            )}
            {scene && <p className="mt-2 text-xs text-[var(--muted)]">{UI.sceneHelp}</p>}

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {mode !== "assemble" && (
                <label className="block text-sm">
                  <span className="font-bold">{UI.explode}: {f0(explode * 100)} %</span>
                  <input type="range" min={0} max={1} step={0.01} value={explode} onChange={(e) => setExplode(Number(e.target.value))} className="mt-1 w-full" />
                </label>
              )}
              {(mode === "run" || mode === "defect" || mode === "inspect") && (
                <label className="block text-sm">
                  <span className="font-bold">{UI.angle}: {machine === "clock" ? `${f0(phaseVal)} s` : `${f0(phaseVal)}°`}</span>
                  <input
                    type="range"
                    min={0}
                    max={span.max}
                    step={machine === "clock" ? 0.25 : 1}
                    value={phaseVal}
                    onChange={(e) => {
                      setRunning(false);
                      setPhaseExternal(span.toPhase(Number(e.target.value)));
                    }}
                    className="mt-1 w-full"
                  />
                </label>
              )}
              {(mode === "run" || mode === "defect") && (
                <label className="block text-sm">
                  <span className="font-bold">{spec.label}: {speed[machine]} {spec.unit}</span>
                  <input type="range" min={spec.min} max={spec.max} step={spec.step} value={speed[machine]} onChange={(e) => setSpeed((s) => ({ ...s, [machine]: Number(e.target.value) }))} className="mt-1 w-full" />
                </label>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-end gap-3">
              {(mode === "run" || mode === "defect") && (
                <button type="button" className={BTN} onClick={() => setRunning((r) => !r)} aria-pressed={running}>
                  {running ? UI.pause : UI.play}
                </button>
              )}
              {machine === "engine" && (
                <label className="block text-sm">
                  <span className="font-bold">{UI.cylinders}</span>
                  <select className={SELECT} value={cylinders} onChange={(e) => { setCylinders(Number(e.target.value)); setSceneState("loading"); }}>
                    <option value={1}>{UI.engineCylinders[0]}</option>
                    <option value={4}>{UI.engineCylinders[1]}</option>
                  </select>
                </label>
              )}
              {machine === "gearbox" && (
                <label className="block text-sm">
                  <span className="font-bold">{UI.gear}</span>
                  <select className={SELECT} value={gear} onChange={(e) => setGear(e.target.value as GearId)}>
                    {GEARBOX_ORDER.map((g) => (
                      <option key={g} value={g}>{g === "N" ? "N (neutrál)" : g === "R" ? "R (zpátečka)" : `${g}. rychlost`}{gearboxRatio(g) != null ? `, i = ${f2(Math.abs(gearboxRatio(g)!))}` : ""}</option>
                    ))}
                  </select>
                </label>
              )}
              {machine === "bicycle" && (
                <>
                  <label className="block text-sm">
                    <span className="font-bold">{UI.ring}</span>
                    <select className={SELECT} value={ring} onChange={(e) => setRing(Number(e.target.value))}>
                      {BIKE.chainrings.map((n, i) => <option key={n} value={i}>{n}</option>)}
                    </select>
                  </label>
                  <label className="block text-sm">
                    <span className="font-bold">{UI.cog}</span>
                    <select className={SELECT} value={cog} onChange={(e) => setCog(Number(e.target.value))}>
                      {BIKE.cassette.map((n, i) => <option key={n} value={i}>{n}</option>)}
                    </select>
                  </label>
                </>
              )}
              {webgl && (
                <button type="button" className={BTN} onClick={() => { setShow3d((v) => !v); setSceneState("loading"); }}>
                  {scene ? UI.hide3d : UI.show3d}
                </button>
              )}
            </div>
            {mode === "assemble" && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className={BTN} disabled={!carried} onClick={() => carried && attemptInstall(carried)}>{UI.install}</button>
                <button type="button" className={BTN} disabled={complete} onClick={() => setHintOn((v) => !v)} aria-pressed={hintOn}>{UI.hintNext}</button>
                <button type="button" className={BTN} onClick={() => { setBuilt(new Set()); setCarried(null); setSelected(null); setNotice(""); }}>{UI.resetAssembly}</button>
              </div>
            )}
            <p className="mt-2 min-h-[1.5rem] text-sm" role="status" aria-live="polite">{notice}</p>
          </section>

          <section className={CARD} aria-labelledby="mc-readout">
            <h2 id="mc-readout" className="text-lg font-extrabold">{UI.readout}</h2>
            {mode === "run" || mode === "defect" || mode === "inspect" ? (
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                {readout.map(([k, v]) => (
                  <div key={k} className="contents"><dt className="text-[var(--muted)]">{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            ) : (
              <p className="mt-1 text-sm">{complete ? UI.assemblyDone : UI.assemblyProgress(built.size, allParts.length)}</p>
            )}
          </section>
        </div>

        <div className="space-y-4">
          {mode === "defect" && defectText && defect && (
            <section className={CARD} aria-labelledby="mc-defect">
              <h2 id="mc-defect" className="text-lg font-extrabold">{defectText.title}</h2>
              <p className="mt-1 text-sm"><span className="font-bold">{UI.defectSymptom}: </span>{defectText.symptom}</p>
              <p className="mt-2 text-sm text-[var(--muted)]">{UI.defectChoose}</p>
              <p className="text-sm font-bold">{selected ? text[selected].name : "–"}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className={BTN} onClick={checkDefect}>{UI.defectAnswer}</button>
                <button type="button" className={BTN} onClick={() => setShowDefectHint((v) => !v)} aria-expanded={showDefectHint}>{UI.defectHint}</button>
                <button type="button" className={BTN} onClick={() => { setDefectIdx((i) => (i + 1) % defects.length); setAnswer(null); setSelected(null); setShowDefectHint(false); }}>{UI.defectNext}</button>
              </div>
              {showDefectHint && <p className="mt-2 text-sm text-[var(--muted)]">{defectText.hint}</p>}
              <p className={`mt-2 text-sm font-bold ${answer?.ok ? "text-[#3ddc84]" : "text-[#ffb020]"}`} role="status" aria-live="polite">{answer?.text}</p>
              {answer?.ok && (
                <p className="mt-1 text-sm"><span className="font-bold">{UI.defectSolved}: </span>{defectText.consequence}</p>
              )}
              <p className="mt-2 text-xs text-[var(--muted)]">{defects.length > 0 ? `${(defectIdx % defects.length) + 1} / ${defects.length}` : ""}</p>
            </section>
          )}

          <section className={CARD} aria-labelledby="mc-parts">
            <h2 id="mc-parts" className="text-lg font-extrabold">{UI.parts}</h2>
            <p className="text-xs text-[var(--muted)]">{UI.partsHint}</p>
            <ol className="mt-2 space-y-1.5">
              {MACHINES[machine].parts.map((p, i) => {
                const isIn = installed.has(p.id);
                const isNext = mode === "assemble" && nextParts.includes(p.id);
                const isSel = selected === p.id;
                const isCarried = carried === p.id;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => pickFromList(p.id)}
                      aria-pressed={isSel || isCarried}
                      className={`${BTN} flex w-full items-center justify-between gap-2 text-left ${isSel || isCarried ? "ring-2 ring-[#4da3ff]" : ""}`}
                    >
                      <span>{i + 1}. {text[p.id].name}</span>
                      <span className={`text-xs font-normal ${isIn ? "text-[#3ddc84]" : isNext ? "text-[#ffb020]" : "text-[var(--muted)]"}`}>
                        {mode === "assemble" ? (isIn ? UI.installed : isNext ? UI.next : UI.notInstalled) : isIn ? "" : UI.notInstalled}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className={CARD} aria-labelledby="mc-detail" aria-live="polite">
            <h2 id="mc-detail" className="text-lg font-extrabold">{sel ? sel.name : "Popis součásti"}</h2>
            {sel ? (
              <>
                <p className="mt-1 text-sm">{sel.what}</p>
                {selReq.length > 0 && <p className="mt-2 text-sm text-[var(--muted)]"><span className="font-bold">Montuje se po: </span>{selReq.map((r) => text[r].name).join(", ")}.{sel.orderWhy ? " " + sel.orderWhy : ""}</p>}
              </>
            ) : (
              <p className="mt-1 text-sm text-[var(--muted)]">Vyber součást ve scéně nebo v seznamu.</p>
            )}
          </section>

          <section className={CARD} aria-labelledby="mc-text">
            <details open={!scene}>
              <summary id="mc-text" className="cursor-pointer text-lg font-extrabold">{UI.textOverview}</summary>
              <h3 className="mt-2 font-bold">{UI.orderOverview}</h3>
              <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm">
                {MACHINES[machine].parts.map((p) => (
                  <li key={p.id}><span className="font-bold">{text[p.id].name}</span>{p.requires.length ? ` (po: ${p.requires.map((r) => text[r].name).join(", ")})` : ""}</li>
                ))}
              </ol>
              {machine === "gearbox" && (
                <table className="mt-3 w-full text-left text-sm">
                  <thead><tr><th scope="col">Stupeň</th><th scope="col">Poměr</th><th scope="col">Smysl výstupu</th></tr></thead>
                  <tbody>
                    {GEARBOX_ORDER.filter((g) => g !== "N").map((g) => (
                      <tr key={g}><td>{g}</td><td>{f2(Math.abs(gearboxRatio(g)!))} : 1</td><td>{g === "R" ? "opačný" : "stejný"}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
              {machine === "bicycle" && (
                <p className="mt-3 text-sm">Převodník {BIKE.chainrings.join(" a ")} zubů, kazeta {BIKE.cassette.join(", ")} zubů. Například 50/17 = {f2(50 / 17)} : 1 a při 90 ot/min vychází {f1(speedKmh(90, 50, 17))} km/h.</p>
              )}
              {machine === "engine" && (
                <p className="mt-3 text-sm">Cyklus má 720°: sání 0° až 180°, komprese 180° až 360°, expanze 360° až 540°, výfuk 540° až 720°. Sací ventil je otevřený od −10° do 200°, výfukový od 500° do 730°.</p>
              )}
              {machine === "clock" && (
                <p className="mt-3 text-sm">Kyvadlo 2 s: unášecí kolo 30 zubů, 6° za sekundu. Převody 6 · 10 = 60 (minuta) a 3 · 4 = 12 (hodina). Počet poruch: {DEFECTS.filter((d) => d.machine === "clock").length}.</p>
              )}
            </details>
          </section>
        </div>
      </div>
    </div>
  );
}
