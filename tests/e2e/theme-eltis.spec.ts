import { expect, test, type Page } from "@playwright/test";

async function mockAccount(page: Page) {
  await page.route("**/api/session", (route) =>
    route.fulfill({ json: { authenticated: true, user: { id: "eltis-test", email: "student@example.com", name: "Rafael" } } }),
  );
  await page.route("**/api/rewards", (route) =>
    route.fulfill({ json: { storage: "account", coins: 40, completed: {}, reviews: {}, owned: [], notebookTheme: null, mascot: "sparky", equipped: { sparky: {}, pinky: {} } } }),
  );
  await page.route("**/api/onboarding", (route) => route.fulfill({ json: { enabled: false } }));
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
        id: "mock-theme-exam",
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

test("dark theme applies before the app renders and persists", async ({ page }, testInfo) => {
  await mockAccount(page);
  await page.addInitScript(() => localStorage.setItem("sparky-color-theme", "dark"));
  await page.goto("/");

  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Usar tema claro" })).toBeVisible();
  const colors = await page.locator("body").evaluate((element) => {
    const style = getComputedStyle(element);
    return { background: style.backgroundColor, foreground: style.color };
  });
  expect(colors.background).toBe("rgb(11, 16, 14)");
  expect(colors.foreground).toBe("rgb(243, 246, 244)");
  await page.screenshot({ path: testInfo.outputPath("dark-dashboard.png"), fullPage: true });

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test("ELTiS practice starts, keeps answers private and resumes", async ({ page }, testInfo) => {
  await mockAccount(page);

  await page.goto("/");
  await page.getByRole("button", { name: "Curso", exact: true }).click();
  await page.locator(".guided-course").getByRole("button", { name: "Simulados", exact: true }).click();
  const installDismiss = page.getByRole("button", { name: "Fechar convite de instalação" });
  if (await installDismiss.isVisible()) await installDismiss.click();
  await expect(page.getByRole("heading", { name: "Central de Simulados" })).toBeVisible();
  await page.getByRole("button", { name: "Iniciar simulado de 24 questões" }).click();
  const confirm = page.getByRole("button", { name: "Confirmar e continuar" });
  await expect(confirm).toBeDisabled();
  await expect(page.getByText("Questão 1 de 24")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("eltis-question.png"), fullPage: true });
  await page.locator(".eltis-option-label").first().click();
  await expect(confirm).toBeEnabled();
  await confirm.click();
  await expect(page.getByText("Questão 2 de 24")).toBeVisible();
  await expect(confirm).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.reload();
  await page.getByRole("button", { name: "Curso", exact: true }).click();
  await page.locator(".guided-course").getByRole("button", { name: "Simulados", exact: true }).click();
  await expect(page.getByText("Questão 2 de 24")).toBeVisible();
  await expect(confirm).toBeDisabled();
});
