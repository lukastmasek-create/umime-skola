// Cinematic preview of the real site: drives the live pages in Chromium, records them, adds a camera layer
// (cursor, click ripples, captions, title cards) and encodes nahled.mp4.
//
//   node marketing/nahled/record.mjs                       # records https://ucimesehrou.org
//   BASE_URL=http://localhost:3000 node marketing/nahled/record.mjs
//
// Guest session only: nothing is registered, bought, saved or posted.
import { createRequire } from "node:module";
import { mkdir, readdir, rm, readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = (() => {
  for (const name of ["playwright-core", "playwright"]) {
    try { return require(name); } catch { /* try next */ }
  }
  throw new Error("Install playwright-core (it is a devDependency: run npm install in the repo root).");
})();

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORK = path.join(HERE, ".work");
const OUT = path.join(HERE, "nahled.mp4");
const BASE = (process.env.BASE_URL ?? "https://ucimesehrou.org").replace(/\/$/, "");
const L = `${BASE}/cs`;
const W = 1920;
const H = 1080;

// Czech captions, all of them taken from what the pages show. Edit freely.
const T = {
  introTitle: "Učíme se hrou",
  introSub: "Takhle web opravdu funguje",
  introSmall: "Živý záznam, žádné mockupy",
  home: ["Kurzy, kvízy a hry pro základku, střední školu, přijímačky i maturitu", "Pro učitele zdarma, bez reklam"],
  lobby: ["Co dnes zahrajeme?", "Farma, Město, Ekonomika a Mazlíčci, hry rostou s tím, jak se učíš"],
  lobbyTabs: ["Hry, výzvy i hraní ve skupině", "Vše na jednom místě"],
  quick: ["Denní kvíz, žebříčky, opakování i obchod", "Rychlé odkazy hned pod hrami"],
  paths: ["Čtyři cesty školou", "Základní škola, střední škola, přijímačky, maturita"],
  subjects: ["Od češtiny po španělštinu", "Patnáct předmětů na základní škole"],
  find: ["Vyhledej kurz za pár vteřin", "Hledání rovnou v seznamu kurzů"],
  levels: ["Pět úrovní a pět testů", "U každého kurzu"],
  picker: ["Vyber si hru", "Akční i klasické hry s otázkami z učiva"],
  invaders: ["Střílej správnou odpověď", "Akční hra: nad hlavou otázka, mimozemšťané nesou odpovědi"],
  millionaire: ["Klasické hry: Výstup na vrchol", "Stoupej po žebříčku otázek, pomůže 50:50, publikum i přeskočení"],
  search: ["Hledání na celém webu", "Kurzy i materiály k tématu"],
  shop: ["Obchod za body získané učením", "Avatary, tituly, rámečky, pozadí profilu i budovy do města"],
  daily: ["Nové otázky každý den", "Denní kvíz"],
  boards: ["Porovnej se ostatními", "Žebříčky"],
  endTitle: "Učíme se hrou",
  endSub: "Objev svět, kde učení baví.",
  endSmall: "ucimesehrou.org",
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(1)}s]`, ...a);
let T0 = Date.now();
const mouse = { x: 960, y: 760 };

async function glide(page, x, y, ms = 900) {
  const sx = mouse.x;
  const sy = mouse.y;
  const steps = Math.max(8, Math.round(ms / 45));
  const t0 = Date.now();
  for (let i = 1; i <= steps; i++) {
    const k = ease(i / steps);
    await page.mouse.move(sx + (x - sx) * k, sy + (y - sy) * k);
    const wait = (ms * i) / steps - (Date.now() - t0);
    if (wait > 0) await sleep(wait);
  }
  mouse.x = x;
  mouse.y = y;
}

async function centerOf(loc) {
  await loc.scrollIntoViewIfNeeded({ timeout: 5000 });
  const b = await loc.boundingBox();
  if (!b) throw new Error("no box");
  return { x: b.x + b.width / 2, y: b.y + b.height / 2, b };
}

async function hover(page, loc, ms = 800, hold = 500) {
  const { x, y } = await centerOf(loc);
  await glide(page, x + (Math.random() * 10 - 5), y + (Math.random() * 6 - 3), ms);
  await sleep(hold);
}

async function press(page, loc, ms = 800, hold = 350) {
  await hover(page, loc, ms, hold);
  await page.mouse.down();
  await sleep(90);
  await page.mouse.up();
}

async function scrollBy(page, dy, ms = 2200) {
  await page.evaluate(([d, t]) => new Promise((res) => {
    const y0 = window.scrollY;
    const t0 = performance.now();
    const e = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / t);
      window.scrollTo(0, y0 + d * e(k));
      k < 1 ? requestAnimationFrame(tick) : res();
    };
    requestAnimationFrame(tick);
  }), [dy, ms]);
}

const cap = (page, pair) => page.evaluate(([t, s]) => window.__cap?.(t, s), pair ?? [""]);
const hush = (page) => page.evaluate(() => window.__cap?.(""));
const card = (page, a, b, c) => page.evaluate(([x, y, z]) => window.__card?.(x, y, z), [a, b, c]);

async function go(page, url, settle = 1800) {
  await page.goto(url, { waitUntil: "load", timeout: 60000 });
  await page.waitForFunction(() => typeof window.__cap === "function", null, { timeout: 15000 });
  await sleep(settle);
}

async function step(name, fn) {
  log("▶", name);
  try {
    await fn();
  } catch (e) {
    log("✖", name, String(e.message).split("\n")[0]);
  }
}

async function main() {
  await rm(WORK, { recursive: true, force: true });
  await mkdir(WORK, { recursive: true });

  const launch = {
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--hide-scrollbars"],
  };
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) launch.executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  const browser = await chromium.launch(launch);

  // Pass 1 (not recorded): accept the cookie dialog once so it never appears in the film.
  const statePath = path.join(WORK, "state.json");
  {
    const c = await browser.newContext({ viewport: { width: W, height: H }, locale: "cs-CZ", timezoneId: "Europe/Prague" });
    const p = await c.newPage();
    await p.goto(L, { waitUntil: "load", timeout: 60000 });
    await p.getByRole("button", { name: /Rozumím, jdeme hrát/ }).click({ timeout: 10000 }).catch(() => log("no cookie dialog"));
    await sleep(600);
    await c.storageState({ path: statePath });
    await c.close();
  }

  const ctx = await browser.newContext({
    viewport: { width: W, height: H },
    deviceScaleFactor: 1,
    locale: "cs-CZ",
    timezoneId: "Europe/Prague",
    storageState: statePath,
    recordVideo: { dir: WORK, size: { width: W, height: H } },
  });
  await ctx.addInitScript({ path: path.join(HERE, "overlay.js") });
  const page = await ctx.newPage();
  T0 = Date.now();

  // ── Intro ────────────────────────────────────────────────────────────────
  await go(page, L, 2500);
  const startOffset = (Date.now() - T0) / 1000 - 0.4;
  await card(page, T.introTitle, T.introSub, T.introSmall);
  await sleep(3200);
  await card(page, "");
  await sleep(900);

  // ── Home ─────────────────────────────────────────────────────────────────
  await step("home hero", async () => {
    await cap(page, T.home);
    await hover(page, page.getByRole("link", { name: /Začít hrát/ }).first(), 1300, 900);
    await hover(page, page.getByRole("link", { name: /Připojit se ke hře/ }).first(), 700, 1100);
    await hush(page);
  });

  await step("home lobby", async () => {
    await scrollBy(page, 880, 2600);
    await sleep(500);
    await cap(page, T.lobby);
    for (const n of ["Farma", "Město", "Ekonomika", "Mazlíčci"]) {
      await hover(page, page.getByRole("link", { name: new RegExp(n) }).first(), 700, 650);
    }
    await hush(page);
    await sleep(300);
    await cap(page, T.lobbyTabs);
    const tabs = page.getByRole("tab");
    await press(page, tabs.nth(1), 800, 300);
    await sleep(1500);
    await press(page, tabs.nth(2), 700, 300);
    await sleep(1500);
    await press(page, tabs.nth(0), 700, 300);
    await sleep(900);
    await hush(page);
    await scrollBy(page, 560, 2000);
    await cap(page, T.quick);
    await sleep(2800);
    await hush(page);
  });

  // ── Courses ──────────────────────────────────────────────────────────────
  await step("courses overview", async () => {
    await scrollBy(page, -2000, 1400);
    await press(page, page.getByRole("link", { name: /Začít hrát/ }).first(), 1000, 300);
    await page.waitForURL(/\/kurzy$/, { timeout: 15000 });
    await page.waitForFunction(() => typeof window.__cap === "function");
    await sleep(2200);
    await cap(page, T.paths);
    for (const href of ["zakladni", "stredni", "prijimacky", "maturita"]) {
      await hover(page, page.locator(`a[href$="/kurzy/${href}"]`).first(), 700, 900);
    }
    await hush(page);
  });

  await step("subjects", async () => {
    await press(page, page.locator('a[href$="/kurzy/zakladni"]').first(), 800, 300);
    await page.waitForURL(/\/kurzy\/zakladni/, { timeout: 15000 });
    await page.waitForFunction(() => typeof window.__cap === "function");
    await sleep(2200);
    await cap(page, T.subjects);
    for (const n of ["Čeština", "Dějepis", "Fyzika"]) {
      await hover(page, page.getByRole("link", { name: new RegExp(`^.*${n}`) }).first(), 700, 1100);
    }
    await hush(page);
  });

  await step("pick maths + search a course", async () => {
    await press(page, page.getByRole("link", { name: /Matematika/ }).first(), 800, 300);
    await sleep(2000);
    await cap(page, T.find);
    const box = page.getByRole("searchbox").or(page.getByPlaceholder("Hledat kurz")).first();
    await press(page, box, 900, 300);
    await page.keyboard.type("do 100", { delay: 150 });
    await sleep(1600);
    const link = page.locator('a[href*="/kurzy/zakladni/mat-cisla-do-100"]').first();
    await press(page, link, 1000, 500);
    await page.waitForURL(/mat-cisla-do-100/, { timeout: 15000 });
    await page.waitForFunction(() => typeof window.__cap === "function");
    await sleep(2200);
    await hush(page);
  });

  await step("course levels", async () => {
    await cap(page, T.levels);
    for (const n of [1, 2, 3]) {
      await hover(page, page.locator(`a[href$="/kurz/${n}"]`).first(), 650, 700);
    }
    await hover(page, page.locator('a[href$="/test/1"]').first(), 800, 900);
    await hush(page);
    await press(page, page.locator('a[href$="/kurz/1"]').first(), 900, 400);
    await page.waitForURL(/kurz\/1/, { timeout: 15000 });
    await page.waitForFunction(() => typeof window.__cap === "function");
    await sleep(2200);
  });

  await step("game picker", async () => {
    await cap(page, T.picker);
    await sleep(1800);
    await scrollBy(page, 700, 3000);
    await sleep(900);
    await scrollBy(page, 800, 3200);
    await sleep(700);
    await scrollBy(page, -1500, 2400);
    await hush(page);
  });

  // ── Action game ──────────────────────────────────────────────────────────
  await step("space invaders", async () => {
    await press(page, page.locator('a[href$="/hra/space-invaders"]').first(), 1100, 500);
    await page.waitForURL(/space-invaders/, { timeout: 15000 });
    await page.waitForFunction(() => typeof window.__cap === "function");
    await sleep(2000);
    await cap(page, T.invaders);
    const medium = page.locator("button, label, [role=radio]").filter({ hasText: /Střední/ }).first();
    await press(page, medium, 800, 400).catch(() => log("difficulty control not found, keeping default"));
    await press(page, page.getByRole("button", { name: /Spustit hru/ }), 800, 300);
    await sleep(1500);
    await glide(page, 1700, 600, 500); // keep the pointer out of the playfield
    await scrollBy(page, 300, 900);
    const end = Date.now() + 9000;
    let dir = "ArrowRight";
    while (Date.now() < end) {
      await page.keyboard.down(dir);
      for (let i = 0; i < 4; i++) {
        await sleep(160);
        await page.keyboard.press("Space");
      }
      await page.keyboard.up(dir);
      dir = dir === "ArrowRight" ? "ArrowLeft" : "ArrowRight";
    }
    await hush(page);
  });

  // ── Classic game ─────────────────────────────────────────────────────────
  await step("millionaire", async () => {
    await go(page, `${L}/kurzy/zakladni/mat-cisla-do-100/kurz/1/hra/milionar`, 1800);
    await cap(page, T.millionaire);
    await press(page, page.getByRole("button", { name: /Spustit hru/ }), 900, 300);
    await sleep(2200);
    const answers = page.locator("main button").filter({ hasText: /^[ABCD]/ });
    for (let round = 0; round < 3; round++) {
      if (!(await answers.first().waitFor({ timeout: 3500 }).then(() => true, () => false))) break;
      await sleep(900);
      if (round === 0) await press(page, page.getByRole("button", { name: /50:50/ }), 800, 300);
      if (round === 1) await press(page, page.getByRole("button", { name: /Publikum/ }), 800, 300);
      await sleep(900);
      const n = await answers.count();
      const open = [];
      for (let i = 0; i < n; i++) if (await answers.nth(i).isEnabled()) open.push(i);
      if (!open.length) break;
      await press(page, answers.nth(open[round % open.length]), 900, 600);
      await sleep(2300);
    }
    await hush(page);
  });

  // ── Search, shop, daily quiz, boards ─────────────────────────────────────
  await step("site search", async () => {
    await go(page, `${L}/hledat`, 1800);
    await cap(page, T.search);
    const box = page.getByRole("searchbox").or(page.locator('input[type="search"], input[name="q"]')).first();
    await press(page, box, 1000, 300);
    await page.keyboard.type("zlomky", { delay: 170 });
    await page.keyboard.press("Enter");
    await sleep(2600);
    await scrollBy(page, 520, 2200);
    await sleep(1200);
    await hush(page);
  });

  await step("shop", async () => {
    await go(page, `${L}/obchod`, 1800);
    await cap(page, T.shop);
    for (const n of ["Avatary", "Tituly", "Rámečky", "Pozadí profilu"]) {
      await hover(page, page.getByRole("link", { name: new RegExp(n) }).or(page.getByRole("button", { name: new RegExp(n) })).first(), 650, 650);
    }
    await scrollBy(page, 640, 2200);
    await sleep(1500);
    await hush(page);
  });

  await step("daily quiz", async () => {
    await go(page, `${L}/denni-kviz`, 1800);
    await cap(page, T.daily);
    await sleep(2400);
    await hush(page);
  });

  await step("leaderboards", async () => {
    await go(page, `${L}/zebricky`, 1800);
    await cap(page, T.boards);
    await scrollBy(page, 420, 2000);
    await sleep(1800);
    await hush(page);
  });

  // ── Outro ────────────────────────────────────────────────────────────────
  await step("outro", async () => {
    await go(page, L, 1500);
    await card(page, T.endTitle, T.endSub, T.endSmall);
    await sleep(4200);
  });

  const total = (Date.now() - T0) / 1000;
  const video = page.video();
  await ctx.close();
  await browser.close();
  const raw = await video.path();
  log("raw video", raw, "start offset", startOffset.toFixed(1), "total", total.toFixed(1));

  const dur = total - startOffset;
  const r = spawnSync("ffmpeg", [
    "-y", "-ss", startOffset.toFixed(2), "-i", raw,
    "-vf", `fps=30,fade=t=in:st=0:d=0.6,fade=t=out:st=${(dur - 0.9).toFixed(2)}:d=0.9,format=yuv420p`,
    "-c:v", "libx264", "-preset", "medium", "-crf", "24", "-movflags", "+faststart", "-an", OUT,
  ], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("ffmpeg failed");
  log("wrote", OUT);
}

main().catch((e) => { console.error(e); process.exit(1); });
