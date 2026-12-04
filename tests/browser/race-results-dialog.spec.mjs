import { expect, test } from "@playwright/test";

test("the finished race starts on the score, keeps Tab in results, and exits to setup", async ({ page }) => {
  test.setTimeout(155_000);
  await page.setViewportSize({ width: 390, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("umime:zavod-promen:settings", JSON.stringify({ avatar: "robot", subject: "mix", tempo: "fast" }));
    // This test checks a real full race and its DOM, not WebGL pixels. Avoid GPU
    // drawing in software Chromium and let the engine use its own capped time step.
    for (const context of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
      if (!context) continue;
      for (const method of ["drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced"]) {
        if (typeof context.prototype[method] === "function") context.prototype[method] = () => {};
      }
    }
    const now = performance.now.bind(performance);
    performance.now = () => now() * 4;
    setInterval(() => {
      const warning = document.querySelector(".zp-warning")?.textContent ?? "";
      const key = warning.match(/klávesa ([1-4])/)?.[1] ??
        [["postavičku", "1"], ["auto", "2"], ["loď", "3"], ["letadlo", "4"]]
          .find(([form]) => warning.includes("proměň se v " + form))?.[1];
      if (!key || document.querySelector("[role=dialog], dialog[open]")) return;
      const button = [...document.querySelectorAll(".zp-form")].find((item) => item.querySelector("kbd")?.textContent === key);
      if (button?.getAttribute("aria-pressed") !== "true") {
        window.dispatchEvent(new KeyboardEvent("keydown", { key }));
      }
    }, 100);
  });

  await page.goto("/cs/zavod-promen");
  const start = page.getByRole("button", { name: "Na start!" });
  await start.press("Enter");
  await expect(page.getByRole("button", { name: "Pauza", exact: true })).toBeVisible({ timeout: 20_000 });
  const result = page.getByRole("dialog");
  await expect(result).toBeVisible({ timeout: 120_000 });
  await expect(result.getByRole("heading", { level: 2 })).toBeFocused();
  await expect(result.getByRole("heading", { name: "Co si zopakovat" })).toHaveCount(1);
  expect(await result.evaluate((el) => el.scrollTop)).toBe(0);
  await page.keyboard.press("Tab");
  await expect(result.getByRole("button", { name: "Závodit znovu" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(result.getByRole("button", { name: "Změnit nastavení" })).toBeFocused();
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => document.activeElement === document.body ||
    Boolean(document.activeElement?.closest("dialog[open]")))).toBe(true);
  await result.getByRole("button", { name: "Závodit znovu" }).focus();
  await page.keyboard.press("Escape");
  await expect(result).toBeHidden();
  await expect(start).toBeFocused();
});
