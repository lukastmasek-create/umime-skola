import { AVATARS } from "@/lib/avatars";
import { TITLES } from "@/lib/titles";
import { SHOP_ITEMS } from "@/lib/shop";
import { RECIPES } from "@/lib/craft";
import type { Locale } from "@/i18n/config";

function shopItemName(kind: string, ref: string, locale: Locale): string | null {
  return SHOP_ITEMS.find((i) => i.kind === kind && i.ref === ref)?.names[locale] ?? null;
}

// Odemčení z klíče (avatar:, title:, frame:, banner:, pet:, city:, acc:) na lidský název.
// Přesunuto ze starého ProfileView beze změny chování.
export function unlockLabel(key: string, locale: Locale): string | null {
  const i = key.indexOf(":");
  if (i < 0) return null;
  const kind = key.slice(0, i);
  const id = key.slice(i + 1);
  if (kind === "acc") return RECIPES.find((r) => r.ref === id && r.category === "avatar-acc")?.names[locale] ?? null;
  if (kind === "avatar") return AVATARS.find((a) => a.id === id)?.names[locale] ?? shopItemName(kind, id, locale);
  if (kind === "title") return TITLES.find((x) => x.id === id)?.names[locale] ?? shopItemName(kind, id, locale);
  return shopItemName(kind, id, locale);
}
