"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  BookOpenCheck,
  Bot,
  Brain,
  FileCheck2,
  HelpCircle,
  LogOut,
  Settings,
  Target,
} from "lucide-react";
import { t, localizeAttribute } from "@/lib/interface-language";
import type { Lesson, Level } from "@/lib/curriculum";
import { lessonById } from "@/lib/course-guide";
import type { MascotId, PublicRewardState } from "@/lib/rewards-shared";
import { MascotFigure } from "@/components/mascot-studio";
import { ThemeQuickToggle } from "@/components/theme-preference";
import { eltisCoachBank } from "@/lib/eltis-coach-bank";
import { computeProjectedProfile, selectExamBlueprint } from "@/lib/eltis-coach-state";
import { getProfessorPersona } from "@/lib/eltis-professor-persona";
import { useEltisProfessorVoice } from "@/lib/eltis-professor-voice";
import type {
  EltisActiveExam,
  EltisCoachItem,
  EltisCoachState,
  EltisDiagnosticAxis,
  EltisExamRecord,
  EltisOfficialBaseline,
  EltisProfessorPrefs,
  EltisTab,
} from "@/lib/eltis-coach-types";
import type { EltisTutorDirector } from "@/lib/eltis-gemini-shared";
import { EltisDashboard } from "./eltis-dashboard";
import { EltisDrillStudio, type DrillPreset } from "./eltis-drill-studio";
import { EltisExamCenter } from "./eltis-exam-center";
import { EltisStrategyHub } from "./eltis-strategy-hub";
import { EltisSettingsView } from "./eltis-settings-view";
import { EltisProfessorSidebar } from "./eltis-professor-sidebar";
import { EltisOnboarding } from "./eltis-onboarding";

