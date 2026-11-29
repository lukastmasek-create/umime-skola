import type { RocketDesign } from "./rocket";

export interface Preset {
  id: string;
  name: string;
  note: string;
  design: RocketDesign;
  /** Mise, pro kterou se hodí. */
  mission: string;
}

export const PRESETS: Preset[] = [
  {
    id: "hop",
    name: "Malý hop",
    note: "Jeden stupeň, sonda na špičce. Rychle nahoru a zase dolů.",
    design: { parts: ["eng-kol", "tank-s", "pay-probe", "nose"] },
    mission: "skok",
  },
  {
    id: "nosic",
    name: "Dvoustupňový nosič",
    note: "Kondor a Sokol vynesou družici na nízkou dráhu.",
    design: { parts: ["eng-kon", "tank-l", "dec", "eng-sok", "tank-m", "pay-sat", "nose"] },
    mission: "orbita",
  },
  {
    id: "tezky",
    name: "Těžký třístupňový nosič",
    note: "Dva Kondory, Sokol a Kolibřík nesou 2,2t kabinu na vysokou dráhu.",
    design: { parts: ["eng-kon", "eng-kon", "tank-l", "tank-l", "dec", "eng-sok", "tank-l", "dec", "eng-kol", "tank-m", "pay-cap", "nose"] },
    mission: "vysoka",
  },
];
