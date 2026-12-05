import type { BattleMove, IslandState, LocationId, Plot, PuzzleId, Quest, Recipe, Resource, SkillRecord, Subject } from "./types";
import { getIslandQuestion } from "./questions";
import { T } from "./text";

export const GROWTH_TARGET = 3;
export const MAX_PLAYER_HP = 30;
export const MAX_GUARDIAN_HP = 32;
export const MAX_RESOURCE = 9_999;
const MAX_COUNTER = 1_000_000_000;
const DEFAULT_SEED = 1_394_582_117;
const SUBJECT_IDS: readonly Subject[] = ["math", "czech", "english", "nature"];
const RESOURCE_IDS: readonly Resource[] = ["sparks", "wood", "crystal", "herbs", "seeds"];
const LOCATION_IDS: readonly LocationId[] = ["camp", "archive", "garden", "quarry", "workshop", "guardian", "observatory", "beacon"];
const PUZZLE_IDS: readonly PuzzleId[] = ["balance", "fractions", "circuit"];
const BATTLE_MOVES: readonly BattleMove[] = ["strike", "shield", "mend"];

export const RECIPES: Recipe[] = [
  { id: "tonic", title: "Bylinný nápoj", description: "V souboji obnoví až 12 bodů zdraví. Spotřebuje se použitím.", cost: { herbs: 2 } },
  { id: "focus", title: "Amulet soustředění", description: "Natrvalo přidá 1 jiskru za správnou odpověď a 2 body síly úderu.", cost: { wood: 4, crystal: 2, herbs: 2 } },
  { id: "lens", title: "Čočka majáku", description: "Poslední díl pro obnovu majáku. Vyrobíš ji jednou a zůstane v inventáři.", cost: { wood: 6, crystal: 4, herbs: 4 } },
];

const blankSkill = (): SkillRecord => ({ attempts: 0, correct: 0, streak: 0 });
const blankPlot = (): Plot => ({ planted: false, watered: false, growth: 0 });

/** Creation is deterministic; the server supplies the account-derived seed. */
export function createIslandState(seed = DEFAULT_SEED): IslandState {
  const resolvedSeed = Number.isSafeInteger(seed) ? seed >>> 0 : DEFAULT_SEED;
  return {
    version: 1,
    seed: resolvedSeed || DEFAULT_SEED,
    turn: 0,
    subject: "math",
    difficulty: 1,
    resources: { sparks: 6, wood: 0, crystal: 0, herbs: 0, seeds: 4 },
    mastery: { math: blankSkill(), czech: blankSkill(), english: blankSkill(), nature: blankSkill() },
    questionSerial: 0,
    recentQuestions: [],
    plots: Array.from({ length: 4 }, blankPlot),
    battle: { active: false, round: 0, playerHp: MAX_PLAYER_HP, guardianHp: MAX_GUARDIAN_HP, shield: 0, wins: 0, log: "" },
    visited: ["camp"],
    solved: [],
    inventory: { tonic: 0, focus: false, lens: false },
    stats: { correct: 0, harvested: 0, gathered: 0, crafted: 0 },
    beaconLit: false,
    message: T.welcome,
  };
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function integer(value: unknown, min = 0, max = MAX_COUNTER): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= min && value <= max;
}

function member<Value extends string>(value: unknown, values: readonly Value[]): value is Value {
  return typeof value === "string" && values.includes(value as Value);
}

function boundedText(value: unknown, limit: number): value is string {
  return typeof value === "string" && value.length <= limit;
}

function enumList<Value extends string>(value: unknown, options: readonly Value[]): value is Value[] {
  return Array.isArray(value) && value.length <= options.length && value.every(item => member(item, options)) && new Set(value).size === value.length;
}

/**
 * Saved data is untrusted. Return null for unsupported/corrupt states; do not silently
 * reset an existing adventure. Only canonical fields are copied to the result.
 */
