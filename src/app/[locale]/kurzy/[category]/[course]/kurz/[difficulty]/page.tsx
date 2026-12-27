import { courseCatalogReturnQuery, type CourseCatalogParams } from "@/lib/course-catalog-state";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Icon } from "@/components/Icon";
import { ReturnNudgeSlot } from "@/components/ReturnNudge";
import { SubjectWorld } from "@/components/subject-world/SubjectWorld";
import { getSubjectText } from "@/i18n/subjects";
import { notFound } from "next/navigation";
import { SUBJECTS, getCategoryBySlug } from "@/lib/taxonomy";
import { ACTIVE_GAMES, runLength, type GameInfo } from "@/lib/games";
import { canPlay } from "@/lib/game-fit";
import { runnerAllowed } from "@/lib/runner";
import { loadGameQuestions } from "@/lib/game-questions";
import { getGameText } from "@/i18n/game";
import { gameMeta, getGamesUiText } from "@/i18n/games-meta";
import { getTestText } from "@/i18n/test";
import { isLocale, type Locale } from "@/i18n/config";
import type { GameQuestion } from "@/i18n/game";
import "@/components/subject-world/subject-world.css";
import "./course-game-groups.css";
import { LastCourseMark } from "@/components/LastCourseMark";
import { GameBestBadge } from "@/components/GameBestBadge";

export const revalidate = 0;

export default async function CourseGamesPage({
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

  const gameText = getGameText(locale as Locale);
  const testText = getTestText(locale as Locale);
  const ui = getGamesUiText(locale as Locale);

  let courseTitle: string | null = null;
  let available = false;
  let questions: GameQuestion[] = [];
  let subjectValue: string | null = null;
  try {
    const data = await loadGameQuestions(courseSlug, category.value, difficulty, 40);
    courseTitle = data?.title ?? null;
    subjectValue = data?.subject ?? null;
    available = data?.hasLevel ?? false;
    questions = data?.questions ?? [];
  } catch {
    courseTitle = null;
  }
  if (!courseTitle || !available) notFound();

  const returnSuffix = courseCatalogReturnQuery(category.slug, await searchParams);
  const courseHref = `/${locale}/kurzy/${categorySlug}/${courseSlug}`;
  // Hry, které se z odpovědí kurzu nedají sestavit (osmisměrka z čísel apod.), se nenabízejí.
  const eligible = ACTIVE_GAMES.filter((g) => g.available && !g.setOnly && (g.slug !== "runner" || runnerAllowed(difficulty)));
  const playable = eligible.filter((g) => canPlay(g.slug, questions, difficulty));
  const hiddenSome = playable.length < eligible.length;
  const sections: { kind: GameInfo["kind"]; title: string; hint: string; icon: string }[] = [
    { kind: "action", title: ui.action, hint: ui.actionHint, icon: "🕹️" },
    { kind: "classic", title: ui.classic, hint: ui.classicHint, icon: "🧠" },
  ];
  const visibleSections = sections.map((section) => ({
    ...section,
    games: playable.filter((game) => game.kind === section.kind),
  })).filter((section) => section.games.length > 0);

  const subject = SUBJECTS.find((item) => item.value === subjectValue);
  const subjectLabel = subject ? getSubjectText(locale as Locale).labels[subject.value] : null;
  let order = 0;
  return (
    <div data-world={subject?.slug} className="sw-page">
      <SubjectWorld slug={subject?.slug} />
      <ReturnNudgeSlot />
      <div className="sw-wrap">
        <LastCourseMark category={categorySlug} course={courseSlug} title={courseTitle} kind="kurz" difficulty={difficulty} />
        <Link href={`${courseHref}${returnSuffix}`} className="sw-back course-action btn-bouncy">
          <span aria-hidden>←</span>
          <span>{courseTitle}</span>
        </Link>
        <div className="sw-shadow sw-up">
          <header className="sw-hero">
            <div className="sw-hero-in">
              {subject && <span className="sw-hero-icon" aria-hidden><Icon name={subject.slug} size={64} /></span>}
              <div>
                {subjectLabel && <p className="sw-eyebrow">{subjectLabel} · {courseTitle}</p>}
                <h1 className="sw-title">{gameText.games} · {testText.difficulties[difficulty - 1]}</h1>
                <p className="sw-lead">{testText.coursesSubtitle}</p>
                <div className="sw-chips">
                  <p className="sw-chip">{ui.length}: <strong>{Math.min(questions.length, runLength(difficulty))} {ui.questions}</strong></p>
                  <p className="sw-chip"><strong>{playable.length}</strong> {gameText.games}</p>
                </div>
              </div>
            </div>
          </header>
        </div>

        {visibleSections.length > 1 && (
          <nav className="sw-section-nav sw-game-groups" aria-label={gameText.games}>
            {visibleSections.map((sec) => (
              <a key={sec.kind} className="course-action btn-bouncy" href={`#kurz-hry-${sec.kind}`}>
                <span>{sec.title}</span>
                <span className="sw-game-group-count">{sec.games.length}</span>
                <span aria-hidden="true">↓</span>
              </a>
            ))}
          </nav>
        )}

        {visibleSections.map((sec) => {
          return (
            <section key={sec.kind} className="sw-sec" data-kind={sec.kind}>
              <div className="sw-sec-head">
                <h2 id={`kurz-hry-${sec.kind}`} tabIndex={-1}>
                  <span className="sw-mark" aria-hidden />
                  <span aria-hidden>{sec.icon}</span> {sec.title}
                  <span className="sw-count">{sec.games.length}</span>
                </h2>
                <p>{sec.hint}</p>
              </div>
              <ul className="sw-games">
                {sec.games.map((game) => {
                  const meta = gameMeta(game.slug, locale as Locale);
                  const i = order++;
                  return (
                    <li key={game.slug} className="sw-game sw-up" style={{ "--i": Math.min(i, 5) } as CSSProperties}>
                      <Link href={`${courseHref}/kurz/${difficulty}/hra/${game.slug}${returnSuffix}`} className="sw-game-link">
                        <span className="sw-game-in">
                          <span className="sw-game-emoji" aria-hidden>{game.emoji}</span>
                          <span className="sw-game-body">
                            <span className="sw-game-heading">
                              <span className="sw-game-name">{meta.name}</span>
                              {game.isNew && <span className="sw-new">{ui.isNew}</span>}
                            </span>
                            <span className="sw-game-tag">{meta.tag}</span>
                            <span className="sw-game-best">
                              <GameBestBadge game={game.slug} course={courseSlug} level={difficulty} label={ui.best} />
                            </span>
                          </span>
                          <span className="sw-arrow course-action" data-primary aria-hidden>→</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
        {hiddenSome && <p className="sw-note">ℹ️ {ui.hidden}</p>}
      </div>
    </div>
  );
}
