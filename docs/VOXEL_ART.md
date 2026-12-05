# High-detail voxel artwork

The December 4 art direction uses small, hard-edged cubes with matte faces, stepped silhouettes and individually lit sides. The reference genres are Roblox-style building dioramas and voxel games with dense environments. The characters, scenery and props belong to Učíme.

## Completed passes

- Rebuilt all 302 shipped GLBs. Models use flat voxel faces with material-specific detail. Names, pivots, placements, skin weights, morph targets and animation tracks carry through from the authored meshes. Keep these contracts when changing assets for recoloring, costumes, accessories and poses.
- Re-rendered avatar portraits and podium figures, pet expressions, accessories and shop previews. Re-rendered the room and furniture with the existing camera and floor anchors. Town's character strips now use the same models and clips as its live figures.
- Rebuilt the Town map from the original scene and render camera. It keeps both building occlusion layers, all walk paths, and the original coordinates of doors, signs and pickup spots.
- Rebuilt arcade models and their matching sprite-sheet cells. The atlas metadata and canvas footprints carry through.
- Rebuilt the 14 transparent profile frames and the Farm crop stages, animals, item art and panorama. Live profile figures display the worn frame during and after their transitions.
- Rebuilt all 40 profile backgrounds and 30 animated loops. The homepage has seasonal voxel landscapes for daylight, dusk, night and Christmas. The dashboard has matching moonlit cards, sidebar and responsive backdrops.
- Updated all five endless game card scenes and route backgrounds. City has regenerated day, night, rotation, transport and terrain sprites from its map renderer. Space Base has new modules, all corridor connections, ships and destination art.
- Rebuilt the reward sprites, display cabinet, shop wheel, live leaderboard podium and pet toys. The wheel sectors follow `WHEEL_PRIZES`, and the cabinet keeps the existing shelf positions.

- Arcade pass 2 (2026-12-05): `tools/arena/arcade-models.mjs` samples a denser grid (largest extent / 60 instead of / 42). `tools/arena/build-arcade-art.mjs` renders sprite cells at 2× (`res: 2` in each regenerated group of `<game>.json`; `Sprites.draw` reads it, so in-game sizes are unchanged), with stronger top light and darker sides, plus a thin ink outline (`#1b1830`) around each silhouette. Cells that are not generated from models are upscaled from the previous sheet. GLBs are re-packed with `--compress-only`.
- Arcade pass 3 (2026-12-05): grid density / 88 and 3× sprite cells (`res: 3`). Every arcade model gained surface detail inside its existing outline (so sprite footprints stay put): fruit shine and texture, ship stripes and rivets, alien mouths, teeth and cheek spots, ghost blush and shine, snake scales and nostrils, brick and block rivets and shine stripes, gem sparkles, barrel staves, ladder and girder bolts. The whack-a-mole figure is now a real star-nosed mole (`mole()` in `tools/arena/arcade-models.mjs`): no outer ears, velvet fur, star nose, beady eyes, whiskers, buck teeth and spade paws with claws; each frame has its own expression (twitching whiskers while rising, wide eyes peeking, X eyes when hit, closed eyes and stars when stunned, happy eyes and waving paws on a win).
- Arcade pass 4 (2026-12-05): the Pac-Man maze, pellets and every explosion are chunky voxel cubes. These sprites come from raw unit cubes (`rawShape()` in `tools/arena/arcade-models.mjs`, `userData.raw` skips re-voxelizing) with a fixed sprite extent (`userData.frame`, read by `renderSprite`), so maze tiles meet edge to edge and animation frames keep one scale. Maze tiles (`pacman/bludiste`) are a 10×10 top-down grid with 4-cube arms, a lighter rim and darker speckles; the rim pattern is symmetric, so the 90° rotations in `drawMazeSprites` still join. Pellets, power pellets and cherries (`pacman/tecky`), the 8-frame cube fireball with debris (`space/vybuch`), the hammer hit star (`mole/bum`) and dirt clods (`mole/hlina`) are tilted cube clusters that show three faces. The Space shockwave ring is drawn at runtime as a ring of `drawVoxelCube` cubes instead of a stroked circle.

