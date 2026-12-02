import { test, expect } from "@playwright/test";

const topic = "/cs/materialy/chemie/latky-a-smesi";
const section = "Látka a těleso";

async function checkTableKeyboardAccess(page) {
  await page.goto(topic);
  const contents = page.getByRole("navigation", { name: "Obsah", exact: true });
  await contents.getByRole("link", { name: section, exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: section, exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  const wrapper = page.getByRole("group", { name: section, exact: true });
  await expect(wrapper).toBeFocused();
  await expect(wrapper).toHaveCSS("outline-style", "solid");
  const table = wrapper.getByRole("table");
  const lastColumn = table.getByRole("columnheader", { name: "Částice" });
  await expect(lastColumn).toBeAttached();
  const dimensions = await wrapper.evaluate((el) => ({ width: el.clientWidth, scrollWidth: el.scrollWidth }));
  expect(dimensions.scrollWidth).toBeGreaterThan(dimensions.width);
  for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowRight");
  await expect.poll(async () => {
    const cell = await lastColumn.boundingBox();
    const frame = await wrapper.boundingBox();
    return cell.x + cell.width <= frame.x + frame.width + 1;
  }).toBe(true);
  expect(await page.evaluate(() => window.scrollX)).toBe(0);
  await page.keyboard.press("Tab");
  await expect(wrapper).not.toBeFocused();
}

test("Czech mobile study table scrolls with the keyboard at Large Text", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("fontSize", "large");
  });
  await checkTableKeyboardAccess(page);
  await expect(page.locator("html")).toHaveAttribute("data-font-size", "large");
});

test.describe("without page JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("native Czech table remains reachable at 320 px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await checkTableKeyboardAccess(page);
  });
});
