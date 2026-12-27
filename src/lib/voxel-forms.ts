import { EVOLUTION_CHARACTER_IDS } from "./voxel-evolution-ids";
import { buildEvolutionCharacter, isEvolutionCharacter, type EvolutionCharacterId } from "./voxel-evolution-characters";
import { addPrimaryApex, buildAlternateBranch, type BranchVariant } from "./voxel-evolution-branches";
import { buildLegacyCharacter, buildLegacyGuardian, augmentLegacyArtifact, legacyEvolutionForms, type LegacyEvolution } from "./voxel-legacy-characters";
import { addEvolvedCosmetics, type EvolvedCosmetics } from "./voxel-evolved-cosmetics";
import type { AvatarCustom } from "./avatar-custom";
import { buildThemedVehicle, themedVehicleForms } from "./voxel-companion-vehicles";
import { EVOLUTION_FORM_BUILDERS, EVOLUTION_FORM_IDS, EVOLUTION_FORM_SPECS, evolutionShowcaseForms, type EvolutionFormKind } from "./voxel-evolution-forms";
// Proměny 3D postav: každý avatar se dá rozpadnout na kostičky a složit v předmět, vozidlo nebo stavbu.
// Tvary jsou čistá data v mřížce (x = dopředu, y = nahoru, z = do strany), barvy jsou role z palety postavy
// (main, second, accent, light, dark), nebo pevné barvy materiálů jako pneumatiky a sklo.
// Kostička má velikost jako při rozpadu postavy (velikost postavy / 23), proto mají tvary kolem 20–24 kostek.
// Každá kostka se při sestavení rozdělí na 2 × 2 × 2 menší; `fine` a `surface` kreslí přímo v této jemnější mřížce
// (nýty, rámy oken, pruhy, oči). Model si sám zapeče stínování: zastínění v koutech, světlo shora, stín pod přesahy
// a vzor materiálu (prkna, cihly, listí, běhoun pneumatik, odlesky skla).
// Pohyblivé části (kola, vrtule, vlajky, kladivo), částice (výfuk, kouř, jiskry, bubliny), skutečná světla,
// světelné kužele a vlny na zemi jsou v téže mřížce.

import { HERO_FORM_BUILDERS, type HeroFormKind } from "./voxel-hero-forms";

export type FormRole = "main" | "second" | "accent" | "light" | "dark";
export type Paint = FormRole | `#${string}`;
export type Vec3 = [number, number, number];
export type Mat = "plain" | "paint" | "metal" | "glass" | "clear" | "wood" | "stone" | "leaf" | "snow" | "tire" | "water";
// t = odstín kostičky (zapečené stínování a vzor materiálu), m = materiál.
export type FormCell = { x: number; y: number; z: number; c: Paint; p: string; t?: number; m?: Mat; interiorFaces?: number };
export type FormMotion = "drive" | "hover" | "spin" | "sail" | "still";
export type Axis = "x" | "y" | "z";

export type PartAnim =
  | { kind: "spin"; axis: Axis; speed: number }
  | { kind: "swing"; axis: Axis; amp: number; speed: number; phase?: number }
  | { kind: "strike"; axis: Axis; amp: number; speed: number }
  | { kind: "wave"; amp: number; speed: number; axis?: "y" | "z" }
  | { kind: "blink"; speed: number }
  | { kind: "flicker"; speed: number }
  | { kind: "float"; amp: number; speed: number }
  // Část krouží kolem středu (racek, ryba, gondola); upright = nenatáčí se (gondoly, ojnice kol).
  | { kind: "orbit"; axis: Axis; center: Vec3; speed: number; phase?: number; upright?: boolean };
export type PartSpec = {
  pivot: Vec3;
  anim?: PartAnim;
  glow?: boolean;
  /** Velikost záře kolem svítících kostek (1 = výchozí). */
  halo?: number;
  /** Houpání nahoru a dolů navíc k animaci. */
  bob?: { amp: number; speed: number };
  /** Pulzování jasu navíc k animaci; chase = vlna jasu běží po kostkách. */
  twinkle?: { speed: number; phase?: number; chase?: boolean; low?: number };
};
export type EmitterSpec = {
  at: Vec3;
  area?: Vec3;
  dir: Vec3;
  spread?: number;
  gravity?: number;
  rate: number;
  life: number;
  size: number;
  grow?: number;
  colors: Paint[];
  /** Barva podle stáří částice (oheň: bílá → žlutá → oranžová → žhavá). */
  ramp?: Paint[];
  /** Brzdění rychlosti (kouř se zpomaluje a rozplývá). */
  drag?: number;
  /** Kroužení kolem svislé osy zdroje. */
  swirl?: number;
  glow?: boolean;
  burst?: { period: number; count: number };
};
/** Skutečné bodové světlo; s `part` se hýbe a bliká s částí. intensity = osvětlení ve vzdálenosti 4 kostek. */
export type LightSpec = { at: Vec3; color: Paint; intensity: number; range: number; part?: string };
/** Světelný kužel (reflektor, maják, vlečný paprsek, plamen) se špičkou v `at`. */
export type BeamSpec = { at: Vec3; dir: Vec3; length: number; radius: number; color: Paint; opacity: number; part?: string; pulse?: number };
/** Rozbíhavé kruhy na zemi nebo na vodě. */
export type RingSpec = { at: Vec3; color: Paint; from: number; to: number; period: number; count?: number; opacity?: number };
// cell = velikost kostičky v jednotkách mřížky (po zjemnění 1/2).
export type FormModel = {
  cells: FormCell[];
  parts: Record<string, PartSpec>;
  emitters: EmitterSpec[];
  lights: LightSpec[];
  beams: BeamSpec[];
  rings: RingSpec[];
  cell: number;
};

export type FormKind =
  | HeroFormKind | EvolutionFormKind
  | "car" | "plane" | "rocket" | "ufo" | "ship" | "submarine" | "tower" | "castle" | "house" | "igloo" | "treehouse"
  | "mushroom" | "carriage" | "anvil" | "train" | "helicopter" | "balloon" | "windmill" | "lighthouse" | "ferris"
  | "fountain" | "tractor" | "broom" | "carpet" | "motorbike" | "bus" | "sled" | "wagon" | "firetruck";

type FormOptions = { ears?: boolean; tail?: boolean; haunted?: boolean; vehicleTheme?: EvolutionCharacterId; branch?: BranchVariant; legacy?: LegacyEvolution; cosmetics?: EvolvedCosmetics };
export type AvatarForm = { kind: FormKind; options?: FormOptions };

const car = (o: FormOptions = {}): AvatarForm => ({ kind: "car", options: o });
const f = (kind: FormKind, options?: FormOptions): AvatarForm => ({ kind, options });

// Postava → tvary, kterými se kliknutím postupně prochází (postava → první → druhý → … → zpět postava).
// Každá postava má mezi tvary aspoň jedno vozidlo.
const AVATAR_FORMS: Record<string, AvatarForm[]> = {
  ...Object.fromEntries(EVOLUTION_CHARACTER_IDS.map(id => [id, evolutionShowcaseForms(id).slice(0, 2)])),
  fox: [car({ ears: true, tail: true }), f("tractor"), f("lantern-moth"), f("orbital-greenhouse")],
  cat: [car({ ears: true, tail: true }), f("balloon"), f("lantern-moth"), f("orbital-greenhouse")],
  robopes: [car({ ears: true }), f("tractor"), f("clockwork-beetle"), f("clockwork-airship")],
  owl: [f("plane"), f("windmill"), f("observatory"), f("orbital-greenhouse")],
  "comet-rider": [f("plane"), f("rocket"), f("observatory"), f("orbital-greenhouse")],
  robot: [f("rocket"), f("helicopter"), f("clockwork-beetle"), f("clockwork-airship")],
  astronaut: [f("rocket"), f("ufo"), f("observatory"), f("orbital-greenhouse")],
  "star-wanderer": [f("rocket"), f("lighthouse"), f("observatory"), f("orbital-greenhouse")],
  alien: [f("ufo"), f("rocket"), f("observatory"), f("orbital-greenhouse")],
  pirate: [f("ship"), f("lighthouse"), f("reef-gate"), f("orbital-greenhouse")],
  "coral-guardian": [f("ship"), f("fountain"), f("reef-gate"), f("orbital-greenhouse")],
  zralok: [f("submarine"), f("ship"), f("reef-gate"), f("orbital-greenhouse")],
  "pearl-diver": [f("submarine"), f("lighthouse"), f("reef-gate"), f("orbital-greenhouse")],
  wizard: [f("tower"), f("balloon"), f("sky-citadel"), f("aurora-drake")],
  carodejnice: [f("tower"), f("broom"), f("mushroom"), f("sky-citadel"), f("aurora-drake")],
  "moon-witch": [f("tower"), f("broom"), f("ferris"), f("sky-citadel"), f("aurora-drake")],
  "dragon-mage": [f("tower"), f("carpet"), f("castle"), f("sky-citadel"), f("aurora-drake")],
  // Avatary bez 3D modelu: postavička z kostek podle SVG (buildAvatarFigure) a její vozidlo.
  ninja: [f("motorbike"), f("helicopter"), f("clockwork-beetle"), f("clockwork-airship")],
  king: [f("carriage"), f("castle"), f("sky-citadel"), f("aurora-drake")],
  founder: [car(), f("house"), f("clockwork-beetle"), f("clockwork-airship")],
  chemik: [f("balloon"), f("fountain"), f("clockwork-beetle"), f("clockwork-airship")],
  captain: [f("ship"), f("lighthouse"), f("reef-gate"), f("orbital-greenhouse")],
  "sea-wolf": [f("ship"), f("submarine"), f("reef-gate"), f("orbital-greenhouse")],
  mermaid: [f("submarine"), f("fountain"), f("reef-gate"), f("orbital-greenhouse")],
  fairy: [f("carpet"), f("mushroom"), f("lantern-moth"), f("orbital-greenhouse")],
  ranger: [f("tractor"), f("treehouse"), f("lantern-moth"), f("orbital-greenhouse")],
  knight: [f("carriage"), f("castle"), f("sky-citadel"), f("aurora-drake")],
  princess: [f("carriage"), f("castle"), f("sky-citadel"), f("aurora-drake")],
  diver: [f("submarine"), f("lighthouse"), f("reef-gate"), f("orbital-greenhouse")],
  octopus: [f("submarine"), f("ship"), f("reef-gate"), f("orbital-greenhouse")],
  frog: [f("ship"), f("mushroom"), f("reef-gate"), f("orbital-greenhouse")],
  penguin: [f("sled"), f("igloo"), f("frost-mammoth"), f("aurora-drake")],
  unicorn: [f("balloon"), f("castle"), f("sky-citadel"), f("aurora-drake")],
  koala: [car({ ears: true }), f("treehouse"), f("frost-mammoth"), f("aurora-drake")],
  llama: [f("wagon"), f("windmill"), f("frost-mammoth"), f("aurora-drake")],
  capybara: [f("bus", { ears: true }), f("fountain"), f("frost-mammoth"), f("aurora-drake")],
  yeti: [f("sled"), f("igloo"), f("frost-mammoth"), f("aurora-drake")],
  doctor: [f("helicopter"), f("house"), f("clockwork-beetle"), f("clockwork-airship")],
  chef: [f("bus"), f("house"), f("clockwork-beetle"), f("clockwork-airship")],
  firefighter: [f("firetruck"), f("helicopter"), f("clockwork-beetle"), f("clockwork-airship")],
  detective: [car(), f("lighthouse"), f("clockwork-beetle"), f("clockwork-airship")],
  pilot: [f("plane"), f("helicopter"), f("observatory"), f("orbital-greenhouse")],
  inventor: [f("balloon"), f("windmill"), f("clockwork-beetle"), f("clockwork-airship")],
  archaeologist: [f("wagon"), f("tower"), f("clockwork-beetle"), f("clockwork-airship")],
  sailor: [f("ship"), f("lighthouse"), f("reef-gate"), f("orbital-greenhouse")],
  explorer: [f("balloon"), f("treehouse"), f("lantern-moth"), f("orbital-greenhouse")],
  elf: [f("wagon"), f("treehouse"), f("lantern-moth"), f("orbital-greenhouse")],
  dwarf: [f("train"), f("anvil"), f("clockwork-beetle"), f("clockwork-airship")],
  vampire: [f("broom"), f("castle"), f("sky-citadel"), f("aurora-drake")],
  mummy: [f("carpet"), f("tower"), f("sky-citadel"), f("aurora-drake")],
  "robot-dino": [f("rocket"), f("train"), f("clockwork-beetle"), f("clockwork-airship")],
  phoenix: [f("plane"), f("rocket"), f("sky-citadel"), f("aurora-drake")],
  cosmic: [f("ufo"), f("rocket"), f("observatory"), f("orbital-greenhouse")],
  piratka: [f("ship"), f("lighthouse"), f("reef-gate"), f("orbital-greenhouse")],
  kosmonautka: [f("rocket"), f("ufo"), f("observatory"), f("orbital-greenhouse")],
  dragon: [f("castle"), f("train"), f("sky-citadel"), f("aurora-drake")],
  princ: [f("castle"), f("carriage"), f("sky-citadel"), f("aurora-drake")],
  "royal-guard": [f("castle"), f("train"), f("clockwork-beetle"), f("clockwork-airship")],
  panda: [f("house"), f("bus", { ears: true }), f("ferris"), f("frost-mammoth"), f("aurora-drake")],
  ghost: [f("house", { haunted: true }), f("ship", { haunted: true }), f("ferris"), f("sky-citadel"), f("aurora-drake")],
  winter: [f("igloo"), f("sled"), f("train"), f("frost-mammoth"), f("aurora-drake")],
  "forest-spirit": [f("treehouse"), f("wagon"), f("windmill"), f("lantern-moth"), f("orbital-greenhouse")],
  veverka: [f("treehouse"), f("motorbike", { tail: true }), f("ferris"), f("lantern-moth"), f("orbital-greenhouse")],
  skritek: [f("mushroom"), f("wagon"), f("windmill"), f("lantern-moth"), f("orbital-greenhouse")],
  "amber-druid": [f("mushroom"), f("carpet"), f("fountain"), f("lantern-moth"), f("orbital-greenhouse")],
  pumpkin: [f("carriage"), f("house"), f("sky-citadel"), f("aurora-drake")],
  blacksmith: [f("anvil"), f("train"), f("clockwork-beetle"), f("clockwork-airship")],
};

export function getAvatarForms(id: string | null | undefined): AvatarForm[] | null {
  return (id && AVATAR_FORMS[id]) || null;
}

const PROFILE_VEHICLES = [f("plane"), f("ship"), f("car")];
const PROFILE_FORMS = new Map(Object.entries(AVATAR_FORMS).map(([id, forms]) => {
  const vehicles = PROFILE_VEHICLES.map((vehicle) => forms.find((form) => form.kind === vehicle.kind) ?? vehicle);
  return [id, [...vehicles, ...forms.filter((form) => !vehicles.includes(form)), ...legacyEvolutionForms(id)]];
}));

/** Fixed vehicle stops followed by the avatar's other themed forms. */
export function getProfileAvatarForms(id: string): AvatarForm[] {
  if (isEvolutionCharacter(id)) return [...themedVehicleForms(id).reverse(), ...(AVATAR_FORMS[id] ?? [])];
  return PROFILE_FORMS.get(id) ?? [...PROFILE_VEHICLES,...legacyEvolutionForms(id)];
}

/** Stabilní klíč tvaru včetně voleb (uši, ocas, strašidelná verze) pro mezipaměť sestavených modelů. */
export function formKey(form: AvatarForm): string {
  const o = form.options ?? {};
  return `${form.kind}:${o.ears ? "e" : ""}${o.tail ? "t" : ""}${o.haunted ? "h" : ""}${o.vehicleTheme ? `:${o.vehicleTheme}` : ""}${o.branch ? `:${o.branch}` : ""}${o.legacy ? `:legacy:${o.legacy.id}:${o.legacy.path}:${o.legacy.tier}` : ""}${o.cosmetics ? `:cosmetics:${JSON.stringify(o.cosmetics)}` : ""}`;
}

/** Stabilní klíč postavičky z kostek podle vlastností SVG avatara. */
export function figureKey(t: FigureTraits): string {
  return `figure:${t.id ?? ""}|${t.bg}|${t.skin}|${t.head}|${t.ears}|${t.eyes}|${t.mouth}|${t.remodel?"remodel":""}|${t.custom?JSON.stringify(t.custom):""}`;
}

/** Natočení tvaru kolem svislé osy, aby byl vidět ze tří čtvrtin. */
export const FORM_YAW: Record<FormKind, number> = {
  ...Object.fromEntries(EVOLUTION_FORM_IDS.map(kind => [kind, EVOLUTION_FORM_SPECS[kind].yaw])) as Record<EvolutionFormKind, number>,
  car: -0.55, plane: -0.55, rocket: 0.4, ufo: 0.3, ship: -0.55, submarine: -0.55, tower: 0.35, castle: 0.35, house: 0.45,
  igloo: 0.5, treehouse: 0.4, mushroom: 0.35, carriage: -0.55, anvil: -0.5, train: -0.55, helicopter: -0.55, balloon: 0.3,
  windmill: 0.3, lighthouse: 0.3, ferris: 0.25, fountain: 0.3, tractor: -0.55, broom: -0.55, carpet: -0.45,
  motorbike: -0.55, bus: -0.55, sled: -0.55, wagon: -0.55, firetruck: -0.55,
  observatory: .32, "reef-gate": .32, "sky-citadel": .48, "clockwork-beetle": -.58,
  "frost-mammoth": -.65, "lantern-moth": -.66,
  "aurora-drake": -.58, "orbital-greenhouse": .36, "clockwork-airship": -.62,
};

export const FORM_MOTION: Record<FormKind, FormMotion> = {
  ...Object.fromEntries(EVOLUTION_FORM_IDS.map(kind => [kind, EVOLUTION_FORM_SPECS[kind].motion])) as Record<EvolutionFormKind, FormMotion>,
  car: "drive", plane: "hover", rocket: "hover", ufo: "still", ship: "sail", submarine: "hover", tower: "still",
  castle: "still", house: "still", igloo: "still", treehouse: "still", mushroom: "still", carriage: "drive", anvil: "still",
  train: "drive", helicopter: "hover", balloon: "hover", windmill: "still", lighthouse: "still", ferris: "still",
  fountain: "still", tractor: "drive", broom: "hover", carpet: "hover", motorbike: "drive", bus: "drive", sled: "drive",
  wagon: "drive", firetruck: "drive",
  observatory: "still", "reef-gate": "still", "sky-citadel": "hover", "clockwork-beetle": "drive",
  "frost-mammoth": "drive", "lantern-moth": "hover",
  "aurora-drake": "hover", "orbital-greenhouse": "hover", "clockwork-airship": "hover",
};

// Higher density within the existing profile camera. Wide forms use a finer
// view scale to leave room for their moving wings, feet and tusks.
export const FORM_RESOLUTION: Partial<Record<FormKind, number>> = {
  ...Object.fromEntries(EVOLUTION_FORM_IDS.map(kind => [kind, EVOLUTION_FORM_SPECS[kind].resolution])) as Record<EvolutionFormKind, number>,
  observatory: 2.2, "reef-gate": 2.16, "sky-citadel": 2.33, "clockwork-beetle": 2.5,
  "frost-mammoth": 2.5, "lantern-moth": 3.15,
  "aurora-drake": 3.2, "orbital-greenhouse": 2.65, "clockwork-airship": 2.9,
};

export const FORM_LIFT: Partial<Record<FormKind, number>> = {
  ...Object.fromEntries(EVOLUTION_FORM_IDS.map(kind => [kind, EVOLUTION_FORM_SPECS[kind].lift])) as Record<EvolutionFormKind, number>,
  observatory: .055, "reef-gate": .05, "clockwork-beetle": .05, "lantern-moth": .16,
  "aurora-drake": .12, "orbital-greenhouse": .08, "clockwork-airship": .13,
};

const TIRE = "#1d1830", RIM = "#cfc8e4", GLASS = "#7fb8ff", DOME = "#a8dcff", LAMP = "#ffd24d", RED = "#ff5a5a";
const FLAME = "#ff8a3d", EMBER = "#d4402a", WOOD = "#8a5a3c", WOOD_DARK = "#6a4228", STONE = "#a6a2bd", STONE_DARK = "#7c7896";
const BRICK = "#b5523b", SNOW = "#eef4ff", ICE = "#c9dcf2", LEAF = "#4fb35f", LEAF_DARK = "#3a8a48", IRON = "#5d5a73";
const WATER = "#5ab8ff", WATER_DEEP = "#3a7ac0", SMOKE = "#e3e0ee", SMOKE_DARK = "#a9a5bb", WHITE = "#ffffff";
const GOLD = "#ffc933", BRASS = "#c99a3a", BLACK = "#211c33", HAT_WHITE = "#f4f1ea", DUST = "#d8c49a", DUST_DARK = "#b09a70";
const GREEN_GLOW = "#9dffb0", BLUE = "#4a8bff", PINK = "#ff9ec7", VIOLET = "#b48cff", MINT = "#3ddc97", ROPE = "#c8a46a";
const CANVAS = "#efe6cf", HUB = "#3a3550", WARM = "#ffd98a";

const MAT_OF: Record<string, Mat> = {
  [WOOD]: "wood", [WOOD_DARK]: "wood", [STONE]: "stone", [STONE_DARK]: "stone", [BRICK]: "stone",
  [IRON]: "metal", [RIM]: "metal", [GOLD]: "metal", [BRASS]: "metal", [GLASS]: "glass", [ICE]: "glass", [DOME]: "clear",
  [LEAF]: "leaf", [LEAF_DARK]: "leaf", [SNOW]: "snow", [TIRE]: "tire", [WATER]: "water", [WATER_DEEP]: "water",
};

const hash3 = (a: number, b: number, c: number) => {
  const h = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453;
  return h - Math.floor(h);
};
const mod = (a: number, n: number) => ((a % n) + n) % n;
/**
 * Klíč buňky mřížky: celočíselné souřadnice se sbalí do jednoho čísla (rychlejší Map než řetězce),
 * neceločíselné zůstanou jako řetězec, aby se nic nesloučilo.
 */
const cellKey = (x: number, y: number, z: number): number | string =>
  Number.isInteger(x) && Number.isInteger(y) && Number.isInteger(z) && Math.abs(x) < 512 && Math.abs(y) < 512 && Math.abs(z) < 512
    ? ((x + 512) * 1024 + (y + 512)) * 1024 + (z + 512)
    : `${x},${y},${z}`;
/** Jak moc se smí odstín sousedních kostiček lišit podle materiálu (lak je hladký, kámen a listí neklidné). */
const JITTER: Partial<Record<Mat, number>> = { paint: .035, glass: .03, clear: .02, metal: .05, tire: .04, water: .06 };

