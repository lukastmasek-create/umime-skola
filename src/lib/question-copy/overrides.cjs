"use strict";

const authored = require("./authored-overrides.json");

// Existing imports leave IDs untouched, including rows already reviewed later.
// Change copy only when the complete original question still matches; keep the
// option order and grading key. No database or historical snapshot writes.
function polishExactQuestion(row) {
  if (!Object.hasOwn(authored, row.id)) return row;
  const [before, after] = authored[row.id];
  const [prompt, options, correctIndex, explanation] = before;
  if (
    row.prompt !== prompt || row.explanation !== explanation ||
    row.correctIndex !== correctIndex || !Array.isArray(row.options) ||
    row.options.length !== options.length ||
    options.some((option, i) => row.options[i] !== option)
  ) return row;
  return { ...row, ...after };
}
exports.polishExactQuestion = polishExactQuestion;
