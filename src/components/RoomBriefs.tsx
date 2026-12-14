import type { Locale } from "@/i18n/config";
import { fill } from "@/i18n/profile";
import { getRoomEditorText } from "@/i18n/room";
import { roomBriefs as t } from "@/i18n/room-briefs";
import { furnitureSprite, roomPlaced, type FurnitureDef, type RoomState } from "@/lib/room";
import "./room-briefs.css";

// Zero-based spots on the isometric 4 × 3 floor. Ownership is the only
// requirement; preferred pieces give each scene a theme when available.
const designs = {
  window: { slots: [2, 3], prefer: ["plant", "sofa", "bonsai", "bookshelf", "aquarium"] },
  rug: { slots: [5, 6], prefer: ["guitar", "piano", "sofa", "arcade", "rocketbed"] },
  corners: { slots: [0, 11], prefer: ["globe", "telescope", "solar-system", "trophy"] },
};
type Design = keyof typeof designs;
const themes = Object.keys(designs) as Design[];
export type RoomBrief = { design: Design; pieces: FurnitureDef[] };

function startBrief(design: Design, owned: FurnitureDef[], room: RoomState): RoomBrief {
  // Prefer what's already out so even a full room only needs swaps. Freeze the
  // chosen pieces until the player changes the brief, not on every move.
  const placed = roomPlaced(room);
  const preference = new Set([...designs[design].prefer, ...room.owned]);
  const candidates = Array.from(preference)
    .map((id) => owned.find((item) => item.id === id))
    .filter((item): item is FurnitureDef => !!item)
    .sort((a, b) => Number(placed.includes(b.id)) - Number(placed.includes(a.id)));
  return { design, pieces: candidates.slice(0, 2) };
}

export function briefProgress(brief: RoomBrief | null, room: RoomState) {
  if (!brief || brief.pieces.some((piece) => !room.owned.includes(piece.id))) return null;
  const slots = designs[brief.design].slots;
  const matches = slots.filter((slot) => brief.pieces.some((piece) => room.placed[slot] === piece.id));
  const complete = matches.length === brief.pieces.length;
  return { ...brief, matches, complete, targets: complete ? [] : slots.filter((slot) => !matches.includes(slot)) };
}

export function RoomBriefs({ locale, room, owned, progress, disabled, onChange, onArrange }: {
  locale: Locale;
  room: RoomState;
  owned: FurnitureDef[];
  progress: ReturnType<typeof briefProgress>;
  disabled: boolean;
  onChange: (brief: RoomBrief | null) => void;
  onArrange: (id: string) => void;
}) {
  if (!owned.length) return null;
  const e = getRoomEditorText(locale);
  const title = (key: Design, count = progress?.design === key ? progress.pieces.length : owned.length) =>
    key === "corners" && count === 1 ? t.solo[locale] : t[key][locale];
  const next = progress && themes[(themes.indexOf(progress.design) + 1) % themes.length];
  return (
    <details className="room-briefs" data-complete={progress?.complete}>
      <summary>
        <span>{t.title[locale]}</span>
        <span role="status" aria-atomic="true">
          {progress && (
            <>
              {progress.complete ? <strong><span aria-hidden>✦ </span>{t.success[locale]}</strong> : title(progress.design)}
              <b>{progress.matches.length}/{progress.pieces.length}</b>
            </>
          )}
        </span>
      </summary>
      <div className="room-brief-options" role="group" aria-label={t.title[locale]}>
        {themes.map((design) => (
          <button type="button" className="room-action" key={design} data-design={design} disabled={disabled}
            aria-pressed={progress?.design === design}
            onClick={() => onChange(progress?.design === design ? null : startBrief(design, owned, room))}>
            {title(design)}
          </button>
        ))}
      </div>
      {progress?.complete && next ? (
        <div className="room-postcard">
          <h3>{title(progress.design)}</h3>
          <ul>
            {progress.pieces.map(({ id, names }) => (
              <li key={id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={furnitureSprite(id)} alt="" width={72} height={72} draggable={false} />
                <div>
                  <strong>{names[locale]}</strong>
                  <span className="room-brief-done">✓ {fill(e.slot, room.placed.indexOf(id) + 1)}</span>
                </div>
              </li>
            ))}
          </ul>
          <button type="button" className="room-action" data-remix={next} disabled={disabled}
            onClick={(event) => {
              // Keep the pieces, not the next theme's suggested inventory. No layout edit.
              const target = event.currentTarget.closest(".room-briefs")?.querySelector<HTMLButtonElement>(`[data-design="${next}"]`);
              onChange({ design: next, pieces: progress.pieces });
              target?.focus();
            }}>
            {(progress.pieces.length === 1 ? t.remixOne : t.remixPair)[locale].replace("{theme}", title(next, progress.pieces.length))}
          </button>
        </div>
      ) : progress && (
        <div className="room-brief-plan">
          <p>{(progress.targets.length === 1 ? t.lastHint : progress.pieces.length === 1 ? t.singleHint : t.hint)[locale]}</p>
          <div className="room-brief-goals">
            {progress.targets.map((slot) => <span key={slot}>{fill(e.slot, slot + 1)}</span>)}
          </div>
          {progress.pieces.map(({ id, names }) => {
            const spot = room.placed.indexOf(id);
            if (progress.matches.includes(spot)) return (
              <strong className="room-brief-done" key={id}>✓ {names[locale]} · {fill(e.slot, spot + 1)}</strong>
            );
            return (
              <button type="button" key={id} className="room-action" data-arrange={id} disabled={disabled} onClick={() => onArrange(id)}>
                {names[locale]} <span aria-hidden>→</span>
              </button>
            );
          })}
        </div>
      )}
    </details>
  );
}
