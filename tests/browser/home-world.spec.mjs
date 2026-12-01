import { test, expect } from "@playwright/test";
import { writeFile } from "node:fs/promises";

// The former HomeLobby is no longer mounted by any route. These checks cover
// the current homepage; database-backed sign-in, scoring and saved progress
// remain covered separately by smoke.spec.mjs against a disposable test DB.
const COURSE_PATHS = ["zakladni", "stredni", "prijimacky", "maturita", "sablony"];
const SUBJECTS = ["matematika", "cestina", "anglictina", "prirodopis", "dejepis", "zemepis"];
const FOOTER_PATHS = ["o-nas", "kontakt", "ochrana-soukromi", "podminky", "zasady-cookies"];

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => {
    localStorage.setItem("ush:cookie-notice:v1", String(Date.now()));
  });
});

async function openHome(page) {
  await page.goto("/cs");
  await expect(page.locator(".uh-hero h1")).toBeVisible();
  await expect(page.locator(".uh-dash-guest-title")).toHaveText("Každé dobrodružství se počítá");
  await expect(page.locator('.uh-dash a[href^="/cs/prihlaseni"]')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

async function expectCourseLinks(locator) {
  expect(await locator.evaluateAll(links => links.map(link => link.getAttribute("href"))))
    .toEqual(COURSE_PATHS.map(path => `/cs/kurzy/${path}`));
}

async function expectNoRunningWorldAnimations(page) {
  await expect.poll(() => page.locator(".uh-home").evaluate(root =>
    root.getAnimations({ subtree: true }).filter(animation => animation.playState === "running").length,
  )).toBe(0);
}

for (const width of [360, 390, 768, 1024, 1440]) {
  test(`homepage content, artwork and header fit at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openHome(page);
    await expectCourseLinks(page.locator(".journey-path"));
    await expect(page.locator(".uh-hero-actions a").first()).toHaveAttribute("href", "/cs/kurzy");
    const joinGame = page.locator('.uh-hero-actions a[href="/cs/hrat-spolecne"]');
    await expect(joinGame).toBeVisible();
    await expect(joinGame).toContainText("Připojit se ke hře");

    const headerProblems = await page.locator(".site-header-in a:visible, .site-header-in button:visible").evaluateAll(controls => controls.flatMap(control => {
      const rect = control.getBoundingClientRect();
      const label = control.getAttribute("aria-label") || control.textContent.trim();
      const problems = [];
      if (rect.left < -1 || rect.right > innerWidth + 1) problems.push(`${label}: outside viewport`);
      if (rect.width < 43.5 || rect.height < 43.5) problems.push(`${label}: target below 44px`);
      if (control.scrollWidth > control.clientWidth + 1) problems.push(`${label}: clipped label`);
      return problems;
    }));
    expect(headerProblems).toEqual([]);
    if (width >= 1360) await expect(page.locator(".header-primary-nav")).toBeVisible();
    else await expect(page.locator(".header-primary-nav")).toBeHidden();

    // Measure actual element edges: overflow-x:clip can hide problems from scrollWidth.
    // The deliberately horizontal subject track is checked separately below.
    const overflow = await page.locator(".uh-wrap, .journey-path, .uh-dash-panel, .uh-footer-in").evaluateAll(elements => elements.flatMap(element => {
      const rect = element.getBoundingClientRect();
      return rect.width && (rect.left < -1 || rect.right > innerWidth + 1)
        ? [{ element: element.className, left: rect.left, right: rect.right, viewport: innerWidth }]
        : [];
    }));
    expect(overflow).toEqual([]);

    const art = page.locator(".reference-hero-art");
    await expect(art).toHaveJSProperty("complete", true);
    expect(await art.evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
    await expect(art).toHaveAttribute("alt", "");
    await expect(art).toHaveCSS("object-fit", "cover");
    await expect(page.locator(".reference-subject")).toHaveCount(6);
    for (const image of await page.locator(".reference-subject img, .journey-path img").all()) {
      await image.scrollIntoViewIfNeeded();
      await expect(image).toHaveJSProperty("complete", true);
      expect(await image.evaluate(el => el.naturalWidth)).toBeGreaterThan(0);
    }
    await page.locator(".uh-hero").scrollIntoViewIfNeeded();

    await page.screenshot({ path: testInfo.outputPath(`hero-${width}.png`) });
    await page.locator(".uh-stats").scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath(`homepage-${width}.png`), fullPage: true });
  });
}

test("guest dashboard and public statistics reflect the real API responses", async ({ page }) => {
  const statistics = page.waitForResponse(response => new URL(response.url()).pathname === "/api/statistiky");
  await openHome(page);
  const response = await statistics;
  const data = response.ok() ? await response.json() : {};
  await expect(page.locator(".uh-stats")).not.toHaveAttribute("aria-busy", "true");
  const values = page.locator(".uh-stats-num");
  for (const [index, key] of ["users", "courses", "questions", "worlds"].entries()) {
    const value = data[key];
    if (typeof value === "number" && Number.isSafeInteger(value) && value >= 0) {
      await expect(values.nth(index)).toHaveText(value.toLocaleString("cs"));
    } else {
      await expect(values.nth(index)).toContainText("—");
    }
  }
  await expect(page.locator('.uh-dash [role="progressbar"]')).toHaveCount(0);
  await expect(page.locator(".uh-dash-num, .uh-dash-tiles")).toHaveCount(0);
  for (const action of ["prihlaseni", "registrace"]) {
    const link = page.locator(`.uh-dash a[href^="/cs/${action}"]`);
    await expect(link).toBeVisible();
    const href = await link.getAttribute("href");
    expect(new URL(href, page.url()).searchParams.get("next")).toBe("/cs/prehled");
  }
});

test("failed statistics requests never display invented counts", async ({ page }) => {
  // Failure injection tests the error UI only. It does not simulate successful
  // authentication or serve fabricated service statistics.
  let attempts = 0;
  await page.route("**/api/statistiky", route => {
    attempts += 1;
    return route.abort("failed");
  });
  await openHome(page);
  await expect(page.locator(".uh-stats")).not.toHaveAttribute("aria-busy", "true");
  const values = page.locator(".uh-stats-num");
  await expect(values).toHaveCount(4);
  for (const value of await values.all()) await expect(value).toContainText("—");
  await expect(page.locator(".uh-stats-feedback [role=status]")).toHaveText("Některé statistiky se teď nepodařilo načíst.");
  const beforeRetry = attempts;
  await page.locator(".uh-stats").getByRole("button", { name: "Zkusit znovu", exact: true }).click();
  await expect.poll(() => attempts).toBeGreaterThan(beforeRetry);
  await expect(page.locator(".uh-stats")).not.toHaveAttribute("aria-busy", "true");
  for (const value of await values.all()) await expect(value).toContainText("—");
});

test("all five course destinations render and footer cookie information works", async ({ page }) => {
  await openHome(page);
  const courses = await page.locator(".journey-path").evaluateAll(links => links.map(link => ({
    href: link.getAttribute("href"), title: link.querySelector("span").textContent.trim(),
  })));
  expect(courses.map(course => course.href)).toEqual(COURSE_PATHS.map(path => `/cs/kurzy/${path}`));
  for (const { href, title } of courses) {
    await page.goto(href);
    await expect(page.getByRole("heading", { level: 1, name: title, exact: true })).toBeVisible();
  }
  for (const path of FOOTER_PATHS) {
    await expect(page.locator(`footer a[href="/cs/${path}"]:visible`)).toHaveCount(1);
  }
  const cookies = page.locator("footer").getByRole("button", { name: "Informace o cookies", exact: true });
  await cookies.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(cookies).toBeFocused();
});

for (const width of [390, 1440]) {
  test(`navigation keeps focus and filtered language links at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await openHome(page);
    if (width >= 1360) {
      const trigger = page.locator("#nav-trigger-courses");
      await trigger.focus();
      await page.keyboard.press("ArrowDown");
      const links = page.locator("#nav-panel-courses a");
      await expectCourseLinks(links);
      await expect(links.first()).toBeFocused();
      await page.keyboard.press("End");
      await expect(links.last()).toBeFocused();
      await page.keyboard.press("Home");
      await expect(links.first()).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
    } else {
      const trigger = page.locator('button[aria-controls="mobile-menu"]');
      await trigger.click();
      await page.locator('#mobile-menu button[aria-controls="menu-group-courses"]').click();
      await expectCourseLinks(page.locator("#menu-group-courses a"));
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
    }

    await page.goto("/cs/kurzy/zakladni?predmet=matematika&trida=3#vyber-kurzu");
    const language = page.locator('button[aria-controls="language-menu"]');
    await language.focus();
    await page.keyboard.press("ArrowDown");
    await expect(page.locator("#language-menu a").first()).toBeFocused();
    const english = page.locator('#language-menu a[hreflang="en"]');
    await expect(english).toHaveAttribute("href", "/en/kurzy/zakladni?predmet=matematika&trida=3#vyber-kurzu");
    await page.keyboard.press("Escape");
    await expect(language).toBeFocused();

    if (width < 1360) {
      await page.locator('button[aria-controls="mobile-menu"]').click();
      await page.locator('#mobile-menu button[aria-controls="menu-group-settings"]').click();
      const mobileEnglish = page.locator('#menu-group-settings a[hreflang="en"]');
      await expect(mobileEnglish).toHaveAttribute("href", "/en/kurzy/zakladni?predmet=matematika&trida=3#vyber-kurzu");
      await mobileEnglish.click();
    } else {
      await language.click();
      await english.click();
    }
    await expect(page).toHaveURL(/\/en\/kurzy\/zakladni\?predmet=matematika&trida=3#vyber-kurzu$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });
}

test("subject grid and discovery carousel work with keyboard and real destinations", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openHome(page);
  const cards = page.locator(".reference-subject");
  expect(await cards.evaluateAll(links => links.map(link => link.getAttribute("href"))))
    .toEqual(SUBJECTS.map(subject => `/cs/kurzy/zakladni?predmet=${subject}#vyber-kurzu`));
  await cards.first().focus();
  await page.keyboard.press("Tab");
  await expect(cards.nth(1)).toBeFocused();
  await expect(page.locator(".uhs-all")).toHaveAttribute("href", "/cs/kurzy");

  const dots = page.locator(".uhb-dots .uh-dot");
  await dots.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(dots.nth(1)).toBeFocused();
  await expect(page.locator('.uhb-slide[data-active="true"] a')).toHaveAttribute("href", "/cs/unikovky");
  await page.keyboard.press("End");
  await expect(page.locator('.uhb-slide[data-active="true"] a')).toHaveAttribute("href", "/cs/hrat-spolecne");
  await page.keyboard.press("Home");
  await expect(page.locator('.uhb-slide[data-active="true"] a')).toHaveAttribute("href", "/cs/stale-hry");
  await expect(page.locator(".uhb-slide[inert]")).toHaveCount(2);
  await page.locator('.uhb-slide[data-active="true"] a').click();
  await expect(page).toHaveURL(/\/cs\/stale-hry$/);
  // The actual games page retains all five worlds; it never used HomeLobby.
  expect(await page.locator("a.refresh-world-card").evaluateAll(links => links.map(link => link.getAttribute("href"))))
    .toEqual(["zakladna", "mazlicci", "farma", "mesto", "ekonomika"].map(path => `/cs/stale-hry/${path}`));
});

test("global pause persists and the illustrated mascot responds", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openHome(page);
  await expect(page.locator(".journey-guide")).toHaveAttribute("data-active", "true");
  const pause = page.locator(".journey-motion");
  await pause.click();
  await expect(pause).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  await expectNoRunningWorldAnimations(page);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  await expect(pause).toHaveAttribute("aria-pressed", "true");
  await pause.click();
  await expect(pause).toHaveAttribute("aria-pressed", "false");
  expect(await page.evaluate(() => localStorage.getItem("motion"))).toBeNull();

  await page.getByRole("button", { name: "Pozdravit robota Atoma", exact: true }).click();
  await expect(page.locator(".journey-guide")).toHaveAttribute("data-active", "true");
  await expect(page.locator(".journey-speech")).toHaveText("Ahoj! Co dnes objevíme?");
});

test("reduced motion is static while all learning controls remain available", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openHome(page);
  await expect(page.locator(".journey-motion")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".journey-motion")).toBeDisabled();
  await expectNoRunningWorldAnimations(page);
  await expect(page.locator(".uhb-play")).toHaveCount(0);
  await expectCourseLinks(page.locator(".journey-path"));
  await page.locator(".uhb-next").click();
  await expect(page.locator('.uhb-slide[data-active="true"] a')).toHaveAttribute("href", "/cs/unikovky");
  await page.getByRole("button", { name: "Pozdravit robota Atoma", exact: true }).click();
  await expect(page.locator(".journey-speech")).toHaveText("Ahoj! Co dnes objevíme?");
});

