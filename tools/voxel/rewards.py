"""Render voxel rewards, badge shines and the animated treasure chest."""
from math import cos, hypot, pi, sin
from pathlib import Path
import json

from PIL import Image, ImageDraw

from diorama import Diorama, shade

ART = Path("public/rewards")
METALS = {"bronz": "#d99968", "stribro": "#c3d6e5", "zlato": "#ffd162", "diamant": "#97c9e8"}
GEMS = {"rubin": "#e86f8e", "safir": "#758fe8", "smaragd": "#63bc9a"}
STAR = ("...#...", "...#...", "..###..", "#######", "..###..", ".##.##.", ".#...#.")


def gleam(phase, x, z):
    if phase is None:
        return 1
    return 1 + .21 * max(0, 1 - abs(x + z * .61 - 20 * (phase - .45)) / 2.4)


def insignia(color, phase=None, token=False, medal=False, diamond=False):
    world = Diorama()
    angle = 2 * pi * phase if token and phase is not None else 0
    turn = cos(angle), sin(angle)
    radius = 7
    for z in range(-radius, radius + 1):
        for x in range(-radius, radius + 1):
            distance = abs(x) * .83 + abs(z) * .81 if diamond else hypot(x, z)
            if distance > radius + .05:
                continue
            edge = distance > radius - 1.4
            if token:
                mark = x == 0 and -3 <= z <= 3 or z == -3 and -3 <= x <= 3 or z in (2, 3) and -1 <= x <= 1
                tint = shade(color, 1.20 if edge or mark else .90 + ((x + z) % 4) * .040)
            else:
                mark = -3 <= x <= 3 and -2 <= z <= 4 and STAR[4 - z][x + 3] == "#"
                tint = "#fff1bd" if mark else shade(color, 1.09 if edge else .86 + ((x * 7 + z * 11) % 5) * .062)
            px, py = x * turn[0], x * turn[1]
            world.box(px - .47, py - .54, z - .47 + (1.7 if medal else 0), .96, .99, .96,
                      shade(tint, gleam(phase, x, z)))
            if edge or mark:
                side = .58 if token else .19
                world.box(px - .38, py + turn[0] * side, z - .39 + (1.7 if medal else 0),
                          .77, .31, .75, shade(tint, 1.13))
    if medal:
        for i in range(6):
            for x in (-1, 0, 1):
                for side in (-1, 1):
                    world.box(x + side * (.5 + i * .5), -.12, 8.3 + i, .96, .80, 1.02,
                              shade("#686fbe", .84 + (x + 1) * .17))
    return world


def cup(color, phase):
    world = Diorama()
    dark = "#534562"
    for z, width, tint in ((0, 9.5, dark), (1.25, 7.6, color), (2.05, 2.65, shade(color, .83)),
                           (5, 5.4, shade(color, 1.05))):
        height = 2.95 if z == 2.05 else .84 if z > 0 else 1.25
        world.box(-width / 2, -width / 2, z, width, width, height, tint)
    for row in range(7):
        radius = 2.8 + row * .58
        for i in range(-round(radius), round(radius)):
            color_here = shade(color, (.84 + ((i + row * 3) % 6) * .062) * gleam(phase, i, row - 4))
            world.box(i, radius - 1.03, 5.8 + row, 1.01, 1.04, 1.01, color_here)
            world.box(i, -radius, 5.8 + row, 1.01, 1.03, 1.01, color_here)
            world.box(radius - 1, i, 5.8 + row, 1.04, 1.01, 1.01, color_here)
            world.box(-radius, i, 5.8 + row, 1.04, 1.01, 1.01, color_here)
    for side in (-1, 1):
        for dx, z, w, h in ((4.8, 10.1, 2.7, .93), (7.5, 8.8, .91, 2.2), (6.2, 7.9, 2.1, .93), (4.8, 7.1, 2.1, .95)):
            world.box(side * dx - (w if side < 0 else 0), -.6, z, w, 1.28, h,
                      shade(color, gleam(phase, side * dx, z - 7) * .94))
    world.box(-2.2, 4.77, .35, 4.4, .39, .7, shade(color, .83))
    for j in range(3):
        world.box(-1.39 + j * 1.06, 5.17, .53, .58, .12, .32, "#f7e3ac")
    return world


