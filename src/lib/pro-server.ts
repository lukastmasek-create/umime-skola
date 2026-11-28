import { prisma } from "@/lib/prisma";
import type { SubscriptionTier } from "@/lib/pro";
import { loadProTiers } from "@/lib/pro-entitlements";
import { LiveError } from "@/lib/live/service";
import { requireUserId } from "@/lib/teams/server";

export async function proTiers(userId: string, now: Date = new Date()): Promise<Set<SubscriptionTier>> {
  return loadProTiers(prisma, userId, now);
}

// Má účet právě teď PRO (kterýkoli tarif)?
export async function hasPro(userId: string, now: Date = new Date()): Promise<boolean> {
  return (await proTiers(userId, now)).size > 0;
}

// Brána pro PRO funkce: přihlášený účet s aktivním předplatným (nebo s plným přístupem).
export async function requireProUserId(): Promise<string> {
  const userId = await requireUserId();
  if (!(await hasPro(userId))) throw new LiveError("pro-required", 402);
  return userId;
}

/** Brána pro funkce jen pro rodinný nebo školní tarif. */
export async function requireTierUserId(tier: "FAMILY" | "SCHOOL"): Promise<string> {
  const userId = await requireUserId();
  const tiers = await proTiers(userId);
  if (tiers.size === 0) throw new LiveError("pro-required", 402);
  if (!tiers.has(tier)) throw new LiveError("tier-required", 402);
  return userId;
}
