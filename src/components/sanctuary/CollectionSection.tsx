"use client";

import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { HudFrame } from "./HudFrame";
import { getProfileText } from "@/i18n/profile";
import { getProfileTabsText } from "@/i18n/profile-tabs";
import { getProfileHeroText } from "@/i18n/profile-hero";
import { getWardrobeText } from "@/i18n/sanctuary-wardrobe";
import { getAvatar } from "@/lib/avatars";
import { getTitle } from "@/lib/titles";
import { RECIPES } from "@/lib/craft";
import { EMPTY_FAVORITES, isFrameId, type FavoriteKind } from "@/lib/cosmetics";
import { EMPTY_CUSTOM, normalizeCustom } from "@/lib/avatar-custom";
import type { Locale } from "@/i18n/config";
import { WardrobeTile } from "./WardrobeTile";
import { buildWardrobeEntries, wardrobeItemName, type WardrobeEntry, type WardrobeKind } from "./WardrobeEntries";
import type { AppearanceDraftApi } from "./useAppearanceDraft";
import type { WardrobeTab } from "./WardrobeDrawer";
import type { SanctuaryProfileData } from "./types";
import "./wardrobe.css";
import "./collection.css";

type Filter = "all" | "unlocked" | "locked" | "fav";
const KIND_TAB: Record<WardrobeKind, WardrobeTab> = { avatar: "avatars", title: "titles", frame: "frames", banner: "banners" };
const KIND_TONE = { avatar: "sky", title: "coral", frame: "mint", banner: "violet" } as const;
const KIND_STAT = { avatar: "avatars", title: "titles", frame: "frames", banner: "banners" } as const;