def gem(color, phase):
    world = Diorama()
    for z, radius in enumerate((2.1, 3.2, 4.4, 5.4, 6, 6.4, 6.4, 6, 5.2, 4.2, 3.1)):
        for y in range(-int(radius), int(radius) + 1):
            for x in range(-int(radius), int(radius) + 1):
                if abs(x) + abs(y) > radius * 1.36 or hypot(x, y) > radius:
                    continue
                edge = .84 + ((x * 3 ^ y * 7 ^ z * 11) % 8) * .065
                world.box(x, y, z + 2.8, 1, 1, 1, shade(color, edge * gleam(phase, x, z - 5)))
    world.box(-4.3, -4.1, 0, 8.6, 8.4, 1.14, "#524662")
    world.box(-3.48, -3.48, 1.1, 6.98, 6.98, 1.02, "#a78375")
    for x, y in ((-3.4, -3.4), (-3.4, 2.6), (2.6, -3.4), (2.6, 2.6)):
        world.box(x, y, 2.16, 1.05, 1.05, 2, "#f3d099")
    return world


def chest(opening):
    world = Diorama()
    wood = "#9c6a65"
    gold = "#dfb576"
    world.box(-7.8, -4.7, 0, 15.6, 9.4, 1.34, "#63465c")
    world.box(-7.5, -4.4, 1.34, 15, 8.8, 1.1, wood)
    for row in range(4):
        for x in range(-7, 8):
            color = shade(gold if abs(x) >= 5 else wood, .81 + ((row * 3 + x) % 6) * .065)
            world.box(x - .5, 3.6, 2.4 + row, 1.01, 1.02, 1, color)
            world.box(x - .5, -4.4, 2.4 + row, 1.01, 1.02, 1, color)
        for y in range(-3, 4):
            color = shade(wood, .88 + ((row + y) % 5) * .067)
            world.box(-7.5, y - .5, 2.4 + row, 1, 1.01, 1, color)
            world.box(6.5, y - .5, 2.4 + row, 1, 1.01, 1, color)
    world.box(-7.6, 3.62, 6.32, 15.2, 1.04, .81, gold)
    world.box(6.54, -3.78, 6.32, 1.04, 7.40, .80, gold)
    world.box(-1.19, 4.52, 4.39, 2.38, .60, 2.06, shade(gold, .94))
    world.box(-.33, 5.13, 4.97, .68, .15, .81, "#46384f")

    angle = opening * 1.32
    for dx in range(-7, 8):
        for dy in range(9):
            level = (4 - abs(4 - dy)) * .39
            yy = -4.5 + dy * cos(angle) - level * sin(angle)
            zz = 7.05 + dy * sin(angle) + level * cos(angle)
            color = gold if abs(dx) >= 5 or dy in (0, 8) else wood
            world.box(dx - .5, yy, zz, 1.02, 1.03, 1.16, shade(color, .91 + ((dx + dy) % 5) * .034))
    if opening > .13:
        for i in range(15):
            phase = (i * .617) % 1
            color = ("#fff1b1", "#ebac75", "#d9bef0")[i % 3]
            size = .30 + .47 * phase
            world.box((phase - .5) * 11, -2.2 + ((i * 13) % 9) * .45,
                      4.21 + opening * phase * 7.9, size, size, size, color)
    return world


def render(world, pixels, kind):
    scale = pixels / ({"chest": 29, "medal": 27}.get(kind, 23))
    y = pixels * ({"chest": .74, "cup": .85, "gem": .85, "medal": .65}.get(kind, .50))
    return world.render((pixels, pixels), scale, (pixels / 2, y), yaw=(.96, .48), pitch=(.22, .39))


def static(name, world, kind):
    render(world, 512, kind).save(ART / f"{name}.webp", quality=92, method=5)


def animated(name, make, kind, frames=36):
    images = [render(make(i / frames), 256, kind) for i in range(frames)]
    images[0].save(ART / f"{name}.webp", save_all=True, append_images=images[1:], loop=0,
                   duration=50, quality=86, method=3)


