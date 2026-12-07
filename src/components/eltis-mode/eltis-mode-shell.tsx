"use client";

import "@/app/eltis-mode.css";
import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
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
import NativeRefresh from "@/components/native-refresh";
import { ConnectionNotice } from "@/components/connection-fallback";
import { InstallAppPrompt } from "@/components/install-app-prompt";
import {
  NotificationBell,
  NotificationPanel,
  type useNotificationCenter,
} from "@/components/notification-center";
import { eltisCoachBank } from "@/lib/eltis-coach-bank";
import {
  computeProjectedProfile,
  ELTIS_AXIS_META,
} from "@/lib/eltis-coach-state";
import { ELTIS_STUDY_TOPICS } from "@/lib/eltis-study-topics";
import {
  computeDaysUntilExam,
  computeRealPerformanceSummary,
  type StudyPlanBlock,
  type StudyPlanDuration,
} from "@/lib/eltis-study-plan";
import { getProfessorPersona } from "@/lib/eltis-professor-persona";
import { useEltisProfessorVoice } from "@/lib/eltis-professor-voice";
import { useScrollLock } from "@/lib/use-scroll-lock";
import type {
  EltisActiveExam,
  EltisActiveStudyContext,
  EltisCoachItem,
  EltisCoachState,
  EltisDiagnosticAxis,
  EltisExamMode,
  EltisExamRecord,
  EltisOfficialBaseline,
  EltisProfessorPrefs,
  EltisTab,
  EltisVideoPracticeCta,
  EltisVideoTrack,
} from "@/lib/eltis-coach-types";
import type {
  EltisAskProfessorOverride,
  EltisLiveDrillContext,
  EltisTutorContext,
  EltisTutorDirector,
} from "@/lib/eltis-gemini-shared";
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

const bankItemById = new Map(eltisCoachBank.map((item) => [item.id, item]));

