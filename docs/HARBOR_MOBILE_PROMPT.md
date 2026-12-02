# Harbor walk: portrait (mobile) version, prompt for GPT

Source for the desktop clip: `harbor-walk-web.mp4`, 2560×1440, 60 fps, 5 s, supplied by the user. The site plays it (`public/auth/harbor-walk.mp4`, plus a reversed copy) between `/registrace` and `/prihlaseni`. Phones currently get that landscape clip cropped with `object-fit: cover`, which cuts the pier and the boat off. This prompt asks for a native 9:16 version.

Attach to the request: `public/auth/harbor-start.webp`, `public/auth/harbor-end.webp`, and a few frames from the middle of the desktop clip (for example at 1 s, 2.5 s and 4 s). Ask for the two stills first and the video second: if the stills are wrong, the video will be too.

## Step 1: two portrait stills (image generation)

```
Create two 9:16 portrait illustrations (1080 × 1920) of the SAME harbor scene as the attached reference images, redrawn natively for a vertical phone screen. Do not simply crop the references: recompose them so that everything important fits the tall frame. Match the references exactly in art style (detailed painterly pixel-art illustration, crisp stepped pixels, dusk palette), colour palette (deep indigo and violet water and sky, warm amber lantern light, a pink-orange sunset band on the horizon) and every landmark.

Image A, "start" (matches harbor-start.webp), wide shot: top third is the sky with a full moon, purple clouds, snow-capped mountains and a castle on a green cliff with a waterfall. The lighthouse with its light beam stands on a rocky headland at the right. The middle is the dark sea with a sailing ship (cream sail, purple flag with a gold compass emblem, string lights along the rigging) and, on the ship, a small wooden hut with a flower-covered roof, two glowing windows and an arched wooden door with a ring knocker. The lower third is a wooden pier with rope railings and glowing lanterns on the posts leading straight away from the camera to the hut's door. Left foreground: a blossoming cherry branch with a hanging lantern, a stone archway and flowered stone steps. The pier and the door sit on the vertical centre line, with the door at roughly 45% from the top.

Image B, "end" (matches harbor-end.webp), close shot from the same spot after walking to the door: the arched wooden door is centred horizontally and fills about 35% of the frame width, slightly above the vertical middle. Above it the flower-covered roof, with purple, pink and white flowers and vines, and the two warm glowing windows beside it. The edge of the sail is at top left, with dark water at the left and right edges. In the foreground the pier planks lead to the door, with rope railings and posts at both sides, and one lantern glowing at the bottom left.

Both images: the same pier, the same camera height and the same centre line, so that one can zoom smoothly into the other. No text, no people, no watermark, no UI.
```

## Step 2: the video (video generation, image-to-video)

```
Make a 5-second vertical 9:16 video (1080 × 1920, 24 fps or higher) using the attached Image A as the exact first frame and Image B as the exact last frame. Same illustration style throughout: painterly pixel art, no photorealism, no style drift, no new objects.

Camera: one continuous, steady, forward dolly along the centre of the wooden pier, as if walking toward the arched door at a calm pace, with a gentle walking bob (tiny vertical sway, about 1% of frame height, about 2 steps per second) and a smooth ease-in-out so the first and last 10% of the clip move slowly. No cuts, no whip pans, no rotation, no roll. The camera stays at standing eye height and keeps the pier on the vertical centre line. The zoom is continuous: the lighthouse, the cliffs and the mountains slide out of the frame toward the edges and the top, the ship and hut grow, and the last second settles on the door.

Ambient motion, subtle and loop-safe: the water shimmers and ripples; the sunset reflection glitters on the sea; lantern flames flicker gently; the string lights twinkle; the pennant and the sail ripple in a light breeze; cherry petals drift past the camera in the first two seconds; the lighthouse beam sweeps slowly; stars twinkle. Nothing moves faster than the camera.

Keep the door, the roof flowers and the lanterns sharp, with no morphing or melting. Do not add people, animals, text, logos, subtitles or sound.
```

## Checks before sending the result to the site

- First frame equals Image A and last frame equals Image B (the page shows these as backdrops before and after the walk, so a mismatch is visible as a jump).
- Door horizontally centred in the last frame; form card sits over the middle of the screen on phones, so keep the door and lanterns readable behind a dark scrim.
- No stutter or morphing in the roof flowers and the rope railings.

## Files to deliver back

Save the generated pieces under these names (the site code will pick them up):

- `public/auth/harbor-walk-m.mp4`, `public/auth/harbor-start-m.webp`, `public/auth/harbor-end-m.webp`

The reversed clip for the way back is made with `ffmpeg -vf reverse`, so GPT only needs to produce the forward version. The site currently has no code that reads the `-m` files; wiring (serving them below 768 px wide, plus the reversed copy) is a small follow-up once they exist.
