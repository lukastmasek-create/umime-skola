// Typy konstelace znalostí. Bez importů ze serveru, aby je mohl použít i klient.

export type EdgeKind = "pojmy" | "chronologie";

/** Hrana „from je předpoklad pro to“. Vždy ručně vybraná, s odůvodněním (`basis`). */
export type PrereqEdge = {
  from: string;
  to: string;
  kind: EdgeKind;
  /** Proč je from předpoklad pro to (věcné odůvodnění). */
  basis: string;
  source: "curated";
};

export type ConceptNode = {
  /** `${předmět}/${slug tématu}`, shodné s trasou /materialy/<předmět>/<téma>. */
  id: string;
  subject: string;
  slug: string;
  title: string;
  /** 1 = úplné základy, 2 = základní, 3 = pokročilé, 4 = přijímačky (z materiálů). */
  level: 1 | 2 | 3 | 4;
};

export type SubjectInfo = { slug: string; label: string; color: string; count: number };

export type ConstellationData = {
  nodes: ConceptNode[];
  edges: PrereqEdge[];
  subjects: SubjectInfo[];
};

/** Skutečný pokrok uživatele u konceptu (agregace z jeho vlastních záznamů kurzů). */
export type Mastery = {
  /** Nejlepší výsledek testu v odpovídajících kurzech, 0–100. */
  best: number;
  tests: number;
  /** Datum posledního testu (RRRR-MM-DD). */
  last: string | null;
  /** Názvy kurzů, ze kterých údaj pochází (shoda názvu s tématem). */
  courses: string[];
};

export type ProgressResponse = {
  loggedIn: boolean;
  /** Počet kurzů, u kterých uživatel nějaký výsledek má. */
  coursesTracked: number;
  mastery: Record<string, Mastery>;
};
