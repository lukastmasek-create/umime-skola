# Site design reference

## Readability baseline (2026-12-02)

Use Onest for body copy, form labels, and dense controls. Use the playful display fonts for headings and prominent navigation, with more room between letters and a thin black outline behind light lettering on dark surfaces. The classic setting uses Onest throughout. The smallest UI tier is 1rem (17px at the default setting and 16px with the smaller preset). Use the shared type tiers so the larger preset also scales labels, inputs, and help text. Let translated labels wrap and avoid fixed heights on controls that can span two lines.

Use light text over dark panels and dark text on sufficiently bright fills. Actions retain their original solid colors or gradients, with labels chosen for contrast. Use separate tokens for colored text and solid fills, including custom user accents, so legibility does not depend on the selected hue. Place essential chart and diagram information in readable HTML when the graphic scales down.

## PRO tariff comparison (2026-12-01)

The expandable “Porovnat tarify” in `PaymentDemo.tsx` uses scoped `.ps-comparison` styles in `pro-storefront.css`: opaque navy surfaces in both themes, readable light Onest text, stepped cyan neon edging and distinct vertical dividers between Individual, Family and School. Keep selected-column tint restrained, with a localized selected badge. Benefits use separate list items, and the table scrolls within its keyboard-focusable region on narrow screens. Preserve pricing, billing switches and selection behavior.

User-approved visual direction, 2026-11-30: keep the generated 16-bit medieval pixel scenes, but integrate their cards with the overall website: navy panels, cream Onest labels, yellow/coral/blue/mint accents, compact spacing and raised accent-colored actions. No tape. The previous standalone parchment-and-wood treatment was replaced at the user's request.

## Established visual system

The site combines a dark navy arcade/forest world with warm illustrated stationery. Pixel details belong in navigation, scenery, HUDs and small accents; promotional cards can use rounded, hand-cut paper shapes. Avoid treating every surface as a neon game cartridge.

- Shared theme: globals.css supplies dark/light tokens, cream foreground, violet brand, yellow/coral/blue/mint accents. Respect theme and font settings.
- Typography: use Pangolin for the homepage headline, Pixelify Sans for prominent navigation and display headings, Jersey 10 for arcade accents, and Onest for body copy and supporting controls. Give labels room to wrap and use clear text colors on opaque controls. The locale layout owns font loading and language coverage.
- Navigation: site-chrome.css, chrome-pixel.css and the shared header/footer components establish compact raised controls, dark ink shadows, and clear focus states.
- Header widths: the right-hand action group must fit from 360px without horizontal scroll (note `html { overflow-x: clip }` hides overflow from `scrollWidth`; measure element `right` edges). Below `md` the shop, account level and language flag/chevron collapse to icons with aria-labels; the full logo appears from `lg`, the Menu text from `xl`, the login text from 480px. Header controls keep 44×44px hit areas (global `button { min-width: 0 }` overrides Tailwind `min-w-*`, so chrome-pixel.css sets it).
- Homepage: the active page is `.uh-home`, composed by `src/components/home-world/*`. `HomeWorldBackdrop` and `backdrop.css` place one continuous generated journey behind the homepage and its footer inside the shared `.site-stage`. `home-pixel.css`, `.home-px`, and `HomeForestBackdrop` describe the earlier homepage and are not the active backdrop. Keep homepage overrides scoped; preserve the other learning routes' surfaces.
- Courses: taxonomy and localized dictionaries drive subject colors and Icon illustrations. Preserve readable controls and search rather than copying decorative promo layouts into learning exercises.
- Shop: category-style cards already reuse yellow, coral and blue accents, illustrations and slight tilts. Reuse the existing visual family.

## Advent calendar (2026-12-03)

`AdventCalendar.tsx` and `src/app/[locale]/home-advent.css` render a logged-in-only section on the homepage between "Keep learning" and the daily quiz card. It shows from 1 to 26 December (Prague time) and renders nothing otherwise. Reuse the stepped `.home-main-frame` with a red-gold-green edge, a navy-to-pine fill, a pine garland with twinkling bulbs, pixel snowfall and a snow drift along the bottom edge. 24 doors in five rotating colours (the 24th is gold) swing open around the left edge onto a warm lit room with a pixel-art prize and the point amount. Today's door pulses and wobbles, earlier unopened doors carry a gold spark and can be opened late, future doors are dimmed with a lock. Pixel sprites are drawn as crisp SVG from character grids in the component. Respect `prefers-reduced-motion` and `data-motion="off"`. Rewards live in `src/lib/advent.ts` (`ADVENT_REWARDS`); an opened door is the `XpEvent` with source `advent:<year>:<day>`, so there is no table.

