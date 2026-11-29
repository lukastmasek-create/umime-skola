import { arrow, C, clear, line, text } from "../draw";
import { fmt } from "../format";
import { defineExperiment } from "../types";
import type { BaseState, Values } from "../types";
import { T } from "../text";

export interface LensImage {
  /** Vzdálenost obrazu od čočky (cm). Kladná = skutečný obraz za čočkou, záporná = zdánlivý, ∞ = v nekonečnu. */
  b: number;
  /** Příčné zvětšení (záporné = převrácený). */
  M: number;
  real: boolean;
}

/** Tenká čočka: 1/a + 1/b = 1/f. Ohnisková vzdálenost f je kladná u spojky, záporná u rozptylky. */
export function thinLens(a: number, f: number): LensImage {
  if (Math.abs(a - f) < 1e-9) return { b: Infinity, M: Infinity, real: true };
  const b = (a * f) / (a - f);
  return { b, M: -b / a, real: b > 0 };
}

const focal = (p: Values) => (p.kind === 0 ? p.f : -p.f);

export default defineExperiment<BaseState>({
  id: "lens",
  title: T.exp.lens.title,
  group: T.groups.waves,
  summary: T.exp.lens.summary,
  params: [
    { id: "kind", label: "Typ čočky", unit: "", min: 0, max: 1, step: 1, def: 0, live: true, choices: [{ value: 0, label: "Spojka" }, { value: 1, label: "Rozptylka" }] },
    { id: "f", label: "Ohnisková vzdálenost |f|", unit: "cm", min: 5, max: 40, step: 1, def: 15, live: true },
    { id: "a", label: "Vzdálenost předmětu od čočky", unit: "cm", min: 4, max: 100, step: 0.5, def: 40, live: true },
    { id: "h", label: "Výška předmětu", unit: "cm", min: 1, max: 6, step: 0.5, def: 3, live: true },
  ],
  dt: 1 / 60,
  init: () => ({ t: 0 }),
  step: (s, _p, dt) => ({ t: s.t + dt }),
  sample: (_s, p) => {
    const im = thinLens(p.a, focal(p));
    return { a: p.a, b: im.b, M: im.M };
  },
  measures: (_s, p) => {
    const im = thinLens(p.a, focal(p));
    return [
      { id: "b", label: "Vzdálenost obrazu b", unit: "cm", value: im.b, digits: 1, note: !Number.isFinite(im.b) ? "v nekonečnu" : im.real ? "skutečný obraz" : "zdánlivý obraz" },
      { id: "M", label: "Zvětšení M = −b/a", unit: "×", value: im.M, digits: 2, note: Number.isFinite(im.M) ? (im.M < 0 ? "převrácený" : "přímý") : undefined },
      { id: "hp", label: "Výška obrazu", unit: "cm", value: im.M * p.h, digits: 2 },
      { id: "opt", label: "Optická mohutnost 1/f", unit: "D", value: 100 / focal(p), digits: 2 },
    ];
  },
  graphs: [
    {
      id: "b",
      title: "Vzdálenost obrazu podle vzdálenosti předmětu",
      xLabel: "a [cm]",
      yLabel: "b [cm]",
      series: [],
      curves: (_s, p) => {
        const f = focal(p), pts = [];
        for (let a = 4; a <= 100; a += 0.5) {
          const b = thinLens(a, f).b;
          pts.push({ x: a, y: Number.isFinite(b) && Math.abs(b) <= 150 ? b : NaN });
        }
        return [{ id: "b", label: "b(a)", color: C.blue, pts }];
      },
      marker: (_s, p) => {
        const b = thinLens(p.a, focal(p)).b;
        return Number.isFinite(b) ? { x: p.a, y: b } : null;
      },
    },
    {
      id: "M",
      title: "Zvětšení podle vzdálenosti předmětu",
      xLabel: "a [cm]",
      yLabel: "M [×]",
      series: [],
      curves: (_s, p) => {
        const f = focal(p), pts = [];
        for (let a = 4; a <= 100; a += 0.5) {
          const M = thinLens(a, f).M;
          pts.push({ x: a, y: Number.isFinite(M) && Math.abs(M) <= 8 ? M : NaN });
        }
        return [{ id: "M", label: "M(a)", color: C.red, pts }];
      },
      marker: (_s, p) => {
        const M = thinLens(p.a, focal(p)).M;
        return Number.isFinite(M) ? { x: p.a, y: M } : null;
      },
    },
  ],
  formulas: [
    { id: "lens", label: "Zobrazovací rovnice", expr: "1/a + 1/b = 1/f", value: (_s, p) => { const im = thinLens(p.a, focal(p)); return Number.isFinite(im.b) ? `b = ${fmt(im.b, 1)} cm` : "b = ∞"; } },
    { id: "M", label: "Zvětšení", expr: "M = −b / a = h′ / h" },
    { id: "sign", label: "Znaménka", expr: "f > 0 spojka · f < 0 rozptylka · b < 0 zdánlivý obraz" },
  ],
  objectives: [
    {
      id: "same",
      title: "Vytvoř skutečný obraz stejně velký jako předmět",
      hint: "Předmět umísti do dvojnásobku ohniskové vzdálenosti spojky (a = 2f). Obraz je převrácený a M = −1.",
      check: ({ p }) => {
        const im = thinLens(p.a, focal(p));
        return { done: p.kind === 0 && im.real && Math.abs(im.M + 1) < 0.03, note: `M = ${fmt(im.M, 2)}` };
      },
    },
    {
      id: "magnifier",
      title: "Udělej z čočky lupu",
      hint: "Předmět musí být mezi čočkou a ohniskem. Obraz je zdánlivý, přímý a zvětšený aspoň 2×.",
      check: ({ p }) => {
        const im = thinLens(p.a, focal(p));
        return { done: p.kind === 0 && !im.real && im.M >= 2, note: Number.isFinite(im.M) ? `M = ${fmt(im.M, 2)}` : undefined };
      },
    },
    {
      id: "projector",
      title: "Promítačka: skutečný obraz zvětšený aspoň 2×",
      hint: "Předmět musí být mezi f a 2f.",
      check: ({ p }) => {
        const im = thinLens(p.a, focal(p));
        return { done: p.kind === 0 && im.real && Number.isFinite(im.M) && Math.abs(im.M) >= 2 };
      },
    },
    {
      id: "diverging",
      title: "Rozptylka vždy zmenšuje a dává zdánlivý obraz",
      hint: "Přepni na rozptylku a zkus různé vzdálenosti předmětu.",
      check: ({ p }) => {
        const im = thinLens(p.a, focal(p));
        return { done: p.kind === 1 && !im.real && im.M > 0 && im.M < 1 };
      },
    },
  ],
  explain: [
    "Spojka láme rovnoběžné paprsky do ohniska. Obraz předmětu vznikne tam, kde se protnou paprsky vycházející z jeho jednoho bodu.",
    "Za dvojnásobkem ohniskové vzdálenosti je obraz zmenšený a převrácený (fotoaparát), mezi f a 2f zvětšený a převrácený (promítačka), uvnitř ohniska zdánlivý, přímý a zvětšený (lupa).",
    "Rozptylka paprsky rozbíhá. Obraz je vždy zdánlivý, přímý a zmenšený. Svislé měřítko je v kresbě zvětšené, aby byl obraz dobře vidět.",
  ],
  draw: (c, _s, p, { w, h }, th) => {
    clear(c, w, h, th);
    const f = focal(p), im = thinLens(p.a, f);
    const ext = Math.max(25, Math.min(130, Math.max(p.a, Number.isFinite(im.b) ? Math.min(Math.abs(im.b), 160) : p.a) * 1.15));
    const kx = (w / 2 - 14) / ext;
    const hp = Number.isFinite(im.M) ? im.M * p.h : p.h;
    const kyRaw = (h / 2 - 22) / Math.max(p.h, Math.abs(hp), 1);
    const ky = Math.min(kyRaw, kx * 4);
    const cx = w / 2, cy = h / 2;
    const X = (x: number) => cx + x * kx, Y = (y: number) => cy - y * ky;
    line(c, 0, cy, w, cy, th.muted, 1);
    // čočka
    const lh = h / 2 - 12;
    c.strokeStyle = C.blue;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(cx, cy - lh);
    c.lineTo(cx, cy + lh);
    c.stroke();
    arrow(c, cx, cy - lh, cx, cy - lh - 1, C.blue, 3);
    // ohniska
    for (const sgn of [-1, 1]) {
      const fx = X(sgn * Math.abs(f));
      line(c, fx, cy - 5, fx, cy + 5, th.fg, 2);
      text(c, "F", fx, cy + 18, th.muted, { size: 11, align: "center" });
      const f2 = X(sgn * 2 * Math.abs(f));
      line(c, f2, cy - 3, f2, cy + 3, th.muted, 1);
      text(c, "2F", f2, cy + 18, th.muted, { size: 10, align: "center" });
    }
    // předmět
    arrow(c, X(-p.a), cy, X(-p.a), Y(p.h), C.red, 3);
    const tipX = -p.a, tipY = p.h;
    const rays: { y0: number }[] = [{ y0: p.h }, { y0: 0 }, { y0: hp }];
    const bFin = Number.isFinite(im.b);
    const xEnd = w - cx;
    for (const [i, r] of rays.entries()) {
      const col = [C.yellow, C.green, C.violet][i];
      line(c, X(tipX), Y(tipY), X(0), Y(r.y0), col, 1.8);
      if (bFin) {
        const slope = (hp - r.y0) / im.b;
        if (im.real) {
          line(c, X(0), Y(r.y0), X(im.b), Y(hp), col, 1.8);
        } else {
          const xe = xEnd / kx;
          line(c, X(0), Y(r.y0), X(xe), Y(r.y0 + slope * xe), col, 1.8);
          line(c, X(0), Y(r.y0), X(im.b), Y(hp), col, 1.5, [4, 4]);
        }
      } else {
        if (i < 2) line(c, X(0), Y(r.y0), X(xEnd / kx), Y(r.y0 - (p.h / p.a) * (xEnd / kx)), col, 1.8);
      }
    }
    if (bFin) {
      if (im.real) arrow(c, X(im.b), cy, X(im.b), Y(hp), C.blue, 3);
      else {
        c.save();
        c.setLineDash([5, 4]);
        arrow(c, X(im.b), cy, X(im.b), Y(hp), C.blue, 2.5);
        c.restore();
      }
    }
    text(c, `a = ${fmt(p.a, 1)} cm`, 12, 20, th.fg, { size: 12 });
    text(c, Number.isFinite(im.b) ? `b = ${fmt(im.b, 1)} cm, M = ${fmt(im.M, 2)}` : "obraz v nekonečnu", 12, 38, th.fg, { size: 12, bold: true });
  },
});
