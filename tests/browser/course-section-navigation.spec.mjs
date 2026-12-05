import { expect, test } from "@playwright/test";

// Run with NODE_OPTIONS="--require=${PWD}/tests/browser/fixtures/course-section-navigation.cjs".
const path = "/kurzy/zakladni/fixture-disclosure";
const query = "?predmet=matematika&trida=3";

for (const [locale, width, label, courseTitle, testTitle] of [
  ["cs", 320, "Sekce kurzu", "Kurzy", "Testy"],
  ["de", 390, "Kursbereiche", "Kurse", "Tests"],
]) {
  test(`${locale}: jump past the course levels to Tests on a ${width}px screen`, async ({ page }) => {
    test.skip(!process.env.NODE_OPTIONS?.includes("course-section-navigation.cjs"), "Requires the synthetic course fixture.");
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
      localStorage.setItem("fontSize", "large");
    });
    const relative = `/${locale}${path}${query}`;
    await page.goto(relative);
    const nav = page.getByRole("navigation", { name: label });
    const course = nav.getByRole("link", { name: courseTitle, exact: true });
    const tests = nav.getByRole("link", { name: testTitle, exact: true });
    await expect(course).toHaveAttribute("href", "#kurzy-kurzu");
    await expect(tests).toHaveAttribute("href", "#testy-kurzu");
    await expect(course).toHaveCSS("border-top-left-radius", "6px");
    await expect(tests).toHaveCSS("border-top-left-radius", "6px");
    const box = await tests.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    await course.focus();
    await page.keyboard.press("Tab");
    await expect(tests).toBeFocused();
    await expect(tests).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(url => url.pathname + url.search + url.hash === relative + "#testy-kurzu");
    const heading = page.getByRole("heading", { name: testTitle, exact: true });
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    const header = await page.locator(".site-header").boundingBox();
    expect((await heading.boundingBox()).y).toBeGreaterThanOrEqual(header.y + header.height);
    await page.keyboard.press("Tab");
    await expect(page.locator('.sw-sec[data-kind="test"] a.sw-stage-link').first()).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL(url => url.pathname + url.search + url.hash === relative);
    await expect(page.locator(".sw-back")).toHaveAttribute("href", `/${locale}/kurzy/zakladni${query}#vyber-kurzu`);
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, reducedMotion: "reduce" });
  test("native Course shortcut and direct fragment both land on the headings", async ({ page }) => {
    test.skip(!process.env.NODE_OPTIONS?.includes("course-section-navigation.cjs"), "Requires the synthetic course fixture.");
    await page.goto("/en" + path);
    const courses = page.getByRole("navigation", { name: "Course sections" }).getByRole("link", { name: "Courses" });
    await courses.press("Enter");
    await expect(page.getByRole("heading", { name: "Courses", exact: true })).toBeFocused();
    await page.goto("/en" + path + query + "#testy-kurzu");
    await expect(page.getByRole("heading", { name: "Tests", exact: true })).toBeInViewport();
  });
});
