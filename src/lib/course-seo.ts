import { tr8, type Locale } from "@/i18n/config";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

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
  const home = `${SITE_URL}/${input.locale}`;
  const category = `${home}/kurzy/${input.categorySlug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: home },
          { "@type": "ListItem", position: 2, name: input.coursesLabel, item: `${home}/kurzy` },
          { "@type": "ListItem", position: 3, name: input.categoryLabel, item: category },
          { "@type": "ListItem", position: 4, name: input.title, item: url },
        ],
      },
      {
        "@type": "Course",
        name: input.title,
        description,
        url,
        inLanguage: input.locale,
        isAccessibleForFree: true,
        ...(input.gradeLabel ? { educationalLevel: input.gradeLabel } : {}),
        provider: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        hasCourseInstance: { "@type": "CourseInstance", courseMode: "online" },
      },
    ],
  };
}

// Obsah jde do <script>, proto se „<“ escapuje (stejně jako na úvodní stránce).
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
