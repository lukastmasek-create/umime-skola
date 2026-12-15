export function polishQuestion<T extends {
  id: string;
  prompt: string;
  options?: readonly string[];
  explanation?: string | null;
  correctIndex?: number;
  courseId?: string | null;
}>(row: T): T;
