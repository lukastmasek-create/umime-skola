import { Icon } from "@/components/Icon";
import Link from "next/link";
import { cache } from "react";
import { notFound } from "next/navigation";
import { COURSE_RESULTS_ANCHOR, courseCatalogQuery, readCourseCatalogState, type CourseCatalogParams } from "@/lib/course-catalog-state";
import { prisma } from "@/lib/prisma";
import { CATEGORIES, SUBJECTS, getCategoryBySlug, type CategorySlug } from "@/lib/taxonomy";
import { courseJsonLd, courseMetaDescription, serializeJsonLd, type CourseSeoInput } from "@/lib/course-seo";
import { getDictionary } from "@/i18n/dictionaries";
import { gradeLabel } from "@/i18n/grades";
import { getTestText } from "@/i18n/test";
import { isLocale, tr8, type Locale } from "@/i18n/config";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { LastCourseMark } from "@/components/LastCourseMark";
import { notPlaceholderQuestion } from "@/lib/placeholder-questions";

export const revalidate = 0;

const questionsLabel = tr8("Počet otázek", "Questions", "Anzahl der Fragen", "Количество вопросов", "Кількість запитань", "問題数", "Preguntas", "Nombre de questions");

const sampleLabel = tr8("Ukázková otázka", "Sample question", "Beispielfrage", "Пример вопроса", "Приклад запитання", "例題", "Pregunta de ejemplo", "Question d’exemple");
const solutionLabel = tr8("Zobrazit řešení", "Show solution", "Lösung anzeigen", "Показать решение", "Показати розв’язок", "解答を見る", "Mostrar solución", "Afficher la solution");

const DIFFICULTIES = [1, 2, 3, 4, 5];
const sampleSummary = "min-h-11 cursor-pointer content-center py-2";

// Metadata a stránka sdílejí výsledek v rámci jednoho požadavku.
const getCourse = cache(async (courseSlug: string, category: (typeof CATEGORIES)[number]["value"]) => {
  const course = await prisma.course.findFirst({
    where: { slug: courseSlug, category, published: true },
    select: {
      id: true,
      title: true,
      slug: true,
      description: true,
      subject: true,
      grade: true,
      questions: {
        where: { answers: { isEmpty: true }, ...notPlaceholderQuestion() },
        orderBy: [{ difficulty: "asc" }, { order: "asc" }, { id: "asc" }],
        take: 8,
        select: { id: true, prompt: true, options: true, correctIndex: true, explanation: true },
      },
      levels: { where: { published: true }, select: { order: true } },
    },
  });
  if (!course) return null;
  // Počet otázek musí sedět s tím, co se opravdu dá hrát (placeholdery se nepočítají).
  const total = await prisma.question.count({ where: { courseId: course.id, ...notPlaceholderQuestion() } });
  return { ...course, total };
});

function seoInput(locale: Locale, categorySlug: CategorySlug, course: NonNullable<Awaited<ReturnType<typeof getCourse>>>): CourseSeoInput {
  const dict = getDictionary(locale);
  return {
    locale,
    categorySlug,
    categoryLabel: dict.categories[categorySlug].label,
    coursesLabel: dict.kurzyPage.title,
    courseSlug: course.slug,
    title: course.title,
    description: course.description,
    gradeLabel: course.grade ? gradeLabel(locale, categorySlug, course.grade) : null,
    questionCount: course.total,
    levelCount: course.levels.length,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string; course: string }>;
}): Promise<Metadata> {
  const { locale, category: categorySlug, course: courseSlug } = await params;
  const category = getCategoryBySlug(categorySlug);
  if (!isLocale(locale) || !category) return {};
  try {
    const course = await getCourse(courseSlug, category.value);
    if (!course) return { robots: { index: false } };
    const dict = getDictionary(locale);
    return pageMetadata(
      locale,
      `/kurzy/${categorySlug}/${courseSlug}`,
      course.title,
      courseMetaDescription(seoInput(locale, category.slug, course), dict.categories[category.slug].description),
    );
  } catch {
    return {};
  }
}

