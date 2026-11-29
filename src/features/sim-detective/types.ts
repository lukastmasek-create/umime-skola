// Datový popis detektivních případů. Všechny případy jsou typovaná data, žádná logika.

export type Pillar = "means" | "opportunity" | "motive";

export interface Suspect {
  id: string;
  name: string;
  role: string;
  about: string;
}

export interface Spot {
  id: string;
  label: string;
  /** Co hráč uvidí, když místo prohlédne. */
  note: string;
  evidenceId?: string;
}

export interface Place {
  id: string;
  name: string;
  intro: string;
  spots: Spot[];
}

export interface Evidence {
  id: string;
  title: string;
  text: string;
  /** Co tento důkaz o daném podezřelém prokazuje. */
  proves?: { suspect: string; pillar: Pillar }[];
  /** Koho tento důkaz zbavuje podezření. */
  clears?: string[];
  /** Ověřené údaje do časové osy, které se s důkazem odkryjí. */
  statements?: string[];
}

export interface Statement {
  id: string;
  suspectId: string;
  placeId: string;
  /** Minuty od půlnoci, konec se nepočítá. */
  from: number;
  to: number;
  text: string;
  /** Tvrzení svědka, nebo ověřený záznam (kamera, čtečka, podpis)? */
  verified: boolean;
  /** Kdo to říká (jméno svědka) nebo jaký záznam. */
  source: string;
}

export interface Choice {
  text: string;
  /** Další uzel; null vrací do úvodní nabídky. */
  next: string | null;
  /** Výpovědi, které se touto odpovědí zapíšou do časové osy. */
  reveals?: string[];
  /** Důkazy, které svědek předá. */
  gives?: string[];
  /** Volba se nabídne jen, když hráč už má tento důkaz. */
  requires?: string;
}

export interface DialogueNode {
  say: string;
  choices: Choice[];
}

export interface Witness {
  id: string;
  name: string;
  role: string;
  suspectId?: string;
  intro: string;
  nodes: Record<string, DialogueNode>;
}

export interface MotiveOption {
  id: string;
  text: string;
}

export interface Mystery {
  id: string;
  title: string;
  tagline: string;
  difficulty: 1 | 2 | 3;
  intro: string;
  crime: { placeId: string; from: number; to: number; what: string };
  suspects: Suspect[];
  places: Place[];
  evidence: Evidence[];
  statements: Statement[];
  witnesses: Witness[];
  motives: MotiveOption[];
  solution: { culpritId: string; motiveId: string };
  /** Proč je daný podezřelý nevinný (nebo proč nejde o náhodu). Klíč je id podezřelého nebo "accident". */
  wrong: Record<string, string>;
  epilogue: string;
}
