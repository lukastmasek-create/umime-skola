"""Orthographic cuboid renderer and reusable scenery for the site's voxel art."""

from functools import lru_cache
from math import cos, sin
from random import Random

from PIL import Image, ImageColor, ImageDraw


@lru_cache(maxsize=4096)
def shade(color, light):
    rgb = ImageColor.getrgb(color) if isinstance(color, str) else color
    return tuple(min(255, max(0, round(c * light))) for c in rgb)


def blend(a, b, weight):
    a = ImageColor.getrgb(a) if isinstance(a, str) else a
    b = ImageColor.getrgb(b) if isinstance(b, str) else b
    return tuple(round(x + (y - x) * weight) for x, y in zip(a, b))


def sky(size, colors):
    image = Image.new("RGB", size)
    draw = ImageDraw.Draw(image)
    w, h = size
    for y in range(h):
        draw.line((0, y, w, y), fill=blend(*colors, y / max(1, h - 1)))
    return image


class Diorama:
    def __init__(self):
        self.blocks = []

    def box(self, x, y, z, w, d, h, color, sides=(True, True, True)):
        self.blocks.append((x, y, z, w, d, h, color, sides))

    def platform(self, x, y, z, width, depth, top, side, seed=2):
        random = Random(seed)
        for ix in range(width):
            for iy in range(depth):
                xx, yy = x + ix, y + iy
                edge_x, edge_y = ix == width - 1, iy == depth - 1
                self.box(xx, yy, z - .3, 1, 1, .3, shade(top, random.choice((.92, .97, 1, 1.04))),
                         (edge_x, edge_y, True))
                if edge_x or edge_y:
                    for layer in (1, 2):
                        self.box(xx, yy, z - .3 - layer * .7, 1, 1, .7, shade(side, random.choice((.79, .90, 1.01))),
                                 (edge_x, edge_y, False))

    def render(self, size, scale, at=None, background=None, yaw=(.90, .64), pitch=(.30, .41)):
        image = background if background is not None else Image.new("RGBA", size)
        draw = ImageDraw.Draw(image)
        center_x, center_y = at or (size[0] / 2, size[1] * .64)
        ux, uy = yaw
        vx, vy = pitch

        def project(p):
            x, y, z = p
            return round(center_x + scale * (x * ux - y * uy)), round(center_y + scale * (x * vx + y * vy - z))

        faces = []
        for x, y, z, w, d, h, col, (right, front, top) in self.blocks:
            x1, y1, z1 = x + w, y + d, z + h
            a, b, c, e = (x, y, z1), (x1, y, z1), (x1, y1, z1), (x, y1, z1)
            if right:
                faces.append((x1, y + d / 2, z + h / 2, (b, (x1, y, z), (x1, y1, z), c), shade(col, .71)))
            if front:
                faces.append((x + w / 2, y1, z + h / 2, (e, c, (x1, y1, z), (x, y1, z)), shade(col, .88)))
            if top:
                faces.append((x + w / 2, y + d / 2, z1, (a, b, c, e), shade(col, 1.10)))

        for _, _, _, corners, color in sorted(faces, key=lambda p: p[0] * uy + p[1] * ux + p[2] * (ux * vy + uy * vx)):
            draw.polygon([project(p) for p in corners], fill=color)
        return image


def foliage(world, x, y, z, scale, palette, trunk="#745049", pine=False, snow=None):
    world.box(x - .29 * scale, y - .26 * scale, z, .59 * scale, .58 * scale, 2.45 * scale, trunk)
    sizes = ((1.85, 1.75, .85), (1.42, 2.5, .82), (.98, 3.28, .74), (.49, 3.96, .65)) if pine else (
        (1.10, 1.7, .54), (1.73, 2.15, .81), (1.56, 2.92, .76), (1.04, 3.59, .66))
    for level, (r, height, thickness) in enumerate(sizes):
        for i in range(-round(r * 2), round(r * 2) + 1):
            for j in range(-round(r * 2), round(r * 2) + 1):
                if abs(i) + abs(j) > r * 3.2:
                    continue
                color = palette[(i * 13 + j * 7 + level * 2) % len(palette)]
                if snow and level >= 2 and (i + j) % 4:
                    color = snow
                world.box(x + (i * .5 - .25) * scale, y + (j * .5 - .25) * scale,
                          z + height * scale, .5 * scale, .5 * scale, thickness * scale, color)


