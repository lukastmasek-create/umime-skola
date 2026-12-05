-- Opt-in veřejné profily, přátelství a reakce. Čistě přidává tabulky, nic existujícího nemění.
CREATE TABLE "PublicProfile" (
  "userId" TEXT NOT NULL PRIMARY KEY REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "slug" TEXT NOT NULL,
  "enabled" BOOLEAN NOT NULL DEFAULT false,
  "showName" BOOLEAN NOT NULL DEFAULT false,
  "showLevel" BOOLEAN NOT NULL DEFAULT false,
  "showRank" BOOLEAN NOT NULL DEFAULT false,
  "showAchievements" BOOLEAN NOT NULL DEFAULT false,
  "allowFriendRequests" BOOLEAN NOT NULL DEFAULT false,
  "allowReactions" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE UNIQUE INDEX "PublicProfile_slug_key" ON "PublicProfile"("slug");

CREATE TABLE "Friendship" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "pairKey" TEXT NOT NULL,
  "requesterId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "addresseeId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Friendship_status_check" CHECK ("status" IN ('PENDING', 'ACCEPTED', 'DECLINED')),
  CONSTRAINT "Friendship_not_self_check" CHECK ("requesterId" <> "addresseeId")
);
CREATE UNIQUE INDEX "Friendship_pairKey_key" ON "Friendship"("pairKey");
CREATE INDEX "Friendship_requesterId_status_idx" ON "Friendship"("requesterId", "status");
CREATE INDEX "Friendship_addresseeId_status_idx" ON "Friendship"("addresseeId", "status");

CREATE TABLE "ProfileReaction" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "fromUserId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "toUserId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "kind" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ProfileReaction_kind_check" CHECK ("kind" IN ('star', 'clap', 'fire', 'heart')),
  CONSTRAINT "ProfileReaction_not_self_check" CHECK ("fromUserId" <> "toUserId")
);
CREATE UNIQUE INDEX "ProfileReaction_fromUserId_toUserId_kind_key" ON "ProfileReaction"("fromUserId", "toUserId", "kind");
CREATE INDEX "ProfileReaction_toUserId_kind_idx" ON "ProfileReaction"("toUserId", "kind");
