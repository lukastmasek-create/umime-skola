"""Render profile banners, homepage worlds and endless-game scenery from cuboids.

Usage: python tools/voxel/environments.py [banners] [home] [dashboard] [games] [motion]
"""
from math import cos, pi, sin, sqrt
from pathlib import Path
from random import Random
import sys

from PIL import Image, ImageDraw

from diorama import Diorama, blend, coral, cottage, foliage, masonry, shade, sky, tower, voxel_ball, windows

PUBLIC = Path("public")
# Each theme sets sky, terrain, cliff, stone and a warm or cool accent.
THEMES = {
    "meadow": ("#82c8e8", "#f0e2b2", "#74aa62", "#7d6757", "#c5b88b", "#ffd580"),
    "dusk": ("#273b73", "#b4849a", "#547d64", "#505568", "#858ca9", "#ffd78b"),
    "grove": ("#254763", "#a9c7a6", "#507d52", "#4c5a51", "#8ba994", "#ffd78b"),
    "amber": ("#676c8a", "#f7ba86", "#b29758", "#805b50", "#a88a6a", "#ffcb79"),
    "village": ("#293553", "#c38496", "#655b85", "#59516e", "#c7a7a5", "#ffcf82"),
    "snow": ("#41618d", "#b8dded", "#b5dce2", "#717c9b", "#b1bcdb", "#ffe29a"),
    "aurora": ("#142643", "#4b8e9b", "#a8cedb", "#536281", "#7d9bb1", "#acf1bd"),
    "sea": ("#458fc0", "#a1e4dc", "#379cae", "#2c697f", "#caca98", "#fdce86"),
    "pirate": ("#222d50", "#816f94", "#356378", "#3b4e6d", "#a6a090", "#ffcb79"),
    "reef": ("#244372", "#4a9d9f", "#44898e", "#386074", "#80bac2", "#f597b5"),
    "deep": ("#102e55", "#327f9b", "#386c83", "#293f65", "#70a8cb", "#b7fbf1"),
    "space": ("#101a37", "#43406f", "#5b6481", "#3b4562", "#899bc7", "#7ee5ef"),
    "nebula": ("#22133c", "#745582", "#796c98", "#413751", "#b28db9", "#ff91c4"),
    "castle": ("#4f81a6", "#d4d7b4", "#72936c", "#645e69", "#ac9b89", "#ffcf88"),
    "storm": ("#1e2d4d", "#6a82a3", "#5b7182", "#485869", "#8096ac", "#c5e1fc"),
    "city": ("#1d2b4a", "#755874", "#3b4f67", "#384659", "#7498ae", "#ffd589"),
    "gold": ("#333256", "#b57b70", "#605c7e", "#4e465e", "#a68a7a", "#ffd888"),
    "volcano": ("#361f40", "#b85662", "#655367", "#523b51", "#8f6070", "#ff9d59"),
    "desert": ("#5c82a0", "#f4c58d", "#c7a067", "#8c5c58", "#e0bc81", "#ffda85"),
    "candy": ("#8886bf", "#eac1de", "#bf8cbc", "#91668c", "#d6aacc", "#fdf1af"),
    "rainbow": ("#84acd5", "#e8d2dd", "#7ebc87", "#67918a", "#cac8ba", "#ffe498"),
}

# Shape and palette are independent so the same building kit reads differently
# as a warm village, a frozen harbor or a stormy ruin.
BANNERS = {
    "aurora": ("aurora", "snow"), "autumn": ("amber", "forest"), "candy": ("candy", "candy"),
    "castle-day": ("castle", "castle"), "castle-night": ("dusk", "castle"), "christmas": ("snow", "winter"),
    "deep-sea": ("deep", "reef"), "desert": ("desert", "desert"), "dino": ("meadow", "dino"),
    "forest-glade": ("grove", "glade"), "forest": ("meadow", "forest"), "galaxy": ("space", "orbit"),
    "halloween": ("village", "haunt"), "jellyfish": ("deep", "jelly"), "night-city": ("city", "city"),
    "ocean": ("sea", "coast"), "pirate-night": ("pirate", "pirate"), "rainbow": ("rainbow", "rainbow"),
    "snow": ("snow", "snow"), "spring": ("meadow", "glade"), "storm": ("storm", "ruins"),
    "summer": ("sea", "summer"), "sunset": ("dusk", "coast"), "town-castle": ("castle", "keep"),
    "town-forest": ("grove", "village"), "town-pirate": ("pirate", "harbor"), "town-sea": ("reef", "reef"),
    "town-space": ("space", "base"), "treasure-map": ("desert", "treasure"), "volcano": ("volcano", "volcano"),
    "craft-amber-forest": ("amber", "glade"), "craft-comet-trail": ("space", "comet"),
    "craft-dragon-lair": ("volcano", "lair"), "craft-forge": ("volcano", "forge"),
    "craft-grove": ("grove", "glade"), "craft-lagoon": ("sea", "lagoon"),
    "craft-moonlight": ("village", "glade"), "craft-nebula": ("nebula", "orbit"),
    "craft-reef": ("reef", "reef"), "craft-throne": ("gold", "keep"),
}
GAMES = {
    "zakladna": ("space", "base"), "mazlicci": ("grove", "pets"),
    "farma": ("meadow", "farm"), "mesto": ("city", "city"), "ekonomika": ("gold", "economy"),
}
LOBBY = {
    "farm": "farma", "pets": "mazlicci", "city": "mesto", "economy": "ekonomika",
}
NIGHT_SKIES = {"aurora", "city", "deep", "dusk", "gold", "nebula", "pirate", "space", "storm", "village", "volcano"}


