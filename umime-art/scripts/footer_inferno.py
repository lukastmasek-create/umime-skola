"""Draw the homepage underworld from scratch: python umime-art/scripts/footer_inferno.py

Requires Pillow and NumPy. Keep the 1000 × 270 grid in sync with InfernoEffects.
The central 400 columns form the phone composition. Y=152 starts the campsite.
"""
from math import cos, sin, pi, hypot
from pathlib import Path
from random import Random

import numpy as np
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[2] / "public/home"
W, H = 1000, 270
rng = Random(666)
rand = rng.randint
Y, X = np.mgrid[:H, :W]
ink, night, plum, claret = "#100b20", "#1a102a", "#351534", "#671937"
red, orange, gold, hot = "#e73322", "#ff6920", "#ffbb34", "#fff4a1"


def noise(scale_x, scale_y):
    cells = np.random.default_rng(rng.getrandbits(32)).random(
        (H // scale_y + 1, W // scale_x + 1), dtype=np.float32)
    return np.asarray(Image.fromarray(cells).resize((W, H), Image.Resampling.BICUBIC))


def paint(field, palette):
    stops = sorted(palette)
    colors = [bytes.fromhex(palette[i].lstrip("#")) for i in stops]
    rgb = [np.interp(field, stops, channel) for channel in zip(*colors)]
    return Image.fromarray(np.stack(rgb, axis=-1).astype("uint8"))


def glow(x, y, rx, ry, rgb):
    # Additive falloff keeps the dark side of the architecture visible.
    box = (x - rx, y - ry, x + rx, y + ry)
    v, u = np.mgrid[-ry:ry, -rx:rx]
    power = np.maximum(0, 1 - (u / rx)**2 - (v / ry)**2)**3
    img.paste(Image.fromarray(np.clip(np.asarray(img.crop(box)) +
              power[..., None] * rgb, 0, 255).astype("uint8")), box)


def box(x, y, w, h, color):
    draw.rectangle((x, y, x + w - 1, y + h - 1), color)


def sky():
    # Broad bands of turbulent cloud, streaked underneath by reflected fire.
    f = noise(76, 18) * .5 + noise(33, 8) * .26 + noise(10, 4) * .16 + noise(4, 2) * .08
    light = 1 - np.abs(X - 500) / 550
    field = Y + 52 * light + 55 * (f - .5) + np.where(f < .49, -30, 0)
    field += np.where((f >= .49) & (f < .52), 13, 0)
    img.paste(paint(np.floor(field / 6) * 6, {
        -15: night, 20: "#451136", 42: "#821432", 66: "#c32329", 92: "#fd4920",
        124: "#ff941f", 145: "#ffda50", 185: hot,
    }))
    glow(500, 79, 205, 119, (75, 38, 0))
    # Corona, rays and rim of the eclipse.
    for _ in range(310):
        a = rng.random() * pi * 2
        r = 73 + rng.expovariate(.17)
        draw.line([(500 + cos(a) * k, 90 + sin(a) * k) for k in (70, r)],
                  rng.choice([orange, gold, hot]), rand(1, 2))
    for radius, color in [(58, orange), (56, gold), (54, hot), (52, "#f94a19"),
                          (51, "#9d1432"), (49, "#55102e"), (46, "#34102a")]:
        radius += 16
        draw.ellipse((500-radius, 90-radius, 500+radius, 90+radius), color)
    for x, y in [(451, 40), (553, 44), (487, 21), (430, 74)]:
        glow(x, y, 29, 24, (145, 71, 5))
        draw.line((x-6, y, x+6, y), hot)
        draw.line((x, y-4, x, y+4), hot)
    for _ in range(210):
        x, y = rand(0, W), rand(0, 90)
        if hypot(x - 500, y - 90) > 76:
            box(x, y, rand(1, 3), 1, rng.choice([orange, red, "#ff8b38"]))


def horizon():
    for depth, (base, shadow, lit) in enumerate([
        (113, "#db3023", "#ff811c"), (130, "#a51b32", "#ee3921"),
        (147, "#681634", "#b21c32")
    ]):
        for x in range(-40, W + 50, 9):
            y = base - rand(3, 60) + int(13 * sin(x * .042 + depth))
            lean = rand(-19, 19)
            edge = [(x-31, base+7), (x-8, y+19), (x+lean, y),
                    (x+lean+4, y+10), (x+12, y+24), (x+39, base+13)]
            draw.polygon(edge, shadow)
            draw.polygon([edge[2], edge[3], edge[4], (x+18, y+38), (x+lean, y+12)], lit)
            if rand(0, 2):
                h = rand(8, 41)
                box(x, base-h, 6, h, shadow)
                draw.polygon([(x-1, base-h), (x+3, base-h-16), (x+7, base-h)], shadow)
                for j in range(3):
                    box(x+3, base-h+4+j*5, 1, 2, lit)
        box(0, base, W, 50, shadow)
        glow(500, base, 500, 38, (85, 24, 0))


def lake():
    # Compress bands toward the far shore. Clusters of cold crust split the current.
    flow = noise(39, 5) * .45 + noise(13, 3) * .35 + noise(5, 1) * .2
    field = flow + .22 * np.cos((X - 500 + Y * .4) * .049) - (Y-153)*.003
    lava = paint(np.floor(field * 11) / 11, {
        -.2: night, .04: "#511231", .22: "#a7172d", .34: red,
        .55: orange, .7: gold, .9: hot,
    })
    img.paste(lava.crop((0, 147, W, H)), (0, 147))
    for _ in range(950):
        x, y = rand(0, W), rand(147, 241)
        box(x, y, rand(1, 10), 1, rng.choice([red, orange, gold, "#b01d25"]))


def crag(x, y, width, base, near=False):
    """Fractured basalt columns, with a warm rim facing the gate."""
    d = 1 if x < 500 else -1
    shade, face, edge = (ink, "#261330", "#571932") if near else (night, plum, "#86203a")
    for start in range(x-width, x+width, 5):
        h = int(abs(start-x) / width * (base-y) * .7)
        top = y + h + rand(-7, 7)
        end = start + d * rand(4, 16)
        tip = start - d * rand(0, 14)
        draw.polygon([(start, base), (tip, top+5), (tip+5*d, top),
                      (end, top+8), (end+d*4, base)], shade)
        draw.polygon([(tip+5*d, top), (end, top+8), (end+d*4, base),
                      (end-3*d, base-6)], face)
        draw.line([(tip, top+5), (tip+5*d, top), (end, top+8),
                   (end, top+rand(9, 24))], edge)
        draw.line([(tip+5*d, top), (end, top+8)], rng.choice([red, edge, edge]))
        for _ in range(4):
            box(start, rand(top+6, max(base, top+6)), rand(1, 4), 1, face)


def spire(x, base, height, r):
    d = 1 if x < 500 else -1
    roof = base - height + r*3
    box(x-r, roof, 2*r+1, base-roof, night)
    box(x if d == 1 else x-r, roof, r, base-roof, plum)
    box(x+d*r, roof, 1, base-roof, "#c32627")
    draw.polygon([(x-r-2, roof), (x, base-height-6), (x+r+2, roof)], ink)
    draw.polygon([(x, base-height), (x+r*d, roof), (x+2*d, roof)], "#701638")
    draw.line((x, base-height-4, x+r*d, roof-1), red)
    for y in range(roof, base, 14):
        box(x-r-1, y, r*2+3, 3, ink)
        box(x-r-1, y, r*2+3, 1, "#97223a")
        for u in range(x-r+2, x+r-1, 4):
            if rand(0, 4):
                box(u, y+5, 2, 6, "#71102b")
                box(u, y+6, 1, rand(2, 5), rng.choice([orange, red, gold]))
    if r >= 7:
        y = base-height-2
        box(x, y-9, 1, 12, ink)
        draw.polygon([(x, y-8), (x-7, y-6), (x-20, y-9), (x-12, y-5),
                      (x-16, y-3), (x-5, y-1), (x, y-3)], "#9a102b")
        draw.line([(x, y-8), (x-7, y-6), (x-20, y-9)], red)
        box(x, y-10, 1, 2, gold)


def aqueduct(x, end, y):
    for u in range(x, end, 23):
        box(u, y, 5, 163-y, night)
        draw.polygon([(u, y), (u+24, y), (u+23, y+23), (u+19, y+13),
                      (u+14, y+9), (u+8, y+14), (u+4, y+25)], plum)
        box(u+4, y+21, 1, 148-y, red)
        box(u, y-4, 5, 6, night)
        for k in range(1, 4):
            box(u+6*k, y-2, 3, 3, night)
    box(x, y+1, end-x+10, 2, ink)
    box(x, y, end-x+10, 1, red)


# (horizontal center, lip height, pool height, half-width)
FALLS = [(124, 92, 182, 11), (278, 111, 160, 6), (376, 98, 171, 8),
         (424, 123, 154, 4), (576, 123, 154, 4), (624, 98, 171, 8),
         (722, 111, 160, 6), (876, 92, 182, 11)]


def waterfall(x, y, pool, r):
    glow(x, pool-18, 5*r, pool-y+12, (124, 23, 0))
    box(x-r-2, y-3, r*2+5, 4, ink)
    for i in range(-r, r+1):
        col = rng.choice([gold, gold, orange, hot]) if abs(i) < r*.75 else red
        box(x+i, y, 1, pool-y, col)
        for _ in range(4):
            box(x+i, rand(y, pool-5), 1, rand(2, 7), rng.choice([orange, gold]))
    box(x-r+1, y, r*2-1, 2, hot)
    for _ in range(90):
        dx = rand(-r*3, r*3)
        box(x+dx, pool+rand(-4, 4), rand(1, 6), 1, rng.choice([orange, gold, hot]))
        if abs(dx) < 2*r:
            box(x+dx, pool-rand(0, 10), 1, 2, gold)
    glow(x, pool, r*5, 19, (124, 70, 5))


def city():
    for a, b, y in [(132, 275, 109), (281, 395, 91), (605, 720, 91), (725, 868, 109)]:
        aqueduct(a, b, y)
    for x, y, pool, r in FALLS:
        if r >= 6:
            for i in range(5):
                spire(x+rand(-29, 29), y+12, rand(39, 68), rand(3, 6))
            spire(x, y+2, 69 if r == 11 else 64, r-1)
        crag(x, y-6, 29 if r >= 6 else 17, pool)
        waterfall(x, y, pool, r)
    for d in (-1, 1):
        for i in range(10):
            spire(500+d*rand(28, 62), 133, rand(45, 98), rand(3, 6))
        crag(500+d*42, 110, 31, 151)


def gate():
    """Mirrored, hand-cut facets of the obsidian guardian."""
    box(458, 103, 85, 45, ink)
    for d in (-1, 1):
        def points(coords):
            return [(500+d*x, y) for x, y in coords]

        def facet(color, *coords):
            draw.polygon(points(coords), color)

        def rim(color, *coords):
            draw.line(points(coords), color)

        # Hooked, fluted horns and bands of reflected sunlight.
        horn = [(25, 59), (51, 49), (67, 39), (73, 24), (72, 10), (82, 23),
                (84, 40), (79, 54), (64, 69), (44, 80), (26, 73)]
        facet(ink, *horn)
        facet(plum, (35, 60), (60, 49), (74, 34), (73, 14), (80, 28),
              (78, 42), (71, 54), (46, 70))
        facet("#9a2540", (38, 57), (61, 46), (74, 31), (70, 43), (56, 55), (40, 62))
        rim(orange, *horn[:5])
        rim("#bc2840", *horn[4:10])
        rim(gold, (43, 53), (62, 43), (69, 37), (73, 28))
        for a, b, c in [((49, 51), (56, 59), (58, 71)), ((60, 45), (67, 51), (69, 62)),
                        ((68, 38), (74, 42), (79, 51)), ((72, 29), (78, 31), (83, 36))]:
            rim(ink, a, b, c)
            rim("#bd3e42", (a[0]+1, a[1]), (b[0]+1, b[1]))
        # Cheek plates, brow and temples.
        facet(ink, (0, 42), (23, 45), (44, 55), (52, 74), (48, 92),
              (55, 100), (48, 112), (31, 120), (24, 132), (0, 125))
        facet("#431835", (0, 44), (25, 48), (42, 56), (49, 75),
              (36, 67), (17, 74), (0, 85))
        facet("#63203e", (4, 46), (22, 48), (37, 56), (22, 55), (19, 62))
        facet("#301532", (14, 71), (27, 56), (37, 56), (31, 65))
        facet("#80203e", (45, 70), (51, 76), (44, 94), (38, 99))
        facet(plum, (50, 95), (51, 104), (32, 113), (24, 110), (24, 101))
        facet("#9a2540", (50, 97), (50, 102), (33, 108), (25, 109), (41, 103))
        rim(red, (51, 104), (48, 111), (33, 116), (29, 122))
        facet("#6a1935", (29, 114), (43, 109), (34, 119), (32, 134))
        facet("#d74431", (29, 116), (34, 115), (32, 133))
        # Blazing sockets, slit pupils and forked nose.
        facet("#9d1024", (6, 86), (39, 72), (35, 91), (26, 97), (14, 95))
        facet(orange, (8, 87), (38, 75), (32, 91), (22, 94), (14, 93))
        facet(hot, (10, 87), (35, 78), (30, 88), (22, 92), (15, 91))
        facet("#701125", (22, 82), (27, 80), (24, 92))
        rim("#ff7426", (6, 82), (33, 68), (43, 68))
        rim("#b5313a", (0, 91), (8, 103), (4, 102))
        rim("#762443", (18, 97), (15, 102), (22, 106))
        rim(red, (36, 93), (32, 99), (33, 102), (27, 109))
        glow(500+22*d, 87, 31, 20, (120, 26, 0))
        # Spiked diadem.
        for offset, top in [(32, 39), (19, 29)]:
            x = offset
            facet(ink, (x-11, 61), (x+7, top), (x+9, 55), (x+3, 64))
            facet("#85303c", (x-9, 60), (x+7, top), (x+1, 56))
            rim(gold, (x-8, 58), (x+7, top))
        facet(ink, (0, 17), (7, 37), (16, 51), (0, 77))
        facet("#ac3233", (0, 21), (4, 39), (13, 51), (0, 72))
        facet(night, (0, 32), (3, 43), (9, 52), (0, 68))
        facet(orange, (0, 40), (5, 52), (0, 64))
        facet(hot, (0, 45), (2, 52), (0, 58))
        rim(gold, (0, 18), (6, 38), (15, 51), (0, 76))
        # Gatehouse pillars flanking the mouth.
        for x in (22, 41):
            u = 500+d*x
            box(u-4, 116, 9, 30, night)
            box(u-2, 120, 4, 24, plum)
            box(u-2*d, 120, 1, 22, red)
            for y in (116, 122, 141):
                box(u-5, y, 11, 3, claret)
                box(u-5, y, 10, 1, "#bf2c35")
            box(u-1, 127, 2, 7, orange)
    glow(500, 51, 24, 30, (96, 29, 3))
    for r, color in [(20, "#8d1d30"), (18, ink), (15, red), (13, orange), (10, gold), (7, hot)]:
        draw.polygon([(500-r, 147), (500-r, 127), (500-r//2, 125-r//2), (500, 122-r),
                      (500+r//2, 125-r//2), (500+r, 127), (500+r, 147)], color)
    for d in (-1, 1):
        for i in range(3):
            x = 500+d*(6+i*4)
            y = 110+i*4
            draw.polygon([(x-3, y), (x+3, y), (x-d, y+7+i)], ink)
    glow(500, 138, 73, 55, (111, 28, 0))
    y = 144
    for i in range(15):
        r = 17 + 3*i + i*i//4
        step = 2+i//3
        box(500-r, y, 2*r+1, step, night)
        box(500-r, y, 2*r+1, 1, "#963142")
        box(500-r//2, y, r, 1, orange if i < 7 else claret)
        for x in range(500-r+i%2*4, 500+r, 9+i):
            box(x, y, 1, step, ink)
            box(x+1, y+1, 4, 1, plum)
        for d in (-1, 1):
            box(500+d*r-2, y, 5, step, red)
            box(500+d*r-2, y, 5, 1, gold)
        y += step
    glow(500, 143, 42, 19, (158, 66, 0))


def chain(x1, y1, x2, y2, sag):
    # Alternate broadside and edge-on links along the sag.
    last = (x1, y1)
    i = 0
    for x in range(x1, x2+1):
        t = (x-x1)/(x2-x1)
        y = round(y1 + t*(y2-y1) + 4*sag*t*(1-t))
        if hypot(x-last[0], y-last[1]) < 6:
            continue
        if i % 2:
            draw.line([last, (x, y)], ink, 3)
        else:
            draw.line([last, (x, y)], ink, 6)
            draw.line([last, (x, y)], "#932636", 2)
            draw.line([(last[0], last[1]+2), (x, y+2)], "#521632")
        last = (x, y)
        i += 1


def brazier(x, y):
    box(x-3, y, 7, 35, ink)
    for w, c in [(12, ink), (9, plum), (6, claret)]:
        draw.polygon([(x-w, y-6), (x+w, y-6), (x+3, y+5), (x-3, y+5)], c)
    box(x-12, y-6, 25, 2, ink)
    box(x-10, y-4, 21, 1, red)
    for w, c in [(10, red), (8, orange), (6, gold), (4, hot)]:
        for i in range(6):
            dx = rand(-w, w)
            draw.polygon([(x+dx-2, y-7), (x+dx+2, y-7), (x+dx+rand(-4, 4), y-7-rand(3, 2*w))], c)
    glow(x, y-11, 33, 35, (108, 48, 0))


def lantern(x, y, drop):
    box(x-1, y, 3, drop, ink)
    for i in range(y, y+drop, 5):
        box(x, i, 1, 2, claret)
    y += drop
    draw.polygon([(x, y-3), (x+8, y+4), (x+5, y+16), (x, y+24),
                  (x-5, y+16), (x-8, y+4)], ink)
    for i in (-4, -1, 2):
        box(x+i, y+5, 2, 9, orange)
        box(x+i, y+8, 2, 5, hot)
    box(x-8, y+3, 17, 1, claret)
    box(x-5, y+15, 11, 1, red)
    glow(x, y+9, 25, 28, (108, 40, 0))


def foreground():
    for d in (-1, 1):
        def at(x):
            return 500 + d*(500-x)

        for x, y, r in [(14, 60, 76), (66, 145, 41), (190, 160, 30),
                        (238, 179, 25), (333, 188, 21), (404, 197, 15)]:
            crag(at(x), y, r, H, near=True)
        for x, y in [(76, 134), (196, 146), (332, 175)]:
            brazier(at(x), y)
    chain(-12, -30, 204, 129, 54)
    chain(796, 129, 1012, -30, 54)
    chain(-22, 110, 231, 187, 39)
    chain(769, 187, 1022, 110, 39)
    lantern(94, 102, 14)
    lantern(906, 102, 14)
    lantern(158, 131, 6)
    lantern(842, 131, 6)
    # Lava vents snake between shards of cooling rock.
    for _ in range(230):
        x = rand(-5, W+5)
        y = rand(197, 245) + round(14*cos(x*.046))
        r = rand(5, 34)
        draw.polygon([(x-r, H), (x-r, y+5), (x, y), (x+r, y+4), (x+r, H)], ink)
        draw.line([(x-r, y+5), (x, y), (x+r, y+4)], rng.choice([claret, red, orange]))
        draw.polygon([(x-r, y+5), (x, y+1), (x-r//2, y+10)], plum)
    for _ in range(76):
        x, y = rand(0, W), rand(212, 252)
        path = [(x, y)]
        for _ in range(rand(2, 6)):
            x += rand(3, 13)
            y += rand(-3, 4)
            path.append((x, y))
        draw.line(path, plum, 4)
        draw.line(path, rng.choice([claret, claret, "#ac1c2a"]), 2)
        draw.line(path[1:3], rng.choice([orange, red, claret]))
    for _ in range(700):
        x, y = rand(0, W), rand(18, 238)
        if abs(x-500) < 52 and y < 150:
            continue
        box(x, y, 1, rand(1, 2), rng.choice([orange, red, red, gold]))
    fade = Image.fromarray(np.clip((Y-228)*6.5, 0, 255).astype("uint8"))
    img.paste(ink, (0, 0, W, H), fade)


def bedrock():
    """Tileable, cooled lava under a footer panel of arbitrary height."""
    size = 240
    y, x = np.mgrid[:size, :size]
    u = x + 3*np.sin(y*pi/20) + np.sin(y*pi/5)
    v = y + 2*np.sin(x*pi/12) + np.sin(x*pi/4)
    nearest = second = np.full_like(u, np.inf)
    for _ in range(85):
        dx = (u - rand(0, size) + 120) % size - 120
        dy = (v - rand(0, size) + 120) % size - 120
        distance = np.hypot(dx, dy * 2)
        second = np.minimum(second, np.maximum(distance, nearest))
        nearest = np.minimum(nearest, distance)
    heat = np.cos((u-v)*pi/60) * np.sin(y*pi/40)
    field = nearest - second + 3*heat
    return paint(np.floor(field), {
        -12: ink, -5: "#1d0e25", -2: "#301025", 0: "#58112a",
        1: "#ab1c27", 2: "#fc5720",
    })


if __name__ == "__main__":
    img = Image.new("RGB", (W, H))
    draw = ImageDraw.Draw(img)
    sky()
    horizon()
    lake()
    city()
    gate()
    foreground()
    bedrock().save(OUT / "inferno-rock.webp", lossless=True, method=6)
    img.save(OUT / "inferno.webp", lossless=True, method=6)
