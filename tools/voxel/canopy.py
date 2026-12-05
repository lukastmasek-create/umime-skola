"""Render profile Canopy Rise loops from the banner dioramas.

Requires NumPy, Pillow, ModernGL with EGL, and FFmpeg. Use --stills to review framing.
"""

import argparse
import math
from pathlib import Path
from random import Random
import subprocess
from tempfile import gettempdir
import time

import moderngl as gl
import numpy as np
from PIL import Image, ImageColor

from diorama import Diorama, cottage, foliage, shade
from environments import BANNERS, NIGHT_SKIES, build_world

SIZE = (1200, 400)
FPS = 24
SECONDS = 8
SUN = (-0.52, 0.43, 0.737)
SPACE = frozenset({"orbit", "comet", "base"})
WATER = frozenset({"coast", "summer", "lagoon", "pirate", "harbor"})
REEF = frozenset({"reef", "jelly"})
LAVA = frozenset({"volcano", "lair", "forge"})
WOODS = frozenset({"forest", "glade", "village", "winter", "snow", "haunt"})
GROVE = "craft-grove"  # The selected artist-authored Canopy Rise preview is already rendered.
MOTION = {name: index for index, name in enumerate(
    ("static", "car", "ship", "planet", "ring", "rocket", "exhaust", "flag", "jelly", "fish", "dragon")
)}
MOTION_GLSL = "".join(f"#define MOTION_{name.upper()} {index}\n" for name, index in MOTION.items())

CORNERS = np.array([
    [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]],
    [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]],
    [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
], dtype="f4")
NORMALS = np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1]], dtype="f4")
TRIANGLES = np.array([0, 1, 2, 0, 2, 3], dtype="u4")
TILE_CORNERS = np.array(((0, 0), (1, 0), (1, 1), (0, 1)), dtype="f4")


def linear(rgb):
    x = np.asarray(rgb, dtype="f4") / 255
    return np.where(x < .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4)


def color(value):
    return ImageColor.getrgb(value) if isinstance(value, str) else value


def prepare(key):
    theme, shape = BANNERS[key]
    actors = []

    def actor(motion, pivot):
        model = Diorama()
        actors.append((model, MOTION[motion], pivot))
        return model

    world, palette, floor, rng = build_world(theme, shape, key, extended=True, actor=actor)
    decorate(world, shape, palette, floor, rng)
    if shape == "lair":
        dragon(actor("dragon", (17.7, -6.05, 11.6)))
    elif shape == "forge":
        furnace(world, palette[-1])
    elif shape in {"forest", "glade"}:
        cottage(world, 9.8, -11.2, floor(12, -9), 6, 5, 3.8, palette[4], "#42645b", palette[-1])
    return world, actors, palette, theme, shape


def decorate(world, shape, palette, floor, rng):
    _, _, top, stone, rock, light = palette
    if shape in SPACE:
        for i in range(89):
            x, y = rng.uniform(-41, 39), rng.uniform(-24, 21)
            z = rng.uniform(-5.4, 17.4)
            if shape == "base" and -25 < x < 24 and -13 < y < 13:
                continue
            size = rng.uniform(.048, .23)
            tint = shade(light, rng.uniform(.74, 1))
            world.box(x, y, z, size, size, size, tint)
        return

    # The left foreground gives the rise a near plane while the main subject remains visible.
    if shape in WOODS or shape in {"castle", "keep", "ruins", "dino"}:
        leaves = [shade(top, value) for value in (.49, .58, .67, .78, .92, 1.02)]
        snow = "#dce7ed" if shape in {"snow", "winter"} else None
        foreground_x = -27 if shape == "dino" else -10
        for x, y, scale in ((foreground_x, 23, 2.45), (-25, 16, 1.69), (30, 18, 1.43)):
            foreground_tree(world, x, y, floor(x, y), scale, leaves, bool(snow), rng)
        for _ in range(53):
            x, y = rng.randrange(-65,58), rng.randrange(-56,-20)
            foliage(world, x, y, floor(x, y), rng.uniform(.53,1.30), leaves, pine=True, snow=snow)

    for i in range(1840):
        x = rng.randrange(-174, 170) / 4
        y = rng.randrange(-84, 100) / 4
        z = floor(x, y)
        if (z < 0 and (shape in WATER or shape in LAVA)) or (z <= -2 and shape in {"forest", "glade"}):
            continue
        width = rng.uniform(.12, .48)
        depth = rng.uniform(.12, .48)
        if shape in REEF:
            tint = shade(("#8bd3c8", "#e4a0b7", "#a887d2", rock)[i % 4], rng.uniform(.67, 1))
            height = rng.uniform(.12, .68)
        elif shape in WOODS and i % 5 == 0:
            tint = shade(top, rng.uniform(.67, 1.19))
            height = rng.uniform(.16, .43)
            if i % 15 == 0:
                world.box(x - .06, y - .05, z + height, .24, .24, .115,
                          (light, "#eacda9", "#b3a5cf")[i % 3])
        else:
            tint = shade(stone if i % 4 == 0 else top, rng.uniform(.77, 1.18))
            height = rng.uniform(.062, .27)
        world.box(x, y, z - .012, width, depth, height, tint)

    # Clusters of small cubes on the banks and in the foreground read as grass,
    # flowers, or coral even where the wide view hides individual ground tiles.
    if shape in WOODS | REEF | WATER:
        petals = ("#efb4c6", "#e7c68e", "#aaa2e2") if shape not in REEF else ("#f5aabe", "#ae8edc", "#75cbc2")
        for i in range(148):
            x, y = rng.uniform(-31, 32), rng.uniform(-16, 23)
            if (shape in WATER and floor(x, y) < 0) or (shape in {"forest", "glade"} and floor(x, y) <= -2):
                continue
            for stalk in range(rng.randint(3, 7)):
                dx, dy = rng.uniform(-.57, .57), rng.uniform(-.43, .43)
                base = floor(x + dx, y + dy)
                if shape in {"forest", "glade"} and base <= -2:
                    continue
                height = rng.uniform(.16, .69)
                stalk_color = shade(top, rng.uniform(.74, 1.22))
                world.box(x + dx, y + dy, base, .095, .097, height, stalk_color)
                world.box(x + dx - .12, y + dy, base + height * .38, .20, .09, .11, stalk_color)
                if (i + stalk) % 4 == 0:
                    petal = petals[i % 3]
                    world.box(x + dx - .084, y + dy - .076, base + height, .26, .24, .12, petal)
                    world.box(x + dx + .003, y + dy + .001, base + height + .12, .095, .096, .075, light)

    for x, y in ((-22, 18), (-14, 25), (-7, 18), (20, 15), (30, 13)):
        z = floor(x, y)
        if z < 0 and (shape in WATER or shape in LAVA):
            continue
        count = 4 if shape in REEF else 3
        for row in range(count):
            size = 1.93 - row * .43
            world.box(x + row * .18, y + row * .21, z + row * .35,
                      size, size * .82, .35, shade(rock, .59 + row * .12))


