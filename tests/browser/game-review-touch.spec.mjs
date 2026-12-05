import { expect, test } from "@playwright/test";

// These course result panels normally need a populated course database.
// Use their shared native markup with the app's production styles instead.
async function mountReview(page, label) {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("fontSize", "large");
    localStorage.setItem("motion", "off");
  });
  await page.goto("/cs/stale-hry");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  await expect(page.locator("html")).toHaveCSS("font-size", "20px");
  await page.evaluate((label) => {
    const fixture = document.createElement("section");
    fixture.className = "game-page";
    fixture.style.cssText = "position:fixed;inset:5px;z-index:2147483647;background:var(--background);padding:10px";
    fixture.innerHTML = '<button type="button">Before</button><details class="game-result-review text-sm"><summary></summary><ul class="mt-3"><li>Review answer</li></ul></details><button type="button">After</button>';
    fixture.querySelector("summary").textContent = label;
    document.body.appendChild(fixture);
  }, label);
  const review = page.locator("details.game-result-review");
  await expect(review).toHaveCSS("background-color", "rgb(16, 41, 64)");
  return { review, summary: review.locator("summary"), answer: review.locator("li") };
}

test.describe("touch", () => {
  test.use({ viewport: { width: 320, height: 650 }, hasTouch: true, isMobile: true });
  for (const label of ["📚 Co si zopakovat (2)", "Fehler aus dieser Runde noch einmal ansehen (12)"]) {
    test(`review has a full tap row at 320px: ${label}`, async ({ page }) => {
      const { review, summary, answer } = await mountReview(page, label);
      await expect(answer).toBeHidden();
      const box = await summary.boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
      await summary.tap({ position: { x: box.width - 8, y: box.height - 8 } });
      await expect(review).toHaveAttribute("open", "");
      await expect(answer).toBeVisible();
      await summary.tap();
      await expect(answer).toBeHidden();
    });
  }
});

test("Tab, Space and Enter preserve native keyboard behavior", async ({ page }) => {
  const { summary, answer } = await mountReview(page, "Review mistakes");
  await page.getByRole("button", { name: "Before", exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(summary).toBeFocused();
  await expect(summary).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Space");
  await expect(answer).toBeVisible();
  await expect(summary).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(answer).toBeHidden();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "After", exact: true })).toBeFocused();
});
