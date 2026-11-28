import { expect, test, type Page } from "@playwright/test";

async function setupBaseMocks(page: Page, options: { eligible: boolean; name?: string; email?: string }) {
  await page.addInitScript(() => {
    localStorage.setItem("sparky-opening-seen-v4", "1");
    localStorage.setItem("sparky-appearance-v1", JSON.stringify({ palette: "beatrice", mode: "light" }));
  });
  await page.route("**/api/session", (route) =>
    route.fulfill({
      json: {
        authenticated: true,
        eltisFocusEligible: options.eligible,
        user: {
          id: options.eligible ? "ana-eltis-user" : "regular-user",
          email: options.email ?? (options.eligible ? "ana.beatriz@example.com" : "other@example.com"),
          name: options.name ?? (options.eligible ? "Ana Beatriz" : "Rafael"),
        },
      },
    }),
  );
  await page.route("**/api/rewards", (route) =>
    route.fulfill({
      json: {
        storage: "account",
        coins: 120,
        completed: {},
        reviews: {},
        owned: [],
        mascot: "pinky",
        equipped: { sparky: {}, pinky: {} },
        streak: { count: 4, longest: 4, lastDay: null },
      },
    }),
  );
  await page.route("**/api/onboarding", (route) => route.fulfill({ json: { enabled: false } }));
  await page.route("**/api/appearance", (route) =>
    route.fulfill({ json: { storage: "account", preference: { palette: "beatrice", mode: "light" } } }),
  );
}

test("non-eligible users enter traditional Sparky directly without seeing the mode launcher", async ({ page }) => {
  await setupBaseMocks(page, { eligible: false });
  await page.goto("/");
  await expect(page.locator(".quick-today h1")).toBeVisible();
  await expect(page.locator(".mode-launcher")).toHaveCount(0);

  await page.getByRole("button", { name: "Abrir configurações" }).click();
  await expect(page.locator(".settings-eltis-mode")).toHaveCount(0);
});