## Homepage game lobby

`HomeLobby.tsx` and `home-lobby-fantasy.css` own this section. Keep the cards separate from historical `.lobby-card` styles: the old broad card selectors caused text, controls and countdown overlaps. The new `.fantasy-*` classes are scoped to the lobby.

Each of ten unique destinations has its own optimized scene at `public/home/lobby/<key>-scene-v1.webp`. See `docs/LOBBY_ART.md` for generation provenance. Art is decorative, text-free and separate from localized DOM text and working links. The four core games plus daily quiz, escape rooms, review, leaderboards, group play and shop all share one card component. Preserve every destination and locale prefix.

Use navy panels from the homepage palette, readable cream titles and muted light descriptions, a narrow game-colored accent edge and raised colored link actions. Keep the pixel scenes crisp. Use Pixelify Sans titles and Onest body copy and restrained panel corners; do not turn titles into wooden plaques or descriptions into bordered parchment boxes. Each card is one accessible link with a visual action; never nest controls. Keep descriptions, countdowns and actions in normal document flow. Do not bake labels into images, add tape, reintroduce tiny repeated stickers, or use a single shared button for the section.

The site's existing category and shop cards keep their established stationery treatment; this approval changes the game lobby only.

## Site footer

`src/app/site-footer.css` owns the global footer (`.site-footer.uh-footer` in the locale layout). Dark navy band with a thin violet-to-amber top line; brand column (logo + tagline), divider, then link columns (O nás, Podmínky, Sociální sítě) in Pixelify headings and Onest links, cream/muted text with gold hover. The campfire scene `public/home/ucime/footer-*.webp` sits behind the right side on wide screens (faded into navy toward the links) and full-width below the links on smaller screens. Only list real social accounts (Instagram, e-mail).

On the homepage only, `home-world/backdrop.css` integrates that same footer content into the final lake scene of the continuous journey. The locale layout's `.site-stage` wraps both `main.world` and the footer; the homepage mural resolves against this shared stage. The homepage hides the separate campfire art and colored top rule, and uses a dark translucent footer surface to retain readable links without introducing a hard landscape boundary. Other routes keep the global footer treatment above. Preserve fullscreen town selectors for the nested footer.

## Motion and responsive behavior

Use restrained pixel motes, gentle hover lift and short tab transitions. Honor both prefers-reduced-motion and data-motion="off". Preserve real links, keyboard focus, localized copy and the daily countdown. Test two-column phone layouts at 360/390px and a single column below 360px. Keep corner fittings and shadows visible; avoid overflow clipping and text/sticker collisions.

The current homepage adds a richer, coordinated environmental layer: drifting clouds and mist, flowing waterfall accents, reflections and ripples, bounded fireflies, small canopy and lantern movements, window lights, and native mascot reactions. The painting itself remains stationary. The homepage uses native browser wheel, touch, and keyboard scrolling. Keep hover/press feedback and one-time section entrances short, and leave essential content visible before enhancements run. `HomeWorldMotion` persists the site's `data-motion="off"` preference; the operating system's reduced-motion preference also stops animation and leaves that control disabled with an explanatory accessible label. `HomeWorldEffects` pauses offscreen zones and hidden-tab effects, reduces particles on constrained devices, and cleans up its observers/listeners. Existing `OffscreenPause` also pauses the hero. Persistent motion must remain separate from text and primary controls.

Native scrolling and scrollbars apply across the shared layout. The gold progress line under the sticky header marks position within the current page and hides when either reduced-motion preference is active. Below-fold entrances keep copy readable and yield to focus. Shared pixel brackets inside illustrated destination cards respond to mouse hover, keyboard focus and press. Both motion preferences make the brackets immediate and preserve the ordinary focus indicator. Games and lesson controls keep their own feedback.

On the forest homepage, stagger the hero and dashboard entry, send a short wave of fireflies through the scenery, and give the raised actions a passing sheen. The game lobby staggers illustrated cards on category changes, lifts them on pointer hover and zooms their artwork on hover or keyboard focus.

## Maintenance

