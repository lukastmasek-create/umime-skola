import { unstable_cache } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SpaceShell } from "@/components/SpaceShell";
import { SketchIcon } from "@/components/SketchIcons";
import { isLocale, type Locale } from "@/i18n/config";
import { siteSearch as t } from "@/i18n/site-search";
import { getDailyQuizText } from "@/i18n/daily-quiz";
import { getEscapeText } from "@/i18n/escape";
import { getIdleText } from "@/i18n/idle";
import { getLiveText } from "@/i18n/live";
import { courseQueryFilter, normalizeSearchText } from "@/lib/course-search";
import { getMaterialSubjects, getTopics } from "@/lib/materials";
import { CZECH_GRADE_FIVE_MATH_PATH } from "@/lib/math-grade-hub";
import { MODES } from "@/lib/live/logic";
import { prisma } from "@/lib/prisma";
import { CATEGORIES } from "@/lib/taxonomy";
import "../home-hero-entry.css";
import "../home-unified.css";
import "../home-playful-motion.css";
import "./search.css";

const publishedCourses = unstable_cache(async () => prisma.course.findMany({
  where: { published: true },
  orderBy: { title: "asc" },
  select: { title: true, description: true, slug: true, category: true },
}), ["published-course-search"], { revalidate: 300 });

const gameSlugs = ["zakladna", "mazlicci", "farma", "mesto", "ekonomika"];
const pageSize = 20;
type SearchKind = "kurzy" | "materialy" | "stale-hry";
type SearchParams = Partial<Record<"q" | SearchKind, string | string[]>>;
type SearchResult = { title: string; description: string | null; href: string };

// Only suggest the Czech guide for an explicit subject + grade phrase.
// Keep ordinary matching and pagination of courses/materials/games separate.
const fifthGrade = "(?:5\\.?\\s*|pat(?:a|ou|e|y|eho|em)\\s+)(?:trid[aeuy]|rocnik(?:u)?)";
const math = "matematik[auy]";
const fifthGradeMath = new RegExp(`^(?:${math}\\s+(?:pro\\s+)?${fifthGrade}|${fifthGrade}\\s+${math})$`);

function getSearchGames(locale: Locale, prefix: string): SearchResult[] {
  const live = getLiveText(locale);
  return [
    { title: getDailyQuizText(locale).title, description: null, href: `${prefix}/denni-kviz` },
    ...getIdleText(locale).games.flatMap((game, i) => gameSlugs[i] ? [{ title: game.name, description: game.description, href: `${prefix}/stale-hry/${gameSlugs[i]}` }] : []),
    ...getEscapeText(locale).list.rooms.filter(room => room.available).map(room => ({ title: room.name, description: room.description, href: `${prefix}/unikovky/${room.id}` })),
    ...MODES.map(mode => ({ title: live.create.modes[mode].name, description: live.create.modes[mode].description, href: `${prefix}/hrat-spolecne/nova?mode=${mode}` })),
  ];
}

export const metadata: Metadata = { robots: { index: false, follow: true } };

