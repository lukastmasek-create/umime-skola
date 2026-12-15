import Link from "next/link";
import "./catalog-controls.css";
import "./subject-bg.css";
import "./subject-cards.css";
import "./grade-slider.css";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { prisma } from "@/lib/prisma";
import {
  GRADES,
  SUBJECTS,
  getCategoryBySlug,
  type SubjectValue,
} from "@/lib/taxonomy";
import { getDictionary } from "@/i18n/dictionaries";
import { siteSearch } from "@/i18n/site-search";
import { getSubjectText } from "@/i18n/subjects";
import { getAllGradesLabel, gradeLabel } from "@/i18n/grades";
import { isLocale, type Locale } from "@/i18n/config";
import { COURSE_CARD_QUERY, INITIAL_COURSES_PER_SUBJECT, type CatalogCourse } from "@/lib/course-catalog-cards";
import { COURSE_RESULTS_ANCHOR, courseCatalogQuery, readCourseCatalogState, type CourseCatalogParams } from "@/lib/course-catalog-state";
import { CZECH_GRADE_FIVE_MATH_PATH } from "@/lib/math-grade-hub";
import { courseQueryFilter } from "@/lib/course-search";
import { CourseSearch } from "@/components/CourseSearch";
import { SubjectCards } from "@/components/SubjectCards";
import { GradeSlider } from "@/components/GradeSlider";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { pageMetadata } from "@/lib/seo";
import { tr8 } from "@/i18n/config";
import { PageBackdrop } from "@/components/PageBackdrop";
import { ReturnNudgeSlot } from "@/components/ReturnNudge";
import { CourseCatalogGrid } from "./CourseCatalogGrid";

const ALL_COURSE_SECTIONS = tr8(
  "Všechny sekce kurzů",
  "All course sections",
  "Alle Kursbereiche",
  "Все разделы курсов",
  "Усі розділи курсів",
  "すべてのコース分野",
  "Todas las secciones de cursos",
  "Toutes les sections de cours",
);

const ALL_SUBJECT_COURSES = tr8(
  "Všechny kurzy: {subject}",
  "All courses: {subject}",
  "Alle Kurse: {subject}",
  "Все курсы: {subject}",
  "Усі курси: {subject}",
  "全コース：{subject}",
  "Todos los cursos: {subject}",
  "Tous les cours : {subject}",
);

const RETRY_COURSES = tr8(
  "Zkusit načíst kurzy znovu",
  "Try loading courses again",
  "Kurse erneut laden",
  "Попробовать загрузить курсы снова",
  "Спробувати завантажити курси ще раз",
  "コースをもう一度読み込む",
  "Volver a cargar los cursos",
  "Réessayer de charger les cours",
);

const CLEAR_FILTERS = tr8("Zrušit filtry", "Clear filters", "Filter zurücksetzen", "Сбросить фильтры", "Скинути фільтри", "絞り込みを解除", "Quitar filtros", "Effacer les filtres");

// Use a count label rather than a noun that needs separate plural forms.
const COURSE_SEARCH_COUNT = tr8(
  "Výsledky pro „{query}“: {count}",
  "Results for “{query}”: {count}",
  "Ergebnisse für „{query}“: {count}",
  "Результаты для «{query}»: {count}",
  "Результати для «{query}»: {count}",
  "「{query}」の検索結果：{count}件",
  "Resultados para «{query}»: {count}",
  "Résultats pour « {query} » : {count}",
);
const subjectBackground = (slug: string) => `/home/subjects/${slug}-bg-v1.webp`;

export const revalidate = 0;

