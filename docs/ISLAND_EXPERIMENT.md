# Lucerna — Ostrov poznání

Private, Czech-language educational island at `/cs/exp/ostrov`.

## Access and discovery

The page uses `requireExperimentalAccess` and `experimentalMetadata` from the existing experimental feature gate. Production requires an authenticated `ADMIN` account; other visitors receive 404. There is no navigation item, homepage card, launch button elsewhere on the site, or sitemap addition. The page metadata requests no indexing or link following, and API responses include private `no-store` and `X-Robots-Tag` headers.

Local development can use `EXPERIMENTAL_OPEN=1` when `NODE_ENV` is not `production`. The page then selects browser-local progress. This development switch does not open the persistence API: that API always requires an administrator.

## Playable world

One single-player island combines exploration, subject questions, gardening, gathering, crafting, a guardian encounter, and visual puzzles. Their shared goal is restoring the beacon. The state contract includes mathematics, Czech, English, and nature, three difficulty levels, per-subject attempts/correct answers/streaks, garden plots, resources, recipes, battle state, and solved puzzles.

The world uses original content and mechanics inspired by publicly documented product patterns. It is not a copy of an external game's source, assets, question bank, or private algorithms. It does not claim live multiplayer or a full replacement for any reference product.

### Reference principles

- Gimkit: correct answers provide resources used by a 2D game. [2D Game Balance](https://help.gimkit.com/en/article/2d-game-balance-lo47qy/).
- Prodigy: question-earned magic supports turn-based tactical choices. [Battling in Prodigy Math](https://prodigygame.zendesk.com/hc/en-us/articles/12910978061844-Battling-in-Prodigy-Math).
- Brilliant: learners manipulate visual objects and receive direct feedback. [How do I use interactives on Brilliant?](https://brilliant.org/help/features/how-do-i-use-interactives-on-brilliant/).
- Stardew Valley: farming, gathering, crafting, and exploration contribute to persistent progression and restoration goals. [Official game overview](https://www.stardewvalley.net/about/).

These public pages were read on 2026-12-05. They inform the design; the implementation defines its own balance and content.

## Persistence and isolation

Production progress lives in the existing Prisma `IdleState` table with `game = "exp:island:v1"`, scoped by the authenticated user's ID. No migration or global XP, currency, shop, inventory, or leaderboard changes are needed. Game resources and rewards remain inside this experimental state.

`GET /api/exp/ostrov` returns an `IslandEnvelope` with `state`, `revision`, and `persistent`. Before the first saved action, a stable user-derived seed supplies the same initial question sequence to GET and POST without creating a row on read.

`POST /api/exp/ostrov` accepts exactly `{ action, revision }`. The client cannot submit a replacement state. The server validates the bounded JSON request, checks the current user's role, same-origin mutation rules, content type, action fields, and a per-user rate limit, then applies the shared game reducer to the saved canonical state.

Updates use an atomic compare-and-swap on `updatedAt`. New timestamps are strictly later than the previous revision, including actions in the same millisecond. A competing update or first-row creation returns 409. Storage failures or invalid existing save data return 503; existing data is not silently discarded.

The session hook permits only one in-flight action and displays rewards only after the server confirms the save. It rejects contextual no-ops before sending without applying predicted state, and returns success only when the server revision changes; revisiting a known location or repeating an invalid action cannot trigger success feedback. After a conflict it reloads canonical state and asks the player to repeat the intended action. After an ambiguous network failure it requires a fresh GET before advancing, avoiding automatic duplicate actions. Aborted or obsolete requests cannot update a later mounted session. Production never falls back to localStorage or uploads local progress over a remote save.

Local development stores validated versioned state under `ush:island:v1:<userKey>`. If browser storage is unavailable, the UI receives a warning and can continue in memory for the current page session.

## Verification status and follow-up

No lint, type checks, tests, builds, or runtime validation commands were run for this change, following the repository workflow instruction. Source-level integration was written against the existing experimental gate, Prisma `IdleState` model, shared origin helper, and rate-limit helper. Deployment and runtime success must be reported separately using observed evidence.

When runtime verification is authorized, check the page as an administrator and a signed-out user, play through the complete beacon objective, refresh to confirm persistence, issue concurrent actions from two tabs to confirm conflict recovery, and disconnect during a save to confirm recovery without duplicate rewards. Also check keyboard and touch interaction, reduced motion, narrow screens, and that no public navigation or sitemap entry exposes the route.

The standard production build command is `npm run build`; the repository's Cloudflare build command is `npm run cf:build`. Both remain unrun by this implementation task.

### Deployment blocker observed on 2026-12-05

Before this feature's commit, production workflow [run 47528961964](https://github.com/lukastmasek-create/umime-skola/actions/runs/47528961964) failed in its first job without starting any steps. Its GitHub annotation states: "The job was not started because your account is locked due to a billing issue." The deployment job was skipped. The account owner must resolve that GitHub billing lock before the existing Actions deployment can run. No billing settings, workflow gates, credentials, or deployment configuration were changed as part of this feature.
