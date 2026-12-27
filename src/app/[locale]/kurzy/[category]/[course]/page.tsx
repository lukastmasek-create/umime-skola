import { validChoice, validTestQuestion } from "@/lib/question-shape";
import { courseQuestionSelect, polishQuestion } from "@/lib/question-copy/server";
import type { CSSProperties } from "react";
import { Icon } from "@/components/Icon";
import { ReturnNudgeSlot } from "@/components/ReturnNudge";
import { CourseSampleQuestion } from "@/components/subject-world/CourseSampleQuestion";
import { SubjectWorld } from "@/components/subject-world/SubjectWorld";
import "@/components/subject-world/subject-world.css";
import { getSubjectText } from "@/i18n/subjects";
import Link from "next/link";
import { cache } from "react";
import { notFound } from "next/navigation";
import { COURSE_RESULTS_ANCHOR, courseCatalogQuery, readCourseCatalogState, type CourseCatalogParams } from "@/lib/course-catalog-state";
import { prisma } from "@/lib/prisma";
import { FRACTIONS_COURSE, fractionsExplanationHref } from "@/lib/fractions-study-route";
import { CATEGORIES, SUBJECTS, getCategoryBySlug, type CategorySlug } from "@/lib/taxonomy";
import { courseJsonLd, courseMetaDescription, serializeJsonLd, type CourseSeoInput } from "@/lib/course-seo";
import { getDictionary } from "@/i18n/dictionaries";
import { gradeLabel } from "@/i18n/grades";
import { getTestText } from "@/i18n/test";
import { defaultLocale, isLocale, tr8, type Locale } from "@/i18n/config";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { LastCourseMark } from "@/components/LastCourseMark";
import { notPlaceholderQuestion } from "@/lib/placeholder-questions";

export const revalidate = 0;

const questionsLabel = tr8("Počet otázek", "Questions", "Anzahl der Fragen", "Количество вопросов", "Кількість запитань", "問題数", "Preguntas", "Nombre de questions");

const sectionNavLabel = tr8("Sekce kurzu", "Course sections", "Kursbereiche", "Разделы курса", "Розділи курсу", "コースのセクション", "Secciones del curso", "Sections du cours");

const backToResultsLabel = tr8("Zpět na výsledky", "Back to results", "Zurück zu den Ergebnissen", "Назад к результатам", "Назад до результатів", "検索結果に戻る", "Volver a los resultados", "Retour aux résultats");

const catalogFiltersLabel = tr8("Filtry katalogu", "Catalog filters", "Katalogfilter", "Фильтры каталога", "Фільтри каталогу", "カタログの絞り込み", "Filtros del catálogo", "Filtres du catalogue");

const sampleLabel = tr8("Ukázková otázka", "Sample question", "Beispielfrage", "Пример вопроса", "Приклад запитання", "例題", "Pregunta de ejemplo", "Question d’exemple");
const solutionLabel = tr8("Zobrazit řešení", "Show solution", "Lösung anzeigen", "Показать решение", "Показати розв’язок", "解答を見る", "Mostrar solución", "Afficher la solution");
const hideSolutionLabel = tr8("Skrýt řešení", "Hide solution", "Lösung ausblenden", "Скрыть решение", "Приховати розв’язок", "解答を隠す", "Ocultar solución", "Masquer la solution");

