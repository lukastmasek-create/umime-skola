"""Cute, jointed models for the video series, built with the bpy module and exported as GLB.

    python3.13 -m venv .venv && .venv/bin/pip install bpy==5.3.0
    .venv/bin/python blender/modely.py [voxy kote hvezda kniha trofej]     # writes public/modely/*.glb

Conventions
- Z up in Blender, the model faces -Y (becomes +Z in glTF). Origin = centre of the base.
- Every model is a node tree: Root > Body > Head > face parts. Joint nodes are empties placed AT the pivot, so the
  renderer can rotate them: Head, ArmL/ArmR, EarL/EarR, Antenna, Tail0..n (chained), Bell, Ribbon, HandleL/R,
  WhiskerL/R, SparkleA/B.
- Face rig (all models): EyeL/EyeR (+ highlights), LidL/LidR (skin coloured, scaled 0..1 from the top to blink),
  HappyL/HappyR (^ ^ arcs), BrowL/BrowR, MouthSmile, MouthSad, MouthOpen (+ tongue). The renderer toggles and scales them.
- Mesh scale/rotation is baked into the geometry (location stays on the object), so the ink outline three.js adds at
  load time has an even thickness.
"""
import math
import os
import sys

import bpy  # must come before bmesh when bpy is used as a module
import bmesh
from mathutils import Euler, Matrix, Vector

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "modely")

PAL = {
    "ink": "#16132b", "cream": "#fff3d6", "white": "#ffffff", "blue": "#3248f0", "navy": "#1f2a86", "sky": "#8fd0ff",
    "mint": "#4ade9c", "yellow": "#ffc933", "gold": "#ffb81c", "coral": "#ff5a3c", "pink": "#ff8fa3", "orange": "#ffb26b",
    "orangeD": "#f08a3c", "steel": "#dfe8f5", "steelD": "#9fb0cc", "screen": "#1c1936", "green": "#3fcf7a", "violet": "#7c5cff",
}
_mats = {}
PIV = {}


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


def node(name, parent, pivot):
    """Empty placed at a world pivot; children keep world positions relative to it."""
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    piv = Vector(pivot)
    if parent is not None:
        e.parent = parent
        e.location = piv - PIV[parent.name]
    PIV[name] = piv
    return e


def add(name, bm, material, parent, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), mods=()):
    for f in bm.faces:
        f.smooth = True
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.transform(Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*scale, 1)))
    ob = bpy.data.objects.new(name, me)
    ob.parent = parent
    ob.location = Vector(loc) - PIV[parent.name]
    PIV[name] = Vector(loc)
    me.materials.append(material)
    bpy.context.scene.collection.objects.link(ob)
    for kind, kw in mods:
        md = ob.modifiers.new(kind.title(), kind)
        for a, v in kw.items():
            setattr(md, a, v)
    return ob


def sphere(name, r, material, parent, loc, scale=(1, 1, 1), rot=(0, 0, 0), seg=28):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(10, seg // 2 + 2), radius=r)
    return add(name, bm, material, parent, loc, rot, scale)


def rbox(name, size, radius, material, parent, loc, rot=(0, 0, 0), sub=1):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    mods = [("BEVEL", dict(width=radius, segments=7, limit_method="NONE"))]
    if sub:
        mods.append(("SUBSURF", dict(levels=sub, render_levels=sub)))
    return add(name, bm, material, parent, loc, rot, mods=mods)


def cone(name, r1, r2, depth, material, parent, loc, rot=(0, 0, 0), seg=24, bevel=0.25):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r1, radius2=r2, depth=depth)
    mods = [("BEVEL", dict(width=min(max(r1, r2), depth) * bevel, segments=4, limit_method="NONE"))] if bevel else []
    return add(name, bm, material, parent, loc, rot, mods=mods)


