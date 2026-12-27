# ZŠ learning and reliability handoff

Branch `codex/zs-learning-reliability` starts at main `03650af54bcd199eb96b2bf4d8c74c3b9cf57740`. Work in progress. Do not deploy, auto-merge, charge anyone or run write tests against live data.

## Resume here

1. Check out the branch and read `docs/DESIGN_LANGUAGE.md`. Check recent main for overlapping changes, including PRs #602, #605 and #606. Keep the homepage layout, pixel scenes, Onest elsewhere, saved links, course IDs, filters, progress and game selection.
2. Use Node 22, `npm ci`, isolated local PostgreSQL and fictional accounts. Only seed from reviewed existing content. Use `npm test`, `npm run typecheck`, targeted lint, integration and Playwright checks. Review the diff for unexpected data and migration changes.
3. Work down the checklist. Update this document with evidence and outstanding risks in each checkpoint. Keep synthetic QA separate from actual learner outcomes.

## Evidence so far

On 2026-12-27 at 09:15 UTC a signed-out GET to https://ucimesehrou.org/cs/denni-kviz returned HTTP 200, but GET https://ucimesehrou.org/api/denni-kviz returned HTTP 503 with `{"error":"unavailable"}`. Trace the failing path before changing rewards. No production writes.

## Remaining work

- [ ] P0. Diagnose daily quiz. Test load, failure, retry, approved fallback, duplicate claims and UTC day boundary (existing contract).
- [ ] P0. Compare `/cs/kurzy/zakladni/zlomky?predmet=matematika&trida=5` and `mat-zlomky-pocitani`. Route to rich content without losing legacy progress. Disable empty levels.
- [ ] P0. Validate comparison context, equivalent fractions, randomized round sizes, small pools, answer formats, test instructions and selection semantics.
- [ ] P1. Shorten grade-first entry and recommend a real ZŠ lesson, practice and test. Preserve full game list, tests, Hvězdárna and context on game change.
- [ ] P1. Hints, explanations, retry, stable feedback, safe guest previews and accurate untimed escape rooms.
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

Local authenticated Playwright request run with a fictional pupil and ten correct answers at difficulty 1 returned 30 XP, 50 points, one result and ten point transactions. A duplicate start returned 409, a null choice 400, simultaneous final claims 200 and 409. Reloaded the completed result at 320, 390, 768 and 1280 with reduced motion and keyboard Tab. No document overflow. Unit cases cover failed board reads and UTC reset through both Czech clock changes. The first development browser run exposed a duplicate effect read during Strict Mode remount. Recheck retry and countdown after suppressing the discarded read.

### P0 · content and routes

Keep the legacy URL and progress available. Its first recommendation opens the verified richer course with validated filters. Practice and tests use separate eligibility checks. Exact rational keys keep equivalent labels out of the same matching, memory and bingo round. Choice-dependent Czech comparisons retain their options in standalone prompts. Coverage includes 100 randomized selections and the four-pair threshold. This does not certify every prompt or every representation in the corpus. No question data rewritten.

The initial unit run exposed a nested translation test and cyclic avatar initialization on Node 22. Isolated fix 7bbec7f passed all five targeted tests without changing art or character IDs.
