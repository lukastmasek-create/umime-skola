import Link from "next/link";
import { GameLibraryNav } from "@/components/GameLibraryNav";
import { notFound } from "next/navigation";
import { getEscapeText } from "@/i18n/escape";
import { isLocale, tr8 } from "@/i18n/config";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ROOM_DIFFICULTY, escapeTimeLimit, getEscape } from "@/lib/escape/rewards";
import { EscapeList, type EscapeCard } from "@/components/escape/EscapeList";
import { PxHeader, PxIcon, PxStage } from "@/components/pixel/PixelKit";
import { staticPageMetadata } from "@/lib/seo";

// Nejlepší hodnocení přihlášeného hráče v každé únikovce. Bez přihlášení nebo databáze je prázdné.
// auth() zůstává mimo try/catch, aby Next poznal, že je stránka dynamická (čte cookies).
async function bestStars(): Promise<Record<string, number>> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return {};
  try {
    const rows = await prisma.escapeRun.groupBy({ by: ["room"], where: { userId }, _max: { stars: true } });
    return Object.fromEntries(rows.map((r) => [r.room, r._max.stars ?? 0]));
  } catch {
    return {};
  }
}

const firstEscape = tr8(
  "Poprvé v únikovce?",
  "First escape room?",
  "Zum ersten Mal im Escape Room?",
  "Впервые в квест-комнате?",
  "Уперше у квест-кімнаті?",
  "脱出ゲームは初めて？",
  "¿Tu primera sala de escape?",
  "Première salle d’évasion ?",
);

const escapeLead = tr8(
  "Prozkoumej zamčené místnosti, hledej stopy a vyřeš hádanky z učiva.",
  "Explore locked rooms, look for clues and solve school-subject puzzles.",
  "Erkunde verschlossene Räume, suche Hinweise und löse Rätsel zu Schulfächern.",
  "Исследуй запертые комнаты, ищи подсказки и решай загадки по школьным предметам.",
  "Досліджуй замкнені кімнати, шукай підказки й розв’язуй загадки зі шкільних предметів.",
  "閉ざされた部屋を調べ、手がかりを集めて、学校の教科にちなんだ謎を解こう。",
  "Explora salas cerradas, busca pistas y resuelve acertijos sobre materias escolares.",
  "Explore des salles verrouillées, cherche des indices et résous des énigmes liées aux matières scolaires.",
);

const relaxedIntro = tr8(
  "Bez časového limitu. Nebezpečí tě nevyřadí. Nejvýš 2 hvězdičky.",
  "No time limit. Danger won’t end the run. Up to 2 stars.",
  "Kein Zeitlimit. Gefahr beendet das Spiel nicht. Bis zu 2 Sterne.",
  "Без ограничения по времени. Опасность не прервёт игру. До 2 звёзд.",
  "Без обмеження часу. Небезпека не перерве гру. До 2 зірок.",
  "制限時間なし。危険度で失敗することはありません。星は最大2つ。",
  "Sin límite de tiempo. El peligro no acaba la partida. Hasta 2 estrellas.",
  "Sans limite de temps. Le danger ne met pas fin à la partie. Jusqu’à 2 étoiles.",
);

export const generateMetadata = staticPageMetadata("/unikovky");

export default async function EscapeRoomsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { list: t, ui } = getEscapeText(locale);
  const best = await bestStars();

  const cards: EscapeCard[] = t.rooms.map((room) => ({
    ...room,
    difficulty: ROOM_DIFFICULTY[room.id] ?? 3,
    roomCount: getEscape(room.id, locale)?.rooms.length ?? 1,
    minutes: Math.round(escapeTimeLimit(room.id) / 60),
    best: best[room.id] || undefined,
  }));

  const starter = cards.reduce<EscapeCard | undefined>((pick, room) => {
    if (!room.available) return pick;
    return !pick || room.difficulty < pick.difficulty ? room : pick;
  }, undefined);

  return (
    <>
      <GameLibraryNav locale={locale} current="unikovky" />
      <PxStage className="game-library-browse game-library-escape">
        <div className="game-library-content">
          <PxHeader title={t.title} subtitle={escapeLead[locale]} />

          {starter && (
            <section className="escape-first-room" aria-labelledby="escape-first-room-title">
              <div className="escape-first-room-pick">
                <h2 id="escape-first-room-title">{firstEscape[locale]}</h2>
                <p className="escape-first-room-level">{t.levels[starter.difficulty - 1]} ({starter.difficulty}/5)</p>
                <Link href={`/${locale}/unikovky/${starter.id}`} className="escape-first-room-link">
                  <PxIcon name="door" scale={2} />
                  <span>{starter.name}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
              <dl className="escape-first-room-modes">
                <div>
                  <dt><PxIcon name="star" scale={2} />{ui.relaxed}</dt>
                  <dd>{relaxedIntro[locale]}</dd>
                </div>
                <div>
                  <dt><PxIcon name="hourglass" scale={2} />{ui.timed}</dt>
                  <dd>{ui.timedDesc.replace("{min}", String(starter.minutes))}</dd>
                </div>
              </dl>
            </section>
          )}

          <EscapeList locale={locale} t={t} cards={cards} timedLabel={ui.timed} />

          <p className="game-library-note">{t.note}</p>
        </div>
      </PxStage>
    </>
  );
}
