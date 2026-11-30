// Pixelové ikony úvodní stránky. Každá je mřížka znaků; znak = barva z PALETTE, "." = průhledné.
// Kolem vyplněných buněk se automaticky doplní tmavý obrys, vykresluje se jako SVG s crispEdges.
// `swap` přebarví znaky (např. { s: "P" } udělá ze stříbrného gamepadu fialový).

const PALETTE: Record<string, string> = {
  k: "#1a1033", d: "#2b2b38", w: "#ffffff", c: "#fff3d6", y: "#ffd23f", Y: "#e8a21c", o: "#ff9a1f",
  r: "#e8424a", b: "#3a7bff", l: "#8fd0ff", g: "#4cc35a", G: "#2a8a3a", p: "#9b6bff", P: "#c9b0ff",
  n: "#8a5a2b", s: "#d8dcec", S: "#7d84a3",
};

function gear(): string[] {
  const rows: string[] = [];
  for (let y = 0; y < 12; y++) {
    let row = "";
    for (let x = 0; x < 12; x++) {
      const dx = x - 5.5, dy = y - 5.5;
      const r = Math.hypot(dx, dy);
      const a = (Math.atan2(dy, dx) + Math.PI) / (Math.PI / 4);
      const tooth = a - Math.floor(a) < 0.5;
      row += r < 1.9 ? "." : r < 2.8 ? "S" : r < 4.2 ? "s" : r < 5.9 && tooth ? "s" : ".";
    }
    rows.push(row);
  }
  return rows;
}