Before changing design, inspect the current components and cascade; globals.css contains historical overrides. Prefer reusing shared illustrations over new art families. Verify the rendered result, especially long localized labels and small screens. This is a source-based review of shared styles, homepage, shop and course structures, not a claim that every route has been visually audited. Update this reference when the user changes the direction.

## Personal dashboard (/prehled)

`src/components/dashboard/` owns the signed-in overview, scoped under `.dash` in `dashboard.css`. It sits under the real site header (no second logo or header); the sidebar continues the header's navy bands and sticks below it using `--dash-top`, measured from `.site-header`. Below 1024px the sidebar becomes a collapsible menu button with `aria-expanded`.

The desktop sidebar spans 256–288px when open. A chevron halfway down its outer edge sits in a rounded navy tab that joins the sidebar and stays reachable when it closes to a narrow strip. The main dashboard widens as the sidebar closes, and the width, link fade and chevron rotation follow both motion settings. The generated 16-bit pixel-art star field and ringed planet from `public/home/overview/planet-sidebar-pixel.webp` sit behind solid navy links. On phones the artwork appears inside the expanded menu.

- Scope: Přehled, Kurzy, Hry, Žebříčky, Mazlíčci, Inventář, Úspěchy, Přátelé, Obchod. Laboratoř, 3D encyklopedie, Mapa světa and Simulace are intentionally absent from the dashboard only.
- Art: `DashHeroScene` (hand-drawn SVG pixel night scene, calm dark left side for the welcome text) and `DashSprites` (16×16 pixel stickers with an automatic ink outline). The lantern-lit village in `public/home/overview/night-village/` ties together the destination cards, pet panel and recommendations. A responsive moonlit village landscape sits behind the dashboard, with a drifting sky on its own CSS layer. Voxy carries books across the welcome scene while a cat crosses the path. The scene pauses offscreen and follows both system and site motion settings. `DashHeroScene` also carries soft radial glows, aurora, constellations, fog, a windmill village, castle, camp and stream detail built from half-pixel SVG rects, and `DashScene` (a 2x-resolution canvas with stars, shooting stars, embers, fireflies, bats, rising letters/numbers, XP coins and bokeh) sits over it, keeping the left text column calm.
- Cards: Kurzy and Hry share the full width of the first row or stack at narrow widths, for guests and signed-in users alike. Their quick links are siblings of the card link. Six smaller destination cards fill 2/3/6 columns depending on container width so no grid cell stays empty.
- Theme: like the game lobby, the dashboard is an illustrated night scene with a fixed navy palette in both light and dark themes; it still honours font-size and motion settings.
- Data: only real values from `/api/profil?summary=1`, `/api/denni-vyzvy` and `/api/prehled`. Missing data shows nothing or an honest empty state, never placeholder numbers.

## Homepage world layout (2026-11-30)

The current redesign develops the homepage into a continuous dusk river journey: a mountain castle and waterfall, a forest creek and old bridge, then a lantern-lit lake. `src/app/[locale]/page.tsx` composes `src/components/home-world/*` inside `.uh-home`: hero and learning shortcuts, five course entry points, dashboard panel, subject carousel, "Objevuj nové světy" discovery carousel, and live statistics. The former teachers, about, and FAQ sections remain on `/o-nas`.

`HomeWorldBackdrop` renders one original 724 × 2172 master across the shared homepage/footer `.site-stage`, with uniform `object-fit: cover` scaling. The alternate mobile/tablet composition is selected below 1024px and keeps important landmarks farther inward. Production WebPs live in `public/home/journey/`; approved PNG sources live outside the public directory in `docs/art-sources/homepage/`. The discovery carousel uses three crops from the same master. The previous `public/home/ucime/` hero and stacked glade/meadow/lake scenes are not the active homepage environment. See `docs/HOMEPAGE_ART.md` for the art bible, exact generation provenance, crop geometry, and asset inventory.

`HomeWorldMascot` uses the native `RobotRunner` and `CatRunner` SVG geometry from `HomeSceneRunners.tsx`. Voxy and the kitten are separate from the painting, allowing anchored idle movement, blinking, a brief wave, and a localized accessible greeting. Do not replace them with a flattened robot background. `base.css` owns the scoped navy/indigo palette, cream text, warm accent actions, stepped-corner `.uh-frame`, carousel controls, focus states, and reduced-motion rules. Each section retains its own CSS file; `PixelGlyph` supplies the subject/action SVG grids. Maintain readable Onest supporting text and selective pixel heading accents.

