import type { Locale } from "@/i18n/config";

export const MATERIAL_LEVELS = [1, 2, 3, 4] as const;
export type MaterialLevel = (typeof MATERIAL_LEVELS)[number];
export const MATERIAL_GRADE_FILTER_ID = "materialy-podle-tridy";

export function readMaterialLevel(value: string | string[] | undefined, available: readonly MaterialLevel[]) {
  // Ignore ambiguous, unsupported and unavailable values rather than guessing.
  return available.find((level) => value === String(level));
}

export function materialGradeIndexHref(locale: Locale, level?: MaterialLevel) {
  return `/${locale}/materialy${level === undefined ? "" : `?uroven=${level}`}#${MATERIAL_GRADE_FILTER_ID}`;
}

export function materialGradeSubjectHref(locale: Locale, subject: string, level?: MaterialLevel) {
  const subjectPath = `/${locale}/materialy/${encodeURIComponent(subject)}`;
  return level === undefined ? subjectPath : `${subjectPath}?uroven=${level}#uroven-${level}`;
}
