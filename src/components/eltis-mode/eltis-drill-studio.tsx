"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Bot,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Compass,
  FileText,
  Headphones,
  Highlighter,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import { t, supportT, targetText, getSupportLocale, localizeAttribute } from "@/lib/interface-language";
import { EltisVisualSceneCard } from "@/components/eltis-mode/eltis-visual-scene";
import type { MascotId } from "@/lib/rewards-shared";
import { getProfessorPersona } from "@/lib/eltis-professor-persona";
import { eltisCoachBank } from "@/lib/eltis-coach-bank";
import {
  buildOptimalSession,
  ELTIS_AXIS_META,
  extractEvidenceHighlight,
  extractTableEvidenceMatches,
  getDifficultyMetaPt,
  getItemReasonTagPt,
  getStrategyNudgePt,
  orderEltisOptions,
  selectDrillQueueByLevelMode,
  type ProjectedEltisProfile,
} from "@/lib/eltis-coach-state";
import type {
  EltisCoachItem,
  EltisCoachState,
  EltisDiagnosticAxis,
  EltisDrillLaunchRequest,
  EltisDrillLevelMode,
  EltisStudyTopic,
  EltisVideoEpisode,
} from "@/lib/eltis-coach-types";
import { ELTIS_STUDY_TOPICS } from "@/lib/eltis-study-topics";
import { ELTIS_VIDEO_EPISODES } from "@/lib/eltis-video-episodes";
import { findTransferPartner } from "@/lib/eltis-study-plan";
import {
  playEltisStimulus,
  speakQuestionReadAloud,
  type EltisAudioController,
  type EltisAudioStatus,
} from "@/lib/eltis-coach-audio";
import { EnglishSignalText, PedagogicalText } from "@/components/eltis-mode/pedagogical-text";
import { EltisVocabGlossaryCard, renderInteractiveBlankPrompt } from "@/components/eltis-mode/eltis-vocab-helpers";
import { EltisMicroRemediationCard } from "@/components/eltis-mode/eltis-micro-remediation-card";
import { VerbPractice } from "@/components/verb-practice";

export type DrillPreset =
  | { kind: "optimal"; levelMode?: EltisDrillLevelMode; count?: number; planBlockId?: string }
  | { kind: "axis"; axis: EltisDiagnosticAxis; levelMode?: EltisDrillLevelMode; count?: number; planBlockId?: string }
  | { kind: "skill"; microSkill: string; axis: EltisDiagnosticAxis; levelMode?: EltisDrillLevelMode; count?: number; planBlockId?: string }
  | { kind: "topic"; topicId: string; levelMode?: EltisDrillLevelMode; count?: number; planBlockId?: string }
  | { kind: "launch"; request: EltisDrillLaunchRequest }
  | { kind: "mistakes"; count?: number; planBlockId?: string }
  | { kind: "mixed"; levelMode?: EltisDrillLevelMode; count?: number; planBlockId?: string };

const DRILL_LEVEL_MODES: ReadonlyArray<{
  id: EltisDrillLevelMode;
  labelPt: string;
  hintPt: string;
}> = [
  {
    id: "easy",
    labelPt: "Fácil (Base & Interpretação Simples)",
    hintPt: "Começa por questões Nível 1–2 de gramática base e leitura direta para ganhar confiança.",
  },
  {
    id: "progressive",
    labelPt: "Progressivo (Fácil → ELTiS)",
    hintPt: "Aquece com questões fáceis (Nível 1–2) e sobe gradualmente para o padrão ELTiS (Nível 3–5).",
  },
  {
    id: "exam",
    labelPt: "Ritmo de Prova (ELTiS 2.0)",
    hintPt: "Foco direto em questões modelo ELTiS (Nível 3–5) no ritmo real do exame.",
  },
];

function getPresetLevelMode(preset: DrillPreset | null): EltisDrillLevelMode | undefined {
  if (!preset || preset.kind === "mistakes") return undefined;
  if (preset.kind === "launch") return preset.request.levelMode;
  return preset.levelMode;
}

function getPresetTopicAndVideo(preset: DrillPreset | null): {
  topicId?: string;
  videoEpisodeId?: string;
} {
  if (!preset) return {};
  if (preset.kind === "topic") return { topicId: preset.topicId };
  if (preset.kind === "launch") {
    return {
      topicId: preset.request.topicId,
      videoEpisodeId: preset.request.videoEpisodeId,
    };
  }
  return {};
}

function resolveTopicModelEltisItems(
  topicId?: string,
  videoEpisodeId?: string,
): { titlePt: string; items: EltisCoachItem[] } {
  const byId = new Map(eltisCoachBank.map((i) => [i.id, i]));
  const topic = topicId
    ? (ELTIS_STUDY_TOPICS.find((t) => t.id === topicId) as EltisStudyTopic | undefined)
    : undefined;
  const episode = videoEpisodeId
    ? (ELTIS_VIDEO_EPISODES.find((ep) => ep.id === videoEpisodeId) as EltisVideoEpisode | undefined)
    : undefined;
  const resolvedTopic =
    topic ??
    (episode?.studyTopicId
      ? (ELTIS_STUDY_TOPICS.find((t) => t.id === episode.studyTopicId) as EltisStudyTopic | undefined)
      : undefined);

  const candidateIds = [
    ...(episode?.eltisQuestionIds ?? []),
    ...(resolvedTopic?.eltisQuestionIds ?? []),
    ...(resolvedTopic?.questionIds ?? []),
  ];
  const uniqueIds = Array.from(new Set(candidateIds));
  let eltisItems = uniqueIds
    .map((id) => byId.get(id))
    .filter((i): i is EltisCoachItem => Boolean(i && i.difficulty >= 3));

  if (eltisItems.length === 0 && (topicId || resolvedTopic?.id)) {
    const tid = topicId ?? resolvedTopic?.id;
    eltisItems = eltisCoachBank.filter((i) => i.topicId === tid && i.difficulty >= 3);
  }

  return {
    titlePt: resolvedTopic?.title ?? episode?.title ?? "deste tema",
    items: eltisItems,
  };
}

function difficultyBadgeStyle(tier: ReturnType<typeof getDifficultyMetaPt>["tier"]): CSSProperties {
  switch (tier) {
    case "base":
      return { backgroundColor: "rgba(16, 185, 129, 0.14)", color: "#047857", border: "1px solid rgba(16, 185, 129, 0.3)" };
    case "easy":
      return { backgroundColor: "rgba(20, 184, 166, 0.14)", color: "#0f766e", border: "1px solid rgba(20, 184, 166, 0.3)" };
    case "eltis":
      return { backgroundColor: "rgba(59, 130, 246, 0.13)", color: "#1d4ed8", border: "1px solid rgba(59, 130, 246, 0.28)" };
    case "strong":
      return { backgroundColor: "rgba(245, 158, 11, 0.14)", color: "#b45309", border: "1px solid rgba(245, 158, 11, 0.3)" };
    case "challenge":
      return { backgroundColor: "rgba(236, 72, 153, 0.13)", color: "#be185d", border: "1px solid rgba(236, 72, 153, 0.28)" };
  }
}

export type EltisAskProfessorContextOverride = {
  item?: EltisCoachItem;
  selectedAnswer?: string;
  wasCorrect?: boolean;
  explanationMode?: "quick" | "full" | "word_by_word" | "grammar" | "why_missed" | "similar_question";
  source?: "drill" | "exam-review" | "lesson";
  activityLabel?: string;
};

