import { expect, test } from "@playwright/test";

const source = "Your device is set to reduce motion.";
const motion = (page) => page.getByRole("switch", { name: "Animations", exact: true });

test("device motion overrides the switch without overwriting the site preference", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en/nastaveni");
  const control = motion(page);
  await expect(control).toHaveAttribute("aria-checked", "true");
  await control.focus();
  await page.keyboard.press("Space");
  await expect(control).toHaveAttribute("aria-checked", "false");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(control).toHaveAttribute("aria-disabled", "true");
  await expect(control).toHaveAccessibleDescription(new RegExp(source));
  await expect(control).toBeFocused();
  await page.keyboard.press("Space");
  expect(await page.evaluate(() => localStorage.getItem("motion"))).toBe("off");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(control).toBeEnabled();
  await expect(control).toHaveAttribute("aria-checked", "false");
  await page.keyboard.press("Space");
  await expect(control).toHaveAttribute("aria-checked", "true");
  expect(await page.evaluate(() => localStorage.getItem("motion"))).toBeNull();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(control).toHaveAttribute("aria-checked", "false");
  await expect(control).toHaveAttribute("aria-disabled", "true");
  await expect(page.locator("html")).not.toHaveAttribute("data-motion");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(control).toBeEnabled();
  await expect(control).toHaveAttribute("aria-checked", "true");
});
