import { GRADES, getSubjectBySlug, type CategorySlug } from "@/lib/taxonomy";

export const COURSE_RESULTS_ANCHOR = "vyber-kurzu";

export type CourseCatalogParams = {
  predmet?: string | string[];
  trida?: string | string[];
  q?: string | string[];
};

export function readCourseCatalogState(category: CategorySlug, { predmet, trida, q }: CourseCatalogParams) {
  const subject = getSubjectBySlug(typeof predmet === "string" ? predmet : undefined);
  const gradeNumber = typeof trida === "string" ? Number(trida) : NaN;
  const grade = GRADES[category].includes(gradeNumber) ? gradeNumber : undefined;
  const query = typeof q === "string" ? q.trim().slice(0, 100) : "";
  return { subject, grade, query };
}

export function courseCatalogQuery(subjectSlug?: string, grade?: number, query?: string) {
  const params = new URLSearchParams();
  if (subjectSlug) params.set("predmet", subjectSlug);
  if (grade) params.set("trida", String(grade));
  if (query) params.set("q", query);
  return params.size ? `?${params}` : "";
}
