import { tr8, type Locale } from "@/i18n/config";
import { SITE_URL } from "@/lib/seo";
import { breadcrumbList, graph, publisher, serializeJsonLd, siteHome } from "@/lib/structured-data";

export { serializeJsonLd };

export type CourseSeoInput = {
  locale: Locale;
  categorySlug: string;
  categoryLabel: string;
  coursesLabel: string;
  courseSlug: string;
  title: string;
  description: string | null;
  gradeLabel: string | null;
  questionCount: number;
  levelCount: number;
};

const facts = tr8(
  "{n} otázek v {l} úrovních obtížnosti{g}. Procvičuj zdarma, ke každé odpovědi je vysvětlení.",
  "{n} questions across {l} difficulty levels{g}. Practise for free, with an explanation for every answer.",
  "{n} Fragen in {l} Schwierigkeitsstufen{g}. Kostenlos üben, mit Erklärung zu jeder Antwort.",
  "{n} вопросов, {l} уровней сложности{g}. Занимайся бесплатно, к каждому ответу есть объяснение.",
);

// Popisek z kurzu doplníme o počty, aby krátké popisy („Krátké texty a otázky k nim.“) nezůstaly samy.
export function courseMetaDescription(input: CourseSeoInput, fallback: string): string {
  const base = (input.description?.trim() || fallback).trim();
  if (input.questionCount <= 0 || input.levelCount <= 0) return base;
  const line = facts[input.locale]
    .replace("{n}", new Intl.NumberFormat(input.locale).format(input.questionCount))
    .replace("{l}", String(input.levelCount))
    .replace("{g}", input.gradeLabel ? ` · ${input.gradeLabel}` : "");
  const joined = /[.!?…]$/.test(base) ? `${base} ${line}` : `${base}. ${line}`;
  return joined;
}

export function courseUrl(locale: Locale, categorySlug: string, courseSlug: string): string {
  return `${SITE_URL}/${locale}/kurzy/${categorySlug}/${courseSlug}`;
}

// Strukturovaná data: drobečková navigace + kurz (zdarma, online). Bez ukázkových otázek:
// jsou na stránce schované v rozbalovátku a značky pro kvízy mají přísné podmínky.
export function courseJsonLd(input: CourseSeoInput, description: string) {
  const url = courseUrl(input.locale, input.categorySlug, input.courseSlug);
  const home = siteHome(input.locale);
  return graph(
    breadcrumbList([
      home,
      { name: input.coursesLabel, url: `${home.url}/kurzy` },
      { name: input.categoryLabel, url: `${home.url}/kurzy/${input.categorySlug}` },
      { name: input.title, url },
    ]),
    {
      "@type": "Course",
      name: input.title,
      description,
      url,
      inLanguage: input.locale,
      isAccessibleForFree: true,
      ...(input.gradeLabel ? { educationalLevel: input.gradeLabel } : {}),
      provider: publisher,
      hasCourseInstance: { "@type": "CourseInstance", courseMode: "online" },
    },
  );
}
