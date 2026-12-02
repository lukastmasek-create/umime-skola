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
