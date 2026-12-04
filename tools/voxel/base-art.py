"""Render the Space Base sprite kit in the existing 96 px-per-cell layouts."""
from math import cos, sin, sqrt
from pathlib import Path
import re

from PIL import Image, ImageDraw

from diorama import Diorama, shade, voxel_ball

PUBLIC = Path("public/base")
CATEGORIES = {
    "core": "#778bcb", "energy": "#e6b869", "life": "#69b596",
    "science": "#72b7cf", "industry": "#d68b75", "ships": "#9d8acd",
}
HULL = "#a9b5c7"
DARK = "#465777"
LIGHT = "#e0e6ea"


def box(draw, x, y, w, h, color, depth=2):
    draw.polygon(((x + w, y), (x + w + depth, y + depth), (x + w + depth, y + h + depth),
                  (x + w, y + h)), fill=shade(color, .66))
    draw.polygon(((x, y + h), (x + w, y + h), (x + w + depth, y + h + depth),
                  (x + depth, y + h + depth)), fill=shade(color, .81))
    draw.rectangle((x, y, x + w - 1, y + h - 1), fill=color)


def corridor(mask):
    image = Image.new("RGBA", (96, 96))
    d = ImageDraw.Draw(image)
    for bit, rect, light in (
        (1, (46, 34, 49, 28), (50, 45, 46, 6)),
        (2, (0, 34, 49, 28), (0, 45, 44, 6)),
        (4, (34, 46, 28, 48), (45, 50, 6, 43)),
        (8, (34, 0, 28, 49), (45, 0, 6, 47)),
    ):
        if mask & bit:
            box(d, *rect, DARK, 1)
            box(d, *light, "#e5bf74", 1)
    box(d, 27, 27, 41, 41, HULL, 2)
    box(d, 31, 31, 33, 33, "#6a83b2", 2)
    box(d, 37, 37, 21, 21, "#43527d", 2)
    for x, y in ((29, 29), (62, 29), (29, 62), (62, 62)):
        box(d, x, y, 4, 4, "#dce4ec", 1)
    return image


def panel_grid(d, x, y, w, h, color, cols, rows, gap=4):
    cw, ch = (w - (cols - 1) * gap) // cols, (h - (rows - 1) * gap) // rows
    for iy in range(rows):
        for ix in range(cols):
            col = shade(color, .83 + ((ix * 17 + iy * 11) % 7) * .065)
            box(d, x + ix * (cw + gap), y + iy * (ch + gap), cw, ch, col)
            d.line((x + ix * (cw + gap) + 2, y + iy * (ch + gap) + 2,
                    x + ix * (cw + gap) + cw - 2, y + iy * (ch + gap) + 2), fill=shade(col, 1.16))


