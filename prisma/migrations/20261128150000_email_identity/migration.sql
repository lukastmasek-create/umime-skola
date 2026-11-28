-- Abort rather than silently merging accounts. Resolve duplicates explicitly before retrying.
BEGIN;
LOCK TABLE "User" IN SHARE ROW EXCLUSIVE MODE;
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM "User" WHERE "email" IS NOT NULL
    GROUP BY lower(btrim("email")) HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'Duplicate normalized emails exist. Resolve account ownership before applying email_identity migration.';
  END IF;
END $$;
UPDATE "User" SET "email" = lower(btrim("email")) WHERE "email" IS DISTINCT FROM lower(btrim("email"));
-- Expression indexes cannot be represented in Prisma schema; retain alongside email @unique.
CREATE UNIQUE INDEX "User_email_normalized_key" ON "User" (lower(btrim("email")));
COMMIT;
