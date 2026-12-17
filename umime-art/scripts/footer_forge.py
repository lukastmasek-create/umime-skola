"""Paint the homepage footer frame, guardian and fire bowls with Pillow.

Run python umime-art/scripts/footer_forge.py. The frame uses 16px border-image
slices. Only the rails tile, so the corner stones keep their shape at any size.
"""
from pathlib import Path
from random import Random

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[2] / "public/home"
INK, COAL, IRON, RIDGE = "#0f0817", "#271324", "#482032", "#843038"
RUST, COPPER, BRASS, LIGHT = "#9c3931", "#e36a39", "#ffae58", "#ffe29a"
CRIMSON, RED, ORANGE, GOLD, WHITE = "#ae1427", "#fa3216", "#ff7716", "#ffbd25", "#fffba8"


def frame():
    """Lay the molten seam in the channel between two hammered iron rails."""
    rng = Random(87)
    result = Image.new("RGBA", (96, 96))
    for side in range(4):
        pen = ImageDraw.Draw(result)
        for y, color in enumerate([INK, COPPER, RUST, COAL, RED, RUST, INK, RIDGE, COAL, INK]):
            pen.line((16, y, 79, y), color)
        for x in range(16, 80):
            pen.point((x, 4), rng.choice([CRIMSON, RED, RED, ORANGE]))
            if rng.random() < .32:
                pen.point((x, 1), rng.choice([BRASS, RUST, RIDGE]))
            if rng.random() < .24:
                pen.point((x, 7), IRON)
        for x in (23, 55):
            pen.line((x, 4, x+8, 4), ORANGE)
            pen.line((x+3, 4, x+6, 4), GOLD)
            pen.point((x+5, 4), WHITE)
            pen.line((x+2, 5, x+6, 5), RED)
        # Riveted clamps across the seam.
        for x in (18, 38, 46, 70):
            pen.rectangle((x, 0, x+4, 9), INK)
            pen.rectangle((x+1, 1, x+3, 7), IRON)
            pen.line((x+1, 1, x+3, 1), BRASS)
            pen.line((x+1, 2, x+1, 6), RUST)
            pen.point((x+2, 4), COPPER)
        # Raised octagonal corner blocks and recessed rubies.
        pen.polygon([(0, 6), (6, 0), (15, 0), (15, 11), (11, 15), (0, 15)], INK)
        pen.polygon([(1, 7), (7, 1), (14, 1), (14, 10), (10, 14), (1, 14)], IRON)
        pen.line([(1, 13), (1, 7), (7, 1), (14, 1)], BRASS)
        pen.line([(2, 10), (2, 7), (7, 2), (12, 2)], RUST)
        for r, color in [(6, COPPER), (5, INK), (3, RED), (2, ORANGE), (1, GOLD)]:
            pen.polygon([(8-r, 8), (8, 8-r), (8+r, 8), (8, 8+r)], color)
        pen.point((8, 7), WHITE)
        result = result.transpose(Image.Transpose.ROTATE_90)
    return result


