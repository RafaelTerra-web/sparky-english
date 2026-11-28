import { expect, test, type Page } from "@playwright/test";

async function setupBaseMocks(
  page: Page,
  options: { eligible: boolean; name?: string; email?: string; mascot?: "pinky" | "sparky" },
) {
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
        mascot: options.mascot ?? "pinky",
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

test("Ana sees compact startup carousel on mobile, completes 3-step onboarding, uses human Professor redirects, and switches via settings", async ({ page }, info) => {
  if (info.project.name === "iphone") test.setTimeout(120_000);
  await setupBaseMocks(page, { eligible: true });

  await page.route("**/api/eltis-tutor", async (route) => {
    await new Promise((r) => setTimeout(r, 180));
    await route.fulfill({
      json: {
        answer:
          "Use 'Despite' antes de substantivos e 'Although' antes de sujeito + verbo. Cuidado com essa armadilha em Gramática!",
        englishExample: "Despite the storm, the lab stayed open.",
        memoryRule: "Despite + substantivo/-ing | Although + sujeito + verbo",
        highlights: [
          { phrase: "Despite", tone: "english" },
          { phrase: "Although", tone: "english" },
          { phrase: "sujeito + verbo", tone: "rule" },
          { phrase: "armadilha", tone: "trap" },
          { phrase: "Gramática", tone: "focus" },
        ],
        director: {
          openTab: "drills",
          startAxis: "grammar",
          actionLabel: "Treinar Despite vs Although",
          highlightRule: "Despite vs Although",
        },
        source: "gemini-3.8-flash",
      },
    });
  });
  const ttsGate = {
    release: () => {},
    requested: () => {},
  };
  const ttsRequestedPromise = new Promise<void>((resolve) => {
    ttsGate.requested = resolve;
  });
  await page.route("**/api/eltis-tts", async (route) => {
    ttsGate.requested();
    await new Promise<void>((resolve) => {
      ttsGate.release = resolve;
    });
    await route.fulfill({ json: { fallback: true, reason: "test_mock" } });
  });

  // 1. First visit shows the 2-Card Startup Launcher (with mobile smart carousel)
  await page.goto("/");
  const launcher = page.locator(".mode-launcher");
  await expect(launcher).toBeVisible();
  await expect(launcher.locator('[data-mode-card="traditional"]')).toBeVisible();
  await expect(launcher.locator('[data-mode-card="eltis"]')).toBeVisible();
  await expect(launcher).toContainText("652");
  await expect(launcher).toContainText("704+");

  // Verify mobile carousel tabs + zero horizontal overflow across mobile and desktop
  await page.setViewportSize({ width: 390, height: 840 });
  const carouselTabs = page.locator(".mode-carousel-tabs");
  await expect(carouselTabs).toBeVisible();
  await expect(launcher.locator(".brand-mark img").first()).toHaveJSProperty("complete", true);
  await page.screenshot({ path: info.outputPath("launcher-390-carousel.png"), fullPage: false });
  await carouselTabs.getByRole("tab", { name: "App Padrão" }).click();
  await expect(carouselTabs.getByRole("tab", { name: "App Padrão" })).toHaveAttribute("aria-selected", "true");
  await carouselTabs.getByRole("tab", { name: "Intensivo ELTiS" }).click();

  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 840 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      `Launcher overflow at ${width}px`,
    ).toBe(true);
    if (width === 1440) {
      await page.screenshot({ path: info.outputPath("launcher-1440.png"), fullPage: true });
    }
  }

  // 2. Choose Intensivo ELTiS 2.0 -> opens Guided 3-Step Onboarding
  await page.getByRole("button", { name: /Entrar no Intensivo ELTiS/ }).click();
  const onboarding = page.locator(".eltis-onboarding");
  await expect(onboarding).toBeVisible();
  await expect(onboarding).toContainText("652");
  await page.screenshot({ path: info.outputPath("eltis-onboarding.png"), fullPage: false });
  await onboarding.getByRole("button", { name: "Continuar" }).click();
  await onboarding.getByRole("radio", { name: /10 questões/ }).click();
  await onboarding.getByRole("button", { name: "Continuar" }).click();
  await onboarding.getByRole("button", { name: "Ver meu Painel" }).click();

  await expect(page.locator(".eltis-mode-frame")).toBeVisible();
  const heroScore = page.locator(".eltis-hero-score");
  await expect(heroScore).toContainText("652");
  await expect(page.locator(".eltis-header-score-pill, .eltis-sidebar-mission")).toHaveCount(0);
  await expect(page.getByRole("progressbar", { name: "Progresso diário de questões ELTiS" })).toHaveJSProperty("value", 0);
  await expect(page.locator(".eltis-hero-actions button")).toHaveCount(1);
  await expect(page.locator(".eltis-axis-list")).toContainText("621");
  await expect(page.locator(".eltis-axis-list")).toContainText("626");
  await expect(page.locator(".eltis-today-plan")).toBeVisible();

  const detailSheet = page.getByRole("dialog").and(page.locator(".eltis-sheet"));
  await heroScore.click();
  await expect(detailSheet).toBeVisible();
  await expect(detailSheet).toContainText("652");
  await page.keyboard.press("Escape");
  await expect(detailSheet).toBeHidden();
  await expect(heroScore).toBeFocused();

  const firstAxis = page.locator(".eltis-axis-list .eltis-home-row").first();
  await firstAxis.click();
  await expect(detailSheet).toBeVisible();
  await expect(detailSheet.locator(".eltis-sheet-skill-list")).toBeVisible();
  await detailSheet.getByRole("button", { name: "Fechar", exact: true }).click();
  await expect(detailSheet).toBeHidden();

  // 3. Reload: neither the two startup cards nor onboarding must appear again!
  await page.reload();
  await expect(page.locator(".mode-launcher")).toHaveCount(0);
  await expect(page.locator(".eltis-onboarding")).toHaveCount(0);
  await expect(page.locator(".eltis-mode-frame")).toBeVisible();

  // 4. Open Human Professor Sidebar (Professora Pinky, WhatsApp typing + synced text/voice) & execute Director redirect
  await page.getByRole("button", { name: "Abrir Professora Pinky com voz" }).click();
  const profSidebar = page.locator(".eltis-professor-sidebar");
  await expect(profSidebar).toBeVisible();
  await expect(profSidebar.locator(".eltis-prof-header")).toContainText("Professora Pinky");
  await expect(profSidebar).not.toContainText(/Gemini|Neural|Flash/i);
  await page.screenshot({ path: info.outputPath("eltis-dashboard-professor.png"), fullPage: false });

  await profSidebar.getByRole("textbox", { name: "Pergunta para Professora Pinky" }).fill("Explica despite vs although");
  await profSidebar.getByRole("button", { name: "Enviar dúvida" }).click();
  await expect(profSidebar.locator(".eltis-typing-dots")).toBeVisible();
  await expect(profSidebar.locator(".eltis-wa-typing-icon")).toBeVisible();
  await expect(profSidebar.locator(".eltis-prof-status")).toContainText("digitando…");

  // Even after /api/eltis-tutor finishes, message waits while voice is still preparing
  await ttsRequestedPromise;
  await expect(profSidebar.locator(".eltis-typing-dots")).toBeVisible();
  await expect(profSidebar).not.toContainText("Despite the storm");
  await page.screenshot({ path: info.outputPath("eltis-professor-typing.png"), fullPage: false });

  // Release TTS -> message, animated color highlights & voice arrive simultaneously
  ttsGate.release();
  await expect(profSidebar).toContainText("Despite the storm");
  await expect(profSidebar.locator(".eltis-typing-dots")).toHaveCount(0);
  await expect(profSidebar.locator(".eltis-prof-legend-bar")).toHaveCount(0);
  await expect(profSidebar.locator(".eltis-hl.is-english, .eltis-kw-chip.is-english")).toHaveCount(0);
  expect(await profSidebar.locator(".eltis-hl").count()).toBeGreaterThanOrEqual(3);
  expect(await profSidebar.locator(".eltis-prof-keyword-strip .eltis-kw-chip").count()).toBeGreaterThanOrEqual(2);
  await expect(profSidebar.locator(".eltis-hl.is-rule").first()).toBeVisible();
  await expect(profSidebar.locator(".eltis-hl.is-trap").first()).toBeVisible();
  await profSidebar.locator(".eltis-prof-keyword-strip .eltis-kw-chip").first().click();
  await profSidebar.getByRole("button", { name: "Destacar" }).first().click();
  await expect(profSidebar.locator(".eltis-ped-text[data-replay='1']").first()).toBeVisible();
  await expect(profSidebar.locator("button.is-director")).toContainText("Treinar Despite vs Although");
  await page.screenshot({ path: info.outputPath("eltis-professor-highlights.png"), fullPage: false });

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
  expect(await page.locator(".eltis-feedback-panel .eltis-hl").count()).toBeGreaterThanOrEqual(1);
  await expect(page.getByRole("button", { name: /Explicar com a Professora Pinky/ })).toBeVisible();
  await page.screenshot({ path: info.outputPath("eltis-drill-feedback.png"), fullPage: false });

  // 5b. Inspect Strategy Hub playbooks
  await page.getByRole("button", { name: "Nível 5", exact: true }).filter({ visible: true }).click();
  await expect(page.locator(".eltis-playbook-contrast").first()).toBeVisible();
  await page.screenshot({ path: info.outputPath("eltis-strategy-hub.png"), fullPage: false });

  // 6. Start 24q Simulator -> locks Professor during test & resumes across reload
  await page.getByRole("button", { name: "Simulado", exact: true }).filter({ visible: true }).click();
  await page.getByRole("button", { name: "Iniciar simulado de 24 questões" }).click();
  await expect(page.locator(".eltis-exam-runner")).toBeVisible();
  if (!(await profSidebar.isVisible())) {
    await page.getByRole("button", { name: "Abrir Professora Pinky com voz" }).click();
  }
  await expect(profSidebar).toContainText("Modo Prova Real ativo");

  await page.reload();
  await expect(page.locator(".eltis-mode-frame")).toBeVisible();
  await page.getByRole("button", { name: "Simulado", exact: true }).filter({ visible: true }).click();
  await expect(page.locator(".eltis-exam-runner")).toBeVisible();

  // 7. Switch to App Padrão via Configurações (and switch back from Traditional Configurações)
  await page.getByRole("button", { name: "Abrir configurações do Intensivo ELTiS" }).click();
  await expect(page.locator(".eltis-settings-view")).toBeVisible();
  await expect(page.locator(".eltis-settings-view")).not.toContainText(/Gemini|Neural|Flash/i);
  await page.getByRole("button", { name: /Mudar para o App Padrão/ }).click();
  await expect(page.locator(".quick-today h1")).toBeVisible();

  await page.getByRole("button", { name: "Abrir configurações" }).click();
  await expect(page.locator(".settings-eltis-mode")).toBeVisible();
  await page.getByRole("button", { name: /Mudar para o Intensivo ELTiS/ }).click();
  await expect(page.locator(".eltis-mode-frame")).toBeVisible();
});

