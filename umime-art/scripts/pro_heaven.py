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
def gardens(d, base, positions):
    for x in positions:
        height = h.rand(8,18)
        d.line((x,base-height,x,base),ink,2)
        for j in range(height-3):
            r = min(4,1+j//3)
            y = base-height+j
            d.line((x-r,y,x+r,y),"#195785")
            d.line((x-r,y,x,y),"#42c5a6")
            d.point((x-r,y),"#adffd4")
        for u in range(x-5,x+6):
            y = base-h.rand(0,3)
            d.line((u,y,u,base),"#208480")
            d.point((u,y),h.rng.choice((h.PEARL,h.WHITE,"#ff6587")))

def ornaments(d, base):
    for x in (9,171):
        for j,c in enumerate((h.SHADE,h.WHITE,h.ICE,h.SKY,h.BLUE,h.WHITE)):
            d.line((x+j,base,x+j,92),c)
        d.line((x,base-25,x,base),h.BRONZE)
        d.polygon([(x,base-24),(x+9,base-22),(x+6,base-19),(x+9,base-16),(x,base-18)],"#ff5881")
        h.glint(x,base-25,2)
    for x,y in [(25,15),(35,10),(145,23)]:
        d.line([(x-4,y-2),(x-2,y-2),(x,y),(x+2,y-1),(x+4,y-1)],h.WHITE)
    for x in range(7,175,8):
        d.rectangle((x,base-2,x+2,base+1),h.HONEY)
        d.point((x+1,base-2),h.WHITE)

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
    for x in (23, 157):
        h.tower(x,32,5,66)
        h.tower(x-8,43,3,66)
        h.tower(x+8,40,4,66)
    h.bridge(6,174,66)
    ornaments(d,66)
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
    gardens(d,63,[4,18,32,39,141,148,162,176])
    for x in range(48,135,12):
        h.glint(x,67,1)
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

# One landscape for each function, with a clear centre for its animated symbol.
out = h.OUT / "pro-scenes"
out.mkdir(exist_ok=True)
names = """doucovatel plan zkouska fotka ustni sesit-chyb poznamky vyslovnost offline
rodina souboj prazdniny skola-mezery skola-soubeh skola-test skola-zadani skola-exit
skola-suplovani skola-schuzka skola-tempo skola-obsah skola-dilna skola-podpora"""
palettes = [
    ["312588","845cf2","ffb7bd"], ["0e4caa","20bfe6","fff6ac"],
    ["913f89","ff8979","ffef92"], ["10487e","24bca1","edfda5"],
    ["242361","5952c7","ff8bbc"], ["8035a2","e373d5","ffdbb0"],
]
for i,name in enumerate(names.split()):
    art,d = sky(160,72,palettes[i%6])
    for _ in range(50):
        d.point((h.rand(0,159),h.rand(0,39)),h.ICE)
    for x in (15,39,119,145):
        h.glint(x,h.rand(4,17),h.rand(1,2))
    for r in (25,27,34):
        d.ellipse((80-r,34-r,80+r,34+r),outline=h.PEARL if r==27 else h.WHITE)
    h.cloud_bank(45,12,(h.WHITE,h.MARBLE,"#ffaeb7",h.LILAC))
    h.bridge(0,160,52)
    for x in (14,33,127,146):
        y = h.rand(9,31)
        if (x==33 and i%3==0) or (x==127 and i%3==1):
            h.palace(x, y-4, 8)
        else:
            h.tower(x,y,h.rand(4,8),52)
    gardens(d,52,[6,21,45,115,137,154])
    h.cloud_bank(68,13,(h.WHITE,h.MARBLE,"#ffc9ca",h.LILAC,h.SHADE))
    art.save(out/f"{name}.webp",lossless=True)

# Feathered enamel surround, shared by every tool.
frame = Image.new("RGBA",(110,64))
d = ImageDraw.Draw(frame)
for sign in (-1,1):
    for j in range(4):
        x,y = 55+sign*(53-4*j),10+j*10
        d.polygon([(55,y+6),(x,y),(x-sign*2,y+7),(x-sign*8,y+12),(55,y+15)],h.LILAC,ink)
        d.polygon([(55,y+7),(x-sign,y+1),(x-sign*4,y+7),(55,y+12)],h.WHITE)
        d.line((x-sign*4,y+6,55,y+10),h.ICE,2)
for r,c in enumerate((ink,h.HONEY,h.PEARL,h.WHITE,h.GOLD,h.BRONZE,ink,"#4666c9","#233887")):
    d.ellipse((27+r,4+r,83-r,60-r),c)
for x,y in [(55,5),(55,58),(29,32),(81,32)]:
    for size,c in [(5,ink),(4,h.GOLD),(3,h.ICE),(2,h.SKY)]:
        d.polygon([(x-size,y),(x,y-size),(x+size,y),(x,y+size)],c)
    d.point((x-1,y-1),h.WHITE)
frame.save(out/"wings.webp",lossless=True)
