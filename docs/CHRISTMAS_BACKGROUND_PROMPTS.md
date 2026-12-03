# Christmas backgrounds: image prompts for GPT

Three winter-holiday scenes for the homepage and footer, in the same look as the existing homepage scenes (`public/home/world/world-*.webp`) and the campfire footer (`public/home/ucime/footer-full.webp`).

## Where each picture sits (read from the code)

- Homepage backdrop (`HomeForestBackdrop`, `home-forest-world.css`): two scenes stacked top to bottom behind the whole page, `background-size: cover`, centred, with a short cross-fade where they meet and a dark vignette on the sides, top and bottom. Scene 1 sits behind the hero (centred headline, two buttons, dashboard card). Scene 2 sits behind the advent calendar, daily quiz and the lobby cards, which are opaque navy panels, so only the gaps and side margins show.
- Footer (`FooterScene`, `.sf-scene` in `chrome-pixel.css`): `cover`, `background-position: center bottom`, 90% opacity, faded to transparent over the top 30%. A navy panel with links sits in the middle, and a pixel forest ground and the copyright line cover the very bottom edge. So the detail belongs in the lower half and at the sides, the sky can be plain.
- Phones: the image is scaled to cover a tall area, so only the centre of a landscape picture shows. Generate the portrait version too.

## How to use

Attach `public/home/world/world-2.webp` to scenes 1 and 2 and `public/home/ucime/footer-full.webp` to scene 3 as the style reference. Send each prompt as its own message. Every prompt is self-contained.

Save as `public/home/christmas/<name>-v1.webp` (1536 × 1024) and optionally `<name>-v1-mobile.webp` (1024 × 1536); keep PNG sources in `docs/art-sources/christmas/`. For the mobile version replace `3:2 landscape (1536 × 1024)` with `2:3 portrait (1024 × 1536)` and add the sentence: `Stack the detail at the very top and very bottom, and keep the middle third calm.`

Shared pieces (already pasted into each prompt):

- STYLE: `Painterly 16-bit pixel-art illustration, crisp stepped pixels, saturated colour, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference, but in winter with Christmas decorations.`
- RULES: `No text, no letters, no numbers, no logos, no people, no watermark, no UI.`

## 1. hero (top of the homepage)

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art illustration, crisp stepped pixels, saturated colour, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference, but in winter with Christmas decorations. Scene: a snowy mountain valley at dusk. A frozen lake in the lower part with soft reflections, a small stone bridge wrapped in warm string lights, a cosy timber cabin with glowing windows and a smoking chimney on a snowy ledge at the right, a snow-capped mountain with a faint green and violet aurora in the sky, a large pale moon, gentle falling snow. At the left, the big branch of a snow-dusted spruce hangs into the frame with glowing lanterns, a red ribbon garland and a few gold stars. A tall decorated Christmas fir with coloured lights stands on the far shore. Red, gold and pine-green accents against cold blue snow. Keep the centre of the picture calm and darker, because a headline and two buttons will sit there. Put the detail at the left and right edges and in the upper part, and let the bottom fade into dark navy snow. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## 2. page (behind the advent calendar, daily quiz and game cards)

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art illustration, crisp stepped pixels, saturated colour, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference, but in winter with Christmas decorations. Scene: a snowy forest village at night. The very top is a dark starry navy sky with soft falling snow, so it can blend into another picture above it. Below it, tall snow-laden spruces on both sides decorated with string lights, red bows and gold baubles, a gingerbread-style cottage with glowing windows at the left, a row of small snowy cottages with warm windows and a lit village Christmas tree in the far middle distance, a frozen stream with a lantern-lit footbridge, a sled and a few wrapped gift boxes by a lamp post at the right, a friendly snowman with a scarf at the lower left. Red, gold, pine-green and ice-blue accents. Keep the middle and lower middle calm and darker, because opaque game cards will cover most of it. Put the detail at the left and right edges. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## 3. footer (campfire in the snow)

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art illustration, crisp stepped pixels, saturated colour, night lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference, but in winter with Christmas decorations. Scene: a snowy forest clearing at night, composed for a wide footer strip. The upper half is a plain dark navy starry sky with a few soft snowflakes and very dark silhouettes of spruces. Keep all the detail in the lower half. At the right: a crackling campfire ringed with stones on trampled snow, a small robot with a square screen face, a red cape and a little antenna sitting on a rock beside it wearing a red-and-white Santa hat, and a white kitten with a red scarf sitting next to the fire, a gnarled snow-covered oak with hanging lanterns, a small stack of wrapped gifts and a pot of cocoa steaming on a stone. At the far left a decorated fir with warm string lights glows softly. The left and centre of the lower half stay dark and calm, because a link panel will sit there. Red, gold and warm orange firelight against deep blue snow. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## After generation

- Check for stray lettering or numbers (baubles, gift tags, cabin signs) and for any extra characters beyond the robot and kitten in scene 3.
- Check that the centre of scene 1 is calm enough under the headline, and that the bottom of scene 1 and the top of scene 2 are both dark navy so the cross-fade is invisible.
- Convert with the same pipeline as the other backgrounds (WebP, about 200 KB each at 1536 × 1024).
- Nothing in the site code reads these files yet. To use them, add entries to `HOME_SCENES` in `src/lib/home-scenes.ts` with `seasons: ["winter"]` (or a December-only rule), as a small follow-up once the images exist.