/** Odstín pro jednu jemnou kostičku podle materiálu: spáry prken a cihel, listí, běhoun, odlesky. */
function pattern(m: Mat | undefined, X: number, Y: number, Z: number, flat: boolean): number {
  switch (m) {
    case "wood": {
      const row = flat ? X : Y;
      const along = flat ? Z : X + Z;
      if (mod(row, 5) === 0) return .79;
      if (mod(along + Math.floor(row / 5) * 3, 10) === 0) return .88;
      return .97 + hash3(Math.floor(along / 4), row, Math.floor(Z / 2)) * .14;
    }
    case "stone": {
      const row = Math.floor(Y / 3);
      if (mod(Y, 3) === 0) return .8;
      const run = X + Z + row * 3;
      if (mod(run, 6) === 0) return .84;
      const block = hash3(row, Math.floor(run / 6), 7);
      const edge = mod(Y, 3) === 2 ? .045 : 0;
      return .88 + block * .19 + edge;
    }
    case "leaf": {
      const cluster = hash3(Math.floor(X / 3), Math.floor(Y / 3), Math.floor(Z / 3));
      return .84 + cluster * .27 + (flat && hash3(X, Y, Z) > .86 ? .11 : 0);
    }
    case "snow": return hash3(X, Y, Z) > .93 ? 1.14 : 1.02;
    case "tire": return (X + Y) & 1 ? .76 : 1;
    case "metal":
      // Kartáčovaný kov s nýty na plochách: světlý bod na křížení spár, spára o odstín tmavší.
      if (flat && mod(X, 4) === 1 && mod(Z, 4) === 1) return 1.22;
      if (!flat && mod(Y, 4) === 0 && mod(X + Z, 4) === 2) return 1.2;
      if (mod(flat ? Z : Y, 6) === 0) return .85;
      return mod(flat ? Z : Y, 2) ? .95 : 1.07;
    case "glass": {
      const d = mod(X + Y + Z, 7);
      return d === 0 ? 1.45 : d === 1 ? 1.2 : .9;
    }
    case "water": {
      // Pěna a odlesky na hladině, hloubka po stranách.
      const h = hash3(X, Y, Z);
      if (flat) return h > .9 ? 1.32 : .92 + h * .18;
      return .8 + h * .16;
    }
    case "paint": {
      const grain = hash3(Math.floor(X / 3), Math.floor(Y / 2), Math.floor(Z / 3));
      return (flat ? 1.04 : 1) * (.97 + grain * .065);
    }
    default: return 1;
  }
}

const SIDES: readonly Vec3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

type Surface = (x: number, y: number, z: number, c: Paint, p: string) => Paint | undefined | void;

export class Grid {
  cells = new Map<number | string, FormCell>();
  parts: Record<string, PartSpec> = {};
  emitters: EmitterSpec[] = [];
  lights: LightSpec[] = [];
  beams: BeamSpec[] = [];
  rings: RingSpec[] = [];
  private fines: FormCell[] = [];
  private surfaces: Surface[] = [];
  private current = "";
  private material: Mat | null = null;
  private wheels = 0;
  set(x: number, y: number, z: number, c: Paint) {
    this.cells.set(cellKey(x, y, z), { x, y, z, c, p: this.current, m: MAT_OF[c] ?? this.material ?? undefined });
  }
  has(x: number, y: number, z: number) {
    return this.cells.has(cellKey(x, y, z));
  }
  part(name: string, spec: PartSpec, draw: () => void) {
    const previous = this.current;
    this.parts[name] = spec;
    this.current = name;
    draw();
    this.current = previous;
  }
  /** Výchozí materiál kostek, které nemají vlastní (lak karoserie, …). */
  mat(m: Mat, draw: () => void) {
    const previous = this.material;
    this.material = m;
    draw();
    this.material = previous;
  }
  /** Jedna jemná kostička (poloviční velikost), která obsahuje bod (x, y, z). */
  fine(x: number, y: number, z: number, c: Paint) {
    const s = (v: number) => Math.floor(v * 2) / 2 + .25;
    this.fines.push({ x: s(x), y: s(y), z: s(z), c, p: this.current, m: MAT_OF[c] ?? this.material ?? undefined });
  }
  /** Přebarvení povrchu v jemné mřížce (pruhy, spáry dveří, nýty, emblémy). */
  surface(fn: Surface) {
    this.surfaces.push(fn);
  }
  emit(spec: EmitterSpec) {
    this.emitters.push(spec);
  }
  light(spec: LightSpec) {
    this.lights.push(spec);
  }
  beam(spec: BeamSpec) {
    this.beams.push(spec);
  }
  ring(spec: RingSpec) {
    this.rings.push(spec);
  }
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: Paint) {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.set(x, y, z, c);
  }
  /** Svislý válec (kruh v rovině XZ). */
  disc(cx: number, cz: number, r: number, y0: number, y1: number, c: Paint | ((x: number, y: number, z: number) => Paint)) {
    const ri = Math.ceil(r);
    for (let x = -ri; x <= ri; x++) for (let z = -ri; z <= ri; z++)
      if (x * x + z * z <= r * r + r * 0.6) for (let y = y0; y <= y1; y++) this.set(cx + x, y, cz + z, typeof c === "function" ? c(x, y, z) : c);
  }
  /** Mezikruží v rovině XZ (okraj kašny, zábradlí). */
  annulus(cx: number, cz: number, r0: number, r1: number, y: number, c: Paint) {
    const ri = Math.ceil(r1);
    for (let x = -ri; x <= ri; x++) for (let z = -ri; z <= ri; z++) {
      const d = Math.hypot(x, z);
      if (d >= r0 && d <= r1) this.set(cx + x, y, cz + z, c);
    }
  }
  /** Kroužek tenký jednu kostku. */
  ringY(cx: number, cz: number, r: number, y: number, c: Paint) {
    const n = Math.ceil(Math.PI * 2 * r * 2);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      this.set(cx + Math.round(Math.cos(a) * r), y, cz + Math.round(Math.sin(a) * r), c);
    }
  }
  /** Ležatý válec podél osy x (kotel lokomotivy). */
  cylinderX(x0: number, x1: number, cy: number, cz: number, r: number, c: Paint) {
    const ri = Math.ceil(r);
    for (let y = -ri; y <= ri; y++) for (let z = -ri; z <= ri; z++)
      if (y * y + z * z <= r * r + r * 0.6) for (let x = x0; x <= x1; x++) this.set(x, cy + y, cz + z, c);
  }
  /** Kužel od poloměru r dole až do špičky. */
  cone(cx: number, cz: number, r: number, y0: number, height: number, c: Paint) {
    for (let i = 0; i < height; i++) this.disc(cx, cz, r * (1 - i / height), y0 + i, y0 + i, c);
  }
  /**
   * Kolo v rovině XY (osa podél z); se `spin` se točí kolem vlastní osy. inner = výplň mezi paprsky,
   * null = průhledné paprskové kolo.
   */
  wheel(cx: number, cy: number, z0: number, z1: number, r: number, c: Paint, hub: Paint, spin?: number, spoke: Paint = RIM, inner?: Paint | null) {
    const draw = () => {
      const ri = Math.ceil(r);
      const rim = (r - .9) * (r - .9);
      for (let x = -ri; x <= ri; x++) for (let y = -ri; y <= ri; y++) {
        const d = x * x + y * y;
        if (d > r * r + r * 0.6) continue;
        // Paprsky přes střed, aby bylo otáčení vidět.
        const isSpoke = r >= 1.5 && d > 1 && (x === 0 || y === 0 || (r >= 2.5 && Math.abs(x) === Math.abs(y)));
        let paint: Paint | null = d <= 1 ? hub : isSpoke ? spoke : c;
        if (d > 1 && !isSpoke && d <= rim && r >= 2) paint = inner === undefined ? c : inner;
        if (paint) for (let z = z0; z <= z1; z++) this.set(cx + x, cy + y, z, paint);
      }
    };
    if (spin) this.part(`wheel${this.wheels++}`, { pivot: [cx, cy, (z0 + z1) / 2], anim: { kind: "spin", axis: "z", speed: spin } }, draw);
    else draw();
  }
  ellipsoid(cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, c: Paint | ((x: number, y: number, z: number) => Paint), upper = false, hollow = false) {
    const ix = Math.ceil(rx), iy = Math.ceil(ry), iz = Math.ceil(rz);
    for (let x = -ix; x <= ix; x++) for (let y = upper ? 0 : -iy; y <= iy; y++) for (let z = -iz; z <= iz; z++) {
      if ((x / (rx + .5)) ** 2 + (y / (ry + .5)) ** 2 + (z / (rz + .5)) ** 2 > 1) continue;
      if (hollow && (x / Math.max(.1, rx - .5)) ** 2 + (y / Math.max(.1, ry - .5)) ** 2 + (z / Math.max(.1, rz - .5)) ** 2 < 1) continue;
      this.set(cx + x, cy + y, cz + z, typeof c === "function" ? c(x, y, z) : c);
    }
  }
  line(a: Vec3, b: Vec3, c: Paint) {
    const steps = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2]));
    for (let i = 0; i <= steps; i++) {
      const t = steps ? i / steps : 0;
      this.set(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t), c);
    }
  }
  /** Rám z jemných kostek kolem obdélníku na stěně (okno, dveře, průzor); axis = osa kolmá ke stěně. */
  frame(a0: number, a1: number, y0: number, y1: number, at: number, axis: "x" | "z", side: number, c: Paint) {
    const face = at + side * .25;
    const put = (a: number, y: number) => (axis === "z" ? this.fine(a, y, face, c) : this.fine(face, y, a, c));
    for (let a = a0 - .75; a <= a1 + .76; a += .5) {
      put(a, y0 - .75);
      put(a, y1 + .75);
    }
    for (let y = y0 - .25; y <= y1 + .26; y += .5) {
      put(a0 - .75, y);
      put(a1 + .75, y);
    }
  }
  // Detailed forms have a closed, authored silhouette. Mark faces against
  // the solid core skipped by model() so the shell emits only its surface.
  private markInteriorFaces(shell: ReadonlyMap<number | string, FormCell>) {
    const key = cellKey;
    for (const cell of shell.values()) {
      if (cell.m === "clear") continue;
      const anim = this.parts[cell.p]?.anim;
      let mask = 0;
      for (let face = 0; face < SIDES.length; face++) {
        const [dx, dy, dz] = SIDES[face];
        if (anim?.kind === "wave" && dx) continue;
        const x = cell.x + dx / 2, y = cell.y + dy / 2, z = cell.z + dz / 2;
        if (shell.has(key(Math.floor(x * 2), Math.floor(y * 2), Math.floor(z * 2)))) continue;
        const cx = Math.floor(x + .5), cy = Math.floor(y + .5), cz = Math.floor(z + .5);
        const inside = this.cells.get(key(cx, cy, cz));
        if (inside?.p !== cell.p || inside.m === "clear") continue;
        if (this.cells.get(key(cx + Math.sign(x - cx), cy, cz))?.p !== cell.p) continue;
        if (this.cells.get(key(cx, cy + Math.sign(y - cy), cz))?.p !== cell.p) continue;
        if (this.cells.get(key(cx, cy, cz + Math.sign(z - cz)))?.p === cell.p) mask |= 1 << face;
      }
      if (mask) cell.interiorFaces = mask;
    }
  }

  /**
   * Každá kostka mřížky se rozdělí na 2 × 2 × 2 menší. Vnitřní se vynechají a na hranách a rozích
   * plných těles se odeberou vnější, takže tvary mají zkosené hrany. Každá jemná kostka dostane zapečený
   * odstín: zastínění od sousedů, světlo shora, stín pod přesahem a vzor svého materiálu.
   * Model je vycentrovaný v x a z se spodkem na y = 0; stejně se posunou osy částí, zdroje částic a světla.
   */
  model(cullInterior = false): FormModel {
    const key = cellKey;
    const solid = (x: number, y: number, z: number) => this.cells.has(key(x, y, z));
    const same = (x: number, y: number, z: number, p: string) => this.cells.get(key(x, y, z))?.p === p;
    const out = new Map<number | string, FormCell>();
    for (const v of this.cells.values()) {
      const { x, y, z, p } = v;
      let neighbours = 0;
      for (const [a, b, c] of SIDES) if (same(x + a, y + b, z + c, p)) neighbours++;
      if (neighbours === 6) continue;
      const glow = this.parts[p]?.glow;
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
        const ox = !same(x + sx, y, z, p), oy = !same(x, y + sy, z, p), oz = !same(x, y, z + sz, p);
        const open = +ox + +oy + +oz;
        if (open === 0 || (!cullInterior && open >= 2 && neighbours >= 3)) continue;
        const X = 2 * x + (sx > 0 ? 0 : -1), Y = 2 * y + (sy > 0 ? 0 : -1), Z = 2 * z + (sz > 0 ? 0 : -1);
        const jitter = glow ? .03 : JITTER[v.m ?? "plain"] ?? .07;
        let t = 1 - jitter + hash3(X, Y, Z) * jitter * 2;
        if (!glow) {
          let n = 0;
          for (const a of [0, sx]) for (const b of [0, sy]) for (const c of [0, sz]) if (solid(x + a, y + b, z + c)) n++;
          t *= 1.08 - (n - 1) * .05;
          if (oy && sy > 0) t *= 1.06;
          else if (oy && sy < 0) t *= .84;
          else {
            const ax = ox ? sx : 0, az = oz ? sz : 0;
            if (ax || az) for (let k = 1; k <= 5; k++) if (solid(x + ax, y + k, z + az)) {
              t *= .78 + k * .035;
              break;
            }
          }
          t *= pattern(v.m, X, Y, Z, oy);
        }
        out.set(key(X, Y, Z), { ...v, x: x + sx * .25, y: y + sy * .25, z: z + sz * .25, t });
      }
    }
    if (this.surfaces.length) for (const cell of out.values()) for (const fn of this.surfaces) {
      const c = fn(cell.x, cell.y, cell.z, cell.c, cell.p);
      if (c) {
        cell.c = c;
        cell.m = MAT_OF[c] ?? cell.m;
      }
    }
    for (const dot of this.fines) {
      const X = Math.round((dot.x - .25) * 2), Y = Math.round((dot.y - .25) * 2), Z = Math.round((dot.z - .25) * 2);
      out.set(key(X, Y, Z), { ...dot, t: this.parts[dot.p]?.glow ? 1 : .97 + hash3(X, Y, Z) * .06 });
    }
    if (cullInterior) this.markInteriorFaces(out);
    const shell = [...out.values()];
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, z0 = Infinity, z1 = -Infinity;
    for (const v of shell) {
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z);
    }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    y0 += .25; // spodní plocha nejnižší kostičky leží na nule
    const move = ([x, y, z]: Vec3): Vec3 => [x - cx, y - y0, z - cz];
    const parts = Object.fromEntries(Object.entries(this.parts).map(([name, spec]) => [name, {
      ...spec,
      pivot: move(spec.pivot),
      anim: spec.anim?.kind === "orbit" ? { ...spec.anim, center: move(spec.anim.center) } : spec.anim,
    }]));
    return {
      cells: shell.map((v) => ({ ...v, x: v.x - cx, y: v.y - y0, z: v.z - cz })),
      parts,
      emitters: this.emitters.map((e) => ({ ...e, at: move(e.at) })),
      lights: this.lights.map((l) => ({ ...l, at: move(l.at) })),
      beams: this.beams.map((b) => ({ ...b, at: move(b.at) })),
      rings: this.rings.map((r) => ({ ...r, at: move(r.at) })),
      cell: .5,
    };
  }
}

/** Nejvzdálenější plná kostka na paprsku od svislé osy ve výšce y (okno na kulaté věži). */
function onWall(g: Grid, a: number, y: number, cx = 0, cz = 0): Vec3 {
  for (let r = 9; r > 0; r -= .5) {
    const x = cx + Math.round(Math.cos(a) * r), z = cz + Math.round(Math.sin(a) * r);
    if (g.has(x, y, z)) return [x, y, z];
  }
  return [cx, y, cz];
}

const exhaust = (at: Vec3, dir: Vec3, dark = false): EmitterSpec => ({
  at, dir, spread: .5, rate: 7, life: 1.1, size: .45, grow: 2.8, drag: 1.3, colors: dark ? [SMOKE_DARK, "#6d6880"] : [SMOKE, SMOKE_DARK],
});
const smoke = (at: Vec3, rate = 3): EmitterSpec => ({
  at, dir: [-.8, 2.6, 0], spread: .5, rate, life: 2.4, size: .75, grow: 2.6, drag: .5, swirl: .4, colors: [SMOKE, SMOKE_DARK],
});
const fire = (at: Vec3, area: Vec3 = [0, 0, 0], rate = 14, up = 3): EmitterSpec => ({
  at, area, dir: [0, up, 0], spread: .9, rate, life: .55, size: .5, grow: .25, drag: .6, colors: [FLAME], ramp: [WHITE, LAMP, FLAME, EMBER], glow: true,
});
const dust = (at: Vec3, area: Vec3, dir: Vec3 = [-2.2, 1.2, 0]): EmitterSpec => ({
  at, area, dir, spread: 1.2, gravity: 2.5, drag: 1.5, rate: 8, life: 1, size: .5, grow: 2.2, colors: [DUST, DUST_DARK],
});
const sparkle = (at: Vec3, area: Vec3, colors: Paint[], rate = 6, swirl = 1.2): EmitterSpec => ({
  at, area, dir: [0, .6, 0], spread: .6, rate, life: 1.6, size: .24, grow: 0, colors, glow: true, swirl,
});

// Racek, ryba nebo pták, který krouží kolem středu; čelem po směru letu (−z při kladné rychlosti).
function flier(g: Grid, name: string, r: number, y: number, speed: number, phase: number, c: Paint, kind: "bird" | "fish" = "bird") {
  g.part(name, { pivot: [r, y, 0], anim: { kind: "orbit", axis: "y", center: [0, y, 0], speed, phase } }, () => {
    g.set(r, y, 0, c);
    if (kind === "bird") {
      g.set(r - 1, y, 0, c); g.set(r + 1, y, 0, c); g.set(r - 2, y + 1, 0, c); g.set(r + 2, y + 1, 0, c);
      g.fine(r, y + .25, -.75, LAMP);
    } else {
      g.set(r, y, -1, c); g.set(r, y, 1, c);
      g.fine(r + .25, y + .75, 1.75, c); g.fine(r - .25, y - .25, 1.75, c);
      g.fine(r + .25, y + .25, -1.25, BLACK);
    }
  });
}

