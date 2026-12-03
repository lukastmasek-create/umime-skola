# Subject backgrounds: image prompts for GPT

One backdrop per subject for the course-selection pages (for example `/kurzy/zakladni/cestina`), in the same style as the `/kurzy` valley (`public/home/kurzy/bg-v1.webp`). The 15 subjects are the ones in `SUBJECTS` in `src/lib/taxonomy.ts`.

How to use: send all 15 prompts in one go (one message each, or one batch). Every prompt is self-contained, so they can run in parallel. Attach `public/home/kurzy/bg-v1.webp` to each one as the style reference.

Save the results as `public/home/subjects/<slug>-bg-v1.webp` (1536 × 1024) and, if wanted, `<slug>-bg-v1-mobile.webp` (1024 × 1536). The mobile version is the same prompt with `3:2 landscape (1536 × 1024)` replaced by `2:3 portrait (1024 × 1536)`.

Each prompt is: shared style + one scene + shared rules. Only the scene line differs.

## Shared pieces (already pasted into every prompt below)

- STYLE: `Painterly 16-bit pixel-art illustration, crisp stepped pixels, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference.`
- RULES: `Simple, uncluttered composition. Keep the middle and the lower half calm and darker, because website cards will sit on top. Put the detail at the edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.`

## Prompts

### 1. cestina (accent yellow #ffc933)

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a quiet hilltop study at dusk. A tall stone tower with a golden-lit window, a giant feather quill standing in an inkwell on the left, an open book and loose parchment scrolls on a stone ledge on the right, golden lanterns along a path, speech-bubble shaped clouds in the sky. Yellow and gold accents. Simple, uncluttered composition. Keep the middle and the lower half calm and darker, because website cards will sit on top. Put the detail at the edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

### 2. literatura (accent pink #ff9ec7)

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a cliff-side library in the open air. Towering bookshelves built into the rock at the left and right edges, a bridge made of stacked books across a small stream, pages drifting like leaves in the air, a cosy reading nook with a lamp and an armchair, a crescent moon. Pink and rose accents. Simple, uncluttered composition. Keep the middle and the lower half calm and darker, because website cards will sit on top. Put the detail at the edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

### 3. anglictina (accent light blue #8fd0ff)

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference. Scene: an old riverside town with a tall stone clock tower (blank clock face, no numbers) at the upper right, a stone bridge over a calm river, a red double-decker bus silhouette crossing it, a red phone booth by the water, friendly speech-bubble clouds in the sky. Sky-blue accents with a little red. Simple, uncluttered composition. Keep the middle and the lower half calm and darker, because website cards will sit on top. Put the detail at the edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

### 4. nemcina (accent orange #ffb26b)

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a half-timbered alpine village at dusk, steep wooden roofs with glowing windows on both sides, a pretzel-shaped hanging sign (no text) over a bakery door, snowy mountains in the distance, a winding cobbled road, warm orange lanterns. Orange and amber accents. Simple, uncluttered composition. Keep the middle and the lower half calm and darker, because website cards will sit on top. Put the detail at the edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

### 5. rustina (accent coral #ff8a6b)

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a snowy winter city at dusk with colourful onion-dome towers on the left and right, a frozen river, falling snow, a row of nesting-doll (matryoshka) statues on a stone wall, glowing coral lanterns, a pale moon. Coral, red and cream accents. Simple, uncluttered composition. Keep the middle and the lower half calm and darker, because website cards will sit on top. Put the detail at the edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

### 6. matematika (accent mint #7ee0b0)

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a quiet plateau of geometric crystals and stone shapes: cubes, pyramids, spheres and a large compass-and-ruler monument at the left, an abacus with glowing beads at the right, floating glowing polygons in the sky, a straight path of glowing stepping stones. No digits or symbols. Mint-green and teal accents. Simple, uncluttered composition. Keep the middle and the lower half calm and darker, because website cards will sit on top. Put the detail at the edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

### 7. dejepis (accent lilac #c9b8ff)

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference. Scene: ancient ruins at dusk, broken stone columns and an arch on the left, a medieval castle on a hill in the distance on the right, clay amphorae and a torch on a stone wall, an old stone road, lilac torchlight and soft mist. Lilac and violet accents. Simple, uncluttered composition. Keep the middle and the lower half calm and darker, because website cards will sit on top. Put the detail at the edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