export function normalizeIslandState(input: unknown): IslandState | null {
  if (!record(input) || input.version !== 1 || !integer(input.seed, 1, 0xffffffff)
    || !integer(input.turn) || !integer(input.questionSerial) || input.questionSerial > input.turn
    || !member(input.subject, SUBJECT_IDS) || !integer(input.difficulty, 1, 3)
    || typeof input.beaconLit !== "boolean" || !boundedText(input.message, 700)) return null;

  if (!record(input.resources)) return null;
  const resources = {} as Record<Resource, number>;
  for (const key of RESOURCE_IDS) {
    const value = input.resources[key];
    if (!integer(value, 0, MAX_RESOURCE)) return null;
    resources[key] = value;
  }

  if (!record(input.mastery)) return null;
  const mastery = {} as Record<Subject, SkillRecord>;
  let totalAttempts = 0;
  let totalCorrect = 0;
  for (const subject of SUBJECT_IDS) {
    const value = input.mastery[subject];
    if (!record(value) || !integer(value.attempts) || !integer(value.correct, 0, value.attempts)
      || !integer(value.streak, 0, value.correct)) return null;
    mastery[subject] = { attempts: value.attempts, correct: value.correct, streak: value.streak };
    totalAttempts += value.attempts;
    totalCorrect += value.correct;
  }
  if (totalAttempts > input.questionSerial || totalCorrect > MAX_COUNTER) return null;

  if (!Array.isArray(input.recentQuestions) || input.recentQuestions.length > 12
    || !input.recentQuestions.every(id => boundedText(id, 300) && id.length > 0)
    || input.recentQuestions.length > totalAttempts) return null;

  if (!Array.isArray(input.plots) || input.plots.length !== 4) return null;
  const plots: Plot[] = [];
  for (const value of input.plots) {
    if (!record(value) || typeof value.planted !== "boolean" || typeof value.watered !== "boolean"
      || !integer(value.growth, 0, GROWTH_TARGET)
      || (!value.planted && (value.watered || value.growth !== 0))
      || (value.growth > 0 && !value.watered)) return null;
    plots.push({ planted: value.planted, watered: value.watered, growth: value.growth });
  }

  const battle = input.battle;
  if (!record(battle) || typeof battle.active !== "boolean"
    || !integer(battle.round, 0, 100_000) || !integer(battle.playerHp, 0, MAX_PLAYER_HP)
    || !integer(battle.guardianHp, 0, MAX_GUARDIAN_HP) || !integer(battle.shield, 0, 12)
    || !integer(battle.wins, 0, input.turn) || !boundedText(battle.log, 600)
    || (battle.active && (battle.playerHp === 0 || battle.guardianHp === 0 || battle.round === 0))) return null;

  if (!enumList(input.visited, LOCATION_IDS) || !input.visited.includes("camp") || !enumList(input.solved, PUZZLE_IDS)) return null;
  const inventory = input.inventory;
  if (!record(inventory) || !integer(inventory.tonic, 0, 99) || typeof inventory.focus !== "boolean" || typeof inventory.lens !== "boolean") return null;
  const stats = input.stats;
  if (!record(stats) || !integer(stats.correct) || stats.correct !== totalCorrect
    || !integer(stats.harvested, 0, input.turn) || !integer(stats.gathered, 0, Math.min(MAX_COUNTER, input.turn * 2))
    || !integer(stats.crafted, 0, input.turn)) return null;
  if (input.beaconLit && (!inventory.lens || input.solved.length !== PUZZLE_IDS.length || battle.wins < 1
    || stats.correct < 6 || stats.harvested < 2)) return null;

  return {
    version: 1,
    seed: input.seed,
    turn: input.turn,
    subject: input.subject,
    difficulty: input.difficulty as 1 | 2 | 3,
    resources,
    mastery,
    questionSerial: input.questionSerial,
    recentQuestions: [...input.recentQuestions] as string[],
    plots,
    battle: { active: battle.active, round: battle.round, playerHp: battle.playerHp, guardianHp: battle.guardianHp, shield: battle.shield, wins: battle.wins, log: battle.log },
    visited: [...input.visited],
    solved: [...input.solved],
    inventory: { tonic: inventory.tonic, focus: inventory.focus, lens: inventory.lens },
    stats: { correct: stats.correct, harvested: stats.harvested, gathered: stats.gathered, crafted: stats.crafted },
    beaconLit: input.beaconLit,
    message: input.message,
  };
}