const BUILDERS: Record<FormKind, (g: Grid, o: FormOptions, detailed: boolean) => void> = {
  ...HERO_FORM_BUILDERS,
  ...EVOLUTION_FORM_BUILDERS,
  car(g, o, detailed) {
    g.mat("paint", () => {
      g.box(-3, 15, 2, 4, 0, 6, "main");
      g.box(2, 8, 5, 6, 1, 5, "main");
      g.box(3, 7, 7, 7, 1, 5, "main");
      g.box(-4, -2, 6, 6, 0, 6, "second");
      g.box(8, 8, 5, 5, -1, 0, "main");
      g.box(8, 8, 5, 5, 6, 7, "main");
    });
    g.box(-3, 15, 1, 1, 1, 5, "dark");
    g.box(9, 9, 5, 5, 1, 5, GLASS);
    g.box(8, 8, 6, 7, 2, 4, GLASS);
    g.box(1, 1, 5, 5, 1, 5, GLASS);
    g.box(2, 2, 6, 7, 2, 4, GLASS);
    for (const z of [1, 5]) {
      g.box(3, 4, 5, 6, z, z, GLASS);
      g.box(6, 7, 5, 6, z, z, GLASS);
    }
    for (const z of [-1, 7]) g.fine(8, 5.25, z + (z < 0 ? -.25 : .25), GLASS);
    g.box(-3, -3, 5, 5, 1, 1, "dark");
    g.box(-3, -3, 5, 5, 5, 5, "dark");
    g.box(16, 16, 2, 3, 1, 5, "dark");
    g.box(16, 16, 1, 1, 0, 6, RIM);
    g.box(-4, -4, 1, 1, 0, 6, RIM);
    g.box(-4, -4, 2, 2, 2, 4, WHITE);
    for (let z = 2; z <= 4; z++) g.fine(-4.25, 2.25, z - .25, BLACK);
    g.fine(15.25, 4.75, 3.25, "accent");
    g.surface((x, y, z, c) => {
      if (x > 16 && c === "dark" && (Math.abs(y - 2.25) < .1 || Math.abs(y - 3.25) < .1)) return RIM;
      if (c !== "main") return;
      const side = z < 0 || z > 6;
      if (!side && y > 4.1 && (Math.abs(z - 2.25) < .1 || Math.abs(z - 3.75) < .1)) return "light";
      if (side && y > 1.9 && y < 4.6 && (Math.abs(x - 5.25) < .1 || Math.abs(x - 9.75) < .1)) return "dark";
      if (side && Math.abs(y - 2.75) < .1) return "second";
    });
    g.fine(7.25, 3.75, -.25, RIM);
    g.fine(7.25, 3.75, 6.25, RIM);
    if (detailed) {
      for (const z of [-.75, 6.75]) {
        g.fine(7.75, 5.25, z, "dark");
        g.fine(7.75, 5.75, z, GLASS);
        g.fine(6.75, 3.75, z, "light");
        g.fine(7.25, 3.75, z, RIM);
      }
      for (let z = .75; z <= 5.25; z += .5) {
        g.fine(16.75, 1.75, z, RIM);
        g.fine(16.75, 3.25, z, Math.round(z * 2 - .5) % 2 ? IRON : RIM);
      }
      g.fine(16.75, 3.75, 3.25, "accent");
      for (const x of [10.25, 13.75]) for (const z of [1.25, 4.75]) g.fine(x, 4.75, z, RIM);
    }
    g.surface((x, y, z, c) => {
      if (c !== "main") return;
      const side = z < 0 || z > 6;
      // Lemy nad koly, větrací štěrbiny na kapotě a tmavý práh pod dveřmi.
      for (const wx of [1, 12]) {
        const d = Math.hypot(x - wx, y - 1.1);
        if (side && y > 1.6 && d > 1.85 && d < 2.45) return "dark";
      }
      if (!side && y > 4.1 && x > 11.4 && x < 14.6 && Math.abs(z - 3) < .9 && Math.round(x * 2) & 1) return "dark";
      if (side && y < 2.4 && x > 3.4 && x < 9.6) return "dark";
    });
    for (const x of [1, 12]) for (const [z0, z1] of [[-1, 0], [6, 7]]) g.wheel(x, 1, z0, z1, 1.6, TIRE, RIM, -9);
    g.part("lights", { pivot: [16, 3, 3], glow: true, halo: 1.3 }, () => {
      g.set(16, 3, 0, LAMP);
      g.set(16, 3, 6, LAMP);
    });
    g.part("tail", { pivot: [-4, 3, 3], glow: true, twinkle: { speed: .8, low: .55 } }, () => {
      g.box(-4, -4, 3, 3, 0, 1, RED);
      g.box(-4, -4, 3, 3, 5, 6, RED);
    });
    g.part("antenna", { pivot: [3, 8, 1], anim: { kind: "swing", axis: "x", amp: .2, speed: 5 } }, () => {
      g.box(3, 3, 8, 10, 1, 1, "dark");
      g.fine(3.25, 10.75, 1.25, RED);
    });
    for (const z of [0, 6]) g.beam({ at: [16.6, 3, z], dir: [1, -.1, 0], length: 9, radius: 1.9, color: LAMP, opacity: .32, part: "lights" });
    g.light({ at: [18, 3, 3], color: LAMP, intensity: 2.5, range: 12, part: "lights" });
    g.box(-5, -5, 1, 1, 1, 1, IRON);
    g.box(-5, -5, 1, 1, 5, 5, IRON);
    g.emit(exhaust([-6, 1, 1], [-3, .6, 0]));
    g.emit(exhaust([-6, 1, 5], [-3, .6, 0]));
    g.emit(dust([1, 0, 3], [3, 0, 9]));
    if (o.ears) for (const z of [1, 5]) {
      g.set(4, 8, z, "main");
      g.set(4, 9, z, "dark");
      g.fine(4.25, 8.25, z, PINK);
    }
    if (o.tail) g.part("tailFur", { pivot: [-3, 5, 3], anim: { kind: "swing", axis: "y", amp: .35, speed: 7 } }, () => {
      g.box(-4, -3, 6, 7, 2, 4, "main");
      g.box(-6, -5, 7, 8, 2, 4, "light");
    });
  },
  plane(g, _options, detailed) {
    g.mat("paint", () => {
      g.cylinderX(-7, 7, 4, 0, 2.1, "main");
      g.cylinderX(-11, -8, 5, 0, 1.2, "main");
      g.cylinderX(8, 9, 4, 0, 2.1, "second");
      g.box(-2, 3, 2, 2, -11, 11, "main");
      g.box(-2, 3, 7, 7, -11, 11, "main");
      g.box(-11, -8, 5, 5, -4, 4, "main");
      for (const z of [-11, 11]) {
        g.box(-2, 3, 2, 2, z, z, "accent");
        g.box(-2, 3, 7, 7, z, z, "accent");
      }
      g.box(-11, -11, 5, 5, -4, 4, "accent");
    });
    for (const z of [-8, 8]) {
      g.box(-1, -1, 3, 6, z, z, WOOD);
      g.box(2, 2, 3, 6, z, z, WOOD);
      g.line([-1, 3, z], [2, 6, z], ROPE);
    }
    g.box(-6, -4, 6, 6, -1, 1, "dark");
    g.box(-3, -3, 7, 7, -1, 1, DOME);
    g.box(-5, -5, 7, 7, 0, 0, "#ffd5a8");
    g.box(-5, -5, 8, 8, 0, 0, WOOD);
    g.fine(-4.75, 7.25, -.25, GLASS);
    g.fine(-4.75, 7.25, .25, GLASS);
    g.part("scarf", { pivot: [-6, 7, 0], anim: { kind: "wave", amp: .7, speed: 9 } }, () => g.box(-9, -6, 7, 7, 1, 1, RED));
    g.part("rudder", { pivot: [-9, 7, 0], anim: { kind: "swing", axis: "y", amp: .2, speed: 1.6 } }, () => {
      g.box(-12, -9, 6, 10, 0, 0, "second");
      g.box(-12, -12, 7, 9, 0, 0, "accent");
    });
    if (detailed) {
      for (const side of [-1, 1]) {
        g.part(`aileron${side}`, { pivot: [-2.5, 7, side * 6], anim: { kind: "swing", axis: "z", amp: .15, speed: 1.6, phase: side < 0 ? 0 : Math.PI } }, () => {
          for (let z = 3.75; z <= 9.25; z += .5) {
            g.fine(-2.75, 7.25, side * z, z >= 8.75 ? "accent" : "second");
            g.fine(-2.75, 6.75, side * z, "dark");
          }
        });
        for (const x of [4.25, 5.25, 6.25, 7.25]) g.fine(x, 5.25, side * 2.75, IRON);
        g.fine(3.25, 7.75, side * 9.25, "light");
      }
    }
    g.surface((x, y, z, c) => {
      if (c !== "main") return;
      const top = y > 7 || (y > 2 && y < 2.6);
      const d = Math.hypot(x - .5, Math.abs(z) - 7.5);
      if (top && d < 1.9) return d < .9 ? "accent" : "light";
      if (Math.abs(y - 4.25) < .1 && Math.abs(z) > 2) return "second";
    });
    g.surface((x, y, z, c) => {
      if (c !== "main") return;
      // Spáry panelů na trupu a řada nýtů podél náběžné hrany křídel.
      if (Math.abs(z) < 2.6 && y > 2.6 && (Math.abs(x + 2.25) < .1 || Math.abs(x - 4.75) < .1)) return "dark";
      const wing = y > 7 || (y > 2 && y < 2.6);
      if (wing && Math.abs(x - 3.25) < .1 && Math.abs(z) > 2.6 && mod(Math.round(z * 2), 3) === 0) return RIM;
    });
    g.part("prop", { pivot: [10, 4, 0], anim: { kind: "spin", axis: "x", speed: 30 } }, () => {
      g.box(10, 10, 0, 8, 0, 0, WOOD);
      g.box(10, 10, 0, 0, 0, 0, "accent");
      g.box(10, 10, 8, 8, 0, 0, "accent");
      g.box(10, 10, 3, 5, -1, 1, "dark");
    });
    g.set(11, 4, 0, "accent");
    g.beam({ at: [10.6, 4, 0], dir: [1, 0, 0], length: .4, radius: 5, color: WHITE, opacity: .14 });
    for (const z of [-2, 2]) g.box(6, 6, 6, 6, z, z, IRON);
    for (const z of [-3, 3]) {
      g.line([2, 2, z], [3, 3, Math.sign(z)], "dark");
      g.wheel(2, 1, z, z, 1.2, TIRE, RIM);
    }
    g.box(-10, -10, 3, 4, 0, 0, "dark");
    g.part("navL", { pivot: [1, 8, -11], glow: true, twinkle: { speed: 1.5 } }, () => g.set(1, 8, -11, RED));
    g.part("navR", { pivot: [1, 8, 11], glow: true, twinkle: { speed: 1.5, phase: Math.PI } }, () => g.set(1, 8, 11, MINT));
    for (const z of [-11, 11]) g.emit({ at: [-3, 7, z], dir: [-7, 0, 0], spread: .2, rate: 10, life: .7, size: .35, grow: 1.8, drag: .5, colors: [WHITE, SMOKE] });
    for (const z of [-2, 2]) g.emit({ ...exhaust([6, 7, z], [-3, 1, 0]), rate: 4, size: .35 });
  },
  rocket(g) {
    g.mat("paint", () => {
      for (let y = 4; y <= 16; y++) g.disc(0, 0, 3, y, y, y === 9 || y === 10 ? "light" : "main");
      for (let i = 0; i < 7; i++) g.disc(0, 0, 3 * Math.cos((i / 7) * Math.PI / 2) + .2, 17 + i, 17 + i, "second");
    });
    for (const y of [4, 16]) g.disc(0, 0, 3, y, y, RIM);
    g.box(0, 0, 24, 25, 0, 0, RIM);
    g.part("tip", { pivot: [0, 26, 0], glow: true, twinkle: { speed: 2 } }, () => g.set(0, 26, 0, RED));
    g.surface((x, y, z, c, p) => {
      if (p) return;
      const a = Math.atan2(z, x);
      if (c === "main" && (Math.abs(y - 5.25) < .1 || Math.abs(y - 14.75) < .1) && Math.round(a / (Math.PI / 8)) & 1) return RIM;
      if (c === "light" && Math.round(a / (Math.PI / 4)) & 1) return "accent";
    });
    g.part("windows", { pivot: [0, 10, 3], glow: true, twinkle: { speed: .6, low: .6 } }, () => {
      g.set(0, 13, 3, GLASS);
      g.set(0, 6, 3, GLASS);
    });
    g.frame(0, 0, 13, 13, 3, "z", 1, RIM);
    g.frame(0, 0, 6, 6, 3, "z", 1, RIM);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 0; i < 4; i++)
      g.box(dx * (3 + i), dx * (3 + i), 1, 8 - i * 2, dz * (3 + i), dz * (3 + i), i === 3 ? "light" : "accent");
    g.disc(0, 0, 1.6, 3, 3, IRON);
    g.disc(0, 0, 2.1, 2, 2, IRON);
    g.disc(0, 0, 2.6, 1, 1, IRON);
    g.part("flame", { pivot: [0, 1, 0], anim: { kind: "flicker", speed: 22 }, glow: true, halo: 1.8 }, () => {
      g.disc(0, 0, 1.1, 0, 2, FLAME);
      g.disc(0, 0, .6, -1, -1, LAMP);
      g.set(0, -2, 0, WHITE);
    });
    g.beam({ at: [0, -.5, 0], dir: [0, -1, 0], length: 7, radius: 2.3, color: FLAME, opacity: .6, part: "flame", pulse: 18 });
    g.light({ at: [0, -2, 0], color: FLAME, intensity: 5, range: 14, part: "flame" });
    g.emit({ at: [0, -2, 0], dir: [0, -8, 0], spread: 1.8, rate: 36, life: .4, size: .65, grow: .2, colors: [FLAME], ramp: [WHITE, LAMP, FLAME, EMBER], glow: true });
    g.emit({ at: [0, -5, 0], area: [3, 0, 3], dir: [0, -.4, 0], spread: 3.5, drag: 1.2, rate: 8, life: 1.8, size: .8, grow: 2.6, colors: [SMOKE, SMOKE_DARK] });
    g.ring({ at: [0, -2, 0], color: FLAME, from: 1, to: 7, period: .9, count: 2, opacity: .4 });
  },
  ufo(g) {
    g.disc(0, 0, 9, 0, 0, (x, _y, z) => {
      const r = Math.hypot(x, z);
      const spoke = r > 1.5 && r < 5.5 && Math.abs(mod(Math.atan2(z, x), Math.PI / 3) - Math.PI / 6) > Math.PI / 6 - .22;
      return Math.abs(r - 4.5) < .7 || spoke || r < 1.2 ? "#c8d86a" : hash3(x, 0, z) > .8 ? LEAF_DARK : LEAF;
    });
    const bob = { amp: .6, speed: 1.6 };
    g.part("saucer", { pivot: [0, 11, 0], bob }, () => {
      g.mat("paint", () => {
        g.disc(0, 0, 4, 8, 8, "dark");
        g.disc(0, 0, 7, 9, 9, "dark");
        g.disc(0, 0, 9.5, 10, 10, "second");
        g.disc(0, 0, 10.5, 11, 11, "second");
        g.disc(0, 0, 9, 12, 12, "main");
        g.disc(0, 0, 6.5, 13, 13, "main");
      });
      g.ellipsoid(0, 14, 0, 4, 4, 4, DOME, true, true);
      g.box(0, 0, 14, 15, 0, 0, "#7ec44a");
      g.ellipsoid(0, 16, 0, 1, 1, 1, "#9be15d");
      for (const sx of [-1, 1]) {
        g.fine(sx * .75, 16.25, 1.25, "#16132b");
        g.fine(sx * .75, 17.75, .25, "#9be15d");
        g.fine(sx * 1.25, 18.25, .25, LAMP);
      }
      g.box(-1, 1, 14, 14, 2, 2, IRON);
      g.fine(-.25, 14.75, 2.25, RED);
      g.fine(.75, 14.75, 2.25, MINT);
      g.box(0, 0, 19, 20, 0, 0, RIM);
    });
    g.surface((x, y, z, c, p) => {
      if (p !== "saucer") return;
      if (c === "second" && Math.abs(mod(Math.atan2(z, x), Math.PI / 6)) < .09) return "dark";
      if (c === "main" && y > 12.9 && Math.abs(Math.hypot(x, z) - 5) < .3) return RIM;
    });
    g.part("beacon", { pivot: [0, 21, 0], glow: true, twinkle: { speed: 3 }, bob }, () => g.set(0, 21, 0, RED));
    g.part("lights", { pivot: [0, 11, 0], glow: true, anim: { kind: "blink", speed: 5 }, bob, halo: .8 }, () => {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        g.set(Math.round(Math.cos(a) * 10), 11, Math.round(Math.sin(a) * 10), i % 3 === 0 ? LAMP : i % 3 === 1 ? "accent" : GREEN_GLOW);
      }
    });
    g.part("tractor", { pivot: [0, 7, 0], glow: true, anim: { kind: "flicker", speed: 7 }, bob }, () => g.disc(0, 0, 2, 7, 7, GREEN_GLOW));
    g.beam({ at: [0, 7, 0], dir: [0, -1, 0], length: 7, radius: 4.2, color: GREEN_GLOW, opacity: .36, part: "tractor", pulse: 3 });
    g.light({ at: [0, 5, 0], color: GREEN_GLOW, intensity: 3, range: 12, part: "tractor" });
    g.part("cow", { pivot: [0, 3, 0], anim: { kind: "float", amp: 1, speed: 1.4 } }, () => {
      g.box(-2, 1, 3, 4, -1, 1, WHITE);
      g.set(-1, 4, 1, BLACK); g.set(0, 3, -1, BLACK); g.set(1, 4, -1, BLACK); g.set(-2, 3, 1, BLACK);
      g.box(2, 3, 4, 5, -1, 1, WHITE);
      g.box(4, 4, 4, 4, -1, 1, "#ffb3c0");
      g.fine(3.25, 5.25, -1.25, BLACK); g.fine(3.25, 5.25, 1.25, BLACK);
      g.fine(2.25, 5.75, -1.25, HAT_WHITE); g.fine(2.25, 5.75, 1.25, HAT_WHITE);
      for (const x of [-2, 1]) for (const z of [-1, 1]) {
        g.set(x, 2, z, WHITE);
        g.fine(x, 1.75, z, BLACK);
      }
      g.line([-3, 4, 0], [-3, 2, 0], WHITE);
    });
    g.emit({ at: [0, 1, 0], area: [6, 0, 6], dir: [0, 3, 0], spread: .4, swirl: 2, rate: 16, life: 2, size: .3, grow: .3, colors: [GREEN_GLOW, WHITE, LAMP], glow: true });
    g.ring({ at: [0, .6, 0], color: GREEN_GLOW, from: 1, to: 5.5, period: 1.4, count: 3, opacity: .5 });
  },
  ship(g, o, detailed) {
    const sail: Paint = o.haunted ? "dark" : "light";
    const glowC: Paint = o.haunted ? GREEN_GLOW : WARM;
    // Trup z prken: dřevěný vzor kreslí spáry mezi řadami i v barvách postavy.
    g.mat("wood", () => {
      for (let y = 0; y <= 5; y++) {
        const w = Math.min(5, 1 + y);
        g.box(-10 + Math.max(0, 3 - y), 10 - Math.max(0, 5 - y), y, y, -w, w, y < 2 ? "dark" : y === 2 ? "second" : y === 5 ? WOOD : "main");
      }
    });
    g.surface((_x, y, _z, c, p) => {
      if (!p && c === "main" && Math.abs(y - 4.25) < .1) return "accent";
    });
    g.line([10, 6, 0], [14, 8, 0], WOOD);
    g.box(11, 11, 4, 5, 0, 0, "accent");
    g.fine(11.75, 5.25, 0, GOLD);
    g.box(-10, -6, 6, 8, -4, 4, "second");
    g.box(-11, -5, 9, 9, -5, 5, WOOD);
    for (let x = -11; x <= -5; x += 2) for (const z of [-5, 5]) g.set(x, 10, z, WOOD);
    g.box(7, 9, 6, 6, -3, 3, "second");
    for (const x of [-3, 1, 5]) for (const s of [-1, 1]) {
      g.set(x, 4, s * 5, "dark");
      g.set(x, 4, s * 6, IRON);
      if (detailed) {
        const z = s * 6.75;
        for (const dx of [-.25, .25]) for (const dy of [-.25, .25]) g.fine(x + dx, 4 + dy, z, glowC);
        g.fine(x - .25, 4.75, z, BRASS);
        g.fine(x + .25, 4.75, z, BRASS);
        g.fine(x - .25, 3.25, z, BRASS);
        g.fine(x + .25, 3.25, z, BRASS);
      }
    }
    for (let x = -5; x <= 9; x += 2) for (const s of [-1, 1]) g.set(x, 6, s * 5, WOOD);
    for (const s of [-1, 1]) g.box(-5, 9, 7, 7, s * 5, s * 5, WOOD);
    if (detailed) for (const side of [-1, 1]) for (const x of [-4, 3, 8]) {
      g.fine(x - .25, 7.75, side * 5.25, BRASS);
      g.fine(x + .25, 7.75, side * 5.25, BRASS);
    }
    g.box(0, 0, 6, 20, 0, 0, WOOD);
    g.disc(0, 0, 1.6, 17, 17, WOOD);
    g.ringY(0, 0, 1.6, 18, WOOD);
    g.line([0, 20, 0], [13, 8, 0], ROPE);
    for (const s of [-1, 1]) g.line([-1, 16, 0], [-1, 7, s * 5], ROPE);
    g.part("sail", { pivot: [1, 12, 0], anim: { kind: "swing", axis: "y", amp: .12, speed: 1.4 } }, () => {
      g.box(1, 1, 16, 16, -6, 6, WOOD);
      g.box(1, 1, 8, 8, -6, 6, WOOD);
      for (let y = 9; y <= 15; y++) for (let z = -5; z <= 5; z++) {
        if (o.haunted && hash3(y, z, 3) > .82) continue;
        const b = Math.round(1.6 * Math.cos((z / 5.6) * Math.PI / 2) * Math.sin(((y - 8) / 8) * Math.PI));
        for (let x = 1; x <= 1 + b; x++) g.set(x, y, z, sail);
      }
    });
    g.part("jib", { pivot: [4, 8, 0], anim: { kind: "swing", axis: "y", amp: .14, speed: 1.4, phase: 1 } }, () => {
      for (let x = 4; x <= 11; x++) for (let y = 7; y <= 7 + Math.floor((11 - x) * 1.15); y++) g.set(x, y, 0, sail);
    });
    g.box(-7, -7, 10, 17, 0, 0, WOOD);
    g.part("mizzen", { pivot: [-6, 13, 0], anim: { kind: "swing", axis: "y", amp: .12, speed: 1.4, phase: 2 } }, () => {
      g.box(-6, -6, 16, 16, -3, 3, WOOD);
      g.box(-6, -6, 11, 15, -3, 3, sail);
    });
    g.surface((x, y, z, c, p) => {
      if (p !== "sail" || c !== sail) return;
      const d = Math.hypot(y - 12, z);
      if (d < .8) return "accent";
      if (d > 1.7 && d < 2.6) return o.haunted ? WHITE : "second";
    });
    g.part("flag", { pivot: [0, 19, 0], anim: { kind: "wave", amp: .7, speed: 6 } }, () => {
      g.box(-4, -1, 19, 20, 0, 0, o.haunted ? BLACK : "accent");
      g.fine(-2.25, 19.75, .25, WHITE);
    });
    g.box(7, 7, 2, 4, 5, 5, IRON);
    g.box(6, 8, 2, 2, 5, 5, IRON);
    g.wheel(-8, 7, 5, 5, 1.3, RED, "dark", undefined, WHITE);
    g.set(-5, 6, 0, WOOD);
    g.part("helm", { pivot: [-5, 8, 0], anim: { kind: "swing", axis: "z", amp: .6, speed: .9 } }, () => g.wheel(-5, 8, 0, 0, 1.6, WOOD, GOLD, undefined, WOOD, null));
    g.part("cabin", { pivot: [-10, 7, 0], glow: true, twinkle: { speed: o.haunted ? 3 : .5, low: .55 } }, () => {
      for (const z of [-3, -2, 2, 3]) g.set(-10, 7, z, glowC);
    });
    g.part("lanterns", { pivot: [-11, 11, 0], glow: true, anim: { kind: "swing", axis: "x", amp: .2, speed: 2 }, halo: 1.3 }, () => {
      g.set(-11, 11, -4, glowC);
      g.set(-11, 11, 4, glowC);
    });
    g.light({ at: [-12, 11, 0], color: glowC, intensity: 2.5, range: 12, part: "lanterns" });
    flier(g, "gull", 9, 21, .7, 0, WHITE);
    g.emit({ at: [12, 1, 0], area: [0, 0, 3], dir: [2, 4, 0], spread: 2, gravity: 14, rate: 10, life: .7, size: .4, grow: .6, colors: [WHITE, "#bfe6ff"] });
    g.emit({ at: [-2, 1, 0], area: [18, 0, 11], dir: [-1.5, .8, 0], spread: .6, gravity: 4, rate: 10, life: .8, size: .35, grow: 1, colors: [WHITE, "#d8f0ff"] });
    g.ring({ at: [0, .5, 0], color: "#bfe6ff", from: 9, to: 15, period: 2.4, count: 2, opacity: .35 });
    if (o.haunted) {
      g.emit({ at: [0, 10, 0], area: [18, 10, 10], dir: [0, .7, 0], spread: .5, swirl: .8, rate: 6, life: 2, size: .3, grow: .5, colors: [GREEN_GLOW, WHITE], glow: true });
      g.emit({ at: [0, 1, 0], area: [22, 0, 12], dir: [0, .3, 0], spread: .4, drag: 1, rate: 5, life: 3, size: .7, grow: 2.4, colors: ["#8fa89a", SMOKE_DARK] });
    }
  },
  submarine(g) {
    g.mat("paint", () => {
      g.cylinderX(-7, 6, 5, 0, 3.2, "main");
      g.ellipsoid(7, 5, 0, 3, 3, 3, "main");
      g.ellipsoid(-8, 5, 0, 3, 2, 2, "main");
      g.cylinderX(-12, -10, 5, 0, 1.3, "main");
      g.box(-3, 2, 9, 12, -1, 1, "second");
      g.box(3, 3, 9, 11, -1, 1, "second");
      g.box(-1, 1, 11, 11, -3, 3, "second");
      g.box(-12, -10, 5, 5, -5, 5, "accent");
      g.box(-12, -10, 1, 9, 0, 0, "accent");
    });
    g.surface((x, y, z, c, p) => {
      if (c !== "main" || p) return;
      if (y < 3.6) return "second";
      if (Math.abs(x + 3.75) < .1 || Math.abs(x - 3.25) < .1) return "dark";
      if (Math.abs(y - 4.25) < .1 && Math.round(x * 2) % 3 === 0) return RIM;
    });
    g.box(-3, 2, 13, 13, -1, -1, IRON);
    g.box(-3, 2, 13, 13, 1, 1, IRON);
    g.part("portholes", { pivot: [0, 6, 0], glow: true, twinkle: { speed: .7, chase: true, low: .55 } }, () => {
      for (const x of [-6, -2, 2]) for (const s of [-1, 1]) g.set(x, 6, s * 3, WARM);
    });
    for (const x of [-6, -2, 2]) for (const s of [-1, 1]) g.frame(x, x, 6, 6, s * 3, "z", s, RIM);
    g.part("bridge", { pivot: [3, 11, 0], glow: true }, () => g.box(3, 3, 11, 11, -1, 1, GLASS));
    g.part("periscope", { pivot: [1, 14, 0], anim: { kind: "swing", axis: "y", amp: .9, speed: .9 } }, () => {
      g.box(1, 1, 13, 16, 0, 0, IRON);
      g.box(2, 3, 16, 16, 0, 0, IRON);
      g.fine(3.75, 16.25, 0, GLASS);
    });
    g.set(-5, 9, 0, RIM);
    g.fine(-5, 9.75, 0, IRON);
    for (let a = 0; a < 20; a++) {
      const t = (a / 20) * Math.PI * 2;
      g.set(-13, 5 + Math.round(Math.sin(t) * 3), Math.round(Math.cos(t) * 3), IRON);
    }
    g.part("prop", { pivot: [-13, 5, 0], anim: { kind: "spin", axis: "x", speed: 14 } }, () => {
      g.box(-13, -13, 3, 7, 0, 0, RIM);
      g.box(-13, -13, 5, 5, -2, 2, RIM);
      g.set(-13, 5, 0, "accent");
    });
    g.set(8, 8, 0, IRON);
    g.part("search", { pivot: [9, 8, 0], glow: true, halo: 1.4 }, () => g.set(9, 8, 0, LAMP));
    g.beam({ at: [9.6, 8, 0], dir: [1, -.25, 0], length: 11, radius: 2.4, color: LAMP, opacity: .3, part: "search" });
    g.light({ at: [11, 8, 0], color: LAMP, intensity: 3, range: 14, part: "search" });
    flier(g, "fish0", 12, 11, .9, 0, "accent", "fish");
    flier(g, "fish1", 13, 3, -.6, 2.4, "light", "fish");
    g.emit({ at: [-14, 5, 0], area: [0, 3, 3], dir: [-1, 3, 0], spread: .8, swirl: .8, rate: 9, life: 1.8, size: .35, grow: 1.4, colors: ["#bfe6ff", WHITE] });
    g.emit({ at: [0, 14, 0], area: [14, 0, 4], dir: [0, 2.4, 0], spread: .5, swirl: 1.2, rate: 4, life: 2.2, size: .28, grow: 1.2, colors: ["#bfe6ff", WHITE] });
  },
  tower(g) {
    g.disc(0, 0, 5.4, 0, 1, STONE_DARK);
    g.box(-2, 2, 0, 0, 5, 6, STONE);
    g.box(-1, 1, 1, 1, 5, 5, STONE);
    g.disc(0, 0, 4, 2, 16, STONE);
    g.disc(0, 0, 4.4, 6, 6, STONE_DARK);
    g.disc(0, 0, 5.6, 11, 11, STONE_DARK);
    g.ringY(0, 0, 5.4, 12, IRON);
    g.mat("paint", () => {
      g.disc(0, 0, 5.8, 17, 17, "main");
      for (let i = 0; i < 9; i++) g.disc(Math.round((i * i) / 40), 0, 5.2 * (1 - i / 9) + .3, 18 + i, 18 + i, "main");
      g.disc(0, 0, 5.8, 17, 17, "second");
    });
    g.surface((x, y, z, c, p) => {
      if (p) return;
      if (c === "main" && y > 17.5 && hash3(Math.floor(x * 2), Math.floor(y * 2), Math.floor(z * 2)) > .92) return LAMP;
      if (c === STONE && x < -2.4 && y < 11 && hash3(Math.floor(x), Math.floor(y * 2), Math.floor(z)) > .45) return LEAF;
    });
    g.box(-1, 1, 2, 5, 4, 4, WOOD);
    g.set(0, 6, 4, WOOD);
    g.frame(-1, 1, 2, 6, 4, "z", 1, STONE_DARK);
    g.fine(.75, 3.75, 4.25, GOLD);
    const windows = [0, 1, 2, 3, 4, 5].map((i) => onWall(g, 2.6 + i * 1.15, 4 + i * 2 + (i > 2 ? 2 : 0)));
    const runes = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => onWall(g, (i / 8) * Math.PI * 2 + .3, 3));
    g.part("windows", { pivot: [0, 9, 0], glow: true, twinkle: { speed: .5, chase: true, low: .6 } }, () => {
      for (const [x, y, z] of windows) {
        g.set(x, y, z, LAMP);
        g.set(x, y + 1, z, LAMP);
      }
    });
    g.part("runes", { pivot: [0, 3, 0], glow: true, twinkle: { speed: 1.2, chase: true, low: .25 } }, () => {
      for (const [x, y, z] of runes) g.set(x, y, z, "accent");
    });
    g.line([3, 12, 3], [5, 14, 5], IRON);
    g.fine(5.25, 14.75, 5.25, GLASS);
    const orbColors: Paint[] = [VIOLET, LAMP, "accent"];
    orbColors.forEach((c, i) => g.part(`orb${i}`, {
      pivot: [7, 8 + i * 6, 0], glow: true, halo: 1.4,
      anim: { kind: "orbit", axis: "y", center: [0, 8 + i * 6, 0], speed: .8 + i * .25, phase: i * 2.1 },
      bob: { amp: .8, speed: 2 + i },
    }, () => g.set(7, 8 + i * 6, 0, c)));
    g.part("star", { pivot: [2, 28, 0], anim: { kind: "spin", axis: "y", speed: 2.5 }, glow: true, halo: 1.6 }, () => {
      g.box(2, 2, 27, 29, 0, 0, LAMP);
      g.box(1, 3, 28, 28, 0, 0, LAMP);
      g.box(2, 2, 28, 28, -1, 1, LAMP);
    });
    g.light({ at: [2, 28, 0], color: LAMP, intensity: 2.5, range: 14, part: "star" });
    g.light({ at: [0, 4, 7], color: WARM, intensity: 1.5, range: 8 });
    g.emit(sparkle([0, 14, 0], [12, 16, 12], [LAMP, VIOLET, WHITE, "accent"], 10, 1.6));
  },
  castle(g) {
    g.box(-9, 9, 0, 0, -7, 7, STONE_DARK);
    g.box(-8, 8, 1, 8, -6, 6, STONE);
    for (let x = -8; x <= 8; x += 2) for (const z of [-6, 6]) g.set(x, 9, z, STONE);
    for (let z = -6; z <= 6; z += 2) for (const x of [-8, 8]) g.set(x, 9, z, STONE);
    const towers: [number, number][] = [[-8, -6], [8, -6], [-8, 6], [8, 6]];
    towers.forEach(([x, z], i) => {
      g.disc(x, z, 2.4, 0, 13, STONE_DARK);
      g.disc(x, z, 2.9, 13, 13, STONE);
      g.mat("paint", () => g.cone(x, z, 3.2, 14, 6, "main"));
      g.box(x, x, 20, 22, z, z, IRON);
      g.part(`flag${i}`, { pivot: [x, 22, z], anim: { kind: "wave", amp: .6, speed: 6 + i } }, () => g.box(x + 1, x + 3, 21, 22, z, z, "accent"));
      const sx = Math.sign(x), sz = Math.sign(z);
      for (const y of [6, 10]) {
        g.set(x + sx * 2, y, z, "dark");
        g.set(x, y, z + sz * 2, "dark");
      }
    });
    g.box(-3, 3, 9, 14, -3, 3, STONE);
    g.box(-4, 4, 15, 15, -4, 4, STONE_DARK);
    g.mat("paint", () => g.cone(0, 0, 4.4, 16, 6, "main"));
    g.box(0, 0, 22, 24, 0, 0, IRON);
    g.part("banner", { pivot: [0, 24, 0], anim: { kind: "wave", amp: .8, speed: 5 } }, () => g.box(1, 4, 23, 24, 0, 0, LAMP));
    g.part("windows", { pivot: [0, 6, 0], glow: true, twinkle: { speed: .4, chase: true, low: .6 } }, () => {
      for (const x of [-5, 5]) g.box(x, x, 5, 6, 6, 6, WARM);
      for (const z of [-3, 3]) g.box(8, 8, 5, 6, z, z, WARM);
      g.box(-1, 1, 11, 12, 3, 3, WARM);
      g.box(3, 3, 11, 12, -1, 1, WARM);
    });
    for (const x of [-5, 5]) g.frame(x, x, 5, 6, 6, "z", 1, STONE_DARK);
    g.box(-2, 2, 1, 5, 6, 6, "dark");
    g.box(-1, 1, 6, 6, 6, 6, "dark");
    g.part("portcullis", { pivot: [0, 3, 7], anim: { kind: "float", amp: .6, speed: .7 } }, () => {
      for (let x = -2; x <= 2; x++) for (let y = 1; y <= 5; y++) if (x % 2 === 0 || y % 2 === 1) g.set(x, y, 7, IRON);
    });
    g.box(-2, 2, 0, 0, 8, 11, WOOD);
    g.line([-2, 6, 7], [-2, 1, 11], IRON);
    g.line([2, 6, 7], [2, 1, 11], IRON);
    g.box(-9, -3, 0, 0, 8, 10, WATER);
    g.box(3, 9, 0, 0, 8, 10, WATER);
    for (const [i, x] of [-4, 4].entries()) {
      g.box(x, x, 1, 4, 7, 7, WOOD);
      g.set(x, 5, 7, IRON);
      g.part(`torch${i}`, { pivot: [x, 6, 7], glow: true, anim: { kind: "flicker", speed: 14 + i * 3 }, halo: 1.4 }, () => g.set(x, 6, 7, FLAME));
      g.emit(fire([x, 6.8, 7], [.4, 0, .4], 8, 2.4));
    }
    g.light({ at: [0, 6, 9], color: FLAME, intensity: 2.5, range: 10, part: "torch0" });
    g.emit(sparkle([0, 8, 0], [20, 10, 16], ["#d9ff7a", LAMP], 4, .6));
  },
  house(g, o) {
    const wall: Paint = o.haunted ? "second" : "light";
    const roof: Paint = o.haunted ? "dark" : "main";
    const win: Paint = o.haunted ? GREEN_GLOW : WARM;
    g.box(-7, 7, 0, 0, -6, 6, STONE_DARK);
    g.box(-6, 6, 1, 7, -5, 5, wall);
    for (const x of [-6, 6]) for (const z of [-5, 5]) g.box(x, x, 1, 7, z, z, WOOD);
    for (const z of [-5, 5]) g.box(-6, 6, 7, 7, z, z, WOOD);
    for (const x of [-6, 6]) g.box(x, x, 7, 7, -5, 5, WOOD);
    g.box(-6, 6, 5, 5, 5, 5, WOOD);
    g.mat("paint", () => {
      for (let i = 0; i <= 6; i++) g.box(-7, 7, 8 + i, 8 + i, -6 + i, 6 - i, roof);
      for (const z of [-6, 6]) g.box(-7, 7, 8, 8, z, z, "accent");
      g.box(-7, 7, 14, 14, 0, 0, "second");
    });
    g.box(3, 4, 10, 16, -3, -2, BRICK);
    g.box(2, 5, 17, 17, -4, -1, STONE_DARK);
    g.part("door", { pivot: [-1, 1, 5], anim: { kind: "swing", axis: "y", amp: o.haunted ? .5 : .06, speed: o.haunted ? 2 : .8 } }, () => {
      g.box(-1, 1, 1, 4, 5, 5, WOOD);
      g.fine(.75, 2.75, 5.25, GOLD);
    });
    g.mat("paint", () => g.box(-2, 2, 5, 5, 6, 6, "accent"));
    g.box(-2, 2, 0, 0, 7, 7, STONE);
    g.part("windows", { pivot: [0, 3, 0], glow: true, twinkle: { speed: o.haunted ? 6 : .5, low: o.haunted ? .2 : .7 } }, () => {
      for (const x of [-4, 4]) g.box(x - 1, x, 3, 4, 5, 5, win);
      for (const z of [-2, 2]) {
        g.box(6, 6, 3, 4, z - 1, z, win);
        g.box(-6, -6, 3, 4, z - 1, z, win);
      }
    });
    for (const x of [-4, 4]) {
      for (const y of [2.75, 3.25, 3.75, 4.25]) g.fine(x - .25, y, 5.25, WOOD);
      for (const sx of [x - 1.25, x - .75, x + .25]) g.fine(sx, 3.75, 5.25, WOOD);
      g.box(x - 2, x - 2, 3, 4, 6, 6, "second");
      g.box(x + 1, x + 1, 3, 4, 6, 6, "second");
      g.box(x - 1, x, 2, 2, 6, 6, WOOD);
      if (o.haunted) for (let k = 0; k < 4; k++) g.fine(x - 1.25 + k * .5, 4.25 - k * .5, 5.75, WOOD);
      else [RED, LAMP, PINK, "accent"].forEach((c, k) => {
        g.fine(x - 1.25 + k * .5, 2.75, 6 + (k & 1 ? .25 : -.25), c as Paint);
        g.fine(x - 1.25 + k * .5, 2.75, 6 + (k & 1 ? -.25 : .25), LEAF);
      });
    }
    g.ellipsoid(-6, 1, 8, 1, 1, 1, LEAF);
    g.ellipsoid(6, 1, 8, 1, 1, 1, LEAF);
    g.box(-5, -5, 1, 5, 9, 9, IRON);
    g.part("lamp", { pivot: [-5, 6, 9], glow: true, halo: 1.5, twinkle: { speed: o.haunted ? 7 : .3, low: o.haunted ? .1 : .85 } }, () => g.set(-5, 6, 9, o.haunted ? GREEN_GLOW : LAMP));
    g.light({ at: [-5, 6, 9], color: o.haunted ? GREEN_GLOW : LAMP, intensity: 2, range: 10, part: "lamp" });
    g.light({ at: [0, 4, 8], color: win, intensity: 1.2, range: 8, part: "windows" });
    g.emit(smoke([3.5, 18.5, -2.5]));
    if (o.haunted) {
      g.part("ghost", { pivot: [-9, 12, 2], anim: { kind: "float", amp: 1.4, speed: 2 } }, () => {
        g.box(-10, -8, 11, 14, 2, 3, WHITE);
        g.box(-10, -10, 10, 10, 2, 3, WHITE);
        g.box(-8, -8, 10, 10, 2, 3, WHITE);
        g.set(-10, 13, 4, "dark");
        g.set(-8, 13, 4, "dark");
        g.fine(-9, 11.75, 4.25, "dark");
      });
      flier(g, "bat0", 10, 16, 1.4, 0, BLACK);
      flier(g, "bat1", 8, 19, -1.1, 2, BLACK);
      g.emit({ at: [0, 1, 0], area: [18, 0, 16], dir: [0, .3, 0], spread: .4, drag: 1, rate: 5, life: 3, size: .7, grow: 2.4, colors: ["#8fa89a", SMOKE_DARK] });
    }
  },
  igloo(g) {
    g.disc(0, 0, 11, 0, 0, SNOW);
    g.ellipsoid(0, 1, 0, 8, 8, 8, (x, y, z) => ((y % 3 === 0 || (x + z + (y % 6 < 3 ? 0 : 2)) % 4 === 0) ? ICE : SNOW), true);
    for (let z = 6; z <= 11; z++) for (let x = -4; x <= 4; x++) for (let y = 0; y <= 4; y++)
      if (x * x + y * y <= 17) g.set(x, 1 + y, z, (z + y) % 3 === 0 ? ICE : SNOW);
    g.part("door", { pivot: [0, 2, 11], glow: true, twinkle: { speed: .4, low: .75 }, halo: 1.6 }, () => {
      for (let x = -2; x <= 2; x++) for (let y = 0; y <= 3; y++) if (x * x + y * y <= 6) g.set(x, 1 + y, 11, "#ffb347");
    });
    g.part("window", { pivot: [-8, 3, 0], glow: true, twinkle: { speed: .3, low: .8 } }, () => g.box(-8, -8, 2, 3, -1, 0, "#ffb347"));
    g.frame(-1, 0, 2, 3, -8, "x", -1, ICE);
    g.box(3, 3, 9, 11, -2, -2, IRON);
    g.box(0, 0, 10, 14, 0, 0, WOOD);
    g.part("flag", { pivot: [0, 14, 0], anim: { kind: "wave", amp: .7, speed: 6 } }, () => {
      g.box(1, 3, 13, 14, 0, 0, "main");
      g.box(1, 2, 12, 12, 0, 0, "second");
    });
    g.ellipsoid(-8, 3, 7, 2, 2, 2, SNOW);
    g.ellipsoid(-8, 6, 7, 1, 1, 1, SNOW);
    g.ellipsoid(-8, 8, 7, 1, 1, 1, SNOW);
    g.fine(-8.25, 8.25, 8.25, BLACK);
    g.fine(-7.75, 8.25, 8.25, BLACK);
    g.fine(-8, 7.75, 8.75, FLAME);
    g.fine(-8, 7.75, 9.25, FLAME);
    for (const y of [5.75, 6.25, 4.25]) g.fine(-8, y, 8.25, BLACK);
    g.box(-8, -8, 9, 10, 7, 7, BLACK);
    g.box(-9, -7, 9, 9, 6, 8, BLACK);
    for (const [x, z] of [[-9, 7], [-7, 7], [-8, 6], [-8, 8]]) g.set(x, 7, z, RED);
    g.set(-7, 6, 8, RED);
    g.line([-9, 6, 7], [-11, 8, 7], WOOD);
    g.line([-7, 6, 7], [-5, 8, 7], WOOD);
    g.part("aurora", { pivot: [0, 17, -8], glow: true, anim: { kind: "wave", amp: .8, speed: 2, axis: "y" }, halo: 1.2, twinkle: { speed: .7, chase: true, low: .45 } }, () => {
      for (let x = -10; x <= 10; x++) {
        const y = 16 + Math.round(Math.sin(x * .45) * 1.2);
        g.set(x, y, -8, mod(x, 3) === 0 ? VIOLET : MINT);
        g.set(x, y + 1, -8, GREEN_GLOW);
      }
    });
    g.light({ at: [0, 3, 13], color: "#ffb347", intensity: 2, range: 10, part: "door" });
    g.emit({ at: [0, 20, 0], area: [22, 1, 22], dir: [.4, -2, 0], spread: .4, swirl: .4, rate: 12, life: 4.5, size: .3, grow: .8, colors: [WHITE, SNOW] });
    g.emit(smoke([3, 12.5, -2], 1.5));
  },
  treehouse(g) {
    g.disc(0, 0, 8, 0, 0, (x, _y, z) => (hash3(x, 2, z) > .8 ? LEAF_DARK : LEAF));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + .4;
      g.line([Math.round(Math.cos(a) * 1.5), 2, Math.round(Math.sin(a) * 1.5)], [Math.round(Math.cos(a) * 4), 1, Math.round(Math.sin(a) * 4)], WOOD_DARK);
    }
    g.disc(0, 0, 1.6, 1, 17, WOOD_DARK);
    g.line([0, 14, 0], [6, 17, 3], WOOD_DARK);
    g.line([0, 15, 0], [-6, 18, -2], WOOD_DARK);
    g.line([0, 13, 0], [9, 15, -3], WOOD_DARK);
    g.box(-6, 6, 8, 8, -5, 5, WOOD);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.line([sx, 4, sz], [sx * 5, 7, sz * 4], WOOD);
    for (let x = -6; x <= 6; x += 2) g.set(x, 9, -5, WOOD);
    for (let z = -5; z <= 5; z += 2) for (const x of [-6, 6]) g.set(x, 9, z, WOOD);
    g.box(-6, 6, 10, 10, -5, -5, WOOD);
    for (const x of [-6, 6]) g.box(x, x, 10, 10, -5, 5, WOOD);
    g.box(-4, 3, 9, 12, -3, 2, "second");
    g.box(-2, -1, 9, 11, 2, 2, WOOD);
    g.fine(-.75, 9.75, 2.25, GOLD);
    g.part("window", { pivot: [1, 10, 2], glow: true, twinkle: { speed: .5, low: .7 } }, () => {
      g.box(1, 2, 10, 11, 2, 2, WARM);
      g.box(3, 3, 10, 11, -1, 0, WARM);
    });
    g.frame(1, 2, 10, 11, 2, "z", 1, WOOD);
    g.mat("paint", () => {
      for (let i = 0; i <= 3; i++) g.box(-5, 4, 13 + i, 13 + i, -4 + i, 3 - i, "main");
    });
    const leaf = (x: number, y: number, z: number): Paint => {
      const h = hash3(x * 3 + 1, y * 5, z * 7);
      return h > .95 ? RED : h > .9 ? "accent" : h > .55 ? LEAF_DARK : LEAF;
    };
    g.part("canopy", { pivot: [0, 17, 0], anim: { kind: "swing", axis: "z", amp: .04, speed: 1.3 } }, () => {
      g.ellipsoid(0, 21, 0, 8, 4, 7, leaf);
      g.ellipsoid(6, 18, 3, 3, 2, 3, (x, y, z) => leaf(x + 6, y + 18, z + 3));
      g.ellipsoid(-6, 19, -2, 3, 2, 3, (x, y, z) => leaf(x - 6, y + 19, z - 2));
    });
    for (const x of [2, 4]) g.box(x, x, 1, 8, 6, 6, ROPE);
    for (let y = 2; y <= 7; y += 2) g.set(3, y, 6, WOOD);
    g.part("swing", { pivot: [9, 14, -3], anim: { kind: "swing", axis: "x", amp: .35, speed: 2.2 } }, () => {
      g.box(8, 8, 4, 13, -3, -3, ROPE);
      g.box(10, 10, 4, 13, -3, -3, ROPE);
      g.box(8, 10, 3, 3, -3, -3, "accent");
    });
    g.box(0, 0, 5, 6, -2, -2, "accent");
    g.set(0, 7, -2, "main");
    g.fine(0, 5.75, -2.75, BLACK);
    g.part("string", { pivot: [0, 9, 5], glow: true, twinkle: { speed: 1.3, chase: true, low: .35 }, halo: .7 }, () => {
      const colors: Paint[] = [RED, LAMP, "accent", MINT];
      for (let x = -6; x <= 6; x += 2) g.set(x, 9, 5, colors[mod(x / 2, 4)]);
    });
    g.light({ at: [1, 10, 4], color: WARM, intensity: 1.5, range: 8, part: "window" });
    g.emit({ at: [0, 18, 0], area: [16, 4, 14], dir: [.6, -1.2, 0], spread: .6, swirl: .8, rate: 3, life: 4, size: .35, grow: 1, colors: [LEAF, LEAF_DARK, "accent"] });
    g.emit(sparkle([0, 8, 0], [18, 12, 16], ["#d9ff7a", LAMP], 4, .5));
  },
  mushroom(g) {
    g.disc(0, 0, 9, 0, 0, (x, _y, z) => (hash3(x, 0, z) > .85 ? LEAF_DARK : LEAF));
    g.disc(0, 0, 4.6, 1, 1, "light");
    g.disc(0, 0, 4, 2, 8, "light");
    g.mat("paint", () => g.ellipsoid(0, 10, 0, 8, 6, 8, "main", true));
    const spots: [number, number][] = [[0, .2], [1.1, .8], [2.3, .8], [3.4, .8], [4.6, .8], [5.7, .8], [.6, 1.3], [2, 1.3], [3.5, 1.3], [5, 1.3]];
    for (const [a, phi] of spots)
      g.ellipsoid(Math.round(Math.sin(phi) * Math.cos(a) * 8.2), 10 + Math.round(Math.cos(phi) * 6.2), Math.round(Math.sin(phi) * Math.sin(a) * 8.2), 1, 1, 1, "light");
    g.disc(0, 0, 8, 9, 9, "second");
    g.surface((x, y, z, c, p) => {
      if (!p && c === "second" && y < 9 && Math.round(Math.atan2(z, x) / (Math.PI / 14)) & 1) return "dark";
    });
    g.part("door", { pivot: [-1, 1, 4], anim: { kind: "swing", axis: "y", amp: .1, speed: .9 } }, () => {
      g.box(-1, 1, 1, 4, 4, 4, WOOD);
      g.set(0, 5, 4, WOOD);
      g.fine(.75, 2.75, 4.25, GOLD);
      g.fine(-1.25, 3.75, 4.25, IRON);
      g.fine(-1.25, 1.75, 4.25, IRON);
    });
    g.box(-2, 2, 0, 0, 5, 6, STONE);
    g.part("windows", { pivot: [0, 5, 3], glow: true, twinkle: { speed: .9, low: .6 } }, () => {
      g.box(3, 3, 5, 6, 3, 3, LAMP);
      g.box(-3, -3, 5, 6, 3, 3, LAMP);
    });
    g.frame(3, 3, 5, 6, 3, "z", 1, WOOD);
    g.frame(-3, -3, 5, 6, 3, "z", 1, WOOD);
    g.box(4, 4, 16, 18, -2, -2, IRON);
    g.set(5, 18, -2, IRON);
    const mini = (x: number, z: number, h: number, cap: Paint) => {
      g.box(x, x, 1, h, z, z, "light");
      g.disc(x, z, 1.5, h + 1, h + 1, cap);
      g.set(x, h + 2, z, cap);
      g.fine(x + .75, h + 1.75, z + .25, WHITE);
    };
    mini(6, 4, 2, RED);
    mini(-6, 3, 1, "accent");
    mini(5, -6, 3, "second");
    mini(-7, -4, 2, RED);
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, r = 5 + hash3(i, 1, 2) * 3.5;
      g.fine(Math.cos(a) * r, .75, Math.sin(a) * r, [RED, LAMP, PINK, VIOLET, WHITE][i % 5] as Paint);
    }
    g.box(3, 3, 1, 6, 6, 6, WOOD);
    g.set(2, 6, 6, IRON);
    g.part("lantern", { pivot: [2, 6, 6], glow: true, anim: { kind: "swing", axis: "x", amp: .25, speed: 1.6 }, halo: 1.4 }, () => g.set(2, 5, 6, LAMP));
    g.light({ at: [2, 5, 6], color: LAMP, intensity: 2.2, range: 9, part: "lantern" });
    g.emit(smoke([5, 19.5, -2], 1.5));
    g.emit({ at: [0, 7, 0], area: [18, 10, 18], dir: [0, .4, 0], spread: .8, swirl: .9, rate: 6, life: 2.6, size: .25, grow: 0, colors: ["#d9ff7a", LAMP, PINK], glow: true });
  },
  carriage(g) {
    g.mat("paint", () => {
      g.ellipsoid(0, 10, 0, 7, 5, 5, (x, _y, z) => (Math.round(Math.atan2(z, x) / (Math.PI / 6)) & 1 ? "second" : "main"));
    });
    g.disc(0, 0, 2.5, 15, 15, GOLD);
    g.part("stem", { pivot: [0, 16, 0], anim: { kind: "swing", axis: "z", amp: .15, speed: 2.5 } }, () => {
      g.box(-1, 0, 16, 18, 0, 0, LEAF);
      g.box(1, 2, 17, 17, 0, 1, LEAF);
      g.fine(-1.25, 18.75, 0, LEAF);
      g.fine(-1.75, 18.75, 0, LEAF);
    });
    g.part("window", { pivot: [0, 10, 5], glow: true, twinkle: { speed: .8, low: .6 } }, () => {
      g.box(-1, 1, 9, 11, 5, 5, WARM);
      g.box(-1, 1, 9, 11, -5, -5, WARM);
    });
    g.frame(-1, 1, 9, 11, 5, "z", 1, GOLD);
    g.frame(-1, 1, 9, 11, -5, "z", -1, GOLD);
    g.box(-6, 6, 4, 4, -1, 1, "dark");
    for (const x of [-5, 5]) for (const [z0, z1] of [[-6, -5], [5, 6]]) g.wheel(x, 3, z0, z1, 3, GOLD, "accent", -3, GOLD, null);
    g.box(7, 9, 5, 5, -1, 1, "dark");
    g.box(7, 8, 8, 8, -2, 2, WOOD);
    g.box(7, 7, 9, 10, -2, 2, WOOD);
    g.box(8, 8, 8, 8, -2, 2, "accent");
    g.box(9, 10, 6, 6, -2, 2, WOOD);
    g.box(-8, -8, 5, 5, -2, 2, WOOD);
    for (const s of [-1, 1]) g.box(8, 8, 9, 11, s * 3, s * 3, GOLD);
    g.part("lanterns", { pivot: [8, 12, 0], glow: true, twinkle: { speed: .6, low: .8 }, halo: 1.4 }, () => {
      g.set(8, 12, -3, LAMP);
      g.set(8, 12, 3, LAMP);
    });
    g.light({ at: [8, 13, 0], color: LAMP, intensity: 2, range: 10, part: "lanterns" });
    g.emit({ at: [-8, 6, 0], area: [2, 6, 10], dir: [-2.5, .6, 0], spread: .8, swirl: .5, rate: 14, life: 1.2, size: .25, grow: 0, colors: [LAMP], ramp: [WHITE, LAMP, PINK, VIOLET], glow: true });
    g.emit(sparkle([0, 9, 0], [14, 10, 12], [LAMP, WHITE], 7));
    g.emit({ ...dust([-5, 0, 0], [2, 0, 12]), colors: [DUST, WHITE] });
  },
  anvil(g) {
    g.disc(0, 0, 9.5, 0, 0, STONE_DARK);
    g.disc(0, 0, 5, 1, 2, WOOD_DARK);
    g.surface((x, y, z, c) => {
      if (c === WOOD_DARK && y > 2.1 && Math.round(Math.hypot(x, z) * 1.4) % 2 === 0) return WOOD;
    });
    g.box(-4, 4, 3, 4, -3, 3, IRON);
    g.box(-2, 2, 5, 8, -2, 2, IRON);
    g.box(-7, 6, 9, 11, -3, 3, IRON);
    g.box(-7, 6, 11, 11, -3, 3, RIM);
    g.box(7, 9, 10, 11, -2, 2, IRON);
    g.box(10, 11, 10, 10, -1, 1, IRON);
    g.box(12, 12, 10, 10, 0, 0, IRON);
    g.box(-9, -8, 9, 11, -2, 2, IRON);
    for (const x of [-5.25, -4.75]) for (const z of [-.25, .25]) g.fine(x, 11.25, z, BLACK);
    g.part("ingot", { pivot: [0, 12, 0], anim: { kind: "flicker", speed: 9 }, glow: true, halo: 1.3 }, () => g.box(-3, 1, 12, 12, -1, 1, FLAME));
    // Kladivo se otáčí kolem konce násady: úhel 0 = úder do kovu na kovadlině.
    g.part("hammer", { pivot: [10, 14, 0], anim: { kind: "strike", axis: "z", amp: .9, speed: 4 } }, () => {
      g.box(1, 10, 14, 14, 0, 0, WOOD);
      g.box(-2, 0, 13, 16, -1, 1, "main");
      g.box(-2, 0, 16, 16, -1, 1, "light");
      g.box(-2, 0, 13, 13, -1, 1, IRON);
    });
    g.emit({ at: [-1, 13, 0], dir: [0, 4, 0], spread: 7, gravity: 18, rate: 0, life: .7, size: .28, grow: .2, colors: [LAMP], ramp: [WHITE, LAMP, FLAME, EMBER], glow: true, burst: { period: Math.PI / 4, count: 18 } });
    g.ring({ at: [-1, 12.6, 0], color: LAMP, from: .5, to: 4.5, period: Math.PI / 4, count: 1, opacity: .7 });
    g.line([6, 1, 5], [7, 5, 4], IRON);
    g.line([7, 1, 5], [8, 5, 4], IRON);
    g.disc(-7, 5, 1.6, 1, 3, WOOD);
    g.disc(-7, 5, 1.6, 2, 2, IRON);
    g.disc(-7, 5, 1, 3, 3, WATER);
    g.emit({ at: [-7, 4, 5], dir: [0, 1.4, 0], spread: .4, swirl: .6, rate: 2, life: 1.6, size: .4, grow: 2.2, drag: .8, colors: [WHITE, SMOKE] });
    g.box(-3, 3, 1, 3, -8, -6, STONE);
    g.part("coals", { pivot: [0, 4, -7], glow: true, anim: { kind: "flicker", speed: 8 }, halo: 1.2 }, () => {
      for (let x = -2; x <= 2; x++) for (let z = -8; z <= -6; z++) g.set(x, 4, z, [FLAME, EMBER, LAMP][mod(x * 2 + z, 3)] as Paint);
    });
    g.emit(fire([0, 5, -7], [4, 0, 2], 16, 3));
    g.emit({ at: [0, 6, -7], area: [3, 0, 2], dir: [0, 3, 0], spread: 1.2, swirl: 1, rate: 4, life: 1.4, size: .2, grow: 0, colors: [LAMP, FLAME], glow: true });
    g.light({ at: [0, 13, 0], color: FLAME, intensity: 2.2, range: 10, part: "ingot" });
    g.light({ at: [0, 6, -7], color: FLAME, intensity: 3, range: 12, part: "coals" });
  },
  train(g) {
    for (let x = -12; x <= 12; x += 2) g.box(x, x, 0, 0, -4, 4, WOOD_DARK);
    for (const z of [-3, 3]) g.box(-12, 12, 1, 1, z, z, IRON);
    g.box(-9, 10, 5, 5, -3, 3, "dark");
    g.mat("paint", () => {
      g.cylinderX(-2, 8, 8, 0, 2.8, "main");
      g.box(-9, -3, 6, 12, -3, 3, "main");
      g.box(-10, -2, 13, 13, -4, 4, "second");
      g.ellipsoid(0, 12, 0, 1, 1, 1, "second");
    });
    for (const x of [0, 3, 6]) g.cylinderX(x, x, 8, 0, 3, IRON);
    g.cylinderX(9, 10, 8, 0, 2.8, "dark");
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.fine(10.25, 8 + Math.sin(a) * 1.7, Math.cos(a) * 1.7, RIM);
    }
    g.fine(10.25, 8.25, .25, GOLD);
    g.disc(8, 0, 1, 12, 14, "dark");
    g.disc(8, 0, 1.8, 15, 15, "dark");
    g.ellipsoid(4, 12, 0, 1, 1, 1, GOLD);
    for (const z of [-1, 1]) g.box(2, 2, 12, 14, z, z, IRON);
    g.part("bell", { pivot: [2, 14, 0], anim: { kind: "swing", axis: "x", amp: .5, speed: 5 } }, () => g.set(2, 13, 0, GOLD));
    g.box(-1, -1, 12, 12, 0, 0, RIM);
    g.box(-8, -6, 9, 10, -3, -3, GLASS);
    g.box(-8, -6, 9, 10, 3, 3, GLASS);
    g.box(-3, -3, 10, 11, -2, -1, GLASS);
    g.box(-3, -3, 10, 11, 1, 2, GLASS);
    g.part("firebox", { pivot: [-9, 7, 0], glow: true, anim: { kind: "flicker", speed: 9 } }, () => g.box(-9, -9, 7, 8, -1, 1, FLAME));
    for (let z = -3; z <= 3; z++) g.line([10, 5, z], [12, 2, z], z % 2 ? IRON : "accent");
    g.box(11, 11, 5, 5, -3, 3, "accent");
    for (const s of [-1, 1]) g.box(8, 10, 4, 5, s * 4, s * 4, IRON);
    for (const x of [-5, 0, 5]) for (const s of [-1, 1]) g.wheel(x, 4, s * 4, s * 4, 2.2, "dark", "accent", -6, RIM, null);
    for (const s of [-1, 1]) g.part(`rod${s}`, { pivot: [0, 5, s * 5], anim: { kind: "orbit", axis: "z", center: [0, 4, s * 5], speed: -6, upright: true } }, () => g.box(-5, 5, 5, 5, s * 5, s * 5, RIM));
    g.part("lamp", { pivot: [11, 10, 0], glow: true, halo: 1.4 }, () => g.set(11, 10, 0, LAMP));
    g.beam({ at: [11.6, 10, 0], dir: [1, -.1, 0], length: 10, radius: 2.2, color: LAMP, opacity: .3, part: "lamp" });
    g.light({ at: [12, 10, 0], color: LAMP, intensity: 2.5, range: 12, part: "lamp" });
    g.light({ at: [-10, 7, 0], color: FLAME, intensity: 2, range: 8, part: "firebox" });
    g.emit({ at: [8, 16, 0], dir: [-1.5, 3.2, 0], spread: .9, rate: 0, burst: { period: .45, count: 2 }, life: 2.2, size: .9, grow: 2.8, drag: .6, colors: [SMOKE, SMOKE_DARK] });
    g.emit({ at: [8, 16, 0], dir: [-1, 4, 0], spread: 1.4, gravity: 2, rate: 2, life: .8, size: .2, grow: 0, colors: [LAMP], ramp: [LAMP, FLAME, EMBER], glow: true });
    g.emit({ at: [10, 4, 0], area: [0, 0, 9], dir: [1.5, .5, 0], spread: 1, rate: 0, burst: { period: .9, count: 4 }, life: .7, size: .5, grow: 2, drag: 1.5, colors: [WHITE, SMOKE] });
    g.emit({ at: [-1, 13, 0], dir: [0, 4, 0], spread: .6, rate: 0, burst: { period: 3.2, count: 10 }, life: .9, size: .4, grow: 2, drag: 1, colors: [WHITE, SMOKE] });
  },
  helicopter(g) {
    g.mat("paint", () => {
      g.ellipsoid(0, 7, 0, 6, 4, 4, (x, y) => (x > 2 && y > -1 ? GLASS : y < -2 ? "light" : y === 0 ? "second" : "main"));
      g.cylinderX(-14, -6, 8, 0, 1.3, "main");
      g.box(-15, -13, 9, 12, 0, 0, "second");
      g.box(-14, -12, 8, 8, -3, 3, "second");
      g.box(-3, 2, 11, 11, -2, 2, "second");
    });
    g.frame(-2, 0, 5, 8, 4, "z", 1, "dark");
    g.set(-1, 7, 4, GLASS);
    for (const z of [-3, 3]) {
      g.box(-5, 6, 1, 1, z, z, RIM);
      g.set(7, 2, z, RIM);
      g.box(-3, -3, 2, 3, z, z, "dark");
      g.box(3, 3, 2, 3, z, z, "dark");
    }
    g.box(0, 0, 12, 12, 0, 0, IRON);
    g.part("rotor", { pivot: [0, 13, 0], anim: { kind: "spin", axis: "y", speed: 16 } }, () => {
      g.box(-12, 12, 13, 13, 0, 0, "dark");
      g.box(0, 0, 13, 13, -12, 12, "dark");
      for (const s of [-12, 12]) {
        g.set(s, 13, 0, "accent");
        g.set(0, 13, s, "accent");
      }
      g.box(-1, 1, 13, 13, -1, 1, IRON);
      g.set(0, 14, 0, "accent");
    });
    g.beam({ at: [0, 13.6, 0], dir: [0, 1, 0], length: .3, radius: 12, color: WHITE, opacity: .1 });
    g.part("tailRotor", { pivot: [-15, 10, 1], anim: { kind: "spin", axis: "z", speed: 22 } }, () => {
      g.box(-15, -15, 7, 13, 1, 1, "dark");
      g.box(-18, -12, 10, 10, 1, 1, "dark");
    });
    g.part("beacon", { pivot: [-1, 12, 0], glow: true, twinkle: { speed: 3, low: .1 } }, () => g.set(-1, 12, 0, RED));
    g.part("navL", { pivot: [0, 6, -5], glow: true, twinkle: { speed: 1.4 } }, () => g.set(0, 6, -5, RED));
    g.part("navR", { pivot: [0, 6, 5], glow: true, twinkle: { speed: 1.4, phase: Math.PI } }, () => g.set(0, 6, 5, MINT));
    g.set(4, 4, 0, IRON);
    g.set(5, 3, 0, IRON);
    g.part("search", { pivot: [6, 3, 0], glow: true, halo: 1.3 }, () => g.set(6, 3, 0, LAMP));
    g.beam({ at: [6.5, 2.6, 0], dir: [1, -1.3, 0], length: 9, radius: 2, color: LAMP, opacity: .28, part: "search" });
    g.light({ at: [7, 2, 0], color: LAMP, intensity: 2.5, range: 12, part: "search" });
    g.ring({ at: [0, .2, 0], color: DUST, from: 5, to: 14, period: .9, count: 2, opacity: .22 });
    g.emit({ at: [0, 0, 0], area: [16, 0, 16], dir: [0, .8, 0], spread: 2.4, drag: 1.5, rate: 12, life: 1, size: .5, grow: 2.2, colors: [DUST, SMOKE] });
    g.emit(exhaust([-4, 11, 0], [-2, 1.5, 0], true));
  },
  balloon(g) {
    g.mat("paint", () => {
      g.ellipsoid(0, 18, 0, 7, 8, 7, (x, y, z) => {
        if (y > 6) return "accent";
        if (y === -2) return Math.round(Math.atan2(z, x) / (Math.PI / 12)) & 1 ? "accent" : "light";
        return Math.floor((Math.atan2(z, x) + Math.PI) / (Math.PI / 6)) % 2 ? "main" : "second";
      });
      for (let i = 0; i < 3; i++) g.disc(0, 0, 4.5 - i, 10 - i, 10 - i, i === 0 ? "second" : "main");
    });
    for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) g.line([x, 5, z], [Math.sign(x) * 3, 9, Math.sign(z) * 3], ROPE);
    g.box(-3, 3, 0, 3, -3, 3, WOOD);
    for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (Math.abs(x) === 3 || Math.abs(z) === 3) g.set(x, 4, z, WOOD_DARK);
    g.surface((x, y, z, c) => {
      if (c === WOOD && (Math.floor(x * 2) + Math.floor(y * 2) + Math.floor(z * 2)) & 1) return WOOD_DARK;
    });
    for (const [x, z] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) {
      g.set(x, 2, z, "#d9c9a3");
      g.fine(x, 2.75, z, ROPE);
    }
    g.box(-1, 1, 6, 6, -1, 1, IRON);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.line([sx * 2, 4, sz * 2], [sx, 6, sz], IRON);
    g.part("flame", { pivot: [0, 7, 0], anim: { kind: "flicker", speed: 16 }, glow: true, halo: 1.6 }, () => {
      g.box(0, 0, 7, 9, 0, 0, FLAME);
      for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.set(x, 8, z, LAMP);
    });
    g.light({ at: [0, 10, 0], color: FLAME, intensity: 4, range: 12, part: "flame" });
    g.emit(fire([0, 9.5, 0], [.5, 0, .5], 16, 4));
    g.box(0, 0, 27, 28, 0, 0, IRON);
    g.part("flag", { pivot: [0, 28, 0], anim: { kind: "wave", amp: .6, speed: 6 } }, () => g.box(1, 3, 27, 28, 0, 0, "second"));
    flier(g, "bird", 11, 14, .8, 0, WHITE);
  },
  windmill(g) {
    g.disc(0, 0, 9, 0, 0, (x, _y, z) => (hash3(x, 1, z) > .8 ? LEAF_DARK : LEAF));
    g.disc(0, 0, 5.4, 1, 3, STONE);
    for (let y = 4; y <= 14; y++) g.disc(0, 0, 4.8 - (y - 4) * .18, y, y, y % 4 === 3 ? "second" : "light");
    g.disc(0, 0, 5.6, 8, 8, WOOD);
    g.ringY(0, 0, 5.4, 9, WOOD);
    g.mat("paint", () => {
      g.disc(0, 0, 4.5, 15, 15, "main");
      g.cone(0, 0, 4.2, 16, 5, "main");
    });
    g.box(-1, 1, 1, 3, 5, 5, WOOD);
    g.fine(.75, 1.75, 5.25, GOLD);
    const windows = [[Math.PI / 2, 11], [.3, 6], [3.3, 12], [2.2, 5]].map(([a, y]) => onWall(g, a, y));
    g.part("windows", { pivot: [0, 9, 0], glow: true, twinkle: { speed: .6, low: .65 } }, () => {
      for (const [x, y, z] of windows) g.set(x, y, z, WARM);
    });
    g.part("blades", { pivot: [0, 15, 6], anim: { kind: "spin", axis: "z", speed: 1.6 } }, () => {
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        for (let i = 1; i <= 11; i++) g.set(dx * i, 15 + dy * i, 6, WOOD);
        for (let i = 3; i <= 11; i++) for (let j = 1; j <= 3; j++) g.set(dx * i - dy * j, 15 + dy * i + dx * j, 6, i % 2 === 0 || j === 3 ? WOOD : CANVAS);
      }
      g.box(0, 0, 15, 15, 5, 7, "dark");
      g.fine(0, 15, 7.75, GOLD);
    });
    g.line([0, 14, -5], [0, 3, -10], WOOD);
    g.box(3, 3, 1, 2, 5, 5, "#e8dcc0");
    g.box(-3, -3, 1, 1, 6, 6, "#e8dcc0");
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4, r = 6.2 + hash3(i, 4, 1) * 2.6;
      g.fine(Math.cos(a) * r, .75, Math.sin(a) * r, [RED, LAMP, PINK, VIOLET][i % 4] as Paint);
    }
    flier(g, "bird0", 12, 19, .7, 0, WHITE);
    flier(g, "bird1", 10, 22, .9, 2.8, "dark");
    g.light({ at: [0, 11, 6], color: WARM, intensity: 1.2, range: 8, part: "windows" });
    g.emit({ at: [0, 14, 7], area: [20, 20, 2], dir: [1.5, .3, 0], spread: .3, rate: 3, life: 1.2, size: .25, grow: 2, colors: [WHITE] });
    g.emit({ at: [0, 2, 6], area: [2, 0, 0], dir: [.8, .6, .8], spread: .8, drag: 1, rate: 2, life: 1.4, size: .3, grow: 2, colors: [WHITE, "#f2ead6"] });
  },
  lighthouse(g) {
    g.ellipsoid(0, 1, 0, 6, 1, 6, STONE_DARK);
    g.ellipsoid(5, 1, 3, 2, 2, 2, STONE);
    g.ellipsoid(-4, 1, 5, 2, 1, 2, STONE);
    g.ellipsoid(-5, 1, -4, 2, 2, 2, STONE_DARK);
    g.ellipsoid(4, 1, -5, 1, 1, 1, STONE);
    g.mat("paint", () => {
      for (let y = 2; y <= 17; y++) g.disc(0, 0, 4 - (y - 2) * .09, y, y, Math.floor((y - 2) / 3) % 2 ? "light" : "main");
      g.ellipsoid(0, 22, 0, 3, 2, 3, "second", true);
    });
    g.box(-1, 1, 3, 5, 4, 4, WOOD);
    g.frame(-1, 1, 3, 5, 4, "z", 1, "dark");
    g.box(-1, 1, 2, 2, 5, 5, STONE);
    const windows = [onWall(g, 1, 8), onWall(g, 3.5, 11), onWall(g, -.7, 14)];
    g.part("windows", { pivot: [0, 11, 0], glow: true, twinkle: { speed: .5, low: .6 } }, () => {
      for (const [x, y, z] of windows) g.set(x, y, z, WARM);
    });
    g.disc(0, 0, 4.6, 18, 18, "dark");
    g.ringY(0, 0, 4.4, 19, IRON);
    for (let y = 19; y <= 21; y++) g.ringY(0, 0, 2, y, DOME);
    g.part("lamp", { pivot: [0, 20, 0], anim: { kind: "flicker", speed: 6 }, glow: true, halo: 2.2 }, () => {
      g.box(0, 0, 19, 21, 0, 0, LAMP);
      g.box(-1, 1, 20, 20, 0, 0, LAMP);
    });
    g.part("beam", { pivot: [0, 20, 0], anim: { kind: "spin", axis: "y", speed: 1.6 }, glow: true }, () => g.box(0, 0, 20, 20, -1, 1, WHITE));
    g.beam({ at: [0, 20, 1.2], dir: [0, 0, 1], length: 15, radius: 2.8, color: LAMP, opacity: .45, part: "beam" });
    g.beam({ at: [0, 20, -1.2], dir: [0, 0, -1], length: 15, radius: 2.8, color: LAMP, opacity: .45, part: "beam" });
    g.light({ at: [0, 20, 0], color: LAMP, intensity: 4, range: 18, part: "lamp" });
    g.set(0, 25, 0, "dark");
    g.part("vane", { pivot: [0, 26, 0], anim: { kind: "swing", axis: "y", amp: 1.2, speed: .5 } }, () => {
      g.box(0, 0, 26, 27, 0, 0, IRON);
      g.box(-2, 2, 27, 27, 0, 0, IRON);
      g.fine(2.75, 27.25, 0, IRON);
      g.fine(-2.25, 27.75, 0, IRON);
    });
    flier(g, "gull0", 8, 14, .8, 0, WHITE);
    flier(g, "gull1", 10, 23, -.6, 2, WHITE);
    g.emit({ at: [0, 1, 0], area: [14, 0, 14], dir: [0, 2.4, 0], spread: 1.4, gravity: 7, rate: 8, life: .8, size: .35, grow: .8, colors: [WHITE, "#bfe6ff"] });
    g.ring({ at: [0, .4, 0], color: "#bfe6ff", from: 7, to: 12, period: 2.2, count: 2, opacity: .35 });
  },
  ferris(g) {
    const C = 13;
    g.box(-9, 9, 0, 0, -4, 4, STONE_DARK);
    g.box(-6, 6, 1, 1, -2, 2, "second");
    for (const z of [-3, 3]) {
      g.line([-7, 1, z], [0, C, z], "dark");
      g.line([7, 1, z], [0, C, z], "dark");
      g.line([-4, 6, z], [4, 6, z], "dark");
      g.line([-4, 6, z], [0, 10, z], "dark");
    }
    g.box(0, 0, C, C, -3, 3, IRON);
    g.part("wheel", { pivot: [0, C, 0], anim: { kind: "spin", axis: "z", speed: .5 } }, () => {
      for (let x = -10; x <= 10; x++) for (let y = -10; y <= 10; y++) {
        const d = Math.hypot(x, y);
        for (const z of [-1, 1]) {
          if (d >= 8.5 && d <= 9.5) g.set(x, C + y, z, "main");
          else if (d >= 4.5 && d <= 5.3) g.set(x, C + y, z, "second");
        }
      }
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        for (const z of [-1, 1]) g.line([0, C, z], [Math.round(Math.cos(a) * 9), C + Math.round(Math.sin(a) * 9), z], i % 2 ? "light" : "second");
      }
      g.box(-1, 1, C - 1, C + 1, -1, 1, "dark");
    });
    g.part("bulbs", { pivot: [0, C, 0], anim: { kind: "spin", axis: "z", speed: .5 }, glow: true, twinkle: { speed: 3, chase: true, low: .3 }, halo: .7 }, () => {
      const colors: Paint[] = [LAMP, "accent", PINK];
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        g.set(Math.round(Math.cos(a) * 10), C + Math.round(Math.sin(a) * 10), 0, colors[i % 3]);
      }
    });
    const cars: Paint[] = ["accent", "second", "main", "light"];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const px = Math.round(Math.cos(a) * 9), py = C + Math.round(Math.sin(a) * 9);
      g.part(`car${i}`, { pivot: [px, py, 0], anim: { kind: "orbit", axis: "z", center: [0, C, 0], speed: .5, upright: true } }, () => {
        g.set(px, py, 0, IRON);
        g.box(px - 1, px + 1, py - 1, py - 1, 0, 0, "dark");
        g.box(px - 1, px + 1, py - 3, py - 2, 0, 0, cars[i % 4]);
        g.fine(px - .25, py - 1.75, .25, GLASS);
        g.fine(px + .25, py - 1.75, .25, GLASS);
      });
    }
    g.box(6, 8, 1, 3, 2, 4, "light");
    g.box(5, 9, 4, 4, 1, 5, "accent");
    g.part("booth", { pivot: [7, 2, 5], glow: true }, () => g.set(7, 2, 5, WARM));
    g.light({ at: [0, C, 3], color: LAMP, intensity: 2, range: 14, part: "bulbs" });
    g.emit(sparkle([0, C, 0], [18, 18, 4], [LAMP, PINK, WHITE, "accent"], 8, .8));
  },
  fountain(g) {
    g.disc(0, 0, 10.5, 0, 0, (x, _y, z) => {
      const r = Math.hypot(x, z);
      return r > 9.4 ? STONE_DARK : Math.round(r) === 9 && (x + z) % 2 ? "accent" : STONE;
    });
    g.disc(0, 0, 8, 1, 2, (x, y, z) => (x * x + z * z > 42 ? STONE : y === 1 ? WATER_DEEP : WATER));
    g.annulus(0, 0, 6.6, 8.4, 3, STONE_DARK);
    g.part("pool", { pivot: [0, 2, 0], twinkle: { speed: 1.2, chase: true, low: .8 } }, () => g.disc(0, 0, 6.4, 2, 2, WATER));
    for (let i = 0; i < 7; i++) {
      const a = i * 2.2, r = 2.5 + hash3(i, 9, 9) * 3.5;
      g.fine(Math.cos(a) * r, 2.25, Math.sin(a) * r, GOLD);
    }
    g.disc(0, 0, 1.6, 3, 7, STONE);
    g.disc(0, 0, 2, 5, 5, "second");
    g.disc(0, 0, 4, 8, 8, STONE);
    g.disc(0, 0, 2.9, 9, 9, WATER);
    g.annulus(0, 0, 3, 4.4, 9, STONE);
    g.disc(0, 0, 1, 10, 12, STONE);
    g.disc(0, 0, 2.5, 13, 13, STONE);
    g.disc(0, 0, 1.5, 14, 14, WATER);
    g.annulus(0, 0, 1.6, 2.9, 14, STONE);
    g.ellipsoid(0, 15, 0, 1, 1, 1, "accent");
    g.set(0, 16, 0, "accent");
    g.emit({ at: [0, 16.5, 0], dir: [0, 7, 0], spread: 1.6, gravity: 16, rate: 30, life: .9, size: .35, grow: .6, colors: [WATER, "#8fd3ff", WHITE] });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + .4;
      g.emit({ at: [Math.cos(a) * 2.6, 14.5, Math.sin(a) * 2.6], dir: [Math.cos(a) * 1.8, 2, Math.sin(a) * 1.8], spread: .3, gravity: 14, rate: 8, life: 1.1, size: .3, grow: .5, colors: [WATER, WHITE] });
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      g.emit({ at: [Math.cos(a) * 4.2, 9.5, Math.sin(a) * 4.2], dir: [Math.cos(a) * 1.6, 1.5, Math.sin(a) * 1.6], spread: .3, gravity: 12, rate: 6, life: 1.3, size: .3, grow: .5, colors: ["#8fd3ff", WHITE] });
    }
    g.ring({ at: [0, 2.6, 0], color: WHITE, from: 2, to: 6.3, period: 1.6, count: 3, opacity: .3 });
    g.ring({ at: [0, 9.6, 0], color: WHITE, from: .8, to: 2.8, period: 1.1, count: 2, opacity: .3 });
    g.emit(sparkle([0, 8, 0], [12, 10, 12], ["#bfe6ff", WHITE], 4, .5));
    for (const s of [-1, 1]) {
      g.box(s * 8, s * 8, 1, 6, 6, 6, IRON);
      g.set(s * 8, 7, 6, IRON);
    }
    g.part("lamps", { pivot: [0, 8, 6], glow: true, halo: 1.4 }, () => {
      g.set(-8, 8, 6, LAMP);
      g.set(8, 8, 6, LAMP);
    });
    g.light({ at: [0, 9, 7], color: LAMP, intensity: 2, range: 12, part: "lamps" });
    g.light({ at: [0, 3, 0], color: "#7fd8ff", intensity: 1.5, range: 8 });
    g.box(5, 6, 1, 1, -8, -8, SMOKE_DARK);
    g.set(6, 2, -8, SMOKE_DARK);
    g.fine(6.75, 2, -8, LAMP);
  },
  tractor(g) {
    for (const [z0, z1] of [[-6, -4], [4, 6]]) g.wheel(-4, 5, z0, z1, 4.4, TIRE, "accent", -4, "accent", HUB);
    for (const [z0, z1] of [[-4, -3], [3, 4]]) g.wheel(7, 3, z0, z1, 2.3, TIRE, "accent", -8, "accent", HUB);
    g.box(-3, 9, 3, 4, -2, 2, "dark");
    g.mat("paint", () => {
      g.box(1, 9, 5, 8, -2, 2, "main");
      g.box(-6, 0, 5, 6, -2, 2, "main");
      g.box(-7, 1, 15, 15, -3, 3, "main");
      for (let x = -9; x <= 1; x++) for (let y = 6; y <= 11; y++) {
        const d = Math.hypot(x + 4, y - 5);
        if (d >= 4.8 && d <= 5.7) for (const z of [-6, -5, -4, 4, 5, 6]) g.set(x, y, z, "main");
      }
    });
    g.box(10, 10, 4, 8, -2, 2, "dark");
    g.surface((x, y, z, c) => {
      if (c === "dark" && x > 10 && (Math.round(y * 2) & 1)) return RIM;
      if (c === "main" && Math.abs(z) > 2.1 && Math.abs(z) < 2.4 && x > 2.5 && x < 7.6 && y > 5.6 && y < 7.4 && Math.round(x * 2) & 1) return "dark";
    });
    for (const x of [-6, 0]) for (const z of [-2, 2]) g.box(x, x, 7, 14, z, z, "second");
    g.box(-6, 0, 7, 7, -2, 2, "second");
    g.box(-5, -1, 8, 13, -2, -2, GLASS);
    g.box(-5, -1, 8, 13, 2, 2, GLASS);
    g.box(0, 0, 8, 13, -1, 1, GLASS);
    g.box(-6, -6, 8, 13, -1, 1, GLASS);
    g.part("lights", { pivot: [10, 8, 0], glow: true, halo: 1.2 }, () => {
      g.set(10, 8, -2, LAMP);
      g.set(10, 8, 2, LAMP);
    });
    for (const z of [-2, 2]) g.beam({ at: [10.6, 8, z], dir: [1, -.15, 0], length: 8, radius: 1.8, color: LAMP, opacity: .3, part: "lights" });
    g.light({ at: [12, 8, 0], color: LAMP, intensity: 2.2, range: 12, part: "lights" });
    g.box(5, 5, 9, 13, 1, 1, IRON);
    g.part("flap", { pivot: [5, 14, 1], anim: { kind: "swing", axis: "z", amp: .5, speed: 9 } }, () => g.box(5, 6, 14, 14, 1, 1, IRON));
    g.box(-9, -8, 3, 3, -1, 1, IRON);
    g.box(-9, -9, 4, 5, 0, 0, IRON);
    g.emit({ at: [5, 15, 1], dir: [-1.2, 3, 0], spread: .7, rate: 0, burst: { period: .5, count: 2 }, life: 1.6, size: .6, grow: 2.6, drag: .8, colors: [SMOKE_DARK, "#6d6880"] });
    g.emit({ at: [-4, 1, 0], area: [2, 0, 12], dir: [-3, 2.6, 0], spread: 1.4, gravity: 10, rate: 10, life: .8, size: .4, grow: .6, colors: ["#6a4a2a", "#8a6a3a"] });
    g.emit(dust([-4, 0, 0], [3, 0, 12]));
  },
  firetruck(g) {
    const FIRE = "#e0362c";
    g.mat("paint", () => {
      g.box(-12, 12, 2, 7, -4, 4, FIRE);
      g.box(6, 12, 8, 11, -4, 4, FIRE);
      g.box(-12, 12, 4, 4, -4, 4, "main");
    });
    g.box(10, 12, 9, 10, -3, 3, GLASS);
    g.box(7, 9, 9, 10, -4, -4, GLASS);
    g.box(7, 9, 9, 10, 4, 4, GLASS);
    g.surface((x, y, z, c) => {
      if (c !== FIRE) return;
      const side = Math.abs(z) > 4.1;
      if (side && x > 5.6 && x < 6.1 && y < 7.5) return "dark";
      if (side && x > -11 && x < 4.5 && y > 4.6 && y < 7.4 && Math.abs(x + 7.25) > .3 && Math.abs(x + 2.25) > .3) return Math.round(y * 4) & 1 ? RIM : IRON;
      if (side && Math.abs(y - 2.75) < .1) return WHITE;
    });
    g.fine(10.25, 6.75, 4.25, RIM);
    g.fine(10.25, 6.75, -4.25, RIM);
    g.box(-12, 5, 8, 8, -4, 4, RIM);
    g.box(13, 13, 2, 4, -4, 4, RIM);
    g.box(7, 11, 12, 12, -3, 3, IRON);
    g.part("sirenR", { pivot: [9, 12, -2], glow: true, twinkle: { speed: 5, low: .15 }, halo: 1.3 }, () => {
      g.set(8, 12, -2, RED);
      g.set(10, 12, 2, RED);
    });
    g.part("sirenB", { pivot: [9, 12, 2], glow: true, twinkle: { speed: 5, phase: Math.PI, low: .15 }, halo: 1.3 }, () => {
      g.set(8, 12, 2, BLUE);
      g.set(10, 12, -2, BLUE);
    });
    g.light({ at: [9, 13, -2], color: RED, intensity: 3, range: 12, part: "sirenR" });
    g.light({ at: [9, 13, 2], color: BLUE, intensity: 3, range: 12, part: "sirenB" });
    g.part("ladder", { pivot: [-8, 9, 0], anim: { kind: "swing", axis: "z", amp: .12, speed: 1.2 } }, () => {
      for (const z of [-2, 2]) g.box(-12, 4, 9, 9, z, z, RIM);
      for (let x = -11; x <= 3; x += 2) g.box(x, x, 9, 9, -1, 1, RIM);
    });
    g.box(-10, -10, 3, 6, 4, 4, "light");
    g.box(-12, -11, 3, 5, -5, -5, LAMP);
    g.part("lights", { pivot: [13, 5, 0], glow: true, halo: 1.2 }, () => {
      g.set(13, 5, -3, LAMP);
      g.set(13, 5, 3, LAMP);
    });
    for (const z of [-3, 3]) g.beam({ at: [13.6, 5, z], dir: [1, -.1, 0], length: 8, radius: 1.8, color: LAMP, opacity: .28, part: "lights" });
    g.surface((x, y, z, c, p) => {
      if (p || (c !== "#e0362c" && c !== "main") || Math.abs(z) < 4.1) return;
      for (const wx of [-8, 0, 8]) {
        const d = Math.hypot(x - wx, y - 2);
        if (y > 2 && d > 2.2 && d < 2.8) return "dark";
      }
    });
    for (const x of [-8, 0, 8]) for (const z of [-5, 5]) g.wheel(x, 2, z, z, 2, TIRE, RIM, -8, RIM, HUB);
    g.box(-13, -13, 6, 8, 0, 0, IRON);
    g.box(-14, -14, 8, 8, 0, 0, BRASS);
    g.emit({ at: [-15, 8, 0], dir: [-6, 4, 0], spread: 1.2, gravity: 12, rate: 30, life: 1, size: .35, grow: 1.2, colors: [WATER, "#8fd3ff", WHITE] });
    g.emit({ at: [-15, 8, 0], dir: [-4, 3, 0], spread: 2.4, drag: 1.5, rate: 8, life: 1.2, size: .5, grow: 2.4, colors: ["#d8f0ff", WHITE] });
    g.emit(exhaust([-13, 1, 3], [-3, .5, 0], true));
    g.emit(dust([0, 0, 0], [20, 0, 10]));
  },
  broom(g) {
    g.line([-10, 6, 0], [11, 8, 0], WOOD);
    g.set(12, 8, 0, WOOD_DARK);
    g.box(-10, -10, 5, 7, -1, 1, "main");
    g.box(-11, -11, 5, 7, -1, 1, "accent");
    g.part("bristles", { pivot: [-10, 6, 0], anim: { kind: "swing", axis: "y", amp: .12, speed: 4 } }, () => {
      for (let x = -18; x <= -12; x++) {
        const r = 1 + (-11 - x) * .4;
        for (let y = -Math.ceil(r); y <= r; y++) for (let z = -Math.ceil(r); z <= r; z++)
          if (y * y + z * z <= r * r + r * .6) g.set(x, 6 + y, z, mod(y + z + x, 3) === 0 ? "#b8862f" : "#d9a441");
      }
    });
    g.mat("paint", () => {
      g.box(-3, 2, 8, 8, -1, 1, "main");
      g.box(-3, -3, 9, 10, -1, 1, "main");
    });
    g.box(-3, 2, 8, 8, 0, 0, "accent");
    g.box(5, 6, 8, 9, -1, 0, BLACK);
    g.box(7, 7, 9, 10, -1, 0, BLACK);
    g.fine(7.25, 10.75, -1.25, BLACK);
    g.fine(7.25, 10.75, .25, BLACK);
    g.part("catEyes", { pivot: [7.5, 9.5, 0], glow: true, twinkle: { speed: .4, low: .6 } }, () => {
      g.fine(7.25, 9.75, -1.25, GREEN_GLOW);
      g.fine(7.25, 9.75, .25, GREEN_GLOW);
    });
    g.part("catTail", { pivot: [4, 8, 0], anim: { kind: "swing", axis: "x", amp: .35, speed: 2.5 } }, () => {
      g.set(4, 8, 0, BLACK);
      g.set(3, 9, 0, BLACK);
      g.set(3, 10, 0, BLACK);
      g.set(4, 11, 0, BLACK);
    });
    g.box(9, 9, 6, 7, 0, 0, "dark");
    g.part("lantern", { pivot: [9, 6, 0], anim: { kind: "swing", axis: "x", amp: .35, speed: 3 }, glow: true, halo: 1.5 }, () => g.box(9, 9, 4, 5, 0, 0, LAMP));
    g.light({ at: [9, 4, 0], color: LAMP, intensity: 2.5, range: 10, part: "lantern" });
    g.emit({ at: [-18, 6, 0], area: [0, 2, 2], dir: [-4, .4, 0], spread: .8, swirl: .6, rate: 18, life: .9, size: .3, grow: 0, colors: [LAMP], ramp: [WHITE, LAMP, "accent", VIOLET], glow: true });
    g.emit(sparkle([0, 8, 0], [24, 10, 8], [WHITE, LAMP], 4, .4));
  },
  carpet(g) {
    g.part("carpet", { pivot: [-11, 4, 0], anim: { kind: "wave", axis: "y", amp: .6, speed: 5 } }, () => {
      for (let x = -9; x <= 9; x++) for (let z = -6; z <= 6; z++) {
        const ax = Math.abs(x), az = Math.abs(z);
        let c: Paint = "main";
        if (ax === 9 || az === 6) c = "second";
        else if ((ax === 7 && az <= 4) || (az === 4 && ax <= 7)) c = "accent";
        else if (ax + az <= 3) c = ax + az === 3 ? LAMP : "accent";
        else if (ax + az === 5) c = "light";
        else if (ax < 7 && az < 4 && mod(x + z, 4) === 0) c = "second";
        g.set(x, 4, z, c);
      }
      for (let z = -6; z <= 6; z += 2) for (const x of [-10, 10]) {
        g.set(x, 4, z, GOLD);
        g.fine(x + Math.sign(x) * .75, 3.75, z, "accent");
      }
    });
    g.box(-4, -2, 5, 5, -3, -1, "second");
    g.box(-4, -2, 5, 5, 1, 3, "accent");
    for (const [x, z] of [[-4.25, -3.25], [-1.75, -.75], [-4.25, 3.25], [-1.75, .75]]) g.fine(x, 5.25, z, GOLD);
    g.box(3, 4, 5, 5, 1, 2, GOLD);
    g.part("flame", { pivot: [4, 6, 2], anim: { kind: "flicker", speed: 9 }, glow: true, halo: 1.4 }, () => {
      g.set(4, 6, 2, FLAME);
      g.fine(4, 7.25, 2, LAMP);
    });
    g.light({ at: [4, 7, 2], color: FLAME, intensity: 2.5, range: 10, part: "flame" });
    g.emit({ at: [4, 7.5, 2], dir: [0, 1.2, 0], spread: .3, swirl: .8, rate: 2, life: 2, size: .3, grow: 2.2, drag: .5, colors: [SMOKE] });
    g.box(5, 7, 5, 6, -4, -2, WOOD);
    g.box(5, 7, 6, 6, -4, -2, GOLD);
    for (const [x, z] of [[5.25, -4.25], [6.25, -3.75], [7.25, -2.25]]) g.fine(x, 7.25, z, GOLD);
    g.emit({ at: [0, 3, 0], area: [18, 0, 12], dir: [0, -1.2, 0], spread: .6, rate: 12, life: 1, size: .25, grow: 0, colors: [LAMP, "accent", WHITE], glow: true });
    g.emit(sparkle([0, 6, 0], [22, 6, 14], [LAMP, VIOLET], 4, .5));
  },
  motorbike(g, o) {
    for (const x of [-6, 7]) g.wheel(x, 3, 0, 0, 2.6, TIRE, RIM, -11, RIM, HUB);
    for (const s of [-1, 1]) g.line([-6, 3, s], [-1, 6, s], "main");
    g.box(-2, 2, 3, 5, -1, 1, IRON);
    g.surface((x, y, _z, c) => {
      if (c === IRON && x > -2.6 && x < 2.6 && y > 2.6 && y < 5.6 && Math.round(y * 2) & 1) return "#3a3850";
    });
    g.mat("paint", () => {
      g.box(-1, 4, 6, 7, -1, 1, "main");
      g.box(-7, -5, 6, 6, -1, 1, "main");
      for (let a = 0; a <= 8; a++) {
        const t = Math.PI * (.1 + a * .1);
        g.set(7 + Math.round(Math.cos(t) * 3.4), 3 + Math.round(Math.sin(t) * 3.4), 0, "main");
        g.set(-6 + Math.round(Math.cos(t + .3) * 3.4), 3 + Math.round(Math.sin(t + .3) * 3.4), 0, "main");
      }
    });
    g.box(0, 3, 7, 7, 0, 0, "light");
    g.fine(1.25, 7.75, 0, GOLD);
    g.box(-5, -1, 7, 7, -1, 1, "dark");
    for (const s of [-1, 1]) g.line([7, 3, s], [5, 9, s], RIM);
    g.box(5, 5, 9, 9, -3, 3, "dark");
    for (const s of [-1, 1]) {
      g.set(5, 9, s * 3, "accent");
      g.set(5, 10, s * 3, RIM);
    }
    g.box(5, 9, 6, 6, 0, 0, "accent");
    g.part("light", { pivot: [6, 8, 0], glow: true, halo: 1.3 }, () => g.set(6, 8, 0, LAMP));
    g.beam({ at: [6.6, 8, 0], dir: [1, -.2, 0], length: 9, radius: 2, color: LAMP, opacity: .3, part: "light" });
    g.light({ at: [8, 8, 0], color: LAMP, intensity: 2.2, range: 11, part: "light" });
    g.part("tailLight", { pivot: [-8, 6, 0], glow: true, twinkle: { speed: .8, low: .5 } }, () => g.set(-8, 6, 0, RED));
    g.line([-2, 3, 2], [-8, 4, 2], RIM);
    g.set(-9, 4, 2, IRON);
    g.emit(exhaust([-10, 4, 2], [-3, .5, 0]));
    g.emit({ at: [-9.5, 4, 2], dir: [-4, .6, 0], spread: .8, rate: 0, burst: { period: 2.6, count: 7 }, life: .35, size: .5, grow: .3, colors: [FLAME], ramp: [WHITE, LAMP, FLAME, EMBER], glow: true });
    g.emit(dust([-6, 0, 0], [2, 0, 3]));
    if (o.tail) g.part("tail", { pivot: [-6, 8, 0], anim: { kind: "swing", axis: "y", amp: .3, speed: 6 } }, () => {
      g.box(-8, -7, 8, 10, -1, 1, "main");
      g.box(-10, -9, 10, 12, -1, 1, "main");
      g.box(-10, -9, 13, 13, -1, 1, "light");
    });
  },
  bus(g, o) {
    g.mat("paint", () => {
      g.box(-11, 11, 2, 10, -4, 4, "main");
      g.box(-11, 11, 4, 4, -4, 4, "second");
      g.box(-11, 11, 10, 10, -4, 4, "light");
      g.box(-6, 4, 11, 11, -2, 2, "light");
    });
    g.part("windows", { pivot: [0, 7, 0], glow: true, twinkle: { speed: .5, low: .75 } }, () => {
      for (let x = -9; x <= 8; x++) if (x % 3 !== 0) for (const z of [-4, 4]) g.box(x, x, 7, 8, z, z, GLASS);
    });
    g.surface((x, y, z, c, p) => {
      if (p === "windows" && Math.abs(y - 7.5) < .3 && x - Math.round(x) < 0 && hash3(Math.round(x), 0, Math.sign(z)) > .45) return "#3a3050";
    });
    g.box(11, 11, 6, 9, -3, 3, GLASS);
    for (let k = 0; k < 4; k++) for (const z of [-1.75, 1.25]) g.fine(11.25, 6.25 + k * .5, z + k * .5, BLACK);
    g.part("sign", { pivot: [11, 10, 0], glow: true }, () => g.box(11, 11, 10, 10, -2, 2, "accent"));
    for (let z = -2; z <= 2; z += .5) if (hash3(z * 4, 1, 3) > .4) g.fine(11.25, 10.25, z, LAMP);
    g.box(-1, 1, 2, 8, 4, 4, "dark");
    g.box(-1, 1, 5, 7, 4, 4, GLASS);
    g.fine(0, 6, 4.25, "dark");
    for (const s of [-1, 1]) {
      g.box(12, 12, 8, 9, s * 5, s * 5, "dark");
      g.set(11, 9, s * 5, "dark");
    }
    g.part("lights", { pivot: [11, 4, 0], glow: true, halo: 1.2 }, () => {
      g.set(11, 4, -3, LAMP);
      g.set(11, 4, 3, LAMP);
    });
    for (const z of [-3, 3]) g.beam({ at: [11.6, 4, z], dir: [1, -.1, 0], length: 8, radius: 1.8, color: LAMP, opacity: .28, part: "lights" });
    g.part("tail", { pivot: [-11, 4, 0], glow: true, twinkle: { speed: .8, low: .55 } }, () => {
      g.set(-11, 4, -3, RED);
      g.set(-11, 4, 3, RED);
    });
    g.box(12, 12, 2, 2, -4, 4, RIM);
    g.box(-12, -12, 2, 2, -4, 4, RIM);
    g.surface((x, y, z, c, p) => {
      if (p || (c !== "main" && c !== "second") || Math.abs(z) < 4.1) return;
      for (const wx of [-7, 7]) {
        const d = Math.hypot(x - wx, y - 2);
        if (y > 2 && d > 2.2 && d < 2.8) return "dark";
      }
    });
    for (const x of [-7, 7]) for (const z of [-5, 5]) g.wheel(x, 2, z, z, 2, TIRE, RIM, -7, RIM, HUB);
    if (o.ears) for (const x of [-8, 8]) {
      g.box(x - 1, x, 11, 12, -1, 0, "dark");
      g.fine(x - .5, 11.75, .75, PINK);
    }
    g.emit(exhaust([-12, 1, 3], [-3, .5, 0], true));
    g.emit(dust([-7, 0, 0], [2, 0, 10]));
  },
  sled(g) {
    for (const z of [-3, 3]) {
      g.box(-8, 8, 0, 0, z, z, RIM);
      g.set(9, 1, z, RIM);
      g.box(10, 10, 2, 3, z, z, RIM);
      g.set(9, 4, z, RIM);
      g.box(-5, -5, 1, 1, z, z, RIM);
      g.box(5, 5, 1, 1, z, z, RIM);
    }
    g.box(-7, 7, 2, 2, -3, 3, WOOD);
    g.mat("paint", () => {
      g.box(-7, 6, 3, 4, -3, -3, "main");
      g.box(-7, 6, 3, 4, 3, 3, "main");
      g.box(-8, -7, 3, 8, -3, 3, "main");
    });
    g.box(-8, -7, 8, 8, -3, 3, "accent");
    g.box(-7, 6, 4, 4, -3, -3, "accent");
    g.box(-7, 6, 4, 4, 3, 3, "accent");
    g.box(-5, -2, 3, 6, -2, 1, "second");
    g.box(-4, -3, 7, 7, -1, 0, "light");
    g.box(0, 3, 3, 5, 0, 2, "light");
    g.box(0, 3, 4, 4, 1, 1, RED);
    g.box(-6, -4, 3, 5, 0, 2, RED);
    g.box(-6, -5, 3, 4, -2, -1, MINT);
    g.surface((x, y, z, c) => {
      if (c === RED && x < -3.6 && (Math.abs(x + 5) < .3 || Math.abs(z - 1) < .3)) return GOLD;
      if (c === MINT && (Math.abs(x + 5.25) < .1 || Math.abs(z + 1.25) < .1)) return WHITE;
    });
    g.fine(-5.25, 5.75, 1.25, GOLD);
    g.fine(-4.75, 5.75, .75, GOLD);
    g.box(7, 7, 5, 7, 0, 0, WOOD);
    g.part("lantern", { pivot: [7, 8, 0], glow: true, halo: 1.4, twinkle: { speed: .4, low: .85 } }, () => g.set(7, 8, 0, LAMP));
    g.light({ at: [7, 9, 0], color: LAMP, intensity: 2, range: 10, part: "lantern" });
    g.part("bells", { pivot: [7, 4, 0], anim: { kind: "swing", axis: "x", amp: .3, speed: 7 }, glow: true }, () => {
      g.set(7, 4, -3, GOLD);
      g.set(7, 4, 3, GOLD);
    });
    g.emit({ at: [7, 4, 0], area: [0, 0, 6], dir: [0, 1, 0], spread: 1.4, rate: 0, burst: { period: .9, count: 3 }, life: .6, size: .2, grow: 0, colors: [LAMP, WHITE], glow: true });
    g.emit({ at: [-9, .5, 0], area: [0, 0, 6], dir: [-2.5, 2.5, 0], spread: 1.2, gravity: 8, rate: 16, life: .7, size: .35, grow: .8, colors: [WHITE, SNOW] });
    g.emit({ at: [0, 16, 0], area: [22, 1, 12], dir: [.3, -2, 0], spread: .4, swirl: .4, rate: 8, life: 4, size: .3, grow: .8, colors: [WHITE, SNOW] });
  },
  wagon(g) {
    g.box(-7, 7, 4, 4, -4, 4, WOOD);
    for (const z of [-4, 4]) g.box(-7, 7, 5, 6, z, z, WOOD);
    for (const x of [-7, 7]) g.box(x, x, 5, 5, -4, 4, WOOD);
    for (let x = -6; x <= 6; x++) for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * Math.PI;
      g.set(x, 6 + Math.round(Math.sin(a) * 5), Math.round(Math.cos(a) * 4.5), x % 3 === 0 ? "second" : CANVAS);
    }
    g.disc(-2, -1, 1.4, 5, 7, WOOD);
    g.disc(-2, -1, 1.4, 6, 6, IRON);
    g.box(1, 3, 5, 6, 0, 2, WOOD);
    for (const [x, z] of [[1.25, .25], [2.25, 1.25], [2.75, .75], [1.75, 1.75]]) g.fine(x, 6.75, z, RED);
    g.ellipsoid(-5, 6, 1, 2, 1, 2, (x, y, z) => (mod(x * 5 + y * 3 + z * 7, 4) === 0 ? "accent" : mod(x + z, 3) === 0 ? "second" : LEAF), true);
    for (const x of [-4, 4]) for (const z of [-5, 5]) g.wheel(x, 3, z, z, 3, WOOD_DARK, IRON, -4, WOOD, null);
    g.box(8, 12, 4, 4, 0, 0, WOOD);
    g.box(12, 12, 4, 4, -2, 2, WOOD);
    g.box(0, 1, 5, 6, 5, 5, WOOD);
    g.fine(.5, 5.25, 5.25, IRON);
    g.set(7, 11, 0, WOOD);
    g.part("lantern", { pivot: [8, 11, 0], anim: { kind: "swing", axis: "x", amp: .3, speed: 4 }, glow: true, halo: 1.4 }, () => g.set(8, 10, 0, LAMP));
    g.light({ at: [8, 10, 0], color: LAMP, intensity: 2.2, range: 10, part: "lantern" });
    g.emit({ at: [0, 9, 0], area: [14, 8, 10], dir: [0, .5, 0], spread: .8, swirl: .6, rate: 5, life: 2, size: .25, grow: 0, colors: ["#d9ff7a", LAMP], glow: true });
    g.emit(dust([-4, 0, 0], [2, 0, 11]));
  },
};

