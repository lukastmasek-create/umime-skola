"""Pixel-art category icons for /kurzy: 64x64 grid -> SVG (vector rects) + WebP (512px, nearest-neighbour).
Usage: python3 tools/kurzy-icons/generate.py public/home/kurzy [preview.png]"""
import os, sys
from PIL import Image, ImageDraw

N, SCALE = 64, 8
INK = (10, 22, 38)

def C(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)

class Canvas:
    def __init__(self):
        self.im = Image.new("RGBA", (N, N), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.im)
    def px(self, x, y, c):
        if 0 <= x < N and 0 <= y < N: self.im.putpixel((int(x), int(y)), C(c))
    def R(self, x0, y0, x1, y1, c): self.d.rectangle([x0, y0, x1, y1], fill=C(c))
    def P(self, pts, c): self.d.polygon(pts, fill=C(c))
    def E(self, x0, y0, x1, y1, c): self.d.ellipse([x0, y0, x1, y1], fill=C(c))
    def L(self, pts, c): self.d.line(pts, fill=C(c))
    def dither(self, x0, y0, x1, y1, c, phase=0):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if (x + y + phase) % 2 == 0: self.px(x, y, c)
    def vgrad(self, x0, y0, x1, y1, cols):
        h = y1 - y0 + 1; bh = h / len(cols)
        for i, c in enumerate(cols):
            self.R(x0, int(y0 + i * bh), x1, int(y0 + (i + 1) * bh) - 1 if i < len(cols) - 1 else y1, c)
        for i in range(1, len(cols)):  # dithered seam
            yy = int(y0 + i * bh); self.dither(x0, yy, x1, yy, cols[i], 1)
    def box(self, x0, y0, x1, y1, base, light, dark):
        self.R(x0, y0, x1, y1, base); self.R(x0, y0, x1, y0, light); self.R(x0, y0, x0, y1, light)
        self.R(x1, y0 + 1, x1, y1, dark); self.R(x0 + 1, y1, x1, y1, dark)
    def sparkle(self, x, y, c='#ffffff'):
        for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)): self.px(x + dx, y + dy, c)
    def diag(self, ox, oy, a0, a1, bmin, bmax, fn):
        """Draw along diagonal axis d=(1,-1); fn(a,b)->hex or None."""
        for a in range(a0, a1 + 1):
            for b in range(bmin, bmax + 1):
                c = fn(a, b)
                if c:
                    x, y = ox + a + b, oy - a + b
                    self.px(x, y, c); self.px(x + 1, y, c)
    def finish(self):
        src = self.im.load(); out = self.im.copy(); o = out.load()
        for y in range(N):
            for x in range(N):
                if src[x, y][3] == 0:
                    best = None
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < N and 0 <= ny < N and src[nx, ny][3]:
                            n = src[nx, ny]
                            if best is None or sum(n[:3]) < sum(best[:3]): best = n
                    if best:
                        o[x, y] = tuple(int(best[i] * 0.28 + INK[i] * 0.55) for i in range(3)) + (255,)
        return out