function copyState(state: IslandState): IslandState {
  return {
    ...state,
    resources: { ...state.resources },
    mastery: { math: { ...state.mastery.math }, czech: { ...state.mastery.czech }, english: { ...state.mastery.english }, nature: { ...state.mastery.nature } },
    recentQuestions: [...state.recentQuestions],
    plots: state.plots.map(plot => ({ ...plot })),
    battle: { ...state.battle },
    visited: [...state.visited],
    solved: [...state.solved],
    inventory: { ...state.inventory },
    stats: { ...state.stats },
  };
}

function award(state: IslandState, resource: Resource, amount: number): number {
  const previous = state.resources[resource];
  state.resources[resource] = Math.min(MAX_RESOURCE, previous + amount);
  return state.resources[resource] - previous;
}

function finish(state: IslandState, message: string): IslandState {
  state.turn++;
  state.message = message;
  return state;
}

export function getGuardianIntent(state: IslandState): { label: string; damage: number; kind: "attack" | "charge" | "recover" } {
  const phase = state.battle.round % 4;
  if (phase === 2) return { label: "Nabíjí silný útok", damage: 0, kind: "charge" };
  if (phase === 3) return { label: "Silný úder · 12", damage: 12, kind: "attack" };
  if (phase === 0) return { label: "Obnoví 5 zdraví", damage: 0, kind: "recover" };
  return { label: "Kořenový úder · 6", damage: 6, kind: "attack" };
}

function solveValues(puzzle: PuzzleId, values: unknown): boolean | null {
  if (!Array.isArray(values)) return null;
  if (puzzle === "balance") {
    if (values.length !== 2 || !values.every(value => integer(value, 0, 6))) return null;
    const [left, right] = values as number[];
    return left > 0 && right > 0 && left * 3 + 2 === right * 2 + 4;
  }
  if (puzzle === "fractions") {
    if (values.length !== 1 || !integer(values[0], 0, 255)) return null;
    let bits = values[0];
    let selected = 0;
    for (let bit = 0; bit < 8; bit++) {
      selected += bits & 1;
      bits >>>= 1;
    }
    return selected === 6;
  }
  if (values.length !== 3 || !values.every(value => integer(value, 0, 1))) return null;
  return (values[0] === 1 || values[1] === 1) && values[2] === 1;
}

