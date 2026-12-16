import { expect, test } from "@playwright/test";

const setup = {
  loggedIn: true, started: false, finished: false, questions: [], answers: [],
  score: 0, points: 0, streak: 0, bestStreak: 0, xp: 0, config: null,
  timedSeconds: 20, msLeft: null, seconds: 0, msToNext: 120_000, top: [], rank: null,
};

for (const [locale, width, groupName, startName, subjectName, receiptTitle, noLimit, seconds, touch] of [
  ["cs", 320, "Obtížnost", "Začít kvíz", "Matematika", "Před startem", "Bez časového limitu", "20 s na otázku", true],
  ["de", 1280, "Schwierigkeit", "Quiz starten", "Mathematik", "Vor dem Start", "Ohne Zeitlimit", "20 s pro Frage", false],
]) {
  test.describe(locale, () => {
    test.use({ hasTouch: touch });

    test("difficulty works as one radio group and submits the chosen level", async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      if (touch) await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript((touch) => {
        localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
        localStorage.setItem("fontSize", "large");
        if (!touch) localStorage.setItem("motion", "off");
      }, touch);
      const posts = [];
      await page.route("**/api/denni-kviz", (route) => {
        if (route.request().method() === "GET") return route.fulfill({ json: setup });
        posts.push(route.request().postDataJSON());
        return route.fulfill({ status: 503, json: {} });
      });
      await page.goto(`/${locale}/denni-kviz`);
      const group = page.getByRole("group", { name: new RegExp(`^${groupName}:`) });
      const levels = group.getByRole("radio");
      await expect(levels).toHaveCount(5);
      await expect(levels.nth(2)).toBeChecked();
      const receipt = page.getByRole("region", { name: receiptTitle });
      const values = receipt.locator("dd");
      await expect(values).toHaveCount(3);
      await expect(values.nth(1)).toHaveText(/^3 · /);
      await expect(values.nth(2)).toHaveText(noLimit);
      if (touch) {
        const label = levels.nth(4).locator("..");
        const box = await label.boundingBox();
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        await label.locator("span").tap();
      } else {
        await levels.nth(2).focus();
        await page.keyboard.press("ArrowRight");
        await expect(levels.nth(3)).toBeFocused();
        await expect(levels.nth(3)).toHaveCSS("outline-style", "solid");
        await page.keyboard.press("ArrowRight");
        await expect(levels.nth(4)).toBeFocused();
        await page.keyboard.press("Tab");
        await expect(page.getByRole("checkbox")).toBeFocused();
      }
      await expect(group.locator("input:checked")).toHaveCount(1);
      await expect(levels.nth(4)).toBeChecked();
      const subject = page.getByRole("button", { name: subjectName, exact: true });
      const timer = page.getByRole("checkbox");
      if (touch) {
        await subject.tap();
        await timer.tap();
      } else {
        await subject.press("Space");
        await timer.press("Space");
      }
      await expect(values.nth(0)).toHaveText(subjectName);
      await expect(values.nth(1)).toHaveText(/^5 · /);
      await expect(values.nth(2)).toHaveText(seconds);
      if (!touch) await timer.press("Space");
      await expect(values.nth(2)).toHaveText(touch ? seconds : noLimit);
      expect(posts).toHaveLength(0);
      await page.getByRole("button", { name: startName, exact: true }).click();
      await expect.poll(() => posts).toEqual([{ action: "start", subject: "MATEMATIKA", difficulty: 5, timed: touch }]);
      await expect(receipt).toBeVisible();
      await expect(values.nth(0)).toHaveText(subjectName);
    });
  });
}