def podium():
    # Keep the same screen-space centers of the three player stands.
    image = Image.new("RGBA", (512, 512))
    d = ImageDraw.Draw(image)
    for i, (x, y, h, color) in enumerate(((112.84, 208.9, 132, METALS["stribro"]),
                                         (256, 171.88, 158, METALS["zlato"]),
                                         (399.16, 267.32, 94, METALS["bronz"]))):
        w = 67
        north, east, south, west = (x, y - 31), (x + w, y), (x, y + 31), (x - w, y)
        bottom = [(xx, yy + h) for xx, yy in (east, south, west)]
        d.polygon((west, south, bottom[1], bottom[2]), fill=shade(color, .66))
        d.polygon((south, east, bottom[0], bottom[1]), fill=shade(color, .82))
        d.polygon((north, east, south, west), fill=shade(color, 1.08))
        for row in range(0, h, 11):
            for col in range(9):
                f = (col + .10 + (row // 11 % 2) * .12) / 9
                xx = west[0] + f * w
                yy = y + f * 31 + row
                v = min(9, h - row)
                d.polygon(((xx, yy), (xx + 6, yy + 2.8), (xx + 6, yy + v + 2.8), (xx, yy + v)),
                          fill=shade(color, .62 + ((col * 5 + row * 3) % 5) * .02))
        for row in range(-25, 26, 4):
            for col in range(-54, 55, 6):
                if abs(col) / w + abs(row) / 31 < .92:
                    d.rectangle((x + col, y + row, x + col + 3, y + row + 2),
                                fill=shade(color, 1.05 + ((col + row) % 5) * .02))
        rank = (2, 1, 3)[i]
        grid = ("###", "..#", "###", "#..", "###") if rank == 2 else ("###", "..#", "###", "..#", "###") if rank == 3 else (".#.", "##.", ".#.", ".#.", "###")
        for r, line in enumerate(grid):
            for c, char in enumerate(line):
                if char == "#":
                    xx, yy = x + 17 + c * 6, y + 40 + r * 6 - c * 2.6
                    d.rectangle((xx, yy, xx + 5, yy + 5), fill="#fff0ca")
    image.save(ART / "podium.webp", quality=92, method=5)


def cabinet():
    layout = json.loads(Path("src/components/vitrina.json").read_text())
    width, height = layout["w"], layout["h"]
    image = Image.new("RGBA", (width, height))
    d = ImageDraw.Draw(image)
    ink, lip, trim = "#433753", "#996d69", "#d4a985"
    d.rectangle((109, 83, 1293, 806), fill=ink)
    d.rectangle((155, 125, 1241, 770), fill="#75546a")
    for row, y in enumerate(range(129, 757, 16)):
        for col, x in enumerate(range(155, 1241, 36)):
            f = .80 + ((x * 13 + y * 31) % 17) * .013
            d.rectangle((x, y, min(x + 35, 1241), min(y + 15, 769)), fill=shade("#8b665f", f))
            if (row + col * 3) % 6 == 0:
                d.line((x + 4, y + 3, min(x + 31, 1236), y + 3), fill=shade("#8b665f", f * 1.18), width=2)
    for section in layout["slots"]:
        y = round(height * section[0][1])
        d.polygon(((152, y - 10), (1247, y - 10), (1284, y + 10), (112, y + 10)), fill=trim)
        d.rectangle((112, y + 10, 1283, y + 29), fill=lip)
        d.rectangle((112, y + 29, 1283, y + 35), fill=ink)
        for i, x in enumerate(range(124, 1272, 27)):
            d.rectangle((x, y + 13, x + 24, y + 24), fill=shade("#a87970", .81 + i % 5 * .05))
    for ix, x in enumerate((119, 1248)):
        for y in range(117, 792, 22):
            d.rectangle((x, y, x + 38, y + 21), fill=shade("#a97870", .88 + (y // 22 + ix) % 6 * .041))
            d.line((x + 2, y + 2, x + 35, y + 2), fill=trim, width=2)
    for y, start, end in ((71, 154, 1240), (89, 125, 1273), (108, 108, 1294), (787, 106, 1296), (809, 88, 1314)):
        d.rectangle((start, y, end, y + 23), fill=ink)
        for i, x in enumerate(range(start + 3, end - 3, 24)):
            d.rectangle((x, y + 2, min(x + 22, end - 2), y + 17), fill=shade(lip, .91 + (i % 5) * .071))
    for x in (132, 1236):
        d.rectangle((x, 833, x + 35, 861), fill=ink)
        d.rectangle((x + 3, 833, x + 26, 854), fill=lip)
    image.save("public/home/profil/vitrina.webp", quality=91, method=5)


if __name__ == "__main__":
    for key, color in METALS.items():
        static(f"odznak_{key}", insignia(color, diamond=key == "diamant"), "badge")
        animated(f"odznak_{key}-lesk", lambda phase: insignia(color, phase, diamond=key == "diamant"), "badge", 32)
        if key != "diamant":
            static(f"medaile_{key}", insignia(color, medal=True), "medal")
            static(f"pohar_{key}", cup(color, None), "cup")
            animated(f"pohar_{key}-lesk", lambda phase: cup(color, phase), "cup", 32)
    for key, color in GEMS.items():
        static(key, gem(color, None), "gem")
        animated(f"{key}-trpyt", lambda phase: gem(color, phase), "gem", 32)
    static("mince", insignia(METALS["zlato"], token=True), "coin")
    animated("mince-otoceni", lambda phase: insignia(METALS["zlato"], phase, token=True), "coin", 36)
    static("truhla", chest(0), "chest")
    static("truhla-otevrena", chest(1), "chest")
    animated("truhla-otevreni", lambda phase: chest(sin(pi * phase) ** 1.25), "chest", 40)
    podium()
    cabinet()
