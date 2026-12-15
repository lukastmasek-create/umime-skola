import { expect, test } from "@playwright/test";

const course = { slug: "test-geometry", title: "Test geometry", category: "ZAKLADNI", subject: null, grade: null, questions: 10 };

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("fontSize", "large");
    localStorage.setItem("motion", "off");
  });
});

test("mobile course failure offers retry while the sets request is still pending", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 750 });
  let calls = 0;
  let setCalls = 0;
  let releaseSets;
  const setsGate = new Promise(resolve => { releaseSets = resolve; });
  await page.route("**/api/live/sets", async route => {
    setCalls++;
    await setsGate;
    await route.fulfill({ status: 401, json: { error: "unauthorized" } });
  });
  await page.route("**/api/live/courses", route => ++calls === 1
    ? route.fulfill({ status: 503, json: { error: "unavailable" } })
    : route.fulfill({ json: [course] }));
  try {
    await page.goto("/cs/hrat-spolecne/nova");
    const search = page.getByPlaceholder("Hledej kurz…");
    const retry = page.getByRole("button", { name: "Zkusit znovu", exact: true });
    await expect(page.getByRole("status").filter({ hasText: "Kurzy se nepodařilo načíst." })).toBeVisible();
    await expect(retry).toBeVisible();
    const box = await retry.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    await search.fill("geometry");
    await page.keyboard.press("Tab");
    await expect(retry).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(search).toBeFocused();
    await expect(search).toHaveValue("geometry");
    await expect(page.getByRole("option", { name: "Test geometry" })).toBeVisible();
    expect(calls).toBe(2);
    expect(setCalls).toBe(1);
    releaseSets();
    await page.getByText("Moje sady", { exact: true }).click();
    await expect(page.getByText("Vlastní sady otázek jsou pro přihlášené.", { exact: false })).toBeVisible();
  } finally { releaseSets(); }
});

test("empty catalog and unmatched filter are distinct from a request failure", async ({ page }) => {
  let empty = true;
  await page.route("**/api/live/sets", route => route.fulfill({ status: 401, json: { error: "unauthorized" } }));
  await page.route("**/api/live/courses", route => route.fulfill({ json: empty ? [] : [course] }));
  await page.goto("/en/hrat-spolecne/nova");
  await expect(page.getByText("No courses with questions are available.", { exact: true })).toBeVisible();
  const retry = page.getByRole("button", { name: "Try again", exact: true });
  await expect(retry).toHaveCount(0);
  empty = false;
  await page.reload();
  await expect(page.getByRole("option", { name: "Test geometry" })).toBeVisible();
  await page.getByPlaceholder("Search courses…").fill("unmatched");
  await expect(page.getByText("No courses match your search.", { exact: true })).toBeVisible();
  await expect(retry).toHaveCount(0);
});

test("the selected course stays visible behind an accentless search and can be cleared", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 750 });
  await page.route("**/api/live/sets", route => route.fulfill({ status: 401, json: { error: "unauthorized" } }));
  await page.route("**/api/live/courses", route => route.fulfill({ json: [
    { ...course, slug: "czech-spelling", title: "Vyjmenovaná slova", grade: 5 },
    { ...course, slug: "czech-sentences", title: "Větné členy", grade: 6 },
  ] }));
  await page.goto("/cs/hrat-spolecne/nova");
  const search = page.getByRole("searchbox", { name: "Hledej kurz…" });
  const create = page.getByRole("button", { name: "Založit hru", exact: true });
  await search.fill("vyjmenovana");
  await expect(page.getByRole("option", { name: /Vyjmenovaná slova/ })).toBeVisible();
  await search.press("Tab");
  await page.keyboard.press("Enter");
  await search.fill("vetne");
  await expect(page.getByRole("option", { name: /Vyjmenovaná slova/ })).toHaveCount(0);
  await expect(page.getByRole("option", { name: /Větné členy/ })).toBeVisible();
  const selected = page.getByRole("status").filter({ hasText: "Vybraný kurz" });
  await expect(selected).toContainText("Vyjmenovaná slova");
  await expect(create).toBeEnabled();

  const clear = page.getByRole("button", { name: "Zrušit výběr kurzu" });
  await expect(clear).toBeVisible();
  expect((await clear.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await clear.press("Enter");
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("vetne");
  await expect(selected).toHaveCount(0);
  await expect(create).toBeDisabled();
});
