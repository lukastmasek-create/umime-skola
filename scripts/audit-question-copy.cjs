"use strict";

// From the repository root: node scripts/audit-question-copy.cjs [path/to/editor.cjs]
// Offline, read-only. Compare the entire canonical bank with the learner-facing
// text in the SQL builder's actual option order. This is not a factual review.
const path = require("node:path");
const { existsSync } = require("node:fs");
const { inventory, dbContent, norm, flags } = require(path.resolve("scripts/question-rebuild/core.cjs"));
const editor = path.resolve(process.argv[2] || "src/lib/question-copy/index.cjs");
const { polishQuestion } = require(editor);
const manifest = path.join(path.dirname(editor), "authored-overrides.json");
const exact = existsSync(manifest) ? require(manifest) : {};
const unseen = new Set(Object.keys(exact));

const { records, courses } = inventory();
const summary = {
  courses: courses.length, questions: records.length, overrides: unseen.size, changed: 0,
  prompts: 0, options: 0, explanations: 0, numberedExamples: 0, bySubject: {},
  before: {}, after: {}, review: {}, errors: {},
};
function flag(group, key, id) {
  const stat = group[key] ??= { count: 0, examples: [] };
  stat.count++;
  if (stat.examples.length < 5) stat.examples.push(id);
}
function patterns(group, q, issues) {
  const p = q.prompt;
  // inventory() adds cross-record flags, unlike flags(). Compare row-level
  // findings only. Newly colliding prompts are checked separately below.
  for (const code of issues) if (!code.startsWith("DUPLICATE_")) flag(group, code, q.id);
  if (/(?:^|\s)(?:pojem|pojm(?:u|y|ů|em)|popis(?:u|y|ům|em|ů)?)(?=$|[\s?.,:])/iu.test(p))
    flag(group, "TERM_OR_DESCRIPTION", q.id);
  if (/^Přečti(?: si)? (?:ukázku|text|úryvek|odstavec)\s*:/iu.test(p)) {
    flag(group, "READ_FIRST", q.id);
    // A '?' inside the quotation is part of the passage, not a task.
    const outside = p.replace(/„[^“]*“|"[^"]*"/gu, "");
    if (!/\?|vyber|najdi|doplň|urči|rozhodni|označ|seřaď|dokonči/iu.test(outside))
      flag(group, "READ_WITHOUT_TASK", q.id);
  }
}
function freeze(q) {
  Object.freeze(q.options);
  Object.freeze(q.answers);
  return Object.freeze(q);
}
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const digits = s => (s.match(/\d+/gu) ?? []).sort();
function checkPromptNumbers(original, edited, review) {
  const before = digits(original);
  const after = digits(edited);
  if (equal(before, after)) return;
  // Distinguish added example labels from changed numbers in the exercise.
  const parts = original.split(/ [/•] /u);
  if (parts.length > 1 && parts.every((_, i) => edited.includes(` ${i + 1}. `) || edited.includes(` ${i + 1}) `)) &&
      equal([...before, ...parts.map((_, i) => String(i + 1))].sort(), after)) summary.numberedExamples++;
  else review("PROMPT_NUMBERS");
}
let last;
const prompts = new Map();
for (const record of records) {
  const { id, slug, subject } = record;
  if (slug !== last) { last = slug; prompts.clear(); }
  const stat = summary.bySubject[subject] ??= { total: 0, changed: 0 };
  stat.total++;
  const raw = freeze(dbContent(record));
  const q = polishQuestion(raw);
  const fail = code => flag(summary.errors, code, id);
  const review = code => flag(summary.review, code, id);
  const isExact = unseen.delete(id);
  if (isExact && !equal(exact[id][0], [raw.prompt, raw.options, raw.correctIndex, raw.explanation]))
    fail("STALE_OVERRIDE");
  if (!q || !Array.isArray(q.options) || q.options.length !== 4 ||
      ![q.prompt, ...q.options, q.explanation].every(s => typeof s === "string" && s.trim())) {
    fail("INVALID_OUTPUT"); continue;
  }
  for (const k of ["id", "courseId", "levelId", "difficulty", "order", "correctIndex", "hint", "answers"])
    if (q[k] !== raw[k] && !equal(q[k], raw[k])) fail("CHANGED_" + k);
  const optionsChanged = !equal(raw.options, q.options);
  const edited = raw.prompt !== q.prompt || raw.explanation !== q.explanation || optionsChanged;
  if (isExact && (!edited || !equal(q, { ...raw, ...exact[id][1] }))) fail("UNAPPLIED_OVERRIDE");
  let issues = record.flags;
  if (edited) {
    stat.changed++;
    summary.changed++;
    if (q.prompt !== raw.prompt) summary.prompts++;
    if (q.explanation !== raw.explanation) summary.explanations++;
    if (optionsChanged) {
      summary.options++;
      if (q.options.some((s, i) => s !== raw.options[i] && raw.options.includes(s))) fail("OPTION_MOVED");
    }
    checkPromptNumbers(raw.prompt, q.prompt, review);
    if (/(?<!\.)\.\.(?!\.)/u.test(q.prompt) && !raw.prompt.includes("..")) review("DOUBLE_PERIOD");
    if (q.prompt.split("„").length !== q.prompt.split("“").length) review("UNBALANCED_QUOTES");
    if (optionsChanged && q.options.some((s, i) => !equal(digits(s), digits(raw.options[i])))) review("OPTION_NUMBERS");
    if (!equal(q, polishQuestion(freeze(q)))) fail("NON_IDEMPOTENT");
    // Authored overrides intentionally match only the full stored tuple.
    if (!isExact) {
      const reversed = row => ({ ...row, correctIndex: 3 - row.correctIndex, options: [...row.options].reverse() });
      if (!equal(reversed(q), polishQuestion(freeze(reversed(raw))))) fail("DEPENDS_ON_OPTION_ORDER");
    }
    issues = flags([q.difficulty, q.prompt, q.options[q.correctIndex],
      q.options.filter((_, n) => n !== q.correctIndex), q.explanation]);
    for (const code of issues) if (!record.flags.includes(code)) {
      if (/^(INVALID_STRUCTURE|MULTIPLE_CORRECT_ANSWERS|EQUIVALENT_NUMERIC_OPTIONS|MATH_MISMATCH|PLACEHOLDER|BROKEN_FILL_IN|GENERATOR_DEFECT)$/.test(code))
        fail(code);
      else review(code);
    }
  }
  patterns(summary.before, raw, record.flags);
  patterns(summary.after, q, issues);
  const key = norm(q.prompt);
  const previous = prompts.get(key);
  if (previous && previous.original !== raw.prompt) {
    if (previous.answer !== q.options[q.correctIndex]) fail("COLLISION_DIFFERENT_ANSWER");
    else review("COLLISION_SAME_ANSWER");
  } else prompts.set(key, { original: raw.prompt, answer: q.options[q.correctIndex] });
}
for (const id of unseen) flag(summary.errors, "ORPHAN_OVERRIDE", id);
console.log(JSON.stringify(summary, null, 2));
if (Object.keys(summary.errors).length) process.exitCode = 1;
