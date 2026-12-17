import { courseCatalogReturnQuery, type CourseCatalogParams } from "@/lib/course-catalog-state";

// This one relationship is editorial: the Czech lesson already explains
// the same operations as the published fifth-grade practice course.
export const FRACTIONS_COURSE = "mat-zlomky-pocitani";
export const FRACTIONS_LESSON = "zlomky-zaklad";
export const FRACTIONS_SECTION = 3;

export function fractionsExplanationHref(catalogQuery: string) {
  const params = new URLSearchParams(catalogQuery);
  params.set("zKurzu", FRACTIONS_COURSE);
  return `/cs/materialy/matematika/${FRACTIONS_LESSON}?${params}#sekce-${FRACTIONS_SECTION}`;
}

export function fractionsPracticeReturnHref(params: CourseCatalogParams & { zKurzu?: string | string[] }) {
  // Never consume an arbitrary return URL from the address bar.
  if (params.zKurzu !== FRACTIONS_COURSE) return undefined;
  return `/cs/kurzy/zakladni/${FRACTIONS_COURSE}${courseCatalogReturnQuery("zakladni", params)}#kurzy-kurzu`;
}
