import { expect, test } from "@playwright/test";

const catalogue = "/cs/kurzy/zakladni";
const mathCard = (page) => page.locator('.sc-card[href*="predmet=matematika"]');
const isProgress = (url) => url.pathname === "/api/predmety";
const account = {
  loggedIn: true, name: "Test Student", avatar: "robot", title: null,
  points: 0, school: null, unlocks: [], level: 1, xp: 0,
  percent: 0, neededForNext: 60, intoLevel: 0,
};
const progress = (total, done) => ({ loggedIn: true, subjects: { matematika: { total, done } } });

test.skip(!process.env.TEST_DATABASE_URL, "Requires courses in the disposable browser-test database.");

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("subject progress follows the grade and hides stale data while it loads", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/profil?summary=1", (route) => route.fulfill({ json: account }));
  const card = mathCard(page);
  let release;
  let received = false;
  const waitForGrade = new Promise((resolve) => { release = resolve; });

  await page.route(isProgress, async (route) => {
    const url = new URL(route.request().url());
    const grade = url.searchParams.get("trida");
    if (url.searchParams.get("category") !== "zakladni") return route.fulfill({ status: 400 });
    const total = Number(await card.locator(".sc-count").innerText());
    if (grade === "3") {
      received = true;
      await waitForGrade;
    }
    await route.fulfill({ json: progress(total, grade === "3" ? 0 : total) });
  });

  await page.goto(catalogue);
  await expect(card).toBeVisible();
  const allCount = Number(await card.locator(".sc-count").innerText());
  await expect(card).toHaveAccessibleDescription(`Dokončeno: ${allCount} z ${allCount}`);
  const grade = page.locator('.gs-track a[href*="trida=3"]');
  try {
    await grade.focus();
    await page.keyboard.press("Enter");
    await expect(grade).toHaveAttribute("aria-current", "page");
    await expect.poll(() => received).toBe(true);
    await expect(card.locator(".sc-bar")).toHaveCount(0);
  } finally {
    release();
  }
  const gradeCount = Number(await card.locator(".sc-count").innerText());
  expect(gradeCount).toBeGreaterThan(0);
  await expect(card).toHaveAccessibleDescription(`Dokončeno: 0 z ${gradeCount}`);
  await expect(card.locator(".sc-bar > span:last-child")).toHaveCSS("width", "0px");
  await page.goBack();
  await expect(card).toHaveAccessibleDescription(`Dokončeno: ${allCount} z ${allCount}`);
});

test("does not display stale mismatched totals as learning progress", async ({ page }) => {
  await page.route("**/api/profil?summary=1", (route) => route.fulfill({ json: account }));
  const card = mathCard(page);
  await page.route(isProgress, async (route) => {
    const total = Number(await card.locator(".sc-count").innerText());
    await route.fulfill({ json: progress(total + 1, total) });
  });
  const result = page.waitForResponse((response) => isProgress(new URL(response.url())));
  await page.goto("/en/kurzy/zakladni?trida=3");
  const response = await result;
  expect(response.url()).toContain("category=zakladni&trida=3");
  await response.finished();
  await expect(card).toBeVisible();
  await expect(card).not.toHaveAttribute("aria-describedby");
  await expect(card.locator(".sc-bar")).toHaveCount(0);
});
