import { expect, test } from "@playwright/test";

const materials = page => page.locator('section[data-search-kind="materialy"]');
const searchBox = page => page.getByRole("searchbox");

test("mobile keyboard navigation reaches more material matches and Back restores page one", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("fontSize", "large");
  });
  await page.goto("/cs/hledat?q=a");
  const section = materials(page);
  const pager = section.getByRole("navigation", { name: "Materiály: Stránky výsledků" });
  const results = section.locator("ul > li > a");
  await expect(results).toHaveCount(20);
  const first = await results.evaluateAll(links => links.map(link => link.getAttribute("href")));
  await expect(pager).toContainText(/Strana 1 z \d+/);
  const next = pager.getByRole("link", { name: "Další" });
  await expect(pager.getByRole("link", { name: "Předchozí" })).toHaveCount(0);
  await results.last().focus();
  await page.keyboard.press("Tab");
  await expect(next).toBeFocused();
  await expect(next).toHaveCSS("outline-width", "2px");
  const box = await next.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(url => url.searchParams.get("q") === "a" &&
    url.searchParams.get("materialy") === "2" && url.hash === "#search-results-materialy");
  await expect(searchBox(page)).toHaveValue("a");
  await expect(pager).toContainText(/Strana 2 z \d+/);
  await expect(section.getByRole("heading", { name: "Materiály" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(results.first()).toBeFocused();
  const second = await results.evaluateAll(links => links.map(link => link.getAttribute("href")));
  expect(second.length).toBeGreaterThan(0);
  expect(second.every(href => !first.includes(href))).toBe(true);
  await page.goBack();
  await expect(pager).toContainText(/Strana 1 z \d+/);
  await expect(results.first()).toHaveAttribute("href", first[0]);
});

test("French pagination works without JavaScript and clamps an excessive page", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    await page.goto("/fr/hledat?q=a&materialy=9999#search-results-materialy");
    const pager = materials(page).getByRole("navigation", { name: "Ressources: Pages de résultats" });
    await expect(pager).toContainText(/Page (\d+) sur \1/);
    await expect(pager.getByRole("link", { name: "Suivante" })).toHaveCount(0);
    await pager.getByRole("link", { name: "Précédente" }).click();
    await expect(page).toHaveURL(url => url.searchParams.get("q") === "a" && url.searchParams.has("materialy"));
    await expect(pager.getByRole("link", { name: "Suivante" })).toBeVisible();
  } finally { await page.close(); }
});

test("a narrow games search does not show pagination", async ({ page }) => {
  await page.goto("/cs/hledat?q=farma");
  const games = page.locator('section[data-search-kind="stale-hry"]');
  await expect(games.locator("ul > li > a").first()).toBeVisible();
  await expect(games.getByRole("navigation")).toHaveCount(0);
});
