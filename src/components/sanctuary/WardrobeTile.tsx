"use client";

import Link from "next/link";
import { Lock, Star } from "lucide-react";
import type { ProfileText } from "@/i18n/profile";
import type { WardrobeText } from "@/i18n/sanctuary-wardrobe";
import type { WardrobeEntry } from "./WardrobeEntries";
import "./wardrobe.css";

// Dlaždice jedné věci: náhled, stav, zámek s nápovědou a hvězdička oblíbených.
export function WardrobeTile({
  entry,
  fav,
  t,
  w,
  disabled = false,
  onPick,
  onToggleFavorite,
}: {
  entry: WardrobeEntry;
  fav: boolean;
  t: ProfileText;
  w: WardrobeText;
  disabled?: boolean;
  onPick: (id: string) => void;
  onToggleFavorite: (id: string, on: boolean) => void;
}) {
  const body = (
    <>
      {entry.preview && <span className="wd-tile-preview" aria-hidden="true">{entry.preview}</span>}
      <span className="wd-tile-copy">
        <span className="wd-tile-name">{entry.name}</span>
        {entry.unlocked ? (
          <span className="wd-tile-state">{entry.current ? t.selected : t.choose}</span>
        ) : (
          <span className="wd-tile-hint">
            <Lock size={15} aria-hidden="true" />
            {entry.hint ? <><span className="wd-sr">{w.locked}: </span>{entry.hint.text}</> : w.locked}
            {entry.hint?.href && <span aria-hidden="true"> →</span>}
          </span>
        )}
      </span>
    </>
  );
  return (
    <li className="wd-tile" data-current={entry.current || undefined} data-locked={!entry.unlocked || undefined}>
      {entry.unlocked ? (
        <button type="button" className="wd-tile-main" aria-pressed={entry.current} disabled={disabled} onClick={() => onPick(entry.id)}>
          {body}
        </button>
      ) : entry.hint?.href ? (
        <Link className="wd-tile-main" href={entry.hint.href} prefetch={false}>
          {body}
        </Link>
      ) : (
        <div className="wd-tile-main" title={entry.hint?.text}>
          {body}
        </div>
      )}
      <button
        type="button"
        className="wd-fav"
        aria-pressed={fav}
        aria-label={`${fav ? t.removeFavorite : t.addFavorite}: ${entry.name}`}
        title={fav ? t.removeFavorite : t.addFavorite}
        onClick={() => onToggleFavorite(entry.id, !fav)}
      >
        <Star size={20} aria-hidden="true" fill={fav ? "currentColor" : "none"} />
      </button>
    </li>
  );
}