export type FigureTraits = { id?: string; bg: string; skin: string; head: "round" | "box" | "ghost"; ears: string; eyes: string; mouth: string; remodel?: boolean; custom?: AvatarCustom };

type FigureKit = { g: Grid; skin: Paint; cloth: Paint; clothDark: Paint; top: number; headY: number; box: boolean };
// Postavy, které místo nohou mají ocas, sukni nebo chapadla.
const LEGLESS = new Set(["mermaid", "princess"]);

/** Brim hat: crown of the hat sits on top of the head, brim around it. */
function hat(k: FigureKit, crown: Paint, brim: Paint, height = 3, brimR = 6.5, crownR = 4) {
  k.g.disc(0, 0, brimR, k.top - 1, k.top - 1, brim);
  k.g.disc(0, 0, crownR, k.top, k.top + height - 1, crown);
  k.g.ringY(0, 0, crownR, k.top, shade(String(crown), .7));
}
function helmet(k: FigureKit, c: Paint) {
  k.g.ellipsoid(0, k.headY + 1, 0, 6, 5, 6, (x, y, z) => (z > 3 && y < 3 && Math.abs(x) < 5 ? GLASS : c), true);
}
function inHand(k: FigureKit, draw: () => void, name = "tool") {
  k.g.part(name, { pivot: [6, 4, 0], anim: { kind: "swing", axis: "x", amp: .18, speed: 2.4 } }, draw);
}

