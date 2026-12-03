import type { Locale } from "@/i18n/config";
import { SITE_URL } from "@/lib/seo";
import { breadcrumbList, collectionPage, graph, publisher, siteHome } from "@/lib/structured-data";

// Texty materiálů jsou jen česky (viz czechOnlyNote), i když je rozhraní v jiném jazyce.
const CONTENT_LANGUAGE = "cs";

export const materialsUrl = (locale: Locale) => `${SITE_URL}/${locale}/materialy`;
export const materialSubjectUrl = (locale: Locale, subject: string) => `${materialsUrl(locale)}/${subject}`;
export const materialTopicUrl = (locale: Locale, subject: string, topic: string) => `${materialSubjectUrl(locale, subject)}/${topic}`;

export function materialsIndexJsonLd(locale: Locale, title: string, description: string) {
  const url = materialsUrl(locale);
  return graph(
    breadcrumbList([siteHome(locale), { name: title, url }]),
    collectionPage({ locale, name: title, description, url }),
  );
}

export function materialSubjectJsonLd(opts: {
  locale: Locale;
  indexTitle: string;
  subjectSlug: string;
  subjectLabel: string;
  description: string;
  topics: { slug: string; title: string }[];
}) {
  const { locale, subjectSlug } = opts;
  const url = materialSubjectUrl(locale, subjectSlug);
  return graph(
    breadcrumbList([siteHome(locale), { name: opts.indexTitle, url: materialsUrl(locale) }, { name: opts.subjectLabel, url }]),
    collectionPage({
      locale,
      name: opts.subjectLabel,
      description: opts.description,
      url,
      items: opts.topics.map((t) => ({ name: t.title, url: materialTopicUrl(locale, subjectSlug, t.slug) })),
    }),
  );
}

export function materialTopicJsonLd(opts: {
  locale: Locale;
  indexTitle: string;
  subjectSlug: string;
  subjectLabel: string;
  topicSlug: string;
  title: string;
  intro: string;
  levelLabel: string;
}) {
  const { locale, subjectSlug, topicSlug } = opts;
  const subjectUrl = materialSubjectUrl(locale, subjectSlug);
  const url = materialTopicUrl(locale, subjectSlug, topicSlug);
  return graph(
    breadcrumbList([
      siteHome(locale),
      { name: opts.indexTitle, url: materialsUrl(locale) },
      { name: opts.subjectLabel, url: subjectUrl },
      { name: opts.title, url },
    ]),
    {
      "@type": ["Article", "LearningResource"],
      headline: opts.title,
      name: opts.title,
      description: opts.intro,
      url,
      mainEntityOfPage: url,
      inLanguage: CONTENT_LANGUAGE,
      isAccessibleForFree: true,
      learningResourceType: "study guide",
      educationalLevel: opts.levelLabel,
      about: opts.subjectLabel,
      isPartOf: { "@type": "CollectionPage", name: opts.subjectLabel, url: subjectUrl },
      author: publisher,
      publisher,
    },
  );
}
