# Cinematic preview of the live site

`nahled.mp4` (1920×1080, 30 fps, about 3 min 20 s, no audio) is a recording of the real site at https://ucimesehrou.org/cs
driven by Playwright as a guest. Nothing is registered, bought, saved or posted.

Route: homepage hero, game lobby (tabs Hry, Výzvy, Spolu), course categories, subjects, in-list course search, course levels,
game picker, a played round of Obrana galaxie, a played round of Výstup na vrchol (50:50 and Publikum lifelines), site search,
shop, daily quiz, leaderboards, closing card. Captions are Czech and live in `T` at the top of `record.mjs`.

## Re-record

```
node marketing/nahled/record.mjs
BASE_URL=http://localhost:3000 node marketing/nahled/record.mjs
```

Needs `playwright-core` (already a devDependency), Chromium and `ffmpeg` on PATH. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`
if Playwright's own Chromium is not installed. The raw take and a guest cookie state go to `.work/` (ignored).
`overlay.js` is the camera layer: cursor, click ripples, vignette, lower-third captions, title cards.
Game answers in Výstup na vrchol are not chosen for correctness, so the outcome differs per take.