def stepped_disc(d, cx, cy, r, color, sides=2):
    for radius, y_shift, tint in ((r + sides, sides, shade(color, .58)), (r, 0, color)):
        for y in range(-radius, radius, 3):
            span = int(sqrt(max(0, radius * radius - y * y)) // 3) * 3
            if span > 0:
                d.rectangle((cx - span, cy + y + y_shift, cx + span, cy + y + y_shift + 2), fill=tint)


def module(ident, cat, w, h):
    image = Image.new("RGBA", (w, h))
    d = ImageDraw.Draw(image)
    tint = CATEGORIES[cat]
    cx, cy = w // 2, h // 2
    for x, y, tw, th in ((cx - 11, 0, 22, 16), (0, cy - 11, 16, 22), (w - 17, cy - 11, 16, 22), (cx - 11, h - 18, 22, 15)):
        box(d, x, y, tw, th, DARK, 1)
    box(d, 10, 10, w - 23, h - 23, DARK, 4)
    box(d, 14, 14, w - 31, h - 31, tint, 3)
    box(d, 20, 20, w - 43, h - 43, HULL, 3)
    for x in range(24, w - 26, 11):
        d.rectangle((x, 17, x + 5, 19), fill=shade(tint, .69))
        d.rectangle((x, h - 22, x + 5, h - 20), fill=shade(tint, 1.08))
    for x, y in ((16, 16), (w - 22, 16), (16, h - 23), (w - 22, h - 23)):
        box(d, x, y, 5, 5, LIGHT, 1)
    if ident == "solar":
        panel_grid(d, 25, 30, w - 55, h - 63, "#527dac", 6, 3, 3)
        box(d, cx - 3, 25, 6, h - 51, "#ddc086", 2)
    elif ident in {"core", "reactor", "fusion", "observatory", "antenna", "water"}:
        r = int(min(w, h) * .27)
        stepped_disc(d, cx, cy, r + 8, "#697c9e", 4)
        stepped_disc(d, cx, cy, r + 3, LIGHT)
        hue = tint if ident != "water" else "#5babcf"
        stepped_disc(d, cx, cy, r, shade(hue, .69))
        stepped_disc(d, cx - 3, cy - 4, int(r * .83), hue)
        stepped_disc(d, cx - 4, cy - 8, int(r * .52), shade(hue, 1.29))
        for i in range(-2, 3):
            for j in range(-2, 3):
                if i * i + j * j <= 5:
                    box(d, cx - 2 + i * r // 4, cy - 5 + j * r // 4, 4, 4, shade(hue, 1.12 + ((i + j) % 3) * .10))
        if ident in {"antenna", "observatory"}:
            box(d, cx + 3, cy - 6, r - 3, 8, "#364861", 3)
            box(d, cx + r - 3, cy - 11, 10, 17, "#d3d9d9", 2)
        if ident in {"reactor", "fusion"}:
            for x in (29, w - 43):
                panel_grid(d, x, cy - 25, 12, 46, "#ffd071", 1, 4, 3)
    elif ident in {"hangar", "dock", "shipyard"}:
        for i in (.30, .70):
            px, py = round(i * w), round(.72 * h)
            stepped_disc(d, px, py, int(h * .14), "#485977")
            stepped_disc(d, px, py, int(h * .10), "#798dac")
            box(d, px - 7, py - 4, 14, 7, "#bfc9d3")
        panel_grid(d, 30, 30, w - 63, h // 3, "#7688a2", 5, 2)
    else:
        color = {"greenhouse": "#61997f", "biolab": "#81b397", "lab": "#8fafd0",
                 "mining": "#b18d7e", "trade": "#bc9a71", "quarters": "#8598b6"}.get(ident, tint)
        panel_grid(d, 29, 29, w - 62, h - 62, color, max(2, w // 37), max(2, h // 47))
        if ident in {"greenhouse", "biolab"}:
            for x in range(39, w - 36, 11):
                for y in range(43, h - 33, 24):
                    box(d, x, y, 6, 6, ("#b1e580", "#81c073", "#76c49a")[x % 3], 1)
        if ident in {"trade", "mining", "workshop"}:
            for x in range(34, w - 35, 29):
                box(d, x, cy - 20, 18, 19, "#e8bb7e", 3)
                box(d, x + 7, cy - 19, 3, 17, "#8f766f", 1)
    for x in range(28, w - 31, 18):
        d.rectangle((x, h - 30, x + 4, h - 26), fill="#a2eddc" if x % 4 else "#ffe096")
    return image


def spaceship(ident, size, top=False):
    world = Diorama()
    width = {"probe": 2.8, "shuttle": 3.8, "explorer": 4.7}[ident]
    paint = {"probe": "#a5b8c5", "shuttle": "#d1d8dc", "explorer": "#9ba9d5"}[ident]
    for i, half in enumerate((.58, .92, 1.28, 1.44, 1.51, 1.47, 1.37, 1.22, 1.02)):
        world.box(-half / 2, i - 4.2, 0, half, 1, .84, shade(paint, 1 + .035 * (i % 3)))
    for i in range(5):
        flap = width * (i + 1) / 5
        world.box(-flap / 2, i - 1, -.02, flap, 1, .36, shade(paint, .86 + i * .04))
    for x in (-width * .26, width * .26):
        world.box(x - .32, 2.6, .35, .63, 1.3, .64, "#6576a5")
        world.box(x - .23, 3.8, .48, .44, .54, .38, "#f7ba86")
    world.box(-.46, -2.6, .85, .92, 1.83, .39, "#558db7")
    world.box(-.23, -2.31, 1.25, .46, .71, .12, "#9cdde6")
    world.box(-.38, .14, .87, .78, 1.86, .31, "#e4c188")
    if top:
        return world.render(size, size[0] / 11, (size[0] / 2, size[1] / 2), yaw=(1, 0), pitch=(0, 1))
    return world.render(size, size[0] / 10, (size[0] / 2 + 8, size[1] / 2 + 15))


PLANETS = {
    "sun": ("#f7aa39", "#ffcb67", "#ffe4a0"), "mercury": ("#8b7d7a", "#a298a3", "#bac6c8"),
    "venus": ("#c69767", "#e2b87e", "#ebd49b"), "earth": ("#3f79b7", "#73b582", "#e0e8d8"),
    "moon": ("#8592a8", "#c5c6ce", "#dbe4e6"), "mars": ("#ad685d", "#d59071", "#f0ac86"),
    "jupiter": ("#d5a792", "#ebc7a6", "#9e6d70"), "europa": ("#b4cbd3", "#ccdcdd", "#b8a298"),
    "saturn": ("#bb966e", "#dfb883", "#f4d6a5"), "titan": ("#b87e52", "#d6a577", "#e6c19a"),
    "asteroids": ("#766c7d", "#a08e80", "#c9ab91"),
}


def planet(ident, size):
    base, detail, highlight = PLANETS[ident]
    world = Diorama()
    grain = .43
    r = 11 if ident == "saturn" else 15
    if ident == "asteroids":
        for x, y, z, radius in ((-3, .5, 2, 2), (1, 2, 0, 2.8), (2, -3, 1, 1.7), (0, 1, 3, 1.6), (-3, -3, 0, 1.15)):
            voxel_ball(world, x, y, z, radius, (base, detail, highlight)[round(radius) % 3], grain)
    else:
        for x in range(-r, r + 1):
            for y in range(-r, r + 1):
                d = r * r - x * x - y * y
                if d < 0:
                    continue
                zmax = int(sqrt(d))
                for z in range(-zmax, zmax + 1):
                    if x * x + y * y + z * z < (r - 1.22) ** 2:
                        continue
                    stripe = sin(z * .77 + sin(x * .36) * 1.15)
                    noise = ((x * 313 ^ y * 173 ^ z * 101) % 9) * .02
                    if ident == "earth":
                        cloud = sin(x * .37 + y * .21 + z * .5)
                        continent = sin(x * .26 + z * .37) + cos(y * .31 + z * .30)
                        color = highlight if abs(z) > r * .8 or cloud > .97 else detail if continent > .74 else base
                    elif ident in {"jupiter", "saturn", "venus", "europa"}:
                        color = detail if stripe > -.08 else base
                        if stripe > .82:
                            color = highlight
                    else:
                        color = detail if stripe > .3 else base
                    world.box(x * grain, y * grain, z * grain, grain, grain, grain, shade(color, .90 + noise))
        if ident == "saturn":
            for x in range(-23, 24):
                for y in range(-23, 24):
                    r2 = x * x + y * y
                    if 15.5 ** 2 < r2 < 22 ** 2:
                        col = detail if r2 < 19 ** 2 else highlight
                        world.box(x * grain, y * grain, (x * .10 - y * .12) * grain, grain, grain, grain * .42, col)
    side = max(size)
    return world.render(size, side / (25 if ident == "saturn" else 20), (size[0] / 2, size[1] / 2))


def save(image, path):
    image.save(path, quality=91, method=5)


if __name__ == "__main__":
    catalog = Path("src/lib/idle/base.ts").read_text()
    for i in range(16):
        save(corridor(i), PUBLIC / "modules" / f"chodba_{i}.webp")
    for ident, category, w, h in re.findall(r'id: "([^"]+)", cat: "([^"]+)", size: \[(\d+), (\d+)\]', catalog):
        w, h = int(w) * 96, int(h) * 96
        art = corridor(15) if ident == "corridor" else module(ident, category, w, h)
        if ident != "corridor":
            save(art, PUBLIC / "modules" / f"{ident}.webp")
        if w != h:
            save(art.transpose(Image.Transpose.ROTATE_270), PUBLIC / "modules" / f"{ident}_r.webp")
        art.thumbnail((140, 140), Image.Resampling.LANCZOS)
        thumbnail = Image.new("RGBA", (160, 160))
        thumbnail.alpha_composite(art, ((160 - art.width) // 2, (160 - art.height) // 2))
        save(thumbnail, PUBLIC / "icons" / f"{ident}.webp")
    for path in (PUBLIC / "ships").glob("*.webp"):
        ident = path.stem.removesuffix("-top")
        save(spaceship(ident, Image.open(path).size, path.stem.endswith("-top")), path)
    for path in (PUBLIC / "planets").glob("*.webp"):
        save(planet(path.stem, Image.open(path).size), path)
