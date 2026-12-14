import type { BaseBerth } from "@/lib/idle/base-berths";

// One texel per physical pixel even on a 280px, 1× station. Light falls from
// top left: pearl alloy, tinted undersides, gold hatches, recessed blue glass.
const SIDE = 14;
const palette: Record<string, string> = {
  k: "#070e25", n: "#12203f", b: "#243b63", s: "#496992", a: "#80a5cf",
  w: "#f6ffff", i: "#c5e0fa", h: "#8bc4fd", d: "#3877be",
  c: "#40eaff", t: "#0aa6d2", m: "#55ffc1", f: "#109b84",
  p: "#c1acff", v: "#9364f9", r: "#553bab", g: "#ffda65", o: "#ef8b38",
};

const tiles = {
  pad: [
    "...kkkkkkkk...",
    ".kkassssssskk.",
    ".ksbnkkkkknbk.",
    "kanbnnnnnnbnbk",
    "ksbnnbbbbnnbbk",
    "ksknbnnnnbknbk",
    "ksknbnnnnbknbk",
    "kbknbnnnnbknbk",
    "kbknbnnnnbknbk",
    "kbbnnbbbbnnnbk",
    "kbnknnnnnnknbk",
    ".knbkkkkkkbnk.",
    ".kkbbbbbbbbkk.",
    "...kkkkkkkk...",
  ],
  // A small surveying bus with paired photovoltaic arrays and a dish.
  probe: [
    "......g.......",
    "......i.......",
    "....wwihhh....",
    ".....dttd.....",
    ".ggg..wi..ggg.",
    ".ogo.wccw.ogo.",
    ".gggwiwwihggg.",
    ".drdwtttdhdrd.",
    ".gggwiaaahggg.",
    ".ogo.ihhd.ogo.",
    ".ggg..bb..ggg.",
    ".....daah.....",
    "......cc......",
    "..............",
  ],
  // Delta wing shuttle with a single canopy and two separated engines.
  shuttle: [
    "......wi......",
    "......wh......",
    ".....wiih.....",
    ".....wccd.....",
    "....iwtbdh....",
    "....wwiihh....",
    "...iwhggdhh...",
    "..iwihgodihi..",
    ".iwwdhihdhihh.",
    ".whhdiihaahhd.",
    ".odbbihhabbbo.",
    "...hh.dd.hh...",
    "...cc....cc...",
    "..............",
  ],
  // Long-range explorer: split outriggers, violet armor, triple drive.
  explorer: [
    "......pp......",
    ".....pwwv.....",
    ".....pccv.....",
    "..i.piwtvd.i..",
    ".pv.vwiihv.vr.",
    ".pvwpwggipivr.",
    ".pvpvhgohvpvr.",
    ".pvriwiiihrrr.",
    ".vrrricctrrrv.",
    ".vprvwihavprv.",
    ".vpv.vppv.vrv.",
    ".rdr.rrrr.rdr.",
    "..c..hwwh..c..",
    "......cc......",
  ],
  // An outbound trajectory, not another ship occupying the berth.
  away: [
    "..............",
    "..............",
    "......ww......",
    ".....pwwp.....",
    "....pvvvvp....",
    "...pvv..vvp...",
    "......pp......",
    ".....pwwp.....",
    "....pvvvvp....",
    "...pvv..vvp...",
    "..............",
    "..............",
    "..............",
    "..............",
  ],
  // The return seal stays upright when a module rotates.
  seal: [
    ".kkkkkk.",
    "kmmmmmwk",
    "kmmmmkmk",
    "kmkmkmmk",
    "kmmkmmmk",
    "kfmmmmfk",
    ".kkkkkk.",
  ],
};

const index = Object.keys(tiles) as (keyof typeof tiles)[];
let atlas: HTMLCanvasElement | undefined;

