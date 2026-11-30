# Site design reference

User-approved visual direction, 2026-11-30: the supplied mobile screenshot of the Stupně cards is the reference for the homepage game lobby. This replaces the earlier request for sharp cartridge corners on those cards. Follow-up: do not use tape on lobby cards.

## Established visual system

The site combines a dark navy arcade/forest world with warm illustrated stationery. Pixel details belong in navigation, scenery, HUDs and small accents; promotional cards can use rounded, hand-cut paper shapes. Avoid treating every surface as a neon game cartridge.

- Shared theme: globals.css supplies dark/light tokens, cream foreground, violet brand, yellow/coral/blue/mint accents. Respect theme and font settings.
- Typography: Onest for readable body and card labels; Pixelify Sans for heading accents; Jersey 10 for arcade labels; Baloo 2 for playful homepage headings. The locale layout owns font loading and language coverage.
- Navigation: site-chrome.css, chrome-pixel.css and the shared header/footer components establish compact raised controls, dark ink shadows, and clear focus states.
- Homepage: home-pixel.css is scoped to .home-px. home-forest-world.css and HomeForestBackdrop compose the illustrated environment; do not apply homepage overrides across the application.
- Courses: taxonomy and localized dictionaries drive subject colors, Icon illustrations and CourseWorld navigation. Preserve readable controls and search rather than copying decorative promo layouts into learning exercises.
- Shop: category-style cards already reuse yellow, coral and blue accents, illustrations and slight tilts. Reuse the existing visual family.

## Paper card recipe (the supplied reference)

For category cards, PcardTape is established; for lobby cards omit tape per the user’s latest instruction. Use the existing Icon component and the category cards in globals.css / PcardArt.tsx as the source of truth. A muted accent-tinted paper surface has subtle grain, a cream outline, dark offset shadow and gentle alternating tilt. On lobby cards leave the top edge free of tape. Place a small index at upper left, a circular colored arrow at upper right, and one framed illustrated sticker centered above the title. Center readable titles and descriptions. Anchor smaller relevant illustrations in a colored landscape at the bottom. Keep decorations out of the text area.

For the game lobby, reuse each game's original illustrated sticker (farm, city, economy, pets, daily, escape, review, boards, together, shop-bag). Companion stickers are decorative, not statistics or additional controls. The newest screenshot's muted paper colors take precedence over the prior saturated-gradient experiment.

## Motion and responsive behavior

Use restrained floating stickers, sparkles, gentle hover lift and existing icon sparkle layers. Honor both prefers-reduced-motion and data-motion="off". Preserve real links, keyboard focus, localized copy and the daily countdown. Test two-column phone layouts at 360/390px and a single column below 360px. Keep tape and shadows visible; avoid overflow clipping and text/sticker collisions.

## Maintenance

Before changing design, inspect the current components and cascade; globals.css contains historical overrides. Prefer reusing shared illustrations over new art families. Verify the rendered result, especially long localized labels and small screens. This is a source-based review of shared styles, homepage, shop and course structures, not a claim that every route has been visually audited. Update this reference when the user changes the direction.