The homepage dashboard reads the shared account summary from `/api/profil?summary=1` through `useAccount`, and signed-in streak/completed-course/badge counts from `/api/domov-prehled`. Its signed-out state explains saved progress and provides localized sign-in and registration links with the existing `next` destination; it shows no pretend progress. Pending data has loading states. Unavailable/degraded signed-in data has an honest unavailable state and retry action, and a prior account's overview must not appear for a newly selected account. Statistics come from `/api/statistiky`; valid returned counts are formatted for the locale, while missing/invalid values display an accessible unavailable marker and retry feedback. Never invent users, progress, badges, or completion counts.

Keep the backdrop and overlay coordinates synchronized with the same cover scaling and mobile/tablet breakpoint. The homepage disables the global `.sm-page` main translation so it cannot temporarily change the backdrop's containing block. Decorative media stays hidden from assistive technology; the robot button, pause controls, carousel controls, and all course destinations remain real accessible controls. This reference records implementation decisions; viewport, interaction, backend, and performance verification results belong in the separate implementation report.

### Overview spacing and interactions (2026-11-30)

Global class-substring card/panel radius rules exclude dashboard descendants so they cannot round text containers or override nested corners. Dashboard panels share a 16px outer radius and 14–20px responsive interior spacing. Flush scene corners subtract the enclosing border; inset recommendation thumbnails use a smaller 3px radius. Card text and rewards wrap in normal flow, and quick links have 44px touch targets. The sidebar ends with the localized Settings link (Nastavení), using the existing settings route. Short entrance and pressed states respect both motion preferences. Preserve the existing pixel scenes.

Overview card refinements (2026-11-30): keep the dashboard grid and all pixel scenes. Large card copy uses a vertical title/description/action stack rather than stretched flex rows. Destination arrows stay aligned at the lower end of each card when a badge wraps. Daily tasks and weekly goals use compact rows, with space for progress below the task name and rewards at the end of the row. At narrow widths the panels stack and rewards can move below the task details. Progress tiles link to the profile overview, challenges or leaderboard. Activity bars are keyboard-operable day selectors showing daily XP. The Activity, daily and weekly task, pet and profile panels stretch their primary links to the panel edges and keep their separate buttons operable.

Dashboard interaction refinements. Cards, linked panels and controls gain depth through a brief transition to brighter inset edges and short exterior shadows on fine-pointer hover and keyboard focus. Pressing a control shortens the exterior shadow and deepens the inset edge. Match the homepage dashboard button’s 150ms stepped movement. The entire card, linked panel or control rises 2px on hover or focus and sinks 2px on press, following the shadow. Destination arrows nudge 3px toward the link on hover or focus. Pointer targets stay under the cursor and sidebar controls retain visible borders. Both motion preferences suppress the movement and make shadow feedback immediate. The dashboard uses native scrolling and limits hero canvas updates to about 30 frames per second while visible. Dashboard columns respond to the main content width, with roomier destination cards and panels that adapt their chart and statistics to their own width.

Destination badges scale their text to card width and use compact padding. The achievements badge shows the completion count, with the full localized status retained in its accessible label and tooltip.

### Header and homepage dashboard corners (2026-12-01)

The header underline repeats the logo block face colors in reading order: blue `#3248f0`, red `#ff5a3c`, yellow `#ffc933`, green `#17a864`, at full opacity. Homepage dashboard descendants (`.uh-dash`) are excluded from legacy class-substring card, panel and tile radius rules. Keep the existing stepped outer frame, 4px inset panel corners and 3px level/tile corners defined in `home-world/dashboard.css`; text-only guest card wrappers have no artificial rounded surface.

### Primary-school course controls (2026-12-01)

`kurzy/[category]/catalog-controls.css` scopes the primary-school grade and mobile subject filters to `.course-catalog[data-category="zakladni"]`. Use bordered raised controls, readable Onest labels, a gold selected state with `aria-current`, a free-flowing wrapping row of label-sized grade controls, and subject icons/counts on phones. Course-list actions use the same gold accent. Preserve filter URLs, locale prefixes, island navigation and existing course data; respect theme and motion preferences.

