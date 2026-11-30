# Lobby pixel scene assets

The user approved the 16-bit medieval fantasy card preview on 2026-11-30 and requested implementation for every card in the homepage lobby. These ten original background scenes were generated with the built-in image generation tool using that approved preview as a style reference. They contain no interface labels; all localized copy and actions are live DOM elements.

Final assets: `public/home/lobby/<key>-scene-v1.webp`, 384 × 256 pixels, WebP quality 88. Nearest-neighbor downsampling preserves crisp pixel clusters; CSS uses `image-rendering: pixelated`. The set is approximately 590 KiB and loads lazily. Original high-resolution generation outputs are separate from the repository assets.

## Prompt template

```text
Create ONE production website CARD SCENE BACKGROUND for "<key>". The supplied image is STYLE REFERENCE ONLY: match the detailed 16-bit medieval pixel-art scenes in the upper halves of those cards. Subject: <subject>. Landscape 3:2 composition. Entire output is ONLY the illustrated scene, edge-to-edge. NO UI, NO border, NO parchment panel, NO heading, NO letters, NO text, NO numbers, NO buttons, NO watermark. Strong crisp pixel clusters, limited warm natural palette, nearest-neighbor look, subtle dithering, old 1990s fantasy RPG aesthetic. Not smooth painting, not vector or 3D. Main scene recognizable when cropped to wide 2:1 and viewed at phone size. Keep important subjects centered with background scenery at edges. Rich atmosphere and handcrafted pixel detail. No tape.
```

## Subjects

| Key | Subject |
| --- | --- |
| farm | timbered medieval barn, wheat field, vegetable beds and a white hen beside a fence, sunny green countryside |
| city | medieval half-timbered market town, stone bridge over river, castle gate, colorful pennants, sunny sky |
| economy | merchant counting room, brass balance scales, stacked gold coins, open ledger without letters, quill, chest, candle |
| pets | small cat and hound resting outside a medieval rustic cottage, herbs, flowers, wooden bowl, tranquil garden |
| daily | medieval scholar's desk by a dawn-lit window, blank parchment calendar with colored square marks but no text or numbers, hourglass and quill, new-day sunlight |
| escape | mysterious medieval stone doorway in an underground ruin, large brass key and locked chest, lanterns and moss, inviting puzzle adventure without scary figures |
| review | medieval library desk, open blank study book, quill, stacked books, small glowing crystal, warm lamplight, a place to learn and practise |
| boards | medieval tournament prize hall, golden trophy, colorful heraldic banners without writing, three low wooden podium steps, laurel leaves |
| together | a welcoming medieval tavern table with three young adventurers studying a blank map together, books and lantern, friendly teamwork |
| shop | medieval fantasy merchant shop with wooden shelves, cloaks, potion bottles, ornamental frames and treasure chests, market counter, welcoming atmosphere |

## Rendering

Keep the art in the top scene region, with a navy content area, cream site typography and raised accent-colored action underneath. The user subsequently asked to match the overall website; retain these scenes while following docs/DESIGN_LANGUAGE.md for current card surfaces. Use one link per card, not buttons baked into the image or nested interactive elements. Leave the countdown and descriptions in normal flow so text grows naturally at narrow widths and in every locale. Preserve reduced-motion and the site's motion-off setting for pixel motes and tab transitions.

