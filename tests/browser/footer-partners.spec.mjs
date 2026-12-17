import { expect, test } from "@playwright/test";

for (const [locale, heading, width, home] of [
  ["cs", "Partneři", 390, false], ["en", "Partners", 1280, false],
  ["cs", "Partneři", 320, true], ["en", "Partners", 1440, true],
]) {
  test(`the ${locale} footer lists both partners at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
    await page.goto(home ? `/${locale}` : `/${locale}/o-nas`);
    const footer = page.getByRole("contentinfo");
    const section = footer.getByRole("region", { name: heading, exact: true });
    await expect(section.getByRole("heading")).toHaveCount(0);
    await expect(section.getByRole("link")).toHaveCount(2);
    await page.evaluate(() => document.fonts.ready);
    const crest = footer.locator(".sf-forge");
    if (home) {
      await expect(crest).toBeVisible();
      await expect(crest).toHaveAttribute("aria-hidden", "true");
      const camp = await footer.locator(".npc-invite").boundingBox();
      expect(camp.y + camp.height).toBeLessThan((await crest.boundingBox()).y);
    } else {
      await expect(crest).toBeHidden();
    }
    const legalPanel = await footer.locator(".sf-panel").first().boundingBox();
    const partnerPanel = await section.boundingBox();
    expect(partnerPanel.x).toBeGreaterThanOrEqual(legalPanel.x);
    expect(partnerPanel.x + partnerPanel.width).toBeLessThanOrEqual(legalPanel.x + legalPanel.width);
    for (const [name, url] of [["INFIS", "https://infis.cz/"], ["SIT Port", "https://sitport.cz/"]]) {
      const link = section.getByRole("link", { name: new RegExp(`^${home ? "Partner " : ""}${name} \\(`, "i") });
      await expect(link).toHaveAttribute("href", url);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
      const label = link.locator(".sf-partner-label");
      if (home) {
        await expect(label).toBeVisible();
        await expect(label).toHaveText("Partner");
      } else {
        await expect(label).toBeHidden();
      }
      await expect(link).not.toHaveClass(/footer-link/);
      expect(await link.evaluate(el => getComputedStyle(el, "::before").content)).toBe("none");
      const logo = link.getByRole("img", { name, exact: true });
      await logo.scrollIntoViewIfNeeded();
      await expect(logo).toBeVisible();
      await expect.poll(() => logo.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    }
  });
}
