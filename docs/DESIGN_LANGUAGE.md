# Site design reference

User-approved visual direction, 2026-11-30: keep the generated 16-bit medieval pixel scenes, but integrate their cards with the overall website: navy panels, cream Onest labels, yellow/coral/blue/mint accents, compact spacing and raised accent-colored actions. No tape. The previous standalone parchment-and-wood treatment was replaced at the user's request.

## Established visual system

The site combines a dark navy arcade/forest world with warm illustrated stationery. Pixel details belong in navigation, scenery, HUDs and small accents; promotional cards can use rounded, hand-cut paper shapes. Avoid treating every surface as a neon game cartridge.

- Shared theme: globals.css supplies dark/light tokens, cream foreground, violet brand, yellow/coral/blue/mint accents. Respect theme and font settings.
- Typography: Onest for readable body and card labels; Pixelify Sans for heading accents; Jersey 10 for arcade labels; Baloo 2 for playful homepage headings. The locale layout owns font loading and language coverage.
- Navigation: site-chrome.css, chrome-pixel.css and the shared header/footer components establish compact raised controls, dark ink shadows, and clear focus states.
- Header widths: the right-hand action group must fit from 360px without horizontal scroll (note `html { overflow-x: clip }` hides overflow from `scrollWidth`; measure element `right` edges). Below `md` the shop, account level and language flag/chevron collapse to icons with aria-labels; the full logo appears from `lg`, the Menu text from `xl`, the login text from 480px. Header controls keep 44×44px hit areas (global `button { min-width: 0 }` overrides Tailwind `min-w-*`, so chrome-pixel.css sets it).
- Homepage: home-pixel.css is scoped to .home-px. home-forest-world.css and HomeForestBackdrop compose the illustrated environment; do not apply homepage overrides across the application.
- Courses: taxonomy and localized dictionaries drive subject colors, Icon illustrations and CourseWorld navigation. Preserve readable controls and search rather than copying decorative promo layouts into learning exercises.
- Shop: category-style cards already reuse yellow, coral and blue accents, illustrations and slight tilts. Reuse the existing visual family.

## Homepage game lobby

`HomeLobby.tsx` and `home-lobby-fantasy.css` own this section. Keep the cards separate from historical `.lobby-card` styles: the old broad card selectors caused text, controls and countdown overlaps. The new `.fantasy-*` classes are scoped to the lobby.

Each of ten unique destinations has its own optimized scene at `public/home/lobby/<key>-scene-v1.webp`. See `docs/LOBBY_ART.md` for generation provenance. Art is decorative, text-free and separate from localized DOM text and working links. The four core games plus daily quiz, escape rooms, review, leaderboards, group play and shop all share one card component. Preserve every destination and locale prefix.

Use navy panels from the homepage palette, readable cream titles and muted light descriptions, a narrow game-colored accent edge and raised colored link actions. Keep the pixel scenes crisp. Use the site's Onest body/card typography and restrained panel corners; do not turn titles into wooden plaques or descriptions into bordered parchment boxes. Each card is one accessible link with a visual action; never nest controls. Keep descriptions, countdowns and actions in normal document flow. Do not bake labels into images, add tape, reintroduce tiny repeated stickers, or use a single shared button for the section.

The site's existing category and shop cards keep their established stationery treatment; this approval changes the game lobby only.

## Site footer

`src/app/site-footer.css` owns the global footer (`.site-footer.uh-footer` in the locale layout). Dark navy band with a thin violet-to-amber top line; brand column (logo + tagline), divider, then link columns (O nás, Podmínky, Sociální sítě) in Pixelify headings and Onest links, cream/muted text with gold hover. The campfire scene `public/home/ucime/footer-*.webp` sits behind the right side on wide screens (faded into navy toward the links) and full-width below the links on smaller screens. Only list real social accounts (Instagram, e-mail).

## Motion and responsive behavior

Use restrained pixel motes, gentle hover lift and short tab transitions. Honor both prefers-reduced-motion and data-motion="off". Preserve real links, keyboard focus, localized copy and the daily countdown. Test two-column phone layouts at 360/390px and a single column below 360px. Keep corner fittings and shadows visible; avoid overflow clipping and text/sticker collisions.

## Maintenance

