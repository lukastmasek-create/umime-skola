import { test, expect } from "@playwright/test";

const subject = "materialy/informatika";
const topic = "algoritmy";

test("Czech mobile topic link returns to the matching level", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto(`/cs/${subject}/${topic}`);
  const back = page.getByRole("article").getByRole("link", { name: "Informatika", exact: true });
  await expect(back).toHaveAttribute("href", `/cs/${subject}#uroven-2`);
  expect((await back.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await page.locator("main").focus();
  await page.keyboard.press("Tab");
  await expect(back).toBeFocused();
  await expect(back).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`/cs/${subject}#uroven-2$`));
  const level = page.getByRole("heading", { name: "Základní učivo", exact: true });
  await expect(level).toBeInViewport();
  const header = await page.locator(".site-header").boundingBox();
  expect((await level.boundingBox()).y).toBeGreaterThanOrEqual(header.y + header.height);
  await expect(level).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`/cs/${subject}/${topic}$`));
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("English topic returns to the same level with a native link", async ({ page }) => {
    await page.goto(`/en/${subject}/${topic}`);
    const back = page.getByRole("article").getByRole("link", { name: "Computer science", exact: true });
    await back.click();
    await expect(page).toHaveURL(new RegExp(`/en/${subject}#uroven-2$`));
    await expect(page.getByRole("heading", { name: "Core material", exact: true })).toBeInViewport();
  });
});
