import { prisma } from "@/lib/prisma";
import type { GameQuestion } from "@/i18n/game";
import { pickGameQuestions, type GameRow } from "@/lib/game-pick";
import { notPlaceholderQuestion } from "@/lib/placeholder-questions";

// Otázky kurzu pro hry: přednostně z dané obtížnosti, ale když jich je málo,
// doplní se nejbližšími obtížnostmi. Dřív se braly jen otázky přesně zvolené
// úrovně, takže u kurzů s málo otázkami vzniklo kolo o třech otázkách.
export async function loadGameQuestions(
  courseSlug: string,
  category: "ZAKLADNI" | "STREDNI" | "PRIJIMACKY" | "MATURITA",
  difficulty: number,
  size: number,
): Promise<{ title: string; questions: GameQuestion[]; hasLevel: boolean } | null> {
  const course = await prisma.course.findFirst({
    where: { slug: courseSlug, category, published: true },
    select: {
      title: true,
      levels: { where: { order: difficulty, published: true }, select: { id: true } },
      questions: {
        where: notPlaceholderQuestion(),
        select: {
          id: true,
          prompt: true,
          options: true,
          correctIndex: true,
          explanation: true,
          difficulty: true,
        },
      },
    },
  });
  if (!course) return null;

  const usable = (course.questions as GameRow[]).filter(
    (q) => q.options.length === 4 && q.correctIndex >= 0 && q.correctIndex < 4,
  );

  const questions = pickGameQuestions(usable, difficulty, size).map((q) => ({
    id: q.id,
    prompt: q.prompt.replaceAll("___", "…"),
    options: q.options as GameQuestion["options"],
    correctIndex: q.correctIndex,
    explanation: q.explanation,
  }));
  return { title: course.title, questions, hasLevel: course.levels.length > 0 };
}
