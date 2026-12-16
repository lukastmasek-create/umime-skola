import type { Locale } from "@/i18n/config";

export const MATERIAL_LEVELS = [1, 2, 3, 4] as const;
export type MaterialLevel = (typeof MATERIAL_LEVELS)[number];
export const MATERIAL_GRADE_FILTER_ID = "materialy-podle-tridy";

export function readMaterialLevel(value: string | string[] | undefined, available: readonly MaterialLevel[]) {
  // Ignore ambiguous, unsupported and unavailable values rather than guessing.
  return available.find((level) => value === String(level));
}

export function materialGradeIndexHref(locale: Locale, level?: MaterialLevel) {
  return `/${locale}/materialy${materialGradeQuery(level)}#${MATERIAL_GRADE_FILTER_ID}`;
}

function materialGradeQuery(level?: MaterialLevel) {
  return level === undefined ? "" : `?uroven=${level}`;
}

export function materialGradeSubjectHref(locale: Locale, subject: string, level?: MaterialLevel, anchorLevel = level) {
  const subjectPath = `/${locale}/materialy/${encodeURIComponent(subject)}`;
  const anchor = anchorLevel === undefined ? "" : `#uroven-${anchorLevel}`;
  return `${subjectPath}${materialGradeQuery(level)}${anchor}`;
}

export function materialGradeTopicHref(locale: Locale, subject: string, topic: string, level?: MaterialLevel) {
  return `${materialGradeSubjectHref(locale, subject)}/${encodeURIComponent(topic)}${materialGradeQuery(level)}`;
}
