import { test, expect } from "@playwright/test";

const subject = "materialy/informatika";
const topic = "algoritmy";

test("Czech mobile topic link returns to the matching level", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("fontSize", "large");
  });
  await page.goto(`/cs/${subject}/${topic}`);
  const trail = page.getByRole("navigation", { name: "Výukové materiály", exact: true });
  const all = trail.getByRole("link", { name: "Materiály", exact: true });
  const back = trail.getByRole("link", { name: "Informatika", exact: true });
  await expect(all).toHaveAttribute("href", "/cs/materialy");
  await expect(back).toHaveAttribute("href", `/cs/${subject}#uroven-2`);
  for (const link of [all, back]) {
    const box = await link.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  }
  await page.locator("main").focus();
  await page.keyboard.press("Tab");
  await expect(all).toBeFocused();
  await expect(all).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Tab");
  await expect(back).toBeFocused();
  await expect(back).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`/cs/${subject}#uroven-2$`));
  const level = page.getByRole("heading", { name: "Základní učivo", exact: true });
  await expect(level).toBeInViewport();
  const header = await page.locator(".site-header").boundingBox();
  expect((await level.boundingBox()).y).toBeGreaterThanOrEqual(header.y + header.height);
  await expect(level).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`/cs/${subject}/${topic}$`));
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("English topic returns to the same level with a native link", async ({ page }) => {
    await page.goto(`/en/${subject}/${topic}`);
    const back = page.getByRole("article").getByRole("link", { name: "Computer science", exact: true });
    await back.click();
    await expect(page).toHaveURL(new RegExp(`/en/${subject}#uroven-2$`));
    await expect(page.getByRole("heading", { name: "Core material", exact: true })).toBeInViewport();
  });

  test("French topic links directly to the whole materials library", async ({ page }) => {
    await page.goto(`/fr/${subject}/${topic}`);
    const trail = page.getByRole("article").getByRole("navigation", { name: "Supports de révision", exact: true });
    const all = trail.getByRole("link", { name: "Supports", exact: true });
    await expect(all).toHaveAttribute("href", "/fr/materialy");
    await all.click();
    await expect(page).toHaveURL(/\/fr\/materialy$/);
    await expect(page.getByRole("heading", { name: "Supports de révision", exact: true })).toBeVisible();
  });
});
