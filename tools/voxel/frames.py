"""Render open profile frames with tiles and raised pixel inlays.

Run from the repository root with Pillow: python tools/voxel/frames.py
"""
from math import atan2, cos, hypot, pi, sin
from pathlib import Path

from PIL import Image, ImageColor, ImageDraw

PALETTES = {
    "gold": ("#674322", "#bc7428", "#ffd360", "#fff4b1"),
    "rainbow": ("#493363", "#f49574", "#ffd080", "#efffed"),
    "neon": ("#29245c", "#3676c4", "#58e9e9", "#d0fff4"),
    "leaf": ("#254541", "#3b7c55", "#86c651", "#dcf4ac"),
    "stars": ("#2d2857", "#6656ac", "#9580ed", "#ffd970"),
    "fire": ("#5c2946", "#aa3b3e", "#ff8f35", "#fff780"),
    "vine": ("#493b45", "#705542", "#60b069", "#f8a9cc"),
    "royal": ("#62314d", "#ac6843", "#ffd986", "#ffeaba"),
    "coral": ("#4d3668", "#a55e88", "#f992ad", "#ffe6b5"),
    "pirate": ("#3b2b46", "#80534a", "#c89b56", "#ffdc94"),
    "space": ("#252655", "#505d9f", "#689fe5", "#9dfff2"),
    "ice": ("#274973", "#487eb2", "#98e1fb", "#f0ffff"),
    "candy": ("#74254f", "#bc4c71", "#ff839f", "#fff1ea"),
    "dragon": ("#233843", "#3c5c55", "#64a877", "#ecb870"),
}
RAINBOW = ("#ff8397", "#ffac69", "#ffdb76", "#8be496", "#70d7ed", "#a2a3ff", "#d49be8")
MARKS = {
    "gem": ("..aaa..", ".abbb.", "abbbbaa", "abbbaaa", "abaaaaa", ".aaaa.", "..aa.."),
    "leaf": ("....aa.", "...abba", "..abbba", ".abbba.", "abba...", "aba....", "a......"),
    "flower": ("..a.a..", ".aaaaa.", "aaabaaa", ".abbba.", "aaabaaa", ".aaaaa.", "..a.a.."),
    "spark": ("...a...", "...a...", "..aba..", "aabbbaa", "..aba..", "...a...", "...a..."),
    "flame": ("..a....", "..aa.a.", ".aba.a.", ".ababa.", "aabbbaa", "aabbbaa", ".aaaaa."),
    "coral": ("a...a.a", "aa..aaa", ".a...a.", ".aa.aa.", "..aaa..", "...a...", "..aaa.."),
    "shell": ("..aaa..", ".ababa.", "abababa", "aababaa", ".ababa.", "..aaa..", "...a..."),
    "candy": ("..aaa..", ".aabba.", "abbaaba", "abaabba", "abbaaba", ".abba.", "..aaa.."),
    "scale": ("..aaa..", ".abbba.", "abbbbba", "abbbbaa", ".abba.", "..aaa..", "...a..."),
    "bolt": ("..aaaa.", ".aaaa..", ".aaa...", ".aaaaa.", "...aaa.", "..aaa..", "..a...."),
    "crown": ("a..a..a", "a.a.a.a", "aaabaaa", "aabbbaa", ".aaaaa.", ".aaaaa.", "......."),
    "snow": ("a..a..a", ".a.a.a.", "..aaa..", "aaabaaa", "..aaa..", ".a.a.a.", "a..a..a"),
}
PATTERNS = {
    "gold": ("gem", "gem"), "rainbow": ("gem", "spark"), "neon": ("bolt", "gem"),
    "leaf": ("leaf", "leaf"), "stars": ("spark", "spark"), "fire": ("flame", "spark"),
    "vine": ("flower", "leaf"), "royal": ("crown", "gem"), "coral": ("coral", "shell"),
    "pirate": ("gem", "bolt"), "space": ("spark", "bolt"), "ice": ("snow", "gem"),
    "candy": ("candy", "candy"), "dragon": ("scale", "scale"),
}


def tint(color, factor):
    rgb = ImageColor.getrgb(color) if isinstance(color, str) else color
    return tuple(min(255, round(value * factor)) for value in rgb)


def render(name):
    size, grain = 576, 8
    image = Image.new("RGBA", (size, size))
    draw = ImageDraw.Draw(image)
    ink, shadow, surface, glint = PALETTES[name]
    cells = {}
    for y in range(-34, 34):
        for x in range(-34, 34):
            radius = hypot(x + .5, y + .5)
            if radius < 24.7 or radius > 31.7:
                continue
            angle = atan2(y + .5, x + .5)
            sector = int((angle + pi) * 112 / (2 * pi))
            base = surface
            if name == "rainbow":
                base = RAINBOW[(sector // 16) % 7]
            elif name == "candy" and sector % 12 < 5:
                base = "#ffe6d8"
            factor = .91 + .17 * cos(angle + 2.2)
            if radius < 25.8 or radius > 30.9:
                base = ink
            elif radius < 26.65:
                base = shadow
            elif radius > 29.7:
                base = glint if sector % 5 in (0, 1, 2) else base
            elif sector % 7 in (0, 1):
                factor *= .83
            variation = .93 + ((x * 19 ^ y * 137) % 11) * .014
            cells[x, y] = tint(base, factor * variation)

    def xy(x, y):
        return ((x + 36) * grain, (y + 36) * grain)

    # Offset side faces remain visible around the opening and along the
    # silhouette. They share the same grid so corners stay square.
    for (x, y), _ in cells.items():
        px, py = xy(x, y)
        draw.rectangle((px + 3, py + 4, px + grain + 2, py + grain + 3), fill=ink)
    for (x, y), color in cells.items():
        px, py = xy(x, y)
        draw.rectangle((px, py, px + grain - 1, py + grain - 1), fill=color)

    jewels = ("#fff3c4", "#a2edfc", "#83e5bb", "#ff9f91")
    if name == "royal":
        jewels = ("#ffd989", "#72cfff", "#81e6b4", "#fb808e")
    for index in range(8):
        angle = pi * (index - 2) / 4
        x, y = round(cos(angle) * 28) - 3, round(sin(angle) * 28) - 3
        mark = MARKS[PATTERNS[name][index % 2]]
        color = jewels[(index // 2) % 4] if name in ("gold", "royal", "rainbow", "coral") else glint
        px, py = xy(x, y)
        for row, line in enumerate(mark):
            for col, char in enumerate(line):
                if char == ".":
                    continue
                left, top = px + col * grain, py + row * grain
                draw.rectangle((left + 3, top + 4, left + grain + 2, top + grain + 3), fill=ink)
        for row, line in enumerate(mark):
            for col, char in enumerate(line):
                if char == ".":
                    continue
                left, top = px + col * grain, py + row * grain
                draw.rectangle((left, top, left + grain - 1, top + grain - 1), fill=color if char == "b" else tint(color, .75))
                if char == "b":
                    draw.line((left, top, left + grain - 1, top), fill=tint(color, 1.15), width=2)
    return image.resize((512, 512), Image.Resampling.LANCZOS)


if __name__ == "__main__":
    for key in PALETTES:
        render(key).save(Path("public/cosmetics/frames") / f"{key}.webp", quality=92, method=5)