test("Sparky mascot selection displays Professor Sparky in the chat interface", async ({ page }) => {
  await setupBaseMocks(page, { eligible: true, mascot: "sparky" });
  await page.goto("/");
  await page.getByRole("button", { name: /Entrar no Intensivo ELTiS/ }).click();
  await page.locator(".eltis-onboarding").getByRole("button", { name: "Pular" }).click();

  await page.getByRole("button", { name: "Abrir Professor Sparky com voz" }).click();
  const profSidebar = page.locator(".eltis-professor-sidebar");
  await expect(profSidebar).toBeVisible();
  await expect(profSidebar.locator(".eltis-prof-header")).toContainText("Professor Sparky");
  await expect(profSidebar).toContainText("Sou o Professor Sparky");
});

const TARGET_PHONES = [
  { name: "galaxy-a56-compact", width: 384, height: 720, capture: true },
  { name: "galaxy-a56-chrome", width: 412, height: 750, capture: false },
  { name: "iphone-13-pro-max-safari", width: 428, height: 745, capture: true },
  { name: "iphone-13-pro-max-pwa", width: 428, height: 926, capture: false },
];

for (const phone of TARGET_PHONES) {
  test(`target phone zero-scroll fit (${phone.name} ${phone.width}x${phone.height})`, async ({ page }, info) => {
    await page.setViewportSize({ width: phone.width, height: phone.height });
    await setupBaseMocks(page, { eligible: true });

    await page.goto("/");
    const launcher = page.locator(".mode-launcher");
    await expect(launcher).toBeVisible();
    await expect(launcher.locator(".brand-mark img").first()).toHaveJSProperty("complete", true);

    const launcherFit = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      scrollH: document.documentElement.scrollHeight,
      innerH: window.innerHeight,
    }));
    expect(launcherFit.scrollW, `${phone.name} launcher X`).toBeLessThanOrEqual(launcherFit.innerW);
    expect(launcherFit.scrollH, `${phone.name} launcher Y`).toBeLessThanOrEqual(launcherFit.innerH + 2);

    const enterBtn = page.getByRole("button", { name: /Entrar no Intensivo ELTiS/ });
    const enterBox = await enterBtn.boundingBox();
    expect(enterBox).not.toBeNull();
    expect(enterBox!.y + enterBox!.height, `${phone.name} launcher CTA inside fold`).toBeLessThanOrEqual(
      phone.height + 2,
    );
    if (phone.capture) {
      await page.screenshot({ path: info.outputPath(`${phone.name}-launcher.png`), fullPage: false });
    }

    // Enter ELTiS -> verify Onboarding Steps 1, 2, 3 fit without vertical scrolling
    await enterBtn.click();
    const onboarding = page.locator(".eltis-onboarding");
    await expect(onboarding).toBeVisible();

    for (const stepNum of [1, 2, 3] as const) {
      const stepFit = await page.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
        scrollH: document.documentElement.scrollHeight,
        innerH: window.innerHeight,
      }));
      expect(stepFit.scrollW, `${phone.name} onboard-${stepNum} X`).toBeLessThanOrEqual(stepFit.innerW);
      expect(stepFit.scrollH, `${phone.name} onboard-${stepNum} Y`).toBeLessThanOrEqual(stepFit.innerH + 2);

      const actionBtn =
        stepNum < 3
          ? onboarding.getByRole("button", { name: "Continuar" })
          : onboarding.getByRole("button", { name: /Começar meu primeiro treino/ });
      const btnBox = await actionBtn.boundingBox();
      expect(btnBox).not.toBeNull();
      expect(btnBox!.y + btnBox!.height, `${phone.name} onboard-${stepNum} CTA inside fold`).toBeLessThanOrEqual(
        phone.height + 2,
      );
      if (phone.capture) {
        await page.screenshot({ path: info.outputPath(`${phone.name}-onboard-${stepNum}.png`), fullPage: false });
      }
      if (stepNum < 3) {
        await actionBtn.click();
      } else {
        await onboarding.getByRole("button", { name: "Ver meu Painel" }).click();
      }
    }

    // Dashboard Hero primary CTA & no X overflow
    await expect(page.locator(".eltis-hero-card")).toBeVisible();
    const dashX = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    expect(dashX, `${phone.name} dashboard X`).toBe(true);
    const heroBtnBox = await page.locator(".eltis-hero-actions button").first().boundingBox();
    expect(heroBtnBox).not.toBeNull();
    expect(heroBtnBox!.y + heroBtnBox!.height, `${phone.name} dashboard Hero CTA above fold`).toBeLessThanOrEqual(
      phone.height + 2,
    );
    if (phone.capture) {
      await page.screenshot({ path: info.outputPath(`${phone.name}-dashboard.png`), fullPage: false });
    }
  });
}