export async function generateMetadata({ params }: { params: Promise<{ locale: string; category: string }> }): Promise<Metadata> {
  const { locale, category: slug } = await params;
  if (!isLocale(locale) || !getCategoryBySlug(slug)) return {};
  const info = getDictionary(locale).categories[getCategoryBySlug(slug)!.slug];
  return pageMetadata(locale, `/kurzy/${slug}`, info.label, info.description);
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; category: string }>;
  searchParams: Promise<CourseCatalogParams>;
}) {
  const { locale, category: categorySlug } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale as Locale);
  const subjectText = getSubjectText(locale as Locale);

  const category = getCategoryBySlug(categorySlug);
  if (!category) notFound();

  const { subject: selectedSubject, grade: selectedGrade, query } = readCourseCatalogState(category.slug, await searchParams);
  const availableGrades = GRADES[category.slug];
  const courseReturnQuery = courseCatalogQuery(selectedSubject?.slug, selectedGrade, query);
  const clearFiltersHref = `/${locale}/kurzy/${category.slug}${courseCatalogQuery(undefined, undefined, query)}#${COURSE_RESULTS_ANCHOR}`;

  // Výběr předmětu a vymazání hledání odkazují přímo na seznam kurzů.
  const filterHref = (subjectSlug?: string, grade?: number, { clearSearch = false } = {}) => {
    const suffix = courseCatalogQuery(subjectSlug, grade, clearSearch ? undefined : query);
    return `/${locale}/kurzy/${category.slug}${suffix}${subjectSlug || clearSearch ? `#${COURSE_RESULTS_ANCHOR}` : ""}`;
  };

  const previewSubjects = !selectedSubject && !query;
  const counts = new Map<SubjectValue | null, number>();
  let courses: CatalogCourse[] = [];
  let loadFailed = false;
  try {
    const scope = {
      published: true,
      category: category.value,
      grade: selectedGrade,
    };
    const [rows, grouped] = await Promise.all([
      previewSubjects ? [] : prisma.course.findMany({
        ...COURSE_CARD_QUERY,
        where: { ...scope, subject: selectedSubject?.value },
      }),
      previewSubjects || selectedSubject
        ? prisma.course.groupBy({ by: ["subject"], where: scope, _count: { _all: true }, orderBy: { subject: "asc" } })
        : null,
    ]);
    courses = rows;
    if (grouped) {
      for (const row of grouped) counts.set(row.subject, row._count._all);
      if (previewSubjects) {
        const previews = await Promise.all(grouped.map(({ subject }) => prisma.course.findMany({
          ...COURSE_CARD_QUERY,
          where: { ...scope, subject },
          // Courses without a subject have no dedicated full-list link.
          take: subject === null ? undefined : INITIAL_COURSES_PER_SUBJECT,
        })));
        courses = previews.flat();
      }
    } else {
      for (const { subject } of rows) counts.set(subject, (counts.get(subject) ?? 0) + 1);
    }
  } catch (error) {
    // Databáze není dostupná (chybí DATABASE_URL, síť, výpadek). Chybu zalogujeme
    // a stránka řekne, že se nepodařilo načíst, ne že kurzy neexistují.
    console.error("[kurzy] Načtení kurzů selhalo:", error);
    counts.clear();
    courses = [];
    loadFailed = true;
  }

  // Hledání mezi právě zobrazenými kurzy (po filtru předmětu a třídy).
  const hasSearchCandidates = courses.length > 0;
  if (query) courses = courses.filter(courseQueryFilter(query));
  const canClearSearch = !loadFailed && query && hasSearchCandidates;
  const canClearFilters = !loadFailed && (selectedSubject || selectedGrade);

  const totals = previewSubjects ? counts : new Map<SubjectValue | null, number>();
  const groups = new Map<SubjectValue | null, CatalogCourse[]>();
  for (const course of courses) {
    const subjectKey = course.subject;
    if (!previewSubjects) totals.set(subjectKey, (totals.get(subjectKey) ?? 0) + 1);
    const items = groups.get(subjectKey);
    if (items) items.push(course);
    else groups.set(subjectKey, [course]);
  }

  const subjectItems = SUBJECTS.filter(({ value }) => (counts.get(value) ?? 0) > 0).map((subject) => ({
    slug: subject.slug,
    label: subjectText.labels[subject.value],
    color: subject.color,
    count: counts.get(subject.value) ?? 0,
    href: filterHref(subject.slug, selectedGrade),
    active: subject.value === selectedSubject?.value,
    backgroundSrc: subjectBackground(subject.slug),
  }));

  return (
    <div className="sb-page" data-subject={selectedSubject?.slug}>
      {subjectItems.filter((item) => !item.active).map(({ backgroundSrc }) => (
        <link key={backgroundSrc} rel="preload" as="image" href={backgroundSrc} media="(any-hover: hover) and (any-pointer: fine)" fetchPriority="low" />
      ))}
      {!selectedSubject && <PageBackdrop variant="night-forest" tone="dark" />}
      <div className="sb-bg" aria-hidden>
        {selectedSubject && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="sb-selected" src={subjectBackground(selectedSubject.slug)} width={1536} height={1024} alt="" decoding="async" fetchPriority="high" />
        )}
      </div>
      <ReturnNudgeSlot />
    <div data-category={category.slug} data-world={selectedSubject?.slug} style={{ "--catalog-accent": category.accent } as CSSProperties} className="course-catalog mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <Link href={`/${locale}/kurzy`} className="catalog-index-link">
        <span aria-hidden="true">←</span>
        <span>{ALL_COURSE_SECTIONS[locale]}</span>
      </Link>
      <h1 className="sb-title mb-1 text-3xl font-bold">
        {dict.categories[category.slug].label}
      </h1>
      <p className="sb-lead mb-8 text-[var(--muted)]">
        {dict.categories[category.slug].description}
      </p>

      {locale === "cs" && category.slug === "zakladni" && !query &&
        (!selectedSubject || selectedSubject.slug === "matematika") && (!selectedGrade || selectedGrade === 5) && (
          <Link href={CZECH_GRADE_FIVE_MATH_PATH} prefetch={false} className="catalog-index-link">
            <span aria-hidden="true">→</span>
            <span>Matematika pro 5. třídu: řešené příklady</span>
          </Link>
        )}

      {availableGrades.length > 0 && (
        <GradeSlider
          ariaLabel={getAllGradesLabel(locale as Locale)}
          options={[
            { key: "all", label: getAllGradesLabel(locale as Locale), href: filterHref(selectedSubject?.slug), active: !selectedGrade },
            ...availableGrades.map((n) => ({
              key: String(n),
              label: gradeLabel(locale as Locale, category.slug, n),
              href: filterHref(selectedSubject?.slug, n),
              active: selectedGrade === n,
            })),
          ]}
        />
      )}

      <SubjectCards
        key={`${category.slug}:${selectedGrade ?? ""}`}
        ariaLabel={subjectText.all}
        allHref={filterHref(undefined, selectedGrade)}
        allLabel={subjectText.all}
        allActive={!selectedSubject}
        selectedSlug={selectedSubject?.slug}
        category={category.slug}
        grade={selectedGrade}
        locale={locale}
        items={subjectItems}
      />

      <div id={COURSE_RESULTS_ANCHOR} tabIndex={-1} className="scroll-mt-6">
      {!loadFailed && (courses.length > 0 || query) && (
        <CourseSearch
          initialQuery={query}
          label={dict.category.searchLabel}
          resultSummary={query
            ? COURSE_SEARCH_COUNT[locale].replace(/\{(query|count)\}/g, (_, key) =>
                key === "query" ? query : new Intl.NumberFormat(locale).format(courses.length))
            : ""}
          subjectSlug={selectedSubject?.slug}
          grade={selectedGrade}
        />
      )}
      {courses.length === 0 ? (
        <div className="card p-10 text-center text-[var(--muted)]">
          <p role={loadFailed ? "alert" : undefined}>
            {loadFailed
              ? dict.category.loadFailed
              : query
                ? dict.category.noSearchResults
                : selectedSubject || selectedGrade
                  ? dict.category.noCoursesFiltered
                  : dict.category.noCourses}
          </p>
          {loadFailed && (
            <form method="get" action={`/${locale}/kurzy/${category.slug}`}>
              {selectedSubject && <input type="hidden" name="predmet" value={selectedSubject.slug} />}
              {selectedGrade && <input type="hidden" name="trida" value={selectedGrade} />}
              {query && <input type="hidden" name="q" value={query} />}
              <button type="submit" className="catalog-retry">{RETRY_COURSES[locale]}</button>
            </form>
          )}
          {(canClearSearch || canClearFilters) && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {canClearSearch && (
                <Link
                  prefetch={false}
                  href={filterHref(selectedSubject?.slug, selectedGrade, { clearSearch: true })}
                  className="inline-flex min-h-11 max-w-full items-center px-3 py-2 font-semibold text-[var(--foreground)] underline underline-offset-4"
                >
                  {siteSearch.clear[locale]}
                </Link>
              )}
              {canClearFilters && (
                <a
                  href={clearFiltersHref}
                  className="inline-flex min-h-11 max-w-full items-center px-3 py-2 font-semibold text-[var(--foreground)] underline underline-offset-4"
                >
                  {CLEAR_FILTERS[locale]}
                </a>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-12">
          {[...groups].map(([subjectKey, items]) => {
            const subject = SUBJECTS.find((s) => s.value === subjectKey);
            const total = totals.get(subjectKey) ?? 0;
            let previewUrl: string | undefined;
            if (previewSubjects && subject && total > INITIAL_COURSES_PER_SUBJECT && items.length === INITIAL_COURSES_PER_SUBJECT) {
              const params = new URLSearchParams(courseCatalogQuery(subject.slug, selectedGrade));
              params.set("category", category.slug);
              for (const course of items) params.append("exclude", course.id);
              previewUrl = `/api/course-previews?${params}`;
            }
            return (
              <section key={subjectKey ?? "OTHER"}>
                <h2
                  className="mb-5 flex items-center gap-3 text-2xl font-bold"
                >
                  <span
                    aria-hidden
                    className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[var(--edge)] text-2xl"
                    style={{ background: subject?.color ?? "var(--surface-muted)" }}
                  >
                    <Icon name={subject?.slug ?? "literatura"} size={32} />
                  </span>
                  {subject ? subjectText.labels[subject.value] : subjectText.other}
                  <span className="pill bg-[var(--surface-muted)] px-2.5 py-1 text-xs text-[var(--muted)]">
                    {total}
                  </span>
                </h2>
                <CourseCatalogGrid
                  courses={items}
                  locale={locale}
                  category={category.slug}
                  icon={subject?.slug ?? "literatura"}
                  returnQuery={courseReturnQuery}
                  openLabel={dict.category.viewLevels}
                  previewUrl={previewUrl}
                  total={total}
                  viewAll={previewSubjects && subject && total > items.length && (
                    <Link
                      prefetch={false}
                      href={filterHref(subject.slug, selectedGrade)}
                      className="catalog-more course-action btn-bouncy mt-5"
                      data-primary
                    >
                      <span className="min-w-0 [overflow-wrap:anywhere]">
                        {ALL_SUBJECT_COURSES[locale].replace("{subject}", subjectText.labels[subject.value])} ({total})
                      </span>
                      <span aria-hidden="true" className="shrink-0">→</span>
                    </Link>
                  )}
                />
              </section>
            );
          })}
        </div>
      )}
      </div>
    </div>
    </div>
  );
}
