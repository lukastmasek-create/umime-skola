"""Cute models for the video series, built with the bpy module and exported as GLB.

    python3.13 -m venv .venv && .venv/bin/pip install bpy==5.3.0
    .venv/bin/python blender/modely.py            # writes public/modely/*.glb

Conventions: Z up in Blender, the model faces -Y (becomes +Z in glTF). Origin = centre of the base.
Mesh scale/rotation is baked into the geometry (location stays), so the ink outline that three.js
adds at load time has an even thickness. Objects named EyeL / EyeR are blinked by the renderer.
"""
import math
import os
import sys

import bpy  # must come before bmesh when bpy is used as a module
import bmesh
from mathutils import Euler, Matrix, Vector

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "modely")

PAL = {
    "ink": "#16132b", "cream": "#fff3d6", "white": "#ffffff", "blue": "#3248f0", "sky": "#8fd0ff",
    "mint": "#4ade9c", "yellow": "#ffc933", "coral": "#ff5a3c", "pink": "#ff8fa3", "orange": "#ffb26b",
    "steel": "#dfe8f5", "screen": "#1c1936",
}
_mats = {}


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]


def mat(key, rough=0.5, glow=0.0, metal=0.0):
    k = (key, rough, glow, metal)
    if k not in _mats:
        m = bpy.data.materials.new(f"{key}_{len(_mats)}")
        m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = srgb(PAL[key])
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metal
        if glow:
            b.inputs["Emission Color"].default_value = srgb(PAL[key])
            b.inputs["Emission Strength"].default_value = glow
        _mats[k] = m
    return _mats[k]


def new_root(name):
    root = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(root)
    return root


def add(name, bm, material, parent, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), mods=()):
    for f in bm.faces:
        f.smooth = True
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    # bake rotation and scale into the geometry, keep location on the object
    me.transform(Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*scale, 1)))
    ob = bpy.data.objects.new(name, me)
    ob.location = loc
    ob.parent = parent
    me.materials.append(material)
    bpy.context.scene.collection.objects.link(ob)
    for kind, kw in mods:
        md = ob.modifiers.new(kind.title(), kind)
        for a, v in kw.items():
            setattr(md, a, v)
    return ob


def sphere(name, r, material, parent, loc, scale=(1, 1, 1), rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=18, radius=r)
    return add(name, bm, material, parent, loc, rot, scale)


def rbox(name, size, radius, material, parent, loc, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    return add(name, bm, material, parent, loc, rot, mods=[("BEVEL", dict(width=radius, segments=7, limit_method="NONE")), ("SUBSURF", dict(levels=1, render_levels=1))])


def cone(name, r1, r2, depth, material, parent, loc, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=r1, radius2=r2, depth=depth)
    return add(name, bm, material, parent, loc, rot, mods=[("BEVEL", dict(width=min(r1, depth) * 0.25, segments=4, limit_method="NONE"))])


def torus(name, major, minor, material, parent, loc, rot=(0, 0, 0), half=False):
    bm = bmesh.new()
    n_major, n_minor = 36, 12
    verts = []
    for i in range(n_major):
        a = 2 * math.pi * i / n_major
        ring = []
        for j in range(n_minor):
            b = 2 * math.pi * j / n_minor
            r = major + minor * math.cos(b)
            ring.append(bm.verts.new((r * math.cos(a), r * math.sin(a), minor * math.sin(b))))
        verts.append(ring)
    for i in range(n_major):
        for j in range(n_minor):
            bm.faces.new((verts[i][j], verts[(i + 1) % n_major][j], verts[(i + 1) % n_major][(j + 1) % n_minor], verts[i][(j + 1) % n_minor]))
    if half:  # keep the lower half only (a smile)
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 1, 0), clear_outer=True)
    return add(name, bm, material, parent, loc, rot)


def eye(side, parent, loc, r=0.1, tall=1.25):
    ob = sphere(f"Eye{side}", r, mat("ink", 0.2), parent, loc, scale=(0.9, 0.55, tall))
    sphere(f"Hi{side}", r * 0.32, mat("white", 0.1, glow=0.6), ob, (r * 0.28, -r * 0.4, r * 0.55))
    return ob


def smile(parent, loc, r=0.1, color="ink"):
    bm = bmesh.new()
    n_arc, n_minor = 14, 8
    rings = []
    for i in range(n_arc + 1):
        a = math.pi * (1.15 + 0.7 * i / n_arc)  # lower arc
        cx, cz = r * math.cos(a), r * math.sin(a) + r * 0.5
        ring = []
        for j in range(n_minor):
            b = 2 * math.pi * j / n_minor
            tr = r * 0.16
            ring.append(bm.verts.new((cx + tr * math.cos(b) * math.cos(a), -tr * math.sin(b), cz + tr * math.cos(b) * math.sin(a))))
        rings.append(ring)
    for i in range(n_arc):
        for j in range(n_minor):
            bm.faces.new((rings[i][j], rings[i + 1][j], rings[i + 1][(j + 1) % n_minor], rings[i][(j + 1) % n_minor]))
    return add("Mouth", bm, mat(color, 0.4), parent, loc)


