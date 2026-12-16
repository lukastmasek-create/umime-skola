import Link from "next/link";
import type { CSSProperties } from "react";
import { Icon } from "@/components/Icon";
import { SubjectCarousel } from "@/components/SubjectCarousel";
import { getHomeHeroText } from "@/i18n/home-hero";
import { getHomeWorldCarouselsText } from "@/i18n/home-world-carousels";
import { getSubjectText } from "@/i18n/subjects";
import type { Locale } from "@/i18n/config";
import { courseCatalogQuery, COURSE_RESULTS_ANCHOR } from "@/lib/course-catalog-state";
import { SUBJECTS } from "@/lib/taxonomy";

export function HomeSubjects({ locale }: { locale: Locale }) {
  const { labels } = getSubjectText(locale);
  const { subjects, banner } = getHomeWorldCarouselsText(locale);
  return (
    <SubjectCarousel title={getHomeHeroText(locale).subjectsTitle} prev={subjects.prev} next={subjects.next}
      pause={banner.pause} play={banner.play}
      labels={SUBJECTS.map(({ value }) => labels[value])}>
      {SUBJECTS.map(({ slug, value, color }) => (
        <div key={slug} className="subject-slide" style={{ "--subject": color } as CSSProperties}>
          <Link
            href={`/${locale}/kurzy/zakladni${courseCatalogQuery(slug)}#${COURSE_RESULTS_ANCHOR}`}
            prefetch={false}
            draggable={false}
          >
            <Icon name={slug} size={46} />
            <span>{labels[value]}</span>
          </Link>
        </div>
      ))}
    </SubjectCarousel>
  );
}