def torus(name, major, minor, material, parent, loc, rot=(0, 0, 0), n_major=40, n_minor=12):
    bm = bmesh.new()
    rings = []
    for i in range(n_major):
        a = 2 * math.pi * i / n_major
        ring = []
        for j in range(n_minor):
            b = 2 * math.pi * j / n_minor
            r = major + minor * math.cos(b)
            ring.append(bm.verts.new((r * math.cos(a), r * math.sin(a), minor * math.sin(b))))
        rings.append(ring)
    for i in range(n_major):
        for j in range(n_minor):
            bm.faces.new((rings[i][j], rings[(i + 1) % n_major][j], rings[(i + 1) % n_major][(j + 1) % n_minor], rings[i][(j + 1) % n_minor]))
    return add(name, bm, material, parent, loc, rot)


def arc(name, parent, center, r, a0, a1, tr, material, steps=16, seg=8):
    """Tube along an arc in the XZ plane (faces -Y). Angles in turns of pi."""
    bm = bmesh.new()
    rings = []
    for i in range(steps + 1):
        a = math.pi * (a0 + (a1 - a0) * i / steps)
        cx, cz = r * math.cos(a), r * math.sin(a)
        nx, nz = math.cos(a), math.sin(a)
        ring = []
        for j in range(seg):
            b = 2 * math.pi * j / seg
            ring.append(bm.verts.new((cx + tr * math.cos(b) * nx, -tr * math.sin(b), cz + tr * math.cos(b) * nz)))
        rings.append(ring)
    for i in range(steps):
        for j in range(seg):
            bm.faces.new((rings[i][j], rings[i + 1][j], rings[i + 1][(j + 1) % seg], rings[i][(j + 1) % seg]))
    return add(name, bm, material, parent, center)


def capsule(name, length, r, material, parent, loc, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=r)
    for v in bm.verts:
        v.co.x *= length / (2 * r)
    return add(name, bm, material, parent, loc, rot)


