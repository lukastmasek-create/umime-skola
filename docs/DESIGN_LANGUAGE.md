# Site design reference

User-approved visual direction, 2026-11-30: the homepage game lobby now follows the approved **16-bit medieval fantasy** preview: illustrated pixel scenes, stepped metal corner fittings, warm parchment, dark wooden title plaques and a working wooden action on every card. The user authorized implementation across Hry, Výzvy, Spolu and quick links. No tape. This supersedes the earlier rounded paper/sticker experiments for this section.

## Established visual system

The site combines a dark navy arcade/forest world with warm illustrated stationery. Pixel details belong in navigation, scenery, HUDs and small accents; promotional cards can use rounded, hand-cut paper shapes. Avoid treating every surface as a neon game cartridge.

- Shared theme: globals.css supplies dark/light tokens, cream foreground, violet brand, yellow/coral/blue/mint accents. Respect theme and font settings.
- Typography: Onest for readable body and card labels; Pixelify Sans for heading accents; Jersey 10 for arcade labels; Baloo 2 for playful homepage headings. The locale layout owns font loading and language coverage.
- Navigation: site-chrome.css, chrome-pixel.css and the shared header/footer components establish compact raised controls, dark ink shadows, and clear focus states.
- Homepage: home-pixel.css is scoped to .home-px. home-forest-world.css and HomeForestBackdrop compose the illustrated environment; do not apply homepage overrides across the application.
- Courses: taxonomy and localized dictionaries drive subject colors, Icon illustrations and CourseWorld navigation. Preserve readable controls and search rather than copying decorative promo layouts into learning exercises.
- Shop: category-style cards already reuse yellow, coral and blue accents, illustrations and slight tilts. Reuse the existing visual family.

## Homepage game lobby

`HomeLobby.tsx` and `home-lobby-fantasy.css` own this section. Keep the cards separate from historical `.lobby-card` styles: the old broad card selectors caused text, controls and countdown overlaps. The new `.fantasy-*` classes are scoped to the lobby.

Each of ten unique destinations has its own optimized scene at `public/home/lobby/<key>-scene-v1.webp`. See `docs/LOBBY_ART.md` for generation provenance. Art is decorative, text-free and separate from localized DOM text and working links. The four core games plus daily quiz, escape rooms, review, leaderboards, group play and shop all share one card component. Preserve every destination and locale prefix.

Use cream parchment with dark readable body text, pixel heading font, a dark wooden title plaque, square pixel frames, metal corner fittings, and a substantial wooden link action. Each card is one accessible link with a visual action; never nest a button or link inside it. Keep description, countdown and action in normal document flow. Do not bake labels into scene images, add tape, reintroduce tiny repeated stickers, or use a single shared button for the entire section.

The site's existing category and shop cards keep their established stationery treatment; this approval changes the game lobby only.

## Motion and responsive behavior

Use restrained pixel motes, gentle hover lift and short tab transitions. Honor both prefers-reduced-motion and data-motion="off". Preserve real links, keyboard focus, localized copy and the daily countdown. Test two-column phone layouts at 360/390px and a single column below 360px. Keep corner fittings and shadows visible; avoid overflow clipping and text/sticker collisions.

## Maintenance

Before changing design, inspect the current components and cascade; globals.css contains historical overrides. Prefer reusing shared illustrations over new art families. Verify the rendered result, especially long localized labels and small screens. This is a source-based review of shared styles, homepage, shop and course structures, not a claim that every route has been visually audited. Update this reference when the user changes the direction.
