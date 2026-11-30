// Pixel-art „samolepky“ pro dětský dashboard (16bitový fantasy styl).
// Každý sprite je mřížka 16 × 16 znaků + paleta. Helper kolem všech
// vyplněných pixelů automaticky přidá 1px tmavý obrys (#1a1230), mřížku
// rozšíří na 18 × 18 a sloučí vodorovné běhy stejné barvy do jedné cesty
// na barvu, takže DOM zůstává malý. Čisté SVG, bez stavu.

type Pal = Record<string, string>;

export type DashSpriteKind =
  | "home"
  | "book"
  | "gamepad"
  | "trophy"
  | "paw"
  | "chest"
  | "star"
  | "friends"
  | "shop"
  | "coin"
  | "gem"
  | "flame"
  | "crown"
  | "scroll"
  | "target"
  | "chart"
  | "check"
  | "bolt"
  | "heart"
  | "clock"
  | "menu"
  | "close"
  | "arrow";

const INK = "#1a1230";

// sdílené tóny
const GOLD = { H: "#ffe08b", Y: "#ffc933", D: "#c98a1a" };
const WOOD = { l: "#d99a5a", w: "#b5763c", W: "#7a4a22" };
const CREAM = { c: "#fff2d4", e: "#e6cf9e" };

const SPRITES: Record<DashSpriteKind, { rows: string[]; pal: Pal }> = {
  home: {
    rows: [
      ".......pff......",
      ".......pfff.....",
      ".......pY.......",
      ".......Rr.......",
      "......Rrrq......",
      ".....Rrrrqq.....",
      "..Rr.cssssS.Rr..",
      ".RrrqcsggsSRrrq.",
      ".cssScsggsScssS.",
      ".cssScssssScssS.",
      ".cdsScssssScsdS.",
      ".cssScssssScssS.",
      ".cssScsWWsScssS.",
      ".cssScWwwWScssS.",
      ".cssScWwwWScssS.",
      ".SSSSSWwwWSSSSS.",
    ],
    pal: {
      p: "#e0cda4",
      f: "#ffc933",
      Y: "#ffc933",
      R: "#ffb59c",
      r: "#ff8a6b",
      q: "#d0573f",
      c: "#fff2d4",
      s: "#e0cda4",
      S: "#b39a72",
      g: "#ffe08b",
      d: "#5a4a7a",
      W: "#7a4a22",
      w: "#b5763c",
    },
  },
  book: {
    rows: [
      "................",
      "................",
      "................",
      "..ccccceeccccc..",
      ".cccccceecccccc.",
      ".cttttceecttttc.",
      ".cccccceeccyccc.",
      ".cttttceecyyycc.",
      ".cccccceeccyccc.",
      ".ctttcceecttttc.",
      ".cccccceecccccc.",
      "vcccccceeccccccv",
      "vVVVVVVddVVVVVVv",
      "..WWWWWddWWWWW..",
      "................",
      "................",
    ],
    pal: { c: "#fff2d4", e: "#e6cf9e", t: "#a48a9a", y: "#a98bff", v: "#a98bff", V: "#6b4fd8", W: "#4a3399", d: "#4a3399" },
  },
  gamepad: {
    rows: [
      "................",
      "................",
      "................",
      "................",
      "..hhhhhhhhhhhh..",
      ".hvvvvvvvvvvvvV.",
      ".hvvcvvvvvvrvvV.",
      ".hvcccvddvmvyvV.",
      ".hvvcvvvvvvbvvV.",
      ".hvvvvVVVVvvvvV.",
      ".hvvvV....hvvvV.",
      ".VVVV......VVVV.",
      "..VV........VV..",
      "................",
      "................",
      "................",
    ],
    pal: {
      h: "#c9b6ff",
      v: "#a98bff",
      V: "#6b4fd8",
      d: "#4a3399",
      c: "#fff2d4",
      r: "#ff8a6b",
      m: "#7ee0b0",
      y: "#ffc933",
      b: "#8fd0ff",
    },
  },
  trophy: {
    rows: [
      "................",
      "...HHHHHHHHHH...",
      ".YYHHYYYYYYYDYY.",
      "Y..HYYcYYYYYD..D",
      "Y..HYYYYYYYYD..D",
      ".Y.HYYYYYYYYD.D.",
      "..YYHYYYYYYDDD..",
      "....HYYYYYYD....",
      ".....HYYYYD.....",
      ".......YD.......",
      ".......YD.......",
      ".....HYYYYD.....",
      "....lwwwwwwW....",
      "....WWWWWWWW....",
      "................",
      "................",
    ],
    pal: { ...GOLD, c: "#fff2d4", ...WOOD },
  },
  paw: {
    rows: [
      "................",
      "....Ppp..Ppp....",
      "....Ppq..Ppq....",
      "....ppq..ppq....",
      ".Pp..qq..qq..Pp.",
      ".Ppq........Ppq.",
      ".ppq........ppq.",
      "..qq..Pppp..qq..",
      "....Pppppppq....",
      "...Pppppppppq...",
      "..Pppppppppppq..",
      "..ppppppppppqq..",
      "..pppppppppqqq..",
      "...qqqqqqqqqq...",
      "....qqq..qqq....",
      "................",
    ],
    pal: { P: "#ffd0e3", p: "#ff9ec4", q: "#d9628f" },
  },
  chest: {
    rows: [
      "................",
      "................",
      "................",
      "...llllllllll...",
      "..lwYwwwwwwYwW..",
      ".lwwYwwwwwwYwwW.",
      ".lwwYwwwwwwYwwW.",
      ".WWWWWHYYDWWWWW.",
      ".lwYwwHkYDwwYwW.",
      ".lwYwwYkYDwwYwW.",
      ".lwYwwDDDDwwYwW.",
      ".lwYwwwwwwwwYwW.",
      ".WWDWWWWWWWWDWW.",
      "................",
      "................",
      "................",
    ],
    pal: { ...WOOD, ...GOLD, k: "#3a2410" },
  },
  star: {
    rows: [
      "................",
      ".......HY.......",
      "......HHYD......",
      "......HYYD......",
      ".....HHYYYD.....",
      ".HHHHHcYYYYDDDD.",
      "..HHYYYYYYYYYD..",
      "...HYYYYYYYYD...",
      "....YYYYYYYD....",
      "....HYYYYYYD....",
      "...HYYYYYYYYD...",
      "...HYYD..HYYD...",
      "..HYD......HYD..",
      "..DD........DD..",
      "................",
      "................",
    ],
    pal: { ...GOLD, c: "#fff2d4" },
  },
  friends: {
    rows: [
      "................",
      "................",
      "..bbbb....yyyy..",
      ".bbbbbb..yyyyyy.",
      ".bssssb.yyssssyy",
      ".skssks.ysksskSy",
      ".rssssr.yrssssry",
      ".ssrrsS..ssrrsS.",
      "..SSSS....SSSS..",
      "..BBBB....mmmm..",
      ".BBBBBB..mmmmmm.",
      "BBBBBBBQmmmmmmmM",
      "BBBBBBBQmmmmmmmM",
      "QQQQQQQQMMMMMMMM",
      "................",
      "................",
    ],
    pal: {
      b: "#7a4a22",
      y: "#ffc933",
      s: "#ffcf9e",
      S: "#e0a070",
      k: "#1a1230",
      r: "#ff8a6b",
      B: "#8fd0ff",
      Q: "#4f9ad8",
      m: "#7ee0b0",
      M: "#3fae7e",
    },
  },
  shop: {
    rows: [
      "................",
      "................",
      "..rccrrccrrccr..",
      ".rrccrrccrrccrr.",
      ".rrccrrccrrccrr.",
      ".qqeeqqeeqqeeqq.",
      "..W..........W..",
      "..W..........W..",
      "..W.HY.mM.rR.W..",
      "..W.YD.MM.RR.W..",
      ".llllllllllllll.",
      ".wwwwwwwwwwwwwW.",
      ".wwWwwwWwwwWwwW.",
      ".WWWWWWWWWWWWWW.",
      "................",
      "................",
    ],
    pal: {
      r: "#ff8a6b",
      q: "#d0573f",
      c: "#fff2d4",
      e: "#e6cf9e",
      ...WOOD,
      ...GOLD,
      m: "#7ee0b0",
      M: "#3fae7e",
      R: "#e0455a",
    },
  },
  coin: {
    rows: [
      "................",
      "................",
      "......HHHH......",
      "....HHYYYYDD....",
      "...HYYYYYYYYD...",
      "..HYYYYDHYYYYD..",
      "..HYYYYDHYYYYD..",
      "..HYYYYDHYYYYD..",
      "..HYYYYDHYYYYD..",
      "..HYYYYDHYYYYD..",
      "..HYYYYDHYYYYD..",
      "...DYYYYYYYYD...",
      "....DDYYYYDD....",
      "......DDDD......",
      "................",
      "................",
    ],
    pal: GOLD,
  },
  gem: {
    rows: [
      "................",
      "................",
      "................",
      "....chhhbbbv....",
      "...cchhhbbbbv...",
      "..chhhhhbbbbvv..",
      ".chhhhhhbbbbvvV.",
      "..hhbbbbbvvvVV..",
      "...hbbbbbvvVV...",
      "....hbbbvvVV....",
      ".....bbbvVV.....",
      "......bvVV......",
      ".......VV.......",
      "................",
      "................",
      "................",
    ],
    pal: { c: "#e8f6ff", h: "#8fd0ff", b: "#5a9cff", v: "#a98bff", V: "#6b4fd8" },
  },
  flame: {
    rows: [
      "................",
      ".......o........",
      "......oo........",
      "......oro.......",
      ".....orro...o...",
      "....orrro..oo...",
      "...orryrro.oro..",
      "...orryyrrorro..",
      "..orryyyyrrrro..",
      "..orryhhyyrrro..",
      "..orryhhhyyrro..",
      "..orryhwwhyrro..",
      "..orryhwwhyrro..",
      "...orryhhyrro...",
      "....oorrrroo....",
      "................",
    ],
    pal: { o: "#e8432e", r: "#ff8a6b", y: "#ffc933", h: "#ffe08b", w: "#fff2d4" },
  },
  crown: {
    rows: [
      "................",
      "................",
      "................",
      ".c.....cc.....c.",
      ".H.....HY.....D.",
      ".HY...HYYD...YD.",
      ".HYY.HYYYYD.YYD.",
      ".HYYYYYYYYYYYYD.",
      ".HYYYYYYYYYYYYD.",
      ".HHHHHHHHHHHHHD.",
      ".HYrrYYbbYYrrYD.",
      ".DDDDDDDDDDDDDD.",
      "................",
      "................",
      "................",
      "................",
    ],
    pal: { ...GOLD, c: "#fff2d4", r: "#ff5d7a", b: "#8fd0ff" },
  },
  scroll: {
    rows: [
      "................",
      "................",
      "..EccccccccccE..",
      "..EeeeeeeeeeeE..",
      "...ccccccccce...",
      "...cttttttcce...",
      "...ccccccccce...",
      "...cttttcccce...",
      "...ccccccccce...",
      "...cttttttcce...",
      "...ccccccRRce...",
      "...ccccccRRce...",
      "..EccccccccccE..",
      "..EeeeeeeeeeeE..",
      "................",
      "................",
    ],
    pal: { c: "#fff2d4", e: "#e6cf9e", E: "#b38a5a", t: "#a48a66", R: "#e0455a" },
  },
  target: {
    rows: [
      "................",
      ".......RR.......",
      "....RRRRRRRR....",
      "...RRRccccRRR...",
      "..RRRccccccRRR..",
      "..RRccRRRRccRQ..",
      "..RccRRYYRRceQ..",
      ".RRccRYYYYReeQQ.",
      ".RRccRYYYYReeQQ.",
      "..RccRRYYRReeQ..",
      "..RRccRRRReeRQ..",
      "..RRRcceeeeRQQ..",
      "...RRReeeeRQQ...",
      "....RQQQQQQQ....",
      ".......QQ.......",
      "................",
    ],
    pal: { R: "#ff5d5d", Q: "#c23a3a", c: "#fff2d4", e: "#e6cf9e", Y: "#ffc933" },
  },
  chart: {
    rows: [
      "................",
      "................",
      "...........HYYD.",
      "...........HYYD.",
      "...........HYYD.",
      "......bssS.HYYD.",
      "......bssS.HYYD.",
      "......bssS.HYYD.",
      ".ammM.bssS.HYYD.",
      ".ammM.bssS.HYYD.",
      ".ammM.bssS.HYYD.",
      ".ammM.bssS.HYYD.",
      ".ammM.bssS.HYYD.",
      ".cccccccccccccc.",
      "................",
      "................",
    ],
    pal: {
      a: "#c5f5dc",
      m: "#7ee0b0",
      M: "#3fae7e",
      b: "#d4eeff",
      s: "#8fd0ff",
      S: "#4f9ad8",
      ...GOLD,
      c: "#fff2d4",
    },
  },
  check: {
    rows: [
      "................",
      "................",
      "...cccccccccc...",
      "..ccccccccccce..",
      "..ccccccccgGce..",
      "..cccccccgGKce..",
      "..cgccccgGKcce..",
      "..cgGccgGKccce..",
      "..ccgGgGKcccce..",
      "..cccGGKccccce..",
      "..ccccKcccccce..",
      "..ccccccccccce..",
      "..eeeeeeeeeeee..",
      "...eeeeeeeeee...",
      "................",
      "................",
    ],
    pal: { ...CREAM, g: "#a8f0b8", G: "#3fbf6a", K: "#1f8a48" },
  },
  bolt: {
    rows: [
      "................",
      ".......HYYYYD...",
      "......HYYYYD....",
      ".....HYYYYD.....",
      "....HYYYYD......",
      "...HYYYYYYYYYD..",
      "...DDDDHYYYYD...",
      "......HYYYD.....",
      ".....HYYYD......",
      ".....HYYD.......",
      "....HYYD........",
      "....HYD.........",
      "...HD...........",
      "...D............",
      "................",
      "................",
    ],
    pal: GOLD,
  },
  heart: {
    rows: [
      "................",
      "................",
      "................",
      "..RRRR....RRRR..",
      ".RhhRRR..RRRRRD.",
      ".RhRRRRRRRRRRRD.",
      ".RRRRRRRRRRRRRD.",
      ".RRRRRRRRRRRRDD.",
      "..RRRRRRRRRRRD..",
      "...RRRRRRRRRD...",
      "....RRRRRRRD....",
      ".....RRRRRD.....",
      "......RRDD......",
      ".......DD.......",
      "................",
      "................",
    ],
    pal: { R: "#ff4d5e", h: "#ffc2cf", D: "#c22a45" },
  },
  clock: {
    rows: [
      "................",
      "................",
      "..llllllllllll..",
      "..WWWWWWWWWWWW..",
      "..WgbbbbbbbbgW..",
      "..W.gYYYYYYg.W..",
      "..W..gYYYYg..W..",
      "..W...gYYg...W..",
      "..W...gYbg...W..",
      "..W..gbYbbg..W..",
      "..W.gbbYbbbg.W..",
      "..WgbbbYYbbbgW..",
      "..WgbYYYYYYbgW..",
      "..llllllllllll..",
      "..WWWWWWWWWWWW..",
      "................",
    ],
    pal: { ...WOOD, g: "#e8f6ff", b: "#8fd0ff", Y: "#ffc933" },
  },
  menu: {
    rows: [
      "................",
      "................",
      "................",
      "..cccccccccccc..",
      "..eeeeeeeeeeee..",
      "................",
      "................",
      "..cccccccccccc..",
      "..eeeeeeeeeeee..",
      "................",
      "................",
      "..cccccccccccc..",
      "..eeeeeeeeeeee..",
      "................",
      "................",
      "................",
    ],
    pal: CREAM,
  },
  close: {
    rows: [
      "................",
      "................",
      "................",
      "..cc........cc..",
      "..ccc......ccc..",
      "...ccc....ccc...",
      "....ccc..ccc....",
      ".....cccccc.....",
      ".....eccccc.....",
      "....ccc..ccc....",
      "...ccc....ece...",
      "..ccc......ece..",
      "..cc........ee..",
      "................",
      "................",
      "................",
    ],
    pal: CREAM,
  },
  arrow: {
    rows: [
      "................",
      "................",
      ".....cc.........",
      ".....ccc........",
      "......ccc.......",
      ".......ccc......",
      "........ccc.....",
      ".........ccc....",
      ".........cce....",
      "........cce.....",
      ".......cce......",
      "......cce.......",
      ".....cce........",
      ".....ee.........",
      "................",
      "................",
    ],
    pal: CREAM,
  },
};