// A single fixed-size atlas, independent of DPR, station population or time.
// No image downloads, per-frame gradients, shadow filters or per-ship caches.
function getAtlas(): HTMLCanvasElement {
  if (atlas) return atlas;
  const canvas = document.createElement("canvas");
  canvas.width = SIDE * index.length;
  canvas.height = SIDE;
  const g = canvas.getContext("2d")!;
  index.forEach((name, i) => {
    tiles[name].forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const color = palette[row[x]];
        if (color) {
          g.fillStyle = color;
          g.fillRect(i * SIDE + x, y, 1, 1);
        }
      }
    });
  });
  return (atlas = canvas);
}

const lamps = { empty: palette.a, construction: palette.g, ready: palette.c, away: palette.p, arrived: palette.m };

export function paintBaseBerth(
  ctx: CanvasRenderingContext2D,
  xPx: number, yPx: number, cellPx: number,
  berth: BaseBerth, time: number, reducedMotion: boolean,
): void {
  const { status, shipType, rot } = berth;
  // Dock centers are 0.8 cells apart. Keep every detail inside the cradle.
  const unit = Math.round(cellPx * 0.78) / SIDE;
  const phase = reducedMotion ? 0 : time * 2.5 + berth.x * 2 + berth.y;
  const pulse = reducedMotion ? 1 : 0.78 + 0.22 * Math.sin(phase);
  const alpha = ctx.globalAlpha;
  const sheet = getAtlas();

  ctx.save();
  try {
    ctx.translate(xPx, yPx);
    ctx.scale(unit, unit);
    if (rot) ctx.transform(0, 1, -1, 0, 0, 0);
    ctx.translate(-SIDE / 2, -SIDE / 2);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sheet, 0, 0, SIDE, SIDE, 0, 0, SIDE, SIDE);
    ctx.globalAlpha = alpha * pulse;
    ctx.fillStyle = lamps[status];
    ctx.fillRect(1, 1, 3, 1);
    ctx.fillRect(10, 1, 3, 1);
    ctx.globalAlpha = alpha;

    if (status === "away") {
      const offset = SIDE * index.indexOf("away");
      ctx.globalAlpha = alpha * pulse;
      ctx.drawImage(sheet, offset, 0, SIDE, SIDE, 0, 0, SIDE, SIDE);
      ctx.fillRect(2, 11, Math.round(10 * (berth.progress ?? 0)), 1);
    } else if (shipType && status !== "empty") {
      const offset = SIDE * index.indexOf(shipType);
      if (status === "construction") {
        // Reveal the actual hull from engine to nose over its blueprint.
        const frontier = 12 - Math.round((berth.progress ?? 0) * 11);
        ctx.globalAlpha = alpha * 0.3;
        ctx.drawImage(sheet, offset, 0, SIDE, SIDE, 0, 0, SIDE, SIDE);
        ctx.globalAlpha = alpha;
        ctx.drawImage(sheet, offset, frontier, SIDE, SIDE - frontier, 0, frontier, SIDE, SIDE - frontier);
        ctx.fillStyle = palette.o;
        ctx.fillRect(1, 3, 1, 9);
        ctx.fillRect(12, 3, 1, 9);
        ctx.fillStyle = palette.g;
        ctx.fillRect(1, frontier, 12, 1);
        ctx.fillStyle = palette.w;
        ctx.fillRect(6 + Math.round(4 * Math.sin(phase)), frontier, 2, 1);
      } else {
        ctx.drawImage(sheet, offset, 0, SIDE, SIDE, 0, 0, SIDE, SIDE);
        // Keep the parked ship grounded. Only the engine lights breathe.
        ctx.globalAlpha = alpha * pulse;
        ctx.fillStyle = palette.w;
        if (shipType === "shuttle") {
          ctx.fillRect(3, 12, 2, 1);
          ctx.fillRect(9, 12, 2, 1);
        } else {
          ctx.fillRect(6, shipType === "probe" ? 12 : 13, 2, 1);
        }
      }
    }
    if (status === "arrived") {
      ctx.globalAlpha = alpha;
      if (rot) ctx.transform(0, -1, 1, 0, 0, SIDE);
      ctx.drawImage(sheet, SIDE * index.indexOf("seal"), 0, 8, 7, 6, 7, 8, 7);
    }
  } finally {
    ctx.restore();
  }
}