Primary-school refinement: avoid a table-like filter grid on both phones and desktop. Keep filter labels at 1rem and allow wrapping without shrinking. Apply stepped pixel corners only to main `.course-paper` cards, with a matching inset surface and subject accent edge; preserve normal rounded filter controls. Course titles/descriptions stay in document flow, and grade badges wrap below titles when space is limited.

Primary-school search: the search uses an unfilled outer container and a stepped yellow field border, 16–24px responsive padding, a visible wrapping Onest label and a full-width inset search field at 1rem. Keep a clear keyboard focus state. This variant applies only to Základní škola; other categories keep their existing search, and the small grade/subject filters stay rounded. Search queries remain single-line, with the full prompt available in the wrapping label.

### Homepage primary actions (2026-12-01)

Keep the first two hero actions yellow and purple: warm amber/yellow with dark copy for exploring, rich violet with cream copy for joining. Use subtle raised gradients, visible contrasting borders, Onest labels at 1.0625rem and supporting copy at .875rem. The two desktop actions share equal-width columns, stack below 768px, and grow vertically with translated text. Keep icons from shrinking and allow the copy to wrap without truncation. Preserve destinations and both motion preferences.

### Homepage shortcuts (2026-12-01)

The four hero shortcuts use raised navy panels with a restrained destination-colored top edge, inset pixel-icon tile, readable 1rem Onest label and decorative arrow. Keep them secondary to the yellow/purple primary actions. Use four columns on desktop, two below 1024px, and one below 360px. On phones the icon and label form a vertical stack; short rows return below 360px. Preserve real destinations, translated link names, visible focus states and motion preferences.

## Reference homepage direction (2026-12-01, supersedes journey layout above)

The user supplied a compact three-panel pixel-art reference and requested implementation. The active `.reference-home` now uses an ink-blue canvas, stepped illustrated subject cartridges, two-column school-path cards, raised gold actions, and a compact dashboard/statistics column. `reference.css` scopes this direction and adapts the reference's three sequential mobile sections into three columns on wide screens. `HomeWorldBackdrop` is no longer mounted here; the earlier journey assets remain available for other uses and reversal. The hero uses generated robot/cat artwork with a live accessible greeting target. The subject section is a six-card grid, with all additional subjects available from its all-courses link. The discovery carousel, real API data, translated labels, shared navigation, privacy controls, and footer links remain. See `REFERENCE_HOMEPAGE.md` for art provenance and rollback instructions.

## Homepage card removal (2026-12-01)

The active homepage currently mounts the `.home-px` forest composition in `app/[locale]/page.tsx`. At the user’s request, it no longer mounts `HeroShowcase` (floating progress, safety, subjects, class and connected game icons), the small promotional badges, `HomeProgress`, or `HomeMarquee`. Keep the hero text/actions, full-page scenery, daily quiz and game lobby. Remove those sections from the page composition rather than hiding their cards or leaving reserved empty wrappers.

Homepage headline and dashboard entry (2026-12-01): `home-hero-entry.css` uses the already loaded Pangolin hero font for the main headline, with balanced responsive wrapping and smooth glyph rendering. Beneath the primary actions, one compact navy card with stepped gold edging introduces the dashboard and links directly to the localized `/prehled` route. Use Onest copy and a raised yellow button, stack the button full-width on phones, and keep the card available to guests and signed-in users without invented progress statistics. The removed showcase and scrolling subject chips stay removed.

### Active forest hero readability (2026-12-01)

The active `.home-px` hero uses Pangolin with cream and gold lettering, open spacing, and a thin black outline. Keep the scenic background, adding a quiet navy shade behind the copy for contrast. `home-hero-entry.css` owns the centered responsive measure, 16–18px supporting copy, and equal-width yellow/violet primary actions with 17px wrapping labels; stack actions below 640px. Retain the dashboard entry below the actions. These scoped controls use their own classes so legacy pixel button rules and magnetic cursor movement cannot distort the labels or hit targets.

### Unified forest homepage (2026-12-01)

The active `.home-px` forest homepage keeps its existing background and all destinations. `home-unified.css`, imported after the historical homepage styles, gives the dashboard entry, personal quiz status and game cards one two-layer stepped frame with a 12px/6px cut. Match the dashboard's fixed navy `#102940` / `#0c2036`, cream `#fff2d4`, muted `#b4c0d6`, gold, violet, mint, sky and coral palette. Use outlined Pixelify Sans for the game-section heading and card titles, and Onest for the action labels. Keep mobile game titles at 1.375rem and let translated labels wrap. Main actions remain raised yellow and violet; the dashboard entry is a quieter navy secondary action.

