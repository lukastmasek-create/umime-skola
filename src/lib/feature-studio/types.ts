export type FeatureId =
  | "pribehy"
  | "stroj-casu"
  | "zapisnik"
  | "raidy"
  | "tvurce-her"
  | "soustredeni"
  | "zaznam-uceni"
  | "vzorce"
  | "karty-uspechu"
  | "rok-v-kostce"
  | "zalozky"
  | "kalendar-uceni"
  | "cteci-rezim"
  | "diskuze-otazek"
  | "hlaseni-otazek"
  | "tabule"
  | "pracovni-listy"
  | "kariera"
  | "vizualni-slovnik"
  | "muzeum"
  | "strom-znalosti";

export type FeatureMeta = {
  id: FeatureId;
  title: string;
  kicker: string;
  description: string;
  area: string;
  scene: "forest" | "library" | "archive" | "workshop" | "night" | "museum" | "paper";
  requiresAccount?: boolean;
  staffOnly?: boolean;
};

export type FeatureState = Record<string, unknown>;

export type StoryEffect = {
  items?: string[];
  flags?: Record<string, string | number | boolean>;
};

export type StoryChoice = {
  id: string;
  title: string;
  text: string;
  effect?: StoryEffect;
  requiresFlag?: { key: string; value: string | number | boolean };
  ending?: string;
};

export type StoryPuzzle = {
  id: string;
  prompt: string;
  options: string[];
  correct: number;
  hint: string;
  explanation: string;
  success: string;
};

export type StoryChapter = {
  id: string;
  title: string;
  place: string;
  scene: string;
  speaker: string;
  dialogue: string[];
  hotspots: { id: string; label: string; detail: string; item?: string }[];
  puzzle: StoryPuzzle;
  choices: StoryChoice[];
};

export type StoryCampaign = {
  id: string;
  title: string;
  subtitle: string;
  subject: string;
  tone: string;
  color: string;
  chapters: StoryChapter[];
  endings: Record<string, { title: string; text: string }>;
};

export type FormulaDefinition = {
  id: string;
  name: string;
  category: string;
  notation: string;
  description: string;
  variables: { symbol: string; label: string; unit: string; defaultValue: number; min?: number; max?: number; step?: number }[];
  output: { label: string; unit: string };
  calculate: (values: Record<string, number>) => number | null;
  solve: (values: Record<string, number>, target: string) => number | null;
  example: string;
  mistakes: string;
  source: { label: string; url: string };
  graph?: "line" | "quadratic" | "inverse";
};
