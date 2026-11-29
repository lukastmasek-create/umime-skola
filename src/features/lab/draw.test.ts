import assert from "node:assert/strict";
import { test } from "node:test";
import { Runner } from "./runner.ts";
import { CATALOG, LOADERS } from "./registry.ts";
import { buildGraphData, readoutAt } from "./graph-data.ts";
import { FALLBACK_THEME } from "./draw.ts";

/** Falešný 2D kontext: zapamatuje si volání a zachytí neplatná čísla (NaN) v souřadnicích. */
function fakeCtx(bad: string[]) {
  const store: Record<string, unknown> = {};
  return new Proxy(store, {
    get(t, k: string) {
      if (k in t) return t[k];
      return (...args: unknown[]) => {
        if (k !== "fillText" && k !== "strokeText") for (const a of args) if (typeof a === "number" && !Number.isFinite(a)) bad.push(`${k}(${args.join(",")})`);
        if (k === "createLinearGradient" || k === "createRadialGradient") return { addColorStop() {} };
        return undefined;
      };
    },
    set(t, k: string, v) {
      t[k] = v;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
}

test("kreslení každého pokusu nehází výjimky a nepředává NaN do canvasu (několik fází běhu)", async () => {
  for (const item of CATALOG) {
    const exp = (await LOADERS[item.id]()).default;
    const r = new Runner(exp);
    for (const [w, h] of [[640, 400], [320, 240]]) {
      for (let phase = 0; phase < 4; phase++) {
        const bad: string[] = [];
        exp.draw(fakeCtx(bad), r.state, r.params, { w, h }, FALLBACK_THEME, r.hist);
        assert.deepEqual(bad.slice(0, 3), [], `${item.id} ${w}x${h} fáze ${phase}`);
        for (let i = 0; i < 60; i++) r.advance(0.1);
      }
    }
  }
});

test("data grafů: každý graf každého pokusu má konečné rozsahy a čtení kurzorem funguje", async () => {
  for (const item of CATALOG) {
    const exp = (await LOADERS[item.id]()).default;
    const r = new Runner(exp);
    for (let i = 0; i < 80; i++) r.advance(0.1);
    for (const g of exp.graphs) {
      const d = buildGraphData(g, r.state, r.params, r.hist);
      assert.ok(!d.empty, `${item.id}/${g.id} je prázdný`);
      for (const v of [...d.xr, ...d.yr]) assert.ok(Number.isFinite(v), `${item.id}/${g.id}: rozsah ${v}`);
      assert.ok(d.xr[1] > d.xr[0] && d.yr[1] > d.yr[0]);
      const ro = readoutAt(d, 0.5);
      assert.ok(Number.isFinite(ro.x));
    }
  }
});

test("readoutAt interpoluje mezi body", () => {
  const d = { lines: [{ id: "a", label: "a", color: "#000", dashed: false, pts: [{ x: 0, y: 0 }, { x: 10, y: 100 }] }], xr: [0, 10] as [number, number], yr: [0, 100] as [number, number], marker: null, empty: false };
  const r = readoutAt(d, 0.25);
  assert.equal(r.rows.length, 1);
  assert.ok(Math.abs(r.rows[0].y - 25) < 1e-9);
});
