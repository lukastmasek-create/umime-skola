import { expect, test } from "@playwright/test";

const lesson = "/cs/materialy/fyzika/slunecni-soustava";

test("resetting a study deck retains focus, another deck, and quiz feedback", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(lesson);
  const inline = page.locator(".study-flashcards").first();
  const review = page.locator(".study-topic .study-flashcards");
  const reset = inline.getByRole("button", { name: "Skrýt všechny odpovědi" });
  const first = inline.locator(".study-flip").first();

  await expect(reset).toBeDisabled();
  await first.focus();
  await first.press("Enter");
  await expect(first).toHaveAccessibleName("Merkur");
  await expect(first).toBeFocused();
  await expect(reset).toBeEnabled();

  const otherCard = review.locator(".study-flip").first();
  await otherCard.click();
  await page.locator(".study-topic .study-choice").first().click();
  await expect(page.locator(".study-topic .study-feedback")).toBeVisible();

  await reset.focus();
  await reset.press("Enter");
  await expect(reset).toBeFocused();
  await expect(reset).toBeDisabled();
  await expect(inline.getByRole("status")).toHaveText("Všechny odpovědi jsou skryté.");
  await expect(inline.locator("[data-turned]")).toHaveCount(0);
  await expect(first).toBeVisible();
  await expect(otherCard).toHaveAttribute("data-turned", "true");
  await expect(page.locator(".study-topic .study-feedback")).toBeVisible();
});

test.describe("flashcards with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("native summaries disclose and hide answers without dead reset controls", async ({ page }) => {
    await page.goto(lesson);
    const inline = page.locator(".study-flashcards").first();
    const card = inline.locator("details").filter({ hasText: "1. od Slunce" });
    const answer = card.getByText("Merkur", { exact: true });
    const summary = card.locator("summary");
    await expect(inline.getByRole("button", { name: "Skrýt všechny odpovědi" })).toHaveCount(0);
    await expect(answer).toBeHidden();
    await summary.focus();
    await summary.press("Space");
    await expect(answer).toBeVisible();
    await summary.press("Enter");
    await expect(answer).toBeHidden();
    await expect(summary).toBeFocused();
  });
});
