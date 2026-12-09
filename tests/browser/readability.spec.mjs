import { expect, test } from "@playwright/test";

test("light theme stays readable with a larger font and ignores a saved accent", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("theme", "light");
    localStorage.setItem("fontSize", "large");
    localStorage.setItem("accent", "#ffffff");
  });
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto("/fr/prihlaseni");
  await expect(page.locator("html")).toHaveCSS("--user-accent", "");

  const selected = page.getByRole("radio", { checked: true });
  await expect(selected).toBeVisible();
  expect(await selected.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(20);
  await expect(selected).toHaveCSS("background-image", /rgb\(255, 218, 157\).*rgb\(236, 169, 96\)/);

  const fill = await page.evaluate(() => {
    const swatch = document.createElement("span");
    swatch.style.backgroundColor = "var(--brand-fill)";
    document.body.append(swatch);
    const color = getComputedStyle(swatch).backgroundColor;
    swatch.remove();
    const channels = color.match(/-?\d+(?:\.\d+)?/g).map(Number);
    const [r, g, b] = channels.map(value => {
      const srgb = color.startsWith("color(") ? value : value / 255;
      return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
    });
    return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
  });
  expect(fill).toBeGreaterThanOrEqual(4.5);

  await page.goto("/cs/scratch");
  const hint = page.getByText("Klikni na blok a přidá se dolů", { exact: false });
  await expect(hint).toBeVisible();
  await expect(hint).toHaveCSS("color", "rgb(56, 53, 77)");
  await expect(hint).toHaveCSS("font-size", "20px");
  expect(await hint.evaluate(el => el.getBoundingClientRect().right)).toBeLessThanOrEqual(360);
});

test("footer links stay readable at the smallest size", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("fontSize", "small");
  });
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/cs/hledat");
  const copy = page.locator(".site-footer .footer-link").first();
  await expect(copy).toBeVisible();
  expect(await copy.evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
});
