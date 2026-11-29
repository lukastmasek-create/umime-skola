import "server-only";
import { getMaterialSubjects, getTopics, materialSubjectLabel } from "@/lib/materials";
import { CURATED_EDGES } from "./edges";
import type { ConceptNode, ConstellationData } from "./types";

export const conceptId = (subject: string, slug: string) => `${subject}/${slug}`;

/** Uzly = skutečná témata výukových materiálů (src/lib/materials), hrany = ručně vybrané předpoklady s odůvodněním. */
export function buildConstellationData(): ConstellationData {
  const nodes: ConceptNode[] = [];
  const subjects = getMaterialSubjects().map((s) => {
    const topics = getTopics(s.slug);
    for (const t of topics) nodes.push({ id: conceptId(s.slug, t.slug), subject: s.slug, slug: t.slug, title: t.title, level: t.level });
    return { slug: s.slug, label: materialSubjectLabel(s, "cs"), color: s.color, count: topics.length };
  });
  const ids = new Set(nodes.map((n) => n.id));
  // Hrany na neexistující téma se zahodí (hlídá je i test), aby stránka nikdy nespadla na překlepu v datech.
  const edges = CURATED_EDGES.filter((e) => ids.has(e.from) && ids.has(e.to));
  return { nodes, edges, subjects };
}
