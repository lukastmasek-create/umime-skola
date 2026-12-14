import type { Locale } from "@/i18n/config";

export const PROFILE_SHOP_MODE = "profil";
export const PROFILE_SHOP_KINDS = ["avatar", "frame", "banner", "title"] as const;

export function profileShopPath(locale: Locale) {
  return `/${locale}/obchod?sekce=${PROFILE_SHOP_MODE}`;
}
