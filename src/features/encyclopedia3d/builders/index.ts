import type { BuiltModel } from "./common";
import { buildEngine } from "./engine";
import { buildCell } from "./cell";
import { buildSolar } from "./solar";
import { buildDna } from "./dna";
import { buildPc } from "./pc";
import { buildHeart } from "./heart";
import { buildElectronics } from "./electronics";
import { buildGeology } from "./geology";
import { buildCathedral } from "./cathedral";

export const BUILDERS: Record<string, () => BuiltModel> = {
  motor: buildEngine,
  bunka: buildCell,
  slunecni: buildSolar,
  dna: buildDna,
  pocitac: buildPc,
  srdce: buildHeart,
  elektronika: buildElectronics,
  sopka: buildGeology,
  katedrala: buildCathedral,
};