## Surface finish

The GLB finish adds warm upward faces and cooler side shadows through vertex color. It uses each model's authored normals, palette, materials and animation data. Glass and emissive parts receive a lighter pass. Procedural figures and transformation forms use the same warm-top lighting with their existing baked corner shadows. Arcade sprite sheets apply the finish to the colors from their shared model generator.

The second finish pass picks out exposed voxel ridges and adds material-specific detail to all 302 GLBs. Masonry uses staggered joints, timber uses directional grain, metal uses panel seams and bright fasteners, and cloth and skin get a softer grain. The tones are baked into a bounded vertex palette using the authored topology and material bindings. Procedural figures and forms also get finer plank seams, masonry highlights, foliage clusters and brushed metal.

- Runtime voxel pass (2026-12-05): `src/lib/voxel-geometry.ts` ports the surface voxelizer for three.js scenes built in code. `voxelizeObject(root, unit, cache, minCells)` swaps each plain mesh for a cube-surface version once at load. Big parts share one lattice; small parts get at least `minCells` cubes across. Later parts in the tree are lifted slightly so details never flicker against what they sit on. Textured meshes and faint transparent glass, beams and shadows stay smooth. Copies of built-in shapes are cached by type and parameters. The Runner uses it for the hero (0.03, fine), the crew of up to 30 (0.055, five cells minimum, about the same triangle count as before), the boss, gates, side aliens, beacons, UFOs, rockets and coins. Its confetti, sparks, dust and boss projectiles are cubes. Animations move whole parts, so they are unchanged. Minesweeper draws raised voxel tiles and a cube bomb with a blinking fuse, and Defense enemies use the voxel aliens from the Galaxy Defence sheet with their four-frame idle loop.

## Motion

Live avatars scatter and regroup as colored cubes when the player switches or customizes them. Pets assemble on entry and change scale through the same transition when they grow. The motion samples the actual mesh surfaces and paints at most 1,600 cubes in one Three.js draw call. It hands back to the existing model, material and animation system at the end of the effect.

A 1.55-second transition scans the old shape, carries its material, texture and vertex colors into the spiral, and lands directly in the new cells from the bottom up. Cubes change grid size as they travel. Extra cubes grow from their source or shrink into their destination when the number of cells changes. A second transformation can continue from the visible cube positions, colors and rotation. A short flash, ground ring and sparks mark the reveal. All effects are children of the transition mesh (`components/voxel-morph.ts`).

Transformation forms and SVG-avatar figures (`lib/voxel-forms.ts`, rendered by `components/voxel-form.ts`) are authored on a coarse grid. Each cell is split into 2 × 2 × 2 sub-cells. `fine` and `surface` paint details at that finer scale, such as rivets, window frames, stripes and eye highlights. The model bakes ambient occlusion, top light, overhang shadows and material patterns into each sub-cell: planks, brick courses, leaf clumps, tire tread and glass glints. Materials map to paint, metal, glass, clear-dome and glow shading. Forms can carry up to three real point lights, additive light cones such as headlights, lighthouse beams and tractor beams, and ground or water ripples. They also support soft halos around glowing parts and twinkle and chase lights. Parts can orbit, as gulls, fish and Ferris wheel gondolas do, and bob. Particles can change color over their life (fire), slow down (smoke) and swirl (sparkles).

City and Space Base reveal new placements in staggered cells and release cubical fragments on removal. Farm crops step into view as they grow and shed cubes on harvest. Economy uses gold voxel bursts after confirmed gains, including in the bank. An idle route begins with a staggered voxel wipe under the controls. Library cards show their own short loop on hover or keyboard focus. Space Base launches a rocket, Pets hop, Farm crops grow, City traffic rolls, and Economy drops coins onto a stack. Motion follows the site setting and the system preference.