def backpack():
    k = Canvas()
    # pencil behind the bag
    k.R(41, 3, 45, 5, '#ff8a6b'); k.R(41, 3, 41, 5, '#ffa88f'); k.R(41, 6, 45, 7, '#b8c2d0'); k.R(41, 6, 41, 7, '#e8eef6')
    k.R(41, 8, 45, 17, '#7ee0b0'); k.R(41, 8, 42, 17, '#a8f0cb'); k.R(45, 8, 45, 17, '#46b88f')
    # grab handle
    k.R(25, 5, 38, 7, '#b8860b'); k.R(24, 7, 27, 16, '#b8860b'); k.R(36, 7, 39, 16, '#b8860b')
    k.R(25, 5, 38, 5, '#e0a410'); k.R(28, 8, 35, 12, '#0a1626')
    # side pockets (teal)
    for x0, x1, lt, dk, base in ((5, 12, '#6fd0dc', '#1f6f7d', '#3fa7b6'), (51, 58, '#4fb3c0', '#17535f', '#2f8f9d')):
        k.vgrad(x0, 31, x1, 53, [base, base, dk])
        k.R(x0, 31, x0, 53, lt); k.R(x0, 31, x1, 32, lt)
        for y in range(36, 52, 3): k.R(x0 + 1, y, x1 - 1, y, dk)
    # body
    k.R(14, 14, 49, 15, '#ffc933'); k.R(12, 16, 51, 58, '#ffc933')
    k.vgrad(12, 16, 51, 58, ['#ffc933', '#ffc933', '#f2b21a', '#e0a410'])
    k.R(12, 16, 14, 58, '#ffdf70'); k.R(13, 15, 14, 15, '#ffdf70')
    k.R(48, 16, 51, 58, '#d9970c'); k.R(12, 56, 51, 58, '#c78f0c')
    for y in range(18, 56, 3): k.px(16, y, '#e0a410'); k.px(47, y, '#b8790a')   # stitching
    # flap
    k.vgrad(14, 16, 49, 28, ['#ffb59c', '#ff8a6b', '#ff8a6b', '#e8734f'])
    k.R(14, 16, 49, 16, '#ffd0c0'); k.R(14, 16, 15, 28, '#ffc3b0'); k.R(47, 17, 49, 28, '#d9694a')
    k.P([(14, 29), (49, 29), (49, 31), (40, 34), (32, 36), (23, 34), (14, 31)], '#d9694a')
    k.P([(15, 29), (48, 29), (48, 30), (40, 33), (32, 35), (23, 33), (15, 30)], '#ff8a6b')
    k.R(29, 17, 34, 31, '#c4553b'); k.R(29, 17, 29, 31, '#d9694a')
    k.R(27, 28, 36, 36, '#fff2d4'); k.R(27, 28, 36, 28, '#ffffff'); k.R(36, 29, 36, 36, '#d8c9a6'); k.R(27, 36, 36, 36, '#d8c9a6')
    k.R(30, 30, 33, 34, '#b8860b'); k.R(31, 31, 32, 32, '#0a1626')
    # front pocket
    k.R(18, 41, 45, 54, '#f2b21a'); k.R(18, 41, 45, 43, '#ffdf70'); k.R(18, 44, 45, 44, '#c78f0c')
    k.R(18, 41, 18, 54, '#ffdf70'); k.R(45, 44, 45, 54, '#c78f0c'); k.R(18, 54, 45, 54, '#c78f0c')
    for x in range(20, 44, 3): k.px(x, 46, '#c78f0c')
    k.R(30, 46, 33, 52, '#7a4a2c'); k.R(30, 46, 30, 52, '#a8683f'); k.R(31, 52, 32, 53, '#7a4a2c')
    k.sparkle(52, 12, '#fff2d4')
    return k.finish()

def school():
    k = Canvas()
    # roof triangle
    k.P([(32, 7), (59, 25), (5, 25)], '#ff8a6b')
    k.P([(32, 9), (53, 24), (11, 24)], '#ffa88f')
    k.P([(32, 7), (59, 25), (46, 25)], '#e8734f')
    k.L([(32, 7), (5, 25)], '#ffd0c0'); k.L([(33, 7), (59, 25)], '#c4553b')
    # tympanum
    k.P([(32, 13), (47, 23), (17, 23)], '#ffe0d2')
    k.P([(32, 13), (47, 23), (40, 23)], '#f2c4b2')
    k.E(27, 14, 37, 24, '#c4553b'); k.E(28, 15, 36, 23, '#fff7e0'); k.R(31, 16, 32, 19, '#0a1626'); k.R(32, 19, 35, 20, '#0a1626')
    k.px(32, 15, '#c4553b'); k.px(32, 23, '#c4553b'); k.px(28, 19, '#c4553b'); k.px(36, 19, '#c4553b')
    # cornice + dentils
    k.R(3, 25, 60, 28, '#d9694a'); k.R(3, 25, 60, 25, '#ffa88f'); k.R(3, 28, 60, 28, '#a8432e')
    for x in range(4, 60, 3): k.R(x, 29, x + 1, 30, '#c4553b')
    k.R(3, 29, 60, 29, '#a8432e')
    # back wall
    k.vgrad(6, 31, 57, 54, ['#6a3358', '#5a2a44', '#4a2038'])
    # lit windows
    for x in (12, 21, 43, 52):
        k.R(x, 38, x + 1, 43, '#ffd36b'); k.px(x, 38, '#fff0b0')
    # door
    k.R(29, 40, 34, 54, '#7a4a2c'); k.R(29, 40, 34, 40, '#a8683f'); k.R(29, 40, 29, 54, '#a8683f'); k.px(33, 47, '#ffd36b')
    k.R(30, 41, 33, 42, '#ffd36b')
    # columns
    for i in range(6):
        x = 7 + 9 * i
        k.R(x - 1, 31, x + 5, 33, '#e8dcc2'); k.R(x - 1, 31, x + 5, 31, '#ffffff')
        k.R(x, 34, x + 4, 51, '#fff2d4'); k.R(x, 34, x, 51, '#ffffff'); k.R(x + 3, 34, x + 4, 51, '#d8c9a6'); k.R(x + 4, 34, x + 4, 51, '#b8a98a')
        k.R(x + 2, 35, x + 2, 50, '#e8dcc2')
        k.R(x - 1, 50, x + 5, 53, '#e8dcc2'); k.R(x - 1, 53, x + 5, 53, '#b8a98a')
    # steps
    k.R(4, 54, 59, 55, '#e8dcc2'); k.R(4, 54, 59, 54, '#ffffff')
    k.R(2, 56, 61, 58, '#c9bd9f'); k.R(2, 56, 61, 56, '#e8dcc2')
    k.R(0, 59, 63, 62, '#a79b80'); k.R(0, 59, 63, 59, '#c9bd9f')
    # flag
    k.R(32, 0, 32, 8, '#7a4a2c'); k.R(33, 0, 43, 3, '#ffc933'); k.R(33, 4, 40, 5, '#ffc933'); k.R(33, 0, 43, 0, '#ffe27a'); k.R(33, 5, 40, 5, '#e0a410'); k.R(41, 3, 43, 3, '#e0a410')
    return k.finish()

