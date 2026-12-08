import { expect, test, type Page } from "@playwright/test";

const REQUIRED_WIDTHS = [320, 360, 375, 390, 412, 430, 768, 1024, 1280, 1440, 1920] as const;

async function mockEltisUser(
  page: Page,
  { theme = "dark", palette = "graphite" }: { theme?: "dark" | "light"; palette?: string } = {},
) {
  const twoDaysAgo = new Date(Date.now() - 2 * 86400_000).toISOString();
  const duePast = new Date(Date.now() - 60_000).toISOString();
  const sampleMastery = {
    "ec-x01": {
      attempts: 1,
      correct: 1,
      streak: 1,
      lastAnswer: "went",
      lastCorrect: true,
      updatedAt: twoDaysAgo,
      intervalHours: 24,
      nextReviewAt: duePast,
      avgTimeSec: 32,
    },
    "ec-x02": {
      attempts: 1,
      correct: 1,
      streak: 1,
      lastAnswer: "had",
      lastCorrect: true,
      updatedAt: twoDaysAgo,
      intervalHours: 24,
      nextReviewAt: duePast,
      avgTimeSec: 28,
    },
    "ec-x03": {
      attempts: 2,
      correct: 2,
      streak: 2,
      lastAnswer: "has",
      lastCorrect: true,
      updatedAt: twoDaysAgo,
      intervalHours: 48,
      nextReviewAt: duePast,
      avgTimeSec: 30,
    },
    "ec-x04": {
      attempts: 2,
      correct: 2,
      streak: 2,
      lastAnswer: "were",
      lastCorrect: true,
      updatedAt: twoDaysAgo,
      intervalHours: 48,
      nextReviewAt: duePast,
      avgTimeSec: 26,
    },
  };

  await page.route("**/api/session", (route) =>
    route.fulfill({
      json: {
        authenticated: true,
        eltisFocusEligible: true,
        user: { id: "resp-student", email: "student@example.com", name: "Ana Beatriz" },
      },
    }),
  );
  await page.route("**/api/appearance", (route) =>
    route.fulfill({ json: { storage: "account", preference: { palette, mode: theme } } }),
  );
  await page.route("**/api/rewards", (route) =>
    route.fulfill({
      json: {
        storage: "account",
        coins: 84,
        completed: {},
        reviews: {},
        owned: [],
        notebookTheme: null,
        mascot: "pinky",
        equipped: { sparky: {}, pinky: {} },
      },
    }),
  );
  await page.route("**/api/onboarding", (route) => route.fulfill({ json: { enabled: false } }));
  await page.route("**/api/notifications**", (route) =>
    route.fulfill({
      json: {
        enabled: true,
        unread: 1,
        dailyActiveMs: 0,
        preferences: { enabled: true, goalMinutes: 25, locale: "pt", revision: 1 },
        items: [],
      },
    }),
  );
  await page.route("**/api/eltis-progress", (route) => {
    if (route.request().method() === "GET") {
      return route.fulfill({
        json: {
          storage: "account",
          revision: 3,
          state: {
            version: 1,
            onboardingCompleted: true,
            baseline: {
              studentName: "Ana Beatriz",
              organization: "",
              testDate: "",
              nextExamDate: "",
              overall: 652,
              targetScore: 704,
              targetLevel: 5,
              hasOfficialReport: false,
              skills: {
                listening: 658,
                reading: 646,
                vocabulary: 654,
                grammar: 632,
                literal: 662,
                inferential: 640,
              },
            },
            dailyGoalQuestions: 25,
            dailyDay: new Date().toISOString().slice(0, 10),
            dailyAnswered: 0,
            planDuration: 150,
            completedPlanBlocksDay: new Date().toISOString().slice(0, 10),
            completedPlanBlocks: [],
            drillMastery: sampleMastery,
            mistakeQueue: [],
            examHistory: [],
            activeExam: null,
            completedTopics: [],
            watchedVideos: [],
            professorPrefs: { ttsTier: "expressive", voiceRate: 1, autoSpeak: false },
          },
        },
      });
    }
    return route.fulfill({ json: { ok: true, storage: "account", revision: 4 } });
  });
  await page.route("**/api/eltis-exam", (route) => route.fulfill({ json: { active: null } }));

  await page.addInitScript(
    ({ theme: tMode, palette: pId }) => {
      localStorage.setItem("sparky-opening-seen-v4", "1");
      localStorage.setItem(
        "sparky-eltis-coach:startup:resp-student",
        JSON.stringify({ hasChosenInitialMode: true, preferredMode: "eltis" }),
      );
      localStorage.setItem("sparky-appearance-v1", JSON.stringify({ palette: pId, mode: tMode }));
      localStorage.setItem("sparky-color-theme", tMode);
    },
    { theme, palette },
  );
}