export function EltisModeShell({
  userId,
  userName,
  mascot,
  equipped,
  level,
  completedLessons,
  state,
  storage = "browser",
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
  onMarkTopicCompleted,
  onUpdatePlanDuration,
  onCompletePlanBlock,
  externalAskProfessor,
  onConsumeExternalAsk,
  notifications,
  notificationLocale = "pt",
  notificationRequest,
  onConsumeNotificationRequest,
  onSelectMascot,
  onOpenWardrobe,
  onRefreshApp,
  onCreditEltisMilestone,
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
  storage?: "account" | "browser";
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
  onMarkTopicCompleted?: (topicId: string) => void;
  onUpdatePlanDuration?: (duration: StudyPlanDuration) => void;
  onCompletePlanBlock?: (blockId: string) => void;
  externalAskProfessor?: {
    seq: number;
    prompt: string;
    override?: EltisAskProfessorOverride;
  } | null;
  onConsumeExternalAsk?: () => void;
  notifications?: ReturnType<typeof useNotificationCenter>;
  notificationLocale?: "pt" | "en";
  notificationRequest?: "mistakes" | "exam" | "dashboard" | null;
  onConsumeNotificationRequest?: () => void;
  onSelectMascot?: (mascot: MascotId) => void;
  onOpenWardrobe?: () => void;
  onRefreshApp?: () => Promise<void>;
  onCreditEltisMilestone?: (milestone: "drill-block" | "mistake-cleared" | "exam-complete" | "verb-sprint") => void;
  onLogout: () => void;
  signingOut?: boolean;
}) {
  const [tab, setTab] = useState<EltisTab>("dashboard");
  const [lessonsView, setLessonsView] = useState<EltisLessonsView>("Reading");
  const [initialTopicId, setInitialTopicId] = useState<string | null>(null);
  const [initialEpisodeId, setInitialEpisodeId] = useState<string | null>(null);
  const [initialVideoTrack, setInitialVideoTrack] = useState<EltisVideoTrack | undefined>(undefined);
  const [activeStudyContext, setActiveStudyContext] = useState<EltisActiveStudyContext | null>(null);
  const [drillPreset, setDrillPreset] = useState<DrillPreset | null>(null);
  const [drillSessionSeq, setDrillSessionSeq] = useState(0);
  const [professorPhase, setProfessorPhase] = useState<ProfessorPhase>("idle");
  const [examActive, setExamActive] = useState(Boolean(state.activeExam));
  const [autoStartExamMode, setAutoStartExamMode] = useState<EltisExamMode | null>(null);
  const [currentItem, setCurrentItem] = useState<EltisCoachItem | null>(null);
  const [liveDrillContext, setLiveDrillContext] = useState<EltisLiveDrillContext | null>(null);
  const [pendingAsk, setPendingAsk] = useState<{
    prompt: string;
    override?: EltisAskProfessorOverride;
  } | null>(null);
  const professorDialogRef = useRef<HTMLDialogElement>(null);
  const professorLauncherRef = useRef<HTMLButtonElement>(null);
  const afterMinimizeRef = useRef<(() => void) | null>(null);
  const handledExternalSeqRef = useRef(0);

  const completedTopicIds = state.completedTopics ?? [];

  useEffect(() => {
    if (!notificationRequest) return;
    const timer = window.setTimeout(() => {
      onConsumeNotificationRequest?.();
      if (notificationRequest === "mistakes") {
        setDrillPreset({ kind: "mistakes" });
        setDrillSessionSeq((s) => s + 1);
        setTab("drills");
      } else if (notificationRequest === "exam") {
        setTab("exam");
      } else {
        setTab("dashboard");
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [notificationRequest, onConsumeNotificationRequest]);
  const targetLevel = state.baseline.targetLevel;
  const targetScore = state.baseline.targetScore;

  const handleMarkTopicCompleted = useCallback(
    (topicId: string) => {
      const cleanId = topicId.trim();
      if (!cleanId) return;
      onMarkTopicCompleted?.(cleanId);
    },
    [onMarkTopicCompleted],
  );

  const professorVisible = professorPhase !== "idle" && professorPhase !== "minimized";
  const voice = useEltisProfessorVoice();
  const persona = getProfessorPersona(mascot);
  const projected = useMemo(
    () => computeProjectedProfile(state, eltisCoachBank),
    [state],
  );
  const daysUntilExam = computeDaysUntilExam(state.baseline.nextExamDate);
  const realPerformance = useMemo(
    () => computeRealPerformanceSummary(state, eltisCoachBank),
    [state],
  );
  const recentMistakeSkills = useMemo(() => {
    const skills: string[] = [];
    for (const id of state.mistakeQueue) {
      const skill = bankItemById.get(id)?.microSkill;
      if (skill && !skills.includes(skill)) {
        skills.push(skill);
        if (skills.length >= 4) break;
      }
    }
    return skills;
  }, [state.mistakeQueue]);

  const effectiveDrillContext = tab === "drills" ? liveDrillContext : null;
  const effectiveCurrentItem = tab === "drills" ? effectiveDrillContext?.item ?? currentItem : null;

  const liveContext = useMemo<EltisTutorContext>(() => {
    const studyPlanMinutes = state.planDuration ?? 150;
    const latestExam = state.examHistory[state.examHistory.length - 1];
    let activityLabel: string;
    let screenSummary: string;
    let contextItem: EltisTutorContext["currentItem"] | undefined;

    if (tab === "drills" && effectiveDrillContext) {
      const axisMeta = ELTIS_AXIS_META[effectiveDrillContext.item.axes[0]];
      activityLabel =
        effectiveDrillContext.activityLabel ||
        `Treino guiado · ${axisMeta?.shortPt ?? effectiveDrillContext.item.partLabel}`;
      screenSummary = !effectiveDrillContext.checked
        ? "Questão em andamento (não revelar resposta)"
        : effectiveDrillContext.wasCorrect
          ? "Questão respondida corretamente"
          : "Questão respondida incorretamente";
      contextItem = {
        id: effectiveDrillContext.item.id,
        partLabel: effectiveDrillContext.item.partLabel,
        microSkill: effectiveDrillContext.item.microSkill,
        prompt: effectiveDrillContext.item.prompt,
        answer: effectiveDrillContext.item.answer,
        checked: effectiveDrillContext.checked,
        selectedAnswer: effectiveDrillContext.selectedAnswer,
        wasCorrect: effectiveDrillContext.wasCorrect,
        options: [...effectiveDrillContext.item.options],
        explanationPt: effectiveDrillContext.item.explanationPt,
        trapPt: effectiveDrillContext.item.trapPt,
        evidenceCue: effectiveDrillContext.item.evidenceCue,
        distractorNotesPt: effectiveDrillContext.item.distractorNotesPt,
        wordGlossPt: effectiveDrillContext.checked ? effectiveDrillContext.item.wordGlossPt : undefined,
        confusingPairsPt: effectiveDrillContext.checked ? effectiveDrillContext.item.confusingPairsPt : undefined,
        passage: effectiveDrillContext.item.passage,
        transcript: effectiveDrillContext.item.transcript,
        elapsedSec: effectiveDrillContext.elapsedSec,
        targetSec: effectiveDrillContext.item.targetSec,
      };
    } else if (tab === "drills" && currentItem) {
      const axisMeta = ELTIS_AXIS_META[currentItem.axes[0]];
      activityLabel = `Treino guiado · ${axisMeta?.shortPt ?? currentItem.partLabel}`;
      screenSummary = "Questão em andamento (não revelar resposta)";
      contextItem = {
        id: currentItem.id,
        partLabel: currentItem.partLabel,
        microSkill: currentItem.microSkill,
        prompt: currentItem.prompt,
        answer: currentItem.answer,
        checked: false,
        options: [...currentItem.options],
        explanationPt: currentItem.explanationPt,
        trapPt: currentItem.trapPt,
        evidenceCue: currentItem.evidenceCue,
        distractorNotesPt: currentItem.distractorNotesPt,
        passage: currentItem.passage,
        transcript: currentItem.transcript,
        targetSec: currentItem.targetSec,
      };
    } else if (tab === "exam") {
      if (examActive) {
        activityLabel = "Simulado em andamento";
        screenSummary = "Modo Prova Real ativo (ajuda bloqueada)";
      } else if (latestExam) {
        activityLabel = `Revisão do Simulado (${latestExam.total}q)`;
        screenSummary = `Analisando boletim com ${latestExam.correct}/${latestExam.total} acertos`;
      } else {
        activityLabel = "Central de Simulados";
        screenSummary = "Escolhendo simulado cronometrado ELTiS";
      }
    } else if (tab === "lessons") {
      if (activeStudyContext) {
        activityLabel =
          activeStudyContext.kind === "video"
            ? `Videoaula · ${activeStudyContext.title}`
            : `Aula de inglês · ${activeStudyContext.title}`;
        screenSummary = activeStudyContext.summaryPt
          ? `Estudando "${activeStudyContext.title}": ${activeStudyContext.summaryPt}`.slice(0, 160)
          : `Estudando "${activeStudyContext.title}"`;
      } else {
        activityLabel =
          lessonsView === "videos"
            ? "Aulas · Vídeos de apoio"
            : `Aulas de inglês · ${lessonsView}`;
        screenSummary = "Estudando explicações e exemplos guiados";
      }
    } else if (tab === "strategy") {
      activityLabel = `Guia Nível ${targetLevel} · Estratégias`;
      screenSummary =
        state.mistakeQueue.length > 0
          ? `Consultando estratégias com ${state.mistakeQueue.length} item(ns) no Caderno de Erros`
          : "Consultando estratégias de prova";
    } else if (tab === "settings") {
      activityLabel = "Configurações do Intensivo";
      screenSummary = "Ajustando voz, metas e perfil ELTiS";
    } else {
      activityLabel = `Painel · Plano ${studyPlanMinutes} min`;
      screenSummary =
        state.mistakeQueue.length > 0
          ? `Painel com ${state.mistakeQueue.length} item(ns) pendentes no Caderno de Erros`
          : `Acompanhando plano diário (${studyPlanMinutes} min) e evolução`;
    }

    return {
      projectedOverall: projected.projectedOverall,
      baselineOverall: state.baseline.overall,
      targetScore: state.baseline.targetScore,
      daysUntilExam,
      weakestAxes: projected.priorityAxes.slice(0, 2),
      recentMistakeSkills,
      recentWeakMicroSkills: recentMistakeSkills,
      unseenAccuracyPct: realPerformance.unseenAccuracyPct,
      studyPlanMinutes,
      currentTab: tab,
      activityLabel,
      screenSummary,
      examActive,
      activeStudyContext: tab === "lessons" ? activeStudyContext ?? undefined : undefined,
      currentItem: contextItem,
    };
  }, [
    activeStudyContext,
    currentItem,
    daysUntilExam,
    effectiveDrillContext,
    examActive,
    lessonsView,
    projected.priorityAxes,
    projected.projectedOverall,
    realPerformance.unseenAccuracyPct,
    recentMistakeSkills,
    state.baseline.overall,
    state.baseline.targetScore,
    state.examHistory,
    state.mistakeQueue.length,
    state.planDuration,
    tab,
    targetLevel,
  ]);

  useEffect(() => {
    if (!externalAskProfessor || externalAskProfessor.seq === handledExternalSeqRef.current) return;
    handledExternalSeqRef.current = externalAskProfessor.seq;
    const { prompt, override } = externalAskProfessor;
    const timer = window.setTimeout(() => {
      onConsumeExternalAsk?.();
      setPendingAsk({ prompt, override });
      setProfessorPhase((phase) =>
        phase === "idle" || phase === "minimized" ? "opening" : phase,
      );
    }, 0);
    return () => window.clearTimeout(timer);
  }, [externalAskProfessor, onConsumeExternalAsk]);

  useScrollLock(professorVisible);

  const navItems: { id: EltisTab; label: string; icon: typeof BarChart3; badge?: number }[] = [
    { id: "dashboard", label: "Painel", icon: BarChart3 },
    { id: "lessons", label: "Aulas", icon: PlayCircle },
    { id: "drills", label: "Treino", icon: Brain, badge: state.mistakeQueue.length || undefined },
    { id: "exam", label: "Simulado", icon: FileCheck2 },
    { id: "strategy", label: `Nível ${targetLevel}`, icon: BookOpenCheck },
  ];

  function launchDrill(preset: DrillPreset) {
    setDrillPreset(preset);
    setDrillSessionSeq((n) => n + 1);
    setTab("drills");
  }

  function handleLaunchPlanBlock(block: StudyPlanBlock) {
    if (block.actionKind === "mistakes") {
      launchDrill({ kind: "mistakes", count: block.recommendedQuestions, planBlockId: block.id });
      return;
    }
    if (block.actionKind === "axis" && block.actionAxis) {
      launchDrill({
        kind: "axis",
        axis: block.actionAxis,
        count: block.recommendedQuestions,
        planBlockId: block.id,
      });
      return;
    }
    launchDrill({ kind: "optimal", count: block.recommendedQuestions, planBlockId: block.id });
  }

  function handleVideoPracticeCta(cta: EltisVideoPracticeCta) {
    if (cta.kind === "optimal") {
      launchDrill({ kind: "optimal" });
      return;
    }
    if (cta.kind === "axis") {
      launchDrill({ kind: "axis", axis: cta.axis, levelMode: cta.levelMode });
      return;
    }
    if (cta.kind === "topic") {
      launchDrill({ kind: "topic", topicId: cta.topicId, levelMode: cta.levelMode });
      return;
    }
    if (cta.kind === "launch") {
      launchDrill({ kind: "launch", request: cta.request });
      return;
    }
    executeDirector({ startExamMode: cta.examMode });
  }

  function openFoundationLesson(target: { topicId?: string; videoEpisodeId?: string }) {
    const { topicId, videoEpisodeId } = target;
    const videoNotWatched = Boolean(
      videoEpisodeId && !state.watchedVideos.includes(videoEpisodeId),
    );
    if (videoEpisodeId && (videoNotWatched || !topicId)) {
      setInitialEpisodeId(videoEpisodeId);
      setInitialTopicId(topicId ?? null);
      setInitialVideoTrack(videoEpisodeId.startsWith("ep") ? "exam_strategy" : "english_foundations");
      setLessonsView("videos");
      setTab("lessons");
      return;
    }
    if (topicId) {
      const topic = ELTIS_STUDY_TOPICS.find((t) => t.id === topicId);
      setInitialTopicId(topicId);
      if (videoEpisodeId) {
        setInitialEpisodeId(videoEpisodeId);
        setInitialVideoTrack(videoEpisodeId.startsWith("ep") ? "exam_strategy" : "english_foundations");
      }
      setLessonsView(topic?.track ?? "Reading");
      setTab("lessons");
      return;
    }
    setTab("lessons");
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

  function askProfessor(prompt: string, contextOverride?: EltisAskProfessorOverride) {
    setPendingAsk({ prompt, override: contextOverride });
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
      if (!examActive) {
        setAutoStartExamMode(cmd.startExamMode);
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
            <span className="brand-english">ELTiS · NÍVEL {targetLevel}</span>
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
              <span className="eyebrow">{t(`META NÍVEL ${targetLevel}`)}</span>
              <strong>{projected.projectedOverall} / {targetScore}+</strong>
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
                  <span className="brand-english">ELTiS · N{targetLevel}</span>
                </span>
              </div>
            </div>

            {tab !== "dashboard" && (
              <span className="eltis-header-score-pill">
                <Target size={15} aria-hidden="true" />
                <strong>{projected.projectedOverall}</strong>
                <span>/ {targetScore}+</span>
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

            {notifications && <NotificationBell center={notifications} />}

            <button
              type="button"
              className="account-chip profile-gear"
              onClick={() => setTab("settings")}
              aria-label={localizeAttribute("Abrir configurações do Intensivo ELTiS")}
            >
              <Settings size={20} aria-hidden="true" />
            </button>
          </header>

          <ConnectionNotice />
          {tab === "dashboard" && <InstallAppPrompt />}

          {!state.onboardingCompleted ? (
            <EltisOnboarding
              userName={userName}
              mascot={mascot}
              equipped={equipped}
              state={state}
              projected={projected}
              onUpdateBaseline={onUpdateBaseline}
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
                  onOpenFoundationLesson={openFoundationLesson}
                  onLaunchPlanBlock={handleLaunchPlanBlock}
                  onUpdatePlanDuration={onUpdatePlanDuration}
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
                  initialTopicId={initialTopicId}
                  initialEpisodeId={initialEpisodeId}
                  initialVideoTrack={initialVideoTrack}
                  completedTopicIds={completedTopicIds}
                  onMarkTopicCompleted={handleMarkTopicCompleted}
                  onActiveStudyContextChange={setActiveStudyContext}
                  watchedVideoIds={state.watchedVideos}
                  onMarkWatched={(episodeId) => onMarkVideoWatched?.(episodeId)}
                  onLaunchDrill={launchDrill}
                  onStartExam={(mode) => handleVideoPracticeCta({ label: "Simulado", kind: "exam", examMode: mode })}
                  onAskProfessor={askProfessor}
                />
              )}

              {tab === "drills" && (
                <EltisDrillStudio
                  key={drillSessionSeq}
                  userId={userId}
                  mascot={mascot}
                  state={state}
                  projected={projected}
                  initialPreset={drillPreset}
                  onAnswerItem={(item, selected, elapsedSec) => {
                    const wasMistake = state.mistakeQueue.includes(item.id);
                    onAnswerDrill(item, selected, elapsedSec);
                    if (wasMistake && selected === item.answer) {
                      onCreditEltisMilestone?.("mistake-cleared");
                    }
                  }}
                  onCompletePlanBlock={(blockId) => {
                    onCompletePlanBlock?.(blockId);
                    onCreditEltisMilestone?.("drill-block");
                  }}
                  onCompleteVerbSprint={() => onCreditEltisMilestone?.("verb-sprint")}
                  onCurrentItemChange={setCurrentItem}
                  onLiveContextChange={setLiveDrillContext}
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
                  autoStartMode={autoStartExamMode}
                  onClearAutoStart={() => setAutoStartExamMode(null)}
                  onSaveActiveExam={onSaveActiveExam}
                  onCompleteExam={(record) => {
                    onCompleteExam(record);
                    onCreditEltisMilestone?.("exam-complete");
                  }}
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
                  storage={storage}
                  voice={voice}
                  notifications={notifications}
                  onSelectMascot={onSelectMascot}
                  onOpenWardrobe={onOpenWardrobe}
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

      {onRefreshApp && <NativeRefresh onRefresh={onRefreshApp} />}
      {notifications && <NotificationPanel center={notifications} locale={notificationLocale} />}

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
          currentItem={effectiveCurrentItem}
          liveContext={liveContext}
          baseline={state.baseline}
          recentMistakeSkills={recentMistakeSkills}
          daysUntilExam={daysUntilExam}
          pendingPrompt={pendingAsk?.prompt ?? null}
          pendingOverride={pendingAsk?.override ?? null}
          onConsumePendingPrompt={() => setPendingAsk(null)}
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
