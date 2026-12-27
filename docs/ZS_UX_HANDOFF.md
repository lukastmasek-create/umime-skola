# ZŠ learning and reliability handoff

Branch `codex/zs-learning-reliability` starts at main `03650af54bcd199eb96b2bf4d8c74c3b9cf57740`. Manual merge to main authorized after branch review. Do not deploy, auto-merge, charge anyone or run write tests against live data.

## Resume here

1. Check out the branch and read `docs/DESIGN_LANGUAGE.md`. Check recent main for overlapping changes, including PRs #602, #605 and #606. Keep the homepage layout, pixel scenes, Onest elsewhere, saved links, course IDs, filters, progress and game selection.
2. Use Node 22, `npm ci`, isolated local PostgreSQL and fictional accounts. Only seed from reviewed existing content. Use `npm test`, `npm run typecheck`, targeted lint, integration and Playwright checks. Review the diff for unexpected data and migration changes.
3. Work down the checklist. Update this document with evidence and outstanding risks in each checkpoint. Keep synthetic QA separate from actual learner outcomes.

## Evidence so far

On 2026-12-27 at 09:15 UTC a signed-out GET to https://ucimesehrou.org/cs/denni-kviz returned HTTP 200, but GET https://ucimesehrou.org/api/denni-kviz returned HTTP 503 with `{"error":"unavailable"}`. Trace the failing path before changing rewards. No production writes.

## Checkpoint status

Checked items have branch implementation and local evidence below. Open items have partial evidence and remaining verification.

- [x] P0. Diagnose daily quiz. Test load, failure, retry, approved fallback, duplicate claims and UTC day boundary (existing contract).
- [x] P0. Compare `/cs/kurzy/zakladni/zlomky?predmet=matematika&trida=5` and `mat-zlomky-pocitani`. Route to rich content without losing legacy progress. Disable empty levels.
- [x] P0. Validate comparison context, equivalent fractions, randomized round sizes, small pools, answer formats, test instructions and selection semantics.
- [x] P1. Shorten grade-first entry and recommend a real ZŠ lesson, practice and test. Preserve full game list, tests, Hvězdárna and context on game change.
- [x] P1. Hints, explanations, retry, stable feedback, safe guest previews and accurate untimed escape rooms.
- [ ] P1. Align pupil, parent and teacher intent, pricing, demo status, safety, consent and actual feature gates. Add fictional classroom flow with real question previews and safe sign-in returns.
- [ ] P2. Quiet reading and feedback, accessible focus and controls. Show daily goal, review and continuation. Verify 5/7/9 JPZ against official Cermat documents before changing scope.
- [ ] QA. Capture before/after, run signed-out and isolated account journeys at 320, 390, tablet, desktop, zoom, keyboard and reduced motion. Check translations, errors and question integrity. Document any unverified gates.
- [ ] Six independent persona reviews. Score design /20, function /25, relevance /20, navigation /20 and accessibility/performance /15. Reference scores in order are 75, 77, 72, 76, 78 and 76. No inferred conversion or retention gains.

### Public baseline, 09:15–09:21 UTC

- In fresh Chromium, reject optional cookies, load the daily page and reload. The alert appeared twice. The signed-out GET calls only one database operation, the optional leaderboard. Its failure currently aborts setup and it can also mask a successfully committed final answer. The underlying production SQL error is redacted. Check existing migration 20261128152000 and Worker logs with the operator before attributing an infrastructure cause.
- On both fractions URLs above, compare the count and five levels. The original course shows 5 and 4 locked levels, the other shows 240 and 5 playable levels. In the latter open Test 1. The overview promises text fields and the runner warns about i/í/y/ý despite ten single-choice questions.
- In the rich course choose level 1 → Spojování → Spustit hru. The randomized public round paired 3/4 − 1/4, 7/8 − 3/8 and 6/22 + 5/22 with three distinct buttons for 2/4, 4/8 and 11/22. All equal one half.
- PRO initially selects Rodina, demo 400 Kč/month. Preserve published prices and annual-only school plan. JPZ already has subject-level wording via #605. Use [Cermat 2026/27 specifications and change summary](https://prijimacky.cermat.cz/menu/specifikace-pozadavku-k-jpz.html) for the track-level details. Maths changes include bar vs pie charts for grade 5, LCM/GCD moved from 7 to 9, and cylinder volume/surface area removed from grade 9.

