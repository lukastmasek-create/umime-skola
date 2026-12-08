import { expect, test } from "@playwright/test";

const holiday = "2026-12-03T12:00:00Z";
const cases = [
  { width: 390, height: 840, route: "/cs", variant: "-mobile" },
  { width: 820, height: 900, route: "/de/o-nas", variant: "-mobile" },
  { width: 900, height: 600, route: "/en/o-nas", variant: "" },
  { width: 1280, height: 900, route: "/en", variant: "" },
];

for (const { width, height, route, variant } of cases) {
  test(`fills the footer background with holiday art at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height });
    await page.clock.setFixedTime(new Date(holiday));
    await page.addInitScript(() => {
      localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
      localStorage.setItem("fontSize", "large");
    });
    const asset = page.waitForResponse(
      (res) => res.ok() && new URL(res.url()).pathname === `/home/christmas/footer-v1${variant}.webp`,
    );
    await page.goto(route);
    const footer = page.locator("footer.site-footer");
    const panel = footer.locator(".sf-panel");
    const scene = footer.locator(".sf-scene--christmas");
    await expect(scene).toHaveAttribute("aria-hidden", "true");
    await asset;
    await expect(scene).toHaveCSS("position", "absolute");
    await expect(scene).toHaveCSS("background-size", "cover");
    await expect(scene).toHaveCSS("background-repeat", "no-repeat");
    await expect(footer.locator(".sf-ground")).toBeHidden();
    const [picture, bounds, links, copyright] = await Promise.all([
      scene.boundingBox(),
      footer.boundingBox(),
      panel.boundingBox(),
      footer.locator(".sf-copy").boundingBox(),
    ]);
    for (const edge of ["x", "y", "width", "height"]) {
      expect(picture[edge]).toBeCloseTo(bounds[edge], 0);
    }
    expect(copyright.y - (links.y + links.height)).toBeLessThan(32);
    expect(links.x + links.width).toBeLessThanOrEqual(width + 1);
    const first = panel.getByRole("link").first();
    await first.focus();
    await expect(first).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(panel.getByRole("link").nth(1)).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(footer.getByRole("navigation").getByRole("link").first()).toBeFocused();
    await footer.screenshot({ path: testInfo.outputPath("footer.png"), animations: "disabled" });
  });
}

for (const route of ["/cs/profil", "/cs/prehled"]) {
  test(`keeps the footer compact during the holiday on ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 840 });
    await page.clock.setFixedTime(new Date(holiday));
    await page.goto(route);
    const footer = page.locator("footer.site-footer");
    await expect(footer.locator(".sf-scene--christmas")).toHaveCSS("position", "absolute");
    await expect(footer.locator(".sf-ground")).toBeVisible();
  });
}

test("keeps the normal footer background after the holiday", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-27T12:00:00Z"));
  await page.goto("/cs/o-nas");
  const footer = page.locator("footer.site-footer");
  const scene = footer.locator(".sf-scene");
  await expect(scene).toHaveCSS("position", "absolute");
  await expect(scene).toHaveCSS("background-image", /\/home\/world\/world-/);
  await expect(footer.locator(".sf-scene--christmas")).toHaveCount(0);
  await expect(footer.locator(".sf-ground")).toBeVisible();
  await expect(footer.getByRole("navigation").getByRole("link").first()).toBeVisible();
});