Before changing design, inspect the current components and cascade; globals.css contains historical overrides. Prefer reusing shared illustrations over new art families. Verify the rendered result, especially long localized labels and small screens. This is a source-based review of shared styles, homepage, shop and course structures, not a claim that every route has been visually audited. Update this reference when the user changes the direction.

## Personal dashboard (/prehled)

`src/components/dashboard/` owns the signed-in overview, scoped under `.dash` in `dashboard.css`. It sits under the real site header (no second logo or header); the sidebar continues the header's navy bands and sticks below it using `--dash-top`, measured from `.site-header`. Below 1024px the sidebar becomes a collapsible menu button with `aria-expanded`.

- Scope: Přehled, Kurzy, Hry, Žebříčky, Mazlíčci, Inventář, Úspěchy, Přátelé, Obchod. Laboratoř, 3D encyklopedie, Mapa světa and Simulace are intentionally absent from the dashboard only.
- Art: `DashHeroScene` (hand-drawn SVG pixel night scene, calm dark left side for the welcome text) and `DashSprites` (16×16 pixel stickers with an automatic ink outline). Destination cards reuse `public/home/lobby/*-scene-v1.webp`.
- Cards: Kurzy and Hry are large, with sibling quick links (never nested in the card link). Six smaller destination cards fill 2/3/6 columns depending on container width so no grid cell stays empty.
- Theme: like the game lobby, the dashboard is an illustrated night scene with a fixed navy palette in both light and dark themes; it still honours font-size and motion settings.
- Data: only real values from `/api/profil?summary=1`, `/api/denni-vyzvy` and `/api/prehled`. Missing data shows nothing or an honest empty state, never placeholder numbers.

## Homepage world layout (2026-11-30)

User-supplied mockup replaced the old homepage. `src/app/[locale]/page.tsx` composes `src/components/home-world/*` inside `.uh-home`: illustrated hero, dashboard panel, subject carousel, "Objevuj nové světy" banner carousel and live stats. Art lives in `public/home/ucime/` (hero with robot and kitten, banner, footer, plus `bg-glade`, `bg-meadow`, `bg-lake` stacked behind the sections by `HomeWorldBackdrop` under a navy veil; full and 960w, text-free, rendered with `.uh-pixel`). `base.css` owns tokens, the stepped-corner `.uh-frame`, carousel arrows/dots and reduced-motion rules; each section has its own CSS file. Icons are `PixelGlyph` SVG grids. Numbers come only from `/api/profil`, `/api/domov-prehled` and `/api/statistiky`; missing data shows "—". The former teachers, about and FAQ sections live on `/o-nas`.

### Overview spacing and interactions (2026-11-30)

Global class-substring card/panel radius rules exclude dashboard descendants so they cannot round text containers or override nested corners. Dashboard panels share a 16px outer radius and 14–20px responsive interior spacing. Flush scene corners subtract the enclosing border; inset recommendation thumbnails use a smaller 3px radius. Card text and rewards wrap in normal flow, and quick links have 44px touch targets. The sidebar ends with the localized Settings link (Nastavení), using the existing settings route. Short entrance and pressed states respect both motion preferences. Preserve the existing pixel scenes.

Overview card refinements (2026-11-30): keep the dashboard grid and all pixel scenes. Large card copy uses a vertical title/description/action stack rather than stretched flex rows. Destination arrows stay aligned at the lower end of each card when a badge wraps. Daily tasks and weekly goals use compact rows, with space for progress below the task name and rewards at the end of the row. At narrow widths the panels stack and rewards can move below the task details. Progress tiles link to the profile overview, challenges or leaderboard. Activity bars are keyboard-operable day selectors showing daily XP. The Activity, daily and weekly task, pet and profile panels stretch their primary links to the panel edges and keep their separate buttons operable.

Dashboard interaction refinements (2026-11-30). Interactive panels, recommendations, progress tiles, navigation and controls share the pixel scene cards' stepped 3px hover lift, accent glow and 1px pressed position. Hover motion applies to fine pointers. Both motion preferences suppress translation while retaining state feedback. Dashboard columns respond to the main content width, with roomier destination cards and panels that adapt their chart and statistics to their own width.

Destination badges scale their text to card width and use compact padding. The achievements badge shows the completion count, with the full localized status retained in its accessible label and tooltip.
