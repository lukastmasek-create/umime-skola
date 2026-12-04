"""Render the voxel prize wheel and its break/rebuild sprite sheets.

The twelve sectors start at twelve o'clock and follow WHEEL_PRIZES clockwise.
The renderer retains the disk radius, booth layout and sprite frame counts.
"""
from math import atan2, cos, hypot, pi, sin
from pathlib import Path
from random import Random
import json
import re
import sys

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent / "voxel"))
from diorama import shade

COLORS = re.findall(r'weight: \d+, color: "(#[0-9a-f]{6})"', Path("src/lib/wheel.ts").read_text())
OUT = Path("public/home/obchod")
REWARDS = Path("public/rewards")
TAU = pi * 2
GOLD = "#e5aa54"
INK = "#544258"


def plates(size, grain):
    center = size / 2
    for y in range(0, size, grain):
        for x in range(0, size, grain):
            dx, dy = x + grain / 2 - center, y + grain / 2 - center
            r = hypot(dx, dy) * 512 / size
            if r > 216:
                continue
            theta = (atan2(dx, -dy) + TAU) % TAU
            part = theta / TAU * len(COLORS)
            index = int(part)
            if r >= 196:
                color = GOLD if r < 211 else "#897056"
            elif r < 38:
                color = "#f3d9a0"
            elif min(part % 1, 1 - part % 1) * r <= 2.45:
                color = "#ffe5af"
            else:
                color = COLORS[index]
            fac = .88 + (r > 153) * .10 + ((x * 53 ^ y * 31) % 7) * .025
            yield x, y, shade(color, fac)


def blocks(image, x, y, w, h, color, side):
    d = ImageDraw.Draw(image)
    d.polygon(((x + w, y), (x + w + side, y + side), (x + w + side, y + h + side), (x + w, y + h)),
              fill=shade(color, .66))
    d.polygon(((x, y + h), (x + w, y + h), (x + w + side, y + h + side), (x + side, y + h + side)),
              fill=shade(color, .78))
    d.rectangle((x, y, x + w - 1, y + h - 1), fill=color)


def disk(size):
    grain = max(3, size // 106)
    image = Image.new("RGBA", (size, size))
    d = ImageDraw.Draw(image)
    for x, y, color in plates(size, grain):
        d.rectangle((x, y, x + grain - 1, y + grain - 1), fill=color)
    return image


def foreground(size, phase):
    image = Image.new("RGBA", (size, size))
    c = size / 2
    r = size * .397
    for i in range(36):
        a = i / 36 * TAU
        x, y = round(c + sin(a) * r), round(c - cos(a) * r)
        light = .85 + .31 * sin(phase * TAU - a * 2) ** 2
        blocks(image, x - 4, y - 4, 8, 8, shade(GOLD, light), 2)
        if light > 1.06:
            ImageDraw.Draw(image).rectangle((x - 3, y - 3, x + 1, y + 1), fill="#fff2b0")
    blocks(image, c - size * .053, c - size * .055, size * .105, size * .10, GOLD, 4)
    blocks(image, c - size * .031, c - size * .032, size * .062, size * .062, "#f9deb0", 3)
    d = ImageDraw.Draw(image)
    for layer in range(7):
        half = 3 + layer * 1.1
        sy = size * .049 + (6 - layer) * 3
        d.rectangle((c - half - 2, sy + 2, c + half + 2, sy + 7), fill="#8d5464")
        d.rectangle((c - half, sy, c + half, sy + 4), fill="#ffb693")
    return image


def booth():
    layout = json.loads(Path("src/components/kolo-stojan.json").read_text())
    w, h = layout["w"], layout["h"]
    image = Image.new("RGBA", (w, h))
    for ix in range(22):
        for row in range(3):
            x = 119 + ix * 30 + row * 11
            color = shade("#967176", .85 + ((ix * 7 + row) % 5) * .061)
            blocks(image, x, 736 + row * 27, 29, 27, color, 3)
    for x in (194, 646):
        blocks(image, x, 184, 62, 572, "#96716f", 15)
        for j in range(18):
            y = 201 + j * 30
            blocks(image, x + 3 + (j % 2) * 15, y, 42, 26, shade("#bd8b79", .83 + (j % 5) * .075), 3)
        for y in (209, 353, 552, 727):
            blocks(image, x - 8, y, 77, 14, GOLD, 4)
    blocks(image, 240, 485, 418, 36, "#624863", 9)
    blocks(image, 401, 495, 98, 243, "#986e74", 11)
    for y in range(518, 734, 33):
        blocks(image, 412, y, 65, 20, "#ba897e", 4)
    blocks(image, 152, 140, 584, 48, "#9d647b", 12)
    for i in range(26):
        roof = shade("#ba7290", .85 + (i % 5) * .073)
        x = 161 + i * 22
        for level in range(3):
            if 1 + level * 2 <= i <= 24 - level * 2:
                blocks(image, x, 134 - level * 19, 22, 18, roof, 4)
    for i in range(13):
        blocks(image, 189 + i * 41, 171, 13, 16, "#f6d794", 3)
    blocks(image, 123, 820, 650, 16, "#714f66", 5)
    return image


def shatter():
    side, count, disk_size, grain = 640, 20, 392, 10
    center = side / 2
    source = list(plates(disk_size, grain))
    rng = Random(23)
    scatter = [rng.uniform(.8, 1.45) for _ in source]
    sheet = Image.new("RGBA", (side * count, side))
    half = disk_size / 2
    for frame in range(count):
        progress = frame / (count - 1)
        if progress >= 1:
            continue
        moved = sin(progress * pi * .76)
        local = Image.new("RGBA", (side, side))
        for (x, y, color), speed in zip(source, scatter):
            dx, dy = x - half, y - half
            r = max(1, hypot(dx, dy))
            factor = moved * (41 + speed * 77) / r
            px = round(center + dx * (1 + factor) + dy * moved * .23)
            py = round(center + dy * (1 + factor) - dx * moved * .12 - 23 * moved + 46 * progress * progress)
            size = max(2, round(grain * (1 - progress * .66)))
            blocks(local, px, py, size, size, color, max(1, round(2.2 * moved)))
        local.putalpha(local.getchannel("A").point(lambda a: round(a * (1 - progress ** 2.1))))
        sheet.paste(local, (frame * side, 0))
    return sheet


if __name__ == "__main__":
    if len(COLORS) != 12:
        raise ValueError("Expected the twelve existing wheel sectors")
    disk(768).save(OUT / "kolo-disk.webp", quality=94, method=5)
    booth().save(OUT / "kolo-stojan.webp", quality=92, method=5)
    foreground(512, 0).save(REWARDS / "kolo-stred.webp", quality=92, method=5)
    small = disk(512)
    small.save(REWARDS / "kolo-disk.webp", quality=93, method=5)
    small.alpha_composite(foreground(512, 0))
    small.save(REWARDS / "kolo.webp", quality=93, method=5)
    front = Image.new("RGBA", (384 * 24, 384))
    for frame in range(24):
        front.paste(foreground(384, frame / 24), (frame * 384, 0))
    front.save(OUT / "kolo-predni.webp", quality=87, method=4)
    shatter().save(OUT / "kolo-rozpad.webp", quality=84, method=4)