/** Every action is checked again on the server. Rejected actions preserve object identity. */
export function applyIslandAction(state: IslandState, action: unknown): IslandState {
  if (!record(action) || typeof action.type !== "string") return state;
  if (action.type === "reset") return { ...createIslandState((Math.imul(state.seed, 1664525) + 1013904223) >>> 0), message: T.reset };
  if (state.turn >= MAX_COUNTER) return state;

  switch (action.type) {
    case "visit": {
      if (!member(action.location, LOCATION_IDS) || state.visited.includes(action.location)) return state;
      const next = copyState(state);
      next.visited.push(action.location);
      return finish(next, T.visited(T.locations[action.location]));
    }
    case "subject": {
      if (!member(action.subject, SUBJECT_IDS) || action.subject === state.subject) return state;
      const next = copyState(state);
      next.subject = action.subject;
      next.questionSerial++;
      return finish(next, T.newSubject);
    }
    case "difficulty": {
      if (!integer(action.difficulty, 1, 3) || action.difficulty === state.difficulty) return state;
      const next = copyState(state);
      next.difficulty = action.difficulty as 1 | 2 | 3;
      next.questionSerial++;
      return finish(next, T.newDifficulty);
    }
    case "answer": {
      if (!boundedText(action.questionId, 300) || !integer(action.option, 0, 3)) return state;
      const question = getIslandQuestion(state);
      if (action.questionId !== question.id) return state;
      const next = copyState(state);
      const skill = next.mastery[question.subject];
      next.questionSerial++;
      next.recentQuestions = [...state.recentQuestions, question.id].slice(-12);
      skill.attempts++;
      if (action.option !== question.correctIndex) {
        skill.streak = 0;
        return finish(next, T.incorrect(question.explanation));
      }
      skill.correct++;
      skill.streak++;
      next.stats.correct++;
      const sparks = award(next, "sparks", next.inventory.focus ? 4 : 3);
      let grew = false;
      for (const plot of next.plots) {
        if (plot.planted && plot.watered && plot.growth < GROWTH_TARGET) {
          plot.growth++;
          grew = true;
        }
      }
      return finish(next, T.correct(sparks, grew));
    }
    case "plant": {
      if (!integer(action.plot, 0, 3) || state.plots[action.plot].planted || state.resources.seeds < 1) return state;
      const next = copyState(state);
      next.resources.seeds--;
      next.plots[action.plot] = { planted: true, watered: false, growth: 0 };
      return finish(next, T.planted);
    }
    case "water": {
      if (!integer(action.plot, 0, 3) || !state.plots[action.plot].planted || state.plots[action.plot].watered || state.resources.sparks < 1) return state;
      const next = copyState(state);
      next.resources.sparks--;
      next.plots[action.plot].watered = true;
      return finish(next, T.watered);
    }
    case "harvest": {
      if (!integer(action.plot, 0, 3) || !state.plots[action.plot].planted || state.plots[action.plot].growth !== GROWTH_TARGET) return state;
      const next = copyState(state);
      award(next, "herbs", 2);
      award(next, "seeds", 1);
      next.plots[action.plot] = blankPlot();
      next.stats.harvested++;
      return finish(next, T.harvested);
    }
    case "gather": {
      if (action.resource !== "wood" && action.resource !== "crystal") return state;
      const cost = action.resource === "wood" ? 2 : 3;
      const amount = action.resource === "wood" ? 2 : 1;
      if (state.resources.sparks < cost || state.resources[action.resource] > MAX_RESOURCE - amount) return state;
      const next = copyState(state);
      next.resources.sparks -= cost;
      award(next, action.resource, amount);
      next.stats.gathered = Math.min(MAX_COUNTER, next.stats.gathered + amount);
      return finish(next, action.resource === "wood" ? T.woodGathered : T.crystalGathered);
    }
    case "craft": {
      const recipe = RECIPES.find(item => item.id === action.recipe);
      if (!recipe || (recipe.id === "tonic" ? state.inventory.tonic >= 99 : state.inventory[recipe.id])) return state;
      for (const resource of RESOURCE_IDS) if (state.resources[resource] < (recipe.cost[resource] ?? 0)) return state;
      const next = copyState(state);
      for (const resource of RESOURCE_IDS) next.resources[resource] -= recipe.cost[resource] ?? 0;
      if (recipe.id === "tonic") next.inventory.tonic++;
      else next.inventory[recipe.id] = true;
      next.stats.crafted++;
      return finish(next, recipe.id === "tonic" ? T.tonicCrafted : recipe.id === "focus" ? T.focusCrafted : T.lensCrafted);
    }
    case "battle-start": {
      if (state.battle.active) return state;
      const next = copyState(state);
      next.battle = { active: true, round: 1, playerHp: MAX_PLAYER_HP, guardianHp: MAX_GUARDIAN_HP, shield: 0, wins: state.battle.wins, log: T.battleStarted };
      return finish(next, T.battleStarted);
    }
    case "battle-move": {
      if (!member(action.move, BATTLE_MOVES) || !state.battle.active || state.battle.round >= 100_000) return state;
      const cost = action.move === "shield" ? 2 : 3;
      if (state.resources.sparks < cost || (action.move === "mend" && state.battle.playerHp === MAX_PLAYER_HP)) return state;
      const next = copyState(state);
      next.resources.sparks -= cost;
      let playerLog: string;
      if (action.move === "strike") {
        const damage = next.inventory.focus ? 10 : 8;
        next.battle.guardianHp = Math.max(0, next.battle.guardianHp - damage);
        playerLog = `Tvůj světelný úder: ${damage}.`;
      } else if (action.move === "shield") {
        next.battle.shield = 12;
        playerLog = "Světelný štít pohltí až 12 bodů tohoto útoku.";
      } else {
        const healed = Math.min(8, MAX_PLAYER_HP - next.battle.playerHp);
        next.battle.playerHp += healed;
        playerLog = `Obnovuješ ${healed} bodů zdraví.`;
      }
      if (next.battle.guardianHp === 0) {
        next.battle.active = false;
        next.battle.shield = 0;
        next.battle.wins++;
        award(next, "crystal", 3);
        award(next, "sparks", 4);
        award(next, "herbs", 2);
        next.battle.log = T.battleWon;
        return finish(next, T.battleWon);
      }
      const intent = getGuardianIntent(state);
      let guardianLog: string;
      if (intent.kind === "recover") {
        const healed = Math.min(5, MAX_GUARDIAN_HP - next.battle.guardianHp);
        next.battle.guardianHp += healed;
        guardianLog = `Strážce obnovuje ${healed} bodů zdraví.`;
      } else if (intent.kind === "charge") {
        guardianLog = "Strážce nabíjí útok. V příštím tahu udeří silou 12.";
      } else {
        const damage = Math.max(0, intent.damage - next.battle.shield);
        next.battle.playerHp = Math.max(0, next.battle.playerHp - damage);
        guardianLog = damage ? `Strážce zasahuje za ${damage}.` : "Štít zachytil celý útok.";
      }
      next.battle.shield = 0;
      next.battle.round++;
      next.battle.log = `${playerLog} ${guardianLog}`;
      if (next.battle.playerHp === 0) {
        next.battle.active = false;
        next.battle.log = T.battleLost;
      }
      return finish(next, next.battle.log);
    }
    case "battle-retreat": {
      if (!state.battle.active) return state;
      const next = copyState(state);
      next.battle = { active: false, round: 0, playerHp: MAX_PLAYER_HP, guardianHp: MAX_GUARDIAN_HP, shield: 0, wins: state.battle.wins, log: T.battleRetreated };
      return finish(next, T.battleRetreated);
    }
    case "tonic": {
      if (!state.battle.active || state.inventory.tonic < 1 || state.battle.playerHp >= MAX_PLAYER_HP) return state;
      const next = copyState(state);
      next.inventory.tonic--;
      next.battle.playerHp = Math.min(MAX_PLAYER_HP, next.battle.playerHp + 12);
      next.battle.log = T.tonicUsed;
      return finish(next, T.tonicUsed);
    }
    case "solve": {
      if (!member(action.puzzle, PUZZLE_IDS) || state.solved.includes(action.puzzle)) return state;
      const solved = solveValues(action.puzzle, action.values);
      if (solved === null) return state;
      const next = copyState(state);
      if (!solved) return finish(next, action.puzzle === "balance" ? T.balanceHint : action.puzzle === "fractions" ? T.fractionsHint : T.circuitHint);
      next.solved.push(action.puzzle);
      award(next, "crystal", 2);
      award(next, "sparks", 4);
      return finish(next, T.puzzleSolved);
    }
    case "beacon": {
      if (state.beaconLit || !state.inventory.lens || state.solved.length !== PUZZLE_IDS.length || state.battle.wins < 1
        || state.stats.correct < 6 || state.stats.harvested < 2) return state;
      const next = copyState(state);
      next.beaconLit = true;
      return finish(next, T.restored);
    }
    default:
      return state;
  }
}

