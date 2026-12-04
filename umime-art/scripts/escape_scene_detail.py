"""Architectural finishes and cube-built set dressing for the escape room renderer."""

from dataclasses import dataclass
from math import floor


@dataclass(frozen=True)
class Finish:
    wall: str
    floor: str
    accent: str
    prop: str
    trim: str


FINISHES = {
    "lab": Finish("panel", "grate", "#77b7bc", "bottles", "#2e415f"),
    "lab-2": Finish("panel", "grate", "#94b8ef", "equipment", "#303663"),
    "museum": Finish("stone", "diamond", "#dbaf78", "relics", "#29495a"),
    "museum-2": Finish("stone", "diamond", "#ecc38b", "planter", "#52406c"),
    "expedition": Finish("canvas", "woven", "#dfb581", "equipment", "#6a4b41"),
    "expedition-2": Finish("panel", "grate", "#e7bb78", "canisters", "#593b50"),
    "jungle": Finish("stone", "woven", "#85ac6c", "foliage", "#285747"),
    "jungle-2": Finish("stone", "diamond", "#d0b576", "relics", "#285c59"),
    "pirate": Finish("timber", "board", "#e1af77", "rope", "#34455d"),
    "pirate-2": Finish("timber", "board", "#82bec7", "crates", "#29445c"),
    "kitchen": Finish("tile", "diamond", "#e8bfc2", "bottles", "#60465e"),
    "kitchen-2": Finish("tile", "diamond", "#ebba86", "planter", "#385e70"),
    "library": Finish("timber", "woven", "#dec09b", "books", "#503b69"),
    "library-2": Finish("timber", "board", "#d5a180", "paper", "#5a3b4e"),
    "observatory": Finish("panel", "diamond", "#b3a5ee", "optics", "#26365b"),
    "observatory-2": Finish("panel", "grate", "#92ceee", "equipment", "#383969"),
    "castle": Finish("stone", "diamond", "#d5bb86", "crates", "#3c4761"),
    "castle-2": Finish("stone", "woven", "#e4ae80", "canisters", "#374460"),
}

CLOTH = "#705b85"
LEATHER = "#886450"
METAL = "#465679"
PAPER = "#ddc39c"
CLAY = "#ad725f"
GREEN = "#487d56"


