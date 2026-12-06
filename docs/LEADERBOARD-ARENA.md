# Fantasy voxel leaderboard arena

The existing /[locale]/zebricky route preserves its player, school, school-vs-school, escape-room and idle-game categories, ordering rules and point data. The weekly league tab uses the existing /api/liga server-authoritative endpoint. League membership is still created by that endpoint's established behavior.

The Three.js stage uses existing character definitions and voxel morphs. The 15 newer characters are the existing non-persistent gallery, not ownership grants; their 45 themed vehicle definitions and evolution branches are selectable in the gallery. The existing profile API persists equipped avatar IDs and cosmetics, not an equipped transformation form. The arena initially displays the equipped base avatar; other forms are local previews. For a different player, extra appearance metadata and profile links are added only when their public profile is enabled and name/rank sharing are both enabled. No private cosmetic maps or new account identifiers are returned. The inspector reuses the site's profile avatar renderer; the arena's lower-cost rendering does not reproduce every possible Blender accessory or pattern.

Rank movements compare consecutive in-memory snapshots from the same route scope. A first load, a filter change, or a new/disappeared player does not invent history. Server refresh is every 75 seconds while visible, with manual refresh and pause. This is not a WebSocket subscription. The stage limits full-detail characters to eleven on desktop and three on compact screens. Local greetings are local animation only; they do not send multiplayer messages.

## Seasonal competitions

Apply the additive Prisma migration 20261206091500_arena_seasons before enabling the tournament API in production. No migration seeds, publishes, or activates a competition. The original points, XP events and league tables remain unchanged.

Administrators can create drafts in the Seasonal tournaments tab, then explicitly publish. Registration and scoring use independent half-open UTC time windows; registration closes no later than the scoring start. Signed-in users must explicitly opt in, and capacity is configurable from 2 to 2000. Standings include only enrolled accounts and the same verified live/daily activity XP sources as the existing weekly league. Competition aliases are scoped to a season. Results are ordered by XP descending, then join timestamp ascending, then stable entry ID. Live standings are provisional; an administrator may finalize after a ten-minute settlement grace period. Finalization takes a season row lock and stores all ranks and XP atomically; repeating it does not allocate rewards or recalculate archives. Account deletion removes the user association, not already-finalized anonymous standings. No reward grants or scheduled finalization are configured.

The API is /api/zebricky/sezony. GET returns published seasons, selected standings (top 50 and the viewer's own standing), and pagination. Admin-only drafts require a verified ADMIN role. POST actions: create (draft), publish, join, finalize. No client score or rank input is accepted.

## Verification

Run the repository's normal build/deployment flow after applying the migration. Exercise WebGL, mobile fallback, camera controls, appearance privacy, previews, polling, reduced motion, audio opt-in, registration capacity, timestamp boundaries, tie ordering and idempotent finalization on a staging database. The source change itself is not evidence that the production database has migrated or that the deployed site is working.