def stream_channel(x, y):
    return abs(x + 2.8 * sin(y * .14)) < 4.2


def terrain(world, top, stone, water=False, snow=False, winter=False, field=False, shore=False, molten=False,
            extended=False, stream=False):
    height = {}
    xs = range(-84, 84, 2) if extended else range(-48, 48, 2)
    ys = range(-63, 64, 2) if extended else range(-29, 28, 2)
    for i in xs:
        for j in ys:
            river = -1 + 4 * sin(j * .17)
            if field:
                z = 0 if i < -12 or i > 6 else -1
            elif water:
                z = -2 if abs(i - river) > 14 else -3
                if shore:
                    z = round(max(-3, 5 - abs(i + 13 + 5 * sin(j / 7)) * .38))
            elif molten:
                z = 1 if abs(i - river) > 4 else -2
            else:
                z = round((cos(i * .15) + sin(j * .23) - .2) * 1.5)
            if winter:
                z += round(1.4 * cos(i * .27 + j * .12))
            if extended and not (water or molten or field):
                shoulder = max(0., -j-22., abs(i)-38.)
                z += round(min(15., shoulder*.29) * (.63+.37*sin(i*.095+j*.10)))
            if stream and stream_channel(i, j):
                z = -2
            height[i, j] = z
    water_color = shade(top, 1.08)
    for (i, j), z in height.items():
        noise = ((i * 43 ^ j * 79) % 13) / 140
        visible_x = max(z - height.get((i + 2, j), z - 1), 0)
        visible_y = max(z - height.get((i, j + 2), z - 1), 0)
        running_water = stream and stream_channel(i, j)
        if running_water:
            color = shade("#3c7f83", .89 + noise)
        elif molten and z < 0:
            color = shade("#e66b58", .88 + noise * 2)
        elif water and z < 0:
            color = shade(water_color, .91 + noise)
        elif water:
            color = shade(stone, 1.19 + noise)
        else:
            color = shade(top, .95 + noise)
        world.box(i, j, z - .25, 2, 2, .25, color, (visible_x > 0, visible_y > 0, True))
        for layer in range(max(visible_x, visible_y)):
            wall_z, wall_height = (z - layer - 1.25, 1.) if extended else (z - layer - 1.05, .92)
            world.box(i, j, wall_z, 2, 2, wall_height, shade(stone, .82 + noise + layer * .05),
                      (visible_x > layer, visible_y > layer, False))
        if (water and z < 0 or molten and z < 0) and (i * 7 + j * 5) % 19 < 4:
            world.box(i + .17, j + .17, z, .6 + noise * 10, .45, .05, shade(color, 1.19))
        if not water and not molten and not running_water and (i * 7 + j * 5) % 19 < 3:
            world.box(i + .2, j + .2, z, .55, .51, .38, shade(top, 1.24 if snow else 1.06))
    return lambda x, y: height.get((max(xs[0], min(xs[-1], int(x // 2 * 2))),
                                    max(ys[0], min(ys[-1], int((y - ys[0]) // 2 * 2 + ys[0])))), 0)


def trees(world, floor, rng, top, snow, count=24):
    palette = [shade(top, scale) for scale in (.59, .66, .72, .89, .97, 1.07)]
    for i in range(count):
        x, y = rng.randrange(-43, 42), rng.randrange(-25, 18)
        if -11 < x < 11 and -12 < y < 16:
            continue
        foliage(world, x, y, floor(x, y), rng.uniform(.58, 1.48), palette, pine=i % 3 != 1,
                snow="#e3f4f3" if snow else None)


def fence(world, x, y, z, n, color, dx=1, dy=0):
    for i in range(n):
        xx, yy = x + i * dx, y + i * dy
        world.box(xx, yy, z, .24, .24, 1.12, color)
        if i < n - 1:
            for tier in (.36, .76):
                world.box(xx + .03, yy + .03, z + tier, max(.17, dx + .16), max(.17, dy + .16), .13, color)


def bridge(world, x, y, z, n, tint):
    for i in range(n):
        world.box(x + i, y, z + max(0, min(i, n - i - 1)) * .07, .96, 3.4, .45, shade(tint, .87 + (i % 5) * .043))
        world.box(x + i + .05, y + 3.1, z + .45, .24, .3, 1.1, "#815d56")
    fence(world, x, y + 3.1, z + .45, n, "#b08a69")
    for a in range(1, n, 4):
        world.box(x + a, y + .5, z - 2.2, .63, 2.2, 2.5, "#746b7a")
        world.box(x + a + .1, y + 3.24, z + 1.6, .35, .35, .47, "#efbd75")


def floating_lights(image, palette, key, time=0):
    rng = Random(f"lights:{key}")
    d = ImageDraw.Draw(image)
    w, h = image.size
    accent = palette[-1]
    for index in range(25):
        x, y = rng.random() * w, rng.uniform(.14, .87) * h
        width = rng.randint(1, 4) * max(1, w // 800)
        x += 3.8 * cos(time * 2 * pi + index)
        y += 3.4 * sin(time * 2 * pi + index * 1.7)
        color = blend(tuple(image.getpixel((max(0, min(w - 1, round(x))), max(0, min(h - 1, round(y)))))[:3]),
                      accent, .42 + .33 * sin(time * 2 * pi + index) ** 2)
        d.rectangle((x, y, x + width, y + width), fill=color)
    return image


def skyline(image, palette, key):
    d = ImageDraw.Draw(image)
    w, h = image.size
    rng = Random(repr(key))
    night = key[0] in NIGHT_SKIES
    if night:
        for i in range(109):
            x, y = rng.randint(0, w), rng.randint(0, max(1, int(h * .74)))
            a = 1 + (i % 6 == 0) + (i % 13 == 0)
            d.rectangle((x, y, x + a, y + a), fill=blend(palette[1], "#f1f8f6", rng.uniform(.15, .78)))
    if key[0] == "aurora":
        for i in range(100):
            x = i * w / 100
            y = h * (.29 + .1 * sin(i * .10))
            d.rectangle((x, y, x + w / 100 - 1, y + h * (.11 + .045 * sin(i * .18))),
                        fill=blend(palette[1], "#b1f5c2", .27 + .15 * cos(i * .17)))
    for layer in range(3):
        color = blend(palette[1], palette[2], .32 + .15 * layer)
        unit = max(3, w // (70 + layer * 9))
        for i in range(0, w, unit):
            y = h * (.42 + layer * .068 + .07 * sin(i / w * (12 + layer * 5) + layer) + .038 * sin(i / w * 31 + layer))
            d.rectangle((i, round(y), i + unit, h), fill=color)
    if not night:
        for a in (.13, .57, .81):
            x, y = round(w * a), round(h * (.10 + .6 * (a % .2)))
            block = max(3, round(w * .008))
            for ix, iy, n in ((0, 2, 10), (2, 1, 7), (3, 0, 4), (5, -1, 2)):
                c = blend(palette[1], "#fff8ec", .78 - iy * .095)
                d.rectangle((x + block * ix, y + block * iy, x + block * (ix + n), y + block * (iy + 1)), fill=c)
    return image


def village(world, floor, palette, rng, winter=False):
    _, _, top, _, stone, light = palette
    for i, (x, y, w, d) in enumerate(((-20, -8, 8, 6), (-6, -16, 7, 6), (11, -9, 8, 7), (23, -6, 6, 5), (4, 6, 7, 5))):
        color = ("#b86855", "#476c84", "#87608c")[i % 3]
        cottage(world, x, y, floor(x + 2, y + 2), w, d, 4 + i % 2, stone,
                blend(color, "#dbeef7", .50) if winter else color, light)
    for i in range(14):
        x, y = rng.randrange(-30, 30), rng.randrange(-18, 19)
        world.box(x, y, floor(x, y), .42, .42, 1.64, "#73615c")
        world.box(x - .08, y - .08, floor(x, y) + 1.64, .58, .58, .48, light)


def bank(world, x, y, z, palette, phase):
    _, _, _, _, stone, accent = palette
    world.platform(x - 1, y - 1, z, 17, 12, stone, "#514658")
    tower(world, x, y, z, 14, 8, 8, stone, "#86656d", light_color(palette))
    for j in range(2, 13, 2):
        world.box(x + j - .27, y + 8.6, z + .3, .56, .55, 6.4, "#decbb1")
        world.box(x + j - .43, y + 8.45, z + 6.6, .87, .87, .43, accent)
    world.box(x + .4, y + 8.25, z + 7.1, 13.2, 1.34, .82, "#7b545f")
    for j in range(7):
        count = j // 2 + 2
        for coin in range(count):
            wave = sin(phase * 2 * pi - j * .42 - coin * .30)
            rise = max(0, wave - .7) * (3.8 if coin == count - 1 else .27)
            world.box(x + 1 + j * 1.53, y + 9.7, z + .20 + coin * .25 + rise,
                      1.24, 1.04, .23, shade(accent, .85 + coin * .08))
            world.box(x + 1.24 + j * 1.53, y + 10.02, z + .43 + coin * .25 + rise,
                      .64, .48, .07, shade(accent, 1.16))


def light_color(palette):
    return blend(palette[-1], "#f0f3ff", .15)


def city(world, floor, palette, rng, economy=False, phase=0, actor=None):
    _, _, top, _, stone, light = palette
    for i in range(-30, 30, 2):
        for j in (-3, -1, 1, 3):
            world.box(i, j, .02, 2, 2, .17, shade("#38475a", .89 + (i % 6) * .045))
        if i % 6 == 0:
            world.box(i + .1, .6, .20, 1.3, .21, .075, "#e1c984")
    for row, y in enumerate((-23, -13, 7)):
        for i, x in enumerate(range(-30, 31, 8)):
            if (economy and row == 2 and -13 <= x <= 5) or (row == 2 and i % 2):
                continue
            h = rng.randint(5, 15) + (3 if row == 0 else 0)
            color = blend(stone, ("#716b99", "#426e84", "#c18782")[i % 3], .44)
            tower(world, x, y, 0, 5 + i % 3, 5 + i % 2, h, color, shade(color, .75), light)
    for i, (x, y, color) in enumerate(((-21, 2, "#f7bf5e"), (-7, -1, "#ef8c81"), (5, 2, "#6aabdf"), (20, 0, "#83d0a8"))):
        car = actor("car", (x, y, .21)) if actor else world
        x += 0 if actor else 2.2 * sin(phase * 2 * pi + i * .83)
        car.box(x, y, .21, 2.4, 1.1, .68, color)
        car.box(x + .54, y + .12, .89, 1.15, .84, .40, "#9cd3dd")
        for a in (.4, 1.92):
            car.box(x + a, y + 1.03, .17, .27, .16, .32, "#293247")
        if actor:
            for offset in (.16, .72):
                car.box(x + 2.39, y + offset, .46, .06, .20, .15, light)
                car.box(x + .12, y + 1.09, .44, .23, .05, .13, "#f17575")
    if economy:
        bank(world, -9, 5, 0, palette, phase)


def coast(world, floor, palette, rng, kind, actor=None):
    _, _, top, _, stone, light = palette
    for j in range(-21, 16, 2):
        for i in range(-20, -5, 2):
            if (i * j) % 7 > 2:
                world.box(i, j, floor(i, j), .71, .76, .50, ("#9f977c", "#b9ad85", "#d1b890")[i % 3])
    for x, y in ((-24, -10), (-18, 8), (-9, -19), (-2, -13)):
        foliage(world, x, y, floor(x, y), rng.uniform(1, 1.7), ("#487a59", "#58a279", "#84bd81", "#5b956d"))
    if kind in {"pirate", "harbor", "treasure"}:
        ship = actor("ship", (13, -3, -1)) if actor else world
        for x in range(5, 22):
            rise = min(3, min(x - 5, 21 - x) * .55)
            ship.box(x, -6 + rise * .29, -2.0, 1, 6 - rise * .45, 1.2 + rise * .28, "#724b44")
            ship.box(x, -6 + rise * .29, -.79 + rise * .28, 1, 6 - rise * .45, .31, "#c69162")
        for x, height in ((11, 9.7), (17, 7.5)):
            ship.box(x, -4, -.1, .44, .41, height, "#9e7654")
            for z in range(2, round(height)):
                radius = min(3.2, 1.1 + (z - 1) * .72)
                ship.box(x - radius, -4.01 + sin(z) * .22, z, radius * 2, .38, 1, "#d4bd9b" if z % 2 else "#e1c9a8")
            ship.box(x, -4, height - .2, 1.7, .23, .87, "#cf7069")
    else:
        z = max(floor(-19, -4), 0)
        tower(world, -20, -6, z, 5, 5, 9, stone, "#b76c66", light)
        for i in range(3):
            world.box(-20.4, -6.4, z + 1.4 + i * 2.2, 5.8, 5.8, .83, "#b85e64", (True, True, False))
        world.box(-19.1, -5.1, z + 9.5, 3.1, 3.1, 1.8, light)
        world.box(-19.6, -5.6, z + 11.33, 4.1, 4.1, .82, "#a36366")
        bridge(world, -6, 3, -.65, 16, "#bd9968")


def animals(world, x, y, z, color, light, pet=False):
    body = 2.8 if pet else 2.2
    for i in (0, body - .58):
        for j in (0, 1.16):
            world.box(x + i, y + j, z, .6, .65, .71, shade(color, .74))
    world.box(x - .08, y -.05, z + .71, body, 1.91, 1.50, color)
    world.box(x + .1, y + 1.38, z + 1.43, 1.72, 1.16, 1.60, color)
    world.box(x + .29, y + 2.51, z + 1.72, 1.32, .26, .63, light)
    for i in (.49, 1.32):
        world.box(x + i, y + 2.55, z + 2.34, .20, .10, .23, "#34293d")
        world.box(x + i - .10, y + 1.62, z + 3.02, .38, .45, .47 if pet else .29, shade(color, 1.05))
        world.box(x + i + .10, y + 1.67, z + 3.28, .20, .30, .32 if pet else .12, shade(color, .86))
    world.box(x + .83, y + 2.77, z + 2.05, .28, .13, .18, "#795260")
    world.box(x + body - .18, y + .07, z + 1.21, .86, .52, .43, shade(color, .84))


def farming(world, palette, rng, pets=False, phase=0):
    _, _, top, _, stone, light = palette
    world.platform(-24, -14, .32, 46, 28, shade(top, .85), "#735566")
    if pets:
        cottage(world, -15, -8, .32, 9, 7, 5, "#bba4a7", "#9d657a", light)
        fence(world, -2, 8, .32, 13, "#e1c3a9")
        fence(world, 11, -4, .32, 12, "#d4b8a0", 0, 1)
        for i, (x, y, c, accent) in enumerate(((-4, 4, "#e8a65e", "#ffe2b7"), (4, 1, "#c5bdce", "#f0e3db"), (8, -5, "#a3c48e", "#e1e9ab"), (14, 5, "#ba867c", "#ffeac1"))):
            p = phase * 2 * pi + i * .71
            animals(world, x + .42 * sin(p), y + .33 * sin(p * 2), .32 + .74 * max(0, sin(p)), c, accent, True)
        for x, y in ((-19, 3), (-11, 5), (17, -8)):
            foliage(world, x, y, .32, 1.2, ("#657756", "#7aa177", "#8cab7f", "#6d9d77"))
    else:
        cottage(world, -21, -9, .32, 12, 9, 6, "#b95e55", "#89505c", light)
        tower(world, -7, -6, .32, 4, 4, 9, "#a8bac2", "#667c96", "#a7e4ea")
        for row in range(3):
            for col in range(4):
                x, y = 1 + col * 4, -8 + row * 5
                world.box(x, y, .33, 3.4, 4, .28, "#875b49")
                for i in range(3):
                    for j in range(4):
                        wave = (1 + sin(phase * 2 * pi - (j + col + row) * .79)) / 2
                        tall = (.51 + .19 * ((i * 5 + j + col) % 4)) * (.56 + .48 * wave)
                        world.box(x + .3 + i, y + .39 + j * .91, .61, .22, .21, tall, "#8abc65")
                        world.box(x + .16 + i, y + .26 + j * .91, .61 + tall, .52, .43, .30,
                                  ("#edbc67", "#f99271", "#9fc161", "#fbc577")[(col + row) % 4])
        fence(world, -23, 12.4, .32, 41, "#f4dbc3")
        animals(world, -13, 5, .32, "#b69386", "#e6c6ab")
        animals(world, -8, 6, .32, "#dfb3ac", "#ffe1d1")
    for i in range(49):
        x, y = rng.uniform(-24, 19), rng.uniform(9, 12.1)
        world.box(x, y, .32, .25, .26, .21, rng.choice(("#f4cd70", "#ef9bb0", "#82b881")))


def space(world, palette, kind, phase=0, actor=None):
    _, _, top, stone, metal, light = palette
    if kind in {"orbit", "comet"}:
        planet = actor("planet", (-18, 4, 3)) if actor else world
        moon = actor("planet", (22, -9, 4)) if actor else world
        voxel_ball(planet, -18, 4, 3, 7.5, "#858bd5" if kind == "orbit" else "#8bcfe2", .38 if actor else .65)
        voxel_ball(moon, 22, -9, 4, 4.2, "#b17bc5", .31 if actor else .55)
        ring = actor("ring", (-18, 4, 3)) if actor else world
        count = 174 if actor else 46
        for i in range(count):
            a = 2 * pi * i / count
            for row in range(4 if actor else 1):
                if actor and row == 1 and i % 7 in (0, 1, 2):
                    continue
                width = .30 + row * .065 if actor else .62
                ring.box(-18 + cos(a) * (12.6 + row * .54), 4 + sin(a) * (10.1 + row * .48),
                         3 + sin(a) * (1.9 + row * .08), width, width, .16 if actor else .24,
                         shade("#c9a3dd", .76 + (i % 7) * .035 + row * .04) if actor else "#c9a3dd")
        if kind == "comet":
            for i in range(27):
                ring.box(-17 - i * .65, 4 + i * .15, 3 + i * .20, .63, .51, .38, shade(light, 1 - i * .013))
    else:
        world.platform(-25, -13, -2.1, 48, 25, top, stone)
        for x, y, w, d in ((-18, -6, 9, 7), (-5, -6, 10, 8), (9, -5, 8, 6), (-4, 7, 8, 4)):
            tower(world, x, y, -2.1, w, d, 3.8, metal, "#475778", light)
            world.box(x + .35, y + .35, 2, w - .70, d - .7, .27, "#c3d5e7")
        for x in range(-9, 13):
            world.box(x, -2, -.09, .94, 1.05, .41, "#b8c5d7")
            if x % 2 == 0:
                world.box(x, -1.02, .15, .64, .25, .13, light)
        for x in (-19, 12):
            for i in range(7):
                for j in range(4):
                    world.box(x + i * .85, -12 + j * .72, 1.05 + j * .11, .77, .63, .18,
                              ("#386c9f", "#547cae", "#5c96bc")[(i + j) % 3])
        rocket = actor("rocket", (19, 5, 0)) if actor else world
        lift = 1.8 if actor else 4.2 * sin(phase * pi) ** 2
        for z, w in ((-1, 2.8), (1, 2.7), (3, 2.5), (5, 2.1), (6.6, 1.4), (7.7, .6)):
            rocket.box(19 - w / 2, 5 - w / 2, z + lift, w, w, 1.7 if z < 6 else 1.06,
                      "#de986e" if z in (1, 6.6) else "#d2ddeb")
        exhaust = actor("exhaust", (19, 5, 0)) if actor else world
        for i in range(42 if actor else round(lift * 9)):
            angle = i * 2.4
            spread = .31 + (i % 5) * .17
            z = lift - 1.55 - i * .13
            if actor or z > -2.02:
                exhaust.box(19 + cos(angle) * spread, 5 + sin(angle) * spread, z, .37, .39, .41,
                          ("#fff2aa", "#f7a16d", "#8dd8dc", "#b2c5e1")[i % 4])
        voxel_ball(world, 21, -14, 7, 3.4, "#8b91c6", .58)


def keep(world, palette, floor, kind, actor=None):
    _, _, top, _, stone, light = palette
    z = max(floor(-8, -8), 0)
    world.platform(-15, -12, z, 28, 17, top, stone)
    masonry(world, -11, -9, z, 20, 12, 6, stone)
    windows(world, -11, -9, z, 20, 12, 2, light)
    for x, y, height in ((-13, -11, 12), (5, -12, 11), (-14, 0, 9), (6, 0, 10)):
        tower(world, x, y, z, 6, 6, height, stone, "#626b8a", light)
        if kind != "ruins":
            for j in range(5):
                world.box(x - .18 + j * .52, y - .18 + j * .52, z + height + j * .61,
                          6.36 - j * 1.04, 6.36 - j * 1.04, .62, "#957188")
            world.box(x + 2.82, y + 2.82, z + height + 3, .31, .31, 2.1, "#9fa8bf")
            flag = actor("flag", (x + 2.98, y + 2.83, z + height + 4.1)) if actor else world
            for strip in range(9 if actor else 1):
                width = 2.2 / 9 if actor else 2.2
                flag.box(x + 2.98 + strip * width, y + 2.83, z + height + 4.1,
                         width, .17 if actor else .23, .95 - strip * .038, "#de7b7b")
    world.box(-4, 3.19, z, 6, .22, 4.5, "#3b3b53")
    for x in range(-4, 3):
        world.box(x, 3.3, z + .08, .24, .20, 3.9, "#ad886a")
    bridge(world, -10, 7, z + .1, 19, "#a68970")


def underwater(world, floor, palette, rng, jelly=False, actor=None):
    for i in range(23):
        x, y = rng.randrange(-37, 39), rng.randrange(-19, 20)
        color = ("#e38bad", "#b487cf", "#96ccbc", "#efae86", "#88b4d7")[i % 5]
        coral(world, x, y, floor(x, y), rng.uniform(.38, 1.18), color, i)
    for i, (x, y, z) in enumerate(((-20, -9, 4), (7, -15, 5), (21, -1, 6), (-3, 5, 3))):
        color = ("#cf9dde", "#7ee4d7", "#f7bdce", "#c5d6ff")[i]
        animal = actor("jelly" if jelly else "fish", (x, y, z)) if actor else world
        if jelly:
            for level in range(4):
                size = 5 - level
                animal.box(x - size / 2, y - size / 2, z + level * .6, size, size, .6, shade(color, .87 + level * .08))
            for j in range(11 if actor else 7):
                for part in range(7 if actor else 5):
                    animal.box(x - 1.95 + j * (.39 if actor else .64) + sin(part + j) * .23,
                               y + (.85 if j % 2 or not actor else -.65), z - part * .43 if actor else z - part * .55,
                              .25, .26, .60, shade(color, .9 - part * .04))
        else:
            animal.box(x, y, z, 2.1, .6, 1.35, color)
            animal.box(x - .72, y + .1, z + .40, .72, .43, .63, shade(color, .77))
            animal.box(x + 1.52, y + .60, z + .90, .28, .12, .23, "#385372")
            if actor:
                for j in range(6):
                    animal.box(x - .26 - j * .145, y + .14, z + .43 - j * .074, .18, .28, .44 + j * .142, shade(color, .87))
                    animal.box(x + .76 + j * .17, y + .61, z + .27 + (j % 2) * .26, .16, .045, .18, shade(color, 1.14))


def special(world, floor, palette, rng, kind):
    _, _, top, stone, rock, light = palette
    if kind in {"volcano", "lair", "forge"}:
        for i in range(-14, 15):
            for j in range(-12, 13):
                r = sqrt(i * i + j * j)
                level = max(0, min(11, round((13.9 - r) * .98 + sin(i) * .66)))
                if r < 3.8 or level <= 0:
                    continue
                world.box(13 + i, -4 + j, 0, 1, 1, level,
                          shade(rock, .58 + (((i * 13 + j * 17) & 7) + level) * .036))
                if (i - j) % 17 < 2:
                    world.box(13 + i, -4 + j, level, 1, 1, .22, "#f08c68")
        for i in range(11):
            x, y = -14 + i * .92, 3 + sin(i * .5) * 2.4
            world.box(x, y, 1.45 + i * .24, .78, .65, .86, "#ffaf72")
        if kind != "volcano":
            tower(world, -19, 1, 1.7, 9, 7, 6, "#715566", "#854f5c", light)
    elif kind in {"desert", "treasure"}:
        for dx in (-20, 6, 23):
            for level in range(8):
                size = 17 - level * 2
                world.box(dx - size / 2, -6 - size * .29 + level * .45, level * .83,
                          size, size * .61, .83, shade(rock, .93 + level * .034))
        if kind == "treasure":
            world.box(-6, 10, 1, 5, 3, 3, "#946658")
            world.box(-6, 10, 3.2, 5, 3, .8, light)
            world.box(-4.2, 13.03, 2.54, 1.35, .29, .99, "#ddaa6d")
    elif kind in {"rainbow", "candy"}:
        colors = ("#f698a9", "#f8b37c", "#e7d785", "#a9d8a2", "#98d3e2", "#adace5")
        for x in range(-20, 21):
            height = round(15 * sqrt(max(0, 1 - (x / 20) ** 2)))
            for layer, color in enumerate(colors):
                world.box(x, -10, height - layer * .72, 1, 1.55, .77, color)
        for i, x in enumerate((-16, -8, 8, 17)):
            y = (i * 9) % 16 - 4
            world.box(x, y, 0, .59, .63, 5.3, "#e5d6d2")
            voxel_ball(world, x + .24, y + .24, 6.1, 1.7, colors[i], .42, .83)
    elif kind == "dino":
        for i in range(19):
            x, y = rng.randrange(-30, 30), rng.randrange(-21, 21)
            foliage(world, x, y, floor(x, y), rng.uniform(.72, 1.4), ("#6b8261", "#519267", "#6db471"))
        for x, y, s in ((-12, 3, 1.5), (10, -5, .92)):
            z = floor(x, y)
            world.box(x, y, z + s, s * 4.6, s * 2, s * 2, "#7ca173")
            for dx in (.32, 3.3):
                world.box(x + s * dx, y + s * 1.4, z, s * .69, s * .67, s * 1.2, "#5c805d")
            for j in range(5):
                world.box(x + 4.1 * s + j * .24 * s, y + .43 * s, z + (1.4 + j * .63) * s,
                          s * .88, s * .90, s * .82, "#7b9d6d")
            world.box(x + 5.0 * s, y + .16 * s, z + 4.3 * s, s * 1.77, s * 1.35, s * .89, "#90b681")


def build_world(theme, kind, seed, phase=0, extended=False, actor=None):
    palette = THEMES[theme]
    world = Diorama()
    rng = Random(seed)
    water = kind in {"coast", "summer", "lagoon", "pirate", "harbor"}
    under = kind in {"reef", "jelly"}
    orbit = kind in {"orbit", "comet", "base"}
    snow = kind in {"winter", "snow"}
    field = kind in {"city", "economy", "farm", "pets"}
    molten = kind in {"volcano", "lair", "forge"}
    floor = lambda x, y: 0
    if not orbit:
        floor = terrain(world, palette[2], palette[3], water=water, shore=water, snow=snow,
                        winter=snow, field=field, molten=molten, extended=extended,
                        stream=actor is not None and kind in {"forest", "glade"})
    if orbit:
        space(world, palette, kind, phase, actor)
    elif water:
        coast(world, floor, palette, rng, kind, actor)
    elif under:
        underwater(world, floor, palette, rng, kind == "jelly", actor)
    elif kind in {"city", "economy"}:
        city(world, floor, palette, rng, kind == "economy", phase, actor)
    elif kind in {"farm", "pets"}:
        farming(world, palette, rng, kind == "pets", phase)
    elif kind in {"castle", "keep", "ruins"}:
        trees(world, floor, rng, palette[2], False, 15)
        keep(world, palette, floor, kind, actor)
    elif kind in {"forest", "glade", "village", "winter", "snow", "haunt"}:
        trees(world, floor, rng, palette[2], snow, 37)
        if kind in {"village", "winter", "haunt"}:
            village(world, floor, palette, rng, kind == "winter")
        else:
            bridge(world, -10, 0, max(1, floor(0, 0) + .5), 19, "#ae8d70")
            for index in range(24):
                x, y = rng.randrange(-18, 19), rng.randrange(-12, 16)
                world.box(x, y, floor(x, y), .48, .47, rng.uniform(.19, .62), palette[-1] if index % 4 == 0 else palette[4])
    else:
        special(world, floor, palette, rng, kind)

    return world, palette, floor, rng


def scene(theme, kind, seed, size, phase=0):
    world, palette, _, rng = build_world(theme, kind, seed, phase)
    orbit = kind in {"orbit", "comet", "base"}
    nocturnal = theme in NIGHT_SKIES
    w, h = size
    background = sky(size, palette[:2])
    if not orbit:
        skyline(background, palette, (theme, seed))
    else:
        d = ImageDraw.Draw(background)
        for i in range(225):
            x, y = rng.randrange(w), rng.randrange(h)
            a = 1 + (i % 6 == 0) + (i % 17 == 0)
            d.rectangle((x, y, x + a, y + a), fill=blend(palette[1], "#f4f3fc", rng.uniform(.12, .78)))
    if not orbit and nocturnal:
        camera = (.5 * w, .71 * h)
    else:
        camera = (.5 * w, .69 * h)
    if w >= h * 2.2:
        scale = max(w / 91, h / 46)
    else:
        scale = max(w / 67, h / 48)
    image = world.render(size, scale, camera, background=background)
    return image, palette


def animation(still, palette, key, path):
    thumb = still.resize((840, 280), Image.Resampling.LANCZOS)
    frames = [floating_lights(thumb.copy(), palette, key, frame / 20) for frame in range(20)]
    frames[0].save(path, save_all=True, append_images=frames[1:], loop=0, duration=100, quality=76, method=3)


def save(image, path, quality=88):
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, quality=quality, method=5)


def banners():
    folder = PUBLIC / "cosmetics" / "banners"
    for key, (theme, kind) in BANNERS.items():
        still, palette = scene(theme, kind, key, (1200, 400))
        save(floating_lights(still.copy(), palette, key), folder / f"{key}.webp")
        if not key.startswith("craft-"):
            animation(still, palette, key, folder / "anim" / f"{key}.webp")
        print("banner", key, flush=True)


def sleigh(image):
    world = Diorama()
    world.box(-3.2, -.55, .4, 3.26, 1.33, .77, "#ce7067")
    for y in (-.68, .68):
        world.box(-3.36, y, 0, 3.63, .18, .16, "#d5b275")
        world.box(.21, y, .10, .36, .18, .20, "#d5b275")
    world.box(-2.16, -.26, 1.16, .69, .65, .71, "#bd6f69")
    world.box(-2.13, -.23, 1.84, .60, .58, .49, "#e1b8a1")
    world.box(-2.23, -.28, 2.26, .79, .71, .22, "#f5ded3")
    world.box(-2.21, -.21, 2.48, .57, .53, .41, "#d17570")
    world.box(-3.11, -.41, 1.11, .59, .66, .64, "#afd5b6")
    world.box(.29, -.19, .48, 1.55, .11, .12, "#d8b27f")
    for x in (1.83, 4.12):
        world.box(x, 0, .57, 1.38, .52, .55, "#ac8677")
        world.box(x + 1.09, -.12, .98, .51, .51, .50, "#bc9782")
        world.box(x + 1.48, -.10, 1.37, .16, .16, .38, "#e0bbaa")
        for a in (.12, 1.03):
            world.box(x + a, .11, .12, .22, .31, .49, "#97746e")
    return world.render(image.size, max(3.2, image.width / 168), (image.width * .76, image.height * .22), background=image)


def homepage():
    worlds = (
        ("dusk", "forest"), ("pirate", "coast"), ("sea", "summer"), ("grove", "glade"),
        ("storm", "ruins"), ("meadow", "forest"), ("storm", "pirate"), ("village", "village"), ("dusk", "glade"),
    )
    for index, (theme, kind) in enumerate(worlds, 1):
        key = f"world-{index}"
        picture, palette = scene(theme, kind, key, (1400, 960))
        save(floating_lights(picture, palette, key), PUBLIC / "home/world" / f"{key}.webp")
    for key, kind in (("hero", "winter"), ("page", "snow"), ("footer", "winter")):
        for suffix, size in (("", (1400, 920)), ("-mobile", (720, 1040))):
            picture, palette = scene("snow", kind, key, size)
            if key in {"page", "footer"}:
                picture = sleigh(picture)
            save(floating_lights(picture, palette, key), PUBLIC / "home/christmas" / f"{key}-v1{suffix}.webp")


def dashboard():
    folder = PUBLIC / "home/overview/night-village"
    rooms = {
        "courses": ("dusk", "keep"), "games": ("dusk", "base"), "boards": ("gold", "keep"),
        "pets": ("grove", "pets"), "inventory": ("village", "village"),
        "achievements": ("gold", "economy"), "friends": ("dusk", "glade"),
        "shop": ("amber", "village"), "sidebar": ("village", "village"),
    }
    for key, (theme, kind) in rooms.items():
        picture, palette = scene(theme, kind, key, (504, 336))
        save(floating_lights(picture, palette, key), folder / f"{key}.webp")
    landscape, palette = scene("village", "village", "dashboard", (960, 1440))
    landscape = floating_lights(landscape, palette, "dashboard")
    save(landscape, folder / "landscape.webp")
    save(landscape.resize((480, 720), Image.Resampling.LANCZOS), folder / "landscape-mobile.webp")


def games():
    for key, (theme, kind) in GAMES.items():
        picture, palette = scene(theme, kind, key, (1250, 690))
        save(floating_lights(picture, palette, key), PUBLIC / "arena" / f"idle-{key}.webp")
    for filename, key in LOBBY.items():
        picture, palette = scene(*GAMES[key], key, (704, 420))
        save(floating_lights(picture, palette, key), PUBLIC / "home/lobby" / f"{filename}-scene-v1.webp")
    backdrop, palette = scene("nebula", "orbit", "space-quiz", (960, 640))
    save(floating_lights(backdrop, palette, "space-quiz"), PUBLIC / "game-sprites/space/pozadi_mlhovina.webp", 83)


def game_motion():
    for key, (theme, kind) in GAMES.items():
        frames = []
        for i in range(24):
            phase = i / 24
            frame, palette = scene(theme, kind, key, (780, 430), phase)
            frames.append(floating_lights(frame, palette, key, phase))
        frames[0].save(PUBLIC / "arena" / f"idle-{key}-motion.webp", save_all=True,
                       append_images=frames[1:], loop=0, duration=92, quality=80, method=3)
        print("motion", key, flush=True)


if __name__ == "__main__":
    groups = {"banners": banners, "home": homepage, "dashboard": dashboard, "games": games, "motion": game_motion}
    for group in sys.argv[1:] or groups:
        groups[group]()