export default async function SiteSearchPage({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const requested = await searchParams;
  const { q } = requested;
  const query = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const needle = normalizeSearchText(query);
  const showGradeFiveMath = locale === "cs" && fifthGradeMath.test(needle.replace(/[-–—,:]/g, " ").trim());
  const match = courseQueryFilter(query);
  const prefix = `/${locale}`;

  const foundCourses = needle ? await publishedCourses().catch(() => null) : [];

  const courses: SearchResult[] = (foundCourses ?? []).flatMap((course) => {
    const category = CATEGORIES.find(c => c.value === course.category);
    return category ? [{ ...course, href: `${prefix}/kurzy/${category.slug}/${course.slug}` }] : [];
  });
  const groups: { kind: SearchKind; label: string; items: SearchResult[] }[] = needle ? [
    { kind: "kurzy", label: t.courses[locale], items: courses },
    {
      kind: "materialy",
      label: t.materials[locale],
      items: getMaterialSubjects().flatMap(subject => getTopics(subject.slug).map(topic => ({
        title: topic.title,
        description: topic.intro,
        href: `${prefix}/materialy/${subject.slug}/${topic.slug}`,
      }))),
    },
    { kind: "stale-hry", label: t.games[locale], items: getSearchGames(locale, prefix) },
  ] : [];
  const sections = groups.map(section => {
    const matches = section.items.filter(match).sort((a, b) =>
      Number(normalizeSearchText(b.title).includes(needle)) - Number(normalizeSearchText(a.title).includes(needle)));
    const total = Math.max(1, Math.ceil(matches.length / pageSize));
    const input = requested[section.kind];
    const page = typeof input === "string" && /^[1-9]\d*$/.test(input)
      ? Math.min(Number(input), total)
      : 1;
    return { ...section, page, total, matchCount: matches.length, items: matches.slice((page - 1) * pageSize, page * pageSize) };
  });

  const resultSections = sections.filter(section => section.matchCount > 0);
  const hasResults = resultSections.length > 0;
  const hasGroupOverview = resultSections.length > 1;
  const countFormat = new Intl.NumberFormat(locale);

  const pageTemplate = t.pageOf[locale];
  function pagePosition(page: number, total: number) {
    return pageTemplate.replace("{page}", String(page)).replace("{total}", String(total));
  }

  function pageHref(kind: SearchKind, page: number) {
    const params = new URLSearchParams({ q: query });
    for (const section of sections) {
      const current = section.kind === kind ? page : section.page;
      if (current > 1) params.set(section.kind, String(current));
    }
    return `${prefix}/hledat?${params}#search-results-${kind}`;
  }

  return (
    <SpaceShell scene="search-archive" title={t.title[locale]} className="site-search">
      <div className="site-search-form-slot">
        <span className="home-frame-shadow home-main-frame" aria-hidden="true" />
        <form role="search" action={`${prefix}/hledat`} method="get" className="site-search-form home-main-frame">
          <div className="home-hero-motes" aria-hidden="true">
            {Array.from({ length: 8 }, (_, index) => <i key={index} />)}
          </div>
          <div className="site-search-field home-main-frame">
            <input key={query} name="q" type="search" defaultValue={query} maxLength={100} aria-label={t.title[locale]} />
          </div>
          <div className="site-search-submit">
            <button className="home-main-frame home-hero-action home-hero-action--gold" type="submit">
              <span>{t.submit[locale]}</span>
            </button>
          </div>
        </form>
      </div>
      {query && (
        <Link href={`${prefix}/hledat`} className="site-search-reset" prefetch={false}>
          {t.clear[locale]}
        </Link>
      )}
      {foundCourses === null && <p className="site-search-notice home-main-frame" role="status">{t.unavailable[locale]}</p>}
      {showGradeFiveMath && (
        <section className="site-search-section" aria-labelledby="search-grade-five-heading">
          <h2 id="search-grade-five-heading">Průvodce k tématu</h2>
          <ul className="site-search-grid">
            <li className="col-span-full">
              <Link
                href={CZECH_GRADE_FIVE_MATH_PATH}
                className="site-search-card home-main-frame"
                prefetch={false}
                aria-labelledby="search-grade-five-title"
                aria-describedby="search-grade-five-summary"
              >
                <span>
                  <strong id="search-grade-five-title">Matematika pro 5. třídu</strong>
                  <span id="search-grade-five-summary" className="site-search-description">Řešené příklady a procvičování</span>
                </span>
                <span className="site-search-arrow" aria-hidden="true">→</span>
              </Link>
            </li>
          </ul>
        </section>
      )}
      {needle && !hasResults && !showGradeFiveMath && foundCourses !== null && (
        <p className="site-search-notice home-main-frame">{t.empty[locale]}</p>
      )}
      {!hasResults && (
        <nav className="site-search-section" aria-labelledby="search-browse-title">
          <h2 id="search-browse-title">{t.browseCategories[locale]}</h2>
          <ul className="site-search-grid site-search-shortcuts">
            {([
              ["kurzy", t.courses[locale], "courses"],
              ["materialy", t.materials[locale], "study"],
              ["stale-hry", t.games[locale], "gamepad"],
            ] as const).map(([path, label, icon]) => (
              <li key={path} data-search-kind={path}>
                <span className="home-frame-shadow home-main-frame" aria-hidden="true" />
                <Link href={`${prefix}/${path}`} className="site-search-shortcut home-main-frame" prefetch={false}>
                  <span className="site-search-emblem"><SketchIcon kind={icon} size={26} /></span>
                  <strong>{label}</strong>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {hasGroupOverview && (
        <nav className="site-search-overview" aria-labelledby="search-group-overview">
          <h2 id="search-group-overview" tabIndex={-1}>{t.resultGroups[locale]}</h2>
          <ul>
            {resultSections.map(section => (
              <li key={section.kind} data-search-kind={section.kind}>
                <a href={`#search-results-${section.kind}`}>
                  <span>{section.label}</span>{" "}
                  <span className="site-search-overview-count">{countFormat.format(section.matchCount)}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {resultSections.map((section, index) => (
        <section key={section.kind} className="site-search-section" data-search-kind={section.kind}>
          <div className="site-search-section-heading">
            <h2
              id={`search-results-${section.kind}`}
              tabIndex={hasGroupOverview || section.total > 1 ? -1 : undefined}
              aria-describedby={section.total > 1 ? `search-page-${section.kind}` : undefined}
            >{section.label}</h2>
            {hasGroupOverview && index > 0 && (
              <a className="site-search-back-overview" href="#search-group-overview">
                <span aria-hidden="true">↑</span> {t.backToGroups[locale]}
              </a>
            )}
          </div>
          {section.total > 1 && (
            <p className="site-search-page-position" id={`search-page-${section.kind}`}>
              {pagePosition(section.page, section.total)}
            </p>
          )}
          <ul className="site-search-grid">
            {section.items.map((item, index) => {
              const cardId = `search-card-${section.kind}-${index}`;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="site-search-card home-main-frame"
                    prefetch={false}
                    aria-labelledby={`${cardId}-title`}
                    aria-describedby={item.description ? `${cardId}-summary` : undefined}
                  >
                    <span>
                      <strong id={`${cardId}-title`}>{item.title}</strong>
                      {item.description && <span id={`${cardId}-summary`} className="site-search-description">{item.description}</span>}
                    </span>
                    <span className="site-search-arrow" aria-hidden="true">→</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {section.total > 1 && (
            <nav className="site-search-pages" aria-label={`${section.label}: ${t.pages[locale]}`}>
              {section.page > 1 && (
                <a href={pageHref(section.kind, section.page - 1)}>
                  <span aria-hidden="true">←</span> {t.previous[locale]}
                  <span className="sr-only"> {section.label}, {pagePosition(section.page - 1, section.total)}</span>
                </a>
              )}
              {section.page < section.total && (
                <a href={pageHref(section.kind, section.page + 1)}>
                  {t.next[locale]} <span aria-hidden="true">→</span>
                  <span className="sr-only"> {section.label}, {pagePosition(section.page + 1, section.total)}</span>
                </a>
              )}
            </nav>
          )}
        </section>
      ))}
    </SpaceShell>
  );
}
