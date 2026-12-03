import { expect, test } from "@playwright/test";

const email = "ucime.se.hrou@seznam.cz";

async function emailLines(link) {
  return link.evaluate((node) => {
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    const lines = new Map();
    const range = document.createRange();
    const { left, right } = node.getBoundingClientRect();
    let fits = true;
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
      if (text.parentElement.closest("svg")) continue;
      for (let i = 0; i < text.length; i++) {
        const letter = text.data[i];
        if (!letter.trim()) continue;
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        const box = range.getBoundingClientRect();
        const y = Math.round(box.top);
        lines.set(y, (lines.get(y) ?? "") + letter);
        fits &&= box.left >= left - 1 && box.right <= right + 1
          && box.left >= 0 && box.right <= innerWidth + 1;
      }
    }
    return { lines: [...lines.values()], fits };
  });
}

for (const width of [320, 390, 1280]) {
  test(`the footer email stays readable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(() => {
      localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
      localStorage.setItem("fontSize", "large");
    });
    await page.goto(width === 1280 ? "/en/o-nas" : "/cs");
    const contact = page.locator("footer.site-footer .sf-contact");
    const link = contact.locator(`[href="mailto:${email}"]`);
    await expect(link).toHaveAccessibleName(email);
    await link.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    const result = await emailLines(link);
    expect(result.fits).toBe(true);
    expect(result.lines.join("")).toBe(email);
    expect(result.lines.at(-1)).toMatch(/seznam\.cz$/);
    if (width === 1280) expect(result.lines).toEqual([email]);
    await link.focus();
    await expect(link).toBeFocused();
    expect((await link.boundingBox()).height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press("Tab");
    await expect(contact.getByRole("link", { name: /Instagram/ })).toBeFocused();
  });
}

test.describe("native email link", () => {
  test.use({ javaScriptEnabled: false });
  test("keeps the complete mailto address", async ({ page }) => {
    await page.goto("/cs/o-nas");
    const link = page.locator("footer.site-footer").getByRole("link", { name: email, exact: true });
    await expect(link).toHaveAttribute("href", `mailto:${email}`);
  });
});
