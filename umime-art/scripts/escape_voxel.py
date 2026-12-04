"""Rebuild the authored escape layouts on a cubic grid and publish WebP artwork.

Run from the repository root with Blender's Python and Pillow installed:
  blender -b --python umime-art/scripts/escape_voxel.py -- [room-id ...]

The renderer samples mesh surfaces from three directions, then shades and
projects exposed cube faces. The original model scripts supply the props,
material colors and puzzle states. State overlays store only changed pixels.
"""

import colorsys
import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image, ImageDraw

SCRIPTS = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPTS))
import escape_inner as inner
import escape_rooms as outer
import lab

ROOT = SCRIPTS.parent.parent
ART = ROOT / "public" / "escape" / "voxel"
MANIFEST = ROOT / "src" / "lib" / "escape" / "voxel-art.json"
ROOM_SIZE = (1200, 675)
SKEW_X, SKEW_Z = 0.30, 0.23
CORNERS = (
    (0, 0, 0), (1, 0, 0), (1, 0, 1), (0, 0, 1),
    (0, 1, 0), (1, 1, 0), (1, 1, 1), (0, 1, 1),
)
FACES = (
    ((0, 0, 1), (3, 2, 6, 7)),
    ((0, -1, 0), (0, 1, 2, 3)),
    ((-1, 0, 0), (0, 3, 7, 4)),
)


# Wall, grout, and floor colors are tuned together for each room.
PALETTES = {
    "lab": ("#376588", "#243d60", "#536889"),
    "lab-2": ("#414f88", "#2a305d", "#346b87"),
    "museum": ("#385c72", "#233b51", "#664c77"),
    "museum-2": ("#66466e", "#402b57", "#3c6980"),
    "expedition": ("#866043", "#523940", "#476a7c"),
    "expedition-2": ("#6c4a59", "#462e47", "#93632e"),
    "jungle": ("#2e6652", "#1a3e45", "#3d5773"),
    "jungle-2": ("#32736d", "#234d5b", "#666e37"),
    "pirate": ("#4d6d86", "#2b4664", "#865139"),
    "pirate-2": ("#355c7d", "#203956", "#5f4674"),
    "kitchen": ("#856075", "#573c61", "#566c8a"),
    "kitchen-2": ("#4d7b85", "#33526a", "#7c4256"),
    "library": ("#685581", "#433960", "#98703d"),
    "library-2": ("#764d58", "#512f47", "#395a76"),
    "observatory": ("#273665", "#182448", "#4b447a"),
    "observatory-2": ("#43427e", "#2b2b58", "#366487"),
    "castle": ("#536486", "#36445e", "#674c66"),
    "castle-2": ("#4a5777", "#2b365a", "#6a6541"),
}


def rgb(hex_color):
    return tuple(bytes.fromhex(hex_color[1:]))


def saturated(color):
    hue, light, saturation = colorsys.rgb_to_hls(*(channel / 255 for channel in color))
    saturation = min(0.94, saturation * 1.18)
    return tuple(round(channel * 255) for channel in colorsys.hls_to_rgb(hue, light, saturation))


def srgb(rgb):
    return tuple(round(255 * min(1, max(0, c)) ** (1 / 2.2)) for c in rgb[:3])


def material_style(material):
    if not material or not material.use_nodes:
        return (160, 165, 179), None, "", False
    nodes = material.node_tree.nodes
    surface = nodes.get("Principled BSDF")
    if surface is None:
        return (160, 165, 179), None, "", False
    for node in nodes:
        if node.type == "TEX_BRICK":
            return srgb(node.inputs["Color1"].default_value), srgb(node.inputs["Mortar"].default_value), "wall", False
        if node.type == "TEX_CHECKER":
            return srgb(node.inputs["Color1"].default_value), srgb(node.inputs["Color2"].default_value), "floor", False
    return (
        srgb(surface.inputs["Base Color"].default_value), None,
        "glow" if surface.inputs["Emission Strength"].default_value > 0 else "",
        surface.inputs["Transmission Weight"].default_value > 0.5,
    )