def foreground_tree(world, x, y, z, size, palette, snowy, rng):
    trunk = "#625148"
    world.box(x-.28*size, y-.26*size, z, .57*size, .53*size, 3.18*size, trunk)
    for dx, dy in ((-.37, -.20), (.22, -.23), (-.18, .24)):
        world.box(x+dx*size, y+dy*size, z, .21*size, .21*size, .42*size, shade(trunk, .82))

    clumps = ((-.73, -.39, 2.49, 1.03, .79, .63), (.53, -.43, 2.83, .91, .86, .73),
              (-.44, .54, 2.91, .96, .91, .77), (.48, .47, 3.31, .88, .86, .69),
              (-.23, -.28, 3.74, .83, .78, .76), (.23, .06, 4.12, .61, .65, .61))
    if snowy:
        clumps = ((0, 0, 2.19, 1.61, 1.52, .48), (.08, -.04, 2.87, 1.26, 1.22, .59),
                  (-.12, .03, 3.59, .93, .86, .57), (.06, .02, 4.24, .65, .61, .57),
                  (0, 0, 4.66, .32, .35, .50))
    grain = .20
    cells = set()
    for dx, dy, dz, rx, ry, rz in clumps:
        for i in range(math.floor((dx-rx)/grain), math.ceil((dx+rx)/grain)+1):
            for j in range(math.floor((dy-ry)/grain), math.ceil((dy+ry)/grain)+1):
                for k in range(math.floor((dz-rz)/grain), math.ceil((dz+rz)/grain)+1):
                    radius = ((i*grain-dx)/rx)**2 + ((j*grain-dy)/ry)**2 + ((k*grain-dz)/rz)**2
                    if radius < rng.uniform(.86, 1.11):
                        cells.add((i, j, k))
    step = grain * size
    for i, j, k in sorted(cells):
        sides = (i+1, j, k) not in cells, (i, j+1, k) not in cells, (i, j, k+1) not in cells
        if not any(sides):
            continue
        tint = palette[(i*13 + j*7 + k*3) % len(palette)]
        if snowy and sides[2] and (i+j+k) % 6:
            tint = shade("#dbeefa", .84 + (i*3+j+k) % 7 * .034)
        world.box(x+i*step, y+j*step, z+k*step, step, step, step, tint, sides)


def furnace(world, light):
    for x, y in ((-16.5, 2.4), (-11.6, 5.3)):
        for row in range(7):
            world.box(x, y, 7.7 + .30*row, 1.08, .96, .31, shade("#8b554a", .81 + .055*(row%4)))
        world.box(x-.16, y-.16, 9.79, 1.40, 1.28, .25, "#715466")
        world.box(x+.15, y+.10, 10.02, .72, .70, .12, light)
    for i in range(9):
        world.box(-17+.57*i, 8.15, 2.3 + .28*(i%3), .25, .26, .37, light)


def dragon(world):
    hide, scales, belly, horn = "#583b52", "#825168", "#b67e68", "#d5a77e"
    world.box(15.1, -6.9, 10.50, 4.3, 1.92, 1.75, hide)
    world.box(15.7, -6.5, 11.81, 3.33, 1.22, .78, scales)
    world.box(17.6, -5.57, 10.57, 1.68, .68, 1.11, belly)
    for i in range(9):
        s = 1.04 - .077*i
        world.box(15.4-.54*i, -6.24-.21*i, 10.76-.15*i, .66,s,s,scales if i%2 else hide)
    for x in (16.1,18.3):
        for y in (-7.15,-5.80):
            world.box(x,y,10.06,.84,.68,1.10,hide)
            world.box(x+.38,y+.08,10.00,.75,.53,.27,belly)
    for i in range(5):
        world.box(18.21+i*.24,-6.27,11.44+i*.46,1.25-i*.093,1.04-i*.057,.57,scales)
    world.box(19.15,-6.40,13.50,2.01,1.24,1.19,hide)
    world.box(20.31,-6.30,13.55,1.27,1.03,.54,scales)
    for x in (19.16,19.65):
        world.box(x,-5.55,14.53,.28,.26,.56,horn)
    world.box(20.37,-5.143,14.05,.29,.12,.23,"#ffc16b")
    for side in (-1,1):
        for i in range(13):
            y = -6.04 + side*(.73+i*.33)
            span = max(.26,2.92-i*.195)
            height = 11.85+i*.20
            world.box(16.1+i*.16,y,height,span,.34,.23,hide)
            world.box(16.1+i*.16,y,height+.21,span*.64,.30,.15,scales)
    for i in range(5):
        world.box(15.95+i*.50,-6.17,12.29,.21,.23,.47,horn)


