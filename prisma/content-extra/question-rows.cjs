// Skupiny jsou řazené podle obtížnosti 1–5. Pořadí otázek určuje jejich ID.
function byDifficulty(groups, makeQuestion) {
  return groups.flatMap((entries, level) =>
    entries.map((entry, index) => [level + 1, ...makeQuestion(entry, level + 1, entries, index)]),
  );
}

function chooseForm(groups, options, explanations, instruction = "Doplň správný tvar ve větě") {
  return byDifficulty(groups, ([answer, sentence, explanation]) => [
    `${instruction} „${sentence}“`,
    answer,
    options.filter((option) => option !== answer).slice(0, 3),
    explanation ?? explanations[answer],
  ]);
}

function translations(groups, language) {
  return byDifficulty(groups, ([foreign, czech, example], level, entries, index) => {
    const side = level <= 2 ? 1 : 0;
    const wrong = [1, 3, 5].map((step) => entries[(index + step) % entries.length][side]);
    const prompt = side === 1
      ? `Co v češtině znamená „${foreign}“?`
      : `Jak vyjádříš ${language} „${czech}“?`;
    const explanation = example
      ? `„${foreign}“ odpovídá českému „${czech}“. Ve větě třeba „${example}“`
      : `„${foreign}“ odpovídá českému „${czech}“.`;
    return [prompt, side === 1 ? czech : foreign, wrong, explanation];
  });
}

module.exports = { byDifficulty, chooseForm, translations };
