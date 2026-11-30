# Homepage redesign review

## Status

Implemented on `design/continuous-pixel-world`, in [PR #225](https://github.com/lukastmasek-create/umime-skola/pull/225). The branch incorporates main through `051dcad`, including its dashboard interaction refinements and guest-accessible game PIN entry. The subsequent merge was requested by the user; no separate production deployment command was performed.

The implementation and original artwork are committed. **Final responsive browser verification, screenshots, and performance measurements are incomplete because the available browser and CI execution paths are blocked.** This document distinguishes implemented behavior, checks that actually ran, and checks prepared for a working browser environment.

## Assessment and direction

The current application is Next.js 16 App Router with React 19, TypeScript, Tailwind 4, NextAuth, Prisma/PostgreSQL, and Cloudflare/OpenNext. The homepage already used the `home-world` components, real account summaries, real overview data, and public statistics. Its learning and game engines remain in their existing routes. Older `HomeLobby` code is no longer the homepage.

Direct inspection of `https://ucimesehrou.org/cs` returned HTTP 403 in this environment. Current implementation findings therefore come from the repository and a local development preview, rather than a claimed inspection of the production UI.

The chosen direction is **The lantern river**: one dusk landscape running from a distant castle and waterfall through mossy forest and an old stone bridge to a quiet lantern lake. Cream typography and warm gold actions sit on readable navy surfaces. The existing Atom robot and kitten remain native SVG characters, separate from the scenery.

## What changed

### A continuous landscape

`HomeWorldBackdrop` renders one continuous generated painting across the shared homepage/footer stage. This avoids joins between independently cropped background plates. The image retains its aspect ratio with `object-fit: cover`; it is never stretched separately along one axis.

The purpose-built mobile composition is selected below 1024px. It brings the castle, waterfall, bridge, and pier inward. The mobile image and the effect coordinate map both align at 60%; the desktop versions align at 50%. The scene map uses the source image's actual dimensions and the stage's cover geometry, recalculated on load and resize.

The three framed discovery images are crops from the same world. They do not form the page background. The footer's separate global artwork is suppressed only on the redesigned homepage. Other routes keep their normal footer surfaces.

### Learning and navigation

- The hero prioritizes the real course catalog, with the direct group-game PIN entry as the secondary action, including for guests. Sign-in, registration and the signed-in overview remain available in the header and dashboard.
- Five learning cards link to Základní škola, Střední škola, Přijímačky, Maturita, and Šablony cvičení.
- Eleven subject cards preserve their subject query parameters and course-list hash.
- The discovery carousel retains real permanent-games, escape-room, and group-play destinations.
- Desktop navigation switches to its compact layout below 1360px, rather than wrapping labels.
- Course and language dropdowns support keyboard navigation and Escape focus restoration.
- Language links preserve query parameters and hashes in their actual hrefs, including opening a link in another tab.
- Header controls and the added primary interactions target 44px or larger touch areas.
- Both carousels support keyboard navigation and clear boundary or selection states. Inactive discovery slides are inert. Discovery autoplay pauses while offscreen, in a hidden tab, or hovered; focus or manual selection stops it until Play is selected.

### Honest account and statistics states

The homepage continues to use `useAccount()` (`/api/profil?summary=1`), `/api/domov-prehled`, and `/api/statistiky`. It introduces no substitute account, course, purchase, or progress service.

Signed-out users receive a useful explanation and sign-in/register links returning to the overview. They do not see invented levels, progress, streaks, or empty statistic tiles. Authenticated users retain real account and overview values when available. Degraded profile data is not rendered as genuine progress. Overview results are associated with the current account and request attempt to prevent stale personal data from appearing after an account change.

Statistics accept nonnegative safe integers from the real API. Missing values use an unavailable mark and a retry message. Requests have abort/timeout cleanup; retrying does not fabricate a successful response. The existing count of supported game worlds remains supplied by the existing statistics API.

### Motion

Independent details animate over a stationary master painting: flowing waterfall accents, drifting clouds and forest mist, canopy sway, hanging lantern movement and glow, fireflies, lake reflections and ripples, and small window/star highlights. Atom has idle movement, blinking, antenna light, a short greeting wave, and a kitten tail animation. Section entrances and tactile controls provide restrained interaction feedback.

There is no per-frame React rendering or whole-background floating effect. Intersection observers pause offscreen motion; page visibility pauses hidden-tab movement. Constrained devices use fewer particles. Observers, event listeners, and timers have cleanup paths.

The localized motion control uses the site's existing persistent `motion` preference. Operating-system reduced motion produces a static experience and disables the control with an explanatory accessible label. Essential HTML content and navigation do not depend on animation. The localized homepage uses native scrolling instead of the site's Lenis enhancement.

## Original artwork and provenance

The image-generation tool was actually used: **four original generations and one targeted cutout cleanup edit**. Four approved source PNGs are archived outside `public/`; 16 optimized WebPs are integrated or retained as responsive alternatives.

| Deliverable | Location |
| --- | --- |
| Art bible, generation IDs, composition, alpha inspection, and integration rationale | [HOMEPAGE_ART.md](HOMEPAGE_ART.md) |
| Exact generation prompts and reference relationships | [homepage-art-prompts.json](homepage-art-prompts.json) |
| Dimensions, exact byte counts, SHA-256 hashes, alpha ranges, and source crop mappings | [asset-inventory.json](../public/home/journey/asset-inventory.json) |
| Four approved original PNGs | `docs/art-sources/homepage/` |
| Production WebP assets | `public/home/journey/` |

The complete 16-file WebP collection is 3,009,462 bytes; this is **not a measured page transfer size**. The selected desktop master is 536,746 bytes, and the mobile master is 502,422 bytes. All seven foreground/atmosphere overlays retain true alpha. Archival PNGs are not served as page assets. Prepared 390/540px derivatives are not live srcset candidates because a tall cover container paints a substantially wider image than the phone viewport; using viewport width alone would undersample the mural.

Every generated original and production crop/cutout was visually inspected. A separate image-generation edit cleaned bright fringe pixels from the foreground atlas. The master has a single continuous river and no baked-in lettering or interface controls. Asset inspection does not establish that every responsive browser crop is correct.

## Checks that ran

| Check | Observed result |
| --- | --- |
| `npm run typecheck` | Passed after incorporating the current main branch; the final mascot visibility refinement also passed targeted TypeScript compilation and the production build's full TypeScript check |
| `npm test` | **634 passed, 0 failed** |
| `npm run lint` | **0 errors, 293 warnings** in the existing repository; modified TypeScript also passed targeted lint |
| `npm run cf:build` | Passed; Next.js generated 660 static pages and OpenNext generated `.open-next/worker.js` |
| `git diff --check` | Passed |
| Artifact transfer | Each uploaded blob and the resulting Git tree were checked against the local Git hashes |
| Independent code review | No additional material blockers in shared navigation/footer/layout, route preservation, or cleanup paths |
| Local development browser | Desktop preview was inspected at the available approximately 1363px width; basic carousel, keyboard, locale-link, cookie, and course-route checks were observed during implementation |

The production build logged database connection failures while attempting optional sitemap queries, then completed successfully. That is not evidence that database-backed user journeys work without configuration. The workspace used Node 24; the repository and CI target Node 22. No dependency was added.

An existing CSS-module print rule in `FeatureStudio.module.css` used an unscoped `body` selector and prevented the production build. It is now scoped through the module root while retaining the print intent. Footer/fullscreen-town selectors were updated for the shared stage wrapper.

## Browser and CI blockers

The first local Playwright invocation could not launch any browser: `/usr/bin/chromium` points to a missing executable. Installing the official Playwright headless browser returned HTTP 403 from the workspace network. **None of those 14 failures represents an application assertion failure; the tests never reached the page.** They also cannot be counted as passes.

The cloud preview later stopped responding (`ERR_CONNECTION_REFUSED`). Its error page could not be inspected/reported because the browser authority policy rejects the internal error-page protocol. No indirect browser-control workaround was used. A responsive iframe harness attempted earlier was also blocked. No final five-width screenshot set was produced, and intermediate screenshots are not presented as final evidence.

[GitHub Actions run 46509755063](https://github.com/lukastmasek-create/umime-skola/actions/runs/46509755063) and [the run after incorporating current main, 46510234242](https://github.com/lukastmasek-create/umime-skola/actions/runs/46510234242), failed before executing workflow steps. The connector returned empty step lists and no available job log. The exact runner-level reason could not be retrieved through the available tools. Neither run executed browser or PostgreSQL tests. The repository's Supabase integration also reported that automatic preview branches are disabled; that setting was not changed.

## Prepared browser verification

`tests/browser/home-world.spec.mjs` replaces the obsolete `home-lobby` suite. It contains **14 cases** and passes syntax, test discovery, and targeted lint checks. In a working test environment it checks:

- 360, 390, 768, 1024, and 1440px viewports at 900px height with reduced motion enabled, including header control edges/targets, selected layout container edges, correct artwork source, loaded image, backdrop stage coverage, hero screenshots, and full-page screenshots.
- Actual guest/statistics responses plus injected statistics failure and retry.
- Five course destination headings, footer hrefs, and cookie-dialog Escape/focus behavior.
- Mobile/desktop menu keyboard handling and Czech-to-English query/hash preservation.
- Subject/discovery carousel controls and real game-catalog destinations.
- Global motion preference, offscreen animation pause, mascot greeting, and system reduced motion.
- One cold-context local-production performance observation.

The CI workflow now retains browser artifacts on successful runs as well as failures. Once the runner is available, the existing workflow provisions PostgreSQL 17, applies migrations, runs integration tests, builds OpenNext, and runs all browser suites.

## Performance status

**No completed LCP, CLS, or INP measurement is available for this revision.** No claim is made that the 2.5s LCP, 200ms INP, or 0.1 CLS targets have been met.

The prepared test writes `homepage-performance.json`. It records LCP, CLS using the largest 1-second-gap/5-second session, and maximum observed Event Timing duration for Menu, Escape, mascot greeting, and the primary course action. The latter is explicitly an **INP proxy**, not field INP. Conditions are one fresh Chromium context, 1440 × 900 viewport, local production server, real configured APIs, and no CPU or network throttling. Server/OS caches are not controlled. No arbitrary threshold makes the test pass or fail.

Image sizes, CSS animations, limited particles, offscreen pausing, and the absence of per-frame rendering are implementation choices; they are not substitutes for measurement on representative devices and production traffic.

## Remaining journey coverage

The existing real-database smoke suite covers credentials sign-in, a daily quiz with 10/10 completion and a saved result, live multiplayer participation and persisted rewards, and mutation protections. Those tests were **not executed successfully in this session** because the local database/browser and CI runner were unavailable.

Existing dashboard-detail browser tests use mocked profile/overview/reward data. They are interface regression tests, not evidence of real authentication or reward persistence. A course page's matching heading is also not proof of a populated course or completed lesson.

For full release verification, complete the five-width visual review, observe the final animation timing, and run the real-database suite. Additional manual coverage remains for ordinary course completion/replay/resume, every permanent game and escape room, populated search and subject filtering, community workflows, registration and email behavior, authenticated homepage retry/account changes, shop/payment flows, footer destination content, cookie-choice persistence, and full screen-reader/contrast review. These services and learning engines were preserved; this redesign does not claim that all of them were newly verified end to end.

Production deployment remains a separate decision after review and successful verification.
