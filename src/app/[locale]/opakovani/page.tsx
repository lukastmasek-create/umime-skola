import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getReviewText, reviewPaths } from "@/i18n/review";
import { ReviewRunner } from "@/components/ReviewRunner";
import { ReviewOverview } from "@/components/ReviewOverview";
import { LearningTabs } from "@/components/LearningTabs";
import { PracticeShell } from "@/components/PracticeShell";
import { staticPageMetadata } from "@/lib/seo";
import "./review-paths.css";

export const generateMetadata = staticPageMetadata("/opakovani");

export default async function ReviewPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ kurz?: string | string[] }> }) {
  const { locale } = await params;
  const { kurz } = await searchParams;
  if (!isLocale(locale)) notFound();
  const t = getReviewText(locale);
  const courseId = typeof kurz === "string" && kurz ? kurz : undefined;

  return (
    <PracticeShell
      activity="review"
      title={courseId ? reviewPaths.courseTitle[locale] : t.reviewTitle}
      subtitle={courseId ? reviewPaths.courseIntro[locale] : t.reviewSubtitle}
    >
      <LearningTabs locale={locale} current="opakovani" />
      {courseId ? (
        <div className="review-course-path">
          <Link className="course-action review-path-back" href={`/${locale}/opakovani`}>
            <span aria-hidden="true">←</span> {reviewPaths.backToToday[locale]}
          </Link>
          <ReviewRunner key={JSON.stringify([locale, courseId])} locale={locale} courseId={courseId} />
        </div>
      ) : (
        <ReviewOverview key={locale} locale={locale} />
      )}
    </PracticeShell>
  );
}
