# Homepage artwork: The lantern river

Original artwork generated on 2026-11-30 for the homepage redesign. The direction is one continuous dusk journey: a mountain castle and waterfall, a forest creek and old stone bridge, then a quiet lantern-lit lake. Czech copy, navigation, actions, and the Atom robot stay outside the generated artwork.

## Art bible

- **Pixels:** crisp 16-bit fantasy RPG clusters, stepped edges, restrained dithering, and a consistent logical pixel scale. Use `image-rendering: pixelated` for enlarged landscape/foreground artwork. Atmospheric haze may remain soft.
- **Palette:** deep ink `#071226`, navy `#172547`, indigo `#34356b`, teal `#1c665f`, moss green `#529a64`, warm lantern gold `#ffc85d`, and cyan water `#8bdce5`. These are art-direction anchors, not a claim that the raster contains only those colors.
- **Light:** one consistent dusk sky, cool landscape shadows, small warm lantern/window highlights, and upper-left edge light.
- **Perspective:** a continuous gently elevated landscape, following the same river downstream. Distant forms remain subdued; foreground vegetation has sharper silhouettes.
- **Architecture and vegetation:** medieval stone and timber, one distant castle, one old arch bridge, mossy rocks, ferns, reeds, and lilac flowers. No duplicated castle or restarted horizon between sections.
- **Mascot:** retain the site's native silver/blue Atom robot, cyan visor eyes, and warm antenna beacon. No robot is baked into the background; native geometry allows real blinking and contextual motion.
- **Interface:** navy/indigo readable surfaces, cream supporting text, restrained pixel heading accents, and yellow/coral/blue/mint actions. No lettering, button, label, statistic, or control is painted into any generated image.

## Generation provenance

The **built-in `image_gen.imagegen` tool** generated the original pixels. This is not a set of prompts awaiting production.

The existing repository asset `public/home/world/world-9.webp` was inspected and supplied as a style reference for the first desktop master. The accepted new desktop master then served as the reference for the mobile composition, foreground cutouts, and atmospheric layers. All subsequent artwork therefore shares the same actual visual source.

| Generation | Result | Purpose |
| --- | --- | --- |
| `exec-f476f90b-2482-40a4-bc21-3008413529ef` | `journey-desktop-source.png` | One uninterrupted castle–forest–lake master |
| `exec-47e103a7-c94b-4733-b5ea-5aca521232d5` | `journey-mobile-source.png` | New portrait composition with landmarks brought inward |
| `exec-ab6c88a3-c563-43a2-b326-9ccbc105a501` | Superseded foreground atlas | First canopy, lantern, shoreline, and rock cluster generation; replaced by cleanup below |
| `exec-0bd43d99-43e6-4d36-ace1-aa5f4d9cc71c` | `atmosphere-atlas-source.png` | Separate clouds, mist, and water reflections on true alpha |
| `exec-9c7a0208-e67b-48d6-bc97-3a6fbf2f0642` | `foreground-atlas-source-v2.png` | Targeted cutout-edge cleanup; used for production foregrounds |

The full exact prompts, reference relationships, transparency requests, and refinement rationale are in [homepage-art-prompts.json](homepage-art-prompts.json).

The four approved source PNGs live in `docs/art-sources/homepage/`. The 16 production WebP files live in `public/home/journey/`. Only the approved revision 2 foreground atlas is retained in the repository; the first generation is recorded in the provenance table and exact prompts. The archival PNGs are outside the public directory and are never page downloads.

The generator was asked for larger portrait canvases but returned **724 × 2172** pixel masters. This actual dimension is used throughout the implementation and inventory. Their deliberate pixel art appearance supports crisp nearest-neighbor enlargement; they must never be stretched independently along one axis.

## Production inventory

These are the dimensions of the generated/optimized files, not CSS display sizes.

| WebP asset | Dimensions | Purpose |
| --- | --- | --- |
| `journey-desktop.webp` | 724 × 2172 | Continuous desktop world |
| `journey-desktop-540.webp` | 540 × 1620 | Prepared smaller derivative; not selected by the current cover layout |
| `journey-desktop-390.webp` | 390 × 1170 | Prepared compact derivative; not selected by the current cover layout |
| `journey-mobile.webp` | 724 × 2172 | Purpose-built mobile world |
| `journey-mobile-540.webp` | 540 × 1620 | Prepared smaller derivative; not selected by the current cover layout |
| `journey-mobile-390.webp` | 390 × 1170 | Prepared compact derivative; not selected by the current cover layout |
| `hero-panorama.webp` | 724 × 452 | Exact top crop of desktop master |
| `forest-bridge.webp` | 724 × 996 | Exact adjoining middle crop |
| `footer-lake.webp` | 724 × 724 | Exact adjoining final crop |
| `canopy.webp` | 560 × 520 | Transparent foliage/branch layer |
| `lantern.webp` | 180 × 332 | Transparent lantern with top pivot |
| `shoreline.webp` | 560 × 398 | Transparent reeds/rocks foreground |
| `rocks.webp` | 420 × 286 | Transparent fern/rock cluster |
| `clouds.webp` | 1000 × 260 | Transparent indigo cloud layer |
| `mist.webp` | 1000 × 208 | Transparent blue/teal mist |
| `reflections.webp` | 1000 × 198 | Transparent water shimmer |

