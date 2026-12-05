import { expect, test } from "@playwright/test";

test.skip(process.env.COURSE_SUBJECT_LINKS_FIXTURE !== "1", "Use with the synthetic course-subject-links fixture.");
test.use({ viewport: { width: 320, height: 900 }, reducedMotion: "reduce" });
test.beforeEach(({ page }) => page.addInitScript(() => {
  localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
  localStorage.setItem("fontSize", "large");
}));

test("Czech course previews name the subject and keep the selected grade", async ({ page }) => {
  await page.goto("/cs/kurzy/zakladni?trida=4");
  await expect(page.locator(".course-paper")).toHaveCount(6);
  const links = page.locator(".catalog-more");
  await expect(links).toHaveCount(2);
  const math = page.getByRole("link", { name: "Všechny kurzy: Matematika (8)", exact: true });
  const physics = page.getByRole("link", { name: "Všechny kurzy: Fyzika (8)", exact: true });
  for (const link of [math, physics]) {
    await expect(link).toBeVisible();
    const bounds = await link.boundingBox();
    expect(bounds?.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
    expect(bounds.height).toBeGreaterThanOrEqual(44);
  }
  await math.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/[?]predmet=matematika&trida=4#vyber-kurzu$/);
  await expect(page.locator(".course-paper")).toHaveCount(8);
  await expect(links).toHaveCount(0);
});

test("English subject destinations remain usable without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 900 } });
  try {
    await page.goto("/en/kurzy/zakladni");
    const physics = page.getByRole("link", { name: "All courses: Physics (8)", exact: true });
    await expect(physics).toHaveAttribute("href", "/en/kurzy/zakladni?predmet=fyzika#vyber-kurzu");
    await physics.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".course-paper")).toHaveCount(8);
  } finally {
    await page.close();
  }
});