// Doplňky, podle kterých se postavičky poznají (klobouky, nástroje, křídla…), a jejich efekty.
const FIGURE_KITS: Record<string, (k: FigureKit) => void> = {
  ninja(k) {
    k.g.box(-5, 5, 13, 14, 4, 6, BLACK);
    k.g.part("ties", { pivot: [0, 18, -5], anim: { kind: "swing", axis: "y", amp: .5, speed: 5 } }, () => k.g.box(-1, 1, 17, 18, -7, -6, RED));
    k.g.line([-3, 5, -3], [3, 11, -3], "#9aa4c4");
    k.g.box(3, 4, 11, 12, -3, -3, BLACK);
    k.g.box(2, 3, 10, 10, -3, -3, GOLD);
    k.g.part("shuriken", { pivot: [9, 10, 0], anim: { kind: "orbit", axis: "y", center: [0, 10, 0], speed: 2.4 } }, () => {
      k.g.set(9, 10, 0, RIM);
      for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) k.g.fine(9 + x * .75, 10 + y * .75, 0, RIM);
    });
    k.g.emit({ at: [0, 6, 0], area: [8, 10, 6], dir: [0, .5, 0], spread: 2, drag: 2, rate: 0, burst: { period: 5, count: 14 }, life: 1, size: .7, grow: 2.6, colors: [SMOKE, SMOKE_DARK] });
  },
  king(k) {
    k.g.part("cape", { pivot: [0, 10, -3], anim: { kind: "swing", axis: "x", amp: .08, speed: 1.8 } }, () => {
      k.g.box(-5, 5, 1, 10, -3, -3, RED);
      k.g.box(-5, 5, 10, 10, -3, -3, WHITE);
      k.g.box(-5, 5, 1, 1, -3, -3, WHITE);
      for (let x = -4; x <= 4; x += 2) k.g.fine(x, 10.25, -3.25, BLACK);
    });
    inHand(k, () => k.g.box(6, 6, 4, 11, 1, 1, GOLD));
    k.g.part("jewel", { pivot: [6, 4, 0], anim: { kind: "swing", axis: "x", amp: .18, speed: 2.4 }, glow: true, halo: 1.3, twinkle: { speed: 1, low: .7 } }, () => k.g.box(5, 7, 12, 13, 0, 2, RED));
    k.g.light({ at: [6, 13, 1], color: RED, intensity: 1.5, range: 8, part: "jewel" });
    k.g.emit(sparkle([0, k.top, 0], [8, 2, 8], [LAMP, WHITE], 3));
  },
  founder(k) {
    k.g.box(-4, -1, 16, 16, 6, 6, BLACK);
    k.g.box(1, 4, 16, 16, 6, 6, BLACK);
    k.g.box(0, 0, 5, 9, 3, 3, RED);
    k.g.part("medal", { pivot: [-2, 8, 3], glow: true, twinkle: { speed: .7, low: .7 } }, () => k.g.fine(-2.25, 7.75, 2.75, GOLD));
  },
  chemik(k) {
    k.g.box(-4, 4, 4, 10, -2, 2, HAT_WHITE);
    k.g.box(-6, 6, 9, 9, -1, 1, HAT_WHITE);
    k.g.box(-4, 4, 17, 17, 5, 6, "#3ddc97");
    inHand(k, () => k.g.box(6, 6, 5, 6, 1, 2, DOME));
    k.g.part("brew", { pivot: [6, 4, 0], anim: { kind: "swing", axis: "x", amp: .18, speed: 2.4 }, glow: true, halo: 1.3, twinkle: { speed: 1.5, low: .6 } }, () => k.g.box(6, 6, 4, 4, 1, 2, MINT));
    k.g.light({ at: [6, 5, 2], color: MINT, intensity: 1.8, range: 8, part: "brew" });
    k.g.emit({ at: [6, 7, 2], dir: [0, 1.5, 0], spread: .5, swirl: .8, rate: 5, life: 1, size: .25, grow: 1.4, colors: [MINT, WHITE], glow: true });
  },
  captain(k) {
    hat(k, HAT_WHITE, BLACK, 2, 5.5, 5);
    k.g.box(-1, 1, k.top, k.top + 1, 5, 5, GOLD);
    for (const sx of [-1, 1]) k.g.box(sx * 4, sx * 5, 10, 10, -1, 1, GOLD);
  },
  "sea-wolf"(k) {
    hat(k, BLACK, BLACK, 2, 6.5);
    k.g.box(-1, 1, k.top + 1, k.top + 1, 4, 4, WHITE);
    k.g.box(1, 3, 16, 17, 6, 6, BLACK);
    k.g.line([1, 18, 5], [5, 15, 4], BLACK);
  },
  mermaid(k) {
    k.g.part("tail", { pivot: [0, 3, 0], anim: { kind: "swing", axis: "z", amp: .18, speed: 2.2 } }, () => {
      k.g.box(-3, 3, 0, 3, -2, 2, "#2fb8a8");
      k.g.box(-2, 2, -2, -1, -1, 1, "#2fb8a8");
      k.g.box(-5, -2, -3, -3, -1, 1, "#7ee0d0");
      k.g.box(2, 5, -3, -3, -1, 1, "#7ee0d0");
    });
    k.g.surface((x, y, z, c, p) => {
      if (p === "tail" && c === "#2fb8a8" && mod(Math.round(x * 2) + Math.round(y * 2) * 2 + Math.round(z * 2), 4) === 0) return "#7ee0d0";
    });
    k.g.emit({ at: [0, 18, 3], area: [10, 6, 4], dir: [0, 1.2, 0], spread: .4, swirl: .6, rate: 3, life: 1.6, size: .25, grow: 1.4, colors: ["#bfe6ff", WHITE] });
  },
  fairy(k) {
    for (const sx of [-1, 1]) k.g.part(`wing${sx}`, { pivot: [sx * 2, 8, -3], anim: { kind: "swing", axis: "y", amp: .45, speed: 9, phase: sx > 0 ? 0 : Math.PI } }, () => {
      k.g.box(sx * 3, sx * 8, 7, 12, -3, -3, DOME);
      k.g.box(sx * 3, sx * 6, 4, 6, -3, -3, DOME);
      for (let i = 0; i < 4; i++) k.g.fine(sx * (3.5 + i), 8 + i * .5, -3, "#e6c8ff");
    });
    inHand(k, () => k.g.box(6, 6, 4, 9, 1, 1, GOLD));
    k.g.part("wandStar", { pivot: [6, 4, 0], anim: { kind: "swing", axis: "x", amp: .18, speed: 2.4 }, glow: true, halo: 1.6, twinkle: { speed: 2, low: .6 } }, () => k.g.set(6, 10, 1, LAMP));
    k.g.light({ at: [6, 10, 1], color: LAMP, intensity: 2, range: 9, part: "wandStar" });
    k.g.emit({ at: [0, 10, -3], area: [14, 10, 4], dir: [0, -.6, 0], spread: .5, swirl: .8, rate: 8, life: 1.4, size: .22, grow: 0, colors: [LAMP, WHITE, PINK], glow: true });
  },
  ranger(k) {
    hat(k, "#6b8a3a", "#4e6a2a", 2, 7);
    k.g.box(-1, 1, k.top, k.top, 4, 4, GOLD);
    k.g.line([-4, 4, -3], [4, 11, -3], WOOD);
    k.g.box(-2, 0, 6, 9, -4, -3, "#6a4a2a");
  },
  knight(k) {
    k.g.ellipsoid(0, k.headY + 1, 0, 6, 5, 6, (x, y, z) => (z > 4 && y < 2 && y > -2 && Math.abs(x) < 4 ? BLACK : RIM), true);
    for (let x = -3; x <= 3; x += 2) k.g.fine(x, k.headY + .75, 6.25, RIM);
    k.g.part("plume", { pivot: [0, k.top + 1, 0], anim: { kind: "swing", axis: "x", amp: .2, speed: 3 } }, () => k.g.box(0, 0, k.top + 1, k.top + 3, -2, 1, RED));
    k.g.box(-3, 3, 6, 9, 3, 3, RIM);
    for (const sx of [-1, 1]) k.g.box(sx * 4, sx * 6, 9, 10, -1, 1, RIM);
    inHand(k, () => {
      k.g.box(6, 6, 5, 14, 1, 1, RIM);
      k.g.box(5, 7, 5, 5, 0, 2, GOLD);
      k.g.fine(6, 14.75, 1, WHITE);
    });
    k.g.box(-7, -7, 4, 9, -1, 3, "#5a6cff");
    k.g.box(-7, -7, 6, 7, 1, 1, GOLD);
    k.g.box(-7, -7, 4, 9, -1, -1, GOLD);
  },
  princess(k) {
    for (let y = 0; y <= 5; y++) k.g.disc(0, 0, 5 - y * .4, y, y, y % 2 ? k.cloth : shade(String(k.cloth), 1.2));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      k.g.fine(Math.cos(a) * 5.3, .25, Math.sin(a) * 5.3, GOLD);
    }
    k.g.part("wand", { pivot: [6, 4, 0], anim: { kind: "swing", axis: "z", amp: .3, speed: 3 } }, () => k.g.box(6, 6, 4, 8, 1, 1, GOLD));
    k.g.part("wandStar", { pivot: [6, 4, 0], anim: { kind: "swing", axis: "z", amp: .3, speed: 3 }, glow: true, halo: 1.5 }, () => {
      k.g.box(5, 7, 9, 9, 1, 1, LAMP);
      k.g.box(6, 6, 8, 10, 1, 1, LAMP);
    });
    k.g.light({ at: [6, 9, 1], color: LAMP, intensity: 1.8, range: 8, part: "wandStar" });
    k.g.emit({ at: [6, 10, 1], dir: [0, .8, 0], spread: 1.2, swirl: 1, rate: 7, life: 1, size: .22, grow: 0, colors: [LAMP, PINK], glow: true });
  },
  diver(k) {
    k.g.ellipsoid(0, k.headY, 0, 7, 7, 7, (x, y, z) => (z > 3 && Math.abs(x) < 4 && Math.abs(y) < 4 ? GLASS : BRASS));
    for (const [x, y] of [[-4, 0], [4, 0], [0, 4]]) k.g.set(x, k.headY + y, 6, "#8a6a2a");
    k.g.frame(-3, 3, k.headY - 3, k.headY + 3, 7, "z", 1, BRASS);
    k.g.box(-3, 3, 5, 10, -4, -3, BRASS);
    k.g.emit({ at: [0, k.top + 2, 0], dir: [0, 2, 0], spread: .6, swirl: 1, rate: 5, life: 1.8, size: .3, grow: 1.4, colors: ["#bfe6ff", WHITE] });
  },
  octopus(k) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const x = Math.round(Math.cos(a) * 3), z = Math.round(Math.sin(a) * 3);
      k.g.part(`arm${i}`, { pivot: [x, 4, z], anim: { kind: "swing", axis: Math.abs(x) > Math.abs(z) ? "z" : "x", amp: .3, speed: 3, phase: i } }, () => {
        k.g.line([x, 4, z], [Math.round(x * 1.9), 0, Math.round(z * 1.9)], k.skin);
        k.g.set(Math.round(x * 1.9), 0, Math.round(z * 1.9), shade(String(k.skin), 1.3));
        k.g.fine(x * 1.5, 2, z * 1.5 + .5, shade(String(k.skin), 1.4));
      });
    }
    k.g.emit({ at: [0, 18, 0], area: [8, 4, 6], dir: [0, 1.2, 0], spread: .4, swirl: .6, rate: 2, life: 1.8, size: .25, grow: 1.4, colors: ["#bfe6ff", WHITE] });
  },
  frog(k) {
    for (const sx of [-1, 1]) {
      k.g.ellipsoid(sx * 3, k.top - 1, 1, 2, 2, 2, k.skin);
      k.g.set(sx * 3, k.top - 1, 3, WHITE);
      k.g.set(sx * 3, k.top - 1, 4, BLACK);
      k.g.fine(sx * 3 + .25, k.top - .75, 4.25, WHITE);
    }
  },
  penguin(k) {
    k.g.box(-3, 3, 4, 9, 3, 3, WHITE);
    k.g.box(-2, 2, 12, 14, 3, 6, WHITE);
    k.g.box(-1, 1, 14, 14, 6, 7, FLAME);
    k.g.box(-3, -1, 0, 0, 0, 3, FLAME);
    k.g.box(1, 3, 0, 0, 0, 3, FLAME);
    k.g.box(-4, 4, 10, 10, -2, 3, RED);
    k.g.part("scarf", { pivot: [3, 10, 3], anim: { kind: "swing", axis: "z", amp: .2, speed: 3 } }, () => k.g.box(3, 3, 7, 9, 3, 3, RED));
    k.g.emit({ at: [0, 22, 0], area: [12, 2, 8], dir: [0, -1.5, 0], spread: .3, rate: 3, life: 3, size: .25, grow: 1, colors: [WHITE] });
  },
  unicorn(k) {
    for (let i = 0; i < 4; i++) k.g.set(0, k.top + i, 3 - Math.floor(i / 2), i % 2 ? GOLD : LAMP);
    k.g.part("hornTip", { pivot: [0, k.top + 4, 2], glow: true, halo: 1.5, twinkle: { speed: 1.2, low: .6 } }, () => k.g.set(0, k.top + 4, 1, WHITE));
    const mane = ["#ff7a8a", "#ffd24d", "#3ddc97", "#5ab8ff", "#a87bff"];
    k.g.part("mane", { pivot: [0, k.top, -3], anim: { kind: "swing", axis: "x", amp: .15, speed: 3 } }, () => {
      mane.forEach((c, i) => k.g.box(-1, 1, k.top - i * 2, k.top - i * 2 + 1, -5 - Math.floor(i / 2), -4 - Math.floor(i / 2), c as Paint));
    });
    k.g.emit({ at: [0, k.top + 3, 2], dir: [0, .8, 0], spread: 1.4, swirl: 1, rate: 6, life: 1.2, size: .22, grow: 0, colors: mane as Paint[], glow: true });
  },
  koala(k) {
    for (const sx of [-1, 1]) k.g.ellipsoid(sx * 5, k.top - 2, 0, 2, 2, 1, (x, y, z) => (z > 0 && Math.abs(x) < 2 && Math.abs(y) < 2 ? "#f0c8d8" : "#8a8aa0"));
    k.g.box(-1, 1, 13, 15, 5, 6, BLACK);
    k.g.fine(-.25, 14.75, 6.25, "#6a6080");
  },
  llama(k) {
    for (const sx of [-1, 1]) k.g.box(sx * 3, sx * 3, k.top, k.top + 3, 0, 0, k.skin);
    k.g.disc(0, 0, 4.5, 4, 10, (x, y, z) => ((x + y + z) % 2 ? k.cloth : shade(String(k.cloth), 1.15)));
    k.g.box(-4, 4, 7, 7, -3, 3, RED);
    for (let x = -4; x <= 4; x += 2) k.g.fine(x, 6.75, 4.25, LAMP);
  },
  capybara(k) {
    k.g.box(-2, 2, 12, 14, 5, 7, shade(String(k.skin), .85));
    k.g.box(-1, 1, 14, 14, 7, 7, BLACK);
    k.g.ellipsoid(0, k.top + 1, 0, 2, 1, 2, FLAME);
    k.g.set(0, k.top + 3, 0, LEAF);
    k.g.fine(.75, k.top + 3.25, 0, LEAF);
  },
  yeti(k) {
    k.g.disc(0, 0, 5, 3, 11, (x, y, z) => ((x * 3 + y * 7 + z * 5) % 4 === 0 ? ICE : SNOW));
    for (const sx of [-1, 1]) k.g.line([sx * 4, k.top - 1, 0], [sx * 6, k.top + 2, 0], ICE);
    k.g.emit({ at: [0, 22, 0], area: [12, 2, 8], dir: [0, -1.5, 0], spread: .3, swirl: .4, rate: 5, life: 3, size: .25, grow: 1, colors: [WHITE] });
    k.g.emit({ at: [0, 13, 7], dir: [0, .4, 1.2], spread: .3, drag: 1.2, rate: 1, life: 1.4, size: .35, grow: 2.4, colors: [WHITE, SMOKE] });
  },
  doctor(k) {
    k.g.box(-4, 4, 4, 10, -2, 2, HAT_WHITE);
    k.g.box(-3, 3, 4, 4, 2, 2, HAT_WHITE);
    k.g.line([-3, 10, 3], [0, 7, 3], BLACK);
    k.g.line([3, 10, 3], [0, 7, 3], BLACK);
    k.g.box(0, 0, 6, 6, 3, 3, RIM);
    k.g.disc(0, 4, 1.5, k.top - 1, k.top - 1, RIM);
    k.g.box(-1, 1, 7, 9, -3, -3, RED);
    k.g.box(-2, 2, 8, 8, -3, -3, RED);
    k.g.fine(2.75, 8.75, 2.25, BLUE);
  },
  chef(k) {
    k.g.disc(0, 0, 4, k.top, k.top + 1, HAT_WHITE);
    k.g.ellipsoid(0, k.top + 4, 0, 5, 3, 5, HAT_WHITE);
    k.g.box(-4, 4, 4, 10, 3, 3, HAT_WHITE);
    inHand(k, () => {
      k.g.box(6, 6, 4, 10, 1, 1, WOOD);
      k.g.box(5, 7, 11, 12, 1, 1, WOOD);
    });
    k.g.emit(smoke([0, k.top + 8, 0], 1));
  },
  firefighter(k) {
    k.g.ellipsoid(0, k.headY + 2, 0, 6, 4, 6, "#e0362c", true);
    k.g.disc(0, 0, 7, k.headY + 2, k.headY + 2, "#e0362c");
    k.g.box(-1, 1, k.headY + 3, k.headY + 5, 5, 6, GOLD);
    k.g.box(-4, 4, 5, 5, -2, 2, LAMP);
    k.g.box(-4, 4, 8, 8, -2, 2, LAMP);
    inHand(k, () => k.g.box(6, 6, 4, 6, 1, 1, BRASS));
    k.g.emit({ at: [6, 3, 1.5], dir: [3, -.5, 2], spread: 1, gravity: 10, rate: 12, life: .6, size: .25, grow: .8, colors: [WATER, WHITE] });
  },
  detective(k) {
    hat(k, "#8a6a4a", "#6a4a2a", 3, 5.5);
    k.g.box(-1, 1, k.top - 1, k.top - 1, 5, 7, "#6a4a2a");
    k.g.box(-4, 4, 4, 10, -2, 2, "#b08a5a");
    inHand(k, () => {
      k.g.box(6, 6, 4, 7, 1, 1, WOOD);
      k.g.wheel(6, 9, 1, 1, 1.5, RIM, GLASS);
    });
  },
  pilot(k) {
    k.g.ellipsoid(0, k.headY + 1, 0, 6, 5, 6, "#8a5a3c", true);
    k.g.box(-4, 4, k.top - 1, k.top - 1, 5, 6, BLACK);
    for (const sx of [-2, 2]) k.g.set(sx, k.top - 1, 7, GLASS);
    k.g.part("scarf", { pivot: [3, 10, -3], anim: { kind: "wave", amp: .8, speed: 7 } }, () => k.g.box(-6, 3, 10, 10, -3, -3, WHITE));
  },
  inventor(k) {
    k.g.box(-5, 5, k.top - 2, k.top - 2, -5, 6, "#6a5a4a");
    for (const sx of [-2, 2]) k.g.set(sx, k.top - 2, 7, LAMP);
    k.g.part("gear", { pivot: [0, 8, -4], anim: { kind: "spin", axis: "z", speed: 2 } }, () => {
      k.g.wheel(0, 8, -4, -4, 3, RIM, IRON);
      for (const [x, y] of [[0, 4], [0, -4], [4, 0], [-4, 0]]) k.g.set(x, 8 + y, -4, RIM);
    });
    inHand(k, () => k.g.box(6, 6, 4, 9, 1, 1, IRON));
    k.g.emit({ at: [6, 10, 1], dir: [0, 2, 0], spread: 4, gravity: 12, rate: 0, burst: { period: 1.6, count: 8 }, life: .5, size: .2, grow: 0, colors: [LAMP], ramp: [WHITE, LAMP, FLAME], glow: true });
  },
  archaeologist(k) {
    hat(k, "#c8a46a", "#a8844a", 2, 7);
    k.g.box(-4, 4, k.top, k.top, -4, 4, "#6a4a2a");
    inHand(k, () => k.g.box(6, 6, 4, 8, 1, 1, WOOD));
    k.g.part("torch", { pivot: [6, 4, 0], anim: { kind: "swing", axis: "x", amp: .18, speed: 2.4 }, glow: true, halo: 1.5 }, () => k.g.box(6, 6, 9, 10, 1, 1, FLAME));
    k.g.light({ at: [6, 10, 1], color: FLAME, intensity: 2, range: 9, part: "torch" });
    k.g.emit(fire([6, 11, 1], [.3, 0, .3], 12, 2));
  },
  sailor(k) {
    k.g.disc(0, 0, 5, k.top - 1, k.top, HAT_WHITE);
    k.g.box(-1, 1, k.top, k.top, 4, 5, "#2a4a9a");
    k.g.box(-4, 4, 9, 10, -3, -3, "#2a4a9a");
    k.g.box(-2, 2, 8, 9, 3, 3, "#2a4a9a");
    k.g.fine(0, 7.75, 3.25, RED);
  },
  explorer(k) {
    hat(k, "#e8d8a8", "#c8b888", 3, 7);
    k.g.box(-4, 4, k.top, k.top, -4, 4, "#6b8a3a");
    k.g.box(-2, 2, 8, 8, 3, 4, BLACK);
    k.g.box(-2, -1, 8, 8, 5, 5, GLASS);
    k.g.box(1, 2, 8, 8, 5, 5, GLASS);
  },
  elf(k) {
    for (const sx of [-1, 1]) k.g.line([sx * 5, k.headY, 0], [sx * 8, k.headY + 3, 0], k.skin);
    k.g.cone(0, 0, 5, k.top - 1, 6, LEAF);
    k.g.part("bell", { pivot: [0, k.top + 5, 0], anim: { kind: "swing", axis: "z", amp: .4, speed: 4 }, glow: true }, () => k.g.set(2, k.top + 5, 0, GOLD));
    k.g.emit(sparkle([0, 10, 0], [14, 16, 8], ["#d9ff7a", LAMP], 3));
  },
  dwarf(k) {
    k.g.ellipsoid(0, 10, 3, 4, 4, 2, "#b8622a");
    k.g.box(-1, 1, 6, 7, 4, 5, "#b8622a");
    k.g.fine(0, 5.75, 5.25, GOLD);
    k.g.ellipsoid(0, k.headY + 2, 0, 6, 4, 6, RIM, true);
    k.g.set(0, k.top + 2, 0, GOLD);
    k.g.part("pick", { pivot: [6, 4, 0], anim: { kind: "swing", axis: "z", amp: .5, speed: 3 } }, () => {
      k.g.box(6, 6, 4, 11, 1, 1, WOOD);
      k.g.box(4, 8, 12, 12, 1, 1, IRON);
    });
    k.g.emit({ at: [8, 4, 1], dir: [0, 2, 0], spread: 4, gravity: 14, rate: 0, burst: { period: Math.PI * 2 / 3, count: 6 }, life: .5, size: .2, grow: 0, colors: [LAMP], ramp: [WHITE, LAMP, FLAME], glow: true });
  },
  vampire(k) {
    k.g.part("cape", { pivot: [0, 11, -3], anim: { kind: "swing", axis: "x", amp: .1, speed: 1.6 } }, () => {
      k.g.box(-6, 6, 1, 11, -3, -3, BLACK);
      k.g.box(-6, 6, 1, 6, -3, -3, RED);
      k.g.box(-6, -5, 11, 13, -2, 2, RED);
      k.g.box(5, 6, 11, 13, -2, 2, RED);
    });
    k.g.set(-1, 12, 6, WHITE);
    k.g.set(1, 12, 6, WHITE);
    flier(k.g, "bat0", 9, k.top + 2, 1.5, 0, BLACK);
    flier(k.g, "bat1", 8, k.top - 4, -1.2, 2, BLACK);
  },
  mummy(k) {
    for (const cell of [...k.g.cells.values()]) if (cell.p === "" && (cell.y + cell.x) % 3 === 0 && cell.c !== "#16132b") k.g.set(cell.x, cell.y, cell.z, shade(String(k.skin), .82));
    k.g.part("strip", { pivot: [4, 10, 2], anim: { kind: "wave", amp: .6, speed: 4 } }, () => k.g.box(5, 9, 10, 10, 2, 2, String(k.skin) as Paint));
    k.g.emit({ at: [0, 2, 0], area: [10, 0, 8], dir: [0, .5, 0], spread: .6, drag: 1, rate: 2, life: 1.6, size: .4, grow: 2, colors: [DUST, DUST_DARK] });
  },
  "robot-dino"(k) {
    k.g.part("tail", { pivot: [0, 4, -3], anim: { kind: "swing", axis: "y", amp: .3, speed: 3 } }, () => {
      k.g.box(-2, 2, 3, 5, -6, -3, k.skin);
      k.g.box(-1, 1, 2, 3, -9, -7, k.skin);
    });
    k.g.part("plates", { pivot: [0, 10, -4], glow: true, twinkle: { speed: 1.6, chase: true, low: .3 } }, () => {
      for (let y = 6; y <= k.top + 1; y += 2) k.g.set(0, y, y > 10 ? -5 : -3, LAMP);
    });
  },
  phoenix(k) {
    for (const sx of [-1, 1]) k.g.part(`wing${sx}`, { pivot: [sx * 4, 9, -2], anim: { kind: "swing", axis: "z", amp: .35, speed: 5, phase: sx > 0 ? 0 : Math.PI }, glow: true, halo: 1.2 }, () => {
      for (let i = 0; i < 5; i++) k.g.box(sx * (5 + i), sx * (5 + i), 7 + Math.floor(i / 2), 11 - Math.floor(i / 3), -2, -2, i % 2 ? FLAME : LAMP);
    });
    k.g.light({ at: [0, k.top + 2, 0], color: FLAME, intensity: 2.5, range: 10 });
    k.g.emit({ at: [0, k.top + 2, 0], area: [6, 2, 4], dir: [0, 3, 0], spread: 1, rate: 18, life: .5, size: .35, grow: .2, colors: [FLAME], ramp: [WHITE, LAMP, FLAME, RED], glow: true });
  },
  cosmic(k) {
    helmet(k, "#3a2a6a");
    flier(k.g, "planet", 9, 14, .8, 0, VIOLET);
    k.g.emit({ at: [0, 12, 0], area: [16, 18, 10], dir: [0, 0, 0], spread: .3, swirl: .6, rate: 8, life: 1.4, size: .22, grow: 0, colors: [WHITE, LAMP, "#b8c1ff"], glow: true });
  },
  piratka(k) {
    hat(k, BLACK, BLACK, 2, 6.5);
    k.g.fine(0, k.top + .75, 4.25, WHITE);
    k.g.part("feather", { pivot: [2, k.top + 2, 0], anim: { kind: "swing", axis: "z", amp: .25, speed: 3 } }, () => k.g.line([2, k.top + 2, 0], [5, k.top + 6, -1], RED));
    inHand(k, () => {
      k.g.box(6, 6, 5, 12, 1, 1, RIM);
      k.g.box(5, 7, 5, 5, 1, 1, GOLD);
      k.g.fine(6, 12.75, 1, WHITE);
    });
  },
  kosmonautka(k) {
    helmet(k, HAT_WHITE);
    k.g.box(-3, 3, 5, 10, -4, -3, HAT_WHITE);
    k.g.part("lights", { pivot: [0, 8, 3], glow: true, twinkle: { speed: 3, low: .2 } }, () => {
      k.g.set(-1, 8, 3, RED);
      k.g.set(1, 8, 3, "#3ddc97");
    });
    k.g.part("antenna", { pivot: [3, k.top + 1, 0], anim: { kind: "swing", axis: "z", amp: .3, speed: 4 } }, () => {
      k.g.box(3, 3, k.top + 1, k.top + 3, 0, 0, IRON);
      k.g.set(3, k.top + 4, 0, LAMP);
    });
    k.g.part("jet", { pivot: [0, 4, -4], glow: true, anim: { kind: "flicker", speed: 18 }, halo: 1.3 }, () => {
      k.g.set(-2, 4, -4, FLAME);
      k.g.set(2, 4, -4, FLAME);
    });
    k.g.emit({ at: [0, 3, -4], area: [4, 0, 0], dir: [0, -3, -.5], spread: .6, rate: 14, life: .35, size: .3, grow: .3, colors: [FLAME], ramp: [WHITE, LAMP, FLAME], glow: true });
  },
};