The branch-only request and required QA supersede the generic main workflow in AGENTS.md. Deploy workflow triggers on main. The daily cycle in src/lib/daily-quiz.ts resets at midnight UTC, including on Czech daylight saving transitions.

## Branch checkpoints · local synthetic QA only

Main remained at 03650af. Reviewed #602 localized comparison, #605 subject scope and #606 visible family code label. No changes to the homepage, course IDs, migrations, plans, point formulas or UTC reset. Node 22.24.0, npm ci, PostgreSQL on loopback with a disposable zs_test database. Applied all existing migrations including 20261128152000. The reviewed fixture uses the 25 existing mat-zlomky-pocitani questions in prisma/content-extra/matematika-5-6/part-1.cjs and its first five rows for the legacy shape. Both have five published level records so the empty-level check is observable. These counts do not represent the live bank.

### P0 · daily

The optional RepeatableRead ranking query shared the outer catch with setup and post-commit response creation. Its read failure now hides the ranking and logs a generic warning. The result write still participates in the reward transaction. An unavailable core read or write must still fail. Retry reads saved state. No synthetic scores or offline XP. No operator log or live migration evidence, so the infrastructure cause remains unknown.

Local authenticated Playwright request run with a fictional pupil and ten correct answers at difficulty 1 returned 30 XP, 50 points, one result and ten point transactions. A duplicate start returned 409, a null choice 400, simultaneous final claims 200 and 409. Reloaded the completed result at 320, 390, 768 and 1280 with reduced motion and keyboard Tab. No document overflow. Unit cases cover failed board reads and UTC reset through both Czech clock changes. The first development browser run exposed a duplicate effect read during Strict Mode remount. Retry and countdown passed after suppressing the discarded read.

### P0 · content and routes

Keep the legacy URL and progress available. Its first recommendation opens the verified richer course with validated filters. Practice and tests use separate eligibility checks. Exact rational keys keep equivalent labels out of the same matching, memory and bingo round. Choice-dependent Czech comparisons retain their options in standalone prompts. Coverage includes 100 randomized selections and the four-pair threshold. This does not certify every prompt or every representation in the corpus. No question data rewritten.

The initial unit run exposed a nested translation test and cyclic avatar initialization on Node 22. Isolated fix 7bbec7f passed all five targeted tests without changing art or character IDs.

### P1 · paths, practice and accounts

- The Czech student page links directly to grades 1–9. The grade-five worked example links to game selection, Test 1, all levels and the existing lesson. The game toolbar returns to the same level with the validated search context. The in-game course exit is retained. The guest daily link opens the worked example without claiming rewards.
- The sample uses an authored hint when available and a same-denominator hint only for matching addition/subtraction prompts. A retry clears the solution and restores keyboard focus. Selection marks reserve space. Course tests use one native radio group per choice question and number multi-gap fields. A new test may reuse a question in a small bank. No promise of a fresh bank.
- The fictional 5. B walkthrough uses two reviewed questions and no class creation. The sign-in target is fixed to Týmy. Reviewed src/i18n/legal.ts, the Teams routes, the family owner and invited-member paths, src/lib/pro-server.ts and src/lib/pro-checkout.ts. Kept family 400 Kč/month or 4 000 Kč/year and school 12 000 Kč/year only. The new copy explains consent, private codes, account requirements and demo payment. No invitation, purchase, membership, email or real pupil workflow attempted. Paid access, full class lifecycle and actual consent collection remain unverified end to end.
- Escape copy in eight locales now describes the time limit as optional. Relaxed mode still displays elapsed time and caps stars. The completion link carries the room back through sign-in. No timer or reward logic changed.

### P2 · scope and accessibility