export type EltisLiveDrillContextPayload = {
  item: EltisCoachItem;
  selectedAnswer?: string;
  wasCorrect?: boolean;
  checked: boolean;
  elapsedSec?: number;
  activityLabel?: string;
};

type DrillBatchEntry = {
  item: EltisCoachItem;
  correct: boolean;
  sec: number;
  selected: string;
};

function renderTextWithEvidence(text: string, cue: string, active: boolean, showSignals: boolean) {
  if (!active || !cue) {
    return <EnglishSignalText text={targetText(text)} showSignals={showSignals} />;
  }
  const hit = extractEvidenceHighlight(text, cue);
  if (!hit) {
    return <EnglishSignalText text={targetText(text)} showSignals={showSignals} />;
  }
  return (
    <>
      <EnglishSignalText text={targetText(hit.before)} showSignals={showSignals} />
      <mark className="eltis-evidence-mark is-animated">{targetText(hit.match)}</mark>
      <EnglishSignalText text={targetText(hit.after)} showSignals={showSignals} />
    </>
  );
}

function buildWrongChoiceAnalysisPt(item: EltisCoachItem, selected: string): string {
  const specific = item.distractorNotesPt?.[selected]?.trim();
  if (specific) return specific;
  return `A opção "${selected}" é um distrator típico de ${item.microSkill} e não se sustenta diante da pista "${item.evidenceCue}". Compare com "${item.answer}", que corresponde exatamente ao que a questão pede sem contrariar o texto ou a regra.`;
}

function renderPassageExcerpt(passage: string, cue: string, showSignals: boolean) {
  const hit = cue ? extractEvidenceHighlight(passage, cue) : null;
  if (!hit) {
    const snippet = passage.length > 320 ? `${passage.slice(0, 320).replace(/\s+\S*$/, "")}…` : passage;
    return <EnglishSignalText text={targetText(snippet)} showSignals={showSignals} />;
  }
  const rawBefore = hit.before;
  const rawAfter = hit.after;
  const trimBefore =
    rawBefore.length > 170
      ? `…${rawBefore.slice(rawBefore.length - 170).replace(/^\S*\s+/, "")}`
      : rawBefore;
  const trimAfter =
    rawAfter.length > 170
      ? `${rawAfter.slice(0, 170).replace(/\s+\S*$/, "")}…`
      : rawAfter;
  return (
    <>
      <EnglishSignalText text={targetText(trimBefore)} showSignals={showSignals} />
      <mark className="eltis-evidence-mark is-animated">{targetText(hit.match)}</mark>
      <EnglishSignalText text={targetText(trimAfter)} showSignals={showSignals} />
    </>
  );
}

function renderCompletedPromptSentence(prompt: string, answer: string) {
  const match = /_{2,}/.exec(prompt);
  if (!match) return null;
  const before = prompt.slice(0, match.index);
  const after = prompt.slice(match.index + match[0].length);
  return (
    <>
      {targetText(before)}
      <mark className="eltis-evidence-mark is-animated">{targetText(answer)}</mark>
      {targetText(after)}
    </>
  );
}

function buildDrillQueue(preset: DrillPreset, state: EltisCoachState): EltisCoachItem[] {
  if (preset.kind === "optimal") {
    return buildOptimalSession(state, eltisCoachBank, preset.count ?? 8, new Date(), preset.levelMode);
  }
  if (preset.kind === "mistakes") {
    const map = new Map(eltisCoachBank.map((item) => [item.id, item]));
    const list = state.mistakeQueue
      .map((id) => map.get(id))
      .filter((item): item is EltisCoachItem => Boolean(item));
    return preset.count && preset.count > 0 ? list.slice(0, preset.count) : list;
  }
  if (preset.kind === "launch") {
    const req = preset.request;
    const reqCount = req.count && req.count > 0 ? req.count : 8;
    if (Array.isArray(req.questionIds) && req.questionIds.length > 0) {
      return selectDrillQueueByLevelMode(state, eltisCoachBank, {
        questionIds: req.questionIds,
        levelMode: req.levelMode,
      });
    }
    const isEasyReadingShortcut =
      req.levelMode === "easy" &&
      (req.axis === "reading" || req.axis === "literal") &&
      (!req.topicId || req.topicId === "reading-basics");
    if (isEasyReadingShortcut) {
      return selectDrillQueueByLevelMode(state, eltisCoachBank, {
        levelMode: "easy",
        easyReadingOnly: true,
        count: reqCount,
      });
    }
    if (req.part) {
      return selectDrillQueueByLevelMode(state, eltisCoachBank, {
        part: req.part,
        topicId: req.topicId,
        axis: req.axis,
        levelMode: req.levelMode,
        count: reqCount,
      });
    }
    if (req.topicId) {
      const topic = ELTIS_STUDY_TOPICS.find((t) => t.id === req.topicId) as EltisStudyTopic | undefined;
      const preferredIds =
        req.levelMode === "easy" && topic?.guidedQuestionIds?.length
          ? topic.guidedQuestionIds
          : req.levelMode === "exam" && topic?.eltisQuestionIds?.length
            ? topic.eltisQuestionIds
            : topic?.questionIds;
      if (preferredIds && preferredIds.length > 0) {
        return selectDrillQueueByLevelMode(state, eltisCoachBank, {
          questionIds: preferredIds,
          levelMode: req.levelMode,
        });
      }
    }
    return selectDrillQueueByLevelMode(state, eltisCoachBank, {
      axis: req.axis,
      topicId: req.topicId,
      levelMode: req.levelMode,
      count: reqCount,
    });
  }
  if (preset.kind === "topic") {
    const topic = ELTIS_STUDY_TOPICS.find((t) => t.id === preset.topicId) as EltisStudyTopic | undefined;
    const ids =
      preset.levelMode === "easy" && topic?.guidedQuestionIds?.length
        ? topic.guidedQuestionIds
        : preset.levelMode === "exam" && topic?.eltisQuestionIds?.length
          ? topic.eltisQuestionIds
          : topic?.questionIds ?? [];
    return selectDrillQueueByLevelMode(state, eltisCoachBank, {
      questionIds: ids,
      levelMode: preset.levelMode,
    });
  }
  if (preset.kind === "skill") {
    return selectDrillQueueByLevelMode(state, eltisCoachBank, {
      microSkill: preset.microSkill,
      axis: preset.axis,
      levelMode: preset.levelMode,
      count: preset.count ?? 8,
    });
  }
  if (preset.kind === "axis") {
    return selectDrillQueueByLevelMode(state, eltisCoachBank, {
      axis: preset.axis,
      levelMode: preset.levelMode,
      count: preset.count ?? 10,
    });
  }

  const mixedPool = Array.from(
    new Map(
      [
        ...eltisCoachBank.filter((item) => item.axes.includes("grammar")).slice(0, 6),
        ...eltisCoachBank.filter((item) => item.axes.includes("inferential")).slice(0, 5),
        ...eltisCoachBank.filter((item) => item.axes.includes("listening")).slice(0, 4),
        ...eltisCoachBank.filter((item) => item.axes.includes("vocabulary")).slice(0, 3),
      ].map((item) => [item.id, item]),
    ).values(),
  );
  return selectDrillQueueByLevelMode(state, mixedPool, {
    levelMode: preset.levelMode,
    count: preset.count ?? 10,
  });
}