def exam():
    k = Canvas()
    # sheet
    k.R(7, 3, 46, 59, '#fff7e0'); k.R(7, 3, 46, 3, '#ffffff'); k.R(7, 3, 8, 59, '#ffffff')
    k.R(45, 12, 46, 59, '#d8c9a6'); k.R(7, 58, 46, 59, '#d8c9a6')
    k.dither(40, 14, 44, 58, '#e8dcc2', 0)
    k.P([(36, 3), (46, 3), (46, 13)], '#b8d8f0'); k.P([(36, 3), (46, 13), (36, 13)], '#8fd0ff')
    k.L([(36, 3), (46, 13)], '#5aa5d6'); k.R(36, 13, 46, 13, '#5aa5d6'); k.R(36, 3, 36, 13, '#5aa5d6')
    k.R(37, 5, 37, 11, '#d6ecff')
    # heading
    k.R(12, 8, 29, 12, '#5aa5d6'); k.R(12, 8, 29, 9, '#8fd0ff'); k.R(12, 12, 29, 12, '#3b7fb0')
    k.R(12, 15, 25, 16, '#c9d8e8')
    # questions
    for i, y in enumerate((21, 30, 39, 48)):
        k.R(12, y, 19, y + 7, '#8fd0ff'); k.R(13, y + 1, 18, y + 6, '#ffffff'); k.R(12, y + 7, 19, y + 7, '#5aa5d6'); k.R(19, y, 19, y + 7, '#5aa5d6')
        if i < 3:
            for cx, cy in ((13, 3), (14, 4), (15, 5), (16, 4), (17, 3), (18, 2)):
                k.px(cx, y + cy, '#17a864'); k.px(cx, y + cy + 1, '#0f7a47')
        k.R(23, y + 1, 40, y + 2, '#c9d8e8'); k.R(23, y + 4, 33, y + 5, '#dfe8f2')
    # pencil (axis up-right)
    ox, oy = 24, 61
    def pen(a, b):
        w = min(3, a // 2)
        if abs(b) > w: return None
        if a <= 1: return '#2a2a3a'
        if a <= 5: return ('#f6e8c0', '#f1dfb0', '#e0c88a', '#c9b070')[0 if b < 0 else 1 if b == 0 else 2]
        if a <= 25:
            return {-3: '#ffe27a', -2: '#ffd24a', -1: '#ffc933', 0: '#ffc933', 1: '#e0a410', 2: '#c78f0c', 3: '#a8780a'}[b]
        if a <= 28:
            return {-3: '#f2f6fb', -2: '#e8eef6', -1: '#c9d3e0', 0: '#b8c2d0', 1: '#9aa6b8', 2: '#8392a6', 3: '#6f7e92'}[b] if a != 27 else '#7f8ba0'
        return {-3: '#ffc3b0', -2: '#ffa88f', -1: '#ff8a6b', 0: '#ff8a6b', 1: '#e8734f', 2: '#d9694a', 3: '#b8503a'}[b]
    k.diag(ox, oy, 0, 32, -3, 3, pen)
    k.sparkle(54, 10, '#fff2d4')
    return k.finish()

def cap():
    k = Canvas()
    # cap body under the board
    k.P([(14, 28), (32, 37), (50, 28), (50, 46), (32, 55), (14, 46)], '#3fc596')
    k.P([(32, 37), (50, 28), (50, 46), (32, 55)], '#2e9f78')
    k.P([(32, 46), (50, 38), (50, 46), (32, 55)], '#1f7a5c')
    k.L([(14, 28), (14, 46)], '#6fe0b4'); k.L([(14, 46), (32, 55)], '#2e9f78'); k.dither(15, 38, 31, 50, '#35b588', 1)
    k.L([(14, 36), (32, 45), (50, 36)], '#1f7a5c')
    # board
    k.P([(32, 5), (62, 20), (32, 35), (2, 20)], '#7ee0b0')
    k.P([(32, 8), (52, 18), (32, 28), (12, 18)], '#a8f0cb')
    k.P([(32, 5), (62, 20), (32, 35), (50, 25)], '#6dd3a3')
    k.dither(33, 8, 58, 28, '#7ee0b0', 0)
    k.P([(2, 20), (32, 35), (32, 39), (2, 24)], '#46b88f'); k.P([(62, 20), (32, 35), (32, 39), (62, 24)], '#2e9f78')
    k.L([(2, 20), (32, 5)], '#d4fbe6'); k.L([(3, 21), (32, 6)], '#c0f5da')
    # button + cord + tassel
    k.E(28, 17, 36, 23, '#e0a410'); k.E(28, 16, 36, 21, '#ffc933'); k.R(30, 17, 32, 18, '#fff2d4')
    k.L([(36, 20), (46, 22), (56, 25)], '#ffc933'); k.L([(36, 21), (46, 23), (56, 26)], '#e0a410')
    k.R(55, 26, 56, 42, '#ffc933'); k.R(55, 26, 55, 42, '#ffdf70'); k.R(56, 28, 56, 42, '#e0a410')
    k.R(52, 42, 59, 45, '#c78f0c'); k.R(52, 42, 59, 42, '#e0a410')
    k.R(52, 46, 59, 58, '#ffc933'); k.R(52, 46, 54, 58, '#ffdf70'); k.R(58, 46, 59, 58, '#e0a410')
    for x in (54, 56, 58): k.R(x, 47, x, 57, '#c78f0c')
    k.R(52, 58, 59, 58, '#b8790a')
    # diploma scroll
    k.R(7, 47, 28, 60, '#fff7e0'); k.R(7, 47, 28, 48, '#ffffff'); k.R(7, 59, 28, 60, '#d8c9a6')
    k.R(8, 52, 26, 52, '#eadfc2'); k.R(8, 55, 26, 55, '#eadfc2')
    for (xa, xb) in ((2, 8), (26, 32)):
        k.E(xa, 46, xb, 61, '#e8dcc2'); k.E(xa + 1, 47, xb - 1, 60, '#fff7e0'); k.E(xa + 2, 51, xb - 2, 57, '#d8c9a6')
    k.R(15, 47, 20, 60, '#ff5a3c'); k.R(15, 47, 15, 60, '#ff8a6b'); k.R(20, 48, 20, 60, '#c4301c')
    k.P([(17, 52), (11, 49), (11, 56)], '#e8432a'); k.P([(18, 52), (24, 49), (24, 56)], '#e8432a')
    k.R(16, 51, 19, 54, '#ff5a3c'); k.R(16, 51, 16, 54, '#ff8a6b')
    k.sparkle(8, 10, '#ffffff'); k.sparkle(58, 8, '#fff2d4')
    return k.finish()

ICONS = {"zakladni": backpack, "stredni": school, "prijimacky": exam, "maturita": cap}

def to_svg(im):
    px = im.load(); by = {}
    for y in range(N):
        x = 0
        while x < N:
            p = px[x, y]
            if p[3] == 0: x += 1; continue
            x0 = x
            while x < N and px[x, y] == p: x += 1
            by.setdefault('#%02x%02x%02x' % p[:3], []).append(f"M{x0} {y}h{x - x0}v1h-{x - x0}z")
    body = "".join(f'<path fill="{c}" d="{"".join(d)}"/>' for c, d in by.items())
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {N} {N}" width="{N * SCALE}" height="{N * SCALE}" '
            f'shape-rendering="crispEdges" aria-hidden="true" focusable="false">{body}</svg>\n')

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    cell = N * SCALE // 2 + 8
    sheet = Image.new("RGBA", (4 * cell, cell), (16, 41, 64, 255))
    for i, (name, fn) in enumerate(ICONS.items()):
        im = fn()
        open(f"{out}/{name}.svg", "w").write(to_svg(im))
        big = im.resize((N * SCALE, N * SCALE), Image.NEAREST)
        big.save(f"{out}/{name}.webp", "WEBP", lossless=True, quality=100, method=6)
        sheet.alpha_composite(big.resize((cell - 8, cell - 8), Image.NEAREST), (i * cell + 4, 4))
    if len(sys.argv) > 2: sheet.save(sys.argv[2])