def wall_joint(x, z, finish):
    if finish.wall == "stone":
        return z % 10 == 0 or (x + (9 if z // 10 % 2 else 0)) % 18 == 0
    if finish.wall == "timber":
        return z % 8 == 0 or (x + (21 if z // 8 % 2 else 0)) % 42 == 0
    if finish.wall == "canvas":
        return (x + (1 if z % 8 == 0 else 0)) % 30 == 0
    if finish.wall == "tile":
        return x % 9 == 0 or z % 9 == 0
    return x % 33 == 0 or z % 23 == 0


def floor_carving(x, z, finish):
    if finish.floor == "grate":
        return (x % 18 == 0 or z % 8 == 0, x % 5 == 0 and z % 8 < 3)
    if finish.floor == "diamond":
        return ((x + z) % 14 == 0 or (x - z) % 14 == 0, (x + z) % 14 == 7 and (x - z) % 14 == 7)
    if finish.floor == "woven":
        return (z % 7 == 0, abs(x % 19 - 9) == z % 7)
    return (z % 6 == 0 or (x + (17 if z // 6 % 2 else 0)) % 34 == 0, False)


def room_relief(cells, step, finish):
    """Raise faces behind the authored scene props without changing their hit areas."""
    accent = tuple(bytes.fromhex(finish.accent[1:]))
    trim = tuple(bytes.fromhex(finish.trim[1:]))
    relief = (tuple(round(a * 0.48 + b * 0.52) for a, b in zip(accent, trim)), None, "relief", False)
    molding = (trim, None, "relief", False)
    for (x, y, z), entry in tuple(cells.items()):
        if entry[0][2] != "wall" or y != 0:
            continue
        sx, sy = 400 + x * step * 100, 450 - z * step * 100
        left_edge = 17 < sx < 38
        top_edge = 10 < sy < 21 and 15 < sx < 785
        top_trim = 16 < sy < 21 and 15 < sx < 785
        lower_edge = 373 < sy < 381 and 18 < sx < 785
        rim = left_edge or top_edge or lower_edge
        highlighted = (left_edge and sx < 22) or (top_trim and x % 22 not in (0, 1)) or lower_edge
        joint = wall_joint(x, z, finish)
        if rim:
            cells.setdefault((x, y - 2, z), (relief if highlighted else molding, entry[1]))
        elif not joint and finish.wall in {"stone", "panel", "tile"}:
            # Thin cube faces catch light while joints stay recessed.
            if (x // 9 + z // 8 * 3) % 5 < 3:
                cells.setdefault((x, y - 1, z), entry)
        if finish.wall in {"timber", "panel", "canvas"} and x % 30 == 1 and z % 11 in (0, 1):
            cells.setdefault((x, y - 2, z), (relief, entry[1]))


def set_dressing(cells, step, finish, second):
    """Place a small decorative still life in the gap left by the former mascot."""
    # The playable accessories end above or beside this area in both layouts.
    origin_x = floor(((360 if second else 346) - 400) / (100 * step))
    origin_z = floor((450 - 384) / (100 * step))
    origin_y = -10
    colored = {}

    def block(x, y, z, width, depth, height, color):
        material = colored.setdefault(color, (tuple(bytes.fromhex(color[1:])), None, "prop", False))
        for dx in range(width):
            for dy in range(depth):
                for dz in range(height):
                    key = (origin_x + x + dx, origin_y + y + dy, origin_z + z + dz)
                    cells[key] = (material, (False, False))

    def stack(x, y, z, width, depth, color):
        block(x, y, z, width, depth, 1, color)
        block(x + 1, y + 1, z + 1, width - 2, depth - 1, 2, PAPER)
        block(x, y, z + 3, width, depth, 1, color)

    def jar(x, y, size, height, color):
        block(x, y, 0, size, size, height, color)
        block(x + 1, y + 1, height, size - 2, size - 2, 1, color)
        block(x + 1, y + 1, height + 1, size - 2, size - 2, 1, finish.accent)

    prop = finish.prop
    if prop in {"books", "paper"}:
        stack(0, 0, 0, 12, 8, finish.accent)
        stack(2, 1, 4, 10, 7, CLOTH)
        stack(0, 2, 8, 8, 6, LEATHER)
    elif prop in {"bottles", "canisters", "optics"}:
        jar(1, 0, 5, 6, finish.accent)
        jar(8, 2, 6, 9, METAL if prop == "canisters" else CLOTH)
        if prop == "optics":
            block(6, -1, 3, 10, 1, 1, PAPER)
    elif prop in {"planter", "foliage", "relics"}:
        block(2, 0, 0, 11, 6, 4, CLAY if prop != "relics" else METAL)
        block(1, -1, 4, 13, 8, 1, finish.accent)
        if prop == "relics":
            block(5, 1, 5, 5, 3, 5, PAPER)
            block(6, 1, 10, 3, 3, 3, finish.accent)
        else:
            for x, height in ((3, 3), (6, 5), (9, 3)):
                block(x, 2, 5, 2, 2, height, GREEN)
                block(x - 1, 0, 5 + height, 3, 4, 2, finish.accent)
    elif prop == "rope":
        for z in range(3):
            block(1 + z, z, z, 12 - 2 * z, 1, 1, finish.accent)
            block(1 + z, z + 5, z, 12 - 2 * z, 1, 1, LEATHER)
            block(1 + z, z, z, 1, 6, 1, finish.accent)
            block(12 - z, z, z, 1, 6, 1, LEATHER)
        block(7, 0, 0, 3, 2, 2, PAPER)
    else:
        body = LEATHER if prop == "crates" else METAL
        block(1, 0, 0, 13, 7, 6, body)
        block(0, -1, 6, 15, 9, 1, finish.accent)
        for x in (2, 10):
            block(x, -1, 0, 2, 1, 6, CLOTH)
        block(6, -2, 2, 3, 2, 2, PAPER)