export default async function CoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; category: string; course: string }>;
  searchParams: Promise<CourseCatalogParams>;
}) {
  const { locale, category: categorySlug, course: courseSlug } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale as Locale);
  const t = getTestText(locale as Locale);

  const category = getCategoryBySlug(categorySlug);
  if (!category) notFound();

  const course = await getCourse(courseSlug, category.value).catch(() => null);

  const { subject: returnSubject, grade: returnGrade, query: returnQuery } = readCourseCatalogState(category.slug, await searchParams);
  const returnSuffix = courseCatalogQuery(returnSubject?.slug, returnGrade, returnQuery);
  // A native link keeps the result fragment intact with and without JavaScript.
  const backToCategory = (
    <a
      href={`/${locale}/kurzy/${category.slug}${returnSuffix}${returnSuffix ? `#${COURSE_RESULTS_ANCHOR}` : ""}`}
      className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-md px-2 py-2 text-sm font-semibold text-[var(--foreground)] underline underline-offset-4"
    >
      <span aria-hidden="true">←</span>
      <span>{dict.course.backToCategory}</span>
    </a>
  );

  if (!course) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16 text-center">
        <div className="card p-10">
          <p className="text-[var(--muted)]">{dict.course.notFound}</p>
          <div className="mt-4">{backToCategory}</div>
        </div>
      </div>
    );
  }

  const base = `/${locale}/kurzy/${category.slug}/${course.slug}`;
  const isAvailable = (n: number) => course.levels.some((l) => l.order === n);

  const grid = (kind: "kurz" | "test") => (
    <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {DIFFICULTIES.map((n) => {
        const available = isAvailable(n);
        const className = `level-card card flex flex-col items-center gap-2 p-4 text-center ${
          available ? "is-unlocked" : "is-locked"
        }`;
        const content = (
          <>
            <span
              className={`pill h-10 w-10 items-center justify-center text-base font-bold ${
                available
                  ? "bg-[var(--brand-fill)] text-white"
                  : "bg-[var(--surface-muted)] text-[var(--faint)]"
              }`}
            >
              {available ? n : ""}
            </span>
            <h3 className="text-sm font-semibold">{t.difficulties[n - 1]}</h3>
            <p className="text-xs text-[var(--faint)]">
              {available ? `${kind === "kurz" ? t.openCourse : t.openTest} →` : t.locked}
            </p>
          </>
        );
        return available ? (
          <Link key={n} href={`${base}/${kind}/${n}`} className={className}>
            {content}
          </Link>
        ) : (
          <div key={n} className={className}>
            {content}
          </div>
        );
      })}
    </div>
  );

  const sample = course.questions.find(question => question.options.length === 4 && question.correctIndex >= 0 && question.correctIndex < 4);
  const subject = SUBJECTS.find((item) => item.value === course.subject);
  const seo = seoInput(locale as Locale, category.slug, course);
  const jsonLd = courseJsonLd(seo, courseMetaDescription(seo, dict.categories[category.slug].description));
  return (
    <div data-world={subject?.slug} className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <LastCourseMark category={category.slug} course={course.slug} title={course.title} kind="overview" />
      <div className="mb-4">{backToCategory}</div>
      <header className="card refresh-course-intro">
        {subject && <span className="refresh-course-icon" aria-hidden><Icon name={subject.slug} size={56} /></span>}
        <div>
          <h1 className="font-bold" style={{ fontFamily: "var(--font-heading)" }}>{course.title}</h1>
          {course.description && <p className="mt-2 text-[var(--muted)]">{course.description}</p>}
          <div className="flex flex-wrap gap-2">
            {course.grade && <p className="refresh-course-meta">{gradeLabel(locale, category.slug, course.grade)}</p>}
            <p className="refresh-course-meta">{questionsLabel[locale]} <strong>{new Intl.NumberFormat(locale).format(course.total)}</strong></p>
          </div>
        </div>
      </header>

      {sample && (
        <details className="card mb-7 p-4">
          <summary className={`${sampleSummary} font-bold`}>{sampleLabel[locale]}</summary>
          <p className="mt-4 font-semibold">{sample.prompt}</p>
          <ol className="mt-3 grid list-inside list-decimal gap-2 sm:grid-cols-2">
            {sample.options.map((option, index) => <li key={index} className="rounded-lg bg-[var(--surface-muted)] p-2">{option}</li>)}
          </ol>
          <details className="mt-4">
            <summary className={`${sampleSummary} font-semibold`}>{solutionLabel[locale]}</summary>
            <p className="mt-2"><strong>{sample.options[sample.correctIndex]}</strong>{sample.explanation && <> · {sample.explanation}</>}</p>
          </details>
        </details>
      )}

      <h2 className="mb-1 text-xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
        {t.coursesTitle}
      </h2>
      <p className="mb-4 text-sm text-[var(--faint)]">{t.coursesSubtitle}</p>
      {grid("kurz")}

      <h2 className="mb-1 mt-12 text-xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
        {t.testsTitle}
      </h2>
      <p className="mb-4 text-sm text-[var(--faint)]">{t.testsSubtitle}</p>
      {grid("test")}
    </div>
  );
}
