type QuestionShape = { prompt: string; options: string[]; correctIndex: number; answers?: string[] };

// Compare exact rational values without changing the displayed form or grading
// a spelling/representation task as if it were an arithmetic expression.
export function pairKey(label: string) {
  const text = label.trim().toLowerCase().replace(/\s+/g, " ").replaceAll("−", "-");
  const parts = /^([+-]?\d+)(?:\s*\/\s*(\d+)|[.,](\d+))?$/.exec(text);
  if (!parts || text.length > 50) return text;
  const [, whole, denominator, decimals = ""] = parts;
  const n = BigInt(whole + decimals);
  const d = BigInt(denominator ?? ("1" + "0".repeat(decimals.length)));
  if (!d) return text;
  let a = n < 0 ? -n : n;
  let b = d;
  while (b) [a, b] = [b, a % b];
  return `${n / a}/${d / a}`;
}

export function validChoice(q: QuestionShape) {
  return !!q.prompt.trim() && q.options.length === 4 && Number.isInteger(q.correctIndex)
    && !!q.options[q.correctIndex] && q.options.every(o => o.trim())
    && new Set(q.options.map(o => o.trim())).size === 4;
}

export function validTestQuestion(q: QuestionShape) {
  const gaps = q.prompt.split("___").length - 1;
  return q.answers?.length
    ? gaps === q.answers.length && q.answers.every(a => a.trim() && a.length <= 24)
    : validChoice(q);
}
