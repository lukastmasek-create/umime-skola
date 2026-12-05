import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("fontSize", "large");
    localStorage.setItem("motion", "off");
  });
  await page.route("**/api/live/courses", route => route.fulfill({ json: [
    { slug: "test-geometry", title: "Test geometry", category: "ZAKLADNI", subject: null, grade: null, questions: 10 },
  ] }));
  await page.route("**/api/live/sets", route => route.fulfill({ status: 401, json: { error: "unauthorized" } }));
});

test("arrow keys choose a question source and Tab leaves the group", async ({ page }) => {
  await page.goto("/en/hrat-spolecne/nova");
  const source = page.getByRole("radiogroup", { name: "Where the questions come from" });
  const course = source.getByRole("radio", { name: "From a course" });
  const sets = source.getByRole("radio", { name: "My sets" });
  const chosen = page.getByRole("option", { name: "Test geometry" });
  await expect(course).toBeChecked();
  await chosen.click();
  await page.getByPlaceholder("Search courses…").focus();
  await page.keyboard.press("Shift+Tab");
  await expect(course).toBeFocused();
  await expect(course.locator("..").locator("label")).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("ArrowRight");
  await expect(sets).toBeFocused();
  await expect(sets).toBeChecked();
  await expect(page.getByText("Custom question sets are for signed-in users.", { exact: false })).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(course).toBeChecked();
  await expect(chosen).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Tab");
  await expect(page.getByPlaceholder("Search courses…")).toBeFocused();
});

test.describe("touch", () => {
  test.use({ viewport: { width: 320, height: 750 }, hasTouch: true, isMobile: true });
  test("Czech source cards remain within the phone viewport and are tappable", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/cs/hrat-spolecne/nova");
    const source = page.getByRole("radiogroup", { name: "Odkud budou otázky" });
    const sets = source.getByRole("radio", { name: "Moje sady" });
    const label = sets.locator("..").locator("label");
    await expect(label).toBeVisible();
    const box = await label.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    await label.tap();
    await expect(sets).toBeChecked();
    await expect(label.getByText("✓", { exact: true })).toBeVisible();
    await expect(page.getByText("Vlastní sady otázek jsou pro přihlášené.", { exact: false })).toBeVisible();
  });
});
