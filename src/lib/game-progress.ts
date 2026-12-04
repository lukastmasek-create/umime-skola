import { lockActivityUser } from "@/lib/activity-xp";
import { auth } from "@/lib/auth";
import { MAX_ROUNDS, rememberRound, type SeenRounds } from "@/lib/game-rotation";
import { prisma } from "@/lib/prisma";
import { loadGameState, saveGameState } from "@/lib/pro-tools/server";

// Otáčky otázek pro jednoho žáka a jednu obtížnost kurzu. Klíč má tvar
// „rotace:<kategorie>:<kurz>:<obtížnost>“, takže se obtížnosti navzájem
// neovlivňují. Ukládá se do IdleState jako jediný JSON – stejně jako jiné
// stálé stavy her, a proto není potřeba migrace schématu.
//
// Host (bez přihlášení) stav nemá; tam rotaci řeší prohlížeč klienta.

export type RotationState = SeenRounds;

export function rotationKey(category: string, slug: string, difficulty: number): string {
  return `rotace:${category}:${slug}:${difficulty}`;
}

/** ID přihlášeného žáka, nebo null pro hosta. */
export async function optionalUserId(): Promise<string | null> {
  const session = await auth().catch(() => null);
  return session?.user?.id ?? null;
}

/** Z uloženého JSONu udělá bezpečný seznam kol (staré/poškozené záznamy zahodí). */
export function parseRotation(raw: unknown): RotationState {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  if (!Array.isArray(r.rounds)) return [];
  const clean: SeenRounds = [];
  for (const round of r.rounds.slice(-MAX_ROUNDS)) {
    if (!Array.isArray(round)) continue;
    const ids = round.filter((id): id is string => typeof id === "string" && !!id).slice(0, 200);
    if (ids.length) clean.push(ids);
  }
  return clean;
}

export async function loadRotation(userId: string, key: string): Promise<RotationState> {
  return parseRotation(await loadGameState(userId, key));
}

/** Zapamatuje odehrané kolo a uloží stav. Volá se po dohrání kola. */
export async function notePlayedRound(userId: string, key: string, ids: readonly string[]): Promise<RotationState> {
  return prisma.$transaction(async (tx) => {
    await lockActivityUser(tx, userId);
    const rounds = parseRotation(await loadGameState(userId, key, tx));
    const next = rememberRound(rounds, ids);
    await saveGameState(userId, key, { rounds: next }, tx);
    return next;
  });
}
