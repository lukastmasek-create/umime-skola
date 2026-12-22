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

# A continuous sky behind the comparison, builder and directory.
from PIL import Image, ImageDraw, ImageFilter

def sky(w, height, colors):
    h.W, h.H = w, height
    img = Image.new("RGB", (w, height))
    d = h.draw = ImageDraw.Draw(img)
    for y in range(height):
        t = y / (height-1) * (len(colors)-1)
        i = min(int(t), len(colors)-2)
        d.line((0,y,w,y), tuple(round(a+(b-a)*(t-i)) for a,b in zip(bytes.fromhex(colors[i]), bytes.fromhex(colors[i+1]))))
    return img, d

world, d = sky(560, 420, ["536cdb","70cfff","ffdfbb","9280de","536cdb"])
for _ in range(170):
    h.glint(h.rand(0,559), h.rand(4,415), h.rand(1,2))
for x,y in [(45,52),(510,144),(105,228),(460,311)]:
    # Draw on a local layer to keep waterfalls above the next cloud bank.
    layer = Image.new("RGBA",(560,110))
    h.draw = ImageDraw.Draw(layer)
    h.H = 110
    h.bridge(x-63,x+63,42)
    h.tower(x-50,22,6,54)
    h.tower(x+50,27,5,54)
    h.palace(x,5,10)
    h.cloud_bank(69,18,(h.WHITE,h.MARBLE,"#ffbfbb",h.LILAC,h.SHADE))
    mask = layer.getchannel("A")
    for j in range(74,110):
        ImageDraw.Draw(mask).line((0,j,559,j),round(255*(109-j)/35))
    world.paste(layer,(0,y),mask)
world.save(h.OUT/"pro-world.webp",lossless=True)

ink = "#30255f"
for tier, colors in [
    ("individual", ["4933ac","ac91ff","ffceaa"]),
    ("family", ["1376c8","68e6ec","fff3bf"]),
    ("school", ["c04e86","ffa867","fff7ad"]),
]:
    scene,d = sky(180,92,colors)
    for _ in range(26):
        h.glint(h.rand(0,179),h.rand(3,47),1)
    for r,c in [(30,h.PEARL),(27,h.WHITE),(22,h.PEARL)]:
        d.ellipse((90-r,41-r,90+r,41+r),outline=c)
    h.cloud_bank(59,15,(h.WHITE,h.MARBLE,h.LILAC,h.SHADE))
    h.bridge(6,174,66)
    if tier == "individual":
        for x in (61,119):
            h.tower(x,43,6,69)
        h.tower(90,27,18,70)
        d.ellipse((73,25,107,58),h.GOLD,ink,2)
        d.ellipse((76,28,104,55),"#534fbc",h.PEARL,2)
        d.arc((79,31,101,52),145,270,h.ICE,2)
        d.line((90,41,113,18),ink,9)
        d.line((90,41,113,18),h.GOLD,5)
        d.line((107,13,118,24),ink,5)
        d.line((107,13,118,24),h.PEARL,3)
        h.glint(119,11,4)
        d.rectangle((70,53,110,56),h.GOLD,h.WHITE)
    elif tier == "family":
        for x,y,r in [(56,40,13),(125,37,14),(90,23,20)]:
            d.rectangle((x-r+2,y+7,x+r-2,66),h.MARBLE,h.SHADE)
            d.polygon([(x-r-3,y+14),(x,y-4),(x+r+3,y+14)],"#f56d63",ink)
            d.line([(x-r-3,y+13),(x,y-5),(x+r+3,y+13)],h.PEARL,3)
            d.ellipse((x-3,y+4,x+3,y+10),h.ICE,ink)
            d.rounded_rectangle((x-5,y+18,x+5,70),5,h.BLUE,h.HONEY,2)
            for u in (x-r+5,x+r-5):
                d.rectangle((u-2,y+18,u+2,y+24),h.ICE,h.BLUE)
    else:
        for x in (50,130):
            h.tower(x,23,8,66)
        h.tower(90,6,10,60)
        d.ellipse((82,22,98,38),h.WHITE,ink,2)
        d.line([(90,25),(90,30),(94,32)],ink,2)
        d.rectangle((58,49,122,66),h.BLUE)
        for u in range(60,122,10):
            d.rectangle((u,49,u+5,66),h.WHITE,h.LILAC)
        d.polygon([(53,50),(90,37),(127,50)],h.GOLD,ink)
        d.line((54,51,126,51),h.PEARL,2)
        h.glint(90,45,3)
    h.cloud_bank(81,16,(h.WHITE,h.MARBLE,"#ffcbb9",h.LILAC,h.SHADE))
    scene.save(h.OUT/f"pro-{tier}.webp",lossless=True)

    # Winged badges with a shared dark pixel outline.
    badge = Image.new("RGBA",(40,24))
    b = ImageDraw.Draw(badge)
    for sign in (-1,1):
        for j in range(3):
            x,y = 20+sign*(18-j*2),4+j*5
            b.polygon([(20,y+4),(x,y),(x-sign*2,y+5),(20,y+9)],h.WHITE,h.SHADE)
    if tier == "individual":
        b.polygon([(20,2),(23,8),(30,9),(25,14),(26,21),(20,18),(14,21),(15,14),(10,9),(17,8)],h.GOLD,ink)
        b.line([(15,10),(18,10),(20,6)],h.WHITE,2)
    elif tier == "family":
        b.polygon([(20,21),(11,12),(11,7),(14,4),(18,4),(20,6),(22,4),(26,4),(29,7),(29,12)],"#ff606e",ink)
        b.line([(14,10),(14,8),(16,7)],h.WHITE,2)
    else:
        b.rectangle((10,7,30,19),h.GOLD,ink)
        for x in (12,28):
            b.polygon([(20,7),(x,4),(x,16),(20,18)],h.PEARL,ink)
            for y in (9,12):
                b.line((x,y,20,y+2),h.HONEY)
    edge = Image.new("RGBA",badge.size,ink)
    edge.putalpha(badge.getchannel("A").filter(ImageFilter.MaxFilter(3)))
    edge.alpha_composite(badge)
    edge.save(h.OUT/f"pro-{tier}-badge.webp",lossless=True)
