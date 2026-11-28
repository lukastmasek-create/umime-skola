import { prisma } from "@/lib/prisma";
import type { GameQuestion } from "@/i18n/game";

function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

type Row = {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: number;
};

// Kolik otázek nejméně chceme, aby se hra dala dohrát (akční hra má až 12 kol).
const MIN_FOR_GAME = 12;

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

  const usable = (course.questions as Row[]).filter(
    (q) => q.options.length === 4 && q.correctIndex >= 0 && q.correctIndex < 4,
  );
  if (usable.length === 0) return { title: course.title, questions: [], hasLevel: course.levels.length > 0 };

  const own = usable.filter((q) => q.difficulty === difficulty);
  // bereme zvolenou obtížnost, pak tu nejbližší, a tak dál
  const byDistance = [...usable].sort(
    (a, b) => Math.abs(a.difficulty - difficulty) - Math.abs(b.difficulty - difficulty),
  );
  const picked: Row[] = [];
  const seen = new Set<string>();
  const want = Math.max(size, MIN_FOR_GAME);
  for (const q of [...shuffle(own), ...shuffle(byDistance)]) {
    if (picked.length >= want) break;
    if (seen.has(q.id)) continue;
    seen.add(q.id);
    picked.push(q);
  }

  const questions = picked.slice(0, size).map((q) => ({
    id: q.id,
    prompt: q.prompt.replaceAll("___", "…"),
    options: q.options as GameQuestion["options"],
    correctIndex: q.correctIndex,
    explanation: q.explanation,
  }));
  return { title: course.title, questions, hasLevel: course.levels.length > 0 };
}