def geometry(world, shape, accent):
    boxes = np.asarray([block[:6] for block in world.blocks], dtype="f4")
    enabled = np.asarray([block[-1] for block in world.blocks], dtype=bool)
    rgb = np.asarray([color(block[6]) for block in world.blocks], dtype="f4")
    box, side = np.nonzero(enabled)
    centers = boxes[box, :3] + boxes[box, 3:] * .5
    front_first = np.argsort(-(centers[:, 0]*.56 + centers[:, 1]*.82 + centers[:, 2]*.18))
    box, side = box[front_first], side[front_first]
    corners = boxes[box, None, :3] + boxes[box, None, 3:] * CORNERS[side]
    u = corners[:, 1] - corners[:, 0]
    v = corners[:, 3] - corners[:, 0]
    # Smaller exposed tiles on close surfaces, fewer triangles on distant hills.
    center = corners.mean(axis=1)
    step = np.where((abs(center[:, 0]) < 34) & (center[:, 1] > -29), .58, 1.08)
    if shape == "base":
        step[:] = .29
    cols = np.maximum(1, np.ceil(np.linalg.norm(u, axis=1) / step).astype("i4"))
    rows = np.maximum(1, np.ceil(np.linalg.norm(v, axis=1) / step).astype("i4"))
    counts = cols * rows
    face = np.repeat(np.arange(len(box)), counts)
    cell = np.arange(len(face)) - np.repeat(np.cumsum(counts) - counts, counts)
    tile = np.column_stack((cell % cols[face], cell // cols[face])).astype("f4")
    grid = (tile[:, None, :] + TILE_CORNERS) / np.column_stack((cols[face], rows[face]))[:, None, :]
    positions = corners[face, :1] + u[face, None] * grid[:, :, :1] + v[face, None] * grid[:, :, 1:]
    normals = np.broadcast_to(NORMALS[side[face], None, :], positions.shape)
    colors = np.broadcast_to(linear(rgb[box[face]])[:, None, :], positions.shape)
    tile = (boxes[box, 3] == 2) & (boxes[box, 4] == 2) & (side == 2)
    liquid = tile & (boxes[box, 2] < -.25) & (shape in WATER or shape in LAVA)
    if shape in {"forest", "glade"}:
        stream_x = boxes[box, 0] + 2.8 * np.sin(boxes[box, 1] * .14)
        liquid |= tile & (np.abs(stream_x) < 4.2) & (boxes[box, 2] == -2.25)
    glow = (np.max(np.abs(rgb[box] - color(accent)), axis=1) < 16) & (np.max(boxes[box, 3:], axis=1) < 1.6)
    properties = np.stack((liquid * (2 if shape in LAVA else 1), glow), axis=1).astype("f4")
    properties = np.broadcast_to(properties[face, None], (*positions.shape[:2], 2))
    coordinates = np.broadcast_to(TILE_CORNERS, (*positions.shape[:2], 2))
    vertices = np.concatenate((positions, normals, colors, properties, coordinates), axis=2).astype("f4")
    indices = TRIANGLES + 4 * np.arange(len(positions), dtype="u4")[:, None]
    return vertices, indices


SCREEN = """#version 330
out vec2 uv;
void main() {
    vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
    uv = p;
    gl_Position = vec4(p, 0.0, 1.0);
}"""

COLOR = """
float hash(vec2 p) {
    vec3 n = fract(vec3(p.xyx) * .1031);
    n += dot(n, n.yzx + 33.33);
    return fract((n.x+n.y)*n.z);
}
vec3 display_color(vec3 rgb) {
    rgb /= 1.0 + 0.21 * max(rgb.r,max(rgb.g,rgb.b));
    return mix(rgb * 12.92, 1.055*pow(clamp(rgb,0.0,1.0),vec3(1.0/2.4))-.055,
        step(vec3(.00313),rgb));
}
"""

SKY = """#version 330
in vec2 uv;
out vec4 frag;
uniform mat4 inverse_view;
uniform vec3 eye;
uniform vec3 low;
uniform vec3 high;
uniform vec3 accent;
uniform bool space_scene;
uniform bool night;
uniform int sky_feature;
uniform float phase;
""" + COLOR + """
void main() {
    vec4 farpoint = inverse_view * vec4(uv, 1.0, 1.0);
    vec3 ray = normalize(farpoint.xyz/farpoint.w - eye);
    float angle = atan(ray.y,ray.x);
    float sky_h = ray.z;
    float haze = smoothstep(-.40,.25,sky_h);
    vec3 col = mix(low,high,haze);
    if (space_scene) {
        float arc = sky_h+.16*sin(angle*4.4+.12*sin(phase))-.10;
        float dust = .56+.28*sin(angle*34.0+sky_h*36.0)+.16*sin(angle*76.0-sky_h*27.0);
        col += accent*exp(-abs(arc)*9.0)*dust*.11;
    } else {
        for (int i=0; i<3; i++) {
            float layer = float(i);
            float ridge = -.017 - layer*.073 + .038*sin(angle*(9.3+layer*2.0)+layer*2.9)
                          + .016*sin(angle*28.0+layer*1.83) + .008*cos(angle*69.0+layer);
            ridge = floor(ridge*160.0)/160.0;
            float mask = 1.0-smoothstep(ridge-.003,ridge+.001,sky_h);
            col = mix(col, mix(high,low,.68-layer*.13), mask*(.36+layer*.13));
        }
        float light = pow(max(dot(ray,normalize(vec3(-.2,-.95,.06))),0.0),6.0);
        col = mix(col,accent,light*.18);
        float clouds = sin(angle*16.0+sky_h*25.0+.45*sin(phase))
                     + .54*sin(angle*41.0-sky_h*41.0+.31*cos(phase));
        float cloud_band = exp(-12.0*abs(sky_h-.094-.031*sin(angle*7.0)));
        col = mix(col, mix(low,accent,night ? .09 : .25),
                  cloud_band*smoothstep(.35,1.42,clouds)*(night ? .22 : .34));
        if (sky_feature == 3) {
            float warp = .046*sin(angle*10.0+sin(phase)*.24) + .015*sin(angle*24.0);
            float height = sky_h-warp-.043;
            float ribbons = exp(-24.0*abs(height));
            float columns = .63 + .23*sin(angle*160.0+phase) + .14*sin(angle*57.0-phase);
            vec3 color = mix(vec3(.026,.72,.36),vec3(.31,.16,.50),smoothstep(.004,.095,height));
            col += color * ribbons * columns * .52;
        } else if (sky_feature != 0) {
            float disc = length(vec2(angle+1.93,sky_h-.088));
            float halo = exp(-disc*disc/(sky_feature==1 ? .019 : .008));
            vec3 tint = sky_feature==1 ? vec3(1.0,.38,.16) : vec3(.56,.64,.78);
            col = mix(col,tint,halo*(sky_feature==1 ? .32 : .18));
            vec2 pixel = floor(vec2(angle+1.93,sky_h-.088)*510.0)/510.0;
            if (length(pixel)<(sky_feature==1 ? .036 : .026)) col = tint*1.49;
        }
    }
    if (night) {
        vec2 st = vec2(angle,sky_h)*vec2(286.0,222.0);
        float seed = hash(floor(st));
        vec2 cell = abs(fract(st)-vec2(.5));
        float twinkle = step(.995,seed)*(1.0-smoothstep(.04,.31,max(cell.x,cell.y)))
                      * (.73+.27*sin(phase*2.0+seed*283.0));
        col += twinkle*vec3(.44,.55,.69)*(space_scene ? 1.0 : smoothstep(-.01,.07,sky_h));
    }
    frag = vec4(display_color(col),1.0);
}"""

VERTEX = "#version 330\n" + MOTION_GLSL + """
in vec3 position;
in vec3 normal;
in vec3 color;
in vec2 material;
in vec2 tile_uv;
uniform mat4 view;
uniform mat4 light_view;
uniform float phase;
uniform int motion;
uniform vec3 pivot;
out vec3 point;
out vec2 uv;
flat out vec3 face_normal;
flat out vec3 base;
flat out vec2 surface;
out vec4 light_point;

mat2 turn(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }

void main() {
    vec3 p = position-pivot;
    vec3 n = normal;
    float a = phase + pivot.x*.125;
    if (motion == MOTION_CAR) { // Traffic advances along its lane and recedes with the camera move.
        p.x += 3.8*sin(a) + .68*sin(a*2.0);
    } else if (motion == MOTION_SHIP) { // Swell tilts the full ship; sails billow above the deck.
        float lean = .061*sin(phase*2.0)+.029*cos(phase);
        p.yz = turn(lean)*p.yz;
        n.yz = turn(lean)*n.yz;
        p.y += .26*sin(phase+p.x*.72+p.z*.76)*smoothstep(2.0,6.0,p.z);
        p += vec3(1.05*sin(phase),.34*cos(phase),.38*cos(phase*2.0));
    } else if (motion == MOTION_PLANET || motion == MOTION_RING) {
        float yaw = (motion == MOTION_PLANET ? .21 : .08)*sin(a);
        p.xy = turn(yaw)*p.xy;
        n.xy = turn(yaw)*n.xy;
        p.z += .46*cos(phase)+.23*sin(phase*2.0);
        if (motion == MOTION_PLANET && pivot.x > 0.0) p.xy += vec2(3.2*cos(a),1.4*sin(a));
    } else if (motion == MOTION_ROCKET || motion == MOTION_EXHAUST) {
        float lift = .5-.5*cos(phase);
        p.x += .90*lift;
        p.z += 3.8*lift;
        if (motion == MOTION_EXHAUST) {
            float spread = 1.0+.25*sin(phase*4.0+p.z*2.0);
            p.xy *= spread;
            p.z += .24*sin(phase*5.0+p.x*4.0);
        }
    } else if (motion == MOTION_FLAG) {
        p.y += p.x*.15*sin(phase*3.0-p.x*2.7+pivot.y);
        p.z += p.x*.095*cos(phase*2.0-p.x*2.0+pivot.y);
    } else if (motion == MOTION_JELLY) {
        float pulse = .5+.5*sin(a*2.0);
        float trail = clamp(-p.z,0.0,3.8);
        p.xy *= 1.0+.13*pulse*step(0.0,p.z);
        p.x += trail*.24*sin(a*2.0-trail*1.6+p.y*1.08);
        p.y += trail*.18*cos(a*2.0-trail*1.3+p.x*.86);
        p += vec3(1.6*sin(a),.75*cos(a),1.3*cos(a)+.21*sin(a*2.0));
    } else if (motion == MOTION_FISH) {
        float yaw = .32*cos(a);
        p.y += .34*sin(a*4.0+p.x*2.4)*smoothstep(0.0,.95,-p.x);
        p.xy = turn(yaw)*p.xy;
        n.xy = turn(yaw)*n.xy;
        p += vec3(6.6*sin(a),2.6*cos(a),.65*sin(a*2.0));
    } else if (motion == MOTION_DRAGON) {
        float wing = smoothstep(.70,3.6,abs(p.y))*smoothstep(-.24,.55,p.z)
                   * (1.0-smoothstep(1.5,2.4,p.x));
        p.z += wing*(1.04*sin(phase*2.0)+.28*cos(phase*4.0));
        p.y += smoothstep(0.0,5.0,-p.x)*.71*sin(phase*2.0+p.x*.68);
        p.z += smoothstep(.5,2.4,p.z)*.19*cos(phase);
    }
    point = p+pivot;
    uv = tile_uv;
    face_normal = n;
    base = color;
    surface = material;
    light_point = light_view * vec4(point,1.0);
    gl_Position = view * vec4(point,1.0);
}"""

SURFACE = """#version 330
in vec3 point;
in vec2 uv;
flat in vec3 face_normal;
flat in vec3 base;
flat in vec2 surface;
in vec4 light_point;
out vec4 frag;
uniform vec3 eye;
uniform vec3 sun;
uniform vec3 air;
uniform vec3 accent;
uniform vec3 sun_color;
uniform float phase;
uniform bool space_scene;
uniform sampler2DShadow shadows;
""" + COLOR + """
void main() {
    vec3 n = face_normal;
    vec3 lp = .5*(light_point.xyz/light_point.w+1.0);
    float bias = .00045 + .0013*(1.0-max(0.0,dot(n,sun)));
    float visibility = 1.0;
    if (all(greaterThan(lp,vec3(0))) && all(lessThan(lp,vec3(1)))) {
        visibility = .5*texture(shadows,vec3(lp.xy + vec2(.00067,.00037),lp.z-bias))
                   + .5*texture(shadows,vec3(lp.xy - vec2(.00067,.00037),lp.z-bias));
    }
    vec3 fill = vec3(.29,.37,.48) + vec3(.18,.19,.16)*max(n.z,0.0);
    vec3 light = fill + sun_color*max(0.0,dot(n,sun))*(.19+.81*visibility);
    vec2 face = n.z > .5 ? point.xy : vec2(n.x > .5 ? point.y : point.x, point.z);
    vec2 detail = face*3.0;
    float scale = 1.0-smoothstep(.66,1.38,max(fwidth(detail).x,fwidth(detail).y));
    float grains = hash(floor(detail))-.5;
    float patches = hash(floor(face*.72))-.5;
    float trim = (1.0-smoothstep(.04,.18,fract(detail.y)))*step(.70,hash(floor(detail)+5.0));
    vec2 pixel = fwidth(uv);
    float resolved = 1.0-smoothstep(.18,.57,max(pixel.x,pixel.y));
    vec2 rim = min(uv,1.0-uv);
    float groove = 1.0-smoothstep(.012,.065,min(rim.x,rim.y));
    float bevel = smoothstep(.008,.04,min(rim.x,rim.y))*(1.0-smoothstep(.045,.15,min(uv.x,1.0-uv.y)));
    vec3 col = base*light*(1.0+scale*(grains*.13+trim*.08)+patches*.09
                         + resolved*(bevel*.12-groove*.13)*(1.0-step(.5,surface.x)));
    if (surface.x > .5) {
        float wave = sin(point.y*4.2 + point.x*1.4 + phase*2.0 + sin(point.x*2.2)*.61);
        float ripple = sin(point.y*7.13 - point.x*3.8 - phase*3.0 + wave*.83);
        float glint = pow(.5+.5*wave,8.0)*(.36+.64*pow(.5+.5*ripple,2.0));
        if (surface.x > 1.5) {
            col = mix(col,base*(1.5+wave*.22),.87) + glint*vec3(.32,.08,.019);
        } else {
            float fresnel = pow(1.0-max(0.0,dot(normalize(eye-point),n)),3.0);
            col = mix(col*.81,air*1.5,.15+.44*fresnel)
                    + glint*vec3(.043,.092,.102)*(.3+.70*visibility);
        }
    }
    col += base * surface.y * (.55 + .12*sin(phase + hash(floor(face))*6.28));
    float distance = length(point-eye);
    float fog = (1.0-exp(-max(0.0,distance-49.0)*.020))*.67;
    col = mix(col,air,fog*(space_scene ? .22 : 1.0));
    if (surface.y > .5) col += accent * .11;
    frag = vec4(display_color(col),1.0);
}"""

DEPTH = """#version 330
in vec3 position;
uniform mat4 light_view;
void main() { gl_Position = light_view * vec4(position, 1.0); }
"""

MOTES = """#version 330
in vec4 mote;
uniform mat4 view;
uniform float phase;
uniform float scale;
uniform float drift;
uniform int weather;
out float brightness;
void main() {
    vec3 p = mote.xyz;
    float a = phase + mote.w;
    p += vec3(.65*sin(a),.34*cos(a),.47*sin(a*2.0) + drift*cos(a));
    float fall = fract((mote.w-phase)*.15915494);
    if (weather == 1 || weather == 2) {
        p.z += 21.0*(fall-.5);
        p.x -= fall*(weather == 2 ? 3.9 : 1.4);
    } else if (weather == 3 || weather == 4) {
        fall = 1.0-fall;
        p.z += (weather == 3 ? 10.0 : 7.0)*fall;
        p.x += fall*sin(mote.w)*2.1;
    } else if (weather == 5) {
        p.x += 8.0*(1.0-fall);
    }
    gl_Position = view * vec4(p,1.0);
    float size = clamp(scale*(.14+.21*fract(mote.w))/gl_Position.w,1.15,5.0);
    gl_PointSize = weather == 2 ? size*2.2 : size*(weather == 3 ? 1.5 : 1.0);
    brightness = .32+.54*pow(.5+.5*sin(a*2.0+mote.w),2.0);
    if (weather != 0) brightness *= smoothstep(.02,.18,fall)*(1.0-smoothstep(.82,.98,fall));
}
"""

GLOW = """#version 330
in float brightness;
out vec4 frag;
uniform vec3 tint;
uniform int weather;
void main() {
    vec2 a = 2.0*(gl_PointCoord-.5);
    if (weather == 2) a.x = (a.x+.38*a.y)*5.5;
    if (weather == 5) a.y *= 2.8;
    a = abs(a);
    float core = 1.0-smoothstep(.35,1.0,max(a.x,a.y));
    if (weather == 3) core *= smoothstep(.27,.69,length(a));
    frag = vec4(tint,brightness*core);
}
"""


ANTIALIAS = """#version 330
in vec2 uv;
out vec4 frag;
uniform sampler2D image;
uniform vec2 pixel;

float luma(vec3 c) { return dot(c,vec3(.2126,.7152,.0722)); }

void main() {
    vec2 p = uv*.5+.5;
    vec3 center = texture(image,p).rgb;
    float a = luma(texture(image,p+pixel*vec2(-1,1)).rgb);
    float b = luma(texture(image,p+pixel*vec2(1,1)).rgb);
    float c = luma(texture(image,p+pixel*vec2(-1,-1)).rgb);
    float d = luma(texture(image,p+pixel*vec2(1,-1)).rgb);
    float low = min(luma(center),min(min(a,b),min(c,d)));
    float high = max(luma(center),max(max(a,b),max(c,d)));
    if (high-low < max(.046,high*.14)) {
        frag = vec4(center,1.0);
        return;
    }

    vec2 direction = vec2(c+d-a-b,a+c-b-d);
    float bias = max((a+b+c+d)*.015625,.014);
    direction = clamp(direction/(min(abs(direction.x),abs(direction.y))+bias),-4.0,4.0)*pixel;
    vec3 near = .5*(texture(image,p-direction/6.0).rgb+texture(image,p+direction/6.0).rgb);
    vec3 wide = .5*near+.25*(texture(image,p-direction*.5).rgb+texture(image,p+direction*.5).rgb);
    float result = luma(wide);
    frag = vec4(result < low || result > high ? near : wide,1.0);
}"""


def unit(vector):
    return vector / np.linalg.norm(vector)


def view(eye, look):
    forward = unit(np.asarray(look, dtype="f4") - eye)
    right = unit(np.cross(forward, (0, 0, 1)))
    up = np.cross(right, forward)
    matrix = np.eye(4, dtype="f4")
    matrix[:3, :3] = right, up, -forward
    matrix[:3, 3] = -matrix[:3, :3] @ eye
    return matrix


def camera(shape, t, ratio):
    phase = math.tau * t
    lift = .5 - .5*math.cos(phase)
    sweep = math.sin(phase)
    angle = .57 + .145*sweep + .12*lift
    rise = .142 + .19*lift + .027*sweep
    x, y, z, distance, fov = 0., 0., 3., 57., 59.
    if shape in WOODS:
        x, y, distance = 1.5, 1.5, 53.
        rise -= .020
    elif shape in {"keep", "castle", "ruins", "city", "rainbow", "candy"}:
        z, distance = 6.8, 69.
        rise += .035
        angle += .08
    elif shape in LAVA:
        x, y, z, distance = 5., -2., 6.1, 63.
        rise += .025
    elif shape in {"orbit", "comet"}:
        y, z, distance, fov = 1., 3.7, 75., 56.
        rise -= .070
        angle -= .14
    elif shape == "base":
        x, z, distance = 3.5, 3.4, 67.
        rise += .046
    elif shape in REEF:
        x, z, distance = 2., 4.1, 52.
        angle -= .08
    elif shape in WATER:
        x = 4. if shape in {"pirate", "harbor"} else -5.
        z, distance = 3.0, 57.
        rise -= .034
    # The camera rises, eases into a lateral reveal and arcs back continuously.
    # Counter-tracking the target keeps the key prop near the banner's open side.
    target = np.array((x - 2.5*sweep, y + 1.7*lift, z + .7*lift - .25*sweep), dtype="f4")
    distance += 4.2*lift - 2.8*sweep + .8*math.sin(2*phase)
    fov += 1.5*lift
    eye = target + np.array((math.sin(angle)*math.cos(rise), math.cos(angle)*math.cos(rise), math.sin(rise)), dtype="f4")*distance
    zoom = 1./math.tan(math.radians(fov)/2)
    near, far = 0.5, 280.
    projection = np.array([
        [-zoom, 0, -.16 + .025*sweep, 0], [0, zoom*ratio, 0, 0],
        [0, 0, -(near+far)/(far-near), -(2*near*far)/(far-near)], [0, 0, -1, 0],
    ], dtype="f4")
    return eye, projection @ view(eye,target)


def set_matrix(program, name, matrix):
    program[name].write(np.ascontiguousarray(matrix.T, dtype="f4").tobytes())


class Renderer:
    def __init__(self, size):
        self.size = size
        ctx = self.ctx = gl.create_standalone_context(require=330, backend="egl")
        ctx.gc_mode = "auto"
        self.sky = ctx.program(vertex_shader=SCREEN, fragment_shader=SKY)
        self.screen = ctx.vertex_array(self.sky, [])
        self.surface = ctx.program(vertex_shader=VERTEX, fragment_shader=SURFACE)
        self.depth_program = ctx.program(vertex_shader=DEPTH, fragment_shader="#version 330\nvoid main() {}")
        self.mote = ctx.program(vertex_shader=MOTES, fragment_shader=GLOW)
        self.output = ctx.framebuffer(ctx.renderbuffer(size, 4))
        self.scene_color = ctx.texture(size, 4)
        self.scene_color.filter = gl.LINEAR, gl.LINEAR
        self.scene_color.repeat_x = self.scene_color.repeat_y = False
        self.scene = ctx.framebuffer(self.scene_color, ctx.depth_renderbuffer(size))
        antialias = ctx.program(vertex_shader=SCREEN, fragment_shader=ANTIALIAS)
        antialias["image"].value = 0
        antialias["pixel"].value = tuple(1/n for n in size)
        self.antialias = ctx.vertex_array(antialias, [])
        self.shadow = ctx.depth_texture((1568,1568))
        self.shadow.compare_func = "<="
        self.shadow.filter = gl.LINEAR, gl.LINEAR
        self.shadow.repeat_x = self.shadow.repeat_y = False
        self.shadow_fb = ctx.framebuffer(depth_attachment=self.shadow)
        self.surface["shadows"].value = 0
        self.surface["sun"].value = SUN
        self.mote["scale"].value = size[0] * 1.16
        light = np.diag((1/62,1/59,-1/92,1)).astype("f4")
        light[2,3] = -.12
        self.light_view = light @ view(np.asarray(SUN,dtype="f4")*81., (0.,0.,0.))
        set_matrix(self.surface, "light_view", self.light_view)
        set_matrix(self.depth_program, "light_view", self.light_view)

    def load(self, key):
        world, actors, palette, theme, shape = prepare(key)
        self.shape = shape
        ctx = self.ctx
        vertices, indices = geometry(world,shape,palette[-1])
        v = ctx.buffer(vertices.tobytes())
        i = ctx.buffer(indices.tobytes())
        self.model = self.mesh(v, i)
        depth = ctx.vertex_array(self.depth_program, [(v,"3f 40x","position")], i)
        self.buffers = (v, i)
        self.shadow_fb.use()
        self.shadow_fb.clear(depth=1.)
        ctx.enable_only(gl.DEPTH_TEST)
        depth.render()
        depth.release()
        self.actors = []
        triangles = indices.size // 3
        for model, motion, pivot in actors:
            vertices, indices = geometry(model, shape, palette[-1])
            v, i = ctx.buffer(vertices.tobytes()), ctx.buffer(indices.tobytes())
            self.actors.append((self.mesh(v, i), v, i, motion, pivot))
            triangles += indices.size // 3
        low, high, accent = (linear(color(palette[k])) for k in (1,0,5))
        self.sky["low"].value = tuple(low)
        self.sky["high"].value = tuple(high)
        self.sky["accent"].value = tuple(accent)
        self.sky["space_scene"].value = shape in SPACE
        self.sky["night"].value = theme in NIGHT_SKIES
        self.sky["sky_feature"].value = (
            3 if key == "aurora"
            else 1 if key in {"sunset", "craft-amber-forest", "desert"}
            else 2 if key in {"craft-moonlight", "castle-night", "halloween", "pirate-night", "christmas"}
            else 0
        )
        self.surface["air"].value = tuple(low*.50+high*.29)
        self.surface["accent"].value = tuple(accent)
        self.surface["sun_color"].value = (
            (1.66, 1.23, .86) if key in {"sunset", "autumn", "desert", "craft-amber-forest"}
            else (.89, 1.09, 1.40) if theme in NIGHT_SKIES and shape not in LAVA
            else (1.47, 1.31, 1.08)
        )
        self.surface["space_scene"].value = shape in SPACE
        rng = Random(f"motes:{key}")
        weather = (2 if key == "storm" else 1 if key in {"aurora", "snow", "christmas"}
                   else 3 if shape in REEF else 4 if shape in LAVA
                   else 5 if shape in {"desert", "treasure"} else 0)
        count = 210 if weather else 130 if shape in SPACE or theme in NIGHT_SKIES else 88
        x_bounds, y_bounds, z_bounds = (
            ((5, 23), (-10, 4), (5.0, 10.5)) if weather == 4
            else ((-43, 43), (-27, 29), (.25, 4.2)) if weather in {3, 5}
            else ((-43, 43), (-27, 29), (.37, 13.8))
        )
        points = np.asarray([
            (rng.uniform(*x_bounds), rng.uniform(*y_bounds), rng.uniform(*z_bounds), rng.uniform(0, math.tau))
            for _ in range(count)
        ], dtype="f4")
        self.mote_buffer = ctx.buffer(points.tobytes())
        self.particles = ctx.vertex_array(self.mote, [(self.mote_buffer,"4f","mote")])
        self.mote["tint"].value = tuple(c/255 for c in color("#cee9fa" if weather in {1, 2, 3} else palette[-1]))
        self.mote["drift"].value = 1.2 if shape in LAVA or shape in REEF or shape in {"snow", "winter"} else .3
        self.mote["weather"].value = weather
        return triangles

    def mesh(self, vertices, indices):
        return self.ctx.vertex_array(self.surface, [
            (vertices, "3f 3f 3f 2f 2f", "position", "normal", "color", "material", "tile_uv")
        ], indices)

    def frame(self, t):
        ctx = self.ctx
        eye, projection = camera(self.shape,t,self.size[0]/self.size[1])
        ctx.enable_only(0)
        self.scene.use()
        self.scene.clear(depth=1.)
        set_matrix(self.sky,"inverse_view",np.linalg.inv(projection))
        self.sky["eye"].value = tuple(eye)
        self.sky["phase"].value = math.tau*t
        self.screen.render(gl.TRIANGLES,vertices=3)
        ctx.enable_only(gl.DEPTH_TEST | gl.CULL_FACE)
        ctx.front_face = "cw"
        set_matrix(self.surface,"view",projection)
        self.surface["eye"].value = tuple(eye)
        self.surface["phase"].value = math.tau*t
        self.shadow.use(0)
        self.surface["motion"].value = MOTION["static"]
        self.surface["pivot"].value = (0., 0., 0.)
        self.model.render()
        for mesh, _, _, motion, pivot in self.actors:
            self.surface["motion"].value = motion
            self.surface["pivot"].value = pivot
            mesh.render()
        ctx.enable_only(gl.DEPTH_TEST | gl.BLEND | gl.PROGRAM_POINT_SIZE)
        ctx.blend_func = gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA
        set_matrix(self.mote,"view",projection)
        self.mote["phase"].value = math.tau*t
        self.particles.render(gl.POINTS)
        ctx.enable_only(0)
        self.output.use()
        self.scene_color.use(0)
        self.antialias.render(gl.TRIANGLES, vertices=3)
        return self.output.read(components=3,alignment=1)

    def finish(self):
        self.model.release()
        for mesh, vertices, indices, _, _ in self.actors:
            mesh.release()
            vertices.release()
            indices.release()
        self.particles.release()
        self.mote_buffer.release()
        for buffer in self.buffers:
            buffer.release()


def still(pixels,size,path):
    image = Image.frombytes("RGB", size, pixels, "raw", "RGB", 0, -1)
    image.save(path, quality=89, method=5)


def render_loop(renderer, output, key):
    temp = output / f".{key}.tmp.mp4"
    poster = output / f".{key}.tmp.webp"
    command = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
               "-video_size", f"{SIZE[0]}x{SIZE[1]}", "-framerate", str(FPS), "-i", "pipe:0", "-filter_threads", "1",
               "-vf", "vflip,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
               "-c:v", "libx264", "-threads", "2", "-preset", "veryfast", "-crf", "22", "-colorspace", "bt709",
               "-color_trc", "bt709", "-color_primaries", "bt709", "-movflags", "+faststart", "-an", str(temp)]
    count = FPS*SECONDS
    try:
        with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
            for frame in range(count):
                pixels = renderer.frame(frame/count)
                if frame == 0:
                    still(pixels, SIZE, poster)
                encoder.stdin.write(pixels)
            encoder.stdin.close()
            if encoder.wait():
                raise RuntimeError(f"FFmpeg failed to encode {key}")
        temp.replace(output / f"{key}.mp4")
        poster.replace(output / f"{key}.webp")
    finally:
        temp.unlink(missing_ok=True)
        poster.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ids", nargs="*", help="Banner IDs. Defaults to all diorama-based banners.")
    parser.add_argument("--out", type=Path)
    parser.add_argument("--stills", action="store_true", help="Render the low, middle, high and return poses.")
    args = parser.parse_args()
    ids = args.ids or [key for key in BANNERS if key != GROVE]
    invalid = set(ids) - BANNERS.keys()
    if invalid:
        parser.error(f"Unknown banner IDs: {', '.join(sorted(invalid))}")
    default_output = Path(gettempdir()) / "canopy-rise-stills" if args.stills else Path("public/cosmetics/banners/canopy-rise")
    output = args.out or default_output
    output.mkdir(parents=True, exist_ok=True)
    renderer = Renderer(SIZE)
    for key in ids:
        start = time.monotonic()
        triangles = renderer.load(key)
        if args.stills:
            for i in range(4):
                still(renderer.frame(i/4), SIZE, output / f"{key}-{i}.webp")
        else:
            render_loop(renderer, output, key)
        renderer.finish()
        print(f"{key}: {triangles:,} triangles · {time.monotonic()-start:.1f}s", flush=True)


if __name__ == "__main__":
    main()