test("record homepage performance evidence from a cold browser context", async ({ page, browser }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    if (location.pathname !== "/cs") return;
    const data = {
      lcp: null,
      cls: { value: 0, eligibleShifts: 0, sessionStartMs: null, sessionEndMs: null },
      interactions: [],
      supportedEntryTypes: PerformanceObserver.supportedEntryTypes,
      observationErrors: [],
    };
    let sessionValue = 0;
    let sessionStart = null;
    let lastShift = null;
    const observers = [];
    const observe = (type, accept, options = {}) => {
      if (!PerformanceObserver.supportedEntryTypes.includes(type)) return;
      try {
        const observer = new PerformanceObserver(list => accept(list.getEntries()));
        observer.observe({ type, buffered: true, ...options });
        observers.push({ observer, accept });
      } catch (error) {
        data.observationErrors.push(`${type}: ${String(error)}`);
      }
    };
    observe("largest-contentful-paint", entries => {
      for (const entry of entries) data.lcp = {
        valueMs: entry.startTime,
        size: entry.size,
        resource: entry.url || null,
        element: entry.element ? `${entry.element.tagName.toLowerCase()}${entry.element.id ? `#${entry.element.id}` : ""}` : null,
      };
    });
    observe("layout-shift", entries => {
      for (const entry of entries) {
        if (entry.hadRecentInput) continue;
        data.cls.eligibleShifts += 1;
        // CLS is the largest burst with gaps below 1s and total duration below
        // 5s. It is not the lifetime sum of every layout shift on the page.
        const sameSession = lastShift !== null && entry.startTime - lastShift < 1000 && entry.startTime - sessionStart < 5000;
        if (sameSession) sessionValue += entry.value;
        else {
          sessionValue = entry.value;
          sessionStart = entry.startTime;
        }
        lastShift = entry.startTime;
        if (sessionValue > data.cls.value) {
          data.cls.value = sessionValue;
          data.cls.sessionStartMs = sessionStart;
          data.cls.sessionEndMs = entry.startTime;
        }
      }
    });
    observe("event", entries => {
      for (const entry of entries) {
        if (!entry.interactionId) continue;
        data.interactions.push({
          interactionId: entry.interactionId,
          event: entry.name,
          startTimeMs: entry.startTime,
          durationMs: entry.duration,
        });
      }
    }, { durationThreshold: 16 });
    const snapshot = () => {
      for (const { observer, accept } of observers) accept(observer.takeRecords());
      return JSON.parse(JSON.stringify({
        ...data,
        observedUntilMs: performance.now(),
        navigation: performance.getEntriesByType("navigation")[0]?.toJSON() ?? null,
      }));
    };
    window.__homeLab = {
      snapshot,
      finish() {
        const result = snapshot();
        observers.forEach(({ observer }) => observer.disconnect());
        return result;
      },
    };
    // Keep evidence if course navigation performs a full document navigation.
    addEventListener("pagehide", () => {
      sessionStorage.setItem("home-lab-last", JSON.stringify(window.__homeLab.finish()));
    }, { once: true });
  });

  await openHome(page);
  const homepageUrl = page.url();
  await page.locator(".reference-hero-art").evaluate(image => image.decode());
  await expect(page.locator(".uh-stats")).not.toHaveAttribute("aria-busy", "true");
  // Fixed settling interval makes the single lab sample reproducible. It is
  // included in the report, and no performance threshold fails this test.
  await page.waitForTimeout(1500);
  const initial = await page.evaluate(() => window.__homeLab.snapshot());

  const menu = page.locator('button[aria-controls="mobile-menu"]');
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Pozdravit robota Atoma", exact: true }).click();
  await expect(page.locator(".journey-speech")).toHaveText("Ahoj! Co dnes objevíme?");
  await page.waitForTimeout(250);
  const beforeDeparture = await page.evaluate(() => window.__homeLab.snapshot());
  await page.locator(".uh-hero-actions a").first().click();
  await expect(page).toHaveURL(/\/cs\/kurzy$/);
  await page.waitForTimeout(500);
  const finalObservation = await page.evaluate(() => window.__homeLab?.finish()
    ?? JSON.parse(sessionStorage.getItem("home-lab-last") || "null"));
  const interactionEntries = finalObservation?.interactions ?? beforeDeparture.interactions;
  const maximumDuration = interactionEntries.length
    ? Math.max(...interactionEntries.map(entry => entry.durationMs)) : null;
  const report = {
    conditions: {
      capturedAt: new Date().toISOString(),
      url: homepageUrl,
      browser: await browser.version(),
      runtime: "Built Next.js production server; local headless Chromium",
      viewport: { width: 1440, height: 900 },
      devicePixelRatio: await page.evaluate(() => devicePixelRatio),
      browserCache: "Cold: fresh isolated Playwright context; server/OS caches are not controlled",
      networkThrottling: "None",
      cpuThrottling: "None",
      backend: "Real configured application APIs; no response mocks",
      sampleCount: 1,
      initialSettleWindowMs: 1500,
      interactionSteps: ["Open Menu", "Dismiss with Escape", "Greet Atom", "Follow primary course CTA"],
    },
    metrics: {
      lcpMs: initial.lcp?.valueMs ?? null,
      cls: beforeDeparture.cls.value,
      maximumObservedInteractionDurationMs: maximumDuration,
    },
    interpretation: {
      lcp: "One cold-context lab navigation, captured before the first interaction; not field data.",
      cls: "Largest eligible layout-shift session: less than 1s between shifts, up to 5s total; homepage observation ends before navigating away.",
      interaction: "Maximum observed Event Timing duration for the listed actions. This is an INP proxy, not field INP; only interactions at or above the browser's 16ms reporting threshold are requested. Null means no eligible events were reported, not zero latency.",
      limitations: "Unthrottled localhost results do not predict production network, device, backend latency or the 75th-percentile field experience. This report does not enforce performance thresholds.",
    },
    raw: { initial, beforeDeparture, finalObservation },
  };
  const reportPath = testInfo.outputPath("homepage-performance.json");
  await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  await testInfo.attach("homepage-performance", { path: reportPath, contentType: "application/json" });
  console.info(`Homepage lab evidence: ${JSON.stringify(report.metrics)}`);
});

