# High-detail voxel artwork

The December 4 art direction uses small, hard-edged cubes with matte faces, stepped silhouettes and individually lit sides. The reference genres are Roblox-style building dioramas and voxel games with dense environments. The characters, scenery and props belong to Učíme.

## Completed passes

- Rebuilt all 302 shipped GLBs. Models use flat voxel faces with material-specific detail. Names, pivots, placements, skin weights, morph targets and animation tracks carry through from the authored meshes. Keep these contracts when changing assets for recoloring, costumes, accessories and poses.
- Re-rendered avatar portraits and podium figures, pet expressions, accessories, shop previews and the GLB-backed furniture thumbnails.
- Rebuilt arcade models and their matching sprite-sheet cells. The atlas metadata and canvas footprints carry through.
- Rebuilt the 14 transparent profile frames and the Farm crop stages, animals, item art and panorama.

## Remaining passes

- Rebuild profile background stills and animated loops, including the craft-only backgrounds.
- Apply the detailed voxel look to the endless-game cards, backgrounds, City, Space Base and Economy art. Farm and Pets already have their core artwork above.
- Check the active homepage and room scenery for 3D-rendered art that needs matching.

## Regeneration

Work from the repository root. Start the model conversion from the authored or pre-voxel GLBs, since the voxel pass is intended to run once on its source geometry. The preceding asset revision is `5b79c86160460018e83d426dca90492b7d118841`.

- Model conversion uses `tools/voxel/rebuild-models.mjs`, GLTF-Transform 4.4 and Draco 1.5.7. Install `@gltf-transform/core`, `@gltf-transform/extensions`, `@gltf-transform/functions` and `draco3dgltf` in a tooling directory, set `VOXEL_TOOLS` to that directory, then pass the GLB paths to the script. `--output DIR` mirrors the paths under `public/` for an isolated render.
- Arcade generation uses `node tools/arena/build-arcade-art.mjs`. Pack the already-voxelized GLBs using `node tools/voxel/rebuild-models.mjs --compress-only public/game-models/*/*.glb`.
- Model thumbnails use `node tools/voxel/render-previews.mjs <glb paths>` with installed project dependencies and Chromium. Set `CHROMIUM` if needed.
- Frames use `python tools/voxel/frames.py` with Pillow.
- Farm uses `blender -b --python umime-art/scripts/farm.py -- <render-dir>` followed by `python umime-art/scripts/farm_publish.py <render-dir>`.
