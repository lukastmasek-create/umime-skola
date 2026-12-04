"""Publish puzzle close-ups from the room renders and voxel props for each control.

From the repository root, run python umime-art/scripts/escape_puzzle_art.py
after escape_voxel.py. This uses Pillow and the campaign definitions from Node.
"""

import json
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / "public" / "escape" / "voxel"
PROP_SIZE = (480, 208)
DEVICE_SIZE = (240, 176)

NAVY = "#272f53"
GOLD = "#eeba62"
CREAM = "#eadcb4"
BLUE = "#6dbdec"
MINT = "#63d9a7"
CORAL = "#fa795f"
PURPLE = "#a889e7"
STEEL = "#64789e"
WOOD = "#886247"


class Model:
    def __init__(self):
        self.cells = {}

    def box(self, x, y, z, width, depth, height, color):
        """Fill a rectangular volume with individual unit cubes."""
        for dx in range(width):
            for dy in range(depth):
                for dz in range(height):
                    self.cells[x + dx, y + dy, z + dz] = color

    def brick(self, x, y, z, color):
        self.cells[x, y, z] = color


def route(m):
    m.box(0, 0, 0, 13, 9, 2, "#315849")
    route_cells = {(1, 7), (2, 7), (3, 7), (3, 6), (3, 5), (4, 5), (5, 5),
                   (6, 5), (7, 5), (8, 5), (8, 4), (8, 3), (9, 3), (10, 3)}
    for x in range(13):
        for y in range(9):
            tone = GOLD if (x, y) in route_cells else ["#619858", "#4d8655", "#3f7557"][(x + 2 * y) % 3]
            m.brick(x, y, 2, tone)
    for x, y in ((1, 2), (3, 1), (12, 4), (10, 7), (6, 2)):
        m.box(x, y, 3, 1, 1, 2, "#4a584b")
        m.brick(x, y, 5, "#a2c493")
    m.box(10, 3, 3, 1, 1, 4, CREAM)
    m.box(10, 3, 6, 3, 1, 2, CORAL)
    m.box(1, 7, 3, 2, 2, 2, MINT)


def circuit(m):
    m.box(0, 0, 0, 13, 9, 2, "#225760")
    m.box(0, 0, 2, 13, 9, 1, "#346f73")
    for x, y in ((1, 1), (11, 1), (1, 7), (11, 7)):
        m.brick(x, y, 3, CREAM)
    for y in (2, 4, 6):
        m.box(1, y, 3, 11, 1, 1, MINT if y == 4 else GOLD)
        m.box(10, y, 3, 1, 2, 1, GOLD)
    m.box(4, 2, 3, 4, 5, 2, NAVY)
    m.box(5, 3, 5, 2, 3, 1, BLUE)
    m.box(0, 4, 3, 2, 2, 2, MINT)
    m.box(11, 4, 3, 2, 2, 2, "#aaff75")


def mosaic(m):
    m.box(0, 0, 0, 12, 10, 2, "#503f76")
    colors = {"b": BLUE, "g": GOLD, "p": PURPLE, "c": CORAL, ".": "#292949"}
    pattern = ("b.pb.", "bggpc", "pgcgc", "bgpgp", ".bpcp")
    for y, row in enumerate(pattern):
        for x, shade in enumerate(row):
            height = 1 if shade == "." else 2
            m.box(1 + 2 * x, 2 * y, 2, 2, 2, height, colors[shade])
    m.box(0, 0, 2, 1, 10, 1, GOLD)
    m.box(11, 0, 2, 1, 10, 1, GOLD)


def balance(m):
    m.box(3, 2, 0, 9, 5, 2, "#674974")
    m.box(5, 3, 2, 5, 3, 1, CREAM)
    m.box(7, 4, 3, 2, 1, 7, GOLD)
    m.box(2, 4, 9, 12, 1, 1, GOLD)
    for x, color, height in ((2, CORAL, 2), (12, BLUE, 1)):
        m.box(x, 4, 5, 1, 1, 4, CREAM)
        m.box(x - 1, 2, 4, 3, 5, 1, GOLD)
        m.box(x - 1, 3, 5, 2, 3, height, color)
    m.brick(8, 5, 8, PURPLE)