const DIFFICULTIES = [1, 2, 3, 4, 5];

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
        select: { ...courseQuestionSelect, hint: true },
      },
      levels: { where: { published: true }, select: { order: true } },
    },
  });
  if (!course) return null;
  // Počet otázek musí sedět s tím, co se opravdu dá hrát (placeholdery se nepočítají).
  const bank = await prisma.question.findMany({
    where: { courseId: course.id, ...notPlaceholderQuestion() },
    select: { difficulty: true, prompt: true, options: true, correctIndex: true, answers: true },
  });
  const usable = bank.filter(validTestQuestion);
  const levels = course.levels.filter(level => usable.some(q => q.difficulty === level.order));
  const gameLevels = new Set(usable.filter(validChoice).map(q => q.difficulty));
  return { ...course, levels, gameLevels, total: usable.length };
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
  const course = await getCourse(courseSlug, category.value);
  if (!course) notFound();
  // Only the interface is translated; the course and its questions are the same in every locale.
  const seo = seoInput(defaultLocale, category.slug, course);
  const fallback = getDictionary(defaultLocale).categories[category.slug].description;
  const title = seo.gradeLabel && !course.title.includes(seo.gradeLabel)
    ? `${course.title} – ${seo.gradeLabel}`
    : course.title;
  return pageMetadata(defaultLocale, `/kurzy/${category.slug}/${course.slug}`, title,
    courseMetaDescription(seo, fallback), { hasTranslations: false });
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

  // Let temporary DB errors reach the route error boundary rather than a false 404.
  const course = await getCourse(courseSlug, category.value);
  if (!course) notFound();

  const rich = category.slug === "zakladni" && course.slug === "zlomky" && course.subject === "MATEMATIKA"
    ? await getCourse(FRACTIONS_COURSE, category.value) : null;
  const recommended = rich?.subject === "MATEMATIKA" && rich.grade === 5 && rich.total > course.total
    && rich.levels.some(l => l.order === 1) && rich.gameLevels.has(1) ? rich : null;
  const { subject: returnSubject, grade: returnGrade, query: returnQuery } = readCourseCatalogState(category.slug, await searchParams);
  const returnSuffix = courseCatalogQuery(returnSubject?.slug, returnGrade, returnQuery);
  // A native link keeps the result fragment intact with and without JavaScript.
  const backToCategory = (
    <a
      href={`/${locale}/kurzy/${category.slug}${returnSuffix}${returnSuffix ? `#${COURSE_RESULTS_ANCHOR}` : ""}`}
      className="sw-back course-action btn-bouncy"
    >
      <span aria-hidden="true">←</span>
      <span>{returnSuffix ? backToResultsLabel[locale] : dict.course.backToCategory}</span>
    </a>
  );

  const base = `/${locale}/kurzy/${category.slug}/${course.slug}`;
  const isAvailable = (n: number) => course.levels.some((l) => l.order === n);
  const fractionsExplanation = locale === "cs" && category.slug === "zakladni"
    && course.subject === "MATEMATIKA" && course.grade === 5 && course.slug === FRACTIONS_COURSE
    ? fractionsExplanationHref(returnSuffix)
    : undefined;

  const grid = (kind: "kurz" | "test") => (
    <ol className="sw-path">
      {DIFFICULTIES.map((n) => {
        const available = isAvailable(n) && (kind === "test" || course.gameLevels.has(n));
        const content = (
          <div className="sw-stage-in">
            <span className="sw-num" aria-hidden={!available}>{available ? n : "🔒"}</span>
            <h3 className="sw-name">{t.difficulties[n - 1]}</h3>
            <span className="sw-pips" aria-hidden="true">
              {DIFFICULTIES.map((p) => <i key={p} data-on={p <= n ? "" : undefined} />)}
            </span>
            <span className={available ? "sw-go course-action" : "sw-go"} data-primary={available || undefined}>
              {available ? `${kind === "kurz" ? t.openCourse : t.openTest} →` : t.locked}
            </span>
          </div>
        );
        return (
          <li key={n} className="sw-stage sw-up" data-state={available ? "open" : "locked"} style={{ "--i": n } as CSSProperties}>
            {available ? (
              <Link href={`${base}/${kind}/${n}${returnSuffix}`} className="sw-stage-link">{content}</Link>
            ) : (
              <div className="sw-stage-link">{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );

  const sampleQuestions = course.questions.filter(validChoice);
  const sample = sampleQuestions.find(question => question.explanation.trim()) ?? sampleQuestions[0];
  const subject = SUBJECTS.find((item) => item.value === course.subject);
  const seo = seoInput(locale as Locale, category.slug, course);
  const jsonLd = courseJsonLd(seo, courseMetaDescription(seo, dict.categories[category.slug].description));
  const subjectLabel = subject ? getSubjectText(locale as Locale).labels[subject.value] : null;
  return (
    <div data-world={subject?.slug} className="sw-page sw-overview">
      <SubjectWorld slug={subject?.slug} />
      <ReturnNudgeSlot />
      <div className="sw-wrap">
        {locale === defaultLocale && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />}
        <LastCourseMark category={category.slug} course={course.slug} title={course.title} kind="overview" />
        {returnSuffix ? (
          <div className="sw-catalog-return">
            {backToCategory}
            <ul className="sw-catalog-scope" role="list" aria-label={catalogFiltersLabel[locale]}>
              {returnSubject && <li>{getSubjectText(locale).labels[returnSubject.value]}</li>}
              {returnGrade && <li>{gradeLabel(locale, category.slug, returnGrade)}</li>}
              {returnQuery && <li><bdi>“{returnQuery}”</bdi></li>}
            </ul>
          </div>
        ) : backToCategory}
        <div className="sw-shadow sw-up">
          <header className="sw-hero">
            <div className="sw-hero-in">
              {subject && <span className="sw-hero-icon" aria-hidden><Icon name={subject.slug} size={64} /></span>}
              <div className="sw-overview-heading">
                {subjectLabel && <p className="sw-eyebrow">{subjectLabel}</p>}
                <h1 className="type-h1 font-extrabold">{course.title}</h1>
              </div>
              <div className="sw-overview-details">
                {course.description && <p className="sw-lead">{course.description}</p>}
                <div className="sw-chips">
                  {course.grade && <p className="sw-chip">{gradeLabel(locale, category.slug, course.grade)}</p>}
                  <p className="sw-chip">{questionsLabel[locale]} <strong>{new Intl.NumberFormat(locale).format(course.total)}</strong></p>
                </div>
              </div>
            </div>
          </header>
        </div>

        {recommended && (
          <aside className="sw-study-bridge">
            <div className="sw-study-bridge-copy">
              <h2>{recommended.title}</h2>
              <p>{questionsLabel[locale]} {recommended.total}</p>
              {locale === "cs" && <p>V rozšířeném kurzu najdeš výklad, hry a testy. V původním kurzu můžeš pokračovat níže se svým dosavadním postupem.</p>}
            </div>
            <Link className="course-action btn-bouncy" href={`/${locale}/kurzy/zakladni/${recommended.slug}${returnSuffix}`}>{t.openCourse} →</Link>
          </aside>
        )}

        <nav className="sw-section-nav" aria-label={sectionNavLabel[locale]}>
          <a className="course-action btn-bouncy" href="#kurzy-kurzu"><span>{t.coursesTitle}</span><span aria-hidden="true">↓</span></a>
          <a className="course-action btn-bouncy" href="#testy-kurzu"><span>{t.testsTitle}</span><span aria-hidden="true">↓</span></a>
        </nav>

        {fractionsExplanation && (
          <aside className="sw-study-bridge" aria-labelledby="course-study-bridge">
            <span className="sw-study-bridge-icon" aria-hidden="true"><Icon name="matematika" size={28} /></span>
            <div className="sw-study-bridge-copy">
              <h2 id="course-study-bridge">Než začneš</h2>
              <p>Připomeň si postup na řešených příkladech.</p>
            </div>
            <a href={fractionsExplanation} className="course-action btn-bouncy sw-study-bridge-link">
              <span>Sčítání a odčítání zlomků</span><span aria-hidden="true">→</span>
            </a>
          </aside>
        )}

        {sample && (
          <details className="sw-sample sw-up course-disclosure" style={{ "--i": 1 } as CSSProperties}>
            <summary>{sampleLabel[locale]}</summary>
            <CourseSampleQuestion
              key={sample.id}
              sample={{
                ...polishQuestion(sample),
                hint: sample.hint || (fractionsExplanation && /^Kolik je (\d+)\/(\d+) [−+] \d+\/\2\?$/.test(sample.prompt)
                  ? "Oba zlomky mají stejný jmenovatel. Počítej jen s čitateli." : null),
              }}
              locale={locale}
              showSolution={solutionLabel[locale]}
              hideSolution={hideSolutionLabel[locale]}
            />
          </details>
        )}

        <section className="sw-sec" data-kind="kurz">
          <div className="sw-sec-head">
            <h2 id="kurzy-kurzu" tabIndex={-1}><span className="sw-mark" aria-hidden />{t.coursesTitle}</h2>
            <p>{t.coursesSubtitle}</p>
          </div>
          {grid("kurz")}
        </section>

        <section className="sw-sec" data-kind="test">
          <div className="sw-sec-head">
            <h2 id="testy-kurzu" tabIndex={-1}><span className="sw-mark" aria-hidden />{t.testsTitle}</h2>
            <p>{t.testsSubtitle}</p>
          </div>
          {grid("test")}
        </section>
      </div>
    </div>
  );
}
