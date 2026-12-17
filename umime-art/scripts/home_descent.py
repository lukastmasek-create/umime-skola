"""Paint the scrolling homepage in pixel layers. Run with Python, Pillow and NumPy.

Coordinates match the effects in DescentEffects.tsx. The portrait edition moves
the landmarks inward and gives the forest and mineshaft more vertical space.
"""
from math import cos, sin, pi
from pathlib import Path
from random import Random

import numpy as np
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[2] / "public/home/descent"
WHITE, CREAM, GOLD, OCHRE = "#fffff2", "#fff3bb", "#ffcb48", "#c56b30"
INK, BLUE, LILAC, AQUA = "#182954", "#4b68bd", "#c8d6ff", "#86f5ff"
MIST, PINE = "#84c9f0", "#12334c"
BASALT, WINE, LAVA, FLAME = "#120c20", "#672039", "#ff4221", "#ff941f"


class Panel:
    def __init__(self, mobile, h, seed):
        self.w, self.h = (384 if mobile else 840), h
        self.mobile = mobile
        self.rng = Random(seed)
        self.r = self.rng.randint
        self.im = Image.new("RGB", (self.w, h))
        self.ink = ImageDraw.Draw(self.im)

    def save(self, name):
        suffix = "-tall" if self.mobile else ""
        self.im.save(OUT / f"{name}{suffix}.webp", lossless=True, method=6)

    def gradient(self, stops):
        colors = [bytes.fromhex(c[1:]) for c in stops.values()]
        rows = np.arange(self.h) // 3 * 3
        channels = [np.interp(rows, list(stops), ch) for ch in zip(*colors)]
        strip = np.stack(channels, axis=-1).astype("uint8")
        self.im.paste(Image.fromarray(strip[:, None, :]).resize(self.im.size))

    def glow(self, x, y, rx, ry, light):
        if self.im.mode == "RGBA":
            return
        box = (x-rx, y-ry, x+rx, y+ry)
        v, u = np.mgrid[-ry:ry, -rx:rx]
        intensity = np.maximum(0, 1 - (u/rx)**2 - (v/ry)**2)**3
        pixels = np.asarray(self.im.crop(box)) + intensity[..., None] * light
        self.im.paste(Image.fromarray(np.minimum(pixels, 255).astype("uint8")), box)

    def rect(self, x, y, w, h, color):
        self.ink.rectangle((x, y, x+w-1, y+h-1), color)

    def bank(self, base, size, colors):
        # Layered sunlit cumulus with cooler hollows under each billow.
        for x in range(-size, self.w+size, size):
            y = base + self.r(-size//3, size//3)
            puffs = [(x+self.r(-size, size), y+self.r(0, size//2), self.r(size//4, size))
                     for _ in range(10)]
            for j, c in enumerate(colors):
                for u, v, r in puffs:
                    top = v + j * max(2, size//7)
                    self.ink.ellipse((u-r, top-r*.56, u+r, top+r*.56), c)
                    self.rect(u-r, top, r*2+1, self.h, c)
            for _ in range(size):
                self.rect(x+self.r(-size, size), y+self.r(0, size), self.r(2, 14), 1,
                          self.rng.choice(colors))

    def observatory(self, x, base, r, h):
        y = base-h
        self.rect(x-r, y, 2*r+1, h, "#98a8eb")
        self.rect(x-r, y, r+1, h, "#ffe8cd")
        for u in range(x-r+2, x+r, 5):
            self.rect(u-1, y+4, 4, h-4, LILAC)
            self.rect(u, y+6, 3, h-6, BLUE)
            self.rect(u+1, y+8, 1, h-9, "#403d90")
            self.rect(u-1, y+3, 1, h-3, WHITE)
            self.rect(u, y+h-7, 2, 5, GOLD)
        for k, color in [(0, OCHRE), (1, GOLD), (3, CREAM)]:
            self.ink.pieslice((x-r+k, y-r, x+r-k, y+r), 180, 360, color)
        for delta in [-.8, -.4, 0, .4, .8]:
            self.ink.line([(x+delta*r*sin(i*pi/20), y-r*cos(i*pi/20)) for i in range(11)],
                          OCHRE if delta > 0 else WHITE)
        self.rect(x, y-r-8, 1, 10, GOLD)
        self.rect(x-1, y-r-5, 3, 3, CREAM)
        for v in [y, base-5]:
            for i, c in enumerate((WHITE, GOLD, OCHRE, CREAM, BLUE)):
                self.rect(x-r-2, v+i, 2*r+5, 1, c)
        if r >= 11:
            self.ink.ellipse((x-5, y+9, x+5, y+19), INK, GOLD, 2)
            self.rect(x-2, y+14, 5, 1, WHITE)
            self.rect(x, y+11, 1, 7, WHITE)
        self.glow(x, y-r-5, 14, 16, (54, 46, 34))

    def island(self, x, y, r):
        d = self.ink
        # The underside breaks into columns with a rim of sun-facing facets.
        for u in range(-r, r, 4):
            h = int((r-abs(u))*.7) + self.r(3, 15)
            d.polygon([(x+u-6, y), (x+u+6, y), (x+u, y+h)], "#34387c")
            d.line([(x+u-5, y), (x+u-1, y+h)], BLUE, 2)
            if self.r(0, 4) == 1:
                self.rect(x+u, y+h+7, 2, 4, LILAC)
        for i in range(r//3):
            u = x+self.r(-r+4, r-4)
            self.observatory(u, y, self.r(3, 6), self.r(12, r//2+9))
        if r > 40:
            for side in (-1, 1):
                self.observatory(x+side*int(r*.65), y, 8, 45)
                self.observatory(x+side*int(r*.38), y, 10, 29)
                u = x+side*int(r*.65)
                self.rect(u, y-78, 1, 20, GOLD)
                d.polygon([(u, y-77), (u+16, y-74), (u+9, y-71), (u+14, y-68),
                           (u, y-69)], "#eb5987")
            self.observatory(x, y, 17, 68)
            d.ellipse((x-11, y-102, x+11, y-96), outline=GOLD, width=2)
            self.glow(x, y-96, 42, 48, (105, 73, 42))
        for i, c in enumerate((WHITE, CREAM, GOLD, OCHRE, LILAC)):
            self.rect(x-r+i, y+i-3, 2*(r-i), 1, c)
        for _ in range(r*2):
            u, h = self.r(-r, r), self.r(1, r//4)
            self.rect(x+u, y+1, 2, h, self.rng.choice(("#235b85", "#1a9c92", "#69e1ab")))
            self.rect(x+u, y, 2, 2, self.rng.choice((WHITE, GOLD, "#76efa7")))
        for side in (-1, 1):
            u = x+side*(r//2)
            for k in range(-5, 6):
                self.rect(u+k, y-5, 1, r+self.r(3, 26), self.rng.choice((AQUA, WHITE, "#5dcaff")))
            self.rect(u-5, y-6, 11, 3, WHITE)
            self.glow(u, y, 24, 35, (66, 88, 63))

    def heaven(self):
        w, h = self.w, self.h
        cx, cy = w//2, int(h*.32)
        self.gradient({0: "#517beb", cy//2: "#324abe", cy: "#3868d3",
                       int(h*.63): "#69d5ff", int(h*.81): "#ffcbbd", h: MIST})
        self.glow(cx, cy, w//2, h//2, (51, 35, 57))
        # Sunburst, orbits and the little points of a celestial compass.
        rays = ImageDraw.Draw(self.im, "RGBA")
        for a in range(72):
            angle = a*pi/36
            rays.polygon([(cx, cy)] + [(cx+cos(angle+b)*w, cy+sin(angle+b)*w)
                             for b in (-.009, .009)], "#ffffff1a")
        # A separate square dial keeps the orbits circular at every aspect ratio.
        if not self.mobile:
            dial = Panel(False, 286, 0)
            dial.im = Image.new("RGBA", (286, 286))
            dial.ink = ImageDraw.Draw(dial.im)
            for radius in (49, 56, 83, 87, 136):
                dial.ink.ellipse((143-radius,143-radius,143+radius,143+radius),outline="#9ddbff")
                for j in range(12):
                    x = 143+round(radius*cos(j*pi/6))
                    y = 143+round(radius*sin(j*pi/6))
                    dial.ink.polygon([(x-2,y),(x,y-4),(x+2,y),(x,y+4)],CREAM)
            dial.save("dial")
        for _ in range(w//2):
            x, y = self.r(0, w), self.r(0, int(h*.72))
            self.rect(x, y, 1, 1, WHITE)
            if self.r(0, 12) == 0:
                self.rect(x-2, y, 5, 1, WHITE)
                self.rect(x, y-3, 1, 7, CREAM)
                self.glow(x, y, 11, 11, (85, 86, 33))
        # Distant floating gardens sit above the layer of near palaces.
        for x, y in [(.29,.26), (.71,.22), (.34,.58), (.81,.57)]:
            self.island(int(w*x), int(h*y), 22)
        self.bank(int(.65*h), 34, [WHITE, CREAM, "#f7b7cc", "#a08ce2", "#736ad2"])
        self.bank(int(.74*h), 47, [WHITE, "#ffebdb", "#f7ccea", "#a7afff", "#85b8f4"])
        self.bank(int(.88*h), 54, [CREAM, WHITE, "#ffd7ce", "#c6ccfb", MIST])
        self.rect(0, h-9, w, 9, MIST)
        self.save("firmament")
        self.im = Image.new("RGBA", (w, h))
        self.ink = ImageDraw.Draw(self.im)
        for x, y in [(int(.12*w), int(.49*h)), (w-int(.12*w), int(.43*h))]:
            self.island(x, y, 51 if self.mobile else 68)
        self.save("palaces")


    def fir(self, x, y, h, shade, tip):
        self.rect(x-1, y-h, 2, h, shade)
        for k in range(2, 10):
            v = y-h + k*h//11
            radius = k*h//40
            for side in (-1, 1):
                u = x + side*(radius+self.r(0, 3))
                self.ink.polygon([(x, v-h//5), (u, v+1), (x, v-h//18)], shade)
                self.ink.line([(x, v-h//6), (u, v)], tip if side == 1 else shade)
                self.rect(u, v, 2, 2, shade)

    def mill(self, x, y):
        d = self.ink
        d.polygon([(x-6,y), (x+6,y), (x+11,y+38), (x-11,y+38)], CREAM)
        d.polygon([(x+3,y), (x+6,y), (x+11,y+38), (x+5,y+38)], OCHRE)
        for v in range(10, 39, 8):
            self.rect(x-6-v//10,y+v,13+v//5,2,"#963e28")
            self.rect(x-2,y+v-6,4,5,INK)
            self.rect(x-1,y+v-5,2,3,GOLD)
        d.polygon([(x-10,y+2), (x,y-12), (x+10,y+2)], "#ab3441", INK)
        d.line([(x-9,y), (x,y-12), (x+2,y-9)], "#ff9f4b", 2)
        self.rect(x-14,y+27,29,3,INK)
        self.rect(x-14,y+27,29,1,CREAM)
        self.rect(x-3,y+32,6,6,INK)

    def earth(self):
        w, h, d = self.w, self.h, self.ink
        self.gradient({0:MIST, h//5:"#ffebba", h//2:"#659abc", h:PINE})
        for _ in range(w//3):
            x, y = self.r(0,w), self.r(10,h//7)
            self.rect(x,y,self.r(2,29),1,self.rng.choice(("#b2e3ff","#ffefec")))
        # Blue ranges. Each peak has separate snow fields and shaded scree.
        for layer, colors in enumerate([("#aec2e9","#8da5da","#dfebff"),
                                        ("#7b9cc9","#506aa4","#afcdea"),
                                        ("#3f7798","#315284","#76afd3")]):
            for x in range(-30,w+100,68):
                y = self.r(20,65)+layer*36
                summit = (x,y)
                for k in range(-100,100,10):
                    u = x+k
                    foot = (u, y+119)
                    snow = self.r(15,46)
                    d.polygon([summit, foot, (u+14,y+119)], colors[int(k<0)])
                    d.line([summit, (u,y+self.r(90,119))], colors[2 if k>0 else 0])
                    d.polygon([summit, (x+k*snow//119,y+snow),
                               (x+(k+20)*23//119,y+23)], WHITE if k>=0 else colors[2])
        for row, color in enumerate(("#447f99","#22688a","#155370")):
            for x in range(0,w,3):
                y = int(h*.4) + row*18 + round(14*sin(x/44+row))
                self.rect(x,y,3,h,color)
                self.fir(x,y+3,self.r(8,27),color,color)
        lake = int(h*.51)
        self.rect(0,lake,w,h,"#25abbe")
        for _ in range(w*2):
            self.rect(self.r(0,w),lake+self.r(1,h//6),self.r(1,16),1,
                      self.rng.choice(("#64e8dc","#d2ffe3","#1782a7")))
        for side in (-1,1):
            x = int(w*.072) if side < 0 else w-int(w*.072)
            y = (104 if side < 0 else 118) if self.mobile else int(h*(.405 if side < 0 else .485))
            self.mill(x,y)
            for i in range(-57,58):
                v = y+38+i*i//(31 if self.mobile else 122)
                self.rect(x+i,v,1,h,"#154c53")
                if self.mobile:
                    self.rect(x+i,v,1,self.r(28,92),self.rng.choice(("#194663","#246261","#20756a")))
                    self.rect(x+i,v+self.r(21,62),1,16,"#1b4e56")
                self.rect(x+i,v,1,self.r(5,22),"#358146")
                self.rect(x+i,v,1,self.r(1,6),"#a8dc52")
                if self.r(0,4)==0:
                    self.rect(x+i,v-2,2,2,self.rng.choice((GOLD,WHITE,"#f78482")))
        for row, (shade, tip) in enumerate([("#237c73","#65b985"),("#145e62","#54a363"),
                                            ("#103f52","#178365"),(PINE,"#1b6661")]):
            for x in range(-6,w+10,5):
                y = int(h*(.67+.1*row)+11*sin(x/30+row))
                self.rect(x,y,5,h,shade)
                self.fir(x,y+6,self.r(20,51+row*14),shade,tip)
        self.rect(0,h-10,w,10,PINE)
        self.save("valley")

    def gem(self, x, y, size, dx, hot):
        colors = (["#891a49","#e14543","#ff8c34","#fff997"] if hot else
                  ["#34258b","#7960e5","#d796ff","#fcf6ff"])
        a, b = size//5, size//3
        point, base = (x+dx,y-size), (x,y)
        left, right = (x+dx-a,y-size+b), (x+dx+a,y-size+b)
        spine = (x+dx//2,y-size+b+2)
        d = self.ink
        d.polygon([base,(x-a,y-3),left,point,right,(x+a,y-1)],colors[0])
        d.polygon([base,left,point,spine],colors[1])
        d.polygon([base,spine,right,(x+a,y-3)],colors[2])
        d.polygon([point,left,spine],colors[3])
        d.line([point,right,base],colors[3])
        self.glow(*point,24,29,(120,53,21) if hot else (74,41,108))

    def depths(self):
        w, h, d = self.w, self.h, self.ink
        self.gradient({0:"#245379",h//6:"#44367a",h//3:"#221d4e",h//2:"#722043",
                       int(.73*h):"#de3722",int(.89*h):FLAME,h:"#35102a"})
        # Columns in the haze. Fiery fissures leak between the pillars.
        for _ in range(w//8):
            x,y = self.r(0,w), self.r(h//8,h//2)
            r = self.r(8,45)
            d.polygon([(x,y),(x-r,y+90),(x-r,h),(x+r,h),(x+r,y+90)],"#392153")
            d.line([(x,y),(x+r,y+90),(x+r,h)],"#823152",2)
            for k in range(8):
                self.rect(x+self.r(-r,r),y+self.r(93,200),2,self.r(5,69),WINE)
        for i in range(w//10):
            x = self.r(0,w)
            y = self.r(h//2,int(h*.8))
            r = self.r(5,34)
            d.polygon([(x-r,y+80),(x,y),(x+r,y+60),(x+r,h),(x-r,h)],"#33112e")
            d.line([(x-r,y+80),(x,y),(x+r,y+60)],LAVA,2)
            self.rect(x+r-2,y+60,3,h,FLAME)
        # Fracture the spires into lit faces, seams and stepping basalt shelves.
        for _ in range(w*2):
            x = self.r(0,w-1)
            y = self.r(int(.32*h),int(.88*h))
            color = self.im.getpixel((x,y))
            if color not in ((51,17,46),(57,33,83)):
                continue
            c = self.rng.choice(("#251336","#562044","#84283d") if y>h*.55
                                else ("#462457","#532d63","#301d49"))
            size = self.r(3,19)
            d.polygon([(x,y),(x+size//3,y+size),(x-2,y+size*2)],c)
            self.rect(x,y,2,2,WINE)
        for x in range(0,w,3):
            y = int(.88*h + 9*sin(x/24)+7*sin(x/11))
            self.rect(x,y,3,h,LAVA)
            self.rect(x,y,3,self.r(2,11),GOLD)
            self.rect(x,y+self.r(6,23),3,h,"#35102a")
        for _ in range(w//6):
            x = self.r(0,w)
            y = self.r(int(.67*h),int(.88*h))
            self.glow(x,y,29,58,(60,21,1))
        # Near cliffs, hanging iron chains, ore shelves and molten cascades.
        for sign in (-1,1):
            edge = 0 if sign==1 else w-1
            for v in range(0,h,6):
                r = int(w*(.044+.022*sin(v/25)))+self.r(0,12)
                x = edge+sign*r
                color = WINE if v>h//2 else "#3f3065"
                d.polygon([(edge,v-14),(x,v),(x-sign*9,v+27),(edge,v+51)],BASALT)
                d.line([(edge,v-14),(x,v),(x-sign*9,v+27)],color,2)
                self.rect(x-sign*6,v+3,3,3,color)
            x = edge+sign*int((.027 if self.mobile else .082)*w)
            for y in range(0,int(h*.29),7):
                d.rounded_rectangle((x-3,y,x+3,y+9),2,outline=BASALT,width=3)
                d.line([(x-2,y+6),(x-2,y+2),(x,y+1)],"#ab99cc")
            y = int(h*.29)
            self.rect(x-7,y,15,20,BASALT)
            self.rect(x-5,y+3,11,13,FLAME)
            self.rect(x-3,y+5,7,10,CREAM)
            self.rect(x,y,1,18,OCHRE)
            self.glow(x,y+10,51,63,(166,72,17))
            for pct in (.42,.58,.82):
                y = int(pct*h)
                x = edge+sign*int(w*(.036 if self.mobile else .069))
                for i in range(-2,3):
                    self.gem(x+i*7,y,self.r(17,44),i*6,pct>.5)
                d.polygon([(edge,y-8),(x+sign*26,y),(edge,y+50)],BASALT)
                d.line([(edge,y-8),(x+sign*26,y)],LAVA if pct>.5 else LILAC,2)
            x = edge+sign*int((.024 if self.mobile else .05)*w)
            for i in range(-6,7):
                self.rect(x+i,int(.595*h),1,int(.24*h)+self.r(2,20),
                          self.rng.choice((GOLD,LAVA,FLAME)))
            self.glow(x,int(.73*h),34,114,(125,43,9))
        # A trestle along the ceiling, with braces, timber grain and bolts.
        rail = int(.13*h)
        # Arches behind the track recede into mist with warm pinpoints of light.
        for x in range(0,w+100,92):
            d.arc((x-48,20,x+48,rail+20),180,360,"#1a2048",5)
            self.rect(x-48,(rail+40)//2,6,rail//2-20,"#171734")
            self.rect(x-43,(rail+40)//2,1,rail//2-20,"#844865")
            self.rect(x-3,21,7,7,"#100e27")
            self.rect(x-1,22,3,5,GOLD)
            self.glow(x,25,29,25,(132,57,15))
        for x in range(0,w+36,36):
            d.line([(x,rail),(x,rail+39),(x+36,rail)],BASALT,5)
            d.line([(x+2,rail),(x+2,rail+33),(x+34,rail+1)],"#84516a")
            self.rect(x,rail+32,2,2,GOLD)
        for i,c in enumerate((LILAC,INK,BASALT,"#a36660","#663650",BASALT)):
            self.rect(0,rail+i,w,1,c)
        for x in range(0,w,9):
            self.rect(x,rail+3,2,2,CREAM)
        for x in range(0,w,2):
            y = self.r(9,20)
            self.rect(x,0,2,y,"#41233a")
            self.rect(x,0,2,y//2,"#70403d")
            self.rect(x,0,2,4,"#1a1229")
            if self.r(0,6)==0:
                u = x+self.r(-11,11)
                d.line([(x,y-4),(u,y+9),(u+3,y+self.r(12,21))],"#97514a",2)
        self.rect(0,h-13,w,13,"#35102a")
        # Keep the railway independent of the number of game rows below.
        split = rail + 40
        panel = self.im
        self.im = panel.crop((0,0,w,split))
        self.save("rail")
        self.im = panel.crop((0,split,w,h))
        self.save("depths")


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for portrait in (False, True):
        Panel(portrait, 550 if portrait else 400, 737).heaven()
        Panel(portrait, 500 if portrait else 370, 141).earth()
        Panel(portrait, 800 if portrait else 500, 94).depths()
