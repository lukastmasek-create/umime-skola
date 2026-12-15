import { GamePageScenery } from "@/components/arena/GamePageScenery";
import "@/components/game-entry.css";
import "@/components/escape/escape-room-layout.css";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { EscapeRoom } from "@/components/escape/EscapeRoom";
import { ROOMS, ROOM_DIFFICULTY, escapeTimeLimit, getEscape } from "@/lib/escape/rewards";
import { getEscapeText } from "@/i18n/escape";
import { FullscreenFrame } from "@/components/FullscreenFrame";
import { isLocale } from "@/i18n/config";
import { escapeRoomMetadata } from "@/lib/game-seo";

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ""));

type RouteProps = { params: Promise<{ locale: string; room: string }> };

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { locale, room } = await params;
  if (!isLocale(locale) || !Object.hasOwn(ROOMS, room)) return { robots: { index: false, follow: true } };
  return escapeRoomMetadata(locale, room);
}

export default async function EscapeRoomPage({ params }: RouteProps) {
  const { locale, room } = await params;
  if (!isLocale(locale) || !Object.hasOwn(ROOMS, room)) notFound();
  const t = getEscapeText(locale);
  const meta = t.list.rooms.find((r) => r.id === room);
  const difficulty = ROOM_DIFFICULTY[room] ?? 3;
  const level = t.list.levels[difficulty - 1];
  const roomCount = getEscape(room, locale)?.rooms.length ?? 1;

  return (
    <GamePageScenery variant="keep">
      <div className="game-shell escape-room-route">
        <FullscreenFrame locale={locale} backHref={`/${locale}/unikovky`} backLabel={t.ui.backToRooms}>
          <header className="escape-briefing">
            <h1 className="font-bold" style={{ fontFamily: "var(--font-heading)" }}>
              {meta?.name ?? t.list.title}
            </h1>
            {meta && <p className="type-body mt-1 [overflow-wrap:anywhere]">{meta.description}</p>}
            <div className="escape-facts text-sm font-semibold">
              {meta && <span>{meta.subject}</span>}
              <span><span className="sr-only">{t.list.difficulty}: </span>{level} ({difficulty}/5)</span>
              <span>{fill(t.list.roomsCount, { n: roomCount })}</span>
              <span>{t.ui.timed}: {fill(t.list.minutes, { min: Math.round(escapeTimeLimit(room) / 60) })}</span>
            </div>
          </header>
          <EscapeRoom locale={locale} roomId={room} />
        </FullscreenFrame>
      </div>
    </GamePageScenery>
  );
}
