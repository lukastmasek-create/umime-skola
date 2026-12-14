type Prompt = { prompt: string; options: string[] };
type Verdict = { correct: boolean; correctIndex: number; explanation?: string | null };
export type PracticeItem = Prompt & { correct: number; explanation: string };

export function practiceItem(q: Prompt, verdict: Verdict): PracticeItem | null {
  const { correct, correctIndex, explanation } = verdict;
  if (correct !== false || !Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= q.options.length) return null;
  if (q.options.length < 2 || q.options.length > 4 || q.options.some((s) => !s.trim())) return null;
  if (new Set(q.options.map((s) => s.trim())).size !== q.options.length) return null;
  return { prompt: q.prompt, options: [...q.options], correct: correctIndex, explanation: explanation?.trim() ?? "" };
}

// Every option changes position; moving by index keeps the key intact.
export function forPractice(item: PracticeItem, turn: number): PracticeItem {
  const size = item.options.length;
  const offset = 1 + (turn % (size - 1));
  return {
    ...item,
    options: [...item.options.slice(offset), ...item.options.slice(0, offset)],
    correct: (item.correct + size - offset) % size,
  };
}