function formatReviewIntervalPt(hours?: number): string {
  const h = hours ?? 24;
  if (h < 24) return "em breve";
  const days = Math.round(h / 24);
  return days === 1 ? "em 1 dia" : `em ${days} dias`;
}

function titleForPreset(preset: DrillPreset, targetLevel: 4 | 5 = 5): string {
  if (preset.kind === "optimal") return "Treino recomendado de hoje";
  if (preset.kind === "mistakes") return "Caderno de Erros";
  if (preset.kind === "mixed") return `Treino misto Nível ${targetLevel}`;
  if (preset.kind === "skill") return `Tema específico · ${preset.microSkill}`;
  if (preset.kind === "topic") {
    return ELTIS_STUDY_TOPICS.find((topic) => topic.id === preset.topicId)?.title ?? "Aulas de inglês";
  }
  if (preset.kind === "launch") {
    if (preset.request.labelPt?.trim()) return preset.request.labelPt.trim();
    if (preset.request.topicId) {
      const topic = ELTIS_STUDY_TOPICS.find((t) => t.id === preset.request.topicId);
      if (topic) return topic.title;
    }
    if (preset.request.axis) return ELTIS_AXIS_META[preset.request.axis].labelPt;
    return "Prática guiada";
  }
  return ELTIS_AXIS_META[preset.axis].labelPt;
}

