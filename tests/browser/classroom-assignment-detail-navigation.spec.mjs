import { expect, test } from "@playwright/test";

const path = "/cs/tymy/demo-class";
const target = "Měření obvodu";
const titles = ["Dělení", target, "Desetinná čísla", "Práce s grafem", "Souměrnost", "Slovní úlohy"];

test.use({ viewport: { width: 390, height: 820 }, reducedMotion: "reduce" });

test("the selected assignment has keyboard jumps to its details and back", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
    localStorage.setItem("motion", "off");
  });
  let writes = 0;
  await page.route(/\/api\/tymy\/demo-class(?:\/[^?]*)?(?:\?.*)?$/, async route => {
    const request = route.request();
    if (request.method() !== "GET") {
      writes++;
      await route.fulfill({ status: 405 });
      return;
    }
    if (request.url().endsWith("/chat")) {
      await route.fulfill({ json: { messages: [] } });
      return;
    }
    await route.fulfill({ json: {
      id: "demo-class", name: "Ukázková třída", role: "STUDENT", userId: "demo", code: null, joinMode: "OPEN",
      members: [{ id: "demo", name: "Ukázka", email: null, role: "STUDENT", groupId: null }],
      pending: [], groups: [],
      assignments: titles.map((title, i) => ({
        id: `task-${i}`, title, description: "", maxAttempts: 2, passPercent: 70,
        dueAt: null, questions: 8, due: "ok", used: 0, best: 0,
      })),
    } });
  });
  await page.goto(path);
  const selected = page.getByRole("button", { name: new RegExp(target) });
  await selected.press("Enter");
  await expect(selected).toBeFocused();
  await expect(selected).toHaveAttribute("aria-pressed", "true");
  const jump = page.getByRole("link", { name: "Přejít na podrobnosti" });
  await expect(jump).toHaveCount(1);
  await jump.press("Enter");
  const heading = page.getByRole("heading", { name: target, exact: true });
  await expect(heading).toBeFocused();
  const detail = page.getByRole("complementary", { name: target, exact: true });
  await expect(detail.getByRole("link", { name: "Otevřít zadání" })).toHaveAttribute("href", path + "/zadani/task-1");
  await detail.getByRole("link", { name: "Zpět na vybrané zadání" }).press("Enter");
  await expect(selected).toBeFocused();
  await expect(selected).toBeInViewport();
  expect(writes).toBe(0);
});
