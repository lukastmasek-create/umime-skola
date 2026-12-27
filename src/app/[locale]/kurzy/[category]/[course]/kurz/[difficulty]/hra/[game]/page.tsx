import { getGameText } from "@/i18n/game";
import { courseCatalogReturnQuery, type CourseCatalogParams } from "@/lib/course-catalog-state";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { loadGameQuestions } from "@/lib/game-questions";
import { loadRotation, optionalUserId, rotationKey } from "@/lib/game-progress";
import { seenCount } from "@/lib/game-rotation";
import { getCategoryBySlug } from "@/lib/taxonomy";
import { getGame, isClassicSlug } from "@/lib/games";
import { isLocale, type Locale } from "@/i18n/config";
import type { GameQuestion } from "@/i18n/game";
import { getTestText } from "@/i18n/test";
import { SpaceQuizGame } from "@/components/SpaceQuizGame";
import { FullscreenFrame } from "@/components/FullscreenFrame";
import { ClassicGame } from "@/components/ClassicGame";
import { RunnerGame } from "@/components/RunnerGame";
import { GamePageScenery, getGameScenery } from "@/components/arena/GamePageScenery";
import { runnerAllowed, runnerPlayable } from "@/lib/runner";
import { CourseGameRecovery } from "./CourseGameRecovery";

export const revalidate = 0;

// The course page is the public search landing page; this run draws a fresh question pool.
export const metadata: Metadata = { robots: { index: false, follow: true } };

// Akční hry: až 12 otázek na nejdelší kolo, k tomu rezerva na míchání.
const POOL_SIZE = 20;
// Klasické hry potřebují z kurzu víc otázek na výběr (slova do osmisměrky, dvojice).
const CLASSIC_POOL_SIZE = 40;

export default async function CourseGamePage({
  params,
  searchParams,
}: {
  params: Promise<{
    locale: string;
    category: string;
    course: string;
    difficulty: string;
    game: string;
  }>;
  searchParams: Promise<CourseCatalogParams>;
}) {
  const {
    locale,
    category: categorySlug,
    course: courseSlug,
    difficulty: difficultyParam,
    game: gameSlug,
  } = await params;
  if (!isLocale(locale)) notFound();
  const category = getCategoryBySlug(categorySlug);
  const game = getGame(gameSlug);
  const difficulty = Number(difficultyParam);
  if (
    !category ||
    !game ||
    !game.available ||
    game.archived ||
    game.setOnly ||
    (game.slug === "runner" && !runnerAllowed(difficulty)) ||
    !Number.isInteger(difficulty) ||
    difficulty < 1 ||
    difficulty > 5
  ) {
    notFound();
  }

  const difficultyLabel = getTestText(locale).difficulties[difficulty - 1];
  let courseTitle: string | null = null;
  let questions: GameQuestion[] = [];
  let seen = 0;
  try {
    // Přihlášený žák má otáčky uložené u sebe, takže se mu otázky neopakují
    // ani po zavření prohlížeče. Host dostane náhodné pořadí jako dřív.
    const userId = await optionalUserId();
    const key = rotationKey(category.value, courseSlug, difficulty);
    const rounds = userId ? await loadRotation(userId, key) : [];
    seen = seenCount(rounds);
    const data = await loadGameQuestions(
      courseSlug,
      category.value,
      difficulty,
      isClassicSlug(game.slug) ? CLASSIC_POOL_SIZE : POOL_SIZE,
      rounds,
    );
    if (data?.hasLevel) {
      courseTitle = data.title;
      questions = data.questions;
    }
  } catch {
    // A thrown read did not establish that the course was missing. Keep the
    // selected difficulty and validated catalog context in both recovery links.
    if (!courseSlug || courseSlug === "." || courseSlug === "..") notFound();
    const chooser = `/${locale}/kurzy/${category.slug}/${encodeURIComponent(courseSlug)}/kurz/${difficulty}`;
    const returnSuffix = courseCatalogReturnQuery(category.slug, await searchParams);
    return (
      <CourseGameRecovery
        locale={locale}
        game={game.slug}
        difficultyLabel={difficultyLabel}
        retryHref={`${chooser}/hra/${game.slug}${returnSuffix}`}
        chooserHref={`${chooser}${returnSuffix}`}
      />
    );
  }
  if (courseTitle === null) notFound();

  const suffix = courseCatalogReturnQuery(category.slug, await searchParams);
  const base = `/${locale}/kurzy/${categorySlug}/${courseSlug}`;
  const backHref = base + suffix;
  const chooserHref = `${base}/kurz/${difficulty}${suffix}`;
  let gameContent: React.ReactNode;

  if (game.slug === "runner") {
    if (!runnerPlayable(questions)) notFound();
    gameContent = <RunnerGame locale={locale} courseSlug={courseSlug} backHref={backHref} questions={questions} level={difficulty} />;
  } else if (isClassicSlug(game.slug)) {
    gameContent = (
      <ClassicGame locale={locale as Locale} game={game.slug} questions={questions} difficulty={difficulty} courseSlug={courseSlug} backHref={backHref} courseTitle={courseTitle} />
    );
  } else {
    gameContent = (
      <SpaceQuizGame
        locale={locale as Locale}
        courseSlug={courseSlug}
        courseTitle={`${courseTitle} · ${difficultyLabel}`}
        backHref={backHref}
        questions={questions}
        game={game.slug}
        level={difficulty}
      />
    );
  }

  return (
    <GamePageScenery variant={getGameScenery(game.slug)}>
      <div className="game-shell">
        <FullscreenFrame locale={locale as Locale} backHref={chooserHref} backLabel={getGameText(locale).games}>
          {gameContent}
        </FullscreenFrame>
      </div>
    </GamePageScenery>
  );
}
