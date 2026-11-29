import type { CategoryId, ModelEntry } from "./types";

export const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();

export type SearchHit = { model: ModelEntry; partIds: string[] };

/** Filtr katalogu: dotaz se hledá v názvu, popisu, značkách i v názvech a popisech součástí (bez ohledu na diakritiku). */
export function searchModels(models: ModelEntry[], query: string, category: CategoryId | "all" = "all"): SearchHit[] {
  const q = fold(query);
  const words = q.split(/\s+/).filter(Boolean);
  const out: SearchHit[] = [];
  for (const model of models) {
    if (category !== "all" && model.category !== category) continue;
    if (!words.length) {
      out.push({ model, partIds: [] });
      continue;
    }
    const head = fold(`${model.title} ${model.subtitle} ${model.summary} ${model.tags.join(" ")}`);
    const partIds = model.parts
      .filter((_, i) => {
        const t = model.partTexts[i];
        return words.every((w) => fold(`${t.name} ${t.description}`).includes(w));
      })
      .map((p) => p.id);
    const headHit = words.every((w) => head.includes(w));
    if (headHit || partIds.length) out.push({ model, partIds });
  }
  return out;
}