def masonry(world, x, y, z, w, d, height, brick):
    world.box(x, y, z, w, d, height, brick)
    for row in range(round(height)):
        for i in range(round(w)):
            if (i * 7 + row * 11) % 9 < 3:
                world.box(x + i + .05, y + d, z + row + .12, .91, .095, .74, shade(brick, .90 + .055 * (i % 5)))
        for i in range(round(d)):
            if (i * 11 + row * 7) % 7 < 2:
                world.box(x + w, y + i + .05, z + row + .12, .095, .90, .72, shade(brick, .88 + .07 * (i % 4)))


def windows(world, x, y, z, w, d, rows, color):
    for row in range(rows):
        for i in range(1, int(w) - 1, 2):
            tint = color if (i + row) % 5 else shade(color, .66)
            world.box(x + i, y + d, z + .8 + row * 1.85, .91, .20, 1.24, "#3b4569")
            world.box(x + i + .16, y + d + .19, z + .99 + row * 1.85, .62, .095, .91, tint)
            world.box(x + i - .09, y + d + .14, z + .77 + row * 1.85, 1.08, .26, .12, "#d4b8a1")
        for i in range(1, int(d) - 1, 2):
            world.box(x + w, y + i, z + .8 + row * 1.85, .16, .86, 1.18, "#434767")
            world.box(x + w + .15, y + i + .13, z + .98 + row * 1.85, .10, .60, .85, color)


def cottage(world, x, y, z, w, d, h, wall, roof, light="#ffdf91"):
    masonry(world, x, y, z, w, d, h, wall)
    windows(world, x, y, z, w, d, max(1, int(h // 2.5)), light)
    world.box(x + .37 * w, y + d + .2, z, .23 * w, .20, min(h - .15, 2.25), "#514157")
    for level in range(int(w // 2)):
        inset = level * .78 - .35
        wide = w - inset * 2
        world.box(x + inset, y - .35, z + h + level * .58, wide, d + .7, .57, shade(roof, 1 + .045 * (level % 2)))
        for p in range(max(1, round(d))):
            world.box(x + w - inset, y + p - .17, z + h + level * .58, .12, .75, .44, shade(roof, .79 + .1 * (p % 4)))
        for p in range(max(1, round(wide))):
            world.box(x + inset + p, y + d + .34, z + h + level * .58, .77, .12, .40, shade(roof, .88 + .1 * (p % 3)))
    world.box(x + w * .68, y + d * .33, z + h + .85, .72, .7, 2.1, "#9d6155")
    world.box(x + w * .68 - .12, y + d * .33 - .12, z + h + 2.9, .96, .94, .28, "#c67d61")


def tower(world, x, y, z, w, d, h, wall, cap, window="#86cafa"):
    masonry(world, x, y, z, w, d, h, wall)
    windows(world, x, y, z, w, d, int(h / 2.2), window)
    world.box(x - .3, y - .3, z + h, w + .6, d + .6, .35, cap)
    world.box(x + .4, y + .4, z + h + .34, max(1, w - .8), max(1, d - .8), .43, shade(cap, 1.08))
    for i in range(1, round(w), 2):
        world.box(x + i - .4, y + d - .17, z + h + .35, .76, .52, .69, cap)
    for i in range(1, round(d), 2):
        world.box(x + w - .17, y + i - .4, z + h + .35, .52, .76, .69, cap)


def coral(world, x, y, z, size, color, seed):
    rng = Random(seed)
    for j in range(-1, 2):
        for i in range(-1, 2):
            height = rng.randint(2, 6)
            for layer in range(height):
                sx = (i * .65 + (layer // 3) * .27 * i) * size
                sy = (j * .65 + (layer // 2) * .22 * j) * size
                world.box(x + sx, y + sy, z + layer * .62 * size, .65 * size, .64 * size, .64 * size,
                          shade(color, .8 + .085 * layer + ((i + j) % 3) * .06))


def voxel_ball(world, x, y, z, radius, color, grain=1, flatten=1):
    r = round(radius / grain)
    for dx in range(-r, r + 1):
        for dy in range(-r, r + 1):
            span_sq = r * r - dx * dx - dy * dy
            if span_sq < 0:
                continue
            h = int(span_sq ** .5)
            d = h * 2 + 1
            color_here = shade(color, .86 + ((dx * 43 ^ dy * 113) % 9) * .032)
            world.box(x + dx * grain, y + dy * grain, z - h * grain * flatten, grain, grain, d * grain * flatten,
                      color_here)
