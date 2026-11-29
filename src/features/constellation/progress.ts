import type { Mastery } from "./types";

// Přiřazení kurzů uživatele k tématům a agregace jeho skutečného pokroku. Čisté funkce (testovatelné).
// Důležité omezení: kurzy v databázi a materiály jsou oddělené seznamy, proto se přiřazují podle shody
// názvu (stejný předmět a společné slovo v názvu). Je to přibližné a v rozhraní se tak i označuje.

export type TopicRef = { id: string; subject: string; title: string };
export type CourseRef = { id: string; title: string; subject: string | null };
export type CourseResult = { tests: number; best: number; last: string };

export const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

const STOP = new Set(["zaklad", "zakladni", "uvod", "pocit", "pravo", "latky", "kolem", "nasi", "krajine"]);

/** Kmeny významových slov názvu: slova delší než 3 znaky zkrácená na 5 znaků (zlomky ~ zlomku). */
export function stems(title: string): Set<string> {
  const out = new Set<string>();
  for (const w of fold(title).split(/[^a-z0-9]+/)) {
    if (w.length <= 3) continue;
    const s = w.slice(0, 5);
    if (!STOP.has(s)) out.add(s);
  }
  return out;
}

/** Počet společných kmenů názvu tématu a kurzu. */
export function titleOverlap(a: string, b: string): number {
  const sb = stems(b);
  let n = 0;
  for (const s of stems(a)) if (sb.has(s)) n++;
  return n;
}

/**
 * Pro každé téma sloučí výsledky kurzů stejného předmětu, jejichž název s tématem sdílí slovo.
 * Téma bez jediného kurzu s výsledkem nemá v mapě záznam (= „nemáme data“, nic se nedomýšlí).
 */
export function aggregateMastery(
  topics: TopicRef[],
  courses: CourseRef[],
  results: Record<string, CourseResult>,
  subjectOfCourse: (c: CourseRef) => string | null,
): Record<string, Mastery> {
  const out: Record<string, Mastery> = {};
  const withResult = courses.filter((c) => results[c.id]);
  for (const t of topics) {
    let best = -1;
    let tests = 0;
    let last: string | null = null;
    const names: string[] = [];
    for (const c of withResult) {
      if (subjectOfCourse(c) !== t.subject) continue;
      if (titleOverlap(t.title, c.title) < 1) continue;
      const r = results[c.id];
      best = Math.max(best, r.best);
      tests += r.tests;
      if (!last || r.last > last) last = r.last;
      names.push(c.title);
    }
    if (best >= 0) out[t.id] = { best, tests, last, courses: names.slice(0, 5) };
  }
  return out;
}

/** Od kolika procent v nejlepším testu považujeme téma za zvládnuté (stejná hranice jako DONE_PERCENT v src/lib/review.ts). */
export const MASTERED_PERCENT = 85;
/** Od kolika procent považujeme téma za rozpracované (naše označení pro přehled, ne oficiální známka). */
export const PROGRESS_PERCENT = 50;

export type MasteryBand = "none" | "start" | "progress" | "mastered";

export function masteryBand(m: Mastery | undefined): MasteryBand {
  if (!m) return "none";
  return m.best >= MASTERED_PERCENT ? "mastered" : m.best >= PROGRESS_PERCENT ? "progress" : "start";
}