Exact bytes, modes, SHA-256 hashes, alpha ranges, and source PNG → WebP crop mappings for every retained source and derivative are in `public/home/journey/asset-inventory.json`. There were **five generation calls: four original generations and one edge-cleanup edit**. The four approved PNGs total **8,101,563 bytes**. All 16 production WebPs, including alternative responsive sizes and discovery crops, total **3,009,462 bytes**; this is the complete asset inventory, not the page transfer size. The desktop master is about **524 KiB**, the mobile master **491 KiB**, and the smallest mobile derivative **186 KiB**. Only the selected responsive master and needed overlays should be requested by the page. Do not fetch both desktop and mobile full masters or the archival PNGs.

WebP masters/crops use quality 89; smaller responsive sources use quality 88; foreground cutouts use quality 92 and preserve alpha; atmosphere layers use quality 90. Resizing uses nearest-neighbor sampling. This is asset preparation, with no redrawing or synthetic replacement by procedural gradients.

The current `<picture>` deliberately retains the full **724 × 2172** source for each composition. It selects `journey-mobile.webp` for viewports below **1024 CSS pixels** and `journey-desktop.webp` from 1024px upward. The 390/540 derivatives are prepared alternatives, not live `srcset` selections. In a tall cover container, the painted image width is `max(viewport width, stage height / 3)`; it can therefore exceed 1100px even on a narrow phone. Selecting a 390px source merely because the viewport is 390px would reduce the entire mural's detail before enlarging the visible central crop. Retaining the roughly 491 KiB mobile master preserves that detail and avoids a second image request after JavaScript measures the cover geometry. Any future smaller-source optimization must account for the actual painted width and preserve the overlay coordinate system.

## Composition and seamlessness

The primary scenery is **one generated image**, so the river, tree silhouettes, terrain, and lighting continue through section boundaries without joining unrelated paintings. `HomeWorldBackdrop` spans the homepage and its final footer scene inside the shared `.site-stage`. Its source contains the hero, connecting landscape, and final shoreline in the same pixel coordinate system. The homepage hides the separate global footer artwork and top rule; other routes retain their own footer treatment.

The three discovery carousel images use these exact source rectangles: hero `(0,0)–(724,452)`; forest `(0,452)–(724,1448)`; lake `(0,1448)–(724,2172)`. Their source pixel boundaries are contiguous. They are separate framed discovery images, not joins in the page background. If these crops are ever used to reconstruct the full landscape, they need the same horizontal scale and adjacent placement; independently applying `cover` to each would break that guarantee. The current page uses the one continuous master for the complete background.

A 1:3 master at 1440 CSS pixels wide naturally spans 4320 CSS pixels in height. Any shorter container using `cover` crops vertically. Keep the hero sky and final shoreline visible when choosing the background coordinate system; do not fix geometry by stretching. The mobile composition pulls the castle, waterfall, bridge, and pier inward so they survive a narrower view. The rendering should still be inspected at 360, 390, 768, 1024, and 1440 pixels; artwork inspection alone does not establish responsive layout quality.

Below 1024px, the mobile/tablet image uses `object-position: 60% top`. Its effect map uses the corresponding `left: 60%` and `translate: -60% 0`; desktop uses 50% for both. `HomeWorldEffects` derives the painted width and height from the loaded image's actual dimensions and the shared stage, and recalculates on image load or stage resize. Keep the picture media condition, effect-map breakpoint, and CSS alignment synchronized. Foreground overlays move inward for the mobile/tablet composition. Browser scrolling remains native on localized homepage routes; the mural does not move as a floating whole-image effect or depend on a scroll-trapping introduction.

## Motion integration guidance

Keep the base master stationary. Animate independent environmental detail:

- Clouds: very slow horizontal movement, retaining quiet sky space.
- Mist: subtle drift with modest opacity, behind content surfaces.
- Water: shimmer/ripple accents; the desktop main waterfall is approximately x76–85%, y14–23% of its source; the mobile waterfall approximately x57–64%, y23–31%.
- Canopy: a small left-pivot sway, at most about one degree.
- Lantern: a top-pivot swing, at most about three degrees, with restrained warm light variation.
- Rocks and shoreline: static anchors.
- Robot: native blink, idle, and short contextual reaction, with its feet anchored to the scene.

The overlay coordinate system must match the master image's actual scaling/cropping. The approximate placement percentages are composition notes, not substitutes for browser verification. The implementation uses offscreen zone pausing, hidden-tab pausing, a smaller particle count on constrained devices, and the site's persistent motion preference. The hero control updates `data-motion="off"`; operating-system reduced motion also stops effects and disables that control with an explanatory accessible label. Keep play-state rules after animation shorthands or sufficiently specific so inactive zones remain paused. One-time section entrances and brief mascot reactions must leave all essential content available in the static experience.

## Artwork verification

Every original generated image was visually inspected. The master has one continuous landscape, consistent twilight lighting, no lettering, and no repeated castle/horizon. The mobile image is a new purposeful composition, not simply a desktop crop. Both atlases were verified as RGBA with transparent pixels. Production crops and overlays were opened and inspected after encoding. All seven overlay WebPs retain actual alpha, with alpha minimum 0; foreground maxima are 255, while atmospheric maxima range from 152 to 254. Approximately 41–92% of their pixels are fully or nearly transparent (alpha ≤2). Their visible black surroundings in a dark image viewer are not opaque black boxes.

The first foreground cutouts showed a few excessively bright fringe pixels; an imagegen edit produced a cleaner second version, which supplies the production cutouts. Atmospheric elements intentionally retain soft translucency while their visible cloud/ripple detail follows the pixel style.

Browser checks for text contrast, crops, seam visibility during scroll, animation, reduced motion, and page performance belong to the implementation verification report. They must not be inferred merely from these source-asset checks.