def scene_geometry():
    graph = bpy.context.evaluated_depsgraph_get()
    vertices, triangles, styles = [], [], []
    for obj in bpy.context.scene.objects:
        if obj.type not in {"MESH", "FONT", "CURVE"}:
            continue
        model = obj.evaluated_get(graph)
        mesh = model.to_mesh()
        if not mesh:
            continue
        try:
            mesh.calc_loop_triangles()
            matrix = model.matrix_world
            materials = [material_style(slot.material) for slot in model.material_slots]
            offset = len(vertices)
            vertices.extend(matrix @ v.co for v in mesh.vertices)
            if materials:
                for triangle in mesh.loop_triangles:
                    triangles.append(tuple(offset + i for i in triangle.vertices))
                    styles.append(materials[triangle.material_index])
        finally:
            model.to_mesh_clear()
    return BVHTree.FromPolygons(vertices, triangles, all_triangles=True), styles, vertices


def voxelize(step):
    tree, styles, vertices = scene_geometry()
    limits = [
        (math.floor(min(v[i] for v in vertices) / step) - 1, math.ceil(max(v[i] for v in vertices) / step) + 1)
        for i in range(3)
    ]
    cells = {}
    for axis, direction in ((1, 1), (2, -1), (0, 1)):
        a, b = [i for i in range(3) if i != axis]
        ray = [0, 0, 0]
        ray[axis] = direction
        ray = Vector(ray)
        start = limits[axis][0 if direction == 1 else 1] * step
        for u in range(*limits[a]):
            for v in range(*limits[b]):
                origin = [0.0, 0.0, 0.0]
                origin[a], origin[b], origin[axis] = (u + 0.5) * step, (v + 0.5) * step, start
                hit, normal, index, _ = tree.ray_cast(Vector(origin), ray)
                if hit is None:
                    continue
                # Move inward so a plane exactly on a grid boundary occupies its own block.
                key = tuple(math.floor(n / step) for n in hit - normal * 0.00004)
                style = styles[index]
                rank = (style[2] in {"wall", "floor"}, axis != 1)
                if key not in cells or rank < cells[key][1]:
                    cells[key] = (style, rank)
    return cells