const SIZE = 18;

// 16×16 → 18×18 s obrysem, výsledek jako jedna cesta na barvu
function build(rows: string[], pal: Pal): [string, string][] {
  const grid: (string | null)[][] = Array.from({ length: SIZE }, () => Array<string | null>(SIZE).fill(null));
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const col = pal[row[x]];
      if (col) grid[y + 1][x + 1] = col;
    }
  });
  const filled = grid.map((r) => r.map((c) => c !== null));
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (filled[y][x]) continue;
      let near = false;
      for (let dy = -1; dy <= 1 && !near; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if ((dx === 0) === (dy === 0)) continue; // jen 4-okolí
          const ny = y + dy;
          const nx = x + dx;
          if (ny >= 0 && ny < SIZE && nx >= 0 && nx < SIZE && filled[ny][nx]) {
            near = true;
            break;
          }
        }
      }
      if (near) grid[y][x] = INK;
    }
  }
  const paths = new Map<string, string>();
  grid.forEach((row, y) => {
    for (let x = 0; x < SIZE; ) {
      const col = row[x];
      if (!col) {
        x++;
        continue;
      }
      let e = x;
      while (e + 1 < SIZE && row[e + 1] === col) e++;
      const len = e - x + 1;
      paths.set(col, (paths.get(col) ?? "") + `M${x} ${y}h${len}v1h-${len}z`);
      x = e + 1;
    }
  });
  // obrys kreslíme první
  return [...paths].sort(([a], [b]) => (a === INK ? -1 : b === INK ? 1 : 0));
}

const CACHE = new Map<DashSpriteKind, [string, string][]>();

function pathsFor(kind: DashSpriteKind) {
  let p = CACHE.get(kind);
  if (!p) {
    const s = SPRITES[kind];
    p = build(s.rows, s.pal);
    CACHE.set(kind, p);
  }
  return p;
}

export function DashSprite({ kind, size = 32, className, title }: { kind: DashSpriteKind; size?: number; className?: string; title?: string }) {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true as const };
  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className={className}
      focusable="false"
      {...a11y}
    >
      {pathsFor(kind).map(([col, d]) => (
        <path key={col} d={d} fill={col} />
      ))}
    </svg>
  );
}
