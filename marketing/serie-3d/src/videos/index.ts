import { aiProstor } from "./ai-prostor";
import { denniKviz } from "./denni-kviz";
import { opakovani } from "./opakovani";
import type { VideoSpec } from "./types";

export { estimateStarts } from "./types";
export const VIDEOS: Record<string, VideoSpec> = {
  [denniKviz.id]: denniKviz,
  [opakovani.id]: opakovani,
  [aiProstor.id]: aiProstor,
};