def cheeks(parent, y, z, dx, r=0.08):
    for s, n in ((-1, "L"), (1, "R")):
        sphere(f"Cheek{n}", r, mat("pink", 0.6), parent, (s * dx, y, z), scale=(1.3, 0.35, 0.85))


def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()


def export(name):
    os.makedirs(OUT, exist_ok=True)
    path = os.path.normpath(os.path.join(OUT, f"{name}.glb"))
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_apply=True, export_yup=True, export_materials="EXPORT")
    print("wrote", path, os.path.getsize(path), "bytes")


# ---------------------------------------------------------------- Voxy, the round robot
def voxy():
    clear()
    r = new_root("Voxy")
    rbox("Body", (0.62, 0.5, 0.5), 0.17, mat("sky", 0.45), r, (0, 0, 0.36))
    sphere("Belly", 0.12, mat("yellow", 0.35, glow=0.4), r, (0, -0.26, 0.38), scale=(1, 0.3, 1))
    rbox("Head", (1.2, 1.0, 0.95), 0.3, mat("steel", 0.4), r, (0, 0, 1.12))
    rbox("Screen", (0.98, 0.12, 0.72), 0.12, mat("screen", 0.25), r, (0, -0.47, 1.14))
    eye("L", r, (-0.23, -0.55, 1.2), 0.1, 1.5)
    eye("R", r, (0.23, -0.55, 1.2), 0.1, 1.5)
    for ob in (bpy.data.objects["EyeL"], bpy.data.objects["EyeR"]):
        ob.data.materials[0] = mat("mint", 0.3, glow=2.2)
    smile(r, (0, -0.56, 0.96), 0.1, "mint")
    bpy.data.objects["Mouth"].data.materials[0] = mat("mint", 0.3, glow=2.0)
    cheeks(r, -0.55, 1.0, 0.38, 0.085)
    for s, n in ((-1, "L"), (1, "R")):
        cone(f"Ear{n}", 0.17, 0.17, 0.14, mat("coral", 0.4), r, (s * 0.63, 0, 1.12), rot=(0, math.pi / 2, 0))
        sphere(f"Arm{n}", 0.13, mat("sky", 0.45), r, (s * 0.46, -0.04, 0.38), scale=(0.9, 0.9, 1.35))
        rbox(f"Foot{n}", (0.27, 0.34, 0.15), 0.06, mat("coral", 0.45), r, (s * 0.17, -0.03, 0.07))
    cone("AntennaStem", 0.035, 0.035, 0.28, mat("steel", 0.4), r, (0, 0, 1.74))
    sphere("Antenna", 0.1, mat("yellow", 0.3, glow=0.5), r, (0, 0, 1.94))
    export("voxy")


# ---------------------------------------------------------------- Kitten
def kote():
    clear()
    r = new_root("Kote")
    o, c, p = mat("orange", 0.65), mat("cream", 0.7), mat("pink", 0.6)
    sphere("Body", 0.52, o, r, (0, 0.04, 0.5), scale=(1.0, 0.92, 0.9))
    sphere("Belly", 0.3, c, r, (0, -0.3, 0.46), scale=(1, 0.5, 1.05))
    sphere("Head", 0.66, o, r, (0, 0, 1.3), scale=(1.1, 0.95, 0.9))
    sphere("Muzzle", 0.2, c, r, (0, -0.52, 1.14), scale=(1.35, 0.6, 0.9))
    sphere("Nose", 0.055, p, r, (0, -0.68, 1.2), scale=(1.3, 0.8, 0.9))
    eye("L", r, (-0.27, -0.58, 1.36), 0.1, 1.35)
    eye("R", r, (0.27, -0.58, 1.36), 0.1, 1.35)
    smile(r, (0, -0.665, 1.045), 0.07, "ink")
    cheeks(r, -0.57, 1.18, 0.46, 0.085)
    for s, n in ((-1, "L"), (1, "R")):
        cone(f"Ear{n}", 0.26, 0.04, 0.34, o, r, (s * 0.4, 0.0, 1.9), rot=(0, s * 0.35, 0))
        cone(f"EarIn{n}", 0.15, 0.03, 0.22, p, r, (s * 0.4, -0.1, 1.86), rot=(math.radians(-8), s * 0.35, 0))
        sphere(f"Arm{n}", 0.15, o, r, (s * 0.36, -0.36, 0.28), scale=(0.9, 1.0, 1.25))
        sphere(f"Foot{n}", 0.17, c, r, (s * 0.26, -0.28, 0.08), scale=(1, 1.2, 0.6))
    sphere("Stripe1", 0.05, mat("coral", 0.7), r, (0, -0.55, 1.78), scale=(0.5, 0.4, 1.7))
    sphere("Stripe2", 0.05, mat("coral", 0.7), r, (-0.17, -0.5, 1.75), scale=(0.5, 0.4, 1.4), rot=(0, 0.45, 0))
    sphere("Stripe3", 0.05, mat("coral", 0.7), r, (0.17, -0.5, 1.75), scale=(0.5, 0.4, 1.4), rot=(0, -0.45, 0))
    # tail: chain of shrinking spheres along an arc, cream tip
    n = 12
    for i in range(n):
        t = i / (n - 1)
        a = 0.2 + t * 1.9
        sphere(f"Tail{i}", 0.13 - 0.04 * t, c if i == n - 1 else o, r, (0.0 + 0.55 * math.sin(a) * 0.9 + 0.35, 0.5 + 0.1 * t, 0.2 + 0.7 * (1 - math.cos(a)) * 0.6 + t * 0.3))
    export("kote")


