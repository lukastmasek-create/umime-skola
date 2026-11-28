import type { PrismaClient } from "@prisma/client";
import { isSubscriptionActive, subscriptionCoversUser, type SubscriptionRecord, type SubscriptionTier } from "@/lib/pro";
import { hasFullAccessRole } from "@/lib/full-access";

const ALL_TIERS: SubscriptionTier[] = ["INDIVIDUAL", "FAMILY", "SCHOOL"];

// Které tarify právě teď pokrývají účet? Načte jen předplatná, která by mohla účet pokrývat.
// Účty s plným přístupem mají odemčené všechny tarify.
export async function loadProTiers(db: PrismaClient, userId: string, now: Date = new Date()): Promise<Set<SubscriptionTier>> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, subscriptionId: true, schoolId: true, role: true },
  });
  if (!user) return new Set();
  if (hasFullAccessRole(user.role)) return new Set(ALL_TIERS);

  const candidates: SubscriptionRecord[] = await db.subscription.findMany({
    where: {
      startsAt: { lte: now },
      OR: [{ endsAt: null }, { endsAt: { gt: now } }],
      AND: [
        {
          OR: [
            { ownerId: user.id },
            ...(user.subscriptionId ? [{ id: user.subscriptionId }] : []),
          ],
        },
      ],
    },
    select: { id: true, tier: true, ownerId: true, schoolId: true, startsAt: true, endsAt: true },
  });

  return new Set(candidates.filter((sub) => isSubscriptionActive(sub, now) && subscriptionCoversUser(sub, user)).map((sub) => sub.tier));
}