`HomeLobby.tsx` now uses scoped `.home-game-*` / `.home-destination-*` classes instead of the legacy gradient-card selectors. Existing text-free scenes in `/home/lobby/` illustrate all ten destinations. All three tabs, four persistent shortcuts, locale prefixes, local-midnight countdown, personal daily-quiz status and real links remain. Cards are single links with decorative action labels, not nested buttons. Tab panels support Arrow Left/Right, Home and End with roving keyboard focus. A gold line moves to the selected tab as the newly selected cards make a short entrance. Four desktop columns become two below 768px and one below 360px. Text stays in normal flow and wraps; cards grow with translations and text scaling. Focus feedback stays inside the clipped card. Respect both motion preferences.

No removed promotional/showcase cards are reintroduced. Smaller viewports scale the background to cover its full vertical layer. Browser regression coverage lives in `tests/browser/homepage.spec.mjs` (320/360/390/1280px, German labels, enlarged text, artwork, preserved destinations and keyboard tabs); verification results must be reported separately from this reference.

The hero copy sits directly over the artwork with a feathered navy shade and text shadows for contrast. Use warm amber for the introductory label so it separates from the blue scenery. Keep the hero free of a visible frame. The yellow and violet actions lift on mouse hover and press down on activation. Both motion preferences disable movement while preserving visible feedback.

The game lobby cards use opaque navy surfaces, destination-colored stepped edges and a compact dark shadow to separate the cards from the landscape. Use cream titles, light descriptions and raised, solid accent actions in the tab panels. The persistent shortcuts use quieter tinted actions. On phones, keep the three tabs on one row and allow translated labels to wrap inside each tab.

Cursor effects (2026-12-01). The user removed the cursor-following glow and card spotlight.

### Pixel-arcade lobby cards (2026-12-01)
User asked for more pixel-art, wider, deeper lobby cards. `home-unified.css` (end of file) widens `.home-games` to near full width, uses 8px stepped cuts, bevelled inner edge, scanline-tinted art, Pixelify titles, hard offset drop shadows and stepped hover lift/sheen/zoom. Reduced-motion and `data-motion="off"` disable movement.

### Header buttons and menu popup (2026-12-02)
From `xl` (1280px) Přihlásit, Registrovat and Menu are equal-width raised buttons capped at 9.5rem and 11vw (`chrome-pixel.css`). They have at least a 44px hit area and grow when labels wrap. The Menu popup lays its group cards out as a centered flex row (`.menu-cards`): 14rem cards from `lg`, two per row from `sm`, one below; at 1200px+ the four non-primary groups sit on one row. Its background is the tiled pixel-art coding scene `public/brand/menu-code-bg.svg` (code lines, braces, cursor blocks) under a navy shade.

Menu icon animations (2026-12-02): each group icon in the Menu popup plays its own one-shot animation (`mi-*` keyframes in `chrome-pixel.css`, picked by the `nav-ico-<kind>` class) when the popup opens, staggered per card via `--mi-d`. They do not loop or replay on hover; both motion preferences disable them.

Auth role slider (2026-12-02): the Žák/Učitel/Rodič slider on `/prihlaseni` and `/registrace` (`.lg-roles`) shares the flat navy surface, fine border, and rounded corners of the input fields. The selected role uses dark text on the original amber gradient. On fine-pointer hover, role labels lift gently when motion is enabled.

### Course categories page (/kurzy, 2026-12-02)

At the user's request the four category cards (Základní škola, Střední škola, Přijímačky, Maturita) are no longer the tilted, taped, draggable `TearCard` pile. `kurzy/page.tsx` renders a rising staircase (`.kc-stairs`, styles in `kurzy/kurzy-cards.css`): smooth rounded navy cards, each one plain link, with a darker back plate for depth, a step-number tile, a glowing scene area, and a raised accent arrow. Pixel art appears only in the icons `public/home/kurzy/<slug>.webp` / `.svg` (64×64 grid, generated by `tools/kurzy-icons/generate.py`); the UI uses Onest copy and an outlined Pixelify Sans page heading. Accents: yellow, coral, blue, mint. Hover gently lifts the card and brightens its icon and halo. Keyboard focus keeps the outline on the stationary slot and opens the same pixel brackets. The course heading previews the hovered or focused category without shifting layout. The valley backdrop has a small scroll-driven zoom in supporting browsers. Four columns of stairs from 1000px, two columns with a light stagger below that, one column below 560px. Both prefers-reduced-motion and `data-motion="off"` stop the animation and transitions. No tape, no drag-away. `TearCard` and `PcardTape` remain in use on the homepage, o-nas and other pages.