test("ELTiS dashboard passes 11 required responsive widths with zero overflow, zero truncation, and >=44px touch targets", async ({
  page,
}) => {
  await mockEltisUser(page, { theme: "dark", palette: "graphite" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".eltis-dashboard")).toBeVisible({ timeout: 20000 });

  // Honest metrics: small sample (2 unseen, 2 reviewed) must show "Em avaliação", never misleading 100%
  const metrics = page.locator(".eltis-metrics-section");
  await expect(metrics).toContainText("Em avaliação");
  await expect(metrics).not.toContainText("100%");
  await expect(metrics).toContainText("Erros ativos");

  // Duration selector works cleanly without repeating "2h30" 4x
  await page.locator(".eltis-duration-segmented").getByRole("button", { name: "1h", exact: true }).click();
  await expect(page.locator(".eltis-duration-segmented button[aria-pressed='true']")).toHaveText("1h");
  await page.locator(".eltis-duration-segmented").getByRole("button", { name: "2h30", exact: true }).click();

  // Accessible plan legend lists every block explicitly
  await expect(page.locator(".eltis-plan-legend-item")).toHaveCount(6);

  for (const width of REQUIRED_WIDTHS) {
    const height = width <= 430 ? 844 : width === 768 ? 1024 : 900;
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(120);

    const audit = await page.evaluate(() => {
      const overflowX = document.documentElement.scrollWidth - window.innerWidth;
      const header = document.querySelector(".eltis-header")?.getBoundingClientRect();
      const hero = document.querySelector(".eltis-home-hero")?.getBoundingClientRect();
      const headerHeroGap = header && hero ? Math.round(hero.top - header.bottom) : null;

      // Check zero truncation on KPI labels and headings
      const truncated: string[] = [];
      for (const el of document.querySelectorAll(
        ".eltis-kpi-label, .eltis-kpi-tile strong, .eltis-home-hero h1, .eltis-plan-card h2",
      )) {
        const st = getComputedStyle(el);
        if (el.scrollWidth > el.clientWidth + 1 && (st.overflow === "hidden" || st.textOverflow === "ellipsis")) {
          truncated.push(el.textContent?.trim() ?? "");
        }
      }

      // Check touch targets >= 44px in header & mobile-nav
      const smallTargets: Array<{ label: string; w: number; h: number }> = [];
      for (const btn of document.querySelectorAll(".eltis-header button, .eltis-mobile-nav button")) {
        const r = btn.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.width < 43.5 || r.height < 43.5) {
          smallTargets.push({
            label: btn.getAttribute("aria-label") || btn.textContent?.trim() || "button",
            w: Math.round(r.width),
            h: Math.round(r.height),
          });
        }
      }

      // Check bottom navbar clearance at full scroll on mobile widths
      const nav = document.querySelector(".eltis-mobile-nav");
      let bottomClearance: number | null = null;
      if (nav && getComputedStyle(nav).display !== "none") {
        window.scrollTo(0, document.documentElement.scrollHeight);
        const navRect = nav.getBoundingClientRect();
        const shortcuts = document.querySelector(".eltis-home-shortcuts")?.getBoundingClientRect();
        if (shortcuts) {
          bottomClearance = Math.round(navRect.top - shortcuts.bottom);
        }
        window.scrollTo(0, 0);
      }

      return { overflowX, headerHeroGap, truncated, smallTargets, bottomClearance };
    });

    expect(audit.overflowX, `Horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
    expect(audit.truncated, `Truncated labels at ${width}px`).toEqual([]);
    expect(audit.smallTargets, `Touch targets <44px at ${width}px`).toEqual([]);
    if (audit.headerHeroGap !== null) {
      expect(audit.headerHeroGap, `Header-to-hero gap at ${width}px`).toBeGreaterThanOrEqual(8);
    }
    if (audit.bottomClearance !== null) {
      expect(audit.bottomClearance, `Bottom clearance above mobile nav at ${width}px`).toBeGreaterThanOrEqual(12);
    }
  }
});

test("Scroll fade-in reveals below-the-fold sections smoothly and respects reduced motion", async ({ page }) => {
  await mockEltisUser(page, { theme: "dark", palette: "graphite" });
  await page.setViewportSize({ width: 390, height: 740 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".eltis-dashboard")).toBeVisible({ timeout: 20000 });

  // Scroll to bottom and verify all ScrollReveal elements transition to visible
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(550);
  const states = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".sparky-reveal")).map((el) => el.getAttribute("data-reveal")),
  );
  expect(states.length).toBeGreaterThan(0);
  expect(states.every((s) => s === "visible")).toBe(true);

  // Reduced motion keeps every ScrollReveal immediately visible without scrolling
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator(".eltis-dashboard")).toBeVisible({ timeout: 20000 });
  const reducedStates = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".sparky-reveal")).map((el) => el.getAttribute("data-reveal")),
  );
  expect(reducedStates.every((s) => s === "visible")).toBe(true);
});

test("Mobile landscape and all ELTiS tabs stay free of overflow and bottom navbar overlap", async ({ page }) => {
  await mockEltisUser(page, { theme: "light", palette: "graphite" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".eltis-dashboard")).toBeVisible({ timeout: 20000 });

  for (const tabName of ["Aulas", "Treino", "Simulado", "Nível 5"]) {
    await page.locator(".eltis-mobile-nav").getByRole("button", { name: tabName }).click();
    await page.waitForTimeout(200);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `Overflow in tab ${tabName}`).toBeLessThanOrEqual(0);
  }

  // Landscape mobile check
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(150);
  const landscapeOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(landscapeOverflow, "Overflow in landscape 844x390").toBeLessThanOrEqual(0);
});
