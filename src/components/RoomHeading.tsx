import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { fill } from "@/i18n/profile";
import { getRoomText } from "@/i18n/room";
import { authEntryHref } from "@/lib/auth-next";
import { furnitureSprite, ROOM_LAYOUT } from "@/lib/room";

type RoomTab = "room" | "cards";
type RoomHeadingProps = { locale: Locale } & (
  | { points: null; guest?: false }
  | { points: null; guest: true; tab: RoomTab }
  | { points: number; tab: RoomTab; onTab: (tab: RoomTab) => void }
);

// Show guests the same floor and furnishings as the editor without starting WebGL.
const preview = [["bookshelf", 0], ["desk", 2], ["plant", 3], ["sofa", 8], ["arcade", 11]] as const;

export function RoomHeading(props: RoomHeadingProps) {
  const t = getRoomText(props.locale);

  if (props.points === null && props.guest) {
    const next = `/${props.locale}/pokoj${props.tab === "cards" ? "?tab=cards" : ""}`;
    return (
      <header className="room-heading room-welcome">
        <div className="room-invite">
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
          <strong>{t.loginNeeded}</strong>
          <Link className="room-action room-buy btn-bouncy" href={authEntryHref(props.locale, "prihlaseni", { next })}>
            {t.login}
          </Link>
        </div>
        <div className="room-preview" aria-hidden style={{ aspectRatio: ROOM_LAYOUT.aspect }}>
          {preview.map(([id, slot]) => {
            const [x, y] = ROOM_LAYOUT.slots[slot];
            const { w, o } = ROOM_LAYOUT.furn[id];
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={id} src={furnitureSprite(id)} alt="" style={{
                left: `${x}%`, top: `${y}%`, width: `${w}%`, transform: `translate(-50%, -${o * 100}%)`,
              }} />
            );
          })}
        </div>
      </header>
    );
  }

  return (
    <header className="room-heading">
      <div className="room-nameplate">
        <h1>{t.title}</h1>
        {props.points !== null && (
          <span className="room-points">{fill(t.points, props.points.toLocaleString(props.locale))}</span>
        )}
      </div>
      {props.points === null ? (
        <p>{t.subtitle}</p>
      ) : (
        <div className="room-tabs" role="group" aria-label={t.title}>
          <button type="button" className="room-action btn-bouncy" aria-pressed={props.tab === "room"} onClick={() => props.onTab("room")}>
            {t.roomTab}
          </button>
          <button type="button" className="room-action btn-bouncy" aria-pressed={props.tab === "cards"} onClick={() => props.onTab("cards")}>
            {t.cardsTab}
          </button>
        </div>
      )}
    </header>
  );
}
