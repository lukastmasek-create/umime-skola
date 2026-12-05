import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("fontSize", "large");
    localStorage.setItem("motion", "off");
  });
  await page.route("**/api/shop", route => {
    expect(route.request().method()).toBe("GET");
    return route.fulfill({ json: { loggedIn: false } });
  });
});

test("Czech mobile reset undoes filtering without changing sort and restores keyboard focus", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 750 });
  await page.goto("/cs/uzivatelsky-obchod?seznam=1");
  const search = page.getByRole("searchbox", { name: "Hledat v obchodě…" });
  const sort = page.getByRole("combobox", { name: "Výchozí řazení" });
  const favorites = page.getByRole("checkbox", { name: "Jen oblíbené" });
  const avatars = page.getByRole("tab", { name: "Avatary", exact: true });
  const all = page.getByRole("tab", { name: "Vše", exact: true });
  await sort.selectOption("asc");
  await search.fill("zzznicnenajde");
  await favorites.check();
  await avatars.click();
  const reset = page.getByRole("button", { name: "Vymazat hledání a filtry", exact: true });
  await expect(page.getByText("Nic jsme nenašli. Zkus upravit hledání nebo filtry.", { exact: true })).toBeVisible();
  await expect(reset).toBeVisible();
  const box = await reset.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  await page.getByRole("tab").last().focus();
  await page.keyboard.press("Tab");
  await expect(reset).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(search).toHaveValue("");
  await expect(search).toBeFocused();
  await expect(sort).toHaveValue("asc");
  await expect(favorites).not.toBeChecked();
  await expect(all).toHaveAttribute("aria-selected", "true");
  await expect(reset).toHaveCount(0);
});

test("favorites-only with no favorites can be recovered without a search term", async ({ page }) => {
  await page.goto("/en/uzivatelsky-obchod?seznam=1");
  const search = page.getByRole("searchbox");
  const favorites = page.getByRole("checkbox", { name: "Only favorites" });
  await favorites.check();
  await page.getByRole("button", { name: "Clear search and filters" }).click();
  await expect(favorites).not.toBeChecked();
  await expect(search).toBeFocused();
  await expect(page.getByText("Nothing found. Try changing your search or filters.", { exact: true })).toHaveCount(0);
});