### 8. zemepis (accent teal #7fdbd8)

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a coastal hill with a small observatory dome and a big old globe on a stand at the upper left, a brass compass carved into a stone platform, a harbour with a sailboat on a calm sea, mountains, a river delta and a distant volcano on the horizon. Teal and turquoise accents. Simple, uncluttered composition. Keep the middle and the lower half calm and darker, because website cards will sit on top. Put the detail at the edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

### 9. prirodopis (accent lime #b6e36a)

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a mossy forest glade at dusk, giant glowing mushrooms and ferns at the edges, a small lizard on a rock, a frog on a lily pad in a still pond, butterflies, an owl on a branch, green fireflies, a fallen log. Lime-green and leaf-green accents. Simple, uncluttered composition. Keep the middle and the lower half calm and darker, because website cards will sit on top. Put the detail at the edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

### 10. fyzika (accent rose #f58fa0)

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a stone launch field with a small rocket on a pad at the right, a large pendulum clock-like swing at the left, a giant horseshoe magnet on a rock, a glowing atom with orbiting rings in the sky, lightning arcing between two metal towers far away, a prism splitting a beam of light. Rose and pink accents with a little electric blue. Simple, uncluttered composition. Keep the middle and the lower half calm and darker, because website cards will sit on top. Put the detail at the edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

### 11. chemie (accent purple #d98cff)

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a stone alchemist hut with a glowing window at the left, shelves of bubbling flasks and glowing bottles at the edge, a cauldron with purple smoke curling into the sky, crystals growing from the rocks, a chain of glowing molecule shapes floating in the air. Purple and magenta accents. Simple, uncluttered composition. Keep the middle and the lower half calm and darker, because website cards will sit on top. Put the detail at the edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

### 12. obcanka (accent periwinkle blue #7f9bff)

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a calm town square at dusk with a stately town hall with columns and a clock tower on the upper right, a big stone scale of justice statue on the left, a ballot box on a plinth, a plain unmarked flagpole, benches and street lanterns. Do not show any real flag or emblem. Periwinkle blue accents. Simple, uncluttered composition. Keep the middle and the lower half calm and darker, because website cards will sit on top. Put the detail at the edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

### 13. hudebka (accent soft yellow #f2e76a)

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference. Scene: an open-air stone amphitheatre on a hill, a grand piano and a harp on a stage at the left, a giant violin leaning on a rock at the right, a drum and a trumpet by the steps, glowing musical notes drifting through the sky like fireflies, string lights between stone arches. Warm gold and soft yellow accents. Simple, uncluttered composition. Keep the middle and the lower half calm and darker, because website cards will sit on top. Put the detail at the edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

### 14. francouzstina (accent pink-red #ff6f91)

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a lantern-lit riverside boulevard in a Paris-like city, a tall iron lattice tower silhouette in the distance at the upper right, a small café with striped awning and round tables on the left, a bridge over the river, baguettes and croissants in a shop window, flower boxes on balconies. Raspberry pink and rose accents. Simple, uncluttered composition. Keep the middle and the lower half calm and darker, because website cards will sit on top. Put the detail at the edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

### 15. spanelstina (accent red #ff5c5c)

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, dusk lighting, deep navy and indigo sky, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a warm plaza at dusk with whitewashed arches and terracotta roofs, a fountain with tiled steps, a guitar leaning on a bench, a folding fan and castanets on a table, strings of red and orange paper lanterns, hanging flower pots, a hilltop windmill and a sunset glow on the horizon. Red, orange and terracotta accents. Simple, uncluttered composition. Keep the middle and the lower half calm and darker, because website cards will sit on top. Put the detail at the edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## After generation

- Check that no lettering, digits or flags slipped in (clock faces, signs and the tower are the likely places).
- Check that the middle band stays calm; the page adds a navy gradient on top, as on `/kurzy`.
- Convert with the same pipeline as the other backgrounds (WebP, 1536 × 1024, keep the PNG source under `docs/art-sources/subjects/`).
- Nothing in the site code reads these files yet; wiring them in is a small follow-up once the images exist.

---

# Course pages: image prompts for GPT