# ---------------------------------------------------------------- Star with a face
def hvezda():
    clear()
    r = new_root("Hvezda")
    bm = bmesh.new()
    pts = []
    for i in range(10):
        a = math.pi / 2 + i * math.pi / 5
        rad = 0.62 if i % 2 == 0 else 0.32
        pts.append(bm.verts.new((rad * math.cos(a), 0.0, rad * math.sin(a) + 0.62)))
    face = bm.faces.new(pts)
    ext = bmesh.ops.extrude_face_region(bm, geom=[face])
    bmesh.ops.translate(bm, vec=(0, 0.3, 0), verts=[v for v in ext["geom"] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.translate(bm, vec=(0, -0.15, 0), verts=bm.verts)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    add("Star", bm, mat("yellow", 0.35), r, mods=[("BEVEL", dict(width=0.1, segments=5, limit_method="NONE")), ("SUBSURF", dict(levels=2, render_levels=2))])
    eye("L", r, (-0.12, -0.2, 0.72), 0.062, 1.35)
    eye("R", r, (0.12, -0.2, 0.72), 0.062, 1.35)
    smile(r, (0, -0.2, 0.52), 0.06, "ink")
    cheeks(r, -0.2, 0.6, 0.23, 0.05)
    export("hvezda")


# ---------------------------------------------------------------- Book
def kniha():
    clear()
    r = new_root("Kniha")
    rbox("Pages", (0.84, 0.3, 1.1), 0.05, mat("cream", 0.8), r, (0.05, 0.02, 0.74))
    rbox("Cover", (0.9, 0.3, 1.18), 0.09, mat("blue", 0.4), r, (0, 0.0, 0.74))
    rbox("Spine", (0.12, 0.34, 1.2), 0.05, mat("steel", 0.5), r, (-0.45, 0.0, 0.74))
    rbox("Ribbon", (0.1, 0.05, 0.4), 0.02, mat("coral", 0.5), r, (0.22, -0.16, 1.42))
    eye("L", r, (-0.17, -0.17, 0.92), 0.075, 1.3)
    eye("R", r, (0.17, -0.17, 0.92), 0.075, 1.3)
    smile(r, (0.0, -0.17, 0.68), 0.075, "cream")
    cheeks(r, -0.17, 0.78, 0.3, 0.06)
    for s, n in ((-1, "L"), (1, "R")):
        sphere(f"Foot{n}", 0.13, mat("yellow", 0.4), r, (s * 0.22, -0.02, 0.1), scale=(1, 1.2, 0.7))
        sphere(f"Arm{n}", 0.1, mat("blue", 0.4), r, (s * 0.52, -0.05, 0.62), scale=(0.8, 0.8, 1.3))
    export("kniha")


# ---------------------------------------------------------------- Trophy
def trofej():
    clear()
    r = new_root("Trofej")
    gold = mat("yellow", 0.28, metal=0.35)
    prof = [(0.001, 0.0), (0.44, 0.0), (0.46, 0.1), (0.3, 0.17), (0.12, 0.26), (0.11, 0.55), (0.36, 0.68), (0.58, 1.18), (0.5, 1.28), (0.001, 1.28)]
    bm = bmesh.new()
    verts = [bm.verts.new((x, 0, z)) for x, z in prof]
    for a, b in zip(verts, verts[1:]):
        bm.edges.new((a, b))
    bmesh.ops.spin(bm, geom=bm.verts[:] + bm.edges[:], cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * math.pi, steps=36, use_duplicate=False)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0005)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    add("Cup", bm, gold, r, mods=[("SUBSURF", dict(levels=1, render_levels=1))])
    rbox("Plinth", (0.8, 0.8, 0.2), 0.08, mat("blue", 0.4), r, (0, 0, -0.1))
    for s, n in ((-1, "L"), (1, "R")):
        torus(f"Handle{n}", 0.2, 0.055, gold, r, (s * 0.62, 0, 0.92), rot=(math.pi / 2, 0, 0))
    eye("L", r, (-0.17, -0.5, 0.92), 0.075, 1.35)
    eye("R", r, (0.17, -0.5, 0.92), 0.075, 1.35)
    smile(r, (0, -0.5, 0.7), 0.08, "ink")
    cheeks(r, -0.5, 0.8, 0.31, 0.065)
    sphere("Shine", 0.07, mat("white", 0.1, glow=0.5), r, (-0.37, -0.36, 1.08), scale=(0.6, 0.4, 2.2), rot=(0, 0.3, 0.2))
    export("trofej")


if __name__ == "__main__":
    only = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    for fn in (voxy, kote, hvezda, kniha, trofej):
        if not only or fn.__name__ in only:
            fn()
