export const ANSWER_LETTERS = ["A", "B", "C", "D"] as const;

export function GameAnswerList({ answers, eliminated = [] }: { answers: readonly string[]; eliminated?: readonly number[] }) {
  return (
    <ul role="list" className="game-answer-list mt-2 grid list-none gap-2 text-base leading-snug sm:grid-cols-2">
      {answers.map((answer, index) => (
        <li key={index} className="flex min-w-0 items-start gap-2">
          <span aria-hidden="true" className="shrink-0 rounded bg-[#ffc933] px-2 font-bold text-[#16132b]">{ANSWER_LETTERS[index]}</span>
          <span className="sr-only">{ANSWER_LETTERS[index]}: </span>
          {eliminated.includes(index)
            ? <del className="min-w-0 wrap-anywhere">{answer}</del>
            : <span className="min-w-0 wrap-anywhere">{answer}</span>}
        </li>
      ))}
    </ul>
  );
}