export function EltisDrillStudio({
  userId,
  mascot,
  state,
  projected,
  initialPreset,
  onAnswerItem,
  onCompletePlanBlock,
  onCompleteVerbSprint,
  onCurrentItemChange,
  onLiveContextChange,
  onAskProfessor,
  onGoToExam,
  onReturnToLesson,
}: {
  userId: string;
  mascot: MascotId;
  state: EltisCoachState;
  projected: ProjectedEltisProfile;
  initialPreset: DrillPreset | null;
  onAnswerItem: (item: EltisCoachItem, selected: string, elapsedSec: number) => void;
  onCompletePlanBlock?: (blockId: string) => void;
  onCompleteVerbSprint?: () => void;
  onCurrentItemChange: (item: EltisCoachItem | null) => void;
  onLiveContextChange?: (ctx: EltisLiveDrillContextPayload | null) => void;
  onAskProfessor: (prompt: string, contextOverride?: EltisAskProfessorContextOverride) => void;
  onGoToExam: () => void;
  onReturnToLesson: () => void;
}) {
  const persona = getProfessorPersona(mascot);
  const targetLevel = state.baseline.targetLevel;
  const askPinkyLabel =
    mascot === "pinky" ? "Perguntar à Pinky" : `Perguntar ${persona.toArticle} ${persona.name}`;
  const [verbMode, setVerbMode] = useState(false);
  const [activePreset, setActivePreset] = useState<DrillPreset | null>(initialPreset);
  const [levelMode, setLevelMode] = useState<EltisDrillLevelMode>(
    () => getPresetLevelMode(initialPreset) ?? "progressive",
  );
  const [queue, setQueue] = useState<EltisCoachItem[] | null>(() =>
    initialPreset ? buildDrillQueue(initialPreset, state) : null,
  );
  const [activeTitle, setActiveTitle] = useState<string>(() =>
    initialPreset ? titleForPreset(initialPreset, state.baseline.targetLevel) : "",
  );
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [checked, setChecked] = useState(false);
  const [showNudge, setShowNudge] = useState(false);
  const [showPassageSignals, setShowPassageSignals] = useState(true);
  const [eliminated, setEliminated] = useState<string[]>([]);
  const [batchResults, setBatchResults] = useState<DrillBatchEntry[]>([]);
  const [finished, setFinished] = useState(false);
  const [questionSec, setQuestionSec] = useState(0);
  const [optionSeed, setOptionSeed] = useState(() => crypto.randomUUID());

  const [audioStatus, setAudioStatus] = useState<EltisAudioStatus>("idle");
  const [audioRate, setAudioRate] = useState(1);
  const [audioError, setAudioError] = useState("");
  const [readAloudPlaying, setReadAloudPlaying] = useState(false);

  const audioCtrl = useRef<EltisAudioController | null>(null);
  const stopReadAloud = useRef<(() => void) | null>(null);
  const questionSecRef = useRef(0);

  useEffect(() => {
    questionSecRef.current = questionSec;
  }, [questionSec]);

  useEffect(() => {
    if (!queue || finished || checked) return;
    const timer = window.setInterval(() => setQuestionSec((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [queue, finished, checked]);

  const activeItem = queue && !finished ? queue[index] ?? null : null;
  const drillActivityLabel = activeTitle ? `Treino guiado · ${activeTitle}` : "Treino guiado";

  useEffect(() => {
    onCurrentItemChange(checked ? activeItem : null);
  }, [checked, activeItem, onCurrentItemChange]);

  useEffect(() => {
    if (!onLiveContextChange) return;
    if (!activeItem || finished) {
      onLiveContextChange(null);
      return;
    }
    onLiveContextChange({
      item: activeItem,
      selectedAnswer: selected || undefined,
      wasCorrect: checked ? selected === activeItem.answer : undefined,
      checked,
      elapsedSec: questionSecRef.current,
      activityLabel: drillActivityLabel,
    });
  }, [activeItem, selected, checked, finished, drillActivityLabel, onLiveContextChange]);

  useEffect(() => {
    return () => {
      audioCtrl.current?.stop();
      stopReadAloud.current?.();
      onCurrentItemChange(null);
      onLiveContextChange?.(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function stopAllAudio() {
    audioCtrl.current?.stop();
    audioCtrl.current = null;
    stopReadAloud.current?.();
    stopReadAloud.current = null;
    setAudioStatus("idle");
    setReadAloudPlaying(false);
  }

  function startCustomQueue(items: EltisCoachItem[], title: string, presetForSession: DrillPreset | null = null) {
    stopAllAudio();
    setOptionSeed(crypto.randomUUID());
    setActivePreset(presetForSession);
    setQueue(items);
    setActiveTitle(title);
    setIndex(0);
    setSelected("");
    setChecked(false);
    setShowNudge(false);
    setEliminated([]);
    setBatchResults([]);
    setFinished(false);
    setQuestionSec(0);
    setAudioError("");
  }

  function startPreset(preset: DrillPreset) {
    const nextMode = getPresetLevelMode(preset);
    if (nextMode) setLevelMode(nextMode);
    startCustomQueue(buildDrillQueue(preset, state), titleForPreset(preset, targetLevel), preset);
  }

  function insertTransferPartnerNext(partner: EltisCoachItem) {
    if (!queue) return;
    stopAllAudio();
    const nextIdx = index + 1;
    const nextQueue = [...queue];
    if (nextQueue[nextIdx]?.id !== partner.id) {
      nextQueue.splice(nextIdx, 0, partner);
    }
    setQueue(nextQueue);
    setIndex(nextIdx);
    setSelected("");
    setChecked(false);
    setShowNudge(false);
    setEliminated([]);
    setQuestionSec(0);
    setAudioError("");
  }

  const launchedFromLesson =
    initialPreset?.kind === "topic" ||
    (initialPreset?.kind === "launch" &&
      Boolean(initialPreset.request.topicId || initialPreset.request.videoEpisodeId));

  function exitDrill() {
    stopAllAudio();
    setQueue(null);
    setActivePreset(null);
    setFinished(false);
    onCurrentItemChange(null);
    onLiveContextChange?.(null);
    if (launchedFromLesson) onReturnToLesson();
  }

  function checkCurrent() {
    if (!activeItem || !selected || checked) return;
    stopAllAudio();
    const sec = questionSecRef.current;
    setChecked(true);
    setShowNudge(false);
    onAnswerItem(activeItem, selected, sec);
    setBatchResults((prev) => [
      ...prev,
      { item: activeItem, correct: selected === activeItem.answer, sec, selected },
    ]);
  }

  function advanceCurrent() {
    if (!queue) return;
    stopAllAudio();
    if (index + 1 >= queue.length) {
      const planBlockId =
        activePreset && activePreset.kind === "launch"
          ? activePreset.request.planBlockId
          : activePreset && "planBlockId" in activePreset
            ? activePreset.planBlockId
            : undefined;
      if (planBlockId) {
        onCompletePlanBlock?.(planBlockId);
      }
      setFinished(true);
      onCurrentItemChange(null);
      return;
    }
    setIndex((i) => i + 1);
    setSelected("");
    setChecked(false);
    setShowNudge(false);
    setEliminated([]);
    setQuestionSec(0);
    setAudioError("");
  }

  // Keyboard shortcuts (1-4 / A-D to select, Enter to check or advance)
  useEffect(() => {
    if (!activeItem) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (event.key === "Enter") {
        if (target?.closest("button, summary, a")) return;
        if (!checked && selected) {
          event.preventDefault();
          checkCurrent();
        } else if (checked) {
          event.preventDefault();
          advanceCurrent();
        }
        return;
      }
      if (!checked) {
        const idxMap: Record<string, number> = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
        const pos = idxMap[event.key.toLowerCase()];
        if (pos !== undefined) {
          const opt = orderEltisOptions(activeItem, index, optionSeed)[pos];
          if (opt && !eliminated.includes(opt)) {
            event.preventDefault();
            setSelected(opt);
          }
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeItem, checked, eliminated, selected, index, optionSeed]);

  if (verbMode) {
    return (
      <VerbPractice
        userId={userId}
        mascot={mascot}
        mode="eltis"
        onBack={() => setVerbMode(false)}
        onCompleteSession={() => onCompleteVerbSprint?.()}
      />
    );
  }

  if (!queue) {
    const activeModeMeta =
      DRILL_LEVEL_MODES.find((m) => m.id === levelMode) ?? DRILL_LEVEL_MODES[1];
    const easyReadingCount = eltisCoachBank.filter(
      (i) =>
        i.section === "Reading" &&
        i.difficulty <= 2 &&
        (i.part === "passage" || i.axes.includes("literal") || i.axes.includes("reading")),
    ).length;
    const vocabFillCount = eltisCoachBank.filter((i) => i.part === "vocabulary").length;

    return (
      <div className="eltis-drill-hub">
        <header className="page-heading">
          <div>
            <p className="eyebrow">{t("PRÁTICA DIRECIONADA")}</p>
            <h1>{t(`Trilhas focadas no Nível ${targetLevel}`)}</h1>
          </div>
        </header>
        <p lang={getSupportLocale()} className="eltis-muted-note">
          {supportT(
            "Escolha seu modo de dificuldade e uma trilha abaixo. Você pode começar pela base (Nível 1–2), subir de forma progressiva ou ir direto ao ritmo da prova.",
          )}
        </p>

        <section
          className="eltis-card"
          aria-label={localizeAttribute("Seletor de modo e nível do treino")}
          style={{ display: "grid", gap: "0.75rem", padding: "1rem 1.1rem" }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.6rem" }}>
            <strong style={{ fontSize: "0.95rem" }}>{t("Modo / Nível do treino")}</strong>
            <div className="eltis-hub-shortcuts">
              <button
                type="button"
                className="secondary-button"
                data-vocab-fill-filter="true"
                onClick={() =>
                  startPreset({
                    kind: "launch",
                    request: {
                      labelPt: "Vocabulário em Lacunas (_____)",
                      levelMode,
                      part: "vocabulary",
                    },
                  })
                }
              >
                <Sparkles size={15} aria-hidden="true" />{" "}
                {t("Vocabulário em Lacunas (_____)")}
                {vocabFillCount > 0 ? ` (${vocabFillCount})` : ""}
              </button>
              <button
                type="button"
                className="secondary-button"
                data-easy-reading-filter="true"
                onClick={() =>
                  startPreset({
                    kind: "launch",
                    request: {
                      labelPt: "Interpretação Fácil (Leitura 1–2)",
                      levelMode: "easy",
                      axis: "reading",
                      topicId: "reading-basics",
                    },
                  })
                }
              >
                <BookOpenCheck size={15} aria-hidden="true" />{" "}
                {t("Interpretação Fácil (Leitura 1–2)")}
                {easyReadingCount > 0 ? ` (${easyReadingCount})` : ""}
              </button>
            </div>
          </div>
          <div
            className="eltis-filter-pills"
            role="group"
            aria-label={localizeAttribute("Selecionar nível de dificuldade do treino")}
          >
            {DRILL_LEVEL_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                data-level-mode={mode.id}
                aria-pressed={levelMode === mode.id}
                onClick={() => setLevelMode(mode.id)}
              >
                {t(mode.labelPt)}
              </button>
            ))}
          </div>
          <p lang={getSupportLocale()} className="eltis-muted-note" style={{ margin: 0 }}>
            {supportT(activeModeMeta.hintPt)}
          </p>
        </section>

        <div className="eltis-drill-specials">
          <article className="eltis-track-card is-highlight">
            <div>
              <span className="eltis-priority-chip">
                <Zap size={12} aria-hidden="true" /> {t("RECOMENDADO HOJE")}
              </span>
              <h2>{t("Treino recomendado (8 questões)")}</h2>
              <p lang={getSupportLocale()}>
                {supportT(
                  "Seleciona automaticamente erros pendentes, revisões no ponto certo e os assuntos que mais dão pontos agora.",
                )}
              </p>
            </div>
            <button
              type="button"
              className="primary-button"
              onClick={() => startPreset({ kind: "optimal", levelMode })}
            >
              {t("Começar treino de hoje")} <ArrowRight size={17} aria-hidden="true" />
            </button>
          </article>

          <article className="eltis-track-card">
            <div>
              <span className="eltis-priority-chip">
                <ClipboardList size={13} aria-hidden="true" /> {state.mistakeQueue.length} {t("pendentes")}
              </span>
              <h2>{t("Caderno de Erros")}</h2>
              <p lang={getSupportLocale()}>
                {state.mistakeQueue.length > 0
                  ? supportT("Refaça exatamente as questões que você errou até fixar cada regra.")
                  : supportT("Você não tem erros pendentes. Continue acumulando acertos!")}
              </p>
            </div>
            <button
              type="button"
              className="secondary-button"
              disabled={state.mistakeQueue.length === 0}
              onClick={() => startPreset({ kind: "mistakes" })}
            >
              {t("Revisar erros")}
            </button>
          </article>

          <article className="eltis-track-card">
            <div>
              <span className="eltis-priority-chip">
                <Zap size={13} aria-hidden="true" /> 85 {t("verbos")}
              </span>
              <h2>{t("Verbos & Estruturas (Digitação)")}</h2>
              <p lang={getSupportLocale()}>
                {supportT(
                  "Lembre base, passado, particípio e voz passiva sem chute, com revisão espaçada salva na conta.",
                )}
              </p>
            </div>
            <button
              type="button"
              className="secondary-button"
              onClick={() => setVerbMode(true)}
            >
              {t("Praticar verbos")} <ArrowRight size={16} aria-hidden="true" />
            </button>
          </article>
        </div>

        <div className="eltis-tracks-grid">
          {projected.priorityAxes.map((axis, idx) => {
            const axisItems = eltisCoachBank.filter((item) => item.axes.includes(axis));
            const mastered = axisItems.filter((item) => state.drillMastery[item.id]?.lastCorrect).length;
            const info = projected.axes[axis];
            const meta = ELTIS_AXIS_META[axis];
            return (
              <article key={axis} className={idx < 2 ? "eltis-track-card is-priority" : "eltis-track-card"}>
                <div className="eltis-track-top">
                  <span className="eltis-priority-chip">
                    {idx < 2 ? `${t("Prioridade")} #${idx + 1}` : `Level ${info.level}`}
                  </span>
                  <strong>{info.projected} pts</strong>
                </div>
                <h3>{t(meta.labelPt)}</h3>
                <p lang={getSupportLocale()}>{supportT(meta.targetTipPt)}</p>
                <div className="eltis-track-progress">
                  <small>
                    {mastered}/{axisItems.length} {t("dominadas")}
                  </small>
                  <progress value={mastered} max={axisItems.length} aria-label={localizeAttribute(meta.labelPt)} />
                </div>
                <button
                  type="button"
                  className={idx === 0 ? "primary-button" : "secondary-button"}
                  onClick={() => startPreset({ kind: "axis", axis, levelMode })}
                >
                  {t("Treinar trilha")} <ArrowRight size={16} aria-hidden="true" />
                </button>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  if (queue.length === 0) {
    return (
      <section className="eltis-card eltis-drill-empty">
        <h2>{t("Nenhuma questão disponível nesta fila")}</h2>
        <p lang={getSupportLocale()}>{supportT("Você já limpou todas as pendências dessa lista!")}</p>
        <button type="button" className="primary-button" onClick={exitDrill}>
          {t("Voltar às trilhas")}
        </button>
      </section>
    );
  }

  if (finished) {
    const correctCount = batchResults.filter((r) => r.correct).length;
    const pct = batchResults.length > 0 ? Math.round((correctCount / batchResults.length) * 100) : 0;
    const avgSec =
      batchResults.length > 0 ? Math.round(batchResults.reduce((a, b) => a + b.sec, 0) / batchResults.length) : 0;
    const missedItems = batchResults.filter((r) => !r.correct).map((r) => r.item);
    const { topicId: finishedTopicId, videoEpisodeId: finishedVideoId } = getPresetTopicAndVideo(activePreset);
    const finishedLevelMode = getPresetLevelMode(activePreset);
    const wasEasyGuidedSet =
      Boolean(finishedTopicId || finishedVideoId) &&
      (finishedLevelMode === "easy" ||
        (batchResults.length > 0 && batchResults.every((r) => r.item.difficulty <= 2)));
    const nextEltisTransition = wasEasyGuidedSet
      ? resolveTopicModelEltisItems(finishedTopicId, finishedVideoId)
      : null;

    return (
      <section className="eltis-card eltis-drill-summary" aria-labelledby="drill-summary-title">
        <p className="eyebrow">{t("BLOCO CONCLUÍDO")}</p>
        <h1 id="drill-summary-title">{t(activeTitle)}</h1>
        <div className="eltis-summary-score">
          <strong>{pct}%</strong>
          <span>
            {correctCount}/{batchResults.length} {t("acertos")} · ~{avgSec}s/questão
          </span>
        </div>
        <p lang={getSupportLocale()} className="eltis-muted-note">
          {pct >= 80
            ? supportT("Excelente ritmo! Suas projeções e revisões espaçadas já foram atualizadas.")
            : supportT("Bom treino! As questões que escaparam foram salvas no seu Caderno de Erros para revisão prioritária.")}
        </p>

        {wasEasyGuidedSet && nextEltisTransition && nextEltisTransition.items.length > 0 && (
          <div
            className="eltis-card"
            role="region"
            aria-label={localizeAttribute("Próximo nível deste tema")}
            data-easy-to-eltis-banner="true"
            style={{
              background: "var(--success-soft)",
              borderColor: "var(--success)",
              padding: "1rem 1.15rem",
              display: "grid",
              gap: "0.65rem",
              marginBlock: "0.75rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Sparkles size={18} aria-hidden="true" />
              <strong>{t("Base aquecida! Pronto para o formato ELTiS?")}</strong>
            </div>
            <p lang={getSupportLocale()} style={{ margin: 0 }}>
              {supportT(
                `Você concluiu a prática fácil de "${nextEltisTransition.titlePt}". Agora teste exatamente o mesmo assunto no nível cobrado na prova oficial!`,
              )}
            </p>
            <div>
              <button
                type="button"
                className="primary-button"
                onClick={() =>
                  startPreset({
                    kind: "launch",
                    request: {
                      labelPt: `Modelo ELTiS · ${nextEltisTransition.titlePt}`,
                      levelMode: "exam",
                      questionIds: nextEltisTransition.items.map((i) => i.id),
                      topicId: finishedTopicId,
                      videoEpisodeId: finishedVideoId,
                    },
                  })
                }
              >
                {t("Avançar para questões modelo ELTiS deste tema")} <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <ul className="eltis-batch-breakdown" aria-label={localizeAttribute("Resumo questão a questão")}>
          {batchResults.map((entry, idx) => (
            <li key={entry.item.id} className={entry.correct ? "is-correct" : "is-wrong"}>
              <span className="eltis-breakdown-status">
                {entry.correct ? (
                  <CheckCircle2 size={16} aria-hidden="true" />
                ) : (
                  <XCircle size={16} aria-hidden="true" />
                )}
                #{idx + 1} · {t(entry.item.microSkill)}
              </span>
              <span className="eltis-breakdown-meta">
                {entry.sec}s / {entry.item.targetSec}s
                {!entry.correct && (
                  <button
                    type="button"
                    className="text-button"
                    onClick={() =>
                      onAskProfessor(
                        `No bloco "${activeTitle}" eu errei "${entry.item.prompt}" (${entry.item.microSkill}). Marquei "${entry.selected}" e a certa era "${entry.item.answer}". Como evito cair nessa armadilha?`,
                        {
                          item: entry.item,
                          selectedAnswer: entry.selected,
                          wasCorrect: false,
                          explanationMode: "why_missed",
                          source: "drill",
                          activityLabel: drillActivityLabel,
                        },
                      )
                    }
                  >
                    <Bot size={13} aria-hidden="true" /> {t(persona.shortName)}
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>

        <div className="eltis-summary-actions">
          {missedItems.length > 0 && (
            <button
              type="button"
              className="primary-button"
              onClick={() => startCustomQueue(missedItems, `${t("Revisão")} · ${activeTitle}`)}
            >
              <RotateCcw size={16} aria-hidden="true" /> {t("Refazer os")} {missedItems.length}{" "}
              {missedItems.length === 1 ? t("erro deste bloco") : t("erros deste bloco")}
            </button>
          )}
          <button type="button" className="secondary-button" onClick={exitDrill}>
            <ArrowLeft size={16} aria-hidden="true" /> {t(launchedFromLesson ? "Voltar às aulas" : "Outras trilhas")}
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() =>
              onAskProfessor(
                `Acabei de fazer ${correctCount}/${batchResults.length} (${pct}%) no treino "${activeTitle}" com média de ${avgSec}s por questão. Qual deve ser meu próximo passo?`,
              )
            }
          >
            <Bot size={16} aria-hidden="true" /> {t(`Analisar com ${persona.name}`)}
          </button>
          <button
            type="button"
            className={missedItems.length > 0 ? "secondary-button" : "primary-button"}
            onClick={onGoToExam}
          >
            <Sparkles size={16} aria-hidden="true" /> {t("Testar no Simulado")}
          </button>
        </div>
      </section>
    );
  }

  const item = queue[index];
  const options = orderEltisOptions(item, index, optionSeed);
  const isCorrect = selected === item.answer;
  const hasPassage = Boolean(item.passage || item.dataTable || item.visualScene);
  const reasonTag = getItemReasonTagPt(item, state, projected);
  const diffMeta = getDifficultyMetaPt(item.difficulty);
  const strategyNudge = getStrategyNudgePt(item);
  const updatedMastery = state.drillMastery[item.id];
  const onPace = questionSec <= item.targetSec;

  function toggleEliminate(option: string) {
    if (checked) return;
    setEliminated((prev) =>
      prev.includes(option) ? prev.filter((o) => o !== option) : [...prev, option],
    );
    if (selected === option) setSelected("");
  }

  function handlePlayAudio() {
    setAudioError("");
    if (audioStatus === "paused" && audioCtrl.current) {
      audioCtrl.current.resume();
      return;
    }
    if (audioStatus === "playing") {
      audioCtrl.current?.pause();
      return;
    }
    stopReadAloud.current?.();
    setReadAloudPlaying(false);
    audioCtrl.current = playEltisStimulus(item, {
      mascot,
      rate: audioRate,
      onStatus: setAudioStatus,
      onError: setAudioError,
    });
  }

  function handleReadAloud() {
    if (readAloudPlaying) {
      stopReadAloud.current?.();
      setReadAloudPlaying(false);
      return;
    }
    audioCtrl.current?.stop();
    setAudioStatus("idle");
    stopReadAloud.current = speakQuestionReadAloud(item.prompt, options, setReadAloudPlaying, mascot);
  }

  return (
    <section className="eltis-drill-runner" aria-labelledby="drill-question-prompt">
      <header className="eltis-runner-header">
        <button type="button" className="text-button" onClick={exitDrill}>
          <ArrowLeft size={16} aria-hidden="true" /> {t(launchedFromLesson ? "Voltar às aulas" : "Trilhas")}
        </button>
        <div className="eltis-runner-meta">
          <span className="eltis-part-badge">{item.partLabel}</span>
          <span
            className="eltis-diff-badge"
            data-difficulty={item.difficulty}
            style={difficultyBadgeStyle(diffMeta.tier)}
          >
            {t(diffMeta.labelPt)}
          </span>
          <span className="eltis-diff-badge">{item.microSkill}</span>
          <span className="eltis-reason-pill">{t(reasonTag)}</span>
          <span
            className={questionSec > item.targetSec ? "eltis-timer-pill is-slow" : "eltis-timer-pill"}
            title={localizeAttribute(`Meta ideal: ${item.targetSec}s`)}
          >
            <Clock3 size={13} aria-hidden="true" /> {questionSec}s / {item.targetSec}s
          </span>
          <span className="eltis-counter">
            {index + 1}/{queue.length}
          </span>
        </div>
      </header>

      <progress
        value={index + 1}
        max={queue.length}
        aria-label={localizeAttribute("Progresso do bloco de treino")}
      />

      <div
        key={item.id}
        className={hasPassage ? "eltis-split-layout eltis-question-stage" : "eltis-single-layout eltis-question-stage"}
      >
        {hasPassage && (
          <article className="eltis-passage-pane">
            <div className="eltis-passage-head">
              {item.passageSubject ? <span className="eyebrow">{item.passageSubject}</span> : <span />}
              {item.passage && (
                <button
                  type="button"
                  className="eltis-signal-toggle"
                  aria-pressed={showPassageSignals}
                  onClick={() => setShowPassageSignals((prev) => !prev)}
                >
                  <Highlighter size={13} aria-hidden="true" />
                  <span>{t(showPassageSignals ? "Conectivos marcados" : "Marcar conectivos")}</span>
                </button>
              )}
            </div>
            {item.passageTitle && <h2 lang="en">{targetText(item.passageTitle)}</h2>}
            {item.passage && (
              <div className="eltis-passage-text" lang="en">
                {renderTextWithEvidence(item.passage, item.evidenceCue, checked, showPassageSignals)}
              </div>
            )}
            {item.dataTable && (() => {
              const tableEvidence = checked
                ? extractTableEvidenceMatches(item.dataTable, item.evidenceCue)
                : null;
              return (
                <div className="eltis-table-wrap">
                  <table className="eltis-data-table" lang="en">
                    <caption>{targetText(item.dataTable.caption)}</caption>
                    <thead>
                      <tr>
                        {item.dataTable.headers.map((h) => (
                          <th key={h} scope="col">
                            {targetText(h)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {item.dataTable.rows.map((row, rIdx) => (
                        <tr key={rIdx} className={tableEvidence?.rows.has(rIdx) ? "is-evidence-row" : undefined}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={tableEvidence?.cells.has(`${rIdx}:${cIdx}`) ? "is-evidence-cell" : undefined}
                            >
                              {targetText(cell)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })()}
            {item.visualScene && <EltisVisualSceneCard scene={item.visualScene} />}
          </article>
        )}

        <div className="eltis-question-pane">
          {item.section === "Listening" && (
            <div className="eltis-audio-box">
              <div className="eltis-audio-main">
                <Headphones size={22} aria-hidden="true" />
                <div>
                  <strong>{item.speakerLabel || "Classroom Audio"}</strong>
                  <small>
                    {item.audioId ? t("Áudio de estúdio") : t("Voz acadêmica (en-US)")} ·{" "}
                    {t("Modo estudo: repetições livres")}
                  </small>
                </div>
                <button type="button" className="primary-button" onClick={handlePlayAudio}>
                  {audioStatus === "playing" ? (
                    <>
                      <Pause size={16} aria-hidden="true" /> {t("Pausar")}
                    </>
                  ) : audioStatus === "paused" ? (
                    <>
                      <Play size={16} aria-hidden="true" /> {t("Retomar")}
                    </>
                  ) : (
                    <>
                      <Play size={16} aria-hidden="true" /> {t("Ouvir áudio")}
                    </>
                  )}
                </button>
              </div>
              <div className="eltis-audio-tools">
                <div className="eltis-speed-group" role="group" aria-label={localizeAttribute("Velocidade do áudio")}>
                  {[0.9, 1, 1.08].map((r) => (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={audioRate === r}
                      onClick={() => setAudioRate(r)}
                    >
                      {r}x
                    </button>
                  ))}
                </div>
                {audioStatus !== "idle" && (
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => {
                      audioCtrl.current?.stop();
                      setAudioStatus("idle");
                    }}
                  >
                    <RotateCcw size={14} aria-hidden="true" /> {t("Reiniciar")}
                  </button>
                )}
              </div>
              {audioStatus === "unavailable" && (
                <>
                  <p role="alert" className="eltis-inline-alert" lang={getSupportLocale()}>
                    {supportT(audioError || "Áudio por voz não disponível neste navegador.")}
                  </p>
                  {item.transcript && !checked && (
                    <details>
                      <summary>{t("Ler transcrição")}</summary>
                      <p lang="en">{targetText(item.transcript)}</p>
                    </details>
                  )}
                </>
              )}
            </div>
          )}

          <div className="eltis-prompt-row">
            <h2 id="drill-question-prompt" lang="en">
              {renderInteractiveBlankPrompt(item.prompt, {
                selected,
                answer: item.answer,
                checked,
              })}
            </h2>
            <button
              type="button"
              className="secondary-button eltis-read-aloud-btn"
              onClick={handleReadAloud}
              title={localizeAttribute("Ouvir pergunta e alternativas em voz alta")}
            >
              <Volume2 size={16} aria-hidden="true" />
              <span>{t(readAloudPlaying ? "Parar leitura" : "Ouvir pergunta")}</span>
            </button>
          </div>

          {!checked && (
            <div className="eltis-nudge-wrap">
              <button
                type="button"
                className="eltis-nudge-toggle"
                aria-expanded={showNudge}
                onClick={() => setShowNudge((v) => !v)}
              >
                <Lightbulb size={15} aria-hidden="true" />
                <span>{t(showNudge ? "Ocultar dica de método" : "Dica de método ELTiS (sem dar a resposta)")}</span>
              </button>
              {showNudge && (
                <div className="eltis-nudge-box" lang={getSupportLocale()}>
                  <strong>{t(strategyNudge.title)}</strong>
                  <ol>
                    <li>
                      <PedagogicalText
                        text={supportT(strategyNudge.steps[0])}
                        animated
                        baseDelayMs={80}
                        stepDelayMs={130}
                        maxHighlights={5}
                      />
                    </li>
                    <li>
                      <PedagogicalText
                        text={supportT(strategyNudge.steps[1])}
                        animated
                        baseDelayMs={220}
                        stepDelayMs={130}
                        maxHighlights={5}
                      />
                    </li>
                  </ol>
                </div>
              )}
            </div>
          )}

          <div className="eltis-options-list" role="radiogroup" aria-labelledby="drill-question-prompt">
            {options.map((option, oIdx) => {
              const letter = String.fromCharCode(65 + oIdx);
              const isElim = eliminated.includes(option);
              const isSelected = selected === option;
              const showRight = checked && option === item.answer;
              const showWrong = checked && isSelected && option !== item.answer;
              return (
                <div
                  key={option}
                  style={{ "--opt-idx": oIdx } as CSSProperties}
                  className={[
                    "eltis-option-row",
                    isSelected ? "is-selected" : "",
                    isElim ? "is-eliminated" : "",
                    showRight ? "is-correct" : "",
                    showWrong ? "is-wrong" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <label className="eltis-option-label">
                    <input
                      type="radio"
                      name="eltis-drill-option"
                      value={option}
                      checked={isSelected}
                      disabled={checked || isElim}
                      onChange={() => setSelected(option)}
                    />
                    <span className="eltis-option-letter">{letter}</span>
                    <span className="eltis-option-text" lang="en">
                      {targetText(option)}
                    </span>
                  </label>
                  {!checked && (
                    <button
                      type="button"
                      className="eltis-eliminate-btn"
                      aria-pressed={isElim}
                      aria-label={localizeAttribute(`Riscar alternativa ${letter}`)}
                      title={localizeAttribute(isElim ? "Restaurar alternativa" : "Riscar alternativa")}
                      onClick={() => toggleEliminate(option)}
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {!checked ? (
            <footer className="eltis-runner-footer">
              <span className="eltis-runner-tip">
                {t("Dica: use × para riscar opções erradas · teclas 1–4 e Enter funcionam no teclado.")}
              </span>
              <button
                type="button"
                className="primary-button"
                disabled={!selected}
                onClick={checkCurrent}
              >
                {t("Verificar resposta")}
              </button>
            </footer>
          ) : (
            <div
              className={isCorrect ? "eltis-feedback-panel is-correct" : "eltis-feedback-panel is-wrong"}
              role="status"
            >
              <div className="eltis-feedback-title">
                {isCorrect ? (
                  <>
                    <CheckCircle2 size={20} aria-hidden="true" />
                    <strong>{t("Resposta certa!")}</strong>
                  </>
                ) : (
                  <>
                    <XCircle size={20} aria-hidden="true" />
                    <strong>
                      {t("Atenção — correta:")} <span lang="en">{targetText(item.answer)}</span>
                    </strong>
                  </>
                )}
              </div>

              <div className="eltis-feedback-meta-row">
                <span className={onPace ? "eltis-pace-chip is-fast" : "eltis-pace-chip is-slow"}>
                  <Clock3 size={12} aria-hidden="true" />{" "}
                  {onPace
                    ? `${t("No ritmo")} (${questionSec}s / ${item.targetSec}s)`
                    : `${t("Pratique o ritmo")} (${questionSec}s / ${item.targetSec}s)`}
                </span>
                <span className="eltis-review-chip">
                  {isCorrect
                    ? `${t("Revisão automática")} ${t(formatReviewIntervalPt(updatedMastery?.intervalHours))}`
                    : t("Salva no Caderno de Erros para revisar logo")}
                </span>
              </div>

              {isCorrect && (
                <p className="eltis-feedback-quick-summary" lang={getSupportLocale()}>
                  <PedagogicalText
                    text={supportT(item.explanationPt)}
                    animated
                    baseDelayMs={100}
                    stepDelayMs={135}
                  />
                </p>
              )}

              {item.part === "vocabulary" && (item.wordGlossPt || item.confusingPairsPt) && (
                <EltisVocabGlossaryCard item={item} selected={selected} compact />
              )}

              {!isCorrect && <EltisMicroRemediationCard item={item} />}

              <details
                key={`more-info-${item.id}`}
                className={isCorrect ? "eltis-more-info is-correct" : "eltis-more-info is-wrong"}
                open={!isCorrect}
              >
                <summary className="eltis-more-info-summary">
                  <span className="eltis-more-info-summary-main">
                    <BookOpenCheck size={16} aria-hidden="true" />
                    <span>{t("Mais informações")}</span>
                  </span>
                  <span className="eltis-more-info-summary-hint">
                    {t(isCorrect ? "Passo a passo, regra e contexto" : "Explicação completa do erro")}
                  </span>
                </summary>

                <div className="eltis-more-info-grid">
                  {!isCorrect && (
                    <section className="eltis-more-info-card is-wrong-analysis" aria-label={localizeAttribute("Por que sua resposta não funciona")}>
                      <h3 className="eltis-more-info-heading">
                        <AlertTriangle size={15} aria-hidden="true" />
                        <span>{t("Por que sua resposta não funciona")}</span>
                      </h3>
                      <div className="eltis-choice-compare">
                        <div className="eltis-choice-pill is-picked">
                          <span>{t("Você marcou")}</span>
                          <strong lang="en">{targetText(selected)}</strong>
                        </div>
                        <div className="eltis-choice-pill is-answer">
                          <span>{t("Resposta certa")}</span>
                          <strong lang="en">{targetText(item.answer)}</strong>
                        </div>
                      </div>
                      <p lang={getSupportLocale()}>
                        <PedagogicalText
                          text={supportT(buildWrongChoiceAnalysisPt(item, selected))}
                          animated
                          baseDelayMs={100}
                          stepDelayMs={130}
                          defaultTone="trap"
                        />
                      </p>
                      <div className="eltis-more-info-trap-callout" lang={getSupportLocale()}>
                        <strong>{t("Armadilha frequente no ELTiS:")}</strong>{" "}
                        <PedagogicalText
                          text={supportT(item.trapPt)}
                          animated={false}
                          defaultTone="trap"
                        />
                      </div>
                    </section>
                  )}

                  <section className="eltis-more-info-card is-solution" aria-label={localizeAttribute("Passo a passo da resolução")}>
                    <h3 className="eltis-more-info-heading">
                      <Compass size={15} aria-hidden="true" />
                      <span>{t("Passo a passo da resolução")}</span>
                    </h3>
                    <p lang={getSupportLocale()}>
                      <PedagogicalText
                        text={supportT(item.explanationPt)}
                        animated={!isCorrect}
                        baseDelayMs={200}
                        stepDelayMs={135}
                      />
                    </p>
                    <div className="eltis-feedback-evidence">
                      <span>{t("Pista-chave:")}</span>
                      <code lang="en" className="eltis-evidence-code">{targetText(item.evidenceCue)}</code>
                    </div>
                    <div className="eltis-more-info-strategy" lang={getSupportLocale()}>
                      <strong>
                        <Lightbulb size={14} aria-hidden="true" /> {t(strategyNudge.title)}
                      </strong>
                      <ol className="eltis-step-list">
                        <li>
                          <PedagogicalText text={supportT(strategyNudge.steps[0])} animated={false} maxHighlights={5} />
                        </li>
                        <li>
                          <PedagogicalText text={supportT(strategyNudge.steps[1])} animated={false} maxHighlights={5} />
                        </li>
                      </ol>
                    </div>
                    {isCorrect && (
                      <div className="eltis-more-info-trap-callout" lang={getSupportLocale()}>
                        <strong>{t("Pegadinha que você evitou:")}</strong>{" "}
                        <PedagogicalText text={supportT(item.trapPt)} animated={false} defaultTone="trap" />
                      </div>
                    )}
                    {(() => {
                      const otherNotes = item.distractorNotesPt
                        ? Object.entries(item.distractorNotesPt).filter(
                            ([opt, note]) => opt !== item.answer && opt !== selected && Boolean(note?.trim()),
                          )
                        : [];
                      if (otherNotes.length === 0) return null;
                      return (
                        <div className="eltis-other-distractors" lang={getSupportLocale()}>
                          <strong>{t("Por que as outras alternativas também não servem:")}</strong>
                          <ul>
                            {otherNotes.map(([opt, note]) => (
                              <li key={opt}>
                                <strong lang="en">{targetText(opt)}:</strong> {supportT(note)}
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })()}
                  </section>

                  <EltisVocabGlossaryCard item={item} selected={selected} />

                  <section className="eltis-more-info-card is-context" aria-label={localizeAttribute("Contexto completo")}>
                    <div className="eltis-more-info-context-head">
                      <h3 className="eltis-more-info-heading">
                        {item.transcript ? (
                          <Headphones size={15} aria-hidden="true" />
                        ) : (
                          <FileText size={15} aria-hidden="true" />
                        )}
                        <span>
                          {item.transcript
                            ? t("Contexto completo · Transcrição do áudio")
                            : item.passage
                              ? t("Contexto completo · Evidência no texto")
                              : t("Contexto completo · Frase correta")}
                        </span>
                      </h3>
                      {item.section === "Listening" && (
                        <button
                          type="button"
                          className="secondary-button eltis-inline-replay-btn"
                          onClick={handlePlayAudio}
                        >
                          {audioStatus === "playing" ? (
                            <>
                              <Pause size={14} aria-hidden="true" /> {t("Pausar áudio")}
                            </>
                          ) : (
                            <>
                              <Play size={14} aria-hidden="true" /> {t("Ouvir novamente")}
                            </>
                          )}
                        </button>
                      )}
                    </div>
                    {item.transcript ? (
                      <p className="eltis-context-excerpt" lang="en">
                        {renderTextWithEvidence(item.transcript, item.evidenceCue, true, showPassageSignals)}
                      </p>
                    ) : item.passage ? (
                      <p className="eltis-context-excerpt" lang="en">
                        {renderPassageExcerpt(item.passage, item.evidenceCue, showPassageSignals)}
                      </p>
                    ) : (
                      <p className="eltis-context-excerpt" lang="en">
                        {renderCompletedPromptSentence(item.prompt, item.answer) ?? (
                          <>
                            {targetText(item.prompt)}{" "}
                            <mark className="eltis-evidence-mark is-animated">{targetText(item.answer)}</mark>
                          </>
                        )}
                      </p>
                    )}
                  </section>

                  <div className="eltis-more-info-ask">
                    <div className="eltis-more-info-ask-copy" lang={getSupportLocale()}>
                      <strong>{t("Ainda ficou alguma dúvida?")}</strong>
                      <small>
                        {supportT(
                          isCorrect
                            ? `Peça para ${persona.article} ${persona.name} reforçar a regra ou criar outra questão parecida.`
                            : `Peça para ${persona.article} ${persona.name} explicar de outro jeito com exemplos extras.`,
                        )}
                      </small>
                    </div>
                    <button
                      type="button"
                      className="eltis-pinky-cta"
                      onClick={() =>
                        onAskProfessor(
                          isCorrect
                            ? `Acertei esta questão (${item.microSkill}): "${item.prompt}" com a resposta "${selected}". Pode reforçar a regra e dar outro exemplo parecido do ELTiS?`
                            : `Eu errei esta questão (${item.microSkill}): "${item.prompt}". Marquei "${selected}" e a correta era "${item.answer}". Não entendi bem por que minha resposta não funciona — pode me explicar passo a passo?`,
                          {
                            item,
                            selectedAnswer: selected,
                            wasCorrect: isCorrect,
                            explanationMode: isCorrect ? "full" : "why_missed",
                            source: "drill",
                            activityLabel: drillActivityLabel,
                          },
                        )
                      }
                    >
                      <Bot size={17} aria-hidden="true" />
                      <span>{t(askPinkyLabel)}</span>
                    </button>
                  </div>
                </div>
              </details>

              <div className="eltis-feedback-next">
                {(() => {
                  const partner = findTransferPartner(item.id, state, eltisCoachBank);
                  if (!partner) return null;
                  return (
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => insertTransferPartnerNext(partner)}
                    >
                      <Sparkles size={15} aria-hidden="true" /> {t("Praticar questão equivalente")}
                    </button>
                  );
                })()}
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() =>
                    onAskProfessor(
                      `Explica melhor essa questão (${item.microSkill}): "${item.prompt}" — eu marquei "${selected}" e a correta é "${item.answer}".`,
                      {
                        item,
                        selectedAnswer: selected,
                        wasCorrect: isCorrect,
                        explanationMode: isCorrect ? "full" : "why_missed",
                        source: "drill",
                        activityLabel: drillActivityLabel,
                      },
                    )
                  }
                >
                  <Bot size={16} aria-hidden="true" /> {t(askPinkyLabel)}
                </button>
                <button type="button" className="primary-button" onClick={advanceCurrent}>
                  {index + 1 >= queue.length ? t("Ver resumo do bloco") : t("Próxima questão")}
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
