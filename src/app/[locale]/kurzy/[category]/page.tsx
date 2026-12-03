import Link from "next/link";
import "./catalog-controls.css";
import "./subject-bg.css";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { prisma } from "@/lib/prisma";
import {
  GRADES,
  SUBJECTS,
  getCategoryBySlug,
  getSubjectBySlug,
  type SubjectValue,
} from "@/lib/taxonomy";
import { getDictionary } from "@/i18n/dictionaries";
import { siteSearch } from "@/i18n/site-search";
import { getSubjectText } from "@/i18n/subjects";
import { CourseWorld } from "@/components/CourseWorld";
import { getAllGradesLabel, gradeLabel } from "@/i18n/grades";
import { isLocale, type Locale } from "@/i18n/config";
import { courseQueryFilter } from "@/lib/course-search";
import { CourseSearch } from "@/components/CourseSearch";
import type { Metadata } from "next";
import { SITE_URL, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbList, collectionPage, graph, siteHome } from "@/lib/structured-data";
import { tr8 } from "@/i18n/config";

// Přehled bez vybraného předmětu ukazuje z každého předmětu jen pár kurzů a odkaz na celý seznam,
// jinak by stránka měla stovky karet (na mobilu přes 100 000 px).
const PREVIEW_PER_SUBJECT = 6;
const SHOW_ALL = tr8("Zobrazit vše", "Show all", "Alle anzeigen", "Показать все", "Показати все", "すべて表示", "Ver todo", "Tout afficher");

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
  searchParams: Promise<{ predmet?: string | string[]; trida?: string | string[]; q?: string | string[] }>;
}) {
  const { locale, category: categorySlug } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale as Locale);
  const subjectText = getSubjectText(locale as Locale);
  const { predmet, trida, q } = await searchParams;

  const category = getCategoryBySlug(categorySlug);
  if (!category) notFound();

  // Hodnota z URL musí být platný předmět, ať do Prisma nikdy nepošleme
  // libovolný string z query parametru.
  const selectedSubject = getSubjectBySlug(typeof predmet === "string" ? predmet : undefined);
  const availableGrades = GRADES[category.slug];
  const gradeNumber = typeof trida === "string" ? Number(trida) : NaN;
  const selectedGrade = availableGrades.includes(gradeNumber) ? gradeNumber : undefined;

  const query = typeof q === "string" ? q.trim().slice(0, 100) : "";

  // Po výběru předmětu se stránka posune rovnou na seznam kurzů (kotva), jinak je pod velkou mapou ostrovů.
  const COURSES_ANCHOR = "vyber-kurzu";
  const filterHref = (subjectSlug?: string, grade?: number, { clearSearch = false } = {}) => {
    const params = new URLSearchParams();
    if (subjectSlug) params.set("predmet", subjectSlug);
    if (grade) params.set("trida", String(grade));
    if (query && !clearSearch) params.set("q", query);
    const qs = params.toString();
    return `/${locale}/kurzy/${category.slug}${qs ? `?${qs}` : ""}${subjectSlug || clearSearch ? `#${COURSES_ANCHOR}` : ""}`;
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

  const chip = (active: boolean) =>
    `catalog-filter pill inline-flex min-h-11 items-center px-4 py-2 text-sm ${
      active
        ? "bg-[var(--brand-fill)] text-white"
        : "bg-[var(--surface-muted)] text-[var(--muted)] hover:bg-[var(--brand-50)]"
    }`;

  // Strukturovaná data patří kanonické stránce kategorie, ne konkrétnímu filtru nebo hledání.
  const categoryInfo = dict.categories[category.slug];
  const categoryUrl = `${SITE_URL}/${locale}/kurzy/${category.slug}`;
  const categoryLd = graph(
    breadcrumbList([siteHome(locale as Locale), { name: dict.kurzyPage.title, url: `${SITE_URL}/${locale}/kurzy` }, { name: categoryInfo.label, url: categoryUrl }]),
    collectionPage({ locale: locale as Locale, name: categoryInfo.label, description: categoryInfo.description, url: categoryUrl }),
  );

  return (
    <div className="sb-page" data-subject={selectedSubject?.slug}>
      <JsonLd data={categoryLd} />
      {selectedSubject && (
        <div className="sb-bg" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/home/subjects/${selectedSubject.slug}-bg-v1.webp`} width={1536} height={1024} alt="" decoding="async" fetchPriority="low" />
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
        <nav aria-label={getAllGradesLabel(locale as Locale)} className="catalog-grade-list mb-3 flex flex-wrap gap-2">
          <Link prefetch={false} href={filterHref(selectedSubject?.slug)} className={chip(!selectedGrade)} aria-current={!selectedGrade ? "page" : undefined}>
            {getAllGradesLabel(locale as Locale)}
          </Link>
          {availableGrades.map((n) => (
            <Link
              key={n}
              prefetch={false}
              href={filterHref(selectedSubject?.slug, n)}
              className={chip(selectedGrade === n)}
              aria-current={selectedGrade === n ? "page" : undefined}
            >
              {gradeLabel(locale as Locale, category.slug, n)}
            </Link>
          ))}
        </nav>
      )}

      {/* Na mobilu jednoduché tlačítko pro každý předmět; mapa ostrovů je od 640 px. */}
      <nav aria-label={subjectText.all} className="catalog-subject-list mb-6 flex flex-wrap gap-2 sm:hidden">
        <Link prefetch={false} href={filterHref(undefined, selectedGrade)} className={chip(!selectedSubject)} aria-current={!selectedSubject ? "page" : undefined}>
          {subjectText.all}
        </Link>
        {SUBJECTS.filter((subject) => (counts.get(subject.value) ?? 0) > 0).map((subject) => (
          <Link
            key={subject.slug}
            prefetch={false}
            href={filterHref(subject.slug, selectedGrade)}
            className={chip(selectedSubject?.value === subject.value)}
            aria-current={selectedSubject?.value === subject.value ? "page" : undefined}
          >
            {category.slug === "zakladni" ? <>
              <Icon name={subject.slug} size={28} />
              <span>{subjectText.labels[subject.value]}</span>
              <span className="catalog-filter-count">{counts.get(subject.value)}</span>
            </> : <>{subjectText.labels[subject.value]} · {counts.get(subject.value)}</>}
          </Link>
        ))}
      </nav>
      <div className="hidden sm:block">
      <CourseWorld
        locale={locale}
        allHref={filterHref(undefined, selectedGrade)}
        allLabel={subjectText.all}
        noteLabel={subjectText.worldNote}
        islands={SUBJECTS.map((subject) => ({
          slug: subject.slug,
          label: subjectText.labels[subject.value],
          color: subject.color,
          count: counts.get(subject.value) ?? 0,
          href: filterHref(subject.slug, selectedGrade),
          active: selectedSubject?.value === subject.value,
        }))}
      />
      </div>

      <div id={COURSES_ANCHOR} className="scroll-mt-6">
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
          {!loadFailed && query && hasSearchCandidates && (
            <Link
              prefetch={false}
              href={filterHref(selectedSubject?.slug, selectedGrade, { clearSearch: true })}
              className="mt-4 inline-flex min-h-11 max-w-full items-center px-3 py-2 font-semibold text-[var(--foreground)] underline underline-offset-4"
            >
              {siteSearch.clear[locale]}
            </Link>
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
                            href={`/${locale}/kurzy/${category.slug}/${course.slug}`}
                            className="card card-hover course-paper flex flex-col gap-2 overflow-hidden p-5 pt-6"
                            style={{ borderTop: `8px solid ${subject?.color ?? "var(--edge)"}`, "--course-accent": subject?.color ?? "var(--surface-muted)" } as React.CSSProperties}
                          >
                            <span className="course-paper-icon" aria-hidden><Icon name={subject?.slug ?? "literatura"} size={36} /></span>
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="text-lg font-semibold">{course.title}</h4>
                              {course.grade && (
                                <span className="pill shrink-0 bg-[var(--brand-50)] px-2.5 py-1 text-xs text-[var(--brand-700)]">
                                  {gradeLabel(locale as Locale, category.slug, course.grade)}
                                </span>
                              )}
                            </div>
                            {course.description && (
                              <p className="text-sm text-[var(--muted)]">
                                {course.description}
                              </p>
                            )}
                            <span className="mt-auto pt-2 text-sm font-semibold text-[var(--brand-600)]">
                              {dict.category.viewLevels}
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
                    className="catalog-more btn-bouncy mt-5 inline-flex min-h-11 items-center rounded-full bg-[var(--brand-fill)] px-5 py-2 text-sm font-semibold text-white"
                  >
                    {SHOW_ALL[locale as Locale]} ({totals.get(subjectKey)}) →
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
