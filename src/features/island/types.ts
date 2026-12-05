export type Subject = "math" | "czech" | "english" | "nature";
export type Difficulty = 1 | 2 | 3;
export type LocationId = "camp" | "archive" | "garden" | "quarry" | "workshop" | "guardian" | "observatory" | "beacon";
export type Resource = "sparks" | "wood" | "crystal" | "herbs" | "seeds";
export type RecipeId = "tonic" | "focus" | "lens";
export type BattleMove = "strike" | "shield" | "mend";
export type PuzzleId = "balance" | "fractions" | "circuit";

export interface SkillRecord {
  attempts: number;
  correct: number;
  streak: number;
}

export interface Plot {
  planted: boolean;
  watered: boolean;
  growth: number;
}

export interface Battle {
  active: boolean;
  round: number;
  playerHp: number;
  guardianHp: number;
  shield: number;
  wins: number;
  log: string;
}

export interface IslandState {
  version: 1;
  seed: number;
  turn: number;
  subject: Subject;
  difficulty: Difficulty;
  resources: Record<Resource, number>;
  mastery: Record<Subject, SkillRecord>;
  questionSerial: number;
  recentQuestions: string[];
  plots: Plot[];
  battle: Battle;
  visited: LocationId[];
  solved: PuzzleId[];
  inventory: { tonic: number; focus: boolean; lens: boolean };
  stats: { correct: number; harvested: number; gathered: number; crafted: number };
  beaconLit: boolean;
  message: string;
}

export interface IslandQuestion {
  id: string;
  subject: Subject;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  concept: string;
}

export type IslandAction =
  | { type: "visit"; location: LocationId }
  | { type: "subject"; subject: Subject }
  | { type: "difficulty"; difficulty: Difficulty }
  | { type: "answer"; questionId: string; option: number }
  | { type: "plant"; plot: number }
  | { type: "water"; plot: number }
  | { type: "harvest"; plot: number }
  | { type: "gather"; resource: "wood" | "crystal" }
  | { type: "craft"; recipe: RecipeId }
  | { type: "battle-start" }
  | { type: "battle-move"; move: BattleMove }
  | { type: "battle-retreat" }
  | { type: "tonic" }
  | { type: "solve"; puzzle: PuzzleId; values: number[] }
  | { type: "beacon" }
  | { type: "reset" };

export interface Recipe {
  id: RecipeId;
  title: string;
  description: string;
  cost: Partial<Record<Resource, number>>;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  current: number;
  target: number;
  location: LocationId;
}

export interface IslandEnvelope {
  state: IslandState;
  revision: string | null;
  persistent: boolean;
}
