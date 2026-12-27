# ZŠ learning and reliability handoff

Branch `codex/zs-learning-reliability` starts at main `03650af54bcd199eb96b2bf4d8c74c3b9cf57740`. Work in progress. Do not deploy, auto-merge, charge anyone or run write tests against live data.

## Resume here

1. Check out the branch and read `docs/DESIGN_LANGUAGE.md`. Check recent main for overlapping changes, including PRs #602, #605 and #606. Keep the homepage layout, pixel scenes, Onest elsewhere, saved links, course IDs, filters, progress and game selection.
2. Use Node 22, `npm ci`, isolated local PostgreSQL and fictional accounts. Only seed from reviewed existing content. Use `npm test`, `npm run typecheck`, targeted lint, integration and Playwright checks. Review the diff for unexpected data and migration changes.
3. Work down the checklist. Update this document with evidence and outstanding risks in each checkpoint. Keep synthetic QA separate from actual learner outcomes.

## Evidence so far

On 2026-12-27 at 09:15 UTC a signed-out GET to https://ucimesehrou.org/cs/denni-kviz returned HTTP 200, but GET https://ucimesehrou.org/api/denni-kviz returned HTTP 503 with `{"error":"unavailable"}`. Trace the failing path before changing rewards. No production writes.

## Remaining work

- [ ] P0. Diagnose daily quiz. Test load, failure, retry, approved fallback, duplicate claims and Prague day boundary.
- [ ] P0. Compare `/cs/kurzy/zakladni/zlomky?predmet=matematika&trida=5` and `mat-zlomky-pocitani`. Route to rich content without losing legacy progress. Disable empty levels.
- [ ] P0. Validate comparison context, equivalent fractions, randomized round sizes, small pools, answer formats, test instructions and selection semantics.
- [ ] P1. Shorten grade-first entry and recommend a real ZŠ lesson, practice and test. Preserve full game list, tests, Hvězdárna and context on game change.
- [ ] P1. Hints, explanations, retry, stable feedback, safe guest previews and accurate untimed escape rooms.
- [ ] P1. Align pupil, parent and teacher intent, pricing, demo status, safety, consent and actual feature gates. Add fictional classroom flow with real question previews and safe sign-in returns.
- [ ] P2. Quiet reading and feedback, accessible focus and controls. Show daily goal, review and continuation. Verify 5/7/9 JPZ against official Cermat documents before changing scope.
- [ ] QA. Capture before/after, run signed-out and isolated account journeys at 320, 390, tablet, desktop, zoom, keyboard and reduced motion. Check translations, errors and question integrity. Document any unverified gates.
- [ ] Six independent persona reviews. Score design /20, function /25, relevance /20, navigation /20 and accessibility/performance /15. Reference scores in order are 75, 77, 72, 76, 78 and 76. No inferred conversion or retention gains.