// UI-only fixtures: real authentication and persistence are covered in smoke.spec.mjs.
test("signed-in dashboard displays API progress and handles overview failure", async ({ page }) => {
  await page.route("**/api/profil?summary=1", route => route.fulfill({ json: {
    loggedIn: true, name: "UI fixture", avatar: "robot", title: null, points: 240,
    school: null, unlocks: [], level: 3, xp: 240, percent: 67,
    neededForNext: 100, intoLevel: 67,
  } }));
  let overviewFails = false;
  await page.route("**/api/domov-prehled", route => overviewFails
    ? route.fulfill({ status: 503, json: {} })
    : route.fulfill({ json: { loggedIn: true, streak: 5, completedCourses: 12, badges: 3 } }));
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/cs");
  await expect(page.locator('.uh-dash [role="progressbar"]')).toHaveAttribute("aria-valuenow", "67");
  await expect(page.locator(".uh-dash-num")).toHaveText(["5", "12", "3"]);
  await expect(page.locator(".uh-dash-guest-links")).toHaveCount(0);
  overviewFails = true;
  await page.reload();
  await expect(page.locator(".uh-dash-feedback")).toBeVisible();
  await expect(page.locator(".uh-dash-num > [aria-hidden]")).toHaveText(["—", "—", "—"]);
  overviewFails = false;
  await page.locator(".uh-dash-feedback button").click();
  await expect(page.locator(".uh-dash-num")).toHaveText(["5", "12", "3"]);
});

for (const locale of ["de", "uk", "ja"]) {
  test(`translated reference cards fit at 360px: ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 900 });
    await page.goto(`/${locale}`);
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.locator(".reference-subject, .journey-path, .uh-hero-btn, .uh-hero-chip, .uh-dash-guest-links a").evaluateAll(elements => elements.flatMap(el => {
      const rect = el.getBoundingClientRect();
      return rect.left < -1 || rect.right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 1
        ? [el.textContent.trim()] : [];
    }));
    expect(overflow).toEqual([]);
    await expect(page.locator(".reference-subject").first()).toHaveAttribute("href", `/${locale}/kurzy/zakladni?predmet=matematika#vyber-kurzu`);
  });
}
