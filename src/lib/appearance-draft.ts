import { EMPTY_CUSTOM, normalizeCustom, type AvatarCustom } from "@/lib/avatar-custom";
import type { AvatarTransition } from "@/lib/avatar-transition";

// Vzhled postavy ve šatníku: uložená podoba (z /api/profil) a rozpracovaný koncept.
// Koncept se nikdy sám neposílá na server; ze změn se vyrobí seznam požadavků, které existující
// API už umí (jeden požadavek = jedna věc), a pošlou se teprve po stisku Uložit.

export type Appearance = {
  avatar: string;
  title: string | null;
  frame: string | null;
  banner: string | null;
  custom: Record<string, AvatarCustom>;
  transition: AvatarTransition;
};

export type SaveOpKind = "avatar" | "title" | "frame" | "banner" | "custom" | "transition";
export type SaveOp = { key: string; kind: SaveOpKind; body: Record<string, unknown>; avatarId?: string };

const customOf = (a: Appearance, id: string): AvatarCustom => normalizeCustom(a.custom[id] ?? EMPTY_CUSTOM);
const sameCustom = (x: AvatarCustom, y: AvatarCustom) => JSON.stringify(normalizeCustom(x)) === JSON.stringify(normalizeCustom(y));

// Které avatary mají v konceptu jiné úpravy než v uložené podobě.
export function changedCustomIds(base: Appearance, draft: Appearance): string[] {
  const ids = new Set([...Object.keys(base.custom), ...Object.keys(draft.custom)]);
  return [...ids].filter((id) => !sameCustom(customOf(base, id), customOf(draft, id))).sort();
}

export function diffAppearance(base: Appearance, draft: Appearance): SaveOp[] {
  const ops: SaveOp[] = [];
  if (draft.avatar !== base.avatar) ops.push({ key: "avatar", kind: "avatar", body: { avatar: draft.avatar } });
  // Server titul zrušit neumí (jen nastavit), proto se null v konceptu bere jako „beze změny“.
  if (draft.title !== null && draft.title !== base.title) ops.push({ key: "title", kind: "title", body: { title: draft.title } });
  if (draft.frame !== base.frame) ops.push({ key: "frame", kind: "frame", body: { frame: draft.frame } });
  if (draft.banner !== base.banner) ops.push({ key: "banner", kind: "banner", body: { banner: draft.banner } });
  for (const id of changedCustomIds(base, draft)) {
    ops.push({ key: `custom:${id}`, kind: "custom", avatarId: id, body: { customFor: id, custom: customOf(draft, id) } });
  }
  if (draft.transition !== base.transition) ops.push({ key: "transition", kind: "transition", body: { avatarTransition: draft.transition } });
  return ops;
}

export function hasChanges(base: Appearance, draft: Appearance): boolean {
  return diffAppearance(base, draft).length > 0;
}

// Pole, která se na serveru změnila od chvíle, kdy se šatník otevřel (jiná karta, jiné zařízení).
// Porovnávají se jen věci, které koncept mění, ostatní cizí změny nevadí.
export function conflictingFields(opened: Appearance, remote: Appearance, draft: Appearance): SaveOpKind[] {
  const out: SaveOpKind[] = [];
  for (const op of diffAppearance(opened, draft)) {
    switch (op.kind) {
      case "avatar":
      case "title":
      case "frame":
      case "banner":
      case "transition":
        if (opened[op.kind === "transition" ? "transition" : op.kind] !== remote[op.kind === "transition" ? "transition" : op.kind]) out.push(op.kind);
        break;
      case "custom":
        if (op.avatarId && !sameCustom(customOf(opened, op.avatarId), customOf(remote, op.avatarId))) out.push("custom");
        break;
    }
  }
  return [...new Set(out)];
}

// Po úspěšných krocích zůstává uložená podoba částečně nová, aby se při selhání dalšího kroku neztratil postup.
export function applyOp(base: Appearance, op: SaveOp, draft: Appearance): Appearance {
  switch (op.kind) {
    case "avatar": return { ...base, avatar: draft.avatar };
    case "title": return { ...base, title: draft.title };
    case "frame": return { ...base, frame: draft.frame };
    case "banner": return { ...base, banner: draft.banner };
    case "transition": return { ...base, transition: draft.transition };
    case "custom": return op.avatarId ? { ...base, custom: { ...base.custom, [op.avatarId]: customOf(draft, op.avatarId) } } : base;
  }
}