const shade = (hex: string, k: number): Paint => {
  const n = parseInt(hex.slice(1, 7), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1)))).toString(16).padStart(2, "0");
  return `#${ch(n >> 16)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
};

/** Postavička z kostek podle vlastností SVG avatara (pro avatary bez 3D modelu); kouká ve směru +z. */
export function buildAvatarFigure(t: FigureTraits): FormModel {
  if (isEvolutionCharacter(t.id)) return buildEvolutionCharacter(t.id);
  const g = new Grid();
  if(t.remodel&&buildLegacyCharacter(g,t)){addEvolvedCosmetics(g,t.custom?{custom:t.custom}:undefined,true);return g.model(true);}
  const skin = t.skin as Paint, cloth = t.bg as Paint, clothDark = shade(t.bg, .62), clothLight = shade(t.bg, 1.35), skinDark = shade(t.skin, .7);
  const EYE = "#16132b", MOUTH = "#6b1f2a", SHOE = "#2a2340";
  const headY = 15;
  if (t.head === "ghost") {
    g.ellipsoid(0, headY, 0, 5, 5, 5, skin);
    for (let y = 3; y < headY; y++) g.disc(0, 0, 4.5 - (headY - y) * .05, y, y, skin);
    for (const x of [-3, 0, 3]) g.box(x, x + 1, 1, 2, -2, 2, skin);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const x = Math.round(Math.cos(a) * 3.6), z = Math.round(Math.sin(a) * 3.6);
      g.box(x, x, i % 2 ? 1 : 2, 2, z, z, skin);
    }
    g.part("arms", { pivot: [0, 9, 0], anim: { kind: "swing", axis: "z", amp: .12, speed: 2 } }, () => {
      g.box(-7, -5, 8, 9, -1, 1, skin);
      g.box(5, 7, 8, 9, -1, 1, skin);
    });
    g.emit({ at: [0, 1, 0], area: [8, 0, 8], dir: [0, .4, 0], spread: .5, drag: 1, rate: 3, life: 1.6, size: .4, grow: 2, colors: [WHITE, "#d8d0ff"] });
  } else {
    if (!LEGLESS.has(t.id ?? "")) {
      g.box(-3, -1, 1, 3, -1, 1, clothDark);
      g.box(1, 3, 1, 3, -1, 1, clothDark);
      g.box(-3, -1, 0, 0, -1, 2, SHOE);
      g.box(1, 3, 0, 0, -1, 2, SHOE);
      for (const sx of [-2, 2]) {
        for (const x of [-.75, -.25, .25, .75]) g.fine(sx + x, -.25, 2.25, "#4a4266");
        g.fine(sx - .25, .25, 1.75, WHITE);
        g.fine(sx + .25, .25, 1.75, WHITE);
      }
    }
    g.box(-4, 4, 4, 10, -2, 2, cloth);
    g.box(-4, 4, 4, 4, -2, 2, "#3a2a20");
    for (const x of [-.25, .25]) for (const y of [3.75, 4.25]) g.fine(x, y, 2.25, GOLD);
    g.box(-1, 1, 6, 9, 3, 3, clothLight);
    for (const y of [5.75, 7.25, 8.75]) g.fine(-.25, y, 3.25, clothDark);
    for (const sx of [-1, 1]) for (const [x, y] of [[1.75, 10.25], [1.75, 9.75], [2.25, 9.75], [2.25, 9.25]]) g.fine(sx * x, y, 2.25, WHITE);
    g.fine(-2.75, 8.25, 2.25, clothDark);
    g.fine(-2.25, 8.25, 2.25, clothDark);
    g.part("arms", { pivot: [0, 9, 0], anim: { kind: "swing", axis: "x", amp: .08, speed: 2.4 } }, () => {
      g.box(-6, -5, 6, 9, -1, 1, cloth);
      g.box(5, 6, 6, 9, -1, 1, cloth);
      g.box(-6, -5, 5, 5, -1, 1, clothLight);
      g.box(5, 6, 5, 5, -1, 1, clothLight);
      g.box(-6, -5, 4, 4, -1, 1, skin);
      g.box(5, 6, 4, 4, -1, 1, skin);
      g.fine(-5.25, 4.25, 1.75, skin);
      g.fine(5.25, 4.25, 1.75, skin);
    });
    if (t.head === "box") g.box(-5, 5, 11, 20, -4, 4, skin);
    else g.ellipsoid(0, headY, 0, 5, 5, 5, skin);
  }
  if (t.ears === "hair") g.ellipsoid(0, headY + 1, -1, 5, 5, 5, (x, y, z) => (z > 3 && y < 3 ? skin : clothDark), true);
  const face = t.head === "box" ? 5 : 6;
  // Oči a pusa leží na přední ploše hlavy; u kulaté hlavy o kostku blíž ke středu po stranách.
  const frontZ = (x: number, y: number) => {
    let z = face;
    while (z > 0 && !g.has(x, y, z)) z--;
    return z;
  };
  const front = (x: number, y: number, c: Paint) => g.set(x, y, frontZ(x, y), c);
  // Odlesk oka: jemná kostička na vnějším horním rohu, aby oko nezakryla zepředu.
  const shine = (x: number, side: number) => g.fine(x + side * .25, 16.25, frontZ(x, 16) + .25, WHITE);
  if (t.eyes === "visor") {
    for (let x = -4; x <= 4; x++) for (const y of [16, 17]) front(x, y, "#7fd8ff");
    for (const x of [-3.25, -2.75, -2.25]) g.fine(x, 17.25, frontZ(-3, 17) + .25, WHITE);
  } else if (t.eyes === "one") {
    for (const [x, y] of [[-1, 16], [0, 16], [1, 16], [0, 17], [0, 15]]) front(x, y, WHITE);
    front(0, 16, EYE);
    shine(0, -1);
  } else if (t.eyes === "big") for (const sx of [-2, 2]) {
    for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) front(sx + x - (sx < 0 ? 1 : 0), 16 + y, WHITE);
    front(sx, 16, EYE);
    shine(sx, Math.sign(sx));
  } else if (t.eyes === "sleepy") for (const sx of [-2, 2]) {
    front(sx - 1, 16, EYE);
    front(sx, 16, EYE);
  } else if (t.eyes === "goggles") for (const sx of [-2, 2]) {
    for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) front(sx + x, 16 + y, LAMP);
    front(sx, 16, GLASS);
    shine(sx, Math.sign(sx));
  } else for (const sx of [-2, 2]) {
    front(sx, 16, EYE);
    shine(sx, Math.sign(sx));
  }
  if (t.eyes !== "visor" && t.eyes !== "goggles") {
    const brow = shade(t.skin.startsWith("#") ? t.skin : "#ffb26b", .45);
    for (const sx of [-2, 2]) for (const dx of [-.25, .25]) g.fine(sx + dx, 17.75, frontZ(sx, 18) + .25, brow);
  }
  if (t.mouth === "open" || t.mouth === "teeth") {
    for (const x of [-1, 0, 1]) front(x, 12, MOUTH);
    for (const x of [-1, 0, 1]) front(x, 13, t.mouth === "teeth" ? WHITE : MOUTH);
    if (t.mouth === "open") g.fine(0, 11.75, frontZ(0, 12) + .25, "#ff7a8a");
  } else if (t.mouth === "flat") for (const x of [-1, 0, 1]) front(x, 13, EYE);
  else if (t.mouth === "cat") for (const [x, y] of [[-2, 13], [-1, 12], [0, 13], [1, 12], [2, 13]]) front(x, y, EYE);
  else for (const [x, y] of [[-2, 13], [-1, 12], [0, 12], [1, 12], [2, 13]]) front(x, y, EYE);
  for (const sx of [-3, 3]) {
    front(sx, 14, shade(t.skin.startsWith("#") ? t.skin : "#ffb26b", .85));
    for (const dx of [-.25, .25]) g.fine(sx + dx, 14.25, frontZ(sx, 14) + .25, "#ff9aa8");
  }
  if (t.head !== "ghost" && t.eyes !== "visor") for (const dx of [-.25, .25]) g.fine(dx, 14.75, frontZ(0, 14) + .75, shade(t.skin.startsWith("#") ? t.skin : "#ffb26b", .9));
  const top = t.head === "box" ? 20 : headY + 5;
  if (t.ears === "cat" || t.ears === "fox") for (const sx of [-1, 1]) {
    g.box(sx * 4 - 1, sx * 4 + 1, top, top, -1, 1, skin);
    g.box(sx * 4 - (sx < 0 ? 1 : 0), sx * 4 + (sx > 0 ? 1 : 0), top + 1, top + 1, 0, 0, skin);
    g.set(sx * 4 + sx, top + 2, 0, t.ears === "fox" ? "#2a2340" : skin);
    for (const dx of [-.25, .25]) g.fine(sx * 4 + dx, top + .25, 1.25, "#ffb3c0");
  } else if (t.ears === "bear") for (const sx of [-1, 1]) {
    g.box(sx * 4 - 1, sx * 4 + 1, top - 1, top + 1, -1, 0, skinDark);
    g.fine(sx * 4, top + .25, .25, shade(t.skin.startsWith("#") ? t.skin : "#ffb26b", 1.2));
  } else if (t.ears === "antenna") {
    g.part("antenna", { pivot: [0, top, 0], anim: { kind: "swing", axis: "z", amp: .25, speed: 3 } }, () => g.box(0, 0, top, top + 3, 0, 0, IRON));
    g.part("antennaTip", { pivot: [0, top, 0], anim: { kind: "swing", axis: "z", amp: .25, speed: 3 }, glow: true, halo: 1.3, twinkle: { speed: 1.4, low: .5 } }, () => g.box(-1, 1, top + 4, top + 5, -1, 1, LAMP));
  } else if (t.ears === "horns") for (const sx of [-1, 1]) {
    g.box(sx * 4, sx * 4, top - 1, top + 1, 0, 0, "#f6f1e4");
    g.set(sx * 5, top + 2, 0, "#f6f1e4");
  } else if (t.ears === "crown") {
    g.disc(0, 0, 3.5, top, top, GOLD);
    g.part("jewels", { pivot: [0, top + 1, 0], glow: true, twinkle: { speed: 1.1, chase: true, low: .5 }, halo: .8 }, () => {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        g.set(Math.round(Math.cos(a) * 3), top + 1, Math.round(Math.sin(a) * 3), i % 2 ? LAMP : RED);
      }
    });
  } else if (t.ears === "band") {
    if (t.head === "box") g.box(-5, 5, 18, 18, -4, 4, RED);
    else for (let a = 0; a < 24; a++) g.set(Math.round(Math.cos(a / 24 * Math.PI * 2) * 5.4), headY + 3, Math.round(Math.sin(a / 24 * Math.PI * 2) * 5.4), RED);
  }
  const kit = t.id ? FIGURE_KITS[t.id] : undefined;
  kit?.({ g, skin, cloth, clothDark, top, headY, box: t.head === "box" });
  return g.model();
}

export function buildFormModel(form: AvatarForm, detailed = false): FormModel {
  const g = new Grid();
  if (buildThemedVehicle(g, form) || buildAlternateBranch(g,form) || buildLegacyGuardian(g,form)){addEvolvedCosmetics(g,form.options?.cosmetics);return g.model(true);}
  BUILDERS[form.kind](g, form.options ?? {}, detailed);
  addPrimaryApex(g,form);
  augmentLegacyArtifact(g,form);
  addEvolvedCosmetics(g,form.options?.cosmetics);
  return g.model(Boolean(form.options?.legacy)||FORM_RESOLUTION[form.kind] !== undefined);
}