Page backdrop (2026-12-02): `/kurzy` sits on the generated pixel-art dusk valley `public/home/kurzy/bg-v1.webp` (1536 × 1024, source in `docs/art-sources/kurzy/kurzy-bg-source.webp`), made in the homepage's lantern-river style. Its stone steps climb from lower left to upper right like the card staircase. It is a decorative `position: sticky` layer one viewport tall (`.kc-bg`, `margin-bottom: -100svh`), not `position: fixed`, so a transformed `main` cannot break it, and it does not grow with page length. A navy gradient overlay keeps the heading (cream, with text shadow) and the opaque cards readable. Phones (max-width 760px) use the purpose-made portrait version `bg-v1-mobile.webp` (1024 × 1536, source `kurzy-bg-mobile-source.webp`) through `<picture>`, centered.

Header (2026-12-02): the `/kurzy` heading is centered and rendered by `components/KurzyHero.tsx`: a gold eyebrow pill with pixel stars (`i18n/kurzy-hero.ts`, cs/en/de/ru, others fall back to English), a large extruded 3D title whose letters float in a wave, hop and take the card accent colour under the pointer, and whose depth leans away from the cursor, twinkling pixel sparks, the subtitle, a "Mířím na:" line that cycles the four category names in their accent colours (or shows the card currently hovered or focused), and a raised gold Šablony button. Cycling, pointer tracking, the wave and sparks stop under prefers-reduced-motion and `data-motion="off"`; touch pointers do not drive the parallax.

Stepped corners (2026-12-02): the `/kurzy` cards, their accent edge (`.kc-card` plus inner `.kc-in`) and the back plate use two-step pixel corners via `clip-path` (`--s` step size, 6px outer / 5px inner). Because `clip-path` clips `box-shadow` and `outline`, depth, hover glow and the keyboard focus ring are drawn with `filter: drop-shadow` on `.kc-slot`, which follows the stepped silhouette. The step-number tile and arrow button use the same corners at 3px / 4px steps; their raised bottom edge is a darker band inside the shape, since a box-shadow would be clipped.

## Site search

`/hledat` keeps the shared space scenery. The search form, shortcuts, results and empty states use the forest homepage’s navy stepped frames, cream copy and raised gold or violet actions. Search shares the homepage entrance, button sheen and one-shot motes. The search input and submit button share a stepped frame. The search form and category shortcuts lift over the same stationary stepped shadow as the auth cards. Category shortcuts use centered labels and accent-tinted bevels. Result cards lift with a small arrow nudge on hover and keyboard focus. Both motion preferences apply.

## Sign-in and registration

`AuthShell` centers the forms over static library illustrations and pairs the header and footer’s navy surfaces and soft blue borders with cream headings and amber actions drawn from the library artwork. It keeps the stepped frame, raised buttons and card motion. Registration has extra room below the form and sits slightly above the stage midpoint. The auth pages switch directly and carry the selected role and return destination from the entry URL. Both motion preferences apply to the cards. Sign-in uses the reading room and frames its window on phones. Registration uses the wide library entrance and keeps the central arch in frame. Both backgrounds use an embedded blurred preview while the preloaded full-resolution AVIF arrives. WebP is the fallback. Both fill the stage with proportional cropping. Both forms use full-width inset fields with labels above and a shared eye toggle for password visibility. On fine-pointer hover, the card lifts above a stationary stepped shadow.

Shining corners (2026-12-02): the `/kurzy` card corners use larger steps (8px outer, 6.5px inner) and a 3px bright accent edge with a light-to-dark gradient, an inner accent glow, white pixel glints on the upper-left and lower-right steps (`.kc-card::before`), a faint idle glow and a stronger two-layer glow on hover, all via `drop-shadow` on `.kc-slot`. Number tile and arrow button use 4px / 5px steps.

