"""Render a Blender sprite from the exposed faces of its sampled voxel grid."""

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
from PIL import Image, ImageDraw

from escape_voxel import voxelize

CORNERS = (
    (0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0),
    (0, 0, 1), (1, 0, 1), (1, 1, 1), (0, 1, 1),
)
SIDES = {
    (0, -1): (0, 3, 7, 4), (0, 1): (1, 2, 6, 5),
    (1, -1): (0, 1, 5, 4), (1, 1): (2, 3, 7, 6),
    (2, -1): (0, 1, 2, 3), (2, 1): (4, 5, 6, 7),
}


def render_voxel_sprite(scene, path):
    bpy.context.view_layer.update()
    camera = scene.camera
    width, height = scene.render.resolution_x, scene.render.resolution_y
    transparent = scene.render.film_transparent
    orthographic = camera.data.type == "ORTHO"
    step = camera.data.ortho_scale / (108 if transparent else 184) if orthographic else .075
    view = camera.rotation_euler.to_matrix() @ Vector((0, 0, 1))
    faces = [(axis, 1 if view[axis] >= 0 else -1) for axis in range(3) if abs(view[axis]) > .0001]
    if not orthographic:
        faces = [(axis, sign) for axis in range(3) for sign in (-1, 1)]
    objects = [obj for obj in scene.objects if not obj.hide_render and not obj.is_shadow_catcher]
    cells = voxelize(step, [(axis, -sign) for axis, sign in faces], objects, include_occluded=True)
    mode = "RGBA" if transparent else "RGB"
    image = Image.new(mode, (width * 2, height * 2), (0, 0, 0, 0) if transparent else (174, 221, 239))
    draw = ImageDraw.Draw(image)

    def project(p):
        point = world_to_camera_view(scene, camera, Vector(p) * step)
        return (point.x * width * 2, (1 - point.y) * height * 2)

    origin = project((0, 0, 0))
    plane_axes = []
    for axis in range(3):
        vec = [0, 0, 0]
        vec[axis] = 1
        point = project(vec)
        plane_axes.append((point[0] - origin[0], point[1] - origin[1]))
    corner_offsets = [(sum(p[a] * plane_axes[a][0] for a in range(3)),
                       sum(p[a] * plane_axes[a][1] for a in range(3))) for p in CORNERS]
    light = (.79, .93, 1.12)
    camera_grid = camera.location / step
    visible = sorted(cells, key=lambda p: sum(p[a] * view[a] for a in range(3)))
    for x, y, z in visible:
        cell = (x, y, z)
        style, _ = cells[cell]
        color, grout, kind, _ = style
        if kind == "wall" and grout:
            if x % 33 == (z // 7 % 2) * 16 or y % 7 == 0:
                color = grout
        variation = 1 + (((x * 73856093 ^ y * 19349663 ^ z * 83492791) & 31) - 15) * .004
        px = origin[0] + sum(cell[a] * plane_axes[a][0] for a in range(3))
        py = origin[1] + sum(cell[a] * plane_axes[a][1] for a in range(3))
        for axis, sign in faces:
            if not orthographic and sign * (camera_grid[axis] - cell[axis] - (1 if sign > 0 else 0)) <= 0:
                continue
            neighbor = tuple(v + (sign if i == axis else 0) for i, v in enumerate(cell))
            if neighbor in cells:
                continue
            shade = variation * (1.14 if kind == "glow" else light[axis])
            tint = tuple(min(255, round(c * shade)) for c in color)
            indices = SIDES[axis, sign]
            corners = [(px + corner_offsets[i][0], py + corner_offsets[i][1]) for i in indices] if orthographic else [
                project(tuple(value + delta for value, delta in zip(cell, CORNERS[i]))) for i in indices
            ]
            draw.polygon([(round(x), round(y)) for x, y in corners], fill=tint)
    image.resize((width, height), Image.Resampling.LANCZOS).save(path)