def face_color(style, cell, side, shade, palette):
    base, alternate, texture, glass = style
    x, y, z = cell
    salt = ((x * 73856093 ^ y * 19349663 ^ z * 83492791) & 31) / 31
    noise = (salt - 0.5) * (0.13 if texture else 0.17)
    if texture == "wall":
        base, alternate = palette[:2]
        if z % 7 == 0 or (x + (3 if z // 7 % 2 else 0)) % 12 == 0:
            base = alternate
        noise += 0.035 * ((x // 12 + z // 7) % 3 - 1)
    if texture == "floor":
        noise -= 0.13 if (x // 6 + z // 6) % 2 else 0
        base = palette[2]
    if glass:
        base = tuple(round(v * 0.80 + c * 0.20) for v, c in zip(base, (87, 181, 223)))
    light = (1.11, 0.89, 0.67)[side] * shade + noise
    if texture == "glow":
        light = (1.26, 1.18, 0.86)[side] + noise
    return tuple(max(0, min(255, round(channel * light + (9 if side == 2 and i == 2 else 0)))) for i, channel in enumerate(base))


def render(room_id, icon=False):
    width, height = (144, 144) if icon else ROOM_SIZE
    step = 0.045 if icon else 0.056
    cells = voxelize(step)
    scale = width / (2.7 if icon else 8)
    left = -4 if icon else 0
    center = 4.5 if icon else 2.25
    image = Image.new("RGBA" if icon else "RGB", (width, height), (0, 0, 0, 0) if icon else (21, 29, 46))
    draw = ImageDraw.Draw(image)
    palette = [rgb(color) for color in PALETTES[room_id]]
    styles = {}

    def project(x, y, z):
        x, y, z = x * step, y * step, z * step
        return (
            round(width / 2 + (x - left - y * SKEW_X) * scale),
            round(height / 2 - (z - center + y * SKEW_Z) * scale),
        )

    for cell in sorted(cells, key=lambda p: (p[1] + p[0] * SKEW_X - p[2] * SKEW_Z, p), reverse=True):
        x, y, z = cell
        style = cells[cell][0]
        points = [project(x + dx, y + dy, z + dz) for dx, dy, dz in CORNERS]
        shade = 1.0 if icon else 0.97 + 0.065 * (1 - min(1, abs(x * step) / 4))
        for side, (direction, corners) in enumerate(FACES):
            neighbor = tuple(coord + d for coord, d in zip(cell, direction))
            if neighbor in cells:
                continue
            if style not in styles:
                styles[style] = (saturated(style[0]), *style[1:])
            color = face_color(styles[style], cell, side, shade, palette)
            draw.polygon([points[i] for i in corners], fill=color)
    if not icon:
        # Keep the square edges crisp while lighting the room as a whole.
        yy, xx = np.ogrid[0:height, 0:width]
        light = 1.03 - 0.19 * ((xx / width - 0.38) ** 2 + (yy / height - 0.37) ** 2)
        pixels = np.asarray(image).astype(np.float32) * light[:, :, np.newaxis]
        image = Image.fromarray(np.uint8(np.clip(pixels, 0, 255)))
    return image, len(cells)


def save_patch(base, changed, path):
    difference = np.any(np.asarray(base) != np.asarray(changed), axis=2)
    ys, xs = np.nonzero(difference)
    if not len(xs):
        raise ValueError(f"No voxel state change in {path}")
    bounds = (int(xs.min()), int(ys.min()), int(xs.max() + 1), int(ys.max() + 1))
    patch = changed.crop(bounds).convert("RGBA")
    x, y, right, bottom = bounds
    patch.putalpha(Image.fromarray((difference[y:bottom, x:right] * 255).astype("uint8")))
    patch.save(path, method=5, lossless=True)
    return [x, y, right - x, bottom - y]


def publish(id, build, default, states, icons, notes):
    folder = ART / id
    items_folder = folder / "items"
    items_folder.mkdir(parents=True, exist_ok=True)
    build(default)
    base, count = render(id)
    base.save(folder / "room.webp", quality=89, method=5)
    if not id.endswith("-2"):
        base.resize((640, 360), Image.Resampling.LANCZOS).save(folder / "cover.webp", quality=84, method=5)
    renders = {"room": base}
    patches = {}
    for name, changes, compare in states:
        build({**default, **changes})
        changed, _ = render(id)
        patches[name] = save_patch(renders[compare], changed, folder / f"{name}.webp")
        renders[name] = changed
    for name, build_icon in {**icons, **notes}.items():
        lab.icon_scene()
        build_icon()
        render(id, icon=True)[0].save(items_folder / f"{name}.webp", quality=90, method=5)
    print(f"{id}: {count:,} cube cells, {len(patches)} states", flush=True)
    return patches


def models():
    for name, build in outer.ROOMS.items():
        states = [
            ("b", {"b_open": True}, "room"),
            ("d", {"d_used": True}, "room"),
            ("e", {"e_on": True}, "room"),
            ("door", {"door_open": True, "e_on": True}, "e"),
        ]
        notes = {f"note{n}": lambda n=n: outer.i_note(n) for n in range(1, 5)}
        yield name, build, outer.DEFAULT, states, outer.ICONS[name], notes
    for name, build in inner.ROOMS.items():
        states = [
            ("b", {"b_open": True}, "room"),
            ("d", {"d_used": True}, "room"),
            ("door", {"door_open": True}, "room"),
        ]
        notes = {f"note{n}": lambda n=n: outer.i_note(n) for n in range(1, 4)}
        yield f"{name}-2", build, inner.DEFAULT, states, inner.ICONS[name], notes
    states = [
        ("cabinet", lab.STATES["cabinet_open"], "room"),
        ("vent", lab.STATES["vent_used"], "room"),
        ("computer", lab.STATES["pc_on"], "room"),
        ("danger", lab.STATES["reactor_warn"], "room"),
        ("critical", lab.STATES["reactor_crit"], "room"),
        ("door", lab.STATES["door_open"], "computer"),
    ]
    yield "lab", lab.build_room, lab.DEFAULT, states, lab.ICONS, {}


def main():
    args = set(sys.argv[sys.argv.index("--") + 1:]) if "--" in sys.argv else set()
    scenes = list(models())
    missing = args - {scene[0] for scene in scenes}
    if missing:
        raise ValueError(f"Unknown escape rooms: {', '.join(sorted(missing))}")
    manifest = json.loads(MANIFEST.read_text()) if args and MANIFEST.exists() else {}
    for scene in scenes:
        if not args or scene[0] in args:
            manifest[scene[0]] = publish(*scene)
    MANIFEST.write_text(json.dumps(manifest, separators=(",", ":"), indent=2) + "\n")


if __name__ == "__main__":
    main()
