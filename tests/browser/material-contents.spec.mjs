import { test, expect } from "@playwright/test";

const topic = "materialy/informatika/pocitac-a-jeho-casti";

test("Czech mobile contents has tappable rows and moves keyboard focus to the heading", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto(`/cs/${topic}`);
  const contents = page.getByRole("navigation", { name: "Obsah", exact: true });
  const links = contents.locator('a[href^="#sekce-"]');
  await expect(links).toHaveCount(3);
  for (const link of await links.all()) {
    const rect = await link.boundingBox();
    expect(rect.height).toBeGreaterThanOrEqual(44);
    expect(rect.x).toBeGreaterThanOrEqual(0);
    expect(rect.x + rect.width).toBeLessThanOrEqual(320);
  }
  await links.first().focus();
  await page.keyboard.press("Tab");
  const second = links.nth(1);
  await expect(second).toBeFocused();
  await expect(second).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#sekce-2$/);
  const target = page.getByRole("heading", { name: "Vstupní a výstupní zařízení", exact: true });
  await expect(target).toBeFocused();
  await expect(target).toHaveCSS("outline-style", "solid");
  const bottomOfHeader = (await page.locator(".site-header").boundingBox()).height;
  expect((await target.boundingBox()).y).toBeGreaterThanOrEqual(bottomOfHeader);
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`/cs/${topic}$`));
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("English contents and existing deep links work natively", async ({ page }) => {
    await page.goto(`/en/${topic}#sekce-3`);
    const heading = page.getByRole("heading", { name: "Hardware a software", exact: true });
    await expect(heading).toBeInViewport();
    const contents = page.getByRole("navigation", { name: "Contents", exact: true });
    const first = contents.locator('a[href="#sekce-1"]');
    // Native fragments should still work when the site's JS enhancements are absent.
    await first.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#sekce-1$/);
    await expect(page.getByRole("heading", { name: "Hlavní části počítače", exact: true })).toBeFocused();
  });
});

test.describe("study shortcuts", () => {
  test.use({ javaScriptEnabled: false });

  test("a primary-school reader can jump to practice and return to the text links", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/cs/materialy/cestina/vyjmenovana-slova");
    const contents = page.getByRole("navigation", { name: "Obsah", exact: true });
    const practice = contents.getByRole("link", { name: "Procvič si téma", exact: true });
    const height = (await practice.boundingBox()).height;
    expect(height).toBeGreaterThanOrEqual(44);
    await practice.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#procviceni-tematu$/);
    const heading = page.getByRole("heading", { name: "Procvič si téma", exact: true });
    await expect(heading).toBeFocused();
    expect((await heading.boundingBox()).y).toBeGreaterThanOrEqual((await page.locator(".site-header").boundingBox()).height);
    await page.goBack();
    await expect(page).toHaveURL(/vyjmenovana-slova$/);
    await expect(contents.locator('a[href="#sekce-1"]')).toBeInViewport();
  });
});
