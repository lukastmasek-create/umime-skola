import { validChoice } from "./question-shape";
import { courseQuestionSelect, polishQuestion } from "@/lib/question-copy/server";
import { prisma } from "@/lib/prisma";
import type { GameQuestion } from "@/i18n/game";
import { pickGameQuestions, type GameRow } from "@/lib/game-pick";
import { notPlaceholderQuestion } from "@/lib/placeholder-questions";
import type { SeenRounds } from "@/lib/game-rotation";

// Otázky kurzu pro hry: přednostně z dané obtížnosti, ale když jich je málo,
// doplní se nejbližšími obtížnostmi. Dřív se braly jen otázky přesně zvolené
// úrovně, takže u kurzů s málo otázkami vzniklo kolo o třech otázkách.
export async function loadGameQuestions(
  courseSlug: string,
  category: "ZAKLADNI" | "STREDNI" | "PRIJIMACKY" | "MATURITA",
  difficulty: number,
  size: number,
  seen: SeenRounds = [],
): Promise<{ title: string; subject: string | null; questions: GameQuestion[]; hasLevel: boolean } | null> {
  const course = await prisma.course.findFirst({
    where: { slug: courseSlug, category, published: true },
    select: {
      title: true,
      subject: true,
      levels: { where: { order: difficulty, published: true }, select: { id: true } },
      questions: {
        where: notPlaceholderQuestion(),
        select: { ...courseQuestionSelect, difficulty: true },
      },
    },
  });
  if (!course) return null;

  const usable = (course.questions as GameRow[]).filter(validChoice);

  // Rotace: přednost mají otázky, které žák ještě neviděl. Když je banka
  // vyčerpaná, `fresh` je prázdná a vybírá se dál náhodně – hra nikdy
  // nezůstane bez otázek.
  const seenIds = new Set(seen.flat());
  const fresh = new Set(usable.filter((q) => !seenIds.has(q.id)).map((q) => q.id));
  const questions = pickGameQuestions(usable, difficulty, size, fresh).map(polishQuestion).map((q) => ({
    id: q.id,
    prompt: q.prompt.replaceAll("___", "…"),
    options: q.options as GameQuestion["options"],
    correctIndex: q.correctIndex,
    explanation: q.explanation,
  }));
  return { title: course.title, subject: course.subject, questions, hasLevel: course.levels.length > 0 && usable.some(q => q.difficulty === difficulty) };
}
