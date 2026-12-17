import { expect, test } from "@playwright/test";

const gradeFiveHub = "/cs/kurzy/zakladni/matematika/5-trida";
const guide = page => page.getByRole("link", { name: "Matematika pro 5. třídu", exact: true });
const searchHref = (locale, query) => `/${locale}/hledat?${new URLSearchParams({ q: query })}`;

test("a Czech fifth-grade math search guides a keyboard user to the existing worked examples", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.goto("/cs/hledat");
  const field = page.getByRole("searchbox");
  await field.fill("matematika 5. trida");
  await field.press("Enter");
  await expect(page).toHaveURL(url => url.searchParams.get("q") === "matematika 5. trida");
  await expect(guide(page)).toHaveCount(1);
  await expect(guide(page)).toHaveAccessibleDescription("Řešené příklady a procvičování");
  await expect(guide(page)).toHaveAttribute("href", gradeFiveHub);
  await expect(page.getByText("Nic jsme nenašli. Zkus jiný název nebo téma.")).toHaveCount(0);
  await page.getByRole("link", { name: "Vymazat hledání" }).focus();
  await page.keyboard.press("Tab");
  await expect(guide(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(url => url.pathname === gradeFiveHub && !url.search);
  await expect(page.getByRole("heading", { name: "Řešené příklady a cvičení" })).toBeVisible();
  await page.goBack();
  await expect(guide(page)).toBeVisible();
  await expect(field).toHaveValue("matematika 5. trida");
});

test("strict aliases only recommend the guide for the right grade, subject and Czech locale", async ({ page }) => {
  for (const [locale, query, count] of [
    ["cs", "5. ročník — MATEMATIKA", 1],
    ["cs", "matematika pro pátou třídu", 1],
    ["cs", "matematika 6. třída", 0],
    ["cs", "matematika 15. třída", 0],
    ["cs", "matematika pro 5. a 6. třídu", 0],
    ["cs", "5. třída", 0],
    ["cs", "matematika", 0],
    ["en", "matematika 5. třída", 0],
  ]) {
    await page.goto(searchHref(locale, query));
    await expect(guide(page)).toHaveCount(count);
  }
  await page.goto("/cs/hledat?q=matematika+5.+trida&q=matematika");
  await expect(guide(page)).toHaveCount(0);
});

test("the native guide works without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    await page.goto(searchHref("cs", "Matematika pro 5. třídu"));
    await expect(guide(page)).toBeVisible();
    await expect(guide(page)).toHaveAttribute("href", gradeFiveHub);
    await guide(page).click();
    await expect(page).toHaveURL(url => url.pathname === gradeFiveHub);
    await expect(page.getByRole("heading", { name: "Řešené příklady a cvičení" })).toBeVisible();
  } finally { await page.close(); }
});
