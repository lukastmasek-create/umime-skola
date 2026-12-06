-- Additive migration only. No competition is created or published by migration.
CREATE TABLE "ArenaSeason" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "registrationOpensAt" TIMESTAMP(3) NOT NULL,
  "registrationClosesAt" TIMESTAMP(3) NOT NULL,
  "startsAt" TIMESTAMP(3) NOT NULL,
  "endsAt" TIMESTAMP(3) NOT NULL,
  "maxPlayers" INTEGER NOT NULL,
  "published" BOOLEAN NOT NULL DEFAULT false,
  "finalizedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ArenaSeason_window_check" CHECK ("registrationOpensAt" < "registrationClosesAt" AND "registrationClosesAt" <= "startsAt" AND "startsAt" < "endsAt"),
  CONSTRAINT "ArenaSeason_capacity_check" CHECK ("maxPlayers" BETWEEN 2 AND 2000),
  CONSTRAINT "ArenaSeason_finalized_check" CHECK ("finalizedAt" IS NULL OR ("published" = true AND "finalizedAt" >= "endsAt"))
);
CREATE UNIQUE INDEX "ArenaSeason_slug_key" ON "ArenaSeason"("slug");
CREATE INDEX "ArenaSeason_published_startsAt_idx" ON "ArenaSeason"("published", "startsAt");

CREATE TABLE "ArenaSeasonEntry" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "seasonId" TEXT NOT NULL REFERENCES "ArenaSeason"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "userId" TEXT REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "alias" TEXT NOT NULL,
  "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "finalRank" INTEGER,
  "finalXp" INTEGER,
  CONSTRAINT "ArenaSeasonEntry_final_pair_check" CHECK (("finalRank" IS NULL AND "finalXp" IS NULL) OR ("finalRank" IS NOT NULL AND "finalRank" > 0 AND "finalXp" IS NOT NULL))
);
CREATE UNIQUE INDEX "ArenaSeasonEntry_seasonId_userId_key" ON "ArenaSeasonEntry"("seasonId", "userId");
CREATE UNIQUE INDEX "ArenaSeasonEntry_seasonId_finalRank_key" ON "ArenaSeasonEntry"("seasonId", "finalRank");
CREATE INDEX "ArenaSeasonEntry_userId_idx" ON "ArenaSeasonEntry"("userId");