Pointer light (2026-12-02): the soft light that follows the cursor on `/kurzy` is no longer a box behind the heading (its edge showed as a hard cut-off). It is a separate layer inside the viewport-sized `.kc-bg`. Its transform keeps the gradient fixed within that layer as it follows a fine mouse pointer. It rests near the top centre on touchscreens and when either motion preference is active.

## Game library entry pages

Hrát společně, Stálé hry and Únikovky share one navigation row at the top of the route, with the current page in gold. Keep the localized links, keyboard focus and the stable stepped shadows while the button faces move. Both motion preferences apply.

The Hrát společně hero uses the supplied dusk plaza, with a tiny embedded WebP preview and two proportionally cropped WebP sizes. On phones, the smaller WebP fills a shorter artwork area that fades into the navy join and host panels. The fullscreen control shares the navigation row on wide screens and overlays the top of the plaza on smaller screens. Give the join and host cards distinct gold and violet headers and primary buttons. Keep the six-digit room code, saved sets and every mode link available.

A short gold-to-violet divider leads from the plaza into the game mode grid. The mode cards use their original emblems on tinted backdrops, with cream pixel titles and accent actions. Each mode keeps its pace label and preset host link. The join, host and mode cards share a stepped face lift over a fixed shadow. Use one mode column below 360px, two on phones and tablets, and three on desktop. Keep the existing site reveal and corner effects, and respect both motion preferences.

### Subject backdrops (2026-12-02)

`/kurzy/<category>?predmet=<slug>` shows a generated pixel-art backdrop for the chosen subject, `public/home/subjects/<slug>-bg-v1.webp` (1536 × 1024, recompressed to about 200 KB; PNG sources in `docs/art-sources/subjects/`; prompts in `docs/COURSE_BACKGROUND_PROMPTS.md`). It reuses the `/kurzy` approach: a decorative sticky layer one viewport tall (`.sb-bg` in `kurzy/[category]/subject-bg.css`) with a navy shade, and the heading switches to cream with a text shadow. Without a selected subject the page has no backdrop. There are no portrait versions yet, so phones use the landscape image with `object-fit: cover`.

### Homepage card depth (2026-12-03)

User asked for more depth and animation on the homepage cards, nothing new added. `home-depth.css` (imported last in `app/[locale]/page.tsx`) layers on the lobby cards: a dark vignette over the art, a tone-colored glow under the hard shadow on hover, an underline that grows under the title, and an arrow that nudges on hover. Fine mouse pointers tilt the card in 3D (shared `cardTilt.ts`, capped at 75% of its angle, perspective on the list item) while the art slides against the tilt. Idle life stays inside the art: a slow scale drift and one glint every 9 seconds, offset per card. Cards rise out of depth on tab change and, where scroll-driven animations exist, as the shortcut row enters the viewport. The dashboard entry icon bobs and its arrow nudges. No cursor glow or spotlight (removed earlier). Everything moving is gated by `prefers-reduced-motion` and `data-motion="off"`; static depth remains.

### Keep learning card (2026-12-03)

At the user's request the homepage shows one "Pokračuj v učení" card above the daily status and lobby, reusing the dashboard-entry frame (`HomeContinue`, `home-continue.css`) with the same stepped depth wrapper and arrival motion. It renders nothing, and reserves no space, unless this device remembers a course. The server stores no last course (XP events carry no course id and lesson progress is never written), so `LastCourseMark` on the course overview, course (`kurz`) and test pages saves a validated record to localStorage (`umime:last-course`, `src/lib/last-course.ts`, 90-day expiry, slug and difficulty checks). Opening a course overview keeps a more specific saved level for the same course. It works for guests and signed-in users alike and never shows invented progress.

### Homepage hero depth (2026-12-03)

`home-hero-depth.css` (imported last) gives the hero the same depth as the lobby cards. The headline sits on a stacked hard-shadow slab (blue-black under the cream line, brown-gold under the gold line), the badge and lead gain a hard shadow, and the two actions get taller bottom edges plus a soft glow on hover. `HeroDepth` (client wrapper around `.home-hero-layout`) publishes `--hx` / `--hy` on the hero section for a fine mouse only: the title's extrusion leans against the pointer and the motes, copy shade and dashboard card shift by a few pixels. Idle life: motes loop, the second title line ripples word by word, the badge gem twinkles and each action catches a glint every 7 seconds (offset). Moving parts sit behind `prefers-reduced-motion` and `data-motion="off"`; static depth remains.
