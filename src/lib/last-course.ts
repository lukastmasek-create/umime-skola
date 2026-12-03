// Poslední kurz, který zákazník na tomto zařízení otevřel. Server si ho neukládá (XP události
// nenesou kurz a lekce se nezapisují), proto je to jen místní záznam v localStorage.
export const LAST_COURSE_KEY = "umime:last-course";
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;
const SLUG = /^[a-z0-9-]{1,80}$/i;

export type LastCourseKind = "overview" | "kurz" | "test";
export type LastCourse = {
  category: string;
  course: string;
  title: string;
  kind: LastCourseKind;
  difficulty: number | null;
  at: number;
};

const KINDS: readonly string[] = ["overview", "kurz", "test"];

export function parseLastCourse(raw: string | null, now = Date.now()): LastCourse | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const { category, course, title, kind, difficulty, at } = v;
  if (typeof category !== "string" || !SLUG.test(category)) return null;
  if (typeof course !== "string" || !SLUG.test(course)) return null;
  if (typeof title !== "string" || !title.trim() || title.length > 120) return null;
  if (typeof kind !== "string" || !KINDS.includes(kind)) return null;
  if (typeof at !== "number" || !Number.isFinite(at) || at > now + 86_400_000 || now - at > MAX_AGE_MS) return null;
  const level = difficulty === null ? null : difficulty;
  if (level !== null && (typeof level !== "number" || !Number.isInteger(level) || level < 1 || level > 5)) return null;
  if (kind !== "overview" && level === null) return null;
  return { category, course, title, kind: kind as LastCourseKind, difficulty: level, at };
}

export function lastCoursePath(v: LastCourse): string {
  const base = `/kurzy/${v.category}/${v.course}`;
  return v.kind === "overview" || v.difficulty === null ? base : `${base}/${v.kind}/${v.difficulty}`;
}

export function loadLastCourse(): LastCourse | null {
  try {
    return parseLastCourse(localStorage.getItem(LAST_COURSE_KEY));
  } catch {
    return null;
  }
}

// Přehled kurzu nepřepíše konkrétnější záznam téhož kurzu (obtížnost), jen obnoví čas.
export function saveLastCourse(next: Omit<LastCourse, "at">): void {
  try {
    const previous = loadLastCourse();
    const keep = next.kind === "overview" && previous && previous.category === next.category && previous.course === next.course;
    const entry: LastCourse = keep ? { ...previous, title: next.title, at: Date.now() } : { ...next, at: Date.now() };
    localStorage.setItem(LAST_COURSE_KEY, JSON.stringify(entry));
  } catch {
    // bez úložiště se poslední kurz jen nepamatuje
  }
}
