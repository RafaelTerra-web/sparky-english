import { expect, test, type Locator, type Page } from "@playwright/test";
import { lessons } from "../../src/lib/curriculum";
import { normalizeOrderAnswer } from "../../src/lib/content/order-variants";

async function setupBaseMocks(
  page: Page,
  options: {
    eligible: boolean;
    name?: string;
    email?: string;
    mascot?: "pinky" | "sparky";
    appearance?: { palette: string; mode: "light" | "dark" };
  },
) {
  const appearance = options.appearance ?? { palette: "beatrice", mode: "light" };
  await page.addInitScript((preference) => {
    localStorage.setItem("sparky-opening-seen-v4", "1");
    localStorage.setItem("sparky-appearance-v1", JSON.stringify(preference));
  }, appearance);
  await page.route("**/api/session", (route) =>
    route.fulfill({
      json: {
        authenticated: true,
        eltisFocusEligible: options.eligible,
        user: {
          id: options.eligible ? "eltis-student-1" : "regular-user",
          email: options.email ?? (options.eligible ? "student@example.com" : "other@example.com"),
          name: options.name ?? (options.eligible ? "Estudante Demo" : "Usuario Padrao"),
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
    route.fulfill({ json: { storage: "account", preference: appearance } }),
  );
  await page.route("**/api/eltis-progress", (route) => {
    if (route.request().method() === "GET") {
      return route.fulfill({ json: { storage: "browser", state: null, revision: 0 } });
    }
    return route.fulfill({ json: { ok: true, storage: "browser", revision: 1 } });
  });
  let mockActiveExam: Record<string, unknown> | null = null;
  await page.route("**/api/eltis-exam", async (route) => {
    if (route.request().method() === "GET") {
      return route.fulfill({
        json: { active: mockActiveExam, examToken: mockActiveExam ? "mock-exam-token" : undefined },
      });
    }
    const body = (route.request().postDataJSON() ?? {}) as { action?: string; mode?: string };
    if (body.action === "start") {
      mockActiveExam = {
        id: "mock-exam-1",
        mode: body.mode === "full-50" ? "full-50" : "sprint-24",
        bankVersion: "mock",
        index: 0,
        section: "Listening",
        awaitingReadingStart: false,
        sectionStartedAt: Date.now(),
        sectionDeadlineAt: Date.now() + 35 * 60 * 1000,
        listeningDurationSec: 35 * 60,
        readingDurationSec: 45 * 60,
        answers: {},
        eliminated: {},
        flagged: [],
        playCounts: {},
        technicalFailures: [],
        startedAt: Date.now(),
        items: [
          {
            id: "mock-l1",
            part: "directions",
            partLabel: "Listening · Classroom Directions",
            section: "Listening",
            axis: "directions",
            difficulty: 3,
            prompt: "What should the students do first?",
            options: ["Open their science notebooks", "Hand in the homework", "Form groups of four", "Wait for the bell"],
            microSkill: "classroom-sequence",
            maxPlays: 1,
            speakerLabel: "Ms. Rivera",
          },
          {
            id: "mock-r1",
            part: "reading_comprehension",
            partLabel: "Reading · Academic Passages",
            section: "Reading",
            axis: "passages",
            difficulty: 3,
            passageTitle: "Lab Safety",
            passage: "Always wear goggles when mixing liquids.",
            prompt: "When must students wear goggles?",
            options: ["When mixing liquids", "During lunch", "After school", "Only on Fridays"],
            microSkill: "detail-lookup",
          },
        ],
      };
      return route.fulfill({ json: { active: mockActiveExam, examToken: "mock-exam-token" } });
    }
    if (body.action === "resume") {
      return route.fulfill({
        json: { active: mockActiveExam, examToken: mockActiveExam ? "mock-exam-token" : undefined },
      });
    }
    if (body.action === "abandon") {
      mockActiveExam = null;
      return route.fulfill({ json: { abandoned: true } });
    }
    return route.fulfill({ json: { active: mockActiveExam, examToken: "mock-exam-token" } });
  });
}

async function paletteColor(page: Page, variable: "--accent" | "--surface" | "--surface-soft") {
  return page.evaluate((name) => {
    const probe = document.createElement("span");
    probe.style.color = `var(${name})`;
    document.body.appendChild(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, variable);
}

async function expectFullScreen(dialog: Locator) {
  await expect(dialog).toHaveAttribute("open", "");
  await expect.poll(() => dialog.evaluate((element) => {
    const { top, left, width, height } = element.getBoundingClientRect();
    return Math.abs(top) <= 2
      && Math.abs(left) <= 2
      && Math.abs(width - window.innerWidth) <= 2
      && Math.abs(height - window.innerHeight) <= 2;
  })).toBe(true);
}

test("non-eligible users enter traditional Sparky directly without seeing the mode launcher", async ({ page }) => {
  await setupBaseMocks(page, { eligible: false });
  await page.goto("/");
  await expect(page.locator(".quick-today h1")).toBeVisible();
  await expect(page.locator(".mode-launcher")).toHaveCount(0);

  await page.getByRole("button", { name: "Abrir configurações" }).click();
  await expect(page.locator(".settings-eltis-mode")).toHaveCount(0);
});

test("student sees compact startup carousel on mobile, completes 3-step onboarding, uses human Professor redirects, and switches via settings", async ({ page }, info) => {
  test.setTimeout(info.project.name === "iphone" ? 180_000 : 90_000);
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
  await expect(launcher).toContainText("606");
  await expect(launcher).toContainText("670+");
  await expect(launcher).not.toContainText("Mostrado apenas uma vez — alterável depois em Configurações");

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
  await expect(onboarding).toContainText("606");
  await page.screenshot({ path: info.outputPath("eltis-onboarding.png"), fullPage: false });
  await onboarding.getByRole("button", { name: "Continuar" }).click();
  await onboarding.getByRole("radio", { name: /10 questões/ }).click();
  await onboarding.getByRole("button", { name: "Continuar" }).click();
  await onboarding.getByRole("button", { name: "Ver meu Painel" }).click();

  await expect(page.locator(".eltis-mode-frame")).toBeVisible();
  const heroScore = page.locator(".eltis-hero-score");
  await expect(heroScore).toContainText("606");
  await expect(page.locator(".eltis-header-score-pill, .eltis-sidebar-mission")).toHaveCount(0);
  await expect(page.getByRole("progressbar", { name: "Progresso diário de questões ELTiS" })).toHaveJSProperty("value", 0);
  await expect(page.locator(".eltis-hero-actions button")).toHaveCount(1);
  await expect(page.locator(".eltis-axis-list")).toContainText("606");
  await expect(page.locator(".eltis-today-plan")).toBeVisible();

  const detailSheet = page.getByRole("dialog").and(page.locator(".eltis-sheet"));
  await heroScore.click();
  await expect(detailSheet).toBeVisible();
  await expect(detailSheet).toContainText("606");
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

  // 4. Open the full-screen chat and follow its suggested drill.
  await page.getByRole("button", { name: "Abrir Professora Pinky com voz" }).click();
  const profSidebar = page.locator(".eltis-professor-sidebar");
  const professorDialog = page.locator("dialog.eltis-professor-dialog");
  await expectFullScreen(professorDialog);
  await expect(profSidebar).toBeVisible();
  await expect(profSidebar.locator(".eltis-prof-header")).toContainText("Professora Pinky");
  await expect(profSidebar).not.toContainText(/Gemini|Neural|Flash/i);
  await expect(profSidebar.locator(".eltis-prof-avatar-aura")).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("eltis-dashboard-professor.png"), fullPage: false });

  await profSidebar.getByRole("textbox", { name: "Pergunta para Professora Pinky" }).fill("Explica despite vs although");
  await profSidebar.getByRole("button", { name: "Enviar dúvida" }).click();
  const loadingGlyph = profSidebar.locator(".eltis-wa-typing-icon");
  await expect(loadingGlyph).toBeVisible();
  await expect(loadingGlyph).toHaveCount(1);
  await expect(profSidebar.locator(".eltis-typing-dots, .eltis-typing-stage, .eltis-header-typing-icon")).toHaveCount(0);
  await expect(profSidebar).not.toContainText(/digitando|procurando questões|organizando o exemplo/i);

  // Even after /api/eltis-tutor finishes, message waits while voice is still preparing
  await ttsRequestedPromise;
  await expect(loadingGlyph).toBeVisible();
  await expect(profSidebar).not.toContainText("Despite the storm");
  await page.screenshot({ path: info.outputPath("eltis-professor-typing.png"), fullPage: false });

  // Voice preparation releases the response, which reveals text, highlights, memory rule, and actions smoothly.
  ttsGate.release();
  await expect(profSidebar.locator(".eltis-prof-chips")).toHaveCount(0);
  await expect(profSidebar.locator(".eltis-prof-legend-bar")).toHaveCount(0);
  await expect(profSidebar.locator(".eltis-hl.is-english, .eltis-kw-chip.is-english")).toHaveCount(0);
  await expect(profSidebar.locator(".eltis-prof-memory-rule")).toBeVisible();
  await expect(profSidebar).toContainText("Despite the storm");
  await expect(profSidebar.locator("button.is-director")).toContainText("Treinar Despite vs Although");
  await expect(loadingGlyph).toHaveCount(0);
  await expect(profSidebar.getByRole("button", { name: "Destacar" })).toHaveCount(0);
  expect(await profSidebar.locator(".eltis-hl").count()).toBeGreaterThanOrEqual(3);
  expect(await profSidebar.locator(".eltis-prof-keyword-strip .eltis-kw-chip").count()).toBeGreaterThanOrEqual(2);
  await expect(profSidebar.locator(".eltis-hl.is-rule").first()).toBeVisible();
  await expect(profSidebar.locator(".eltis-hl.is-trap").first()).toBeVisible();
  await profSidebar.locator(".eltis-prof-keyword-strip .eltis-kw-chip").first().click();
  await page.screenshot({ path: info.outputPath("eltis-professor-highlights.png"), fullPage: false });

  await profSidebar.locator("button.is-director").click();
  await expect(professorDialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Reabrir Professora Pinky" })).toBeVisible();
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
  await expect(page.getByRole("button", { name: /Perguntar à Pinky/ }).first()).toBeVisible();
  await page.screenshot({ path: info.outputPath("eltis-drill-feedback.png"), fullPage: false });

  // 5b. Inspect Strategy Hub playbooks
  await page.getByRole("button", { name: /^Nível [45]$/ }).filter({ visible: true }).click();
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
  await expect(profSidebar).toHaveAttribute("data-professor-mascot", "sparky");
  await expect(profSidebar.locator(".eltis-prof-header")).toContainText("Professor Sparky");
  await expect(profSidebar.locator(".eltis-prof-sender-name").first()).toContainText("Professor Sparky");
  await expect(profSidebar.locator(".eltis-prof-answer").first()).toContainText("Oi, Estudante Demo! O que vamos estudar hoje?");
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

    const dialog = page.locator("dialog.eltis-professor-dialog");
    await expectFullScreen(dialog);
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
    await expect(dialog).toBeHidden();
    await expect(mobileNav).toBeVisible();

    const launcher = page.getByRole("button", { name: "Reabrir Professora Pinky" });
    await expect(launcher).toBeVisible();
    await expect(launcher.locator('[data-mascot="pinky"]')).toBeVisible();
    await launcher.click();
    await expect(dialog).toBeVisible();
    await expect(professor.locator(".eltis-prof-msg.is-user")).toContainText("Oi professora");
    await expect(professor).toContainText("Qual parte do exercício você quer revisar?");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });
}

test("Professor follows a progressively revealed answer and uses the active dark palette", async ({ page }, info) => {
  if (info.project.name === "iphone") test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 384, height: 720 });
  await setupBaseMocks(page, { eligible: true, appearance: { palette: "ocean", mode: "dark" } });
  const firstSentence = "Vamos ler o enunciado com calma.";
  const lastSentence = "Agora você pode comparar todas as alternativas.";
  const steps = Array.from({ length: 24 }, (_, index) =>
    `Passo ${index + 1}: encontre a informação principal do texto e confira as palavras que ligam as ideias.`,
  );
  const answerText = [firstSentence, ...steps, lastSentence].join(" ");
  let releaseTutor = () => {};
  const tutorGate = new Promise<void>((resolve) => { releaseTutor = resolve; });
  await page.route("**/api/eltis-tutor", async (route) => {
    await tutorGate;
    await route.fulfill({ json: { answer: answerText } });
  });
  await page.route("**/api/eltis-tts", (route) =>
    route.fulfill({ json: { fallback: true, reason: "test_mock" } }),
  );

  await page.goto("/");
  await page.getByRole("button", { name: /Entrar no Intensivo ELTiS/ }).click();
  await page.locator(".eltis-onboarding").getByRole("button", { name: "Pular" }).click();
  await page.getByRole("button", { name: "Abrir Professora Pinky com voz" }).click();
  const dialog = page.locator("dialog.eltis-professor-dialog");
  await expectFullScreen(dialog);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const professor = page.locator(".eltis-professor-sidebar");
  const stream = professor.locator(".eltis-prof-stream");
  const softSurface = await paletteColor(page, "--surface-soft");
  await expect(professor.locator(".eltis-prof-composer")).toHaveCSS("background-color", await paletteColor(page, "--surface"));
  await expect(professor.locator(".eltis-prof-chips")).toHaveCount(0);
  await expect(professor.locator(".eltis-prof-msg-actions button").first()).toHaveCSS("background-color", softSurface);
  await expect(professor.getByRole("button", { name: "Enviar dúvida" })).toHaveCSS("background-color", softSurface);

  await expect.poll(() => professor.evaluate((element) => {
    const header = element.querySelector(".eltis-prof-header");
    const composer = element.querySelector(".eltis-prof-composer");
    const fade = element.querySelector(".eltis-prof-fade-top");
    const transcript = element.querySelector(".eltis-prof-stream");
    if (!header || !composer || !fade || !transcript) return null;

    const bounds = element.getBoundingClientRect();
    const headerBounds = header.getBoundingClientRect();
    const composerBounds = composer.getBoundingClientRect();
    const fadeBounds = fade.getBoundingClientRect();
    const transcriptBounds = transcript.getBoundingClientRect();
    const isIsland = (node: Element, rect: DOMRect) =>
      Number.parseFloat(getComputedStyle(node).borderTopLeftRadius) > 0 &&
      rect.left - bounds.left >= 8 &&
      bounds.right - rect.right >= 8;

    return {
      raisedHeader: isIsland(header, headerBounds),
      raisedComposer: isIsland(composer, composerBounds),
      gradientBeforeTranscript: fade.nextElementSibling === transcript &&
        fadeBounds.height > 0 &&
        getComputedStyle(fade).backgroundImage.includes("linear-gradient"),
      distinctRows: headerBounds.bottom <= fadeBounds.top + 1 &&
        fadeBounds.bottom <= transcriptBounds.top + 1 &&
        transcriptBounds.bottom <= composerBounds.top + 1,
    };
  })).toEqual({
    raisedHeader: true,
    raisedComposer: true,
    gradientBeforeTranscript: true,
    distinctRows: true,
  });

  await stream.evaluate((element, { start, end }) => {
    const inspectReply = () => {
      const reply = element.querySelector('.eltis-prof-answer[data-revealing="true"]');
      const text = reply?.textContent ?? "";
      if (!text.includes(start) || text.includes(end)) return;
      element.dataset.testObservedPartial = "true";
      const bottomGap = element.scrollHeight - element.clientHeight - element.scrollTop;
      if (element.scrollTop > 20 && bottomGap <= 6) {
        element.dataset.testFollowedStream = "true";
      }
    };
    const observer = new MutationObserver(inspectReply);
    observer.observe(element, { childList: true, subtree: true, characterData: true });
    element.addEventListener("scroll", inspectReply);
  }, { start: firstSentence, end: lastSentence });

  await professor.getByRole("textbox", { name: "Pergunta para Professora Pinky" }).fill("Pode explicar passo a passo?");
  await professor.getByRole("button", { name: "Enviar dúvida" }).click();
  const loadingGlyph = professor.locator(".eltis-wa-typing-icon");
  try {
    const oceanAccent = await paletteColor(page, "--accent");
    await expect(loadingGlyph).toHaveCSS("color", oceanAccent);
    await page.evaluate(() => {
      const key = "sparky-appearance-v1";
      localStorage.setItem(key, JSON.stringify({ palette: "beatrice", mode: "dark", pending: false }));
      window.dispatchEvent(new StorageEvent("storage", { key }));
    });
    await expect(page.locator("html")).toHaveAttribute("data-palette", "beatrice");
    const beatriceAccent = await paletteColor(page, "--accent");
    expect(beatriceAccent).not.toBe(oceanAccent);
    await expect(loadingGlyph).toHaveCSS("color", beatriceAccent);
  } finally {
    releaseTutor();
  }

  await expect(stream).toHaveAttribute("data-test-observed-partial", "true");
  await expect(stream).toHaveAttribute("data-test-followed-stream", "true");
  const finalReply = professor.locator(".eltis-prof-answer").last();
  await expect(finalReply).toHaveText(answerText);
  await expect.poll(() => stream.evaluate((element) =>
    element.scrollHeight - element.clientHeight - element.scrollTop,
  )).toBeLessThanOrEqual(6);
  await expect.poll(() => finalReply.evaluate((element) => {
    const chat = element.closest(".eltis-professor-sidebar");
    const transcript = element.closest(".eltis-prof-stream")?.getBoundingClientRect();
    const fade = chat?.querySelector(".eltis-prof-fade-top")?.getBoundingClientRect();
    const composer = chat?.querySelector(".eltis-prof-composer")?.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(element);
    const lastLine = Array.from(range.getClientRects()).filter(({ height, width }) => height > 0 && width > 0).at(-1);
    return Boolean(lastLine && transcript && fade && composer &&
      lastLine.top >= Math.max(transcript.top, fade.bottom) - 1 &&
      lastLine.bottom <= Math.min(transcript.bottom, composer.top) + 1);
  })).toBe(true);
  await page.screenshot({ path: info.outputPath("professor-dark-answer.png"), fullPage: false });

  await dialog.evaluate((element) => {
    element.addEventListener("transitionend", (event) => {
      if (
        !(event instanceof TransitionEvent) ||
        event.target !== element ||
        event.propertyName !== "transform" ||
        element.dataset.phase !== "closing"
      ) return;
      const launcher = document.querySelector(".eltis-professor-launcher");
      if (!launcher) return;
      const from = element.getBoundingClientRect();
      const to = launcher.getBoundingClientRect();
      const axes = ["x", "y", "width", "height"] as const;
      const matches = axes.every((axis) => Math.abs(from[axis] - to[axis]) <= 2);
      element.dataset.testMinimizedIntoAvatar = String(matches);
    });
  });
  await professor.getByRole("button", { name: "Minimizar Professora Pinky" }).click();
  await expect(dialog).toHaveAttribute("data-test-minimized-into-avatar", "true");
  await expect(dialog).toBeHidden();
});

test("Reading and Listening lessons teach separate topics and launch practice in the ELTiS workspace", async ({ page }) => {
  await setupBaseMocks(page, { eligible: true });
  await page.goto("/");
  await page.getByRole("button", { name: /Entrar no Intensivo ELTiS/ }).click();
  await page.locator(".eltis-onboarding").getByRole("button", { name: "Pular" }).click();
  await page.getByRole("button", { name: "Aulas", exact: true }).filter({ visible: true }).click();

  const reading = page.locator('[data-study-topic="connectors"]');
  const listening = page.locator('[data-study-topic="directions"]');
  await expect(reading).toContainText("Although the road was icy");
  await expect(listening).toHaveCount(0);
  await reading.getByRole("button", { name: "Fazer exercícios" }).click();
  const runner = page.locator(".eltis-drill-runner");
  await expect(runner).toContainText("having collected data");
  await page.keyboard.press("2");
  await expect(runner.getByRole("radio").nth(1)).toBeChecked();
  await runner.getByText("Despite / Nevertheless", { exact: true }).click();
  await runner.getByRole("button", { name: "Verificar resposta" }).click();
  await expect(runner.getByRole("status")).toContainText("Resposta certa!");
  const firstSlot = await runner.locator(".eltis-option-row.is-correct .eltis-option-letter").textContent();
  await page.keyboard.press("Enter");
  await runner.locator(".eltis-option-label").first().click();
  await runner.getByRole("button", { name: "Verificar resposta" }).click();
  await expect(runner.locator(".eltis-option-row.is-correct .eltis-option-letter")).not.toHaveText(firstSlot!);
  await runner.getByRole("button", { name: "Voltar às aulas" }).click();

  await page.getByRole("button", { name: "Listening", exact: true }).click();
  await expect(listening).toContainText("Hand in the worksheet by noon");
  await expect(reading).toHaveCount(0);
  await expect(listening.getByRole("button", { name: "Ouvir exemplo 1" })).toBeVisible();
  await listening.getByRole("button", { name: "Fazer exercícios" }).click();
  await expect(runner.getByRole("button", { name: "Ouvir áudio" })).toBeVisible();
  await runner.getByRole("button", { name: "Voltar às aulas" }).click();
  await expect(listening).toBeVisible();

  const lesson = lessons.find(({ id }) => id === "b1-argumentos-02")!;
  const [choice, order] = lesson.exercises!;
  await page.route("**/api/study", async (route) => {
    const body = route.request().postDataJSON();
    if (body.action === "start") {
      await route.fulfill({ json: {
        receipt: "test-receipt", sessionId: "eltis-test-01", startedAt: Date.now(),
        exerciseIds: lesson.exercises!.map((step) => `${lesson.id}:${step.id}`),
      } });
    } else if (body.action === "activity") {
      await route.fulfill({ json: { ok: true } });
    } else {
      const isOrder = body.stepId === `${lesson.id}:${order.id}`;
      const correct = body.answer === (isOrder ? order.answer : choice.answer);
      await route.fulfill({ json: {
        receipt: "test-receipt", correct,
        evidence: { passed: isOrder ? (correct ? 3 : 1) : Number(correct), failed: 0, assisted: 0 },
      } });
    }
  });
  await page.getByRole("button", { name: "Reading", exact: true }).click();
  await reading.getByRole("button", { name: "Praticar com frases" }).click();
  const dialog = page.getByRole("dialog");
  await expectFullScreen(dialog);
  await dialog.getByRole("button", { name: "Praticar", exact: true }).click();
  await dialog.getByText(choice.answer!, { exact: true }).click();
  await dialog.getByRole("button", { name: "Verificar", exact: true }).click();
  await dialog.getByRole("button", { name: "Continuar", exact: true }).click();
  const bank = dialog.getByRole("group", { name: "Banco de palavras" });
  await expect(bank).toBeVisible();
  const words = await bank.getByRole("button").allTextContents();
  expect([...words].sort()).toEqual([...order.options!].sort());
  expect([order.answer!, ...(order.acceptedAnswers ?? [])].map(normalizeOrderAnswer)).not.toContain(normalizeOrderAnswer(words.join(" ")));
  for (const word of order.answer!.split(" ")) {
    await bank.getByRole("button", { name: word, exact: true, disabled: false }).first().click();
  }
  await dialog.getByRole("button", { name: "Verificar", exact: true }).click();
  await expect(dialog.locator("[data-answer-feedback]")).toContainText("Boa! Você acertou.");
});

test("Pinky keeps the base portrait opaque during mouth movement, blinking and scene changes", async ({ page }) => {
  await setupBaseMocks(page, { eligible: true });
  await page.goto("/");
  await page.getByRole("button", { name: /Entrar no Intensivo ELTiS/ }).click();
  await page.locator(".eltis-onboarding").getByRole("button", { name: "Pular" }).click();
  await page.getByRole("button", { name: "Aulas", exact: true }).filter({ visible: true }).click();
  await page.getByRole("button", { name: "Vídeos de apoio" }).click();
  const player = page.locator('[data-eltis-lessons-view="true"]');
  const base = player.locator('[data-sprite="closed"]');
  const blink = player.locator('[data-sprite="blink"]');
  await expect(base).toBeVisible();
  await player.getByRole("button", { name: "Reproduzir aula" }).first().click();
  await expect(blink).toHaveAttribute("data-active", "true");
  const renderedFrames = await player.locator("[data-pinky-playing]").evaluate(figure => new Promise(resolve => {
    const closed = figure.querySelector('[data-sprite="closed"]')!;
    const eyelids = figure.querySelector('[data-sprite="blink"]')!;
    const start = performance.now();
    let baseOpaque = true, mouthMoved = false, eyesBlinked = false;
    function sample(time: number) {
      const baseStyle = getComputedStyle(closed);
      baseOpaque &&= baseStyle.opacity === "1" && baseStyle.visibility === "visible";
      const mouth = figure.querySelector('[data-sprite][data-active="true"]:not([data-sprite="closed"]):not([data-sprite="blink"])');
      mouthMoved ||= !!mouth && getComputedStyle(mouth).visibility === "visible";
      eyesBlinked ||= getComputedStyle(eyelids).opacity === "1";
      if (time - start < 3800) requestAnimationFrame(sample);
      else resolve({ baseOpaque, mouthMoved, eyesBlinked });
    }
    requestAnimationFrame(sample);
  }));
  expect(renderedFrames).toEqual({ baseOpaque: true, mouthMoved: true, eyesBlinked: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(blink).toHaveCSS("animation-name", "none");
  await expect(player.locator('[data-sprite="open"]')).toHaveCSS("visibility", "hidden");
  await expect(base).toHaveCSS("opacity", "1");
  await player.getByRole("button", { name: "Pausar aula" }).click();
  await player.getByRole("button", { name: /Ir para cena 3:/ }).click();
  await expect(player.locator("[data-pinky-playing]")).toHaveAttribute("data-pinky-mouth", "closed");
  await expect(base).toHaveCSS("opacity", "1");
});

test("student watches Pinky's ELTiS video lessons across both tracks with bright thumbnails, motion scenes, and dual drill jumps", async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await setupBaseMocks(page, { eligible: true });
  await page.goto("/");
  await page.getByRole("button", { name: /Entrar no Intensivo ELTiS/ }).click();
  await page.locator(".eltis-onboarding").getByRole("button", { name: "Pular" }).click();

  // Navigate to Aulas -> Vídeos de apoio
  await page.getByRole("button", { name: "Aulas", exact: true }).filter({ visible: true }).click();
  await page.getByRole("button", { name: "Vídeos de apoio" }).click();
  const lessonsView = page.locator('[data-eltis-lessons-view="true"]');
  await expect(lessonsView).toBeVisible();
  await expect(lessonsView).not.toContainText(/Gemini|Neural|Flash/i);

  // Verify the two tracks exist and default is Aulas de Inglês (english_foundations)
  const foundationsTab = lessonsView.locator('[data-video-track-tab="english_foundations"]');
  const strategyTab = lessonsView.locator('[data-video-track-tab="exam_strategy"]');
  await expect(foundationsTab).toHaveAttribute("aria-selected", "true");
  await expect(strategyTab).toHaveAttribute("aria-selected", "false");
  await expect(lessonsView.locator('button[data-episode-id="fn01-simple-past"]')).toContainText("Simple Past na Prática");
  await expect(lessonsView.locator('button[data-episode-id="fn04-conectivos-ideias"]')).toContainText("Conectivos e Relações entre Ideias");

  // Helper to assert every visible playlist thumbnail loads cleanly (naturalWidth > 200 and non-black)
  async function assertBrightThumbnails() {
    const thumbs = lessonsView.locator("ul img[aria-hidden='true']");
    const count = await thumbs.count();
    expect(count).toBeGreaterThanOrEqual(6);
    for (let i = 0; i < count; i++) {
      const img = thumbs.nth(i);
      await expect(img).toHaveJSProperty("complete", true);
      const metrics = await img.evaluate((el: HTMLImageElement) => {
        const w = el.naturalWidth;
        const h = el.naturalHeight;
        const canvas = document.createElement("canvas");
        canvas.width = 32;
        canvas.height = 18;
        const ctx = canvas.getContext("2d");
        let avgLuma = 0;
        if (ctx && w > 0 && h > 0) {
          ctx.drawImage(el, 0, 0, 32, 18);
          const data = ctx.getImageData(0, 0, 32, 18).data;
          let total = 0;
          for (let p = 0; p < data.length; p += 4) {
            total += 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
          }
          avgLuma = total / (data.length / 4);
        }
        return { src: el.getAttribute("src") ?? "", w, h, avgLuma };
      });
      expect(metrics.w, `Thumbnail naturalWidth for ${metrics.src}`).toBeGreaterThan(200);
      const isNewBrightArt =
        metrics.src.includes("fn0") ||
        metrics.src.includes("ep03-dialogues") ||
        metrics.src.includes("ep04-grammar");
      expect(
        metrics.avgLuma,
        `Thumbnail brightness (non-black) for ${metrics.src}`,
      ).toBeGreaterThan(isNewBrightArt ? 45 : 15);
    }
  }

  await assertBrightThumbnails();

  // Verify all 5 Pinky lip-sync sprites + active editorial illustration load cleanly
  for (const sprite of ["closed", "small", "mid", "open", "blink"]) {
    const img = lessonsView.locator(`img[data-sprite="${sprite}"]`);
    await expect(img).toHaveJSProperty("complete", true);
    expect(await img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(100);
  }
  const backdrop = lessonsView.locator("img[aria-hidden='true']").first();
  await expect(backdrop).toHaveJSProperty("complete", true);
  expect(await backdrop.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(200);

  // Verify captions sit docked strictly below the 16:9 stage on desktop (never covering the diagram)
  const stageEl = lessonsView.locator('[data-video-stage="true"]');
  const captionDock = lessonsView.locator('[data-video-caption-dock="true"]');
  await expect(captionDock).toBeVisible();
  const desktopStageBox = await stageEl.boundingBox();
  const desktopCaptionBox = await captionDock.boundingBox();
  expect(desktopStageBox).not.toBeNull();
  expect(desktopCaptionBox).not.toBeNull();
  expect(desktopCaptionBox!.y).toBeGreaterThanOrEqual(desktopStageBox!.y + desktopStageBox!.height - 1);

  // Play Simple Past video, jump to Scene 3, verify dual CTAs (Easy & ELTiS model)
  await lessonsView.getByRole("button", { name: "Reproduzir aula" }).first().click();
  await expect(lessonsView.locator('[data-pinky-playing="true"]')).toBeVisible();
  await page.screenshot({ path: info.outputPath("eltis-lessons-desktop.png"), fullPage: false });
  await lessonsView.getByRole("button", { name: "Pausar aula" }).click();
  await lessonsView.getByRole("button", { name: /Ir para cena 3:/ }).click();
  await expect(lessonsView.locator('[data-active-episode="fn01-simple-past"]')).toBeVisible();

  // Open Profª Pinky directly while watching Simple Past video and verify live video context badge
  await page.getByRole("button", { name: "Abrir Professora Pinky com voz" }).click();
  const profSidebar = page.locator(".eltis-professor-sidebar");
  await expect(profSidebar).toBeVisible();
  await expect(profSidebar.locator(".eltis-prof-context-bar")).toContainText("Estudando:");
  await expect(profSidebar.locator(".eltis-prof-context-bar")).toContainText("Simple Past");
  await profSidebar.getByRole("button", { name: "Minimizar Professora Pinky" }).click();

  // Click CTA 1: Praticar no nível fácil -> verify easy (diff 1-2) drill opens
  await lessonsView.getByRole("button", { name: /1\. Praticar no nível fácil/ }).click();
  const drillRunner = page.locator(".eltis-drill-runner");
  await expect(drillRunner).toBeVisible();
  await expect(drillRunner).toContainText(/Nível 1|Nível 2/);
  await drillRunner.getByRole("button", { name: "Voltar às aulas" }).click();

  // Click CTA 2: Fazer questões modelo ELTiS deste tema -> verify ELTiS-level (diff 3-5) drill opens
  await expect(lessonsView).toBeVisible();
  await lessonsView.getByRole("button", { name: /2\. Fazer questões modelo ELTiS deste tema/ }).click();
  await expect(drillRunner).toBeVisible();
  await expect(drillRunner).toContainText(/Nível 3|Nível 4|Nível 5/);
  await drillRunner.getByRole("button", { name: "Voltar às aulas" }).click();

  // Switch to Estratégia ELTiS 2.0 track and verify ep01..ep06 including bright ep03-dialogues & ep04-grammar
  await strategyTab.click();
  await expect(strategyTab).toHaveAttribute("aria-selected", "true");
  await assertBrightThumbnails();

  // Switch scene via segmented chapter scrubber on ep01 and verify caption dock & active scene update
  await lessonsView.getByRole("button", { name: /Ir para cena 3:/ }).click();
  await expect(lessonsView.locator('[data-active-scene="s3-escala"]')).toBeVisible();
  await expect(lessonsView).toContainText("704+");

  // Verify native-app zoom locks (viewport meta, touch-action, overscroll, and multi-touch/gesture guard)
  const zoomLock = await page.evaluate(() => {
    const viewportContent = document.querySelector('meta[name="viewport"]')?.getAttribute("content") ?? "";
    const htmlStyle = getComputedStyle(document.documentElement);
    const bodyStyle = getComputedStyle(document.body);
    const pinchStart = new Event("touchstart", { bubbles: true, cancelable: true });
    Object.defineProperty(pinchStart, "touches", { value: [{ identifier: 1 }, { identifier: 2 }] });
    document.dispatchEvent(pinchStart);
    const gestureEvt = new Event("gesturestart", { bubbles: true, cancelable: true });
    document.dispatchEvent(gestureEvt);
    return {
      viewportContent,
      htmlTouch: htmlStyle.touchAction,
      bodyTouch: bodyStyle.touchAction,
      overscrollY: htmlStyle.overscrollBehaviorY,
      pinchPrevented: pinchStart.defaultPrevented,
      gesturePrevented: gestureEvt.defaultPrevented,
    };
  });
  expect(zoomLock.viewportContent).toContain("maximum-scale=1");
  expect(zoomLock.viewportContent).toContain("user-scalable=no");
  expect(zoomLock.htmlTouch).toBe("pan-x pan-y");
  expect(zoomLock.bodyTouch).toBe("pan-x pan-y");
  if (info.project.name !== "iphone") {
    expect(zoomLock.overscrollY).toBe("none");
  }
  expect(zoomLock.pinchPrevented).toBe(true);
  expect(zoomLock.gesturePrevented).toBe(true);

  // Switch to Episode 4 (Grammar) and verify illustration + motion stage update
  await lessonsView.locator('button[data-episode-id="ep04-gramatica-nivel5"]').click();
  await expect(lessonsView.locator('[data-active-episode="ep04-gramatica-nivel5"]')).toBeVisible();
  await expect(lessonsView).toContainText("Neither A nor B");

  // Check Galaxy A56 mobile responsiveness (384x720): zero X overflow and captions docked cleanly below stage
  await page.setViewportSize({ width: 384, height: 720 });
  const mobileFit = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
  }));
  expect(mobileFit.scrollW).toBeLessThanOrEqual(mobileFit.innerW);
  const mobileStageBox = await stageEl.boundingBox();
  const mobileCaptionBox = await captionDock.boundingBox();
  expect(mobileStageBox).not.toBeNull();
  expect(mobileCaptionBox).not.toBeNull();
  expect(mobileCaptionBox!.y).toBeGreaterThanOrEqual(mobileStageBox!.y + mobileStageBox!.height - 1);
  await page.screenshot({ path: info.outputPath("eltis-lessons-mobile-384.png"), fullPage: false });

  // Verify toggling captions hides and restores the docked strip cleanly
  const captionToggle = lessonsView.getByRole("button", { name: "Alternar legendas da aula" });
  await captionToggle.click();
  await expect(captionDock).toBeHidden();
  await captionToggle.click();
  await expect(captionDock).toBeVisible();

  // Jump straight from video lesson CTA into Grammar drill
  await lessonsView.getByRole("button", { name: /Treinar Gramática agora/ }).click();
  await expect(page.locator(".eltis-drill-runner")).toBeVisible();
});

test("Drills level selector, Easy Reading Comprehension filter, and Structured Lessons + Pinky context work end to end", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await setupBaseMocks(page, { eligible: true });
  await page.goto("/");
  await page.getByRole("button", { name: /Entrar no Intensivo ELTiS/ }).click();
  await page.locator(".eltis-onboarding").getByRole("button", { name: "Pular" }).click();

  // 1. Drills hub -> level selector (Fácil / Progressivo / Ritmo de Prova) + Easy Reading filter
  await page.getByRole("button", { name: "Treino", exact: true }).filter({ visible: true }).click();
  const easyBtn = page.locator('[data-level-mode="easy"]');
  const progBtn = page.locator('[data-level-mode="progressive"]');
  const examBtn = page.locator('[data-level-mode="exam"]');
  await expect(easyBtn).toBeVisible();
  await expect(progBtn).toBeVisible();
  await expect(examBtn).toBeVisible();
  await easyBtn.click();
  await expect(easyBtn).toHaveAttribute("aria-pressed", "true");
  await examBtn.click();
  await expect(examBtn).toHaveAttribute("aria-pressed", "true");
  await progBtn.click();
  await expect(progBtn).toHaveAttribute("aria-pressed", "true");

  // Launch Interpretação Fácil (Leitura 1–2) and verify a real difficulty 1–2 passage loads
  const easyReadingBtn = page.locator('[data-easy-reading-filter="true"]');
  await expect(easyReadingBtn).toBeVisible();
  await easyReadingBtn.click();
  const runner = page.locator(".eltis-drill-runner");
  await expect(runner).toBeVisible();
  await expect(runner.locator('[data-difficulty="1"], [data-difficulty="2"]')).toBeVisible();
  await expect(runner.locator(".eltis-passage-pane")).toBeVisible();
  await expect(runner.locator(".eltis-passage-text")).toBeVisible();

  // 2. Structured Lessons -> verify simple-past, connectors, reading-basics + Pinky context badge
  await page.getByRole("button", { name: "Aulas", exact: true }).filter({ visible: true }).click();
  const simplePast = page.locator('[data-study-topic="simple-past"]');
  const connectors = page.locator('[data-study-topic="connectors"]');
  const readingBasics = page.locator('[data-study-topic="reading-basics"]');
  await expect(simplePast).toBeVisible();
  await expect(connectors).toBeVisible();
  await expect(readingBasics).toBeVisible();
  await expect(simplePast).toContainText("Explicação passo a passo");
  await expect(simplePast).toContainText("Armadilhas de quem fala português");

  // Open Profª Pinky and verify active structured lesson context
  await page.getByRole("button", { name: "Abrir Professora Pinky com voz" }).click();
  const profSidebar = page.locator(".eltis-professor-sidebar");
  await expect(profSidebar).toBeVisible();
  await expect(profSidebar.locator(".eltis-prof-context-bar")).toContainText("Estudando:");
  await expect(profSidebar.locator(".eltis-prof-context-bar")).toContainText("Simple Past");
  await profSidebar.getByRole("button", { name: "Minimizar Professora Pinky" }).click();

  // Jump from Structured Lesson directly to its video episode
  await simplePast.getByRole("button", { name: "Assistir videoaula deste tema" }).click();
  await expect(page.locator('[data-active-episode="fn01-simple-past"]')).toBeVisible();
});

test("academic inference practice launches an original passage and explains its text evidence", async ({ page }) => {
  await setupBaseMocks(page, { eligible: true });
  await page.goto("/");
  await page.getByRole("button", { name: /Entrar no Intensivo ELTiS/ }).click();
  await page.locator(".eltis-onboarding").getByRole("button", { name: "Pular" }).click();
  await page.getByRole("button", { name: "Aulas", exact: true }).filter({ visible: true }).click();
  const evidence = page.locator('[data-study-topic="evidence"]');
  await evidence.getByRole("button", { name: /2\. Fazer exercícios modelo ELTiS/ }).click();

  const runner = page.locator(".eltis-drill-runner");
  const inference = runner.getByText("Why does the principal propose another trial?", { exact: true });
  for (let index = 0; index < 4; index++) {
    await expect(runner.getByRole("radio").first()).toBeVisible();
    if (await inference.isVisible()) break;
    await runner.locator(".eltis-option-label").first().click();
    await runner.getByRole("button", { name: "Verificar resposta" }).click();
    await runner.getByRole("button", { name: "Próxima questão" }).click();
  }
  await expect(inference).toBeVisible();
  await expect(runner.locator(".eltis-passage-pane")).toContainText("construction fence");
  await runner.getByText("To find out whether the sign helps without staff assistance", { exact: true }).click();
  await runner.getByRole("button", { name: "Verificar resposta" }).click();
  await expect(runner.getByRole("status")).toContainText("Resposta certa!");
  await expect(runner).toContainText("Repetir o teste sem esse apoio ajuda a isolar o efeito da placa.");
});

test("vocabulary practice distinguishes currently from actually and translates eventually", async ({ page }) => {
  await setupBaseMocks(page, { eligible: true });
  await page.goto("/");
  await page.getByRole("button", { name: /Entrar no Intensivo ELTiS/ }).click();
  await page.locator(".eltis-onboarding").getByRole("button", { name: "Pular" }).click();
  await page.getByRole("button", { name: "Aulas", exact: true }).filter({ visible: true }).click();
  const topic = page.locator('[data-study-topic="vocab-fill-blanks"]');
  await topic.getByRole("button", { name: /2\. Fazer exercícios modelo ELTiS/ }).click();

  const runner = page.locator(".eltis-drill-runner");
  await expect(runner.getByText(/Which option means 'at present'/)).toBeVisible();
  await runner.locator(".eltis-option-label").getByText("currently", { exact: true }).click();
  await runner.getByRole("button", { name: "Verificar resposta" }).click();
  await expect(runner.getByRole("status")).toContainText("Resposta certa!");
  const glossary = runner.getByRole("region", { name: "Vocabulário e tradução das palavras" });
  await expect(glossary).toBeVisible();
  await expect(glossary.getByText("por fim, depois de algum tempo", { exact: true })).toBeVisible();
  await expect(glossary.getByText("na verdade, de fato", { exact: true })).toBeVisible();
});
