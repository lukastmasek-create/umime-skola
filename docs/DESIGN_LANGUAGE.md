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

## Motion and responsive behavior

Use restrained pixel motes, gentle hover lift and short tab transitions. Honor both prefers-reduced-motion and data-motion="off". Preserve real links, keyboard focus, localized copy and the daily countdown. Test two-column phone layouts at 360/390px and a single column below 360px. Keep corner fittings and shadows visible; avoid overflow clipping and text/sticker collisions.

## Maintenance

Before changing design, inspect the current components and cascade; globals.css contains historical overrides. Prefer reusing shared illustrations over new art families. Verify the rendered result, especially long localized labels and small screens. This is a source-based review of shared styles, homepage, shop and course structures, not a claim that every route has been visually audited. Update this reference when the user changes the direction.
