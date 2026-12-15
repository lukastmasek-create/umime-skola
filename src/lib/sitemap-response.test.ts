import assert from "node:assert/strict";
import test from "node:test";
import { sitemapResponse } from "./sitemap-response";

const row = { slug: "mat-zlomky-pocitani", category: "ZAKLADNI", updatedAt: new Date("2026-12-10T00:00:00Z") };
const entries = (xml: string) => [...xml.matchAll(/<url><loc>([^<]+)<\/loc>(.*?)<\/url>/g)];
const pathMap = (xml: string) => new Map(entries(xml).map(([, loc, data]) => [new URL(loc).pathname, data]));

test("the sitemap lists canonical Czech lessons and keeps reciprocal alternates for translated landings", async () => {
  const response = await sitemapResponse(async () => [row]);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("Content-Type") ?? "", /application\/xml/);
  assert.match(response.headers.get("Cache-Control") ?? "", /stale-if-error/);
  const xml = await response.text();
  const byPath = pathMap(xml);
  assert.equal(byPath.size, entries(xml).length, "sitemap should not repeat URLs");
  assert.ok(byPath.has("/cs/kurzy"));
  assert.ok(byPath.has("/cs/kurzy/zakladni/matematika/5-trida"));
  assert.match(byPath.get("/cs/kurzy/zakladni/mat-zlomky-pocitani") ?? "", /^<lastmod>2026-12-10T00:00:00\.000Z<\/lastmod>$/);
  assert.equal(byPath.get("/cs/materialy/matematika/zlomky-zaklad"), "");
  assert.equal(byPath.get("/cs/kurzy/zakladni/matematika/5-trida"), "");
  for (const path of [
    "/en/materialy/matematika/zlomky-zaklad", "/en/kurzy/zakladni/mat-zlomky-pocitani",
    "/en/kurzy/zakladni/matematika/5-trida", "/cs/kurzy/maturita",
    "/cs/profil", "/cs/nastaveni", "/cs/pokoj", "/cs/prehled",
    "/cs/prihlaseni", "/cs/trziste", "/cs/tymy", "/cs/opakovani",
  ]) {
    assert.ok(!byPath.has(path), path);
  }

  const farm = byPath.get("/cs/stale-hry/farma");
  assert.ok(farm);
  assert.equal(byPath.get("/en/stale-hry/farma"), farm);
  assert.equal((farm.match(/hreflang=/g) ?? []).length, 9);
  assert.match(farm, /hreflang="x-default" href="[^"]+\/cs\/stale-hry\/farma"/);
  assert.ok(byPath.has("/fr/unikovky/kitchen"));
  assert.ok(byPath.has("/ja/materialy/matematika"));
});

test("database failure is retryable and never returns a cacheable partial sitemap", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  const failed = await sitemapResponse(async () => { throw new Error("fixture: database unavailable"); });
  assert.equal(failed.status, 503);
  assert.equal(failed.headers.get("Retry-After"), "300");
  assert.equal(failed.headers.get("Cache-Control"), "no-store");
  assert.doesNotMatch(await failed.text(), /urlset|database unavailable/);
  assert.equal(log.mock.calls.length, 1);

  const recovered = await sitemapResponse(async () => [{ ...row, slug: "new&course" }]);
  assert.equal(recovered.status, 200);
  assert.ok(pathMap(await recovered.text()).has("/cs/kurzy/zakladni/new%26course"));
});

test("an unexpectedly empty published inventory is never a successful sitemap", async (t) => {
  t.mock.method(console, "error", () => {});
  const empty = await sitemapResponse(async () => []);
  assert.equal(empty.status, 503);
  assert.equal(empty.headers.get("Cache-Control"), "no-store");
});
