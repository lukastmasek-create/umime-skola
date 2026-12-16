import Link from "next/link";
import { Icon } from "@/components/Icon";
import { getHomeHeroText } from "@/i18n/home-hero";
import { getSubjectText } from "@/i18n/subjects";
import type { Locale } from "@/i18n/config";
import { courseCatalogQuery, COURSE_RESULTS_ANCHOR } from "@/lib/course-catalog-state";
import { SUBJECTS } from "@/lib/taxonomy";

// A single, manually scrollable row keeps each subject in the tab order once.
export function HomeMarquee({ locale }: { locale: Locale }) {
  const { labels } = getSubjectText(locale);
  return (
    <nav className="home-subject-strip" aria-label={getHomeHeroText(locale).subjectsTitle}>
      {SUBJECTS.map(({ slug, value, color }) => (
        <Link
          key={slug}
          href={`/${locale}/kurzy/zakladni${courseCatalogQuery(slug)}#${COURSE_RESULTS_ANCHOR}`}
          prefetch={false}
          style={{ borderColor: color }}
        >
          <Icon name={slug} size={30} />
          {labels[value]}
        </Link>
      ))}
    </nav>
  );
}
