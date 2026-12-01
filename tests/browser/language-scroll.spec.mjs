import { test, expect } from "@playwright/test";

test("the last language is reachable in a short landscape viewport", async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 320 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs");
  const trigger = page.locator('button[aria-controls="language-menu"]');
  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  const menu = page.locator("#language-menu");
  const last = menu.getByRole("link", { name: "Français", exact: true });
  await expect(menu.getByRole("link").first()).toBeFocused();
  await expect(menu).toHaveCSS("overflow-y", "auto");
  await page.keyboard.press("End");
  await expect(last).toBeFocused();
  await expect(last).toBeInViewport({ ratio: 1 });
  expect(await menu.evaluate(el => el.scrollHeight > el.clientHeight && el.scrollTop > 0 &&
    el.getBoundingClientRect().bottom <= innerHeight)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});
