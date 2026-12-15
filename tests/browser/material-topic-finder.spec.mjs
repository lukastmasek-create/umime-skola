import { test, expect } from "@playwright/test";

const subject = "/cs/materialy/cestina";

test("Czech subject finder narrows topics, restores focus, and opens an existing lesson", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto(subject);

  const search = page.getByRole("searchbox", { name: "Najdi téma v předmětu" });
  const result = page.locator(".materials-topic-link");
  const count = await result.count();
  expect(count).toBeGreaterThan(15);
  await search.fill("vyjmenovana slova");
  await expect(result).toHaveCount(1);
  await expect(page.getByRole("status").filter({ hasText: "Nalezená témata: 1" })).toBeVisible();

  await search.fill("mimo-skolni-temata-000");
  await expect(result).toHaveCount(0);
  await expect(page.getByText("Žádné téma neodpovídá.", { exact: false })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Vymazat hledání" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(search).toBeFocused();
  await expect(result).toHaveCount(count);

  await search.fill("vyjmenovana slova");
  await result.click();
  await expect(page).toHaveURL(new RegExp(`${subject}/vyjmenovana-slova$`));
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("subject still exposes all lesson cards and the existing grade anchors", async ({ page }) => {
    await page.goto(subject);
    await expect(page.getByRole("searchbox", { name: "Najdi téma v předmětu" })).toHaveCount(0);
    const link = page.locator('a[href="#uroven-2"]');
    await link.click();
    await expect(page.locator("#uroven-2")).toBeFocused();
    await expect(page.locator(".materials-topic-link").filter({ hasText: "Vyjmenovaná slova" })).toHaveCount(1);
  });
});