One backdrop per subject for the single course page (`/kurzy/<category>/<course>`), in the same 15 worlds as the selection backdrops above but seen **from inside** (a cosy room or workshop at night), so opening a course feels like stepping into the subject's world. The course page is a narrow centred column (header card, sample question, five difficulty cards), so each prompt keeps a wide calm band in the middle.

How to use: send all 15 at once, one message each; each prompt is self-contained. Attach the matching selection backdrop `public/home/subjects/<slug>-bg-v1.webp` to each as the style and palette reference.

Save as `public/home/subjects/<slug>-course-v1.webp` (1536 × 1024), PNG source in `docs/art-sources/subjects/`. For the optional phone version, replace `3:2 landscape (1536 × 1024)` with `2:3 portrait (1024 × 1536)`.

## 1. cestina

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, night lighting, deep navy and indigo tones, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a cosy night-time writing room seen from inside: a wooden desk with a giant quill in an inkwell and a glowing lamp at the left, a tall window showing the same hilltop tower outside, stacked parchment scrolls and an open book at the right, golden lanterns hanging from the beams. Yellow and gold accents. Simple, uncluttered composition. Keep a wide calm, dark vertical band in the centre (about 60% of the width), because the course page puts a narrow column of cards there. Put all the detail on the left and right edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## 2. literatura

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, night lighting, deep navy and indigo tones, warm glowing lanterns, soft mist, same look as the attached reference. Scene: an interior reading hall at night: tall bookshelves with rolling ladders on both sides, a glowing pink lamp, a stack of books forming a stair at the right, pages floating up like fireflies, a round window with a crescent moon. Pink and rose accents. Simple, uncluttered composition. Keep a wide calm, dark vertical band in the centre (about 60% of the width), because the course page puts a narrow column of cards there. Put all the detail on the left and right edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## 3. anglictina

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, night lighting, deep navy and indigo tones, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a cosy riverside study at night: a window looking onto the clock tower and bridge, a red telephone booth and a red bus silhouette at the left edge, a desk lamp and an open dictionary at the right, speech-bubble shaped lanterns. Sky-blue accents with a little red. Simple, uncluttered composition. Keep a wide calm, dark vertical band in the centre (about 60% of the width), because the course page puts a narrow column of cards there. Put all the detail on the left and right edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## 4. nemcina

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, night lighting, deep navy and indigo tones, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a warm timber-framed room at night: carved wooden beams, a tiled stove glowing at the left, a pretzel-shaped hanging lamp, a window with the snowy alpine village outside, a bakery shelf with loaves at the right. Orange and amber accents. Simple, uncluttered composition. Keep a wide calm, dark vertical band in the centre (about 60% of the width), because the course page puts a narrow column of cards there. Put all the detail on the left and right edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## 5. rustina

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, night lighting, deep navy and indigo tones, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a snug winter room at night: frosted window showing onion-dome towers in snow, a samovar-like kettle and a row of nesting dolls on a shelf at the left, a thick rug, glowing coral lanterns, falling snow outside. Coral, red and cream accents. Simple, uncluttered composition. Keep a wide calm, dark vertical band in the centre (about 60% of the width), because the course page puts a narrow column of cards there. Put all the detail on the left and right edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## 6. matematika

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, night lighting, deep navy and indigo tones, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a glowing geometry workshop at night: a large compass and ruler on a stone table at the left, floating cubes, pyramids and polygons at the right, an abacus with glowing beads, stepping stones of light along the floor. No digits or symbols. Mint-green and teal accents. Simple, uncluttered composition. Keep a wide calm, dark vertical band in the centre (about 60% of the width), because the course page puts a narrow column of cards there. Put all the detail on the left and right edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## 7. dejepis

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, night lighting, deep navy and indigo tones, warm glowing lanterns, soft mist, same look as the attached reference. Scene: an ancient museum hall at night: broken marble columns and an arch framing both sides, clay amphorae on plinths, a torch on the wall, a window showing the distant castle on its hill, a stone floor with soft mist. Lilac and violet accents. Simple, uncluttered composition. Keep a wide calm, dark vertical band in the centre (about 60% of the width), because the course page puts a narrow column of cards there. Put all the detail on the left and right edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## 8. zemepis

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, night lighting, deep navy and indigo tones, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a map-maker's observatory room at night: a large globe on a stand at the left, a brass telescope at a round window showing a harbour with a sailboat, rolled maps in a rack at the right, a compass inlaid in the floor. Teal and turquoise accents. Simple, uncluttered composition. Keep a wide calm, dark vertical band in the centre (about 60% of the width), because the course page puts a narrow column of cards there. Put all the detail on the left and right edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## 9. prirodopis

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, night lighting, deep navy and indigo tones, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a night-time greenhouse and forest edge: giant glowing mushrooms and ferns at both sides, a terrarium with a small lizard, a frog on a lily pad in a pond, an owl on a branch, green fireflies. Lime and leaf-green accents. Simple, uncluttered composition. Keep a wide calm, dark vertical band in the centre (about 60% of the width), because the course page puts a narrow column of cards there. Put all the detail on the left and right edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## 10. fyzika

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, night lighting, deep navy and indigo tones, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a night-time physics workshop: a big pendulum at the left, a horseshoe magnet and a coil with arcing light, a small rocket model on a stand at the right, a prism splitting a beam of light, a glowing atom with orbiting rings high in the upper corner. Rose and pink accents with a little electric blue. Simple, uncluttered composition. Keep a wide calm, dark vertical band in the centre (about 60% of the width), because the course page puts a narrow column of cards there. Put all the detail on the left and right edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## 11. chemie

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, night lighting, deep navy and indigo tones, warm glowing lanterns, soft mist, same look as the attached reference. Scene: an alchemist's laboratory at night: shelves of bubbling flasks and glowing bottles on both sides, a cauldron with purple smoke at the left, crystals growing from the floor at the right, floating molecule chains in the air. Purple and magenta accents. Simple, uncluttered composition. Keep a wide calm, dark vertical band in the centre (about 60% of the width), because the course page puts a narrow column of cards there. Put all the detail on the left and right edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## 12. obcanka

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, night lighting, deep navy and indigo tones, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a calm council chamber at night: stone columns on both sides, a big stone scale of justice at the left, a ballot box on a plinth at the right, tall windows with the town square and its lanterns outside. Do not show any real flag or emblem. Periwinkle blue accents. Simple, uncluttered composition. Keep a wide calm, dark vertical band in the centre (about 60% of the width), because the course page puts a narrow column of cards there. Put all the detail on the left and right edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## 13. hudebka

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, night lighting, deep navy and indigo tones, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a small concert hall at night: a grand piano and a harp at the left, a giant violin leaning on the wall and a drum at the right, glowing musical notes drifting like fireflies, string lights across the ceiling, a round window with the moon. Warm gold and soft yellow accents. Simple, uncluttered composition. Keep a wide calm, dark vertical band in the centre (about 60% of the width), because the course page puts a narrow column of cards there. Put all the detail on the left and right edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## 14. francouzstina

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, night lighting, deep navy and indigo tones, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a Parisian-style café interior at night: a big arched window showing the riverside boulevard and the distant iron tower, small round tables and a striped awning at the left, croissants and baguettes on a counter at the right, flower boxes. Raspberry pink and rose accents. Simple, uncluttered composition. Keep a wide calm, dark vertical band in the centre (about 60% of the width), because the course page puts a narrow column of cards there. Put all the detail on the left and right edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## 15. spanelstina

```
Create a 3:2 landscape (1536 × 1024) background illustration. Painterly 16-bit pixel-art, crisp stepped pixels, night lighting, deep navy and indigo tones, warm glowing lanterns, soft mist, same look as the attached reference. Scene: a warm tiled courtyard room at night: arches and terracotta pots on both sides, a guitar leaning on a bench at the left, a folding fan and castanets on a table at the right, strings of red and orange paper lanterns overhead. Red, orange and terracotta accents. Simple, uncluttered composition. Keep a wide calm, dark vertical band in the centre (about 60% of the width), because the course page puts a narrow column of cards there. Put all the detail on the left and right edges and in the upper part. No text, no letters, no numbers, no logos, no people, no watermark, no UI.
```

## After generation

- Check for stray lettering or digits (clocks, signs, book spines) and for a real flag in `obcanka`.
- Check that the centre band is calm and dark; the page will add a navy shade on top.
- Nothing in the site code reads `*-course-v1.webp` yet; wiring is a small follow-up once the images exist.
