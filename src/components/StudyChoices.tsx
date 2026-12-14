import "./study-practice.css";

type Choices = {
  options: string[];
  order?: number[];
  picked: number | null;
  answer: number;
  onPick: (index: number) => void;
  // Lesson quizzes grade on pick. Review waits for its separate Check action.
  checked?: boolean;
};

export function StudyChoices({ options, order, picked, answer, onPick, checked }: Choices) {
  const immediate = checked === undefined;
  const graded = checked ?? (picked !== null);
  return (
    <div className="study-choices" data-compact={options.every((option) => option.length <= 2) || undefined}>
      {(order ?? options.map((_, i) => i)).map((i, position) => {
        const selected = picked === i;
        const correct = graded && i === answer;
        const wrong = graded && selected && !correct;
        return (
          <button
            key={i}
            type="button"
            className="study-tile study-choice"
            disabled={graded && !(immediate && selected)}
            aria-disabled={(immediate && selected) || undefined}
            aria-pressed={immediate ? undefined : selected}
            data-correct={correct || undefined}
            data-wrong={wrong || undefined}
            onClick={() => { if (!graded) onPick(i); }}
          >
            <span className="study-letter" aria-hidden="true">
              {correct ? "✓" : wrong ? "×" : String.fromCharCode(65 + position)}
            </span>
            <span>{options[i]}</span>
          </button>
        );
      })}
    </div>
  );
}

export function StudyProgress({ complete, total }: { complete: number; total: number }) {
  return (
    <div className="study-route" aria-hidden="true">
      <span style={{ transform: `scaleX(${complete / total})` }} />
    </div>
  );
}
