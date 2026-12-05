import type { ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { profileBannerBackground } from "@/components/ProfileBanner";
import { AVATARS, isAvatarUnlocked } from "@/lib/avatars";
import { TITLES, isTitleUnlocked } from "@/lib/titles";
import { BANNERS, FRAME_IDS, type FavoriteKind } from "@/lib/cosmetics";
import { SHOP_ITEMS } from "@/lib/shop";
import { unlockHint, type UnlockHint } from "@/lib/unlock-hints";
import type { Appearance } from "@/lib/appearance-draft";
import type { Locale } from "@/i18n/config";
import type { SanctuaryProfileData } from "./types";

export type WardrobeEntry = {
  id: string;
  name: string;
  unlocked: boolean;
  current: boolean;
  preview: ReactNode;
  hint: UnlockHint | null;
};

export type WardrobeKind = FavoriteKind;
export const WARDROBE_KINDS: WardrobeKind[] = ["avatar", "title", "frame", "banner"];

export function wardrobeItemName(kind: "frame" | "banner", ref: string, locale: Locale): string {
  return SHOP_ITEMS.find((i) => i.kind === kind && i.ref === ref)?.names[locale] ?? ref;
}

// Seznam věcí jednoho druhu se stavem odemčení; „current“ se bere z (konceptu) vzhledu.
export function buildWardrobeEntries(kind: WardrobeKind, locale: Locale, profile: SanctuaryProfileData, eff: Appearance, size = 64): WardrobeEntry[] {
  const level = profile.level ?? 1;
  const unlocks = profile.unlocks ?? [];
  switch (kind) {
    case "avatar":
      return AVATARS.map((a) => {
        const unlocked = isAvatarUnlocked(a, level, unlocks);
        return { id: a.id, name: a.names[locale], unlocked, current: eff.avatar === a.id, preview: <Avatar id={a.id} size={size} locked={!unlocked} />, hint: unlocked ? null : unlockHint("avatar", a.id, locale) };
      });
    case "title":
      return TITLES.map((x) => {
        const unlocked = isTitleUnlocked(x, level, unlocks);
        return { id: x.id, name: x.names[locale], unlocked, current: eff.title === x.id, preview: <span className="pill accent-fill px-3 py-1 text-sm">{x.names[locale]}</span>, hint: unlocked ? null : unlockHint("title", x.id, locale) };
      });
    case "frame":
      return FRAME_IDS.map((f) => {
        const unlocked = unlocks.includes(`frame:${f}`);
        return { id: f, name: wardrobeItemName("frame", f, locale), unlocked, current: eff.frame === f, preview: <Avatar id={eff.avatar} icon={profile.icon} size={size} frame={f} locked={!unlocked} />, hint: unlocked ? null : unlockHint("frame", f, locale) };
      });
    case "banner":
      return Object.keys(BANNERS).map((b) => {
        const unlocked = unlocks.includes(`banner:${b}`);
        return {
          id: b,
          name: wardrobeItemName("banner", b, locale),
          unlocked,
          current: eff.banner === b,
          preview: <div className="wd-banner-preview" style={{ background: profileBannerBackground(b) }} />,
          hint: unlocked ? null : unlockHint("banner", b, locale),
        };
      });
  }
}
