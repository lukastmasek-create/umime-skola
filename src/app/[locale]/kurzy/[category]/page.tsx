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
import { COURSE_RESULTS_ANCHOR, courseCatalogQuery, readCourseCatalogState, type CourseCatalogParams } from "@/lib/course-catalog-state";
import { courseQueryFilter } from "@/lib/course-search";
import { CourseSearch } from "@/components/CourseSearch";
import { SubjectCards } from "@/components/SubjectCards";
import { GradeSlider } from "@/components/GradeSlider";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { tr8 } from "@/i18n/config";
import { PageBackdrop } from "@/components/PageBackdrop";

// Přehled bez vybraného předmětu ukazuje z každého předmětu jen pár kurzů a odkaz na celý seznam,
// jinak by stránka měla stovky karet (na mobilu přes 100 000 px).
const PREVIEW_PER_SUBJECT = 6;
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

const CLEAR_FILTERS = tr8("Zrušit filtry", "Clear filters", "Filter zurücksetzen", "Сбросить фильтры", "Скинути фільтри", "絞り込みを解除", "Quitar filtros", "Effacer les filtres");

export const revalidate = 0;

type Course = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  subject: SubjectValue | null;
  section: string | null;
  grade: number | null;
};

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

  const counts = new Map<string, number>();
  let courses: Course[] = [];
  let loadFailed = false;
  try {
    const scope = {
      published: true,
      category: category.value,
      grade: selectedGrade,
    };
    const [rows, grouped] = await Promise.all([
      prisma.course.findMany({
        where: { ...scope, subject: selectedSubject?.value },
        orderBy: [{ subject: "asc" }, { section: "asc" }, { title: "asc" }],
        select: { id: true, title: true, slug: true, description: true, subject: true, section: true, grade: true },
      }),
      selectedSubject ? prisma.course.groupBy({ by: ["subject"], where: scope, _count: { _all: true } }) : null,
    ]);
    courses = rows;
    if (grouped) {
      for (const row of grouped) if (row.subject) counts.set(row.subject, row._count._all);
    } else {
      for (const { subject } of rows) if (subject) counts.set(subject, (counts.get(subject) ?? 0) + 1);
    }
  } catch (error) {
    // Databáze není dostupná (chybí DATABASE_URL, síť, výpadek). Chybu zalogujeme
    // a stránka řekne, že se nepodařilo načíst, ne že kurzy neexistují.
    console.error("[kurzy] Načtení kurzů selhalo:", error);
    courses = [];
    loadFailed = true;
  }

  // Hledání mezi právě zobrazenými kurzy (po filtru předmětu a třídy).
  const hasSearchCandidates = courses.length > 0;
  if (query) courses = courses.filter(courseQueryFilter(query));
  const canClearSearch = !loadFailed && query && hasSearchCandidates;
  const canClearFilters = !loadFailed && (selectedSubject || selectedGrade);

  // Seskupení: předmět -> kategorie (obor) -> kurzy. V přehledu (bez předmětu a hledání) jen ukázka.
  const collapsed = !selectedSubject && !query;
  const totals = new Map<string, number>();
  for (const course of courses) totals.set(course.subject ?? "OTHER", (totals.get(course.subject ?? "OTHER") ?? 0) + 1);
  const shown = new Map<string, number>();
  const groups = new Map<string, Map<string, Course[]>>();
  for (const course of courses) {
    if (collapsed) {
      const key = course.subject ?? "OTHER";
      const n = shown.get(key) ?? 0;
      if (n >= PREVIEW_PER_SUBJECT) continue;
      shown.set(key, n + 1);
    }
    const subjectKey = course.subject ?? "OTHER";
    const sectionKey = course.section ?? "";
    if (!groups.has(subjectKey)) groups.set(subjectKey, new Map());
    const sections = groups.get(subjectKey)!;
    if (!sections.has(sectionKey)) sections.set(sectionKey, []);
    sections.get(sectionKey)!.push(course);
  }

  return (
    <div className="sb-page" data-subject={selectedSubject?.slug}>
      {!selectedSubject && <PageBackdrop variant="night-forest" />}
      {selectedSubject && (
        <div className="sb-bg" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="sb-selected" src={`/home/subjects/${selectedSubject.slug}-bg-v1.webp`} width={1536} height={1024} alt="" decoding="async" fetchPriority="low" />
        </div>
      )}
    <div data-category={category.slug} data-world={selectedSubject?.slug} className="course-catalog mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <h1 className="sb-title mb-1 text-3xl font-bold">
        {dict.categories[category.slug].label}
      </h1>
      <p className="sb-lead mb-8 text-[var(--muted)]">
        {dict.categories[category.slug].description}
      </p>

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
        ariaLabel={subjectText.all}
        allHref={filterHref(undefined, selectedGrade)}
        allLabel={subjectText.all}
        allActive={!selectedSubject}
        selectedSlug={selectedSubject?.slug}
        category={category.slug}
        grade={selectedGrade}
        locale={locale}
        items={SUBJECTS.filter((subject) => (counts.get(subject.value) ?? 0) > 0).map((subject) => ({
          slug: subject.slug,
          label: subjectText.labels[subject.value],
          color: subject.color,
          count: counts.get(subject.value) ?? 0,
          href: filterHref(subject.slug, selectedGrade),
          active: selectedSubject?.value === subject.value,
        }))}
      />

      <div id={COURSE_RESULTS_ANCHOR} className="scroll-mt-6">
      {!loadFailed && (courses.length > 0 || query) && (
        <CourseSearch
          initialQuery={query}
          label={dict.category.searchLabel}
          primarySchool={category.slug === "zakladni"}
          subjectSlug={selectedSubject?.slug}
          grade={selectedGrade}
        />
      )}
      {courses.length === 0 ? (
        <div className="card p-10 text-center text-[var(--muted)]" role={loadFailed ? "alert" : undefined}>
          <p>
            {loadFailed
              ? dict.category.loadFailed
              : query
                ? dict.category.noSearchResults
                : selectedSubject || selectedGrade
                  ? dict.category.noCoursesFiltered
                  : dict.category.noCourses}
          </p>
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
          {[...groups.entries()].map(([subjectKey, sections]) => {
            const subject = SUBJECTS.find((s) => s.value === subjectKey);
            return (
              <section key={subjectKey}>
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
                    {totals.get(subjectKey) ?? 0}
                  </span>
                </h2>
                <div className="flex flex-col gap-8">
                  {[...sections.entries()].map(([sectionKey, items]) => (
                    <div key={sectionKey}>
                      {sectionKey && (
                        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--brand-600)]">
                          {sectionKey}
                        </h3>
                      )}
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {items.map((course) => (
                          <Link
                            key={course.id}
                            prefetch={false}
                            href={`/${locale}/kurzy/${category.slug}/${course.slug}${courseReturnQuery}`}
                            className="card course-paper"
                            style={{ "--course-accent": subject?.color ?? "var(--edge)" } as React.CSSProperties}
                          >
                            <div className="course-paper-heading">
                              <span className="course-paper-icon" aria-hidden><Icon name={subject?.slug ?? "literatura"} size={30} /></span>
                              {course.grade && (
                                <span className="course-paper-grade">
                                  {gradeLabel(locale as Locale, category.slug, course.grade)}
                                </span>
                              )}
                            </div>
                            <h4 className="text-lg font-bold">{course.title}</h4>
                            {course.description && (
                              <p className="text-sm text-[var(--muted)]">
                                {course.description}
                              </p>
                            )}
                            <span className="course-paper-open">
                              {dict.category.viewLevels}
                              <span aria-hidden="true">→</span>
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                {collapsed && subject && (totals.get(subjectKey) ?? 0) > PREVIEW_PER_SUBJECT && (
                  <Link
                    prefetch={false}
                    href={filterHref(subject.slug, selectedGrade)}
                    className="catalog-more btn-bouncy mt-5 inline-flex min-h-11 max-w-full items-center gap-2 rounded-full bg-[var(--brand-fill)] px-5 py-2 text-sm font-semibold text-white"
                  >
                    <span className="min-w-0 [overflow-wrap:anywhere]">
                      {ALL_SUBJECT_COURSES[locale].replace("{subject}", subjectText.labels[subject.value])} ({totals.get(subjectKey)})
                    </span>
                    <span aria-hidden="true" className="shrink-0">→</span>
                  </Link>
                )}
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