def crest():
    """Half a winged mask. Mirror at the ridge of the nose."""
    half = Image.new("RGBA", (61, 31))
    pen = ImageDraw.Draw(half)
    fill, line = pen.polygon, pen.line

    # Gold-edged bat wings, three overlapping blades and a hooked claw.
    fill([(6, 15), (20, 10), (27, 4), (47, 6), (60, 2), (55, 10),
          (48, 14), (51, 15), (40, 20), (44, 21), (28, 25), (16, 23), (7, 26)], INK)
    fill([(13, 16), (27, 5), (48, 7), (58, 4), (51, 10), (32, 13), (19, 20)], RIDGE)
    fill([(17, 20), (33, 14), (47, 13), (40, 17), (25, 20)], RUST)
    fill([(15, 19), (27, 7), (52, 8), (31, 10)], COAL)
    line([(14, 16), (27, 5), (48, 7), (58, 4), (53, 10)], COPPER)
    line([(24, 8), (28, 5), (41, 6)], LIGHT)
    line([(18, 18), (30, 11), (49, 10)], RED)
    line([(30, 11), (43, 10)], GOLD)
    line([(21, 20), (31, 15), (44, 14)], ORANGE)
    line([(14, 22), (27, 20), (39, 20), (28, 23), (19, 23)], RIDGE)
    line([(19, 22), (30, 21)], COPPER)

    # Swept horns, cut into bands that catch the lava light.
    fill([(4, 12), (15, 9), (20, 4), (21, 0), (24, 4), (24, 11),
          (20, 17), (10, 22)], INK)
    fill([(7, 13), (15, 10), (21, 4), (22, 10), (17, 15), (11, 18)], RUST)
    line([(10, 12), (17, 9), (21, 3), (22, 7)], LIGHT)
    line([(11, 19), (19, 16), (23, 10), (23, 5)], COPPER)
    for x, y in [(13, 11), (16, 9), (19, 6)]:
        line([(x, y), (x+2, y+5)], COAL)
        pen.point((x+1, y+1), BRASS)

    # Basalt skull. The forehead gem echoes the gate's central diamond.
    fill([(0, 2), (5, 6), (10, 5), (14, 12), (11, 18), (13, 21),
          (10, 25), (7, 25), (5, 30), (0, 30)], INK)
    fill([(0, 5), (6, 9), (10, 7), (12, 13), (3, 17), (0, 16)], RIDGE)
    fill([(4, 14), (9, 8), (11, 12)], COPPER)
    line([(3, 13), (9, 7), (11, 10)], LIGHT)
    fill([(0, 2), (5, 9), (0, 16)], BRASS)
    fill([(0, 4), (4, 9), (0, 15)], COAL)
    fill([(0, 6), (2, 9), (0, 13)], RED)
    line((0, 7, 0, 10), WHITE)
    fill([(1, 17), (11, 13), (9, 20), (5, 21)], CRIMSON)
    fill([(2, 17), (10, 14), (8, 19), (5, 20)], ORANGE)
    fill([(3, 17), (9, 15), (7, 18), (5, 19)], WHITE)
    fill([(2, 22), (11, 19), (10, 23), (6, 24), (5, 28), (3, 27)], RIDGE)
    line([(3, 23), (10, 20), (9, 22), (6, 23), (5, 27)], COPPER)
    line([(0, 19), (2, 22)], RUST)
    for x in (1, 3):
        line((x, 25, x, 28), BRASS)
        pen.point((x, 25), LIGHT)

    result = Image.new("RGBA", (121, 31))
    result.paste(half, (60, 0))
    result.paste(half.transpose(Image.Transpose.FLIP_LEFT_RIGHT))
    return result


def brazier():
    result = Image.new("RGBA", (43, 43))
    pen = ImageDraw.Draw(result)
    # Each tongue has a shadow, a hot outside edge and a lighter core.
    pen.polygon([(9, 31), (5, 26), (4, 19), (8, 22), (12, 18), (10, 10),
                 (16, 14), (16, 8), (24, 0), (21, 8), (28, 16), (31, 11),
                 (32, 19), (30, 25), (38, 18), (36, 27), (32, 32)], CRIMSON)
    pen.polygon([(10, 30), (6, 23), (11, 25), (14, 20), (12, 13), (18, 17),
                 (17, 9), (22, 4), (20, 9), (27, 19), (30, 15), (28, 27),
                 (35, 22), (31, 30)], RED)
    pen.polygon([(11, 30), (9, 26), (14, 27), (16, 22), (15, 18), (20, 22),
                 (19, 12), (25, 19), (27, 27), (31, 25), (29, 30)], ORANGE)
    pen.polygon([(14, 30), (16, 24), (19, 26), (22, 17), (25, 25),
                 (28, 27), (27, 30)], GOLD)
    pen.polygon([(17, 30), (22, 23), (25, 30)], WHITE)
    for x, y in [(4, 14), (9, 6), (28, 5), (34, 14), (39, 24), (2, 22)]:
        pen.line((x, y, x+1, y-2), RED)
        pen.point((x, y), GOLD)
    pen.polygon([(0, 25), (8, 29), (34, 29), (42, 25), (38, 34),
                 (30, 38), (28, 42), (14, 42), (12, 38), (4, 34)], INK)
    pen.line([(2, 27), (8, 30), (34, 30), (40, 27)], BRASS)
    pen.line((10, 30, 32, 30), WHITE)
    for side in (-1, 1):
        def edge(coords, color):
            pen.line([(21+side*x, y) for x, y in coords], color)
        edge([(17, 30), (14, 34), (8, 36), (5, 40)], COPPER)
        edge([(13, 32), (9, 34), (4, 34)], RUST)
        edge([(11, 32), (7, 33), (4, 33)], RED)
        edge([(0, 41), (6, 35), (0, 29)], RUST)
        edge([(0, 39), (4, 35), (0, 31)], ORANGE)
        edge([(0, 37), (2, 35), (0, 33)], GOLD)
    pen.line((21, 34, 21, 36), WHITE)
    return result


if __name__ == "__main__":
    for name, artwork in [("frame", frame()), ("crest", crest()), ("brazier", brazier())]:
        artwork.save(OUT / f"inferno-{name}.webp", lossless=True, method=6)
