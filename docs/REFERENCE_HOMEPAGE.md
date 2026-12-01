# Reference pixel homepage — 2026-12-01

Implements the user's supplied three-panel reference as one responsive homepage. The three panels stack in reading order on phones, use two columns on tablets, and three compact columns on wide screens. The real shared navigation and footer remain available. No database or learning-engine changes.

## Artwork

Generated using the built-in image generation tool, then extracted and WebP-encoded with Sharp. All artwork is decorative; labels, links, progress, and statistics are HTML. Production assets live in `public/home/reference/`.

Asset sheet prompt: 1536 × 1024, exactly four columns and three rows, full-bleed text-free authentic 16-bit pixel illustrations. Row 1: blue calculator/dice/ruler; coral open book/quill/ink; lavender Big Ben/British flag; green fern/mushroom. Row 2: gold castle/scroll; teal globe/compass; schoolhouse; magical academy. Row 3: checklist/pencil; trophy/laurels; robot/cat reading; mountain/waterfall/castle. Chunky square pixels, ink outlines, navy shadows, no UI or labels. Extracted at x = 0/384/768/1152 and rounded thirds of 1024 for y. WebP quality 90.

Hero prompt: 1536 × 1024 landscape, left 52% quiet dark navy for HTML, right 48% blue box-shaped robot with cyan square eyes and red antenna reading with an orange cat on a mossy ledge, waterfall, pine forest, red-flag castle, lavender clouds. Authentic hard-edged SNES pixel art, no text or UI. Encoded at 1152 × 768, WebP quality 90.

## Behavior

- Four category cards and the full-width templates action preserve localized course routes.
- Six illustrated subjects match the reference. The visible all-courses link provides access to every other subject.
- Discovery arrows, dots, keyboard selection, autoplay pause, and reduced-motion behavior are retained.
- The illustrated robot retains its localized accessible greeting action.
- Dashboard and public counts use the existing APIs, loading/error/retry states, and real account data. Guests never see invented progress.
- Changes to the shared header/footer are conditional on `.reference-home`; other routes retain their styles.

## Reversal

Revert the dedicated PR merge commit with a new revert commit (`git revert -m 1 <merge-sha>` for a merge commit). Do not reset or force-push main. The PR records the baseline and validation; the final response records the merge SHA.

Dashboard explorer prompt: isolated transparent full-body 16-bit pixel sprite of a blue box-shaped robot with cyan eyes, red antenna and brown backpack, holding a parchment map while standing on a tiny mossy platform. Trimmed transparent padding and resized to 400px tall, WebP quality 90. The sheet's unused robot crop is not shipped.

Footer prompt: empty navy upper 70%, blue pixel creek along bottom 30%, cyan ripples, angular purple-gray boulders and green ferns on both banks; text-free 1536 × 1024. The bottom 340px is shipped as `river.webp`, quality 90.
