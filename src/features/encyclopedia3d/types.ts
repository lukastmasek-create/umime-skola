// Společné typy 3D encyklopedie. Tento soubor nesmí importovat three (používá ho i seznam bez WebGL).

export type CategoryId = "technika" | "biologie" | "vesmir" | "pocitace" | "zeme" | "dejiny";

export type Vec3 = [number, number, number];

export type PartDef = {
  id: string;
  /** Směr rozložení (násobí se posuvníkem „rozložení“ a měřítkem modelu). Chybí-li, díl zůstane na místě. */
  explode?: Vec3;
};

export type ModelDef = {
  id: string;
  category: CategoryId;
  /** Doplňková hesla pro vyhledávání (bez diakritiky se hledá automaticky). */
  tags: string[];
  parts: PartDef[];
  camera: { position: Vec3; target: Vec3 };
  explodeScale: number;
  /** Řez rovinou: osa a rozsah posuvníku v jednotkách scény. */
  crossSection?: { axis: "x" | "y" | "z"; min: number; max: number; startOn?: boolean };
  /** Má animaci (přehrát/pozastavit, rychlost). */
  animated: boolean;
};

export type PartText = { name: string; description: string };

export type ModelText = {
  title: string;
  subtitle: string;
  summary: string;
  /** Poznámka o zjednodušení a přesnosti. */
  accuracy: string;
  parts: Record<string, PartText>;
};

export type ModelEntry = ModelDef & Omit<ModelText, "parts"> & { partTexts: PartText[] };
