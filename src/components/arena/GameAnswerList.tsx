export const ANSWER_LETTERS = ["A", "B", "C", "D"] as const;

// S `onPick` jsou odpovědi tlačítka v barvách drah (Obrana galaxie), jinak zůstává obyčejný seznam.
export function GameAnswerList({
  answers,
  eliminated = [],
  onPick,
}: {
  answers: readonly string[];
  eliminated?: readonly number[];
  onPick?: (index: number) => void;
}) {
  return (
    <ul role="list" className="game-answer-list mt-2 grid list-none gap-2 text-base leading-snug sm:grid-cols-2">
      {answers.map((answer, index) => {
        const out = eliminated.includes(index);
        const row = (
          <>
            <span aria-hidden="true" className="game-answer-letter shrink-0 rounded bg-[#ffc933] px-2 font-bold text-[#16132b]">{ANSWER_LETTERS[index]}</span>
            <span className="sr-only">{ANSWER_LETTERS[index]}: </span>
            {out
              ? <del className="min-w-0 wrap-anywhere">{answer}</del>
              : <span className="min-w-0 wrap-anywhere">{answer}</span>}
          </>
        );
        return (
          <li key={index} className="flex min-w-0 items-start gap-2">
            {onPick ? (
              // Myš ani dotyk neberou hře fokus, aby šipky a mezerník fungovaly dál.
              <button type="button" className="galaxy-answer" disabled={out} onMouseDown={(e) => e.preventDefault()} onClick={() => onPick(index)}>
                {row}
              </button>
            ) : row}
          </li>
        );
      })}
    </ul>
  );
}
