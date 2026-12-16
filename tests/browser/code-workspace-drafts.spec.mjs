import { expect, test } from "@playwright/test";

test("code workspace keeps drafts when switching with the keyboard, without keeping hidden previews running", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 840 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cs/code#cviceni");

  const modes = page.getByRole("tablist", { name: "Režim" });
  const practice = modes.getByRole("tab", { name: "Cvičení" });
  const free = modes.getByRole("tab", { name: "Volný editor" });
  const scratch = modes.getByRole("tab", { name: "Čistý list" });
  const exercise = page.getByRole("tabpanel", { name: "Cvičení" });
  const blank = exercise.getByRole("textbox", { name: /^Místo/ }).first();

  await blank.fill("Rozpracováno");
  await practice.focus();
  await page.keyboard.press("ArrowRight");
  await expect(free).toBeFocused();
  await expect(practice).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("End");
  await expect(scratch).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Enter");
  await expect(free).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Tab");
  const editor = page.getByRole("tabpanel", { name: "Volný editor" });
  await expect(editor).toBeFocused();
  const draft = editor.getByRole("textbox", { name: "Kód editoru" });
  const code = "<h1>Moje rozpracovaná stránka</h1>";
  await draft.fill(code);
  await expect(editor.locator("iframe")).toHaveAttribute("srcdoc", code);
  await expect(editor.locator("iframe")).toHaveAttribute("sandbox", "allow-scripts");

  await free.focus();
  await page.keyboard.press("Home");
  await page.keyboard.press("Space");
  await expect(blank).toHaveValue("Rozpracováno");
  await expect(editor.locator("iframe")).toHaveCount(0);

  await free.click();
  await expect(draft).toHaveValue(code);
  await page.reload();
  await expect(blank).toHaveValue("");
});
