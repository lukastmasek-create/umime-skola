import { expect, test } from "@playwright/test";

for (const [locale, width, filters, newTag, world, all, touch] of [
  ["cs", 320, "Filtry", "Novinky", "Pirátský", "Vše", true],
  ["de", 390, "Filter", "Neu", "Piraten", "Alle", false],
]) {
  test.describe(locale, () => {
    test.use({ hasTouch: touch });

    test("active filter groups remain visible when mobile filters are closed", async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      if (touch) await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript((touch) => {
        localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
        localStorage.setItem("fontSize", "large");
        if (!touch) localStorage.setItem("motion", "off");
      }, touch);
      await page.route("**/api/trh", route => route.fulfill({ json: { offers: [] } }));
      await page.route("**/api/shop", route => route.fulfill({ json: { loggedIn: false } }));
      await page.route("**/api/shop?history=1", route => route.fulfill({ json: { history: [] } }));
      await page.goto(`/${locale}/trziste`);
      const button = page.getByRole("button", { name: new RegExp(`^${filters}`) });
      await expect(button).toHaveAttribute("aria-expanded", "false");
      const box = await button.boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      if (touch) {
        await button.tap();
      } else {
        await button.press("Enter");
        await expect(button).toBeFocused();
        await expect(button).toHaveCSS("box-shadow", /rgb/);
      }

      const tag = page.getByRole("button", { name: newTag, exact: true });
      const worldOption = page.getByRole("checkbox", { name: new RegExp(`^${world}`) });
      await tag.click();
      await worldOption.press("Space");
      await expect(worldOption).not.toBeChecked();
      await expect(button).toHaveAccessibleName(`${filters} (2)`);
      await button.press("Enter");
      await expect(button).toHaveAttribute("aria-expanded", "false");
      await expect(button).toHaveAccessibleName(`${filters} (2)`);
      await expect(tag).toBeHidden();
      await button.press("Enter");
      await worldOption.press("Space");
      await expect(button).toHaveAccessibleName(`${filters} (1)`);
      const group = tag.locator("..");
      await group.getByRole("button", { name: all, exact: true }).click();
      await expect(button).toHaveAccessibleName(filters);
      const panelId = await button.getAttribute("aria-controls");
      expect(await tag.evaluate((el, id) => document.getElementById(id)?.contains(el), panelId)).toBe(true);
    });
  });
}
