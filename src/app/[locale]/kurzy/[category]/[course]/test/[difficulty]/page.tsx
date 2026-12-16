import { COURSE_RESULTS_ANCHOR, courseCatalogReturnQuery, type CourseCatalogParams } from "@/lib/course-catalog-state";
import { courseQuestionSelect, polishQuestion } from "@/lib/question-copy/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCategoryBySlug } from "@/lib/taxonomy";
import { getTestText } from "@/i18n/test";
import { isLocale, type Locale } from "@/i18n/config";
import { TestRunner, type TestQuestion } from "@/components/TestRunner";
import { LastCourseMark } from "@/components/LastCourseMark";
import { notPlaceholderQuestion } from "@/lib/placeholder-questions";
import { loadRotation, optionalUserId, rotationKey } from "@/lib/game-progress";
import { COURSE_TEST_BANK_SIZE, QUESTIONS_PER_TEST, rotationOrder, type SeenRounds } from "@/lib/game-rotation";
import { PageBackdrop } from "@/components/PageBackdrop";
import { TestLoadRecovery } from "./TestLoadRecovery";
import "./course-test.css";

export const revalidate = 0;

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default async function CourseTestPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; category: string; course: string; difficulty: string }>;
  searchParams: Promise<CourseCatalogParams>;
}) {
  const { locale, category: categorySlug, course: courseSlug, difficulty: difficultyParam } =
    await params;
  if (!isLocale(locale)) notFound();
  const category = getCategoryBySlug(categorySlug);
  const difficulty = Number(difficultyParam);
  if (!category || !Number.isInteger(difficulty) || difficulty < 1 || difficulty > 5) notFound();

  const t = getTestText(locale as Locale);

  let courseTitle: string | null = null;
  let courseId: string | undefined;
  let pool: TestQuestion[] = [];
  try {
    const course = await prisma.course.findFirst({
      where: { slug: courseSlug, category: category.value, published: true },
      select: {
        id: true,
        title: true,
        questions: {
          where: { difficulty, ...notPlaceholderQuestion() },
          // Při nadbytku použijeme nejnovější pořadí stabilně pro každý pokus.
          orderBy: [{ order: "desc" }, { id: "asc" }],
          select: { ...courseQuestionSelect, answers: true },
        },
      },
    });
    courseTitle = course?.title ?? null;
    courseId = course?.id;
    pool = (course?.questions ?? []).filter((q) => {
      const gaps = q.prompt.split("___").length - 1;
      return q.answers.length > 0
        ? gaps === q.answers.length
        : q.options.length === 4 && q.correctIndex >= 0 && q.correctIndex < 4;
    }).slice(0, COURSE_TEST_BANK_SIZE).map(polishQuestion);
  } catch {
    // A failed read does not prove that the course is missing. Return to the
    // validated catalog rather than assuming this course exists.
    if (!courseSlug || courseSlug === "." || courseSlug === "..") notFound();
    const categoryHref = `/${locale}/kurzy/${category.slug}`;
    const filters = courseCatalogReturnQuery(category.slug, await searchParams);
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <PageBackdrop variant="library" tone="dark" />
        <TestLoadRecovery
          locale={locale}
          testLabel={t.test}
          difficultyLabel={t.difficulties[difficulty - 1]}
          retryHref={`${categoryHref}/${encodeURIComponent(courseSlug)}/test/${difficulty}${filters}`}
          catalogHref={`${categoryHref}${filters}${filters ? `#${COURSE_RESULTS_ANCHOR}` : ""}`}
        />
      </div>
    );
  }
  if (!courseTitle) notFound();

  // Rotace otázek: přihlášený žák má odehraná kola uložená u sebe, takže se mu
  // otázky neopakují, dokud neprojde celou banku. Host si rotaci drží v
  // prohlížeči – server mu pošle celou banku a výběr řeší klient (TestRunner).
  let userId: string | null = null;
  let rounds: SeenRounds = [];
  try {
    userId = await optionalUserId();
    if (userId) rounds = await loadRotation(userId, rotationKey(category.value, courseSlug, difficulty));
  } catch {
    userId = null;
    rounds = [];
  }
  const questions = rotationOrder(shuffle(pool), rounds).slice(0, QUESTIONS_PER_TEST);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <PageBackdrop variant="library" tone="dark" />
      <LastCourseMark category={categorySlug} course={courseSlug} title={courseTitle} kind="test" difficulty={difficulty} />
      <TestRunner
        locale={locale as Locale}
        courseId={courseId}
        difficulty={difficulty}
        title={`${courseTitle} · ${t.difficulties[difficulty - 1]}`}
        t={t}
        questions={questions}
        pool={userId ? undefined : pool}
        courseSlug={courseSlug}
        categorySlug={categorySlug}
        loggedIn={!!userId}
        initialRounds={rounds}
        backHref={`/${locale}/kurzy/${categorySlug}/${courseSlug}${courseCatalogReturnQuery(category.slug, await searchParams)}`}
      />
    </div>
  );
}
