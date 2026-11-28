# Database and security operations

## One schema installation path

Use `prisma/migrations/` and `npx prisma migrate deploy` for fresh databases and
upgrades. Do not run historical schema scripts under `prisma/sql/` after migrating;
several create the same tables unconditionally. Course/content imports remain
separate and are not required for schema creation. CI installs all migrations into
an empty PostgreSQL database before integration and browser tests.

For an existing database without migration history, compare it with `0_init`
before marking that baseline applied. Back up the database first. Do not use
`migrate reset` or `db push` against production to work around a failed migration.

## November 2026 rollout

1. Verify school subscriptions as described in the README. Profile `schoolId`
   no longer grants access: approved members need `subscriptionId`. Review existing
   family memberships before replacing that single membership field.
2. Back up production, and check for email collisions **in a private DB console**:
   ```sql
   SELECT lower(btrim(email)) AS normalized_email, count(*)
   FROM "User" WHERE email IS NOT NULL
   GROUP BY lower(btrim(email)) HAVING count(*) > 1;
   ```
   Do not post the results in CI logs or public issues. Resolve ownership explicitly;
   never delete or automatically merge accounts just to make the migration pass.
3. Pause quiz writes for the migration/deployment window: the old application does
   not dual-write completed results, so it must not accept completions between
   backfill and deployment of the new code.
   Run `npx prisma migrate deploy` with the intended production `DATABASE_URL`.
   The email migration refuses collisions, normalizes stored emails and adds an
   expression unique index on `lower(btrim(email))`. It takes a write-blocking lock
   on `User`; schedule a maintenance window if the table is large. Normalized email
   changes invalidate existing sessions through the credential-version check.
4. The retention migration adds a cleanup index. The leaderboard migration creates
   `DailyQuizResult` and backfills completed legacy daily-quiz states. In-progress
   states stay in `IdleState`. Old history already overwritten in `IdleState` cannot
   be reconstructed. New completed results are persisted in the same transaction as
   their rewards. Rankings are ordered in PostgreSQL over every completed result,
   with user ID as a deterministic final tie-breaker.
5. Run `npx prisma migrate status`, then deploy code. GitHub deployment requires
   the `PRODUCTION_DATABASE_URL` repository secret and refuses to deploy with pending
   migrations. This is a status check, not automatic production mutation. Dashboard
   builds and manual deploys must enforce the same ordering separately.
6. Check sign-in, an email change, a daily quiz and the scheduled cleanup response.

The expression index is intentionally managed in SQL because Prisma cannot fully
represent it. Keep it when reviewing future migration diffs. The original
case-sensitive `email @unique` remains for Prisma's unique-query API.

If a migration fails due to duplicates, resolve the duplicates, inspect the actual
schema, and use Prisma's documented failed-migration recovery procedure before
retrying. Never mark unapplied migrations as successful. A code rollback can leave
the additive indexes/result table in place; do not casually undo the email identity
constraint or restore the old school entitlement rule.

## Request protocol

The Next proxy applies mutation-origin checks to all API routes in both Node and
Workers. POST/PUT/PATCH require `application/json`; DELETE requires a same-origin
request but may be bodyless. Non-browser JSON/token clients may omit Origin.
Auth.js owns its form/CSRF protocol and is explicitly exempt. CSP reports are also
exempt because browsers use a reporting content type and may report cross-origin.
No other API gets a blanket bypass. Add tests when introducing a webhook or other
non-JSON protocol rather than broadening the exemption list.

## Rate-limit retention

The authenticated hourly reminders cron also deletes **at most 1,000** rate-limit
rows older than seven days. Active row locks are skipped. Every accepted limiter
window must be <= one day, enforced by `withinRateLimit`; do not increase that bound
without revisiting retention. Cleanup logs/returns only a removed-row count, never
IPs, emails or keys. Monitor table size and the `removedRateLimits` cron field: a
sustained 1,000 removals/run means the cleanup budget needs review. If cron is disabled
or unauthorized, cleanup will not run; verify `CRON_SECRET` and scheduler health.

## Test and deployment limits

`npm test`: pure logic. `npm run test:integration`: PostgreSQL invariants, concurrency,
retention, leaderboard size and legacy backfill. `npm run test:browser`: real app login,
quiz, live-room participation/reward idempotency, sandbox isolation and proxy checks.
The PR gate additionally builds the OpenNext artifact. Browser tests run the Next
production server, not Cloudflare's production infrastructure. Weekly game fuzzing
is separate from the deterministic PR checks.

None of these tests substitutes for applying/reviewing production migrations or
verifying real Cloudflare bindings and email delivery after deployment.
