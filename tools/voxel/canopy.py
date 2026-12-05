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

from diorama import foliage, shade
from environments import BANNERS, NIGHT_SKIES, build_world

SIZE = (1200, 400)
FPS = 24
SECONDS = 6
SUN = (-0.52, 0.43, 0.737)
SPACE = frozenset({"orbit", "comet", "base"})
WATER = frozenset({"coast", "summer", "lagoon", "pirate", "harbor"})
REEF = frozenset({"reef", "jelly"})
LAVA = frozenset({"volcano", "lair", "forge"})
WOODS = frozenset({"forest", "glade", "village", "winter", "snow", "haunt"})
GROVE = "craft-grove"  # The selected artist-authored Canopy Rise preview is already rendered.

CORNERS = np.array([
    [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]],
    [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]],
    [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
], dtype="f4")
NORMALS = np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1]], dtype="f4")
TRIANGLES = np.array([0, 1, 2, 0, 2, 3], dtype="u4")


def linear(rgb):
    x = np.asarray(rgb, dtype="f4") / 255
    return np.where(x < .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4)


def color(value):
    return ImageColor.getrgb(value) if isinstance(value, str) else value


def prepare(key):
    theme, shape = BANNERS[key]
    world, palette, floor, rng = build_world(theme, shape, key, phase=.21, extended=True)
    decorate(world, shape, palette, floor, rng)
    if shape == "lair":
        dragon(world)
    elif shape == "forge":
        furnace(world, palette[-1])
    return world, palette, theme, shape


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
            foliage(world, x, y, floor(x, y), scale, leaves, pine=bool(snow or x < 0), snow=snow)
        for _ in range(53):
            x, y = rng.randrange(-65,58), rng.randrange(-56,-20)
            foliage(world, x, y, floor(x, y), rng.uniform(.53,1.30), leaves, pine=True, snow=snow)

    for i in range(780):
        x = rng.randrange(-174, 170) / 4
        y = rng.randrange(-84, 100) / 4
        z = floor(x, y)
        if z < 0 and (shape in WATER or shape in LAVA):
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

    for x, y in ((-22, 18), (-14, 25), (-7, 18), (20, 15), (30, 13)):
        z = floor(x, y)
        if z < 0 and (shape in WATER or shape in LAVA):
            continue
        count = 4 if shape in REEF else 3
        for row in range(count):
            size = 1.93 - row * .43
            world.box(x + row * .18, y + row * .21, z + row * .35,
                      size, size * .82, .35, shade(rock, .59 + row * .12))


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
    positions = boxes[box, None, :3] + boxes[box, None, 3:] * CORNERS[side]
    normals = np.broadcast_to(NORMALS[side, None, :], positions.shape)
    colors = np.broadcast_to(linear(rgb[box])[:, None, :], positions.shape)
    tile = (boxes[box, 3] == 2) & (boxes[box, 4] == 2) & (side == 2)
    liquid = tile & (boxes[box, 2] < -.25) & (shape in WATER or shape in LAVA)
    glow = (np.max(np.abs(rgb[box] - color(accent)), axis=1) < 16) & (np.max(boxes[box, 3:], axis=1) < 1.6)
    properties = np.stack((liquid * (2 if shape in LAVA else 1), glow), axis=1).astype("f4")
    properties = np.broadcast_to(properties[:, None, :], (*positions.shape[:2], 2))
    vertices = np.concatenate((positions, normals, colors, properties), axis=2).astype("f4")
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
        float cloud = pow(0.5+0.5*sin(9.0*angle+14.0*sky_h + 1.6*sin(sky_h*6.0)), 4.0);
        col = mix(col, accent, cloud*.052);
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
        float twinkle = step(.995,seed)*(1.0-smoothstep(.04,.31,max(cell.x,cell.y)));
        col += twinkle*vec3(.44,.55,.69)*(space_scene ? 1.0 : smoothstep(-.01,.07,sky_h));
    }
    frag = vec4(display_color(col),1.0);
}"""

VERTEX = """#version 330
in vec3 position;
in vec3 normal;
in vec3 color;
in vec2 material;
uniform mat4 view;
uniform mat4 light_view;
out vec3 point;
flat out vec3 face_normal;
flat out vec3 base;
flat out vec2 surface;
out vec4 light_point;
void main() {
    point = position;
    face_normal = normal;
    base = color;
    surface = material;
    light_point = light_view * vec4(position,1.0);
    gl_Position = view * vec4(position,1.0);
}"""

SURFACE = """#version 330
in vec3 point;
flat in vec3 face_normal;
flat in vec3 base;
flat in vec2 surface;
in vec4 light_point;
out vec4 frag;
uniform vec3 eye;
uniform vec3 sun;
uniform vec3 air;
uniform vec3 accent;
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
    vec3 fill = vec3(.34,.42,.55) + vec3(.17,.18,.15)*n.z;
    vec3 light = fill + vec3(1.28,1.13,.91)*max(0.0,dot(n,sun))*(.21+.79*visibility);
    vec2 face = n.z > .5 ? point.xy : vec2(n.x > .5 ? point.y : point.x, point.z);
    vec2 detail = face*3.0;
    float scale = 1.0-smoothstep(.66,1.38,max(fwidth(detail).x,fwidth(detail).y));
    float grains = hash(floor(detail))-.5;
    float patches = hash(floor(face*.72))-.5;
    float trim = (1.0-smoothstep(.04,.18,fract(detail.y)))*step(.70,hash(floor(detail)+5.0));
    vec3 col = base*light*(1.0+scale*(grains*.113+trim*.08)+patches*.075);
    if (surface.x > .5) {
        float wave = sin(12.0*point.y + 3.2*point.x + phase*2.0 + sin(3.0*point.x)*.38);
        float glint = pow(.5+.5*wave,8.0) * (.28+.72*hash(floor(vec2(point.x*3.3,point.y*6.1))));
        if (surface.x > 1.5) {
            col = mix(col,base*(1.5+wave*.22),.87) + glint*vec3(.32,.08,.019);
        } else {
            col = mix(col*.82,air*.66,.23) + glint*vec3(.038,.088,.096);
        }
    }
    col += base * surface.y * (.55 + .12*sin(phase + hash(floor(face))*6.28));
    float distance = length(point-eye);
    float fog = (1.0-exp(-max(0.0,distance-62.0)*.022))*.72;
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
    if (weather != 0) p.z += 21.0*(fall-.5);
    gl_Position = view * vec4(p,1.0);
    float size = clamp(scale*(.14+.21*fract(mote.w))/gl_Position.w,1.15,5.0);
    gl_PointSize = weather == 2 ? size*2.2 : size;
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
    if (weather == 2) a.x = (a.x+.16*a.y)*5.5;
    a = abs(a);
    float core = 1.0-smoothstep(.35,1.0,max(a.x,a.y));
    frag = vec4(tint,brightness*core);
}
"""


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
    a = math.tau*t
    lift = .5 - .5*math.cos(a)
    angle = .62 + .085*math.sin(a)
    rise = .137 + .30*lift
    distance, target_z, fov = 63., 2.8, 59.
    if shape in {"keep", "castle", "ruins", "city", "rainbow", "candy", "volcano", "lair", "forge"}:
        distance, target_z = 76., 6.3
        rise += .036
    elif shape in {"orbit", "comet"}:
        distance, target_z, fov = 78., 3.5, 56.
        rise -= .05
    elif shape == "base":
        distance, target_z, fov = 74., 3.3 - 1.2*lift, 60.
    elif shape in REEF:
        distance, target_z = 66., 3.9
    elif shape in WATER:
        distance, target_z = 68., 1.6
    target = np.array((0., 0., target_z + .58*lift), dtype="f4")
    distance += 4.8*lift + 1.5*math.sin(a)
    eye = target + np.array((math.sin(angle)*math.cos(rise), math.cos(angle)*math.cos(rise), math.sin(rise)), dtype="f4")*distance
    zoom = 1./math.tan(math.radians(fov)/2)
    near, far = 0.5, 280.
    projection = np.array([
        [-zoom, 0, -.125, 0], [0, zoom*ratio, 0, 0],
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
        self.multisample = ctx.framebuffer(ctx.renderbuffer(size, 4, samples=4), ctx.depth_renderbuffer(size, samples=4))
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
        world, palette, theme, shape = prepare(key)
        self.shape = shape
        ctx = self.ctx
        vertices, indices = geometry(world,shape,palette[-1])
        v = ctx.buffer(vertices.tobytes())
        i = ctx.buffer(indices.tobytes())
        self.model = ctx.vertex_array(self.surface, [(v,"3f 3f 3f 2f","position","normal","color","material")], i)
        depth = ctx.vertex_array(self.depth_program, [(v,"3f 32x","position")], i)
        self.buffers = (v, i)
        self.shadow_fb.use()
        self.shadow_fb.clear(depth=1.)
        ctx.enable_only(gl.DEPTH_TEST)
        depth.render()
        depth.release()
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
        self.surface["space_scene"].value = shape in SPACE
        rng = Random(f"motes:{key}")
        weather = 2 if key == "storm" else int(key in {"aurora", "snow", "christmas"})
        count = 210 if weather else 130 if shape in SPACE or theme in NIGHT_SKIES else 88
        points = np.asarray([
            (rng.uniform(-43,43),rng.uniform(-27,29),rng.uniform(.37,13.8),rng.uniform(0,math.tau))
            for _ in range(count)
        ], dtype="f4")
        self.mote_buffer = ctx.buffer(points.tobytes())
        self.particles = ctx.vertex_array(self.mote, [(self.mote_buffer,"4f","mote")])
        self.mote["tint"].value = tuple(c/255 for c in color("#cee9fa" if weather else palette[-1]))
        self.mote["drift"].value = 1.2 if shape in LAVA or shape in REEF or shape in {"snow", "winter"} else .3
        self.mote["weather"].value = weather
        return indices.size//3

    def frame(self, t):
        ctx = self.ctx
        eye, projection = camera(self.shape,t,self.size[0]/self.size[1])
        ctx.enable_only(0)
        self.multisample.use()
        self.multisample.clear(depth=1.)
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
        self.model.render()
        ctx.enable_only(gl.DEPTH_TEST | gl.BLEND | gl.PROGRAM_POINT_SIZE)
        ctx.blend_func = gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA
        set_matrix(self.mote,"view",projection)
        self.mote["phase"].value = math.tau*t
        self.particles.render(gl.POINTS)
        ctx.copy_framebuffer(self.output,self.multisample)
        return self.output.read(components=3,alignment=1)

    def finish(self):
        self.model.release()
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
               "-c:v", "libx264", "-threads", "2", "-preset", "veryfast", "-crf", "20", "-colorspace", "bt709",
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
