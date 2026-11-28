import type { PrismaClient } from "@prisma/client";

// All configured rate windows are <= one day. Seven days leaves ample safety margin.
export const MAX_RATE_WINDOW_SECONDS = 86_400;
export const RATE_LIMIT_RETENTION_DAYS = 7;
export async function cleanupRateLimits(db: PrismaClient, now = new Date(), batchSize = 1000) {
  if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > 10_000) throw new Error("invalid-cleanup-batch");
  const cutoff = new Date(now.getTime() - RATE_LIMIT_RETENTION_DAYS * 86_400_000);
  // SKIP LOCKED avoids contending with active requests; cap work per scheduled run.
  return db.$executeRaw`
    WITH stale AS (
      SELECT "key" FROM "RateLimit" WHERE "windowStart" < ${cutoff}
      ORDER BY "windowStart", "key" LIMIT ${batchSize} FOR UPDATE SKIP LOCKED
    )
    DELETE FROM "RateLimit" r USING stale WHERE r."key" = stale."key"`;
}