def diamond(name, r, material, parent, loc):
    bm = bmesh.new()
    top, bot = bm.verts.new((0, 0, r * 1.5)), bm.verts.new((0, 0, -r * 1.5))
    ring = [bm.verts.new((r * 0.5 * math.cos(a), r * 0.5 * math.sin(a), 0)) for a in (0, math.pi / 2, math.pi, 1.5 * math.pi)]
    for i in range(4):
        bm.faces.new((top, ring[i], ring[(i + 1) % 4]))
        bm.faces.new((bot, ring[(i + 1) % 4], ring[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return add(name, bm, material, parent, loc)


def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()
    PIV.clear()


def export(name):
    os.makedirs(OUT, exist_ok=True)
    path = os.path.normpath(os.path.join(OUT, f"{name}.glb"))
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_apply=True, export_yup=True, export_materials="EXPORT")
    print("wrote", path, os.path.getsize(path), "bytes")


# ------------------------------------------------------------------ shared face rig
def face(head, p):
    """Builds the face rig on `head`. p: ex ey ez (eye centre, world), er, tall, skin, my mz mr (mouth), brow dz, glow."""
    ex, ey, ez, er = p["ex"], p["ey"], p["ez"], p["er"]
    tall = p.get("tall", 1.3)
    eye_mat = mat(p["eye"], 0.2, glow=p["glow"]) if p.get("eye") else mat("ink", 0.2)
    for s, n in ((-1, "L"), (1, "R")):
        eye = sphere(f"Eye{n}", er, eye_mat, head, (s * ex, ey, ez), scale=(0.9, 0.55, tall))
        sphere(f"Hi{n}", er * 0.34, mat("white", 0.1, glow=0.6), eye, (s * ex + er * 0.3, ey - er * 0.42, ez + er * 0.55))
        sphere(f"Hib{n}", er * 0.16, mat("white", 0.1, glow=0.5), eye, (s * ex - er * 0.32, ey - er * 0.45, ez - er * 0.5))
        # lid: origin at the top of the eye, grows downward when scaled (0 = open)
        top = ez + er * tall
        lid = sphere(f"Lid{n}", er * 1.13, mat(p["skin"], 0.6), head, (s * ex, ey - er * 0.05, top), scale=(0.98, 0.62, tall * 1.02))
        lid.data.transform(Matrix.Translation((0, 0, -er * tall)))
        # ^ ^ eye for happy moments
        arc(f"Happy{n}", head, (s * ex, ey - er * 0.2, ez - er * 0.35), er * 0.95, 0.12, 0.88, er * 0.2, mat(p.get("eye", "ink"), 0.3, glow=p.get("glow", 0)))
        capsule(f"Brow{n}", er * 2.3, er * 0.2, mat(p["brow"], 0.45, glow=p.get("browglow", 0)), head, (s * ex, ey - er * 0.2, ez + er * tall * 1.55))
    my, mz, mr = p["my"], p["mz"], p["mr"]
    mc = p.get("mouth", "ink")
    arc("MouthSmile", head, (0, my, mz + mr * 0.5), mr, 1.18, 1.82, mr * 0.17, mat(mc, 0.4, glow=p.get("mouthglow", 0)))
    arc("MouthSad", head, (0, my, mz - mr * 0.5), mr, 0.2, 0.8, mr * 0.17, mat(mc, 0.4, glow=p.get("mouthglow", 0)))
    # open mouth: origin at the top lip, grows downward when scaled
    op = sphere("MouthOpen", mr * 0.95, mat(p.get("openc", "ink"), 0.3, glow=p.get("openglow", 0)), head, (0, my, mz + mr * 0.25), scale=(1.0, 0.45, 0.9))
    op.data.transform(Matrix.Translation((0, 0, -mr * 0.85)))
    tg = sphere("Tongue", mr * 0.55, mat("pink", 0.5), op, (0, my - mr * 0.1, mz - mr * 0.6), scale=(1.0, 0.4, 0.55))
    if p.get("cheek"):
        for s, n in ((-1, "L"), (1, "R")):
            sphere(f"Cheek{n}", p["cheek"], mat("pink", 0.6), head, (s * p["cx"], p["cy"], p["cz"]), scale=(1.3, 0.35, 0.85))


# ------------------------------------------------------------------ Voxy, the round robot
def voxy():
    clear()
    root = node("Voxy", None, (0, 0, 0))
    body = node("Body", root, (0, 0, 0.36))
    steel, steelD, sky = mat("steel", 0.4), mat("steelD", 0.5), mat("sky", 0.45)
    rbox("Torso", (0.64, 0.52, 0.52), 0.18, sky, body, (0, 0, 0.36))
    rbox("ChestPlate", (0.4, 0.07, 0.3), 0.04, steel, body, (0, -0.27, 0.38))
    for i, (c, x) in enumerate((("mint", -0.1), ("yellow", 0.0), ("coral", 0.1))):
        sphere(f"Led{i + 1}", 0.034, mat(c, 0.3, glow=1.6), body, (x, -0.315, 0.4), scale=(1, 0.55, 1))
    rbox("SeamBelt", (0.67, 0.55, 0.045), 0.015, mat("steelD", 0.5), body, (0, 0, 0.2), sub=0)
    for i, x in enumerate((-0.2, 0.2)):
        sphere(f"Bolt{i}", 0.026, steelD, body, (x, -0.27, 0.2), scale=(1, 0.6, 1))
    for s, n in ((-1, "L"), (1, "R")):
        rbox(f"Foot{n}", (0.3, 0.38, 0.16), 0.07, mat("coral", 0.45), root, (s * 0.17, -0.04, 0.08))
        rbox(f"Sole{n}", (0.31, 0.39, 0.04), 0.015, mat("ink", 0.7), root, (s * 0.17, -0.04, 0.015), sub=0)
        sphere(f"Toe{n}", 0.05, mat("yellow", 0.4), root, (s * 0.17, -0.2, 0.1), scale=(1.2, 0.6, 0.8))
        arm = node(f"Arm{n}", body, (s * 0.4, 0, 0.5))
        capsule(f"UpperArm{n}", 0.34, 0.095, sky, arm, (s * 0.46, 0, 0.36), rot=(0, s * 1.2, 0))
        sphere(f"Hand{n}", 0.125, steel, arm, (s * 0.52, -0.01, 0.2), scale=(0.95, 0.9, 1.05))
        torus(f"Wrist{n}", 0.095, 0.022, mat("coral", 0.45), arm, (s * 0.515, 0, 0.275), rot=(0, s * 0.35, 0))
    head = node("Head", body, (0, 0, 0.78))
    rbox("Skull", (1.2, 1.0, 0.95), 0.3, steel, head, (0, 0, 1.12))
    rbox("TopPlate", (0.7, 0.62, 0.07), 0.03, steelD, head, (0, 0.04, 1.58))
    rbox("Screen", (0.98, 0.12, 0.72), 0.12, mat("screen", 0.25), head, (0, -0.47, 1.14))
    rbox("ScreenRim", (1.04, 0.1, 0.78), 0.14, mat("navy", 0.4), head, (0, -0.455, 1.14))
    for i, (x, z) in enumerate(((-0.5, 1.5), (0.5, 1.5), (-0.5, 0.74), (0.5, 0.74))):
        sphere(f"Bolt{i + 2}", 0.032, steelD, head, (x, -0.42, z), scale=(1, 0.7, 1))
    for s, n in ((-1, "L"), (1, "R")):
        ear = node(f"Ear{n}", head, (s * 0.6, 0, 1.12))
        cone(f"EarCup{n}", 0.19, 0.19, 0.16, mat("coral", 0.4), ear, (s * 0.67, 0, 1.12), rot=(0, math.pi / 2, 0))
        torus(f"EarRing{n}", 0.12, 0.022, mat("yellow", 0.4), ear, (s * 0.755, 0, 1.12), rot=(0, math.pi / 2, 0))
        for k in range(3):
            sphere(f"Speaker{n}{k}", 0.014, mat("ink", 0.5), ear, (s * 0.76, -0.04 + k * 0.04, 1.12), scale=(0.5, 1, 1))
    ant = node("Antenna", head, (0, 0.02, 1.6))
    cone("AntennaStem", 0.034, 0.034, 0.3, steel, ant, (0, 0.02, 1.75), bevel=0)
    sphere("AntennaBulb", 0.105, mat("yellow", 0.3, glow=0.9), ant, (0, 0.02, 1.96))
    torus("AntennaRing", 0.12, 0.016, mat("mint", 0.3, glow=1.2), ant, (0, 0.02, 1.9))
    face(head, dict(ex=0.23, ey=-0.55, ez=1.2, er=0.1, tall=1.5, skin="screen", eye="mint", glow=2.2, brow="mint", browglow=1.8,
                    my=-0.56, mz=0.96, mr=0.1, mouth="mint", mouthglow=2.0, openc="mint", openglow=1.6, cheek=0.085, cx=0.38, cy=-0.55, cz=1.0))
    export("voxy")


# ------------------------------------------------------------------ Kitten
def kote():
    clear()
    root = node("Kote", None, (0, 0, 0))
    body = node("Body", root, (0, 0.04, 0.5))
    o, od, c, p = mat("orange", 0.65), mat("orangeD", 0.7), mat("cream", 0.7), mat("pink", 0.6)
    sphere("Torso", 0.52, o, body, (0, 0.04, 0.5), scale=(1.0, 0.92, 0.9))
    sphere("Belly", 0.3, c, body, (0, -0.3, 0.46), scale=(1, 0.5, 1.05))
    for i, x in enumerate((-0.2, 0, 0.2)):
        sphere(f"BackStripe{i}", 0.06, od, body, (x * 0.9, 0.5, 0.62 - abs(x) * 0.3), scale=(0.5, 0.5, 1.9), rot=(0, x * 2, 0))
    for s, n in ((-1, "L"), (1, "R")):
        sphere(f"Haunch{n}", 0.24, o, body, (s * 0.38, 0.18, 0.26), scale=(0.8, 1.05, 0.95))
        sphere(f"Foot{n}", 0.17, c, root, (s * 0.26, -0.28, 0.08), scale=(1, 1.25, 0.6))
        for k in range(3):
            sphere(f"Toe{n}{k}", 0.028, p, root, (s * 0.26 + (k - 1) * 0.06, -0.42, 0.075), scale=(1, 0.6, 0.7))
        arm = node(f"Arm{n}", body, (s * 0.34, -0.3, 0.66))
        sphere(f"Leg{n}", 0.14, o, arm, (s * 0.36, -0.34, 0.46), scale=(0.9, 1.0, 1.7))
        sphere(f"Paw{n}", 0.15, c, arm, (s * 0.36, -0.37, 0.27), scale=(0.95, 1.1, 0.8))
        for k in range(3):
            sphere(f"Pad{n}{k}", 0.026, p, arm, (s * 0.36 + (k - 1) * 0.055, -0.5, 0.26), scale=(1, 0.6, 0.7))
    for i in range(3):  # chest fluff
        cone(f"Fluff{i}", 0.07, 0.0, 0.2, c, body, ((i - 1) * 0.12, -0.34, 0.78 - abs(i - 1) * 0.04), rot=(math.radians(-100), 0, (i - 1) * 0.3), bevel=0)
    # tail chain, wave animated in the renderer
    n_seg = 8
    prev = body
    base = Vector((0.0, 0.5, 0.3))
    for i in range(n_seg):
        t = i / (n_seg - 1)
        pos = Vector((0.0 + 0.1 * math.sin(t * 2), 0.5 + 0.12 * t, 0.3 + 0.5 * t + 0.15 * math.sin(t * 3)))
        seg = node(f"Tail{i}", prev, pos)
        sphere(f"TailPart{i}", 0.125 - 0.034 * t, c if i == n_seg - 1 else (od if i % 2 else o), seg, pos + Vector((0, 0.03, 0.06)))
        prev = seg
    head = node("Head", body, (0, 0, 1.02))
    sphere("Skull", 0.66, o, head, (0, 0, 1.3), scale=(1.1, 0.95, 0.9))
    sphere("Muzzle", 0.2, c, head, (0, -0.52, 1.14), scale=(1.35, 0.6, 0.9))
    sphere("Nose", 0.058, p, head, (0, -0.68, 1.21), scale=(1.4, 0.8, 0.95))
    cone("Philtrum", 0.012, 0.012, 0.07, mat("ink", 0.5), head, (0, -0.675, 1.15), bevel=0)
    for i, (x, rz) in enumerate(((-0.17, 0.45), (0, 0), (0.17, -0.45))):
        sphere(f"Stripe{i}", 0.05, mat("coral", 0.7), head, (x, -0.5 - abs(x) * 0.1, 1.78 - abs(x) * 0.1), scale=(0.5, 0.4, 1.6 - abs(x) * 2), rot=(0, rz, 0))
    for s, n in ((-1, "L"), (1, "R")):
        ear = node(f"Ear{n}", head, (s * 0.4, 0, 1.78))
        cone(f"EarOuter{n}", 0.27, 0.04, 0.36, o, ear, (s * 0.42, 0.0, 1.97), rot=(0, s * 0.35, 0))
        cone(f"EarIn{n}", 0.16, 0.03, 0.24, p, ear, (s * 0.42, -0.1, 1.94), rot=(math.radians(-8), s * 0.35, 0))
        cone(f"EarTuft{n}", 0.035, 0.0, 0.12, c, ear, (s * 0.42, -0.13, 1.91), rot=(math.radians(-8), s * 0.35, 0), bevel=0)
        for k in range(3):  # cheek fluff
            cone(f"CheekFluff{n}{k}", 0.075, 0.0, 0.22, o if k != 1 else c, head, (s * (0.62 + k * 0.01), -0.22 - k * 0.04, 1.2 - k * 0.12), rot=(0, 0, s * (math.pi / 2 + 0.25 + k * 0.28)), bevel=0)
        wh = node(f"Whisker{n}", head, (s * 0.3, -0.62, 1.12))
        for k in range(3):
            cone(f"WhiskerLine{n}{k}", 0.008, 0.004, 0.42, mat("white", 0.4), wh, (s * 0.52, -0.64, 1.12 + (k - 1) * 0.07), rot=(0, math.pi / 2 + s * (k - 1) * 0.18, 0), seg=6, bevel=0)
    # collar with a swinging bell
    torus("Collar", 0.4, 0.045, mat("coral", 0.5), body, (0, -0.02, 0.98), rot=(math.radians(8), 0, 0))
    bell = node("Bell", body, (0, -0.4, 0.93))
    sphere("BellBody", 0.082, mat("gold", 0.25, metal=0.6), bell, (0, -0.42, 0.86))
    cone("BellSlit", 0.008, 0.008, 0.1, mat("ink", 0.5), bell, (0, -0.495, 0.86), rot=(math.pi / 2, 0, 0), bevel=0, seg=6)
    face(head, dict(ex=0.27, ey=-0.58, ez=1.36, er=0.105, tall=1.35, skin="orange", brow="orangeD",
                    my=-0.668, mz=1.04, mr=0.07, cheek=0.085, cx=0.46, cy=-0.57, cz=1.18))
    export("kote")


# ------------------------------------------------------------------ Star with a face
def hvezda():
    clear()
    root = node("Hvezda", None, (0, 0, 0))
    body = node("Body", root, (0, 0, 0.62))
    bm = bmesh.new()
    pts = [bm.verts.new((r * math.cos(a), 0.0, r * math.sin(a) + 0.62)) for a, r in ((math.pi / 2 + i * math.pi / 5, 0.62 if i % 2 == 0 else 0.32) for i in range(10))]
    fc = bm.faces.new(pts)
    ext = bmesh.ops.extrude_face_region(bm, geom=[fc])
    bmesh.ops.translate(bm, vec=(0, 0.3, 0), verts=[v for v in ext["geom"] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.translate(bm, vec=(0, -0.15, 0), verts=bm.verts)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    add("Star", bm, mat("yellow", 0.35), body, (0, 0, 0), mods=[("BEVEL", dict(width=0.1, segments=5, limit_method="NONE")), ("SUBSURF", dict(levels=2, render_levels=2))])
    PIV["Star"] = Vector((0, 0, 0))
    # glossy inner star plate and little stub limbs
    bm2 = bmesh.new()
    pts2 = [bm2.verts.new((r * math.cos(a), -0.2, r * math.sin(a) + 0.62)) for a, r in ((math.pi / 2 + i * math.pi / 5, 0.5 if i % 2 == 0 else 0.26) for i in range(10))]
    bm2.faces.new(pts2)
    ext2 = bmesh.ops.extrude_face_region(bm2, geom=list(bm2.faces))
    bmesh.ops.translate(bm2, vec=(0, -0.02, 0), verts=[v for v in ext2["geom"] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm2, faces=bm2.faces)
    add("Gloss", bm2, mat("gold", 0.3, glow=0.25), body, (0, 0, 0), mods=[("BEVEL", dict(width=0.05, segments=3, limit_method="NONE")), ("SUBSURF", dict(levels=1, render_levels=1))])
    PIV["Gloss"] = Vector((0, 0, 0))
    for s, n in ((-1, "L"), (1, "R")):
        arm = node(f"Arm{n}", body, (s * 0.5, -0.02, 0.72))
        sphere(f"Hand{n}", 0.085, mat("yellow", 0.35), arm, (s * 0.7, -0.05, 0.62), scale=(1, 0.9, 1))
        sphere(f"Foot{n}", 0.115, mat("coral", 0.45), root, (s * 0.2, -0.02, 0.06), scale=(1.1, 1.3, 0.65))
        sphere(f"Leg{n}", 0.07, mat("yellow", 0.35), root, (s * 0.18, -0.02, 0.15), scale=(1, 1, 1.5))
    head = node("Head", body, (0, 0, 0.62))
    for i, (x, z, nm) in enumerate(((-0.62, 1.15, "A"), (0.7, 1.28, "B"))):
        sp = node(f"Sparkle{nm}", root, (x, 0, z))
        diamond(f"SparkleShape{nm}", 0.08, mat("white", 0.2, glow=1.2), sp, (x, 0, z))
    face(head, dict(ex=0.12, ey=-0.2, ez=0.72, er=0.062, tall=1.35, skin="yellow", brow="orangeD",
                    my=-0.2, mz=0.52, mr=0.06, cheek=0.05, cx=0.23, cy=-0.2, cz=0.6))
    export("hvezda")


# ------------------------------------------------------------------ Book with glasses
def kniha():
    clear()
    root = node("Kniha", None, (0, 0, 0))
    body = node("Body", root, (0, 0, 0.74))
    blue, cream, gold = mat("blue", 0.4), mat("cream", 0.8), mat("gold", 0.3, metal=0.5)
    rbox("Pages", (0.84, 0.3, 1.1), 0.04, cream, body, (0.05, 0.02, 0.74), sub=1)
    for i in range(4):  # page edge lines
        rbox(f"PageLine{i}", (0.012, 0.31, 1.0), 0.004, mat("steelD", 0.8), body, (0.455, -0.02 + i * 0.045, 0.74), sub=0)
    rbox("Cover", (0.9, 0.3, 1.18), 0.09, blue, body, (0, 0.0, 0.74))
    rbox("Spine", (0.12, 0.34, 1.2), 0.05, mat("navy", 0.5), body, (-0.45, 0.0, 0.74))
    for i, z in enumerate((0.38, 0.74, 1.1)):
        rbox(f"SpineBand{i}", (0.15, 0.355, 0.05), 0.02, gold, body, (-0.455, 0.0, z), sub=0)
    for i, (x, z) in enumerate(((-0.4, 0.2), (0.4, 0.2), (-0.4, 1.28), (0.4, 1.28))):
        rbox(f"Corner{i}", (0.14, 0.32, 0.14), 0.04, gold, body, (x, 0.0, z), sub=0)
    diamond("Emblem", 0.1, mat("yellow", 0.3, glow=0.4), body, (0.0, -0.16, 0.42))
    rbox("Plate", (0.5, 0.04, 0.12), 0.02, mat("cream", 0.6), body, (0.0, -0.155, 0.28), sub=0)
    rib = node("Ribbon", body, (0.32, -0.02, 1.54))
    rbox("RibbonStrip", (0.1, 0.05, 0.3), 0.02, mat("coral", 0.5), rib, (0.32, -0.16, 1.38))
    cone("RibbonTail1", 0.05, 0.0, 0.12, mat("coral", 0.5), rib, (0.29, -0.16, 1.19), rot=(math.pi, 0, 0.4), seg=4, bevel=0)
    cone("RibbonTail2", 0.05, 0.0, 0.12, mat("coral", 0.5), rib, (0.35, -0.16, 1.19), rot=(math.pi, 0, -0.4), seg=4, bevel=0)
    for s, n in ((-1, "L"), (1, "R")):
        sphere(f"Foot{n}", 0.14, mat("yellow", 0.4), root, (s * 0.22, -0.02, 0.1), scale=(1, 1.2, 0.7))
        sphere(f"Leg{n}", 0.075, mat("steel", 0.5), root, (s * 0.22, 0, 0.2), scale=(1, 1, 1.4))
        arm = node(f"Arm{n}", body, (s * 0.46, -0.04, 0.78))
        capsule(f"UpperArm{n}", 0.3, 0.08, blue, arm, (s * 0.52, -0.05, 0.64), rot=(0, s * 1.3, 0))
        sphere(f"Hand{n}", 0.105, mat("cream", 0.6), arm, (s * 0.57, -0.06, 0.5))
    head = node("Head", body, (0, 0, 0.74))
    ex, ez, er = 0.17, 0.92, 0.075
    for s, n in ((-1, "L"), (1, "R")):  # round glasses
        torus(f"Glass{n}", 0.135, 0.016, gold, head, (s * ex, -0.17, ez), rot=(math.pi / 2, 0, 0))
    cone("GlassBridge", 0.012, 0.012, 0.09, gold, head, (0, -0.17, ez), rot=(0, math.pi / 2, 0), seg=8, bevel=0)
    face(head, dict(ex=ex, ey=-0.17, ez=ez, er=er, tall=1.3, skin="blue", brow="navy",
                    my=-0.17, mz=0.68, mr=0.075, mouth="cream", cheek=0.06, cx=0.3, cy=-0.17, cz=0.78))
    export("kniha")


# ------------------------------------------------------------------ Trophy
def trofej():
    clear()
    root = node("Trofej", None, (0, 0, 0))
    body = node("Body", root, (0, 0, 0.4))
    gold = mat("yellow", 0.28, metal=0.35)
    prof = [(0.001, 0.0), (0.44, 0.0), (0.46, 0.1), (0.3, 0.17), (0.12, 0.26), (0.11, 0.55), (0.36, 0.68), (0.58, 1.18), (0.5, 1.28), (0.001, 1.28)]
    bm = bmesh.new()
    verts = [bm.verts.new((x, 0, z)) for x, z in prof]
    for a, b in zip(verts, verts[1:]):
        bm.edges.new((a, b))
    bmesh.ops.spin(bm, geom=bm.verts[:] + bm.edges[:], cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * math.pi, steps=40, use_duplicate=False)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0005)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    add("Cup", bm, gold, body, (0, 0, 0), mods=[("SUBSURF", dict(levels=1, render_levels=1))])
    PIV["Cup"] = Vector((0, 0, 0))
    torus("Rim", 0.5, 0.035, mat("gold", 0.25, metal=0.6), body, (0, 0, 1.27))
    torus("Ring", 0.115, 0.03, mat("gold", 0.25, metal=0.6), body, (0, 0, 0.4))
    rbox("Plinth", (0.84, 0.84, 0.14), 0.06, mat("blue", 0.4), root, (0, 0, -0.07))
    rbox("PlinthTop", (0.7, 0.7, 0.12), 0.05, mat("navy", 0.4), root, (0, 0, -0.18 + 0.13))
    rbox("Nameplate", (0.34, 0.03, 0.08), 0.015, mat("yellow", 0.3, metal=0.4), root, (0, -0.42, -0.07), sub=0)
    for s, n in ((-1, "L"), (1, "R")):
        for k in range(5):  # laurel leaves hugging the plinth
            a = 0.25 + k * 0.28
            sphere(f"Leaf{n}{k}", 0.06, mat("green", 0.5), root, (s * (0.5 + 0.02 * k), -0.3 + k * 0.1, -0.1 + k * 0.01), scale=(0.5, 1, 0.8), rot=(0, 0, s * (0.6 - a * 0.4)))
        hd = node(f"Handle{n}", body, (s * 0.52, 0, 1.0))
        torus(f"HandleRing{n}", 0.2, 0.055, gold, hd, (s * 0.64, 0, 0.92), rot=(math.pi / 2, 0, 0))
        arm = node(f"Arm{n}", body, (s * 0.2, -0.45, 0.7))
        sphere(f"Hand{n}", 0.07, mat("cream", 0.6), arm, (s * 0.36, -0.5, 0.56))
    head = node("Head", body, (0, 0, 0.92))
    for i, (x, z, nm) in enumerate(((-0.4, 1.55, "A"), (0.5, 1.48, "B"))):
        sp = node(f"Sparkle{nm}", root, (x, 0, z))
        diamond(f"SparkleShape{nm}", 0.09, mat("white", 0.2, glow=1.2), sp, (x, 0, z))
    sphere("Shine", 0.07, mat("white", 0.1, glow=0.5), head, (-0.37, -0.36, 1.08), scale=(0.6, 0.4, 2.2), rot=(0, 0.3, 0.2))
    face(head, dict(ex=0.17, ey=-0.5, ez=0.92, er=0.075, tall=1.35, skin="yellow", brow="gold",
                    my=-0.5, mz=0.7, mr=0.08, cheek=0.065, cx=0.31, cy=-0.5, cz=0.8))
    export("trofej")


if __name__ == "__main__":
    only = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    for fn in (voxy, kote, hvezda, kniha, trofej):
        if not only or fn.__name__ in only:
            fn()