for (const phone of TARGET_PHONES.filter(({ capture }) => capture)) {
  test(`the Professor composer accepts a tap and keyboard input (${phone.name})`, async ({ page }, info) => {
    await page.setViewportSize({ width: phone.width, height: phone.height });
    await setupBaseMocks(page, { eligible: true });
    await page.route("**/api/eltis-tutor", (route) =>
      route.fulfill({ json: { answer: "Oi! Qual parte do exercício você quer revisar?" } }),
    );
    await page.route("**/api/eltis-tts", (route) =>
      route.fulfill({ json: { fallback: true, reason: "test_mock" } }),
    );

    await page.goto("/");
    await page.getByRole("button", { name: /Entrar no Intensivo ELTiS/ }).click();
    await page.locator(".eltis-onboarding").getByRole("button", { name: "Pular" }).click();

    const mobileNav = page.locator(".eltis-mobile-nav");
    await expect(mobileNav).toBeVisible();
    const openProfessor = page.getByRole("button", { name: "Abrir Professora Pinky com voz" });
    await expect(openProfessor.locator("svg")).toBeVisible();
    await openProfessor.click();
    await expect(mobileNav).toBeHidden();

    const professor = page.locator(".eltis-professor-sidebar");
    const composer = professor.getByRole("textbox", { name: "Pergunta para Professora Pinky" });
    await expect(composer).toBeVisible();
    await expect(composer).toHaveCSS("font-size", "16px");
    await expect.poll(() => composer.evaluate((input) => {
      const { x, y, width, height } = input.getBoundingClientRect();
      return document.elementFromPoint(x + width / 2, y + height / 2) === input;
    })).toBe(true);

    if (info.project.use.hasTouch) {
      await composer.tap();
    } else {
      await composer.click();
    }
    await expect(composer).toBeFocused();
    await page.keyboard.type("Oi professora");
    await expect(composer).toHaveValue("Oi professora");
    await page.screenshot({ path: info.outputPath(`professor-composer-${phone.name}.png`), fullPage: false });
    await page.keyboard.press("Enter");
    await expect(professor.locator(".eltis-prof-msg.is-user")).toContainText("Oi professora");
    await expect(professor).toContainText("Qual parte do exercício você quer revisar?");

    await professor.getByRole("button", { name: "Minimizar Professora Pinky" }).click();
    await expect(mobileNav).toBeVisible();
  });
}
