import {
  DESTINATIONS, SHIPS, connectedModules, getDest, getModule, getShip, isUnlocked,
  type BaseState, type BaseStats, type DestDef, type ModuleDef, type ShipDef,
} from "./base";

export type MissionInputs = {
  state: BaseState;
  stats: Pick<BaseStats, "slots" | "shipyards">;
  level: number;
  points: number;
  now: number;
  idle?: number[];
};

type Phase = "berth" | "yard" | "ship" | "research" | "launch" | "travel" | "collect" | "debrief";
type Checkpoint = { phase: Phase; done: boolean; names?: ShipDef["names"] };

type Task =
  | { kind: "level"; level: number; launchLevel: number }
  | { kind: "reconnect"; module: ModuleDef }
  | { kind: "place"; module: ModuleDef; starterCost?: number }
  | { kind: "credits"; gap: number; via?: DestDef; module?: ModuleDef }
  | { kind: "points"; gap: number }
  | { kind: "construct"; ship: ShipDef }
  | { kind: "building"; until: number }
  | { kind: "science"; via: DestDef }
  | { kind: "research" }
  | { kind: "launch"; ship: ShipDef }
  | { kind: "travel"; until: number }
  | { kind: "collect"; count: number; credits: number; science: number }
  | { kind: "debrief"; science: number };

export type MissionPlan =
  | { done: true; visited: number }
  | { done: false; visited: number; dest: DestDef; steps: Checkpoint[]; task: Task; scienceGap: number };

// U doporučení rozhoduje skutečná flotila, ne úroveň účtu. Odpojená
// loděnice brání stavbě další lodi, nikoli odletu té, kterou už hráč má.
function nextWorld(state: BaseState, left: DestDef[], now: number) {
  const available = state.ships.filter((s) => !s.mission && s.readyAt <= now);
  const tier = (ships: BaseState["ships"]) => Math.max(0, ...ships.map((s) => getShip(s.type)!.tier));
  const ready = tier(available);
  const owned = tier(state.ships);
  const rank = (d: DestDef) => {
    if (d.tier <= ready && isUnlocked(state, d)) return 0;
    if (d.tier <= ready && state.science >= d.researchCost) return 1;
    if (d.tier <= owned && isUnlocked(state, d)) return 2;
    if (d.tier <= owned) return 3;
    return 3 + d.tier;
  };
  return left.sort((a, b) => rank(a) - rank(b)
    || Number(isUnlocked(state, b)) - Number(isUnlocked(state, a))
    || a.researchCost - b.researchCost)[0];
}

function flight(phase: "travel" | "collect" | "debrief"): Checkpoint[] {
  return [
    { phase: "launch", done: true },
    { phase: "travel", done: phase !== "travel" },
    { phase: "collect", done: phase === "debrief" },
    { phase: "debrief", done: false },
  ];
}

// Pouze odvozený plán pro aktuální snímek. Žádné nové příznaky v uložené hře,
// vlastní časovače, předpokládané výdělky ani postup za pouhé prozkoumání cíle.
export function planMission({ state, stats, level, points, now, idle }: MissionInputs): MissionPlan {
  const left = DESTINATIONS.filter((d) => !state.codex.includes(d.id));
  const visited = DESTINATIONS.length - left.length;
  const question = state.debriefs[0];
  if (question) {
    return { done: false, visited, dest: getDest(question.dest)!, steps: flight("debrief"), scienceGap: 0,
      task: { kind: "debrief", science: question.science } };
  }

  const active = state.ships.flatMap((s) => s.mission ? [s.mission] : []).sort((a, b) => a.endsAt - b.endsAt);
  if (active.length) {
    const next = active[0];
    const arrived = active.filter((m) => m.endsAt <= now);
    const task: Task = arrived.length
      ? { kind: "collect", count: arrived.length,
          credits: arrived.reduce((sum, m) => sum + m.credits, 0),
          science: arrived.reduce((sum, m) => sum + m.science, 0) }
      : { kind: "travel", until: next.endsAt };
    return { done: false, dest: getDest(next.dest)!, visited, steps: flight(task.kind), scienceGap: 0, task };
  }

  if (!left.length) return { done: true, visited };
  const dest = nextWorld(state, left, now);
  const unlocked = isUnlocked(state, dest);
  const scienceGap = unlocked ? 0 : Math.max(0, dest.researchCost - state.science);
  const steps: Checkpoint[] = [];
  const plan = (task: Task): MissionPlan => ({ done: false, dest, visited, steps, scienceGap, task });
  const capable = state.ships.filter((s) => getShip(s.type)!.tier >= dest.tier);
  const ship = capable.find((s) => s.readyAt <= now) ?? capable.sort((a, b) => a.readyAt - b.readyAt)[0];
  const design = ship ? getShip(ship.type)! : SHIPS.find((s) => s.tier === dest.tier)!;
  const hasSlot = stats.slots > state.ships.length;
  const hasYard = stats.shipyards > 0;
  const hangar = getModule("hangar")!;
  const yard = getModule("shipyard")!;
  let berth = hangar;
  let disconnectedPad = false;

  if (!ship) {
    // Pokud nezbývá místo, nejdřív nabídni přesun již zakoupeného modulu.
    const disconnected = idle ? new Set(idle) : null;
    const linked = disconnected ? null : connectedModules(state.items);
    const pad = state.items.find(([id], i) => {
      const connected = disconnected ? !disconnected.has(i) : linked![i];
      return getModule(id)?.slots && connected === hasSlot;
    });
    if (pad) berth = getModule(pad[0])!;
    disconnectedPad = !hasSlot && !!pad;
    steps.push({ phase: "berth", names: berth.names, done: hasSlot }, { phase: "yard", names: yard.names, done: hasYard });
  }
  steps.push({ phase: "ship", names: design.names, done: !!ship && ship.readyAt <= now });
  if (dest.researchCost > 0) steps.push({ phase: "research", done: unlocked });
  steps.push({ phase: "launch", done: false });

  // Když něco chybí, nabídni skutečně dostupnou misi, nikoli zamčený cíl.
  const repeat = () => DESTINATIONS.filter((d) => isUnlocked(state, d)
    && state.ships.some((s) => s.readyAt <= now && getShip(s.type)!.tier >= d.tier))
    .sort((a, b) => a.baseMinutes - b.baseMinutes)[0];
  if (!ship) {
    const required = !hasSlot ? berth : !hasYard ? yard : undefined;
    if (required && (disconnectedPad || (required === yard && state.items.some(([id]) => id === yard.id)))) {
      return plan({ kind: "reconnect", module: required });
    }
    const next = required ?? design;
    if (level < next.level) {
      return plan({ kind: "level", level: next.level, launchLevel: Math.max(next.level, hasYard ? 0 : yard.level, design.level) });
    }
    if ((next.pointsCost ?? 0) > points) return plan({ kind: "points", gap: next.pointsCost! - points });
    if (state.credits < next.cost) return plan({ kind: "credits", gap: next.cost - state.credits, via: repeat(), module: required });
    if (required) {
      const starterCost = state.items.length === 1 && !state.ships.length && design.tier === 1
        ? hangar.cost + yard.cost + design.cost : undefined;
      return plan({ kind: "place", module: required, starterCost });
    }
    return plan({ kind: "construct", ship: design });
  }

  if (ship.readyAt > now) return plan({ kind: "building", until: ship.readyAt });
  if (scienceGap > 0) return plan({ kind: "science", via: repeat() });
  if (!unlocked) return plan({ kind: "research" });
  return plan({ kind: "launch", ship: design });
}
