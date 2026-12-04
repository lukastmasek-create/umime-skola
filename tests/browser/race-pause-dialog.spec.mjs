import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("umime:zavod-promen:settings", JSON.stringify({ avatar: "robot", subject: "mix", tempo: "normal" }));
  });
});

async function startRace(page, touch = false) {
  await page.goto("/cs/zavod-promen");
  const start = page.getByRole("button", { name: "Na start!" });
  if (touch) await start.tap();
  else await start.press("Enter");
  await expect(page.getByRole("button", { name: "Pauza", exact: true })).toBeVisible({ timeout: 20_000 });
}

test("keyboard pause contains focus and returns it to the last race control", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await startRace(page);
  const steer = page.getByRole("button", { name: "Do levého pruhu" });
  await steer.focus();
  await page.keyboard.press("p");
  const dialog = page.getByRole("dialog", { name: "Pauza" });
  await expect(dialog).toBeVisible({ timeout: 1_500 });
  const resume = dialog.getByRole("button", { name: "Pokračovat" });
  await expect(resume).toBeFocused();
  await expect(dialog).toHaveJSProperty("open", true);
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Ukončit závod" })).toBeFocused();
  await page.keyboard.press("Tab");
  // The browser may move through its chrome, but not to a control under the dialog.
  expect(await page.evaluate(() => document.activeElement === document.body ||
    Boolean(document.activeElement?.closest("dialog[open]")))).toBe(true);
  await resume.focus();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(steer).toBeFocused();

  await page.keyboard.press("p");
  await expect(resume).toBeFocused();
  await page.keyboard.press("p");
  await expect(dialog).toBeHidden();
  await expect(steer).toBeFocused();
});

test.describe("touch pause", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 568 }, reducedMotion: "reduce" });

  test("resume is visible on a small phone and quit returns to setup", async ({ page }) => {
    await startRace(page, true);
    const pause = page.getByRole("button", { name: "Pauza", exact: true });
    const dialog = page.getByRole("dialog", { name: "Pauza" });
    const resume = dialog.getByRole("button", { name: "Pokračovat" });
    await pause.tap();
    await expect(resume).toBeFocused({ timeout: 1_500 });
    await expect(resume).toBeInViewport();
    await expect(resume).toHaveCSS("min-height", "44px");
    await resume.tap();
    await expect(pause).toBeFocused();

    await pause.tap();
    await dialog.getByRole("button", { name: "Ukončit závod" }).tap();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("button", { name: "Na start!" })).toBeFocused();
    await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
  });
});
