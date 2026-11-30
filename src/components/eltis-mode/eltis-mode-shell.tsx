"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  BarChart3,
  BookOpenCheck,
  Bot,
  Brain,
  FileCheck2,
  HelpCircle,
  LogOut,
  PlayCircle,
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
import { useScrollLock } from "@/lib/use-scroll-lock";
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
import { EltisLessons, type EltisLessonsView } from "./eltis-lessons";
import { EltisDrillStudio, type DrillPreset } from "./eltis-drill-studio";
import { EltisExamCenter } from "./eltis-exam-center";
import { EltisStrategyHub } from "./eltis-strategy-hub";
import { EltisSettingsView } from "./eltis-settings-view";
import { EltisProfessorSidebar } from "./eltis-professor-sidebar";
import { EltisOnboarding } from "./eltis-onboarding";

type ProfessorPhase = "idle" | "opening" | "open" | "closing" | "minimized";
const CHAT_CLOSE_FALLBACK_MS = 340;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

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
  onMarkVideoWatched,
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
  onMarkVideoWatched?: (episodeId: string) => void;
  onLogout: () => void;
  signingOut?: boolean;
}) {
  const [tab, setTab] = useState<EltisTab>("dashboard");
  const [lessonsView, setLessonsView] = useState<EltisLessonsView>("Reading");
  const [drillPreset, setDrillPreset] = useState<DrillPreset | null>(null);
  const [drillSessionSeq, setDrillSessionSeq] = useState(0);
  const [professorPhase, setProfessorPhase] = useState<ProfessorPhase>("idle");
  const [examActive, setExamActive] = useState(Boolean(state.activeExam));
  const [currentItem, setCurrentItem] = useState<EltisCoachItem | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const professorDialogRef = useRef<HTMLDialogElement>(null);
  const professorLauncherRef = useRef<HTMLButtonElement>(null);
  const afterMinimizeRef = useRef<(() => void) | null>(null);

  const professorVisible = professorPhase !== "idle" && professorPhase !== "minimized";
  const voice = useEltisProfessorVoice();
  const persona = getProfessorPersona(mascot);
  const projected = computeProjectedProfile(state, eltisCoachBank);
  useScrollLock(professorVisible);

  const navItems: { id: EltisTab; label: string; icon: typeof BarChart3; badge?: number }[] = [
    { id: "dashboard", label: "Painel", icon: BarChart3 },
    { id: "lessons", label: "Aulas", icon: PlayCircle },
    { id: "drills", label: "Treino", icon: Brain, badge: state.mistakeQueue.length || undefined },
    { id: "exam", label: "Simulado", icon: FileCheck2 },
    { id: "strategy", label: "Nível 5", icon: BookOpenCheck },
  ];

  function launchDrill(preset: DrillPreset) {
    setDrillPreset(preset);
    setDrillSessionSeq((n) => n + 1);
    setTab("drills");
  }

  function openProfessor() {
    if (!afterMinimizeRef.current && (professorPhase === "idle" || professorPhase === "minimized")) {
      setProfessorPhase("opening");
    }
  }

  const measureProfessorTween = useCallback(() => {
    const dialog = professorDialogRef.current;
    const launcher = professorLauncherRef.current;
    if (!dialog || !launcher || !dialog.offsetWidth || !dialog.offsetHeight) return;

    const target = launcher.getBoundingClientRect();
    const width = dialog.offsetWidth;
    const height = dialog.offsetHeight;
    const x = target.left + target.width / 2 - (dialog.offsetLeft + width / 2);
    const y = target.top + target.height / 2 - (dialog.offsetTop + height / 2);

    dialog.style.setProperty("--eltis-chat-tween-x", `${x}px`);
    dialog.style.setProperty("--eltis-chat-tween-y", `${y}px`);
    dialog.style.setProperty("--eltis-chat-tween-scale-x", String(target.width / width));
    dialog.style.setProperty("--eltis-chat-tween-scale-y", String(target.height / height));
  }, []);

  useLayoutEffect(() => {
    const dialog = professorDialogRef.current;
    if (professorPhase !== "opening" || !dialog) return;

    if (!dialog.open) dialog.showModal();
    measureProfessorTween();
    dialog.querySelector<HTMLButtonElement>(".eltis-prof-close")?.focus({ preventScroll: true });

    let nextFrame = 0;
    const frame = window.requestAnimationFrame(() => {
      nextFrame = window.requestAnimationFrame(() => {
        setProfessorPhase((phase) => phase === "opening" ? "open" : phase);
      });
    });
    return () => {
      window.cancelAnimationFrame(frame);
      if (nextFrame) window.cancelAnimationFrame(nextFrame);
    };
  }, [measureProfessorTween, professorPhase]);

  const finishProfessorMinimize = useCallback(() => {
    const dialog = professorDialogRef.current;
    if (!dialog?.open) return;

    dialog.close();
    setProfessorPhase("minimized");
  }, []);

  useEffect(() => {
    if (professorPhase !== "closing") return;
    const timeout = window.matchMedia(REDUCED_MOTION_QUERY).matches ? 0 : CHAT_CLOSE_FALLBACK_MS;
    const timer = window.setTimeout(finishProfessorMinimize, timeout);
    return () => window.clearTimeout(timer);
  }, [finishProfessorMinimize, professorPhase]);

  useEffect(() => {
    if (professorPhase !== "minimized") return;
    professorLauncherRef.current?.focus({ preventScroll: true });

    const next = afterMinimizeRef.current;
    if (!next) return;
    const frame = window.requestAnimationFrame(() => {
      afterMinimizeRef.current = null;
      next();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [professorPhase]);

  function minimizeProfessor(afterMinimize?: () => void) {
    if (professorPhase !== "open" && professorPhase !== "opening") return;

    afterMinimizeRef.current = afterMinimize ?? null;
    const focused = document.activeElement;
    if (focused instanceof HTMLInputElement && professorDialogRef.current?.contains(focused)) {
      focused.blur();
    }
    voice.stop();
    measureProfessorTween();
    setProfessorPhase("closing");
  }

  function askProfessor(prompt: string) {
    setPendingPrompt(prompt);
    openProfessor();
  }

  function executeDirector(cmd: EltisTutorDirector) {
    if (cmd.switchToTraditional) {
      onSwitchToTraditional();
      return;
    }
    if (cmd.openLessonId) {
      const targetLesson = lessonById.get(cmd.openLessonId);
      if (targetLesson) {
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
      return;
    }
    if (cmd.openMistakes) {
      launchDrill({ kind: "mistakes" });
      return;
    }
    if (cmd.startMicroSkill) {
      launchDrill({ kind: "skill", microSkill: cmd.startMicroSkill, axis: cmd.startAxis ?? "grammar" });
      return;
    }
    if (cmd.startOptimal) {
      launchDrill({ kind: "optimal" });
      return;
    }
    if (cmd.startAxis) {
      launchDrill({ kind: "axis", axis: cmd.startAxis });
      return;
    }
    if (cmd.openTab) {
      setTab(cmd.openTab);
    }
  }

  const onboardingActive = !state.onboardingCompleted;

  return (
    <div
      className={[
        "app-frame",
        "eltis-mode-frame",
        tab === "dashboard" ? "is-dashboard" : "",
        professorVisible ? "has-professor-open" : "",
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
            aria-haspopup="dialog"
            onClick={openProfessor}
          >
            <Bot size={16} aria-hidden="true" />
            {t(`Falar com ${persona.name}`)}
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
              className="account-chip eltis-header-prof"
              onClick={openProfessor}
              aria-haspopup="dialog"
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
                  onGoToLessons={() => setTab("lessons")}
                  onGoToExam={() => setTab("exam")}
                  onOpenProfessor={openProfessor}
                  onAskProfessor={askProfessor}
                />
              )}

              {tab === "lessons" && (
                <EltisLessons
                  view={lessonsView}
                  onChangeView={setLessonsView}
                  onOpenSparkyLesson={onOpenSparkyLesson}
                  watchedVideoIds={state.watchedVideos}
                  onMarkWatched={(episodeId) => onMarkVideoWatched?.(episodeId)}
                  onLaunchDrill={launchDrill}
                  onStartExam={(mode) => executeDirector({ startExamMode: mode })}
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
                  onReturnToLesson={() => {
                    setDrillPreset(null);
                    setTab("lessons");
                  }}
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
      </div>

      <button
        ref={professorLauncherRef}
        type="button"
        className="eltis-professor-launcher"
        data-active={professorPhase !== "minimized"}
        aria-hidden={professorPhase !== "minimized"}
        tabIndex={professorPhase === "minimized" ? 0 : -1}
        aria-haspopup="dialog"
        aria-label={localizeAttribute(`Reabrir ${persona.name}`)}
        onClick={openProfessor}
      >
        <MascotFigure mascot={mascot} equipped={equipped} size="small" decorative />
      </button>

      <dialog
        ref={professorDialogRef}
        className="eltis-professor-dialog"
        data-phase={professorPhase}
        aria-label={localizeAttribute(`Conversa com ${persona.name}`)}
        onCancel={(event) => {
          event.preventDefault();
          minimizeProfessor();
        }}
        onTransitionEnd={(event) => {
          if (
            event.target === event.currentTarget &&
            event.propertyName === "transform" &&
            professorPhase === "closing"
          ) {
            finishProfessorMinimize();
          }
        }}
      >
        <EltisProfessorSidebar
          open={professorVisible}
          minimizing={professorPhase === "closing"}
          onClose={() => minimizeProfessor()}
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
          onExecuteDirector={(command) => minimizeProfessor(() => executeDirector(command))}
        />
      </dialog>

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
