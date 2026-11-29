// Struktura sestavení strojů: které součásti existují a co musí být namontováno dřív. Čistá logika bez three.

export type MachineId = "engine" | "gearbox" | "clock" | "bicycle";

export type PartSpec = { id: string; requires: string[] };

export const MACHINES: Record<MachineId, { parts: PartSpec[] }> = {
  engine: {
    parts: [
      { id: "block", requires: [] },
      { id: "crank", requires: ["block"] },
      { id: "flywheel", requires: ["crank"] },
      { id: "rod", requires: ["crank"] },
      { id: "piston", requires: ["rod"] },
      { id: "head", requires: ["piston"] },
      { id: "intakeValve", requires: ["head"] },
      { id: "exhaustValve", requires: ["head"] },
      { id: "sparkplug", requires: ["head"] },
      { id: "camshaft", requires: ["intakeValve", "exhaustValve"] },
      { id: "belt", requires: ["camshaft", "crank"] },
    ],
  },
  gearbox: {
    parts: [
      { id: "housing", requires: [] },
      { id: "inputShaft", requires: ["housing"] },
      { id: "counterShaft", requires: ["housing"] },
      { id: "outputShaft", requires: ["inputShaft"] },
      { id: "gearsLow", requires: ["counterShaft", "outputShaft"] },
      { id: "gearsHigh", requires: ["counterShaft", "outputShaft"] },
      { id: "idler", requires: ["counterShaft", "outputShaft"] },
      { id: "selector", requires: ["gearsLow", "gearsHigh", "idler"] },
    ],
  },
  clock: {
    parts: [
      { id: "plate", requires: [] },
      { id: "escapeWheel", requires: ["plate"] },
      { id: "midWheel", requires: ["escapeWheel"] },
      { id: "minuteArbor", requires: ["midWheel"] },
      { id: "motionWork", requires: ["minuteArbor"] },
      { id: "anchor", requires: ["escapeWheel"] },
      { id: "pendulum", requires: ["anchor"] },
      { id: "secondHand", requires: ["escapeWheel"] },
      { id: "minuteHand", requires: ["minuteArbor"] },
      { id: "hourHand", requires: ["motionWork"] },
    ],
  },
  bicycle: {
    parts: [
      { id: "frame", requires: [] },
      { id: "crank", requires: ["frame"] },
      { id: "chainring", requires: ["crank"] },
      { id: "rearWheel", requires: ["frame"] },
      { id: "cassette", requires: ["rearWheel"] },
      { id: "derailleur", requires: ["frame", "cassette"] },
      { id: "chain", requires: ["chainring", "cassette", "derailleur"] },
    ],
  },
};

export function partIds(machine: MachineId): string[] {
  return MACHINES[machine].parts.map((p) => p.id);
}

export function requirementsOf(machine: MachineId, part: string): string[] {
  return MACHINES[machine].parts.find((p) => p.id === part)?.requires ?? [];
}

export type InstallResult = { ok: true } | { ok: false; reason: "already" | "unknown" | "order"; missing: string[] };

export function tryInstall(machine: MachineId, installed: ReadonlySet<string>, part: string): InstallResult {
  const spec = MACHINES[machine].parts.find((p) => p.id === part);
  if (!spec) return { ok: false, reason: "unknown", missing: [] };
  if (installed.has(part)) return { ok: false, reason: "already", missing: [] };
  const missing = spec.requires.filter((r) => !installed.has(r));
  return missing.length ? { ok: false, reason: "order", missing } : { ok: true };
}

/** Součásti, které lze právě teď namontovat (v pořadí tabulky). */
export function installable(machine: MachineId, installed: ReadonlySet<string>): string[] {
  return partIds(machine).filter((p) => tryInstall(machine, installed, p).ok);
}

export function isComplete(machine: MachineId, installed: ReadonlySet<string>): boolean {
  return partIds(machine).every((p) => installed.has(p));
}

/** Dokáže se stroj sestavit v zadaném pořadí? (kontrola konzistence tabulky, využívají testy) */
export function validOrder(machine: MachineId, order: string[]): boolean {
  const done = new Set<string>();
  for (const p of order) {
    if (!tryInstall(machine, done, p).ok) return false;
    done.add(p);
  }
  return isComplete(machine, done);
}

// ---------- závady ----------

export type DefectKind = "missing" | "misplaced";
export type Defect = {
  id: string;
  machine: MachineId;
  kind: DefectKind;
  /** Součástka, která je příčinou závady (správná odpověď). */
  part: string;
  /** Součásti, které ve stroji ve skutečnosti nejsou. */
  absent: string[];
};

export const DEFECTS: Defect[] = [
  { id: "engine-no-belt", machine: "engine", kind: "missing", part: "belt", absent: ["belt"] },
  { id: "engine-no-spark", machine: "engine", kind: "missing", part: "sparkplug", absent: ["sparkplug"] },
  { id: "engine-no-intake", machine: "engine", kind: "missing", part: "intakeValve", absent: ["intakeValve"] },
  { id: "engine-belt-skip", machine: "engine", kind: "misplaced", part: "belt", absent: [] },
  { id: "gb-no-idler", machine: "gearbox", kind: "missing", part: "idler", absent: ["idler"] },
  { id: "gb-no-selector", machine: "gearbox", kind: "missing", part: "selector", absent: ["selector"] },
  { id: "gb-no-high", machine: "gearbox", kind: "missing", part: "gearsHigh", absent: ["gearsHigh"] },
  { id: "clock-no-anchor", machine: "clock", kind: "missing", part: "anchor", absent: ["anchor", "pendulum"] },
  { id: "clock-short-pendulum", machine: "clock", kind: "misplaced", part: "pendulum", absent: [] },
  { id: "clock-no-motion", machine: "clock", kind: "missing", part: "motionWork", absent: ["motionWork", "hourHand"] },
  { id: "bike-no-chain", machine: "bicycle", kind: "missing", part: "chain", absent: ["chain"] },
  { id: "bike-no-cassette", machine: "bicycle", kind: "missing", part: "cassette", absent: ["cassette", "chain", "derailleur"] },
];

export function defectsFor(machine: MachineId): Defect[] {
  return DEFECTS.filter((d) => d.machine === machine);
}

/** Množina nainstalovaných součástí ve stroji se závadou. */
export function installedWithDefect(machine: MachineId, defect: Defect | null): Set<string> {
  const all = new Set(partIds(machine));
  if (defect) for (const a of defect.absent) all.delete(a);
  return all;
}
