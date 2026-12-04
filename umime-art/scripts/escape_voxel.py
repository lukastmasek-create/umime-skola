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
from escape_scene_detail import FINISHES, floor_carving, room_relief, set_dressing, wall_joint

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
    "lab": ("#5f91aa", "#4c738f", "#779bb4"),
    "lab-2": ("#687caf", "#52678f", "#6f98b2"),
    "museum": ("#739ba8", "#577d90", "#8ba1ae"),
    "museum-2": ("#a48aa9", "#87728f", "#8ea5b5"),
    "expedition": ("#be9a73", "#a57c5c", "#71949f"),
    "expedition-2": ("#9f8390", "#826772", "#b99b6d"),
    "jungle": ("#659c79", "#4a7c68", "#7d9a8b"),
    "jungle-2": ("#579990", "#467e78", "#91a377"),
    "pirate": ("#7fa7b8", "#62889e", "#b3896a"),
    "pirate-2": ("#6d9db4", "#538299", "#8990a9"),
    "kitchen": ("#b890a6", "#9d778f", "#8ca2b5"),
    "kitchen-2": ("#76adb3", "#5a8c9a", "#a6798c"),
    "library": ("#9a82aa", "#7c6892", "#ac916f"),
    "library-2": ("#ae8792", "#8e6d81", "#7498ae"),
    "observatory": ("#536d9e", "#3f5585", "#716b9f"),
    "observatory-2": ("#727caf", "#565d92", "#7799b5"),
    "castle": ("#8497af", "#657b98", "#96849d"),
    "castle-2": ("#798ba9", "#5a7396", "#a19b77"),
}


def rgb(hex_color):
    return tuple(bytes.fromhex(hex_color[1:]))


def saturated(color):
    hue, light, saturation = colorsys.rgb_to_hls(*(channel / 255 for channel in color))
    light += 0.07 * (1 - light) * min(1, light * 5)
    saturation = min(0.90, saturation * 1.09)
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
    base = surface.inputs["Base Color"]
    if base.is_linked:
        source = base.links[0].from_node
        if source.type == "MIX_RGB" and source.blend_type == "MULTIPLY" and not source.inputs["Color1"].is_linked:
            base = source.inputs["Color1"]
    return (
        srgb(base.default_value), None,
        "glow" if surface.inputs["Emission Strength"].default_value > 0 else "",
        surface.inputs["Transmission Weight"].default_value > 0.5,
    )


def scene_geometry(objects=None, layer_of=None):
    graph = bpy.context.evaluated_depsgraph_get()
    vertices, triangles, styles = [], [], []
    for obj in bpy.context.scene.objects if objects is None else objects:
        if obj.type not in {"MESH", "FONT", "CURVE"}:
            continue
        model = obj.evaluated_get(graph)
        mesh = model.to_mesh()
        if not mesh:
            continue
        try:
            mesh.calc_loop_triangles()
            matrix = model.matrix_world
            tag = (layer_of(obj),) if layer_of else ()
            materials = [material_style(slot.material) + tag for slot in model.material_slots]
            offset = len(vertices)
            vertices.extend(matrix @ v.co for v in mesh.vertices)
            if materials:
                for triangle in mesh.loop_triangles:
                    triangles.append(tuple(offset + i for i in triangle.vertices))
                    styles.append(materials[triangle.material_index])
        finally:
            model.to_mesh_clear()
    return BVHTree.FromPolygons(vertices, triangles, all_triangles=True), styles, vertices


def voxelize(step, directions=((1, 1), (2, -1), (0, 1)), objects=None, include_occluded=False, layer_of=None):
    tree, styles, vertices = scene_geometry(objects, layer_of)
    limits = [
        (math.floor(min(v[i] for v in vertices) / step) - 1, math.ceil(max(v[i] for v in vertices) / step) + 1)
        for i in range(3)
    ]
    cells = {}
    for axis, direction in directions:
        a, b = [i for i in range(3) if i != axis]
        ray = [0, 0, 0]
        ray[axis] = direction
        ray = Vector(ray)
        start = limits[axis][0 if direction == 1 else 1] * step
        for u in range(*limits[a]):
            for v in range(*limits[b]):
                origin = [0.0, 0.0, 0.0]
                origin[a], origin[b], origin[axis] = (u + 0.5) * step, (v + 0.5) * step, start
                origin = Vector(origin)
                while True:
                    hit, normal, index, _ = tree.ray_cast(origin, ray)
                    if hit is None:
                        break
                    # A boundary plane occupies the voxel on its solid side.
                    key = tuple(math.floor(n / step) for n in hit - normal * 0.00004)
                    style = styles[index]
                    rank = (style[2] in {"wall", "floor"}, axis != 1)
                    if key not in cells or rank < cells[key][1]:
                        cells[key] = (style, rank)
                    if not include_occluded:
                        break
                    origin = hit + ray * max(step * .004, .0001)
    return cells


def face_color(style, cell, side, shade, palette, finish):
    base, alternate, texture, glass = style
    x, y, z = cell
    salt = ((x * 73856093 ^ y * 19349663 ^ z * 83492791) & 31) / 31
    noise = (salt - 0.5) * (0.105 if texture else 0.17)
    if texture == "wall":
        base, alternate = palette[:2]
        if wall_joint(x, z, finish):
            base = alternate
        noise += 0.03 * ((x // 12 + z // 7 * 2) % 4 - 1.5)
    if texture == "floor":
        grout, inlay = floor_carving(x, z, finish)
        noise -= 0.15 if grout else 0.05 if (x // 7 + z // 7) % 2 else 0
        base = palette[2]
        if inlay:
            base = tuple((2 * a + b) / 3 for a, b in zip(base, palette[3]))
    if texture == "relief":
        noise *= 0.65
    if glass:
        base = tuple(round(v * 0.80 + c * 0.20) for v, c in zip(base, (87, 181, 223)))
    light = (1.14, 0.94, 0.73)[side] * shade + noise
    if texture == "glow":
        light = (1.26, 1.18, 0.86)[side] + noise
    return tuple(max(0, min(255, round(channel * light + (9 if side == 2 and i == 2 else 0)))) for i, channel in enumerate(base))


def render(room_id, icon=False):
    width, height = (144, 144) if icon else ROOM_SIZE
    step = 0.031 if icon else 0.037
    cells = voxelize(step)
    finish = FINISHES[room_id]
    if not icon:
        room_relief(cells, step, finish)
        set_dressing(cells, step, finish, room_id.endswith("-2"))
    scale = width / (2.7 if icon else 8)
    left = -4 if icon else 0
    center = 4.5 if icon else 2.25
    image = Image.new("RGBA" if icon else "RGB", (width, height), (0, 0, 0, 0) if icon else (21, 29, 46))
    draw = ImageDraw.Draw(image)
    palette = [rgb(color) for color in (*PALETTES[room_id], finish.accent)]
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
            color = face_color(styles[style], cell, side, shade, palette, finish)
            draw.polygon([points[i] for i in corners], fill=color)
    if not icon:
        # Keep the square edges crisp while lighting the room as a whole.
        yy, xx = np.ogrid[0:height, 0:width]
        spotlight = np.exp(-3.3 * ((xx / width - 0.26) ** 2 + (yy / height - 0.24) ** 2))
        edge = ((xx / width - 0.46) ** 2 + (yy / height - 0.42) ** 2)
        light = 1.00 + spotlight * 0.12 - edge * 0.20
        pixels = np.asarray(image).astype(np.float32) * light[:, :, np.newaxis]
        pixels += spotlight[:, :, np.newaxis] * (5, 2, 0)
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