Checked the official [Cermat change summary](https://prijimacky.cermat.cz/files/files/Specifikace-ve-vazbe-na-nova-RVP-ZV_2026-2027-shrnuti-zmen.pdf), [mathematics](https://prijimacky.cermat.cz/files/files/SPECIFIKACE-POZADAVKU_MAT_2026-2027_final.pdf) and [Czech language and literature](https://prijimacky.cermat.cz/files/files/SPECIFIKACE-POZADAVKU_CJL_2026-2027_final.pdf) for 2026/27. Sections A, B and C cover eight-, six- and four-year tracks. All include reading comprehension. Grade 5 selects data from bar charts. Grade 7 retains fraction operations without GCD/LCM. Grade 9 requires GCD/LCM of two natural numbers and cylinder recognition and net, excluding volume and surface calculations. Added a Czech expandable guide alongside #605. Did not recategorize question banks.

Local 390 px captures show [the legacy fixture before](qa/zs/fractions-before.png), [its richer recommendation after](qa/zs/fractions-after.png) and [keyboard selection in Test 1](qa/zs/test-keyboard.png). The development badge and fictional fixture counts are local. Earlier runs during compilation included a transient script error and a Next router warning. Verify on a production build before release.

### QA results and remaining risks

Final local checks passed with npm test (853), npm run typecheck and npm run test:integration (12). Targeted ESLint on changed TS, TSX and MJS files had no errors and six existing unused z parameter warnings in voxel-evolution-characters.ts. git diff --check passed. No schema, migration, seed, package, workflow, price table or production data changes. Only the three documented QA screenshots were added as binary assets.

All browser checks below used local Chromium with Next development mode, Node 22 and disposable PostgreSQL. No live writes. The initial duplicate read and guest test reload failures were fixed and retested. A guest now restarts from the local rotation and returns focus to the heading. Signed-in restart still waits for the server rotation.

- 20 distinct Playwright cases passed across targeted runs. These cover Czech and German difficulty selection, UTC rollover and focus, failed loads and lost answers, missing ranking, the grade-five hub, scoped lesson links with and without JavaScript, game-group focus and filter returns, mixed test completion and review, and Hvězdárna mode entry.
- Signed-out legacy overview, Test 1 and daily quiz all returned 200 at 320, 390, 768 and 1280 with reduced motion. Document widths matched the viewports. On the rich sample, retry restored focus to the first option. In Spojování a keyboard pick moved focus to the answer list. The observed six answers were 6/10, 7/5, 2/3, 4/5, 7/12 and 7/9. They are distinct. Fill mode now preserves diacritics and place value, so 1,2 differs from 12. It accepts a decimal point or comma. Prescribed fraction forms retain their spelling.
- Local GET checks returned 401 signed out for Teams, Family and holiday plans. A fictional free account got 200 for Teams, 200 with role none for Family and 402 pro-required for holiday plans. No real subscriptions or invitations used.
- JPZ reflow passed at 640 CSS pixels and device scale 2. A separate stress test forcing CSS zoom 2 on the root at 1280 kept the desktop header breakpoint and produced 1808 px document width in the shared header actions. Resolved in the main integration checkpoint below. Native browser zoom, screen readers, non-Chromium engines and deployed performance remain unverified. Czech editorial additions are scoped to Czech. Shared test and escape labels cover all eight locales, but only selected translations were exercised in Chromium.
- The full production corpus, a pre-existing learner history, live migration state and Worker logs were unavailable. The old course ID, its own links and its storage keys remain intact. The optional board fallback does not repair a missing write table. No infrastructure diagnosis or learner impact is inferred.

### Six separate persona walkthroughs

Each scenario used a fresh Chromium context. These are one evaluator’s synthetic rubric scores, not six human participants or independent external ratings. The handoff supplies reference scores without persona names. Scenario order below is an assumption. Do not interpret differences as changes in learning, conversion or retention.

| Scenario | Design /20 | Function /25 | Relevance /20 | Navigation /20 | Access and performance /15 | Total | Reference | Observation and limit |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| New pupil on a narrow phone | 16 | 20 | 16 | 17 | 11 | 80 | 75 | All nine grade shortcuts fit at 320. Only grade five gets a worked daily goal. |
| Keyboard test taker | 17 | 22 | 18 | 17 | 13 | 87 | 77 | Space and ArrowDown moved one radio selection. The fixture has five items per level. |
| Returning practice player | 16 | 20 | 16 | 17 | 11 | 80 | 72 | The toolbar keeps grade, subject and level. A small bank can still mix adjacent difficulties. |
| Parent checking access | 16 | 18 | 18 | 16 | 11 | 79 | 76 | Consent, demo and prices fit at 390. Invitation redemption was not exercised. |
| Teacher previewing a lesson | 16 | 20 | 18 | 17 | 12 | 83 | 78 | Enter revealed the worked solution. The example does not exercise assignment delivery. |
| Entrance-exam applicant | 15 | 18 | 18 | 16 | 9 | 76 | 76 | The three tracks have official references. Forced CSS zoom overflowed the shared header at review time. |

### Main integration checkpoint

The follow-up request authorized a manual merge of `3765137` into `03650af`. The push uses `[skip ci]` to avoid starting production deployment. GitHub reported that [main](https://github.com/lukastmasek-create/umime-skola/actions/runs/51571436616) and [branch](https://github.com/lukastmasek-create/umime-skola/actions/runs/52089739400) jobs could not start because of an account billing lock. No billing or workflow changes.

The non-homepage header now uses the existing menu when zoom reduces the available space. All nine local Chromium header tests passed, including five translated guest layouts, three homepage sizes and keyboard menu access at 200% root CSS zoom. On the Czech JPZ page, document widths matched 832, 1024, 1280, 1440, 1600, 1920, 2250 and 2560 px under that zoom. The original persona scores remain unchanged.

### Main checks and fixes

After merging locally in `237d57f`, the full lint job found 54 errors in 22 files unchanged by the learning branch. Fixed those without changing lint rules. The full run then passed with 340 warnings. Subsequent edits passed targeted ESLint. Node 22 typecheck, 854 unit tests and 12 integration cases passed locally.

- Defer initial reads until React has finished its mount cycle. On the review page, Strict Mode issued two scheduled reads. The retry test now observes one scheduled request while the failed course list is retried separately. Superseded reads are aborted there. A new unit test covers cancellation before a request begins.
- The homepage quiz card unmounts its personal status on logout. The English browser check now uses the full accessible name “Play Daily quiz”. The room retry check scopes its alert to main so it ignores the framework route announcer. The mocked request sequence was GET, GET and POST only after submitting a nickname.
- Profile testing exposed polling of released WebGL programs and repeated React keys in the drawer. Shader warm-up now uses the same synchronous compilation as the shared viewer. Drawer tiles distinguish catalog entries with the same ID. Saved IDs, pricing and unlock definitions are unchanged. The source catalog still contains five shared IDs with different unlock conditions. Entitlement reconciliation remains unverified.

Across development-mode reruns, 32 distinct integration-stage Playwright checks passed. These include the nine header cases, daily quiz status, dashboard reads and claim focus, room lookup, review recovery, empty review actions and profile navigation. The Czech desktop wardrobe check hit a focus timeout under concurrent load. It passed on rerun in 2.8 minutes with a longer local timeout. The development run alone cannot establish CI timing. No changes to repository timeouts.

Final local production build validation used `npm run cf:build` with the isolated database. OpenNext built 692 static pages and generated the Worker bundle. The tool warns that Node.js middleware support is experimental. Nothing was deployed. Against local Next production mode with the repository's Chromium flags and 90-second timeout, 30 of 32 targeted checks passed on the first run. Two translated guest-header checks timed out waiting for registration controls. The tests now wait for the mocked account response before checking those controls. All nine header tests passed on rerun, giving 32 distinct passes. The Czech desktop wardrobe took about 78 seconds, close to the timeout. The full browser suite and hosted Actions run remain unverified. No schema, migration, seed, workflow or billing changes.
