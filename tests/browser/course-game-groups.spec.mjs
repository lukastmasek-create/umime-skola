import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { randomUUID } from "node:crypto";

const url = process.env.TEST_DATABASE_URL;
test.skip(!url, "Requires a disposable course fixture.");
if (url && !new URL(url).pathname.endsWith("_test")) throw new Error("Disposable TEST_DATABASE_URL ending in _test required");

const db = url ? new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) }) : null;
const slug = `game-groups-${randomUUID()}`;

test.beforeAll(async () => {
  const options = [
    ["červená", "modrá", "zelená", "fialová"],
    ["jablko", "hruška", "banán", "malina"],
    ["slunce", "měsíc", "hvězda", "kometa"],
    ["stromek", "zahrada", "krajina", "louka"],
    ["tramvaj", "autobus", "letadlo", "motorka"],
  ];
  await db?.course.create({ data: {
    slug, title: "Kurz pro výběr her", category: "ZAKLADNI", subject: "MATEMATIKA", published: true,
    levels: { create: { title: "Úroveň 1", order: 1, published: true } },
    questions: { create: options.map((choices, index) => ({
      prompt: `Zkušební otázka ${index + 1}`, options: choices, correctIndex: 0,
      explanation: "Zkušební vysvětlení", difficulty: 1, answers: [],
    })) },
  } });
});

test.afterAll(async () => {
  if (!db) return;
  await db.course.deleteMany({ where: { slug } });
  await db.$disconnect();
});

test("course game group jumps focus the matching heading on a phone", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ush:cookie-notice:v1", String(Date.now())));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/cs/kurzy/zakladni/${slug}/kurz/1`);
  const navigation = page.locator(".sw-game-groups");
  const classic = navigation.getByRole("link", { name: /Klasické hry/ });
  await expect(navigation.getByRole("link")).toHaveCount(2);
  await classic.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#kurz-hry-classic$/);
  await expect(page.getByRole("heading", { name: /Klasické hry/ })).toBeFocused();
  await expect(page.locator("section[data-kind='classic'] .sw-game-link").first()).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/kurz\/1$/);
});
