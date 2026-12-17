"""Paint the homepage sky and the winged sun above the controls.

Run python umime-art/scripts/header_heaven.py with Pillow and NumPy.
The first 23 rows are the skyline above the controls, the last 12 the cloud bank.
"""
from pathlib import Path
from random import Random

import numpy as np
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[2] / "public/home"
W, H = 960, 84
rng = Random(77)
rand = rng.randint
INK, BLUE, SKY, ICE = "#293479", "#4875bc", "#80cef5", "#bef6ff"
BRONZE, HONEY, GOLD, PEARL = "#ae6238", "#f49532", "#ffcb4b", "#fff5af"
MARBLE, LILAC, SHADE, WHITE = "#fff1dc", "#c5c6f5", "#878ddd", "#fffef3"


def sky():
    y, x = np.mgrid[0:H, -W//2:W//2]
    # Alternating shafts of light from behind the winged crown.
    radius = np.hypot(x, y-35)
    angle = np.arctan2(y-35, x)
    beams = np.cos(42*angle + np.sin(12*angle)) * .7 + np.sin(82*angle) * .3
    bloom = np.exp(-radius / 110)
    heat = y + 100*bloom + np.floor(6*beams) * (bloom + .25)
    tones = {
        -5: (48, 73, 190), 8: (62, 128, 222), 20: (74, 185, 249),
        39: (146, 226, 255), 56: (255, 228, 213), 76: (255, 199, 110),
        92: (255, 248, 171), 110: (255, 255, 255),
    }
    channels = [np.interp(heat // 3 * 3, list(tones), c) for c in zip(*tones.values())]
    return Image.fromarray(np.stack(channels, axis=-1).astype("uint8"))


def cloud_bank(y, size, colors):
    """Overlapping scalloped shelves, each lit along its upper edge."""
    for x in range(-size, W + size, size):
        top = y + rand(-size//3, size//3)
        puffs = [(x+rand(-size, size), top+rand(0, size//2), rand(size//3, size))
                 for _ in range(9)]
        for dy, color in enumerate(colors):
            for cx, cy, r in puffs:
                h = round(r*.64)
                t = cy + dy * max(1, size//6)
                draw.ellipse((cx-r, t-h, cx+r, t+h), color)
                if t < H:
                    draw.rectangle((cx-r, t, cx+r, H), color)
        for _ in range(4):
            sx, sy = x + rand(-size, size), top + rand(0, size)
            draw.line((sx, sy, sx + rand(2, size), sy), rng.choice(colors))


def glint(x, y, r):
    draw.line((x-r, y, x+r, y), PEARL)
    draw.line((x, y-r-1, x, y+r+1), WHITE)
    if r >= 3:
        draw.rectangle((x-1, y-1, x+1, y+1), WHITE)


def tower(x, y, r, base):
    """Gilded cupola above a fluted marble bell tower."""
    roof = y+r+5
    draw.rectangle((x-r, roof, x+r, base), LILAC)
    draw.rectangle((x-r+1, roof, x, base), MARBLE)
    draw.line((x-r, roof, x-r, base), WHITE)
    for u in range(x-r+2, x+r, 4):
        draw.line((u, roof+4, u, base), BLUE)
        draw.line((u+1, roof+6, u+1, base), SHADE)
        draw.line((u-1, roof+3, u-1, base), WHITE)
    for v in range(roof, base, 13):
        for i, c in enumerate((HONEY, PEARL, WHITE, SHADE)):
            draw.line((x-r-1, v+i, x+r+1, v+i), c)
    draw.pieslice((x-r, roof-r, x+r, roof+r), 180, 360, BRONZE)
    draw.pieslice((x-r, roof-r, x+r-2, roof+r), 180, 360, PEARL)
    draw.polygon([(x-r, roof-1), (x, y+2), (x+r, roof-1)], GOLD)
    draw.polygon([(x, y+3), (x+1, roof-1), (x+r-1, roof-1)], HONEY)
    draw.line((x, y+2, x-r//2, roof-2), WHITE)
    if r > 6:
        draw.line((x-r, roof-2, x+r, roof-2), BRONZE)
        draw.line((x-r+1, roof-3, x+r-1, roof-3), PEARL)
        draw.line((x+1, y+4, x+r//2, roof-3), BRONZE)
    draw.line((x, y, x, y+5), GOLD)
    draw.point((x, y), WHITE)
    draw.line((x-r-1, roof, x+r+1, roof), PEARL)


def bridge(left, right, y):
    for x in range(left, right, 21):
        draw.rectangle((x, y+2, x+3, H), LILAC)
        draw.line((x, y+2, x, H), WHITE)
        draw.polygon([(x, y), (x+21, y), (x+21, y+16), (x+17, y+8),
                      (x+12, y+6), (x+8, y+8), (x+3, y+17)], SHADE)
        draw.line([(x+3, y+15), (x+8, y+7), (x+12, y+5), (x+17, y+7)], MARBLE)
        for u in range(x, x+21, 4):
            draw.line((u, y-3, u, y), WHITE)
    for i, c in enumerate((GOLD, WHITE, LILAC, WHITE, BLUE)):
        draw.line((left, y-3+i, right, y-3+i), c)


def palace(x, y, r):
    base = y + 35
    for side in (-1, 1):
        for i in range(6):
            tower(x + side * rand(5, 28), y + rand(9, 20), rand(2, 4), base)
        tower(x + side * 16, y + 5, 4, base)
        tower(x + side * 8, y + 11, 5, base)
    tower(x, y, r, base)
    if r >= 8:
        for side in (-1, 1):
            u = x + side*21
            tower(u, y+8, 3, base)
            draw.polygon([(u-3, y+15), (u, y+2), (u+3, y+15)], HONEY)
            draw.line((u, y+2, u-2, y+14), PEARL)
            draw.line((u, y, u, y+6), GOLD)
            draw.polygon([(u, y), (u+7, y+1), (u+4, y+2), (u, y+3)], WHITE)
    for u in range(-22, 23, 3):
        length = rand(7, 17) - abs(u)//4
        draw.polygon([(x+u-4, base), (x+u+4, base), (x+u, base+length)], SHADE)
        draw.line((x+u-3, base, x+u, base+length), LILAC)
    for i, c in enumerate((WHITE, HONEY, PEARL, MARBLE)):
        draw.line((x-25+i, base+i-3, x+25-i, base+i-3), c)
    for side in (-1, 1):
        for u, c in enumerate((BLUE, ICE, WHITE, SKY, WHITE, ICE)):
            dx = x + side*(7+u)
            draw.line((dx, base-5, dx, H), c)
            for _ in range(4):
                v = rand(base, H)
                draw.line((dx, v, dx, v+3), WHITE)
    glint(x, y+1, 2)


def panorama():
    for _ in range(145):
        x, y = rand(0, W), rand(1, 35)
        if rand(0, 5):
            draw.point((x, y), ICE)
        else:
            glint(x, y, rand(1, 3))
    for r, c in [(31, PEARL), (28, WHITE), (24, GOLD), (21, WHITE)]:
        draw.ellipse((480-r, 36-r, 480+r, 36+r), outline=c)
    cloud_bank(34, 24, (WHITE, MARBLE, "#ffc5b0", LILAC))
    for x in range(0, W, 13):
        tower(x, rand(19, 38), rand(2, 5), 56)
    cloud_bank(47, 21, (PEARL, WHITE, "#ffdabe", "#cebdf1"))
    for x, end, y in [(0, 228, 42), (228, 369, 34), (369, 590, 45),
                      (590, 732, 34), (732, W, 42)]:
        bridge(x, end, y)
    for x, y, r in [(21, 4, 9), (133, 18, 5), (228, 2, 10), (369, 5, 8),
                    (591, 5, 8), (732, 2, 10), (827, 18, 5), (939, 4, 9)]:
        palace(x, y, r)
    cloud_bank(57, 14, (WHITE, "#ffefd2", "#fcbd9d", "#bf9fd9"))
    cloud_bank(73, 24, (WHITE, MARBLE, "#ffc4bc", LILAC, "#888bda"))
    cloud_bank(83, 13, (WHITE, ICE, "#80b9f1", BLUE))
    for _ in range(45):
        glint(rand(0, W), rand(56, H), rand(1, 2))
    for x, y in [(74, 13), (89, 8), (281, 12), (311, 7), (634, 14), (647, 10),
                 (665, 8), (863, 6), (880, 12)]:
        draw.line([(x-6, y-2), (x-3, y-2), (x, y+1), (x+3, y-1), (x+5, y-1)], WHITE)
        draw.line((x-3, y, x+1, y+1), MARBLE)


def halo():
    """A pair of feathered wings around a faceted morning star."""
    half = Image.new("RGBA", (62, 28))
    pen = ImageDraw.Draw(half)
    for i in range(4):
        tip, y = 61-i*9, 2+i*6
        pen.polygon([(5, 14), (tip-13, y+3), (tip, y), (tip-5, y+6),
                     (tip-15, y+9), (8, 24)], INK)
        pen.polygon([(7, 15), (tip-12, y+4), (tip-3, y+2),
                     (tip-10, y+7), (9, 22)], WHITE)
        pen.polygon([(9, 18), (tip-10, y+5), (tip-15, y+7), (10, 22)], SKY)
    pen.line([(9, 13), (21, 10), (29, 11), (21, 16), (12, 20)], BRONZE, 3)
    pen.line([(9, 12), (21, 9), (29, 10), (21, 15), (12, 19)], GOLD, 2)
    result = Image.new("RGBA", (123, 28))
    result.paste(half, (61, 0))
    result.paste(half.transpose(Image.Transpose.FLIP_LEFT_RIGHT))
    pen = ImageDraw.Draw(result)
    for dy, c in [(2, INK), (1, HONEY), (0, PEARL)]:
        pen.ellipse((44, dy, 78, dy+7), outline=c, width=2)
    for r, c in [(12, INK), (10, GOLD), (8, PEARL), (7, BRONZE), (6, BLUE), (4, SKY)]:
        pen.polygon([(61-r, 14), (61, 13-r), (61+r, 14), (61, 15+r)], c)
    pen.polygon([(61, 8), (62, 13), (66, 14), (62, 15), (61, 20),
                 (60, 15), (56, 14), (60, 13)], WHITE)
    return result


def trim():
    """Eight-pixel corner caps and continuous gold piping for variable-width rails."""
    tile = Image.new("RGBA", (48, 48))
    for _ in range(4):
        pen = ImageDraw.Draw(tile)
        for y, c in enumerate((INK, PEARL, HONEY, BLUE)):
            pen.line((8, y, 39, y), c)
        pen.line((14, 1, 21, 1), WHITE)
        pen.line((27, 2, 34, 2), GOLD)
        pen.polygon([(0, 4), (4, 0), (7, 0), (7, 5), (5, 7), (0, 7)], INK)
        for r, c in [(3, GOLD), (2, PEARL), (1, BLUE)]:
            pen.polygon([(4-r, 4), (4, 4-r), (4+r, 4), (4, 4+r)], c)
        pen.point((4, 3), WHITE)
        tile = tile.transpose(Image.Transpose.ROTATE_90)
    return tile


if __name__ == "__main__":
    image = sky()
    draw = ImageDraw.Draw(image)
    panorama()
    image.save(OUT / "heaven.webp", lossless=True, method=6)
    halo().save(OUT / "heaven-halo.webp", lossless=True, method=6)
    trim().save(OUT / "heaven-trim.webp", lossless=True, method=6)