The shop wheel scatters at its final angle and reforms on its stand. The reward chest lid opens around its rear hinge. Coins turn, and badges, gems and trophies have short highlight loops with static images for reduced motion.

The approach draws from [MagicaVoxel's frame-based animation tools](https://github.com/ephtracy/ephtracy.github.io), [MonoGame's screen wipe tutorial](https://docs.monogame.net/articles/tutorials/advanced/2d_shaders/05_transition_effect/index.html) and [Three.js instanced meshes](https://threejs.org/docs/pages/InstancedMesh.html).

### Transition choreography

Profile forms choose a path that suits their motion. Flying forms use the spiral, ground vehicles build from two interleaved ribbons, and stationary forms open into a radial burst. Water forms and the return to the avatar rebuild from the top down. The profile dissolves the outgoing surface into a cube scan and reveals the new surface during the last part of the assembly. It holds the captured poses through the handoff and samples the actual positions of articulated form parts. Pet entrances cascade, growth bursts outward, and race cars and boats use the same ribbon and cascade paths.

### Profile characters and forms

The 67 avatar GLBs and seven wearable GLBs use a 112-cell grid along the longest model dimension, with surface culling and Draco compression. The GLB `extras.ucimeProfileVoxelDetail` records each model's voxel, triangle and material counts. The portraits and wearable previews use the rebuilt geometry.

Every avatar cycle starts with a plane, sailboat and car, then shows its original themed forms before returning to the character. Click the portrait or use Enter or Space on the focused avatar. Vehicles use the character's palette and carry over its authored options, such as ears, a tail or a haunted sail. The detailed models add moving ailerons, brass hull fittings, and grille and body trim.

The profile mesher subdivides exposed faces and shades the smaller tiles by material. This brings out sailboat planks, tire treads, masonry and metal seams. The preview uses a single display LOD and no physics colliders on desktop and mobile. Each generated group's `userData.voxelStats` reports the main mesh counts. These examples exclude the instanced morph cubes and other effects.

| Form | Surface voxels | LOD0 triangles | Materials |
| --- | ---: | ---: | ---: |
| Plane | 3,250 | 53,676 | 6 |
| Sailboat | 4,684 | 97,584 | 3 |
| Car | 1,984 | 44,396 | 5 |
| Observatory | 29,514 | 299,496 | 5 |
| Reef Gate | 21,173 | 200,720 | 2 |
| Sky Citadel | 20,932 | 215,464 | 3 |
| Clockwork Beetle | 17,354 | 191,680 | 4 |
| Frost Mammoth | 17,677 | 194,720 | 1 |
| Lantern Moth | 16,272 | 171,832 | 2 |
| Aurora Drake | 13,831 | 165,536 | 3 |
| Orbital Greenhouse | 23,971 | 269,872 | 4 |
| Clockwork Airship | 12,372 | 135,360 | 5 |

### Hitch-free transforms (2026-12-04)

Transformation forms are built once per form and options (`lib/voxel-forms.ts` `formKey`) into a colour- and size-independent template with hidden faces culled and corner lighting baked in. Templates and their coloured geometry are cached per palette. The profile owns its dissolving materials and keeps a smaller separate geometry cache for the denser templates. Beam, ring and halo materials are pooled. Every lit form carries three point lights, with unused lights at zero intensity.

The morph keeps one pool of cubes, sparks, rings and flash per scene (`components/voxel-morph.ts`) and never disposes their materials between morphs; callers free it with `disposeVoxelMorphPool` on unmount. `prewarmVoxelMorph` compiles the rig and the visible model under the loading state, `compileVoxelForms` compiles the shared form materials, and `prewarmVoxelForms` / `prewarmVoxelFigure` build forms in idle time. `startVoxelMorph(..., { stage })` compiles the target during the scatter, and profile avatars prepare their next form in idle time (`warmVoxelTarget`) so a click only swaps visibility; old forms are disposed a few calm frames after landing. Pose capture caches texture colours per texture and triangle samples per geometry, and the race captures each racer's poses once at load. A slow frame slows the morph rather than skipping part of it. Cubes ease along a spiral, lift as the scan ring releases them, land bottom-up with a short spring and blend from old to new colours; the flash takes the new shape's tint and the glow is damped so it does not blow out.

## Regeneration

Work from the repository root. Start the model conversion from the authored or pre-voxel GLBs, since the voxel pass is intended to run once on its source geometry. The preceding asset revision is `5b79c86160460018e83d426dca90492b7d118841`.

- Model conversion uses `tools/voxel/rebuild-models.mjs`, GLTF-Transform 4.4 and Draco 1.5.7. Install `@gltf-transform/core`, `@gltf-transform/extensions`, `@gltf-transform/functions` and `draco3dgltf` in a tooling directory, set `VOXEL_TOOLS` to that directory, then pass the GLB paths to the script. `--output DIR` mirrors the paths under `public/` for an isolated render.
- For the surface finish on existing voxelized models, run `node tools/voxel/rebuild-models.mjs --finish-only <glb paths>`. The finish version is stored in each GLB so the same pass can be rerun safely.
- Arcade generation uses `node tools/arena/build-arcade-art.mjs`. Pack the already-voxelized GLBs using `node tools/voxel/rebuild-models.mjs --compress-only public/game-models/*/*.glb`. Use `node tools/arena/build-arcade-art.mjs --sprites-only` to refresh just the sprite sheets with the shared colors.
- Model thumbnails use `node tools/voxel/render-previews.mjs <glb paths>` with installed project dependencies and Chromium. Set `CHROMIUM` if needed.
- Frames use `python tools/voxel/frames.py` with Pillow.
- Farm uses `blender -b --python umime-art/scripts/farm.py -- <render-dir>` followed by `python umime-art/scripts/farm_publish.py <render-dir>`.
- Backgrounds and dioramas use `python tools/voxel/environments.py [banners] [home] [dashboard] [games] [motion]`. Space Base uses `python tools/voxel/base-art.py`.
- Equipped profile banners use the 1,200 × 400 Canopy Rise loops in `public/cosmetics/banners/canopy-rise/`. `python tools/voxel/canopy.py` regenerates the eight-second diorama loops and their first-frame posters with NumPy, Pillow, ModernGL with EGL, and FFmpeg. Use `--stills` to review four camera poses or pass individual banner IDs to rebuild them. The renderer subdivides exposed faces more finely near the camera and animates objects such as ships, flags, jellyfish and the space-base rocket. Bump `CANOPY_REVISION` in `ProfileBanner.tsx` when shipping new assets to refresh cached copies. Prastarý háj uses the individually rendered Canopy Rise master, which the default batch skips.
- City uses `node tools/voxel/city-art.mjs`, with `@napi-rs/canvas` installed in `VOXEL_TOOLS`. The output stays in the native City projection.
- Room sprites use the same Blender/Pillow pipeline as Farm. Render `room.py` and `room_iso.py` into a working directory, then publish the room images with the existing `room_publish.py` and `room_iso_publish.py` tools.
- Town uses `blender -b --python umime-art/blender/mestecko_hub.py -- --voxel`, then `python umime-art/encode.py hub_voxel`. The map and both depth layers must come from the same render. Use `node tools/voxel/render-previews.mjs public/home/mesto3d/*.glb` for the character strips.
- Rewards and the display cabinet use `python tools/voxel/rewards.py`. The spinning wheel, storefront and shatter atlas use `python tools/wheel-disk.py`.

## Preview assets

- [Wizard figure](../public/avatars-3d/wizard-postava.webp)
- [Town map](../public/home/mesto/hub.webp)
- [Christmas panorama](../public/home/christmas/page-v1.webp)
- [Space Base rocket loop](../public/arena/idle-zakladna-motion.webp)
- [Opening chest](../public/rewards/truhla-otevreni.webp)
