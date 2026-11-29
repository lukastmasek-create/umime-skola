import type { LabExperiment } from "./types";
import { T } from "./text";

/**
 * Seznam pokusů. Přidání nového pokusu: soubor v experiments/ (výchozí export z defineExperiment),
 * popis v T.exp, řádek v CATALOG a řádek v LOADERS. Fyzikální kód se do prohlížeče stahuje až při otevření pokusu.
 */
export interface CatalogItem {
  id: string;
  title: string;
  summary: string;
  group: string;
}

const item = (id: keyof typeof T.exp, group: string): CatalogItem => ({ id, title: T.exp[id].title, summary: T.exp[id].summary, group });

export const CATALOG: CatalogItem[] = [
  item("projectile", T.groups.mechanics),
  item("pendulum", T.groups.mechanics),
  item("incline", T.groups.mechanics),
  item("coaster", T.groups.energy),
  item("hydrostatics", T.groups.fluids),
  item("torricelli", T.groups.fluids),
  item("circuit", T.groups.electro),
  item("lorentz", T.groups.electro),
  item("snell", T.groups.waves),
  item("lens", T.groups.waves),
  item("waves", T.groups.waves),
  item("doppler", T.groups.waves),
  item("gas", T.groups.thermo),
  item("heat", T.groups.thermo),
  item("reaction", T.groups.chem),
];

export type Loader = () => Promise<{ default: LabExperiment }>;

export const LOADERS: Record<string, Loader> = {
  projectile: () => import("./experiments/projectile"),
  pendulum: () => import("./experiments/pendulum"),
  incline: () => import("./experiments/incline"),
  coaster: () => import("./experiments/coaster"),
  hydrostatics: () => import("./experiments/hydrostatics"),
  torricelli: () => import("./experiments/torricelli"),
  circuit: () => import("./experiments/circuit"),
  lorentz: () => import("./experiments/lorentz"),
  snell: () => import("./experiments/snell"),
  lens: () => import("./experiments/lens"),
  waves: () => import("./experiments/waves"),
  doppler: () => import("./experiments/doppler"),
  gas: () => import("./experiments/gas"),
  heat: () => import("./experiments/heat"),
  reaction: () => import("./experiments/reaction"),
};

export const GROUPS = Array.from(new Set(CATALOG.map((c) => c.group)));