def switches(m):
    m.box(0, 0, 0, 11, 10, 2, "#364460")
    m.box(1, 1, 2, 9, 8, 1, "#495a7b")
    for y in range(3):
        for x in range(3):
            active = (x + 2 * y) % 3 != 1
            color = MINT if active else "#695476"
            m.box(1 + 3 * x, 1 + 3 * y, 3, 2, 2, 2 if active else 1, color)
    m.box(0, 0, 2, 1, 10, 1, BLUE)


def wheels(m):
    m.box(0, 0, 0, 15, 7, 3, "#664854")
    m.box(1, 1, 3, 13, 5, 1, CORAL)
    for middle in (3, 7, 11):
        m.box(middle - 1, 1, 4, 3, 5, 1, GOLD)
        m.box(middle - 1, 2, 5, 3, 3, 1, CREAM)
        m.box(middle, 2, 6, 1, 3, 1, WOOD)
        m.brick(middle, 2, 7, GOLD)


def keypad(m):
    m.box(0, 0, 0, 9, 12, 2, "#394870")
    m.box(1, 1, 2, 7, 10, 1, "#545892")
    m.box(1, 1, 3, 7, 2, 1, "#242744")
    m.box(2, 1, 4, 5, 1, 1, BLUE)
    for y in range(4):
        for x in range(3):
            m.box(1 + 3 * x, 4 + 2 * y, 3, 2, 1, 1, PURPLE if y < 3 else MINT)


def sliders(m):
    m.box(0, 0, 0, 13, 10, 2, "#574969")
    m.box(1, 1, 2, 11, 8, 1, "#846d96")
    for index, height in enumerate((2, 5, 3, 7)):
        x = 1 + index * 3
        m.box(x + 1, 1, 3, 1, 8, 1, "#292440")
        m.box(x, height, 4, 3, 2, 1, [CORAL, GOLD, MINT, BLUE][index])
        m.brick(x + 1, height, 5, CREAM)


def wires(m):
    m.box(0, 0, 0, 14, 8, 2, "#344563")
    for y, color in ((1, CORAL), (3, GOLD), (5, MINT)):
        m.box(0, y, 2, 2, 2, 2, CREAM)
        m.box(12, y, 2, 2, 2, 2, CREAM)
        m.box(2, y, 2, 4, 1, 1, color)
        m.box(6, y, 2, 1, 3, 1, color)
        m.box(6, y + 2, 2, 4, 1, 1, color)
        m.box(10, y, 2, 1, 3, 1, color)
        m.box(10, y, 2, 2, 1, 1, color)