export function getQuests(state: IslandState): Quest[] {
  return [
    { id: "knowledge", title: "První jiskry", description: "Odpověz správně na šest otázek. Jiskry oživí celý ostrov.", current: Math.min(6, state.stats.correct), target: 6, location: "archive" },
    { id: "garden", title: "Světlo ze zahrady", description: "Skliď dva záhony světelných bylin pro svou první čočku.", current: Math.min(2, state.stats.harvested), target: 2, location: "garden" },
    { id: "puzzles", title: "Tři staré mechanismy", description: "Vyrovnej váhy, rozsvěť zlomky a zapoj světelný obvod.", current: state.solved.length, target: 3, location: "observatory" },
    { id: "guardian", title: "Důvěra strážce", description: "Poraď si se strážcem a získej jeho krystaly pro maják.", current: Math.min(1, state.battle.wins), target: 1, location: "guardian" },
    { id: "lens", title: "Čočka pro maják", description: "Sestroj v dílně čočku ze 6 kusů dřeva, 4 krystalů a 4 bylin.", current: Number(state.inventory.lens), target: 1, location: "workshop" },
    { id: "beacon", title: "Lucerna znovu svítí", description: "Vlož čočku do majáku a spoj světla všech tří mechanismů.", current: Number(state.beaconLit), target: 1, location: "beacon" },
  ];
}
