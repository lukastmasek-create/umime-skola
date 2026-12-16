import { GRADES, getCategoryBySlug, getSubjectBySlug, type CategorySlug } from "@/lib/taxonomy";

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

/** Keep only the catalog filters that apply to this course category. */
export function courseCatalogReturnQuery(category: CategorySlug, params: CourseCatalogParams) {
  const { subject, grade, query } = readCourseCatalogState(category, params);
  return courseCatalogQuery(subject?.slug, grade, query);
}

type CourseSubjectScope = { category?: string; grade?: number };

export function readCourseSubjectScope(params: URLSearchParams): CourseSubjectScope | null {
  const categorySlug = params.get("category");
  const gradeParam = params.get("trida");
  if (categorySlug === null) return gradeParam === null ? {} : null;
  const category = getCategoryBySlug(categorySlug);
  if (!category) return null;
  const grade = gradeParam === null ? undefined : Number(gradeParam);
  if (grade !== undefined && !GRADES[category.slug].includes(grade)) return null;
  return { category: category.value, grade };
}

export function matchesCourseSubjectScope(course: { category: string; grade: number | null }, scope: CourseSubjectScope) {
  return (scope.category === undefined || course.category === scope.category)
    && (scope.grade === undefined || course.grade === scope.grade);
}