test("Ana sees the two-card startup showcase once, enters ELTiS Level 5, uses AI Voice Professor, and switches via settings", async ({ page }, info) => {
  await setupBaseMocks(page, { eligible: true });

  await page.route("**/api/eltis-tutor", (route) =>
    route.fulfill({
      json: {
        answer: "Use 'Despite' antes de substantivos e 'Although' antes de sujeito + verbo. Vou abrir o treino de Gramática!",
        englishExample: "Despite the storm, the lab stayed open.",
        memoryRule: "Despite + substantivo/-ing | Although + sujeito + verbo",
        director: { openTab: "drills", startAxis: "grammar", highlightRule: "Despite vs Although" },
        source: "gemini-3.8-flash",
      },
    }),
  );
  await page.route("**/api/eltis-tts", (route) =>
    route.fulfill({ json: { fallback: true, reason: "test_mock" } }),
  );

  // 1. First visit shows the 2-Card Startup Launcher
  await page.goto("/");
  const launcher = page.locator(".mode-launcher");
  await expect(launcher).toBeVisible();
  await expect(launcher.locator('[data-mode-card="traditional"]')).toBeVisible();
  await expect(launcher.locator('[data-mode-card="eltis"]')).toBeVisible();
  await expect(launcher).toContainText("652");
  await expect(launcher).toContainText("704+");

  // Verify zero horizontal overflow across mobile and desktop
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 840 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      `Launcher overflow at ${width}px`,
    ).toBe(true);
    if (width === 390 || width === 1440) {
      await page.screenshot({ path: info.outputPath(`launcher-${width}.png`), fullPage: true });
    }
  }

  // Test Beatrice Dark theme on launcher too
  await page.evaluate(() => {
    document.documentElement.dataset.theme = "dark";
    document.documentElement.dataset.palette = "beatrice";
  });
  await page.screenshot({ path: info.outputPath("launcher-beatrice-dark.png"), fullPage: true });

  // 2. Choose Intensivo ELTiS 2.0
  await page.getByRole("button", { name: /Entrar no Intensivo ELTiS/ }).click();
  await expect(page.locator(".eltis-mode-frame")).toBeVisible();
  await expect(page.locator(".eltis-hero-score-box")).toContainText("652");
  await expect(page.locator(".eltis-axis-list")).toContainText("621");
  await expect(page.locator(".eltis-axis-list")).toContainText("626");
  await expect(page.locator(".eltis-heatmap-grid")).toBeVisible();

  // 3. Reload: the two startup cards must NOT appear again!
  await page.reload();
  await expect(page.locator(".mode-launcher")).toHaveCount(0);
  await expect(page.locator(".eltis-mode-frame")).toBeVisible();

  // 4. Open Live AI Professor Sidebar & execute Director action
  await page.getByRole("button", { name: "Abrir Professor ELTiS IA com voz" }).click();
  const profSidebar = page.locator(".eltis-professor-sidebar");
  await expect(profSidebar).toBeVisible();
  await page.screenshot({ path: info.outputPath("eltis-dashboard-professor.png"), fullPage: false });

  await profSidebar.getByRole("textbox", { name: "Pergunta para o Professor ELTiS IA" }).fill("Explica despite vs although");
  await profSidebar.getByRole("button", { name: "Enviar dúvida" }).click();
  await expect(profSidebar).toContainText("Despite the storm");

  await profSidebar.locator("button.is-director").click();
  await expect(page.locator(".eltis-drill-runner")).toBeVisible();

  // 4b. Check Socratic method nudge before answering
  await page.locator(".eltis-nudge-toggle").click();
  await expect(page.locator(".eltis-nudge-box")).toBeVisible();

  // 5. Complete a drill item using distractor elimination & verify pedagogical feedback
  const firstElim = page.locator(".eltis-eliminate-btn").first();
  await firstElim.click();
  await expect(page.locator(".eltis-option-row").first()).toHaveClass(/is-eliminated/);
  await page.locator(".eltis-option-label").nth(1).click();
  await page.getByRole("button", { name: "Verificar resposta" }).click();
  await expect(page.locator(".eltis-feedback-panel")).toBeVisible();
  await expect(page.locator(".eltis-feedback-meta-row")).toBeVisible();
  await expect(page.getByRole("button", { name: /Tirar dúvida com Professor IA/ })).toBeVisible();
  await page.screenshot({ path: info.outputPath("eltis-drill-feedback.png"), fullPage: false });

  // 5b. Inspect Dashboard Guided 3-step Plan & Strategy Hub playbooks
  await page.getByRole("button", { name: "Painel", exact: true }).filter({ visible: true }).click();
  await expect(page.locator(".eltis-today-plan")).toBeVisible();

  await page.getByRole("button", { name: "Nível 5", exact: true }).filter({ visible: true }).click();
  await expect(page.locator(".eltis-playbook-contrast").first()).toBeVisible();
  await page.screenshot({ path: info.outputPath("eltis-strategy-hub.png"), fullPage: false });

  // 6. Start 24q Simulator -> locks AI Professor during test & resumes across reload
  await page.getByRole("button", { name: "Simulado", exact: true }).filter({ visible: true }).click();
  await page.getByRole("button", { name: "Iniciar simulado de 24 questões" }).click();
  await expect(page.locator(".eltis-exam-runner")).toBeVisible();
  await expect(profSidebar).toContainText("Modo Prova Real ativo");

  await page.reload();
  await expect(page.locator(".eltis-mode-frame")).toBeVisible();
  await page.getByRole("button", { name: "Simulado", exact: true }).filter({ visible: true }).click();
  await expect(page.locator(".eltis-exam-runner")).toBeVisible();

  // 7. Switch to App Padrão via Configurações (and switch back from Traditional Configurações)
  await page.getByRole("button", { name: "Abrir configurações do Intensivo ELTiS" }).click();
  await expect(page.locator(".eltis-settings-view")).toBeVisible();
  await page.getByRole("button", { name: /Mudar para o App Padrão/ }).click();
  await expect(page.locator(".quick-today h1")).toBeVisible();

  await page.getByRole("button", { name: "Abrir configurações" }).click();
  await expect(page.locator(".settings-eltis-mode")).toBeVisible();
  await page.getByRole("button", { name: /Mudar para o Intensivo ELTiS/ }).click();
  await expect(page.locator(".eltis-mode-frame")).toBeVisible();
});
