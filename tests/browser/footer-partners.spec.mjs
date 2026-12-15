import { expect, test } from "@playwright/test";

for (const [locale, heading, width] of [["cs", "Partneři", 390], ["en", "Partners", 1280]]) {
  test(`the ${locale} footer lists both partners at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.goto(`/${locale}/o-nas`);
    const footer = page.getByRole("contentinfo");
    const section = footer.getByRole("region", { name: heading, exact: true });
    await expect(section.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    await expect(section.getByRole("link")).toHaveCount(2);
    const legalPanel = await footer.locator(".sf-panel").first().boundingBox();
    const partnerPanel = await section.boundingBox();
    expect(partnerPanel.x).toBeCloseTo(legalPanel.x, 0);
    expect(partnerPanel.width).toBeCloseTo(legalPanel.width, 0);
    for (const [name, url] of [["INFIS", "https://infis.cz/"], ["SIT Port", "https://sitport.cz/"]]) {
      const link = section.getByRole("link", { name: new RegExp(`^${name} \\(`) });
      await expect(link).toHaveAttribute("href", url);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
      await expect(link).toContainText(name);
      const logo = link.locator("..").locator("img");
      await logo.scrollIntoViewIfNeeded();
      await expect(logo).toBeVisible();
      await expect.poll(() => logo.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
      const logoBox = await logo.boundingBox();
      const linkBox = await link.boundingBox();
      expect(logoBox.y + logoBox.height).toBeLessThanOrEqual(linkBox.y + 1);
    }
  });
}
