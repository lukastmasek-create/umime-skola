import { polishQuestion } from "./index.cjs";

// Only use on canonical course rows, before any game-specific shuffle or clipping.
// Exact copy edits need the entire original tuple, including the answer position.
// Do not spread this private selection into a public quiz or search response.
export const courseQuestionSelect = {
  id: true,
  prompt: true,
  options: true,
  correctIndex: true,
  explanation: true,
} as const;

export type CourseQuestionCopy = {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export { polishQuestion };

export function publicCourseQuestion(row: CourseQuestionCopy) {
  const { id, prompt, options } = polishQuestion(row);
  return { id, prompt, options };
}