def drawers(m):
    m.box(0, 0, 0, 13, 5, 7, WOOD)
    m.box(0, 0, 7, 13, 5, 1, "#bd8f57")
    for y in (0, 2):
        for x in (1, 7):
            color = ("#a6764e", "#c48d59", "#9d6380", "#8d687b")[(x // 6) * 2 + y // 2]
            m.box(x, 5, 2 + y, 5, 1, 2, color)
            m.box(x + 1, 6, 2 + y, 3, 1, 1, GOLD)


def swap(m):
    m.box(0, 0, 0, 13, 10, 1, "#513c72")
    for x, y, color in ((0, 0, CORAL), (7, 0, GOLD), (1, 5, PURPLE), (7, 5, BLUE)):
        m.box(x, y, 1, 4, 4, 2, color)
        m.box(x + 4, y + 1, 1, 1, 2, 2, color)
    m.box(4, 4, 1, 4, 1, 1, CREAM)
    m.brick(7, 3, 1, CREAM)
    m.brick(7, 5, 1, CREAM)


def rack(m):
    m.box(0, 0, 0, 15, 6, 2, "#60516b")
    m.box(0, 0, 2, 15, 1, 2, GOLD)
    m.box(0, 5, 2, 15, 1, 2, GOLD)
    for i, color in enumerate((GOLD, CORAL, PURPLE, BLUE)):
        m.box(i * 4, 1, 2, 3, 4, 1 + i % 2, color)
        m.box(i * 4 + 1, 2, 3 + i % 2, 1, 2, 1, CREAM)


def tuner(m):
    m.box(0, 0, 0, 13, 6, 5, "#35676f")
    m.box(1, 1, 5, 11, 4, 1, "#5b9c9b")
    m.box(1, 6, 2, 7, 1, 2, NAVY)
    m.box(2, 7, 2, 5, 1, 1, MINT)
    m.box(9, 6, 1, 2, 1, 3, CREAM)
    m.box(10, 1, 6, 1, 1, 4, STEEL)
    m.brick(10, 1, 10, CORAL)


def switchboard(m):
    m.box(0, 0, 0, 13, 7, 2, "#57465c")
    m.box(1, 1, 2, 11, 5, 1, CORAL)
    for x, color in ((2, CREAM), (6, GOLD), (10, MINT)):
        m.box(x - 1, 3, 3, 3, 2, 1, NAVY)
        m.box(x, 3, 4, 1, 1, 2, STEEL)
        m.box(x, 2 if x == 6 else 4, 6, 2, 2, 1, color)


def inscription(m):
    m.box(0, 0, 0, 13, 9, 2, "#73618b")
    m.box(1, 1, 2, 11, 7, 1, CREAM)
    for x, y, length in ((3, 2, 7), (2, 4, 6), (4, 6, 5)):
        m.box(x, y, 3, length, 1, 1, "#7a5783")
    m.box(10, 4, 3, 1, 4, 2, GOLD)
    m.brick(10, 7, 5, CORAL)


DEVICES = {
    "route": route, "circuit": circuit, "mosaic": mosaic, "balance": balance, "switches": switches,
    "wheels": wheels, "keypad": keypad, "sliders": sliders, "wires": wires, "drawers": drawers,
    "swap": swap, "rack": rack, "tuner": tuner, "switchboard": switchboard, "inscription": inscription,
}

DEVICE_PALETTES = {
    "mosaic": {BLUE: "#8bbce7", PURPLE: "#ae94dd", CORAL: "#edabbf", GOLD: "#f7d693"},
    "sliders": {CORAL: "#be9ce0", GOLD: "#d8bee9", MINT: "#a5dfd9", BLUE: "#8ccdea"},
    "swap": {CORAL: "#eaa6b5", GOLD: "#f6d29e", PURPLE: "#bb9cdf", BLUE: "#94bee6", MINT: "#aacee0"},
    "rack": {CORAL: "#dfa981", PURPLE: "#b2a1c9", BLUE: "#9bb6cb"},
    "switchboard": {MINT: "#e6af9b", BLUE: "#eed1af", GOLD: "#f2c5a1"},
    "wires": {CORAL: "#e2a38e", MINT: "#8ed9c1", GOLD: "#f2d494"},
}

# Additional parts use half-size cubes so they can sit between the larger features.
# Parts are independent of puzzle states, codes, and solution paths.
FITTINGS = {
    "route": (
        (3, 5, 6, 2, 1, 3, WOOD), (2, 4, 9, 4, 3, 2, MINT),
        (17, 15, 6, 2, 2, 3, "#426e65"), (2, 15, 10, 2, 1, 1, CREAM),
        (22, 7, 7, 1, 2, 3, GOLD), (21, 7, 9, 3, 2, 1, CORAL),
    ),
    "circuit": (
        *((x, y, 10, 1, 2, 1, GOLD) for x in (9, 11, 13, 15) for y in (4, 12)),
        (3, 12, 8, 3, 2, 2, CORAL), (18, 3, 8, 2, 3, 1, CREAM),
        (22, 3, 7, 2, 2, 3, BLUE), (4, 9, 8, 2, 1, 1, MINT),
    ),
    "mosaic": (
        *((x, y, 8, 1, 2, 1, CREAM) for x, y in ((4, 2), (11, 11), (17, 15), (20, 7))),
        *((x, 18, 6, 2, 1, 1, GOLD) for x in range(2, 22, 3)),
    ),
    "balance": (
        (15, 8, 20, 3, 2, 2, CREAM), (14, 11, 11, 4, 1, 1, CORAL),
        (8, 8, 3, 1, 3, 3, GOLD), (20, 8, 3, 1, 3, 3, GOLD), (4, 11, 11, 2, 2, 1, GOLD),
        (23, 10, 12, 2, 1, 1, CREAM),
    ),
    "switches": (
        *((2 + 6 * x, 2 + 6 * y, 8, 1, 1, 1, BLUE)
          for x in range(3) for y in range(3) if (x + 2 * y) % 3 == 1),
        *((3 + x, 16, 5, 1, 1, 1, GOLD) for x in (0, 3, 6, 9, 12, 15)),
        (0, 2, 6, 2, 3, 1, CREAM),
    ),
    "wheels": (
        *((x, 3, 10, 1, 1, 1, BLUE) for x in (6, 14, 22)),
        *((x, 10, 9, 2, 2, 1, CREAM) for x in (4, 12, 20)),
        (13, 12, 5, 3, 2, 2, GOLD), (2, 12, 4, 2, 2, 1, NAVY),
    ),
    "keypad": (
        *((3 + 6 * x, 8 + 4 * y, 8, 1, 1, 1, CREAM) for x in range(3) for y in range(3)),
        (3, 1, 6, 12, 1, 1, STEEL), (13, 2, 8, 2, 1, 1, MINT), (2, 20, 8, 1, 1, 1, CORAL),
    ),
    "sliders": (
        *((x, y, 6, 1, 1, 1, CREAM) for x in (3, 9, 15, 21) for y in (3, 7, 11, 15, 17)),
        (20, 14, 10, 3, 1, 1, GOLD), (14, 6, 10, 3, 1, 1, NAVY),
    ),
    "wires": (
        *((x, y, 8, 2, 1, 1, STEEL) for x in (1, 25) for y in (2, 6, 10)),
        (7, 2, 6, 1, 4, 1, CREAM), (14, 7, 6, 1, 4, 1, BLUE),
        (20, 7, 6, 1, 5, 1, GOLD), (12, 14, 5, 7, 1, 1, STEEL),
    ),
    "drawers": (
        *((x, 14, z, 2, 1, 1, CREAM) for x in (6, 18) for z in (4, 8)),
        (2, 11, 13, 22, 1, 1, GOLD), (3, 3, 16, 18, 1, 1, CREAM),
    ),
    "swap": (
        (2, 1, 6, 3, 1, 1, GOLD), (16, 1, 6, 3, 1, 1, CORAL),
        (4, 12, 6, 3, 1, 1, BLUE), (15, 12, 6, 3, 1, 1, MINT),
        (10, 8, 4, 2, 1, 1, CREAM),
    ),
    "rack": (
        *((x, y, 8, 1, 1, 1, CREAM) for x in (1, 7, 13, 19, 25, 28) for y in (1, 11)),
        (2, 4, 6, 2, 3, 1, "#715f92"),
        (16, 8, 6, 2, 3, 1, CORAL), (21, 4, 8, 2, 2, 1, GOLD),
    ),
    "tuner": (
        *((x, 15, 6, 1, 1, 1, GOLD) for x in range(5, 13, 2)),
        (18, 14, 7, 1, 2, 1, BLUE), (22, 10, 2, 2, 2, 2, CORAL),
        (21, 3, 22, 1, 1, 1, CREAM),
    ),
    "switchboard": (
        *((x, 3, 6, 2, 2, 1, color) for x, color in ((3, BLUE), (11, GOLD), (19, MINT))),
        *((x, 12, 5, 2, 1, 1, STEEL) for x in (2, 8, 14, 21)),
    ),
    "inscription": (
        (5, 3, 6, 15, 1, 1, GOLD), (5, 14, 6, 10, 1, 1, "#9d705e"),
        (21, 11, 8, 2, 1, 1, CORAL), (8, 7, 8, 4, 1, 1, PURPLE),
    ),
}


def refine(model, name):
    detail = Model()
    for (x, y, z), color in model.cells.items():
        detail.box(2 * x, 2 * y, 2 * z, 2, 2, 2, color)
    for fitting in FITTINGS[name]:
        detail.box(*fitting)
    return detail

# Viewed from +x, +y, and above. Coordinates define each exposed cube face.
FACES = (
    ((0, 0, 1), ((0, 0, 1), (1, 0, 1), (1, 1, 1), (0, 1, 1)), 1.12),
    ((1, 0, 0), ((1, 0, 0), (1, 1, 0), (1, 1, 1), (1, 0, 1)), 0.72),
    ((0, 1, 0), ((0, 1, 0), (1, 1, 0), (1, 1, 1), (0, 1, 1)), 0.91),
)


def render_device(model, colors):
    def projection(x, y, z):
        return x - y, (x + y) * 0.49 - z * 1.3

    faces = []
    cells = model.cells
    for (x, y, z), color in sorted(cells.items(), key=lambda pair: (sum(pair[0]), pair[0])):
        tone = bytes.fromhex(colors.get(color, color)[1:])
        grain = ((x * 19 ^ y * 31 ^ z * 47) % 13 - 6) * 0.008
        for (dx, dy, dz), corners, shade in FACES:
            if (x + dx, y + dy, z + dz) in cells:
                continue
            points = [projection(x + a, y + b, z + c) for a, b, c in corners]
            face_color = tuple(min(255, round(channel * (shade + grain) + 7)) for channel in tone)
            faces.append((points, face_color))

    xs, ys = zip(*(point for polygon, _ in faces for point in polygon))
    width, height = DEVICE_SIZE
    scale = min((width - 26) / (max(xs) - min(xs)), (height - 24) / (max(ys) - min(ys)))
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2

    art = Image.new("RGBA", DEVICE_SIZE)
    draw = ImageDraw.Draw(art)
    for points, color in faces:
        draw.polygon([(round(width / 2 + (x - cx) * scale), round(height / 2 + (y - cy) * scale))
                      for x, y in points], fill=color)
    return art


def room_hotspots():
    export = """
      import { getEscape, ROOMS } from './src/lib/escape/rewards.ts';
      const scenes = Object.keys(ROOMS).flatMap(id => getEscape(id, 'cs').rooms);
      const art = scenes.map(room => ({
        id: room.id,
        puzzles: room.puzzles.map(puzzle => {
          const hotspot = room.hotspots.find(spot => spot.kind === 'puzzle' && spot.puzzleId === puzzle.id);
          if (!hotspot) throw Error(room.id + ' missing hotspot for ' + puzzle.id);
          return { id: puzzle.id, x: hotspot.x, y: hotspot.y, w: hotspot.w, h: hotspot.h };
        }),
      }));
      process.stdout.write(JSON.stringify(art));
    """
    args = ["node", "--experimental-strip-types", "--import", "./tests/ts-resolve.mjs",
            "--input-type=module", "--eval", export]
    return json.loads(subprocess.check_output(args, cwd=ROOT, text=True))


def crop_prop(room, bounds):
    x, y, width, height = (bounds[key] for key in ("x", "y", "w", "h"))
    # Include the top and right faces of the oblique projection, while keeping the clicked prop central.
    sx, sy = room.width / 800, room.height / 450
    crop = room.crop((max(0, round((x - 12) * sx)), max(0, round((y - 14) * sy)),
                      min(room.width, round((x + width + 15) * sx)),
                      min(room.height, round((y + height + 12) * sy))))
    context = ImageOps.fit(crop, PROP_SIZE).filter(ImageFilter.GaussianBlur(12))
    context = ImageEnhance.Brightness(context).enhance(0.52)
    detail = ImageOps.contain(crop, (PROP_SIZE[0], PROP_SIZE[1]), Image.Resampling.LANCZOS)
    px, py = (context.width - detail.width) // 2, (context.height - detail.height) // 2
    mask = Image.new("L", detail.size, 255)
    edge = ImageDraw.Draw(mask)
    for offset in range(10):
        opacity = round(255 * offset / 10)
        if px:
            for dx in (offset, detail.width - 1 - offset):
                edge.line((dx, 0, dx, detail.height - 1), fill=opacity)
        if py:
            for dy in (offset, detail.height - 1 - offset):
                edge.line((0, dy, detail.width - 1, dy), fill=opacity)
    context.paste(detail, (px, py), mask)
    return context


def main():
    directory = ART / "devices"
    directory.mkdir(parents=True, exist_ok=True)
    for name, build in DEVICES.items():
        model = Model()
        build(model)
        art = render_device(refine(model, name), DEVICE_PALETTES.get(name, {}))
        art.save(directory / f"{name}.webp", quality=91, method=5)

    rooms = room_hotspots()
    count = 0
    for entry in rooms:
        directory = ART / entry["id"]
        puzzles = directory / "puzzles"
        puzzles.mkdir(exist_ok=True)
        with Image.open(directory / "room.webp") as source:
            room = source.convert("RGB")
        for hotspot in entry["puzzles"]:
            crop_prop(room, hotspot).save(puzzles / f"{hotspot['id']}.webp", quality=87, method=5)
            count += 1
    print(f"Published {count} puzzle close-ups across {len(rooms)} rooms and {len(DEVICES)} device assets")


if __name__ == "__main__":
    main()