// Sekce Sbírka: co mám na sobě, počty věcí a husté mřížky s filtry. Výběr jde do konceptu, ukládá se v šuplíku.
export function CollectionSection({
  locale,
  profile,
  api,
  onOpenWardrobe,
  onToggleFavorite,
}: {
  locale: Locale;
  profile: SanctuaryProfileData;
  api: AppearanceDraftApi;
  onOpenWardrobe: (tab: WardrobeTab) => void;
  onToggleFavorite: (kind: FavoriteKind, id: string, on: boolean) => void;
}) {
  const t = getProfileText(locale);
  const pt = getProfileTabsText(locale);
  const hx = getProfileHeroText(locale);
  const w = getWardrobeText(locale);
  const [filter, setFilter] = useState<Filter>("all");
  const eff = api.effective;
  if (!eff) return null;

  const favorites = profile.favorites ?? EMPTY_FAVORITES;
  const kinds: WardrobeKind[] = ["avatar", "title", "frame", "banner"];
  const data = kinds.map((kind) => ({
    kind,
    // Shop and level variants can share an avatar ID. Keep their keys stable across filters.
    entries: buildWardrobeEntries(kind, locale, profile, eff, 56)
      .map((entry, index) => ({ ...entry, tileKey: `${entry.id}:${index}` })),
  }));

  const isShown = (kind: WardrobeKind, e: WardrobeEntry) =>
    filter === "all" ? true : filter === "unlocked" ? e.unlocked : filter === "locked" ? !e.unlocked : favorites[kind].includes(e.id);
  const counts: Record<Filter, number> = { all: 0, unlocked: 0, locked: 0, fav: 0 };
  for (const d of data) for (const e of d.entries) {
    counts.all += 1;
    if (e.unlocked) counts.unlocked += 1; else counts.locked += 1;
    if (favorites[d.kind].includes(e.id)) counts.fav += 1;
  }
  const chips: { id: Filter; label: string }[] = [
    { id: "all", label: t.filterAll },
    { id: "unlocked", label: t.filterUnlocked },
    { id: "locked", label: t.filterLocked },
    { id: "fav", label: `★ ${t.filterFavorites}` },
  ];

  const custom = normalizeCustom(eff.custom[eff.avatar] ?? EMPTY_CUSTOM);
  const wornNames = custom.worn.map((id) => RECIPES.find((r) => r.ref === id && r.category === "avatar-acc")?.names[locale]).filter((x): x is string => !!x);
  const titleName = eff.title ? getTitle(eff.title)?.names[locale] : null;
  const nothing = !titleName && !eff.frame && !eff.banner && wornNames.length === 0;

  function pick(kind: WardrobeKind, id: string) {
    if (kind === "avatar") api.patch({ avatar: id });
    else if (kind === "title") api.patch({ title: id });
    else if (kind === "frame") api.patch({ frame: id });
    else api.patch({ banner: id });
    onOpenWardrobe(KIND_TAB[kind]);
  }

  return (
    <div className="wd-collection">
      <HudFrame tone="violet" className="wd-now">
        <div className="wd-now-row">
          <Avatar id={eff.avatar} icon={profile.icon} size={72} frame={isFrameId(eff.frame) ? eff.frame : null} />
          <div className="wd-now-info">
            <p className="sx-muted wd-eyebrow">{w.collectionNow}{api.dirty ? ` · ${w.unsavedBadge}` : ""}</p>
            <p className="wd-now-name">{getAvatar(eff.avatar).names[locale]}</p>
            <ul className="wd-now-pills">
              {titleName && <li className="sx-chip">{titleName}</li>}
              {eff.frame && <li className="sx-chip">{wardrobeItemName("frame", eff.frame, locale)}</li>}
              {eff.banner && <li className="sx-chip">{wardrobeItemName("banner", eff.banner, locale)}</li>}
              {wornNames.map((n) => <li key={n} className="sx-chip">{n}</li>)}
              {nothing && <li className="sx-muted">{hx.noWorn}</li>}
            </ul>
          </div>
          <button type="button" className="sx-btn" data-variant="primary" onClick={() => onOpenWardrobe("avatars")}>{hx.editLook}</button>
        </div>
      </HudFrame>

      <HudFrame tone="gold" className="wd-summary" aria-labelledby="wd-summary-title">
        <div className="wd-intro">
          <h2 className="sx-title" id="wd-summary-title">{pt.collectionTitle}</h2>
          <p className="sx-muted wd-hint">{pt.collectionHint}</p>
        </div>
        <ul className="wd-stats">
          {data.map((d) => {
            const have = d.entries.filter((e) => e.unlocked).length;
            const total = d.entries.length;
            return (
              <li key={d.kind}>
                <button type="button" className="wd-stat" data-tone={KIND_TONE[d.kind]} onClick={() => onOpenWardrobe(KIND_TAB[d.kind])} aria-label={`${pt.kinds[KIND_STAT[d.kind]]}: ${have} / ${total}. ${w.statOpen}`}>
                  <span className="wd-stat-name">{pt.kinds[KIND_STAT[d.kind]]}</span>
                  <span className="wd-stat-num">{have}<small> / {total}</small></span>
                  <span className="wd-stat-bar" aria-hidden="true"><span style={{ transform: `scaleX(${have / Math.max(1, total)})` }} /></span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="wd-filterbar" role="group" aria-label={w.filterLabel}>
          {chips.map((ch) => (
            <button key={ch.id} type="button" className="sx-btn" aria-pressed={filter === ch.id} onClick={() => setFilter(ch.id)}>
              <span>{ch.label}</span> <span className="wd-count">{counts[ch.id]}</span>
            </button>
          ))}
        </div>
      </HudFrame>

      {data.map((d) => {
        const shown = d.entries.filter((e) => isShown(d.kind, e));
        const label = pt.kinds[KIND_STAT[d.kind]];
        return (
          <HudFrame key={d.kind} tone={KIND_TONE[d.kind]} className="wd-kindbox" aria-labelledby={`wd-kind-${d.kind}`}>
            <h3 id={`wd-kind-${d.kind}`} className="sx-title">{label} <span className="sx-muted wd-count">{shown.length}</span></h3>
            {shown.length === 0 ? (
              <p className="sx-muted wd-empty">{w.filterEmpty[filter]}</p>
            ) : (
              <ul className="wd-grid wd-grid-dense">
                {shown.map((e) => (
                  <WardrobeTile key={e.tileKey} entry={e} t={t} w={w} fav={favorites[d.kind].includes(e.id)} onPick={(id) => pick(d.kind, id)} onToggleFavorite={(id, on) => onToggleFavorite(d.kind, id, on)} />
                ))}
              </ul>
            )}
          </HudFrame>
        );
      })}
    </div>
  );
}