export const GLYPHS = {
  math: ["kkkkk..kkkkk", "kbwbk..kbbbk", "kwwwk..kwwwk", "kbwbk..kbbbk", "kkkkk..kkkkk", "............", "............", "kkkkk..kkkkk", "kwbwk..kwwwk", "kbwbk..kbbbk", "kwbwk..kwwwk", "kkkkk..kkkkk"],
  quill: ["........yyy.", ".......yyyo.", "......yyyyo.", ".....yyyyo..", "....yyyyo...", "...yyyyo....", "..yyyyo.....", "..yyyo......", ".yyo........", ".yy.........", "nn..........", "n..........."],
  ukflag: ["............", "kkkkkkkkkkkk", "kwbbwrrwbbwk", "kbwbwrrwbwbk", "kwwwwrrwwwwk", "krrrrrrrrrrk", "krrrrrrrrrrk", "kwwwwrrwwwwk", "kbwbwrrwbwbk", "kwbbwrrwbbwk", "kkkkkkkkkkkk", "............"],
  leaf: ["........gggg", "......gggggg", ".....gggGggg", "....gggGgggg", "...gggGgggg.", "..gggGgggg..", "..ggGgggg...", ".ggGgggg....", ".gGgggg.....", ".G..........", "G...........", "............"],
  crown: ["............", "............", "y....y....y.", "yy..yyy..yy.", "yyyyyyyyyyy.", "yyyyyyyyyyy.", "yyryyyyyryy.", "yyyyyyyyyyy.", "ooooooooooo.", "............", "............", "............"],
  gear: gear(),
  globe: ["....bbbb....", "..bbggbbbb..", ".bgggggbbbb.", ".bggggbbbgb.", "bbbgggbbggbb", "bbbbggbbgggb", "bbbbbbbbgggb", "bbbbbbbbbggb", ".bbbggbbbbb.", ".bbbgggbbbb.", "..bbbgbbbb..", "....bbbb...."],
  flask: ["....wwww....", ".....ww.....", ".....ww.....", ".....ww.....", "....wwww....", "...wwwwww...", "..wppppppw..", ".wppPpppppw.", ".wpppppPppw.", ".wppppppppw.", "..wwwwwwww..", "............"],
  book: [".bbbb..bbbb.", "bwwwwbbwwwwb", "bwSSwbbwSSwb", "bwwwwbbwwwwb", "bwSSwbbwSSwb", "bwwwwbbwwwwb", "bwSSwbbwSSwb", "bwwwwbbwwwwb", "bbbbbbbbbbbb", "....bbbb...."],
  deflag: ["dddddddddddd", "dddddddddddd", "dddddddddddd", "rrrrrrrrrrrr", "rrrrrrrrrrrr", "rrrrrrrrrrrr", "yyyyyyyyyyyy", "yyyyyyyyyyyy", "yyyyyyyyyyyy"],
  note: ["....pppppppp", "....pppppppp", "....p......p", "....p......p", "....p......p", "....p......p", "..ppp....ppp", ".pppp...pppp", ".pppp...pppp", "..pp.....pp."],
  bolt: ["......yyy.", ".....yyy..", "....yyy...", "...yyyyyy.", ".....yyy..", "....yyy...", "...yy.....", "..y......."],
  gamepad: [".ssssssssss.", "ssssssssssss", "ssdsssssrsss", "sdddsssrsbss", "ssdsssssgsss", "ssssssssssss", "sss......sss", ".s........s."],
  trophy: [".yyyyyyyy.", "yyyyyyyyyy", "y.ycyyyy.y", "y.ycyyyy.y", ".yyyyyyyy.", "..yyyyyy..", "....yy....", "....yy....", "...oooo...", "..oooooo.."],
  people: [".....pp.....", "....pppp....", ".pp.pppp.pp.", "pppp.pp.pppp", ".pp......pp.", "...pppppp...", "pp.pppppp.pp", "pppppppppppp", "pppppppppppp"],
  flame: [".....r....", "....rr....", "....rro...", "...rroo.r.", "..rrooorr.", "..roooyor.", ".rrooyyorr", ".rooyyyyor", ".rooyyyyor", "..rooyyor.", "...rrrrr.."],
  gem: ["..llllll..", ".lbllllbl.", "lbbllllbbl", ".bbbllbbb.", "..bbbbbb..", "...bbbb...", "....bb...."],
  lamp: [".........y..", "....yy..yy..", "...yyyy.y...", "yyyyyyyyy...", ".yyyyyyyy...", "..oooooo....", "...oooo.....", "..oooooo...."],
  question: ["oooooooooooo", "oyyyyyyyyyyo", "oyyykkkkyyyo", "oyykkyykkyyo", "oyyyyyykkyyo", "oyyyyykkyyyo", "oyyyykkyyyyo", "oyyyyyyyyyyo", "oyyyykkyyyyo", "oyyyyyyyyyyo", "oooooooooooo"],
  emblem: ["..nnnnnn..nnnnnn..", ".ncccccccncccccccn", ".ncSSSSccncSSSSccn", ".ncccccccncccccccn", ".ncSSSSScncSSSSScn", ".ncccccccncccccccn", ".ncSSSSccncSSSSccn", ".ncccccccncccccccn", "nyyyyyyyyyyyyyyyyn", "noooooooooooooooon", ".nnnnnnnnnnnnnnnn."],
} as const;

export type GlyphName = keyof typeof GLYPHS;

export function PixelGlyph({ name, size = 32, swap, className, title }: { name: GlyphName; size?: number; swap?: Record<string, string>; className?: string; title?: string }) {
  const rows = GLYPHS[name] as readonly string[];
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const at = (x: number, y: number) => (y >= 0 && y < h && x >= 0 && x < rows[y].length ? rows[y][x] : ".");
  const rects: { x: number; y: number; c: string }[] = [];
  for (let y = -1; y <= h; y++) {
    for (let x = -1; x <= w; x++) {
      const ch = at(x, y);
      if (ch !== ".") {
        const key = swap?.[ch] ?? ch;
        rects.push({ x, y, c: PALETTE[key] ?? key });
      } else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy) !== ".")) {
        rects.push({ x, y, c: PALETTE.k });
      }
    }
  }
  const vw = w + 2, vh = h + 2;
  return (
    <svg
      className={className}
      width={size}
      height={(size * vh) / vw}
      viewBox={`-1 -1 ${vw} ${vh}`}
      shapeRendering="crispEdges"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {rects.map((r) => <rect key={`${r.x}:${r.y}`} x={r.x} y={r.y} width={1} height={1} fill={r.c} />)}
    </svg>
  );
}
