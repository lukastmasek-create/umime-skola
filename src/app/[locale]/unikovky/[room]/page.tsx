import { GamePageScenery } from "@/components/arena/GamePageScenery";
import "@/components/game-entry.css";
import "@/components/escape/escape-room-layout.css";
import { notFound } from "next/navigation";
import { EscapeRoom } from "@/components/escape/EscapeRoom";
import { ROOMS, ROOM_DIFFICULTY, escapeTimeLimit, getEscape } from "@/lib/escape/rewards";
import { getEscapeText } from "@/i18n/escape";
import { FullscreenFrame } from "@/components/FullscreenFrame";
import { isLocale, type Locale } from "@/i18n/config";

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ""));

export default async function EscapeRoomPage({
  params,
}: {
  params: Promise<{ locale: string; room: string }>;
}) {
  const { locale, room } = await params;
  if (!isLocale(locale) || !ROOMS[room]) notFound();
  const t = getEscapeText(locale as Locale);
  const meta = t.list.rooms.find((r) => r.id === room);
  const difficulty = ROOM_DIFFICULTY[room] ?? 3;
  const level = t.list.levels[difficulty - 1];
  const roomCount = getEscape(room, locale as Locale)?.rooms.length ?? 1;

  return (
    <GamePageScenery variant="keep">
      <div className="game-shell escape-room-route">
        <FullscreenFrame locale={locale as Locale} backHref={`/${locale}/unikovky`} backLabel={t.ui.backToRooms}>
          <header className="escape-briefing">
            <h1 className="font-bold" style={{ fontFamily: "var(--font-heading)" }}>
              {meta?.name ?? t.list.title}
            </h1>
            <div className="escape-facts text-sm font-semibold">
              {meta && <span>{meta.subject}</span>}
              <span><span className="sr-only">{t.list.difficulty}: </span>{level} ({difficulty}/5)</span>
              <span>{fill(t.list.roomsCount, { n: roomCount })}</span>
              <span>{fill(t.list.minutes, { min: Math.round(escapeTimeLimit(room) / 60) })}</span>
            </div>
          </header>
          <EscapeRoom locale={locale as Locale} roomId={room} />
        </FullscreenFrame>
      </div>
    </GamePageScenery>
  );
}
