export const SEASON_FINALIZATION_GRACE_MS = 10 * 60 * 1000;
const MAX_WINDOW_MS = 366 * 24 * 60 * 60 * 1000;
export type SeasonWindow = {
  registrationOpensAt: Date; registrationClosesAt: Date; startsAt: Date; endsAt: Date;
  published: boolean; finalizedAt: Date | null;
};
export function seasonPhase(season: SeasonWindow, now: number) {
  if (!season.published) return "draft";
  if (season.finalizedAt) return "archived";
  if (now < season.registrationOpensAt.getTime()) return "scheduled";
  if (now < season.registrationClosesAt.getTime()) return "registration";
  if (now < season.startsAt.getTime()) return "waiting";
  if (now < season.endsAt.getTime()) return "active";
  return "awaiting-finalization";
}
export function parseSeasonSlug(raw: unknown) {
  return typeof raw === "string" && raw.length >= 3 && raw.length <= 48 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(raw) ? raw : null;
}
function parseUtc(raw: unknown): Date | null {
  if (typeof raw !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(raw)) return null;
  const d = new Date(raw);
  return Number.isFinite(d.getTime()) && d.toISOString() === raw ? d : null;
}
export function parseSeasonDraft(body: Record<string, unknown>) {
  const slug = parseSeasonSlug(body.slug);
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const registrationOpensAt = parseUtc(body.registrationOpensAt), registrationClosesAt = parseUtc(body.registrationClosesAt);
  const startsAt = parseUtc(body.startsAt), endsAt = parseUtc(body.endsAt);
  const maxPlayers = body.maxPlayers;
  if (!slug || !title || title.length > 80 || /[\u0000-\u001f\u007f]/.test(title) ||
      !registrationOpensAt || !registrationClosesAt || !startsAt || !endsAt ||
      !(registrationOpensAt < registrationClosesAt && registrationClosesAt <= startsAt && startsAt < endsAt) ||
      endsAt.getTime() - startsAt.getTime() > MAX_WINDOW_MS ||
      registrationClosesAt.getTime() - registrationOpensAt.getTime() > MAX_WINDOW_MS ||
      typeof maxPlayers !== "number" || !Number.isInteger(maxPlayers) || maxPlayers < 2 || maxPlayers > 2000) return null;
  return { slug, title, registrationOpensAt, registrationClosesAt, startsAt, endsAt, maxPlayers };
}
export type SeasonScore = { id: string; userId: string | null; alias: string; joinedAt: Date; xp: number };
export function orderSeasonScores(rows: readonly SeasonScore[]) {
  return [...rows].sort((a, b) => b.xp - a.xp || a.joinedAt.getTime() - b.joinedAt.getTime() || a.id.localeCompare(b.id))
    .map((row, i) => ({ ...row, rank: i + 1 }));
}
