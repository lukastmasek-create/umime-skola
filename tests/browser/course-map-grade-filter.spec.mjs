import { expect, test } from "@playwright/test";

test.skip(!process.env.TEST_DATABASE_URL, "Requires courses in the disposable browser-test database.");

test("course map keeps status filters and counts within the selected grade", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/opakovani?map=1", (route) => route.fulfill({ json: { loggedIn: false, courses: {} } }));
  await page.goto("/cs/mapa");

  const grade = page.getByLabel("Třída", { exact: true });
  const result = page.getByRole("status").filter({ hasText: "Kurzy na mapě:" });
  const globalCount = await result.textContent();
  const review = page.locator('main .refresh-map a[href="/cs/opakovani"]');
  await expect(review).toHaveAttribute("href", "/cs/opakovani");
  const values = await grade.locator("option").evaluateAll((options) => options.map((o) => o.value).filter(Boolean));
  expect(values.length).toBeGreaterThan(1);

  await grade.selectOption(values[0]);
  const gradeCount = await result.textContent();
  expect(Number(gradeCount.split(": ").at(-1))).toBeLessThan(Number(globalCount.split(": ").at(-1)));
  const status = page.getByRole("group", { name: "Stav kurzu" });
  const mastered = status.getByRole("button", { name: /^Zvládnutý/ });
  await mastered.focus();
  await page.keyboard.press("Enter");
  await expect(mastered).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("status").filter({ hasText: "Tomuto filtru neodpovídá žádný kurz." })).toBeVisible();
  await expect(grade).toHaveValue(values[0]);

  await status.getByRole("button", { name: /^Všechny kurzy/ }).click();
  await expect(result).toHaveText(gradeCount);
  await grade.selectOption("");
  await expect(result).toHaveText(globalCount);
});
