"""Floating palaces framing the Pro heading."""
import header_heaven as h

h.W, h.H = 560, 148
image = h.sky()
h.draw = h.ImageDraw.Draw(image)
for _ in range(80):
    h.glint(h.rand(0, h.W), h.rand(0, 68), h.rand(1, 2))
h.cloud_bank(76, 24, (h.WHITE, h.MARBLE, "#ffc5b0", h.LILAC))
for x in range(0, h.W, 11):
    h.tower(x, h.rand(49, 75), h.rand(2, 5), 86)
for left, right in [(0, 82), (82, 156), (404, 478), (478, 560)]:
    h.bridge(left, right, 59)
for x, y, r in [(10, 29, 6), (82, 18, 10), (156, 35, 7), (404, 35, 7), (478, 18, 10), (550, 29, 6)]:
    h.palace(x, y, r)
for y, size in [(92, 15), (114, 30), (139, 20)]:
    h.cloud_bank(y, size, (h.WHITE, h.MARBLE, "#ffcbba", h.LILAC, h.SHADE))
image.save(h.OUT / "pro-heaven.webp", lossless=True)