export function EltisModeShell({
  userId,
  userName,
  mascot,
  equipped,
  level,
  completedLessons,
  state,
  onUpdateBaseline,
  onUpdateDailyGoal,
  onUpdateProfessorPrefs,
  onAnswerDrill,
  onSaveActiveExam,
  onCompleteExam,
  onOpenSparkyLesson,
  onCompleteOnboarding,
  onReopenOnboarding,
  onSwitchToTraditional,
  onOpenLauncherPreview,
  onLogout,
  signingOut = false,
}: {
  userId: string;
  userName: string;
  mascot: MascotId;
  equipped: PublicRewardState["equipped"];
  level: Level;
  completedLessons: Record<string, string>;
  state: EltisCoachState;
  onUpdateBaseline: (baseline: EltisOfficialBaseline) => void;
  onUpdateDailyGoal: (goal: number) => void;
  onUpdateProfessorPrefs: (patch: Partial<EltisProfessorPrefs>) => void;
  onAnswerDrill: (item: EltisCoachItem, selected: string, elapsedSec: number) => void;
  onSaveActiveExam: (exam: EltisActiveExam | null) => void;
  onCompleteExam: (record: EltisExamRecord) => void;
  onOpenSparkyLesson: (lesson: Lesson) => void;
  onCompleteOnboarding: (dailyGoalQuestions: number) => void;
  onReopenOnboarding: () => void;
  onSwitchToTraditional: () => void;
  onOpenLauncherPreview: () => void;
  onLogout: () => void;
  signingOut?: boolean;
}) {
  const [tab, setTab] = useState<EltisTab>("dashboard");
  const [drillPreset, setDrillPreset] = useState<DrillPreset | null>(null);
  const [drillSessionSeq, setDrillSessionSeq] = useState(0);
  const [professorOpen, setProfessorOpen] = useState(false);
  const [examActive, setExamActive] = useState(Boolean(state.activeExam));
  const [currentItem, setCurrentItem] = useState<EltisCoachItem | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [redirectNotice, setRedirectNotice] = useState<string>("");

  const voice = useEltisProfessorVoice();
  const persona = getProfessorPersona(mascot);
  const projected = computeProjectedProfile(state, eltisCoachBank);

  const navItems: { id: EltisTab; label: string; icon: typeof BarChart3; badge?: number }[] = [
    { id: "dashboard", label: "Painel", icon: BarChart3 },
    { id: "drills", label: "Treino", icon: Brain, badge: state.mistakeQueue.length || undefined },
    { id: "exam", label: "Simulado", icon: FileCheck2 },
    { id: "strategy", label: "Nível 5", icon: BookOpenCheck },
  ];

  function launchDrill(preset: DrillPreset) {
    setDrillPreset(preset);
    setDrillSessionSeq((n) => n + 1);
    setTab("drills");
  }

  function askProfessor(prompt: string) {
    setPendingPrompt(prompt);
    setProfessorOpen(true);
  }

  useEffect(() => {
    if (!redirectNotice) return;
    const timer = window.setTimeout(() => setRedirectNotice(""), 3200);
    return () => window.clearTimeout(timer);
  }, [redirectNotice]);

  const handleDirector = useCallback((cmd: EltisTutorDirector) => {
    const closeMobileDrawer = () => {
      if (typeof window !== "undefined" && window.innerWidth <= 1180) {
        setProfessorOpen(false);
      }
    };
    const label = cmd.actionLabel || cmd.highlightRule || "destino indicado";

    if (cmd.switchToTraditional) {
      onSwitchToTraditional();
      return;
    }
    if (cmd.openLessonId) {
      const targetLesson = lessonById.get(cmd.openLessonId);
      if (targetLesson) {
        closeMobileDrawer();
        setRedirectNotice(`Abrindo lição: ${targetLesson.title}`);
        onOpenSparkyLesson(targetLesson);
        return;
      }
    }
    if (cmd.startExamMode) {
      if (!state.activeExam) {
        const items = selectExamBlueprint(eltisCoachBank, cmd.startExamMode);
        onSaveActiveExam({
          id: `exam-${Date.now()}`,
          mode: cmd.startExamMode,
          itemIds: items.map((item) => item.id),
          index: 0,
          answers: {},
          eliminated: {},
          playCounts: {},
          startedAt: Date.now(),
          elapsedSec: 0,
        });
      }
      setTab("exam");
      closeMobileDrawer();
      setRedirectNotice(`${persona.name} abriu: ${label}`);
      return;
    }
    if (cmd.openMistakes) {
      launchDrill({ kind: "mistakes" });
      closeMobileDrawer();
      setRedirectNotice(`${persona.name} abriu: ${label}`);
      return;
    }
    if (cmd.startMicroSkill) {
      launchDrill({ kind: "skill", microSkill: cmd.startMicroSkill, axis: cmd.startAxis ?? "grammar" });
      closeMobileDrawer();
      setRedirectNotice(`${persona.name} abriu: ${label}`);
      return;
    }
    if (cmd.startOptimal) {
      launchDrill({ kind: "optimal" });
      closeMobileDrawer();
      setRedirectNotice(`${persona.name} abriu: ${label}`);
      return;
    }
    if (cmd.startAxis) {
      launchDrill({ kind: "axis", axis: cmd.startAxis });
      closeMobileDrawer();
      setRedirectNotice(`${persona.name} abriu: ${label}`);
      return;
    }
    if (cmd.openTab) {
      setTab(cmd.openTab);
      closeMobileDrawer();
      setRedirectNotice(`${persona.name} abriu: ${label}`);
    }
  }, [onOpenSparkyLesson, onSaveActiveExam, onSwitchToTraditional, persona.name, state.activeExam]);

  const onboardingActive = !state.onboardingCompleted;

  return (
    <div
      className={[
        "app-frame",
        "eltis-mode-frame",
        tab === "dashboard" ? "is-dashboard" : "",
        professorOpen ? "has-professor-open" : "",
        onboardingActive ? "is-onboarding" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <a href="#conteudo-eltis" className="skip-link">
        {t("Pular para o conteúdo")}
      </a>

      <aside className="sidebar eltis-sidebar">
        <div className="brand">
          <span className="brand-mark" style={{ overflow: "hidden" }}>
            <Image src="/icons/sparky-192-v2.png" alt="" width={44} height={44} unoptimized priority />
          </span>
          <span>
            {t("Sparky")}
            <span className="brand-english">ELTiS · NÍVEL 5</span>
          </span>
        </div>

        <nav aria-label={localizeAttribute("Navegação ELTiS")}>
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={tab === item.id ? "nav-item active" : "nav-item"}
              aria-current={tab === item.id ? "page" : undefined}
              onClick={() => setTab(item.id)}
            >
              <item.icon size={19} aria-hidden="true" />
              {t(item.label)}
              {item.badge ? <span className="nav-count">{item.badge}</span> : null}
            </button>
          ))}
        </nav>

        {tab !== "dashboard" && (
          <div className="eltis-sidebar-mission">
            <div className="eltis-sidebar-mascot">
              <MascotFigure mascot={mascot} equipped={equipped} size="small" decorative />
            </div>
            <div>
              <span className="eyebrow">{t("META NÍVEL 5")}</span>
              <strong>{projected.projectedOverall} / 704+</strong>
              <small>
                Level {projected.projectedLevel} · {userName}
              </small>
            </div>
          </div>
        )}

        <div className="eltis-sidebar-actions">
          <button
            type="button"
            className="secondary-button eltis-switch-btn"
            onClick={() => setProfessorOpen((v) => !v)}
          >
            <Bot size={16} aria-hidden="true" />
            {t(professorOpen ? `Fechar ${persona.name}` : `Falar com ${persona.name}`)}
          </button>
          <button
            type="button"
            className={tab === "settings" ? "nav-item active" : "nav-item"}
            onClick={() => setTab("settings")}
          >
            <Settings size={17} aria-hidden="true" />
            {t("Configurações")}
          </button>
          <button
            type="button"
            className="nav-item"
            onClick={onReopenOnboarding}
          >
            <HelpCircle size={17} aria-hidden="true" />
            {t("Guia inicial")}
          </button>
          <button type="button" className="logout-link" onClick={onLogout} disabled={signingOut}>
            <LogOut size={16} aria-hidden="true" />
            {t(signingOut ? "Saindo…" : "Sair da conta")}
          </button>
        </div>
      </aside>

      <div className="eltis-main-stage">
        <main className="workspace eltis-workspace" id="conteudo-eltis" tabIndex={-1}>
          <header className="workspace-header eltis-header">
            <div className="mobile-brand">
              <div className="brand">
                <span>
                  {t("Sparky")}
                  <span className="brand-english">ELTiS · N5</span>
                </span>
              </div>
            </div>

            {tab !== "dashboard" && (
              <span className="eltis-header-score-pill">
                <Target size={15} aria-hidden="true" />
                <strong>{projected.projectedOverall}</strong>
                <span>/ 704+</span>
              </span>
            )}

            <button
              type="button"
              className={professorOpen ? "account-chip eltis-header-prof is-open" : "account-chip eltis-header-prof"}
              onClick={() => setProfessorOpen((v) => !v)}
              aria-pressed={professorOpen}
              aria-label={localizeAttribute(`Abrir ${persona.name} com voz`)}
            >
              <Bot size={16} aria-hidden="true" />
              <span>{t(persona.name)}</span>
              <i className="eltis-prof-dot" aria-hidden="true" />
            </button>

            <ThemeQuickToggle userId={userId} />

            <button
              type="button"
              className="account-chip profile-gear"
              onClick={() => setTab("settings")}
              aria-label={localizeAttribute("Abrir configurações do Intensivo ELTiS")}
            >
              <Settings size={20} aria-hidden="true" />
            </button>
          </header>

          {redirectNotice && (
            <div className="eltis-redirect-toast" role="status">
              <Target size={14} aria-hidden="true" />
              <span>{t(redirectNotice)}</span>
            </div>
          )}

          {!state.onboardingCompleted ? (
            <EltisOnboarding
              userName={userName}
              mascot={mascot}
              equipped={equipped}
              state={state}
              projected={projected}
              onFinish={(action, dailyGoal) => {
                onCompleteOnboarding(dailyGoal);
                if (action === "start-drill") {
                  launchDrill({ kind: "optimal" });
                } else {
                  setTab("dashboard");
                }
              }}
            />
          ) : (
            <>
              {tab === "dashboard" && (
                <EltisDashboard
                  userName={userName}
                  mascot={mascot}
                  state={state}
                  projected={projected}
                  onStartOptimal={() => launchDrill({ kind: "optimal" })}
                  onStartDrill={(axis: EltisDiagnosticAxis) => launchDrill({ kind: "axis", axis })}
                  onStartMicroSkill={(microSkill: string, axis: EltisDiagnosticAxis) =>
                    launchDrill({ kind: "skill", microSkill, axis })
                  }
                  onStartMistakes={() => launchDrill({ kind: "mistakes" })}
                  onGoToExam={() => setTab("exam")}
                  onOpenProfessor={() => setProfessorOpen(true)}
                  onAskProfessor={askProfessor}
                />
              )}

              {tab === "drills" && (
                <EltisDrillStudio
                  key={drillSessionSeq}
                  mascot={mascot}
                  state={state}
                  projected={projected}
                  initialPreset={drillPreset}
                  onAnswerItem={onAnswerDrill}
                  onCurrentItemChange={setCurrentItem}
                  onAskProfessor={askProfessor}
                  onGoToExam={() => setTab("exam")}
                />
              )}

              {tab === "exam" && (
                <EltisExamCenter
                  userId={userId}
                  mascot={mascot}
                  level={level}
                  completed={completedLessons}
                  state={state}
                  onSaveActiveExam={onSaveActiveExam}
                  onCompleteExam={onCompleteExam}
                  onExamActiveChange={setExamActive}
                  onTrainAxis={(axis) => launchDrill({ kind: "axis", axis })}
                  onAskProfessor={askProfessor}
                  onOpenSparkyLesson={onOpenSparkyLesson}
                />
              )}

              {tab === "strategy" && (
                <EltisStrategyHub
                  state={state}
                  completedLessons={completedLessons}
                  onStartMistakes={() => launchDrill({ kind: "mistakes" })}
                  onOpenSparkyLesson={onOpenSparkyLesson}
                  onTrainAxis={(axis) => launchDrill({ kind: "axis", axis })}
                />
              )}

              {tab === "settings" && (
                <EltisSettingsView
                  userId={userId}
                  mascot={mascot}
                  state={state}
                  voice={voice}
                  onUpdateProfessorPrefs={onUpdateProfessorPrefs}
                  onUpdateBaseline={onUpdateBaseline}
                  onUpdateDailyGoal={onUpdateDailyGoal}
                  onSwitchToTraditional={onSwitchToTraditional}
                  onOpenLauncherPreview={onOpenLauncherPreview}
                  onReopenOnboarding={onReopenOnboarding}
                />
              )}
            </>
          )}
        </main>

        <EltisProfessorSidebar
          open={professorOpen}
          onClose={() => setProfessorOpen(false)}
          mascot={mascot}
          equipped={equipped}
          userName={userName}
          projected={projected}
          currentTab={tab}
          examActive={examActive}
          currentItem={currentItem}
          pendingPrompt={pendingPrompt}
          onConsumePendingPrompt={() => setPendingPrompt(null)}
          professorPrefs={state.professorPrefs}
          onToggleAutoSpeak={() =>
            onUpdateProfessorPrefs({ autoSpeak: !state.professorPrefs.autoSpeak })
          }
          voice={voice}
          onExecuteDirector={handleDirector}
        />
      </div>

      <nav className="mobile-nav eltis-mobile-nav" aria-label={localizeAttribute("Navegação ELTiS no celular")}>
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={tab === item.id ? "page" : undefined}
            className={tab === item.id ? "active" : ""}
            onClick={() => setTab(item.id)}
          >
            <item.icon size={20} aria-hidden="true" />
            <span>{t(item.label)}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
