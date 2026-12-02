import { expect, test } from "@playwright/test";

const noMatch = "zzzsitematchnone92839";
const shortcutHeading = "Procházet podle kategorií";
const reset = (page) => page.getByRole("link", { name: "Vymazat hledání", exact: true });

test("keyboard clear restores search shortcuts and Back restores the submitted query", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto(`/cs/hledat?q=${noMatch}`);
  const query = page.getByRole("searchbox");
  const browse = page.getByRole("navigation", { name: shortcutHeading });
  await expect(query).toHaveValue(noMatch);
  await expect(browse).toHaveCount(0);

  await query.fill("rozpracovaný dotaz");
  await page.getByRole("search").getByRole("button", { name: "Hledat", exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(reset(page)).toBeFocused();
  await expect(reset(page)).toHaveCSS("outline-width", "2px");
  const box = await reset(page).boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(url => url.pathname === "/cs/hledat" && url.search === "");
  await expect(query).toHaveValue("");
  await expect(browse).toBeVisible();
  await expect(reset(page)).toHaveCount(0);

  await page.goBack();
  await expect(page).toHaveURL(url => url.searchParams.get("q") === noMatch);
  await expect(query).toHaveValue(noMatch);
  await expect(reset(page)).toBeVisible();
});

test("clearing a matching search also restores the browse shortcuts", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs/hledat?q=farma");
  const games = page.locator('section[data-search-kind="stale-hry"]');
  await expect(games.getByRole("link").first()).toBeVisible();
  await reset(page).click();
  await expect(games).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: shortcutHeading })).toBeVisible();
});

test("the localized reset works as a real link without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    await page.goto(`/fr/hledat?q=${noMatch}`);
    const clear = page.getByRole("link", { name: "Effacer la recherche", exact: true });
    await expect(clear).toHaveAttribute("href", "/fr/hledat");
    await clear.click();
    await expect(page).toHaveURL(url => url.pathname === "/fr/hledat" && url.search === "");
    await expect(page.getByRole("searchbox")).toHaveValue("");
    await expect(page.getByRole("navigation", { name: "Parcourir par catégorie" })).toBeVisible();
  } finally { await page.close(); }
});
