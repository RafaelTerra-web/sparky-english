import type { EltisCoachItem, EltisCoachState, EltisDiagnosticAxis } from "./eltis-coach-types.ts";
import { computeProjectedProfile, countDueReviews } from "./eltis-coach-state.ts";

export type StudyPlanDuration = 15 | 30 | 45 | 60 | 90 | 120 | 150;

export const STUDY_PLAN_DURATIONS: readonly StudyPlanDuration[] = [15, 30, 45, 60, 90, 120, 150];
export const FEATURED_STUDY_PLAN_DURATIONS: readonly StudyPlanDuration[] = [30, 60, 90, 120, 150];

export type StudyPlanBlockId =
  | "foundation_lesson"
  | "spaced_review"
  | "grammar"
  | "reading_inference"
  | "listening"
  | "error_review";

export type StudyPlanBlock = {
  id: StudyPlanBlockId;
  titlePt: string;
  minutes: number;
  descriptionPt: string;
  cycleLabelPt: string;
  recommendedQuestions: number;
  breakAfterPt?: string;
  colorToken: string;
  actionAxis?: EltisDiagnosticAxis;
  actionKind: "optimal" | "axis" | "mistakes" | "lesson";
  recommendedTopicId?: string;
  recommendedVideoEpisodeId?: string;
};

export type DailyStudyPlan = {
  durationMinutes: StudyPlanDuration;
  durationLabelPt: string;
  daysUntilExam: number | null;
  focusSummaryPt: string;
  totalRecommendedQuestions: number;
  suggestedBreaksCount: number;
  blocks: StudyPlanBlock[];
};

const BLOCK_COLOR_TOKENS: Record<StudyPlanBlockId, string> = {
  foundation_lesson: "#ec4899",
  spaced_review: "#8b5cf6",
  grammar: "#3b82f6",
  reading_inference: "#14b8a6",
  listening: "#f59e0b",
  error_review: "#64748b",
};

const BLOCK_MINUTES_PER_QUESTION: Record<StudyPlanBlockId, number> = {
  foundation_lesson: 5.0,
  spaced_review: 1.8,
  grammar: 1.75,
  reading_inference: 2.2,
  listening: 2.0,
  error_review: 2.0,
};

type FoundationTopicNode = {
  id: string;
  titlePt: string;
  videoEpisodeId: string;
  prerequisites: string[];
  axes: EltisDiagnosticAxis[];
};

/**
 * Canonical foundation-to-ELTiS progression graph matching the 11 study topics & 8 foundation videos.
 * Ensures prerequisite English concepts (e.g. simple-past, reading-basics, directions) are taught
 * before advanced ELTiS topics (present-perfect-vs-past, grammar, evidence, math, dialogue, lectures).
 */
const FOUNDATION_TOPIC_GRAPH: readonly FoundationTopicNode[] = [
  {
    id: "simple-past",
    titlePt: "Simple Past na Prática",
    videoEpisodeId: "fn01-simple-past",
    prerequisites: [],
    axes: ["grammar"],
  },
  {
    id: "present-tenses",
    titlePt: "Simple Present vs. Present Continuous",
    videoEpisodeId: "fn02-simple-present-continuous",
    prerequisites: [],
    axes: ["grammar"],
  },
  {
    id: "reading-basics",
    titlePt: "Interpretação de Texto do Zero",
    videoEpisodeId: "fn05-interpretacao-texto-zero",
    prerequisites: [],
    axes: ["reading", "literal"],
  },
  {
    id: "directions",
    titlePt: "Listening do Básico ao ELTiS (Instruções)",
    videoEpisodeId: "fn08-listening-basico-eltis",
    prerequisites: [],
    axes: ["listening", "literal"],
  },
  {
    id: "vocab-fill-blanks",
    titlePt: "Vocabulário em Lacunas e Pares Confundíveis",
    videoEpisodeId: "fn07-vocabulario-contexto",
    prerequisites: [],
    axes: ["vocabulary", "reading"],
  },
  {
    id: "present-perfect-vs-past",
    titlePt: "Present Perfect vs. Simple Past",
    videoEpisodeId: "fn03-present-perfect-vs-past",
    prerequisites: ["simple-past"],
    axes: ["grammar"],
  },
  {
    id: "connectors",
    titlePt: "Conectivos e Relações entre Ideias",
    videoEpisodeId: "fn04-conectivos-ideias",
    prerequisites: ["simple-past"],
    axes: ["grammar", "reading"],
  },
  {
    id: "grammar",
    titlePt: "Tempos no Passado e Condicionais",
    videoEpisodeId: "fn06-passado-condicionais",
    prerequisites: ["simple-past", "present-perfect-vs-past"],
    axes: ["grammar"],
  },
  {
    id: "evidence",
    titlePt: "Vocabulário Acadêmico e Pistas de Contexto",
    videoEpisodeId: "fn07-vocabulario-contexto",
    prerequisites: ["reading-basics", "connectors"],
    axes: ["vocabulary", "inferential", "reading"],
  },
  {
    id: "math",
    titlePt: "Quantidades e Matemática Falada",
    videoEpisodeId: "ep02-listening-instrucoes-math",
    prerequisites: ["directions"],
    axes: ["listening"],
  },
  {
    id: "dialogue",
    titlePt: "Diálogos Escolares e Pedidos Indiretos",
    videoEpisodeId: "ep03-listening-dialogos-palestras",
    prerequisites: ["directions"],
    axes: ["listening", "inferential"],
  },
  {
    id: "lectures",
    titlePt: "Palestras Acadêmicas e Transições",
    videoEpisodeId: "ep06-tatica-prova-real",
    prerequisites: ["directions", "connectors"],
    axes: ["listening", "inferential"],
  },
];

export type RecommendedFoundationLesson = {
  topicId: string;
  videoEpisodeId: string;
  titlePt: string;
  videoWatched: boolean;
  topicCompleted: boolean;
  unlocksTitlePt?: string;
};

/**
 * Resolves the highest-priority unmastered foundation lesson respecting topic prerequisites
 * and watched foundation video progress. Returns null only when all foundation topics and videos are complete.
 */
export function findRecommendedFoundationLesson(
  state: EltisCoachState,
  priorityAxes: EltisDiagnosticAxis[],
): RecommendedFoundationLesson | null {
  const completedSet = new Set(state.completedTopics ?? []);
  const watchedSet = new Set(state.watchedVideos ?? []);
  const byId = new Map(FOUNDATION_TOPIC_GRAPH.map((node) => [node.id, node]));

  const isMastered = (node: FoundationTopicNode) =>
    completedSet.has(node.id) && watchedSet.has(node.videoEpisodeId);

  const resolveEarliestPrereq = (
    node: FoundationTopicNode,
    visited = new Set<string>(),
  ): { target: FoundationTopicNode; unlocksTitlePt?: string } | null => {
    if (visited.has(node.id)) return null;
    visited.add(node.id);
    for (const prereqId of node.prerequisites) {
      const prereq = byId.get(prereqId);
      if (prereq && !isMastered(prereq)) {
        const deeper = resolveEarliestPrereq(prereq, visited);
        return deeper ?? { target: prereq, unlocksTitlePt: node.titlePt };
      }
    }
    if (!isMastered(node)) {
      return { target: node };
    }
    return null;
  };

  // Prioritize topics aligned with the student's weakest diagnostic axes first
  for (const axis of priorityAxes) {
    const candidates = FOUNDATION_TOPIC_GRAPH.filter((node) => node.axes.includes(axis));
    for (const candidate of candidates) {
      const hit = resolveEarliestPrereq(candidate);
      if (hit) {
        return {
          topicId: hit.target.id,
          videoEpisodeId: hit.target.videoEpisodeId,
          titlePt: hit.target.titlePt,
          videoWatched: watchedSet.has(hit.target.videoEpisodeId),
          topicCompleted: completedSet.has(hit.target.id),
          unlocksTitlePt: hit.unlocksTitlePt,
        };
      }
    }
  }

  for (const node of FOUNDATION_TOPIC_GRAPH) {
    const hit = resolveEarliestPrereq(node);
    if (hit) {
      return {
        topicId: hit.target.id,
        videoEpisodeId: hit.target.videoEpisodeId,
        titlePt: hit.target.titlePt,
        videoWatched: watchedSet.has(hit.target.videoEpisodeId),
        topicCompleted: completedSet.has(hit.target.id),
        unlocksTitlePt: hit.unlocksTitlePt,
      };
    }
  }

  return null;
}

export function formatStudyDurationPt(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  if (hours === 0) return `${minutes} min`;
  if (rem === 0) return `${hours}h`;
  return `${hours}h${String(rem).padStart(2, "0")}`;
}

export type ErrorCategoryKey =
  | "grammar"
  | "inference"
  | "vocabulary"
  | "listening_processing"
  | "literal_detail"
  | "time_pressure"
  | "technical_audio";

export const MIN_UNSEEN_EVAL_SAMPLE = 5;
export const MIN_RETENTION_EVAL_SAMPLE = 3;

export type MetricConfidenceStatus = "empty" | "evaluating" | "ready";

export type RealPerformanceSummary = {
  unseenAccuracyPct: number | null;
  unseenCount: number;
  unseenStatus: MetricConfidenceStatus;
  minUnseenSample: number;
  retentionRatePct: number | null;
  reviewedCount: number;
  retentionStatus: MetricConfidenceStatus;
  minRetentionSample: number;
  availableUnseenItems: number;
  studyDaysCount: number;
  recentExamDelta: number | null;
  avgTimeRatio: number | null;
  dueReviewsCount: number;
  mistakesCount: number;
  totalEvaluatedItems: number;
  topErrorCategories: Array<{ key: ErrorCategoryKey; labelPt: string; count: number }>;
};

const ERROR_CATEGORY_LABELS: Record<ErrorCategoryKey, string> = {
  grammar: "Confusão gramatical",
  inference: "Dificuldade de inferência e entrelinhas",
  vocabulary: "Lacuna de vocabulário acadêmico",
  listening_processing: "Processamento auditivo (Listening)",
  literal_detail: "Detalhe literal / leitura atenta",
  time_pressure: "Ritmo e gestão de tempo",
  technical_audio: "Falha técnica de áudio (não linguística)",
};

export function computeDaysUntilExam(nextExamDate?: string, now = new Date()): number | null {
  if (!nextExamDate || !/^\d{4}-\d{2}-\d{2}$/.test(nextExamDate.trim())) return null;
  const target = Date.parse(`${nextExamDate.trim()}T12:00:00Z`);
  if (!Number.isFinite(target)) return null;
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
  const diffDays = Math.round((target - todayUtc) / 86_400_000);
  return Math.max(0, diffDays);
}

/**
 * Generates an adaptive daily study plan for 15, 30, 45, 60, 90, 120, or 150 minutes (default 2h30).
 *
 * Baseline 150-minute (2h30) cognitive distribution across 3 cycles:
 * - 25 min Revisão espaçada (Ciclo 1 · Aquecimento de recuperação ativa)
 * - 35 min Gramática contextualizada (Ciclo 1 · Base gramatical + armadilhas PT-BR; pausa sugerida de 5 min)
 * - 40 min Reading e inferência (Ciclo 2 · Leitura profunda, tabelas e entrelinhas; pausa sugerida de 5 min)
 * - 35 min Listening acadêmico (Ciclo 3 · Instruções, matemática, diálogos e palestras)
 * - 15 min Revisão de erros & Transferência (Ciclo 3 · Fechamento ativo com questões equivalentes inéditas)
 *
 * Baseline 60-minute distribution: 10 / 15 / 15 / 15 / 5.
 * Dynamically rebalances when real diagnostic weakness, due reviews, or mistakes exist,
 * guaranteeing that block minutes sum strictly to `durationMinutes` with >= 1 min per block.
 */
export function buildDailyStudyPlan(
  state: EltisCoachState,
  items: EltisCoachItem[],
  durationMinutes: StudyPlanDuration = 150,
  now = new Date(),
): DailyStudyPlan {
  const projected = computeProjectedProfile(state, items);
  const daysUntilExam = computeDaysUntilExam(state.baseline.nextExamDate, now);
  const dueReviews = countDueReviews(state, now);
  const mistakes = state.mistakeQueue.length;
  const includeBreaks = durationMinutes >= 90;
  const foundationLesson = findRecommendedFoundationLesson(state, projected.priorityAxes);

  // Extended plans (>= 90 min) follow the 2h30 cognitive architecture.
  // Short plans (<= 60 min) follow the compact 60-min architecture.
  // When an unmastered foundation lesson/video exists, include `"foundation_lesson"` FIRST
  // so the student learns English concepts before timed ELTiS practice.
  const weights: Record<StudyPlanBlockId, number> = foundationLesson
    ? durationMinutes >= 90
      ? {
          foundation_lesson: 20,
          spaced_review: 20,
          grammar: 30,
          reading_inference: 35,
          listening: 30,
          error_review: 15,
        }
      : {
          foundation_lesson: 10,
          spaced_review: 8,
          grammar: 13,
          reading_inference: 13,
          listening: 11,
          error_review: 5,
        }
    : durationMinutes >= 90
      ? {
          foundation_lesson: 0,
          spaced_review: 25,
          grammar: 35,
          reading_inference: 40,
          listening: 35,
          error_review: 15,
        }
      : {
          foundation_lesson: 0,
          spaced_review: 10,
          grammar: 15,
          reading_inference: 15,
          listening: 15,
          error_review: 5,
        };

  const boostScale = durationMinutes >= 90 ? 1.5 : 1;

  // Gap-proportional active practice reallocation toward targetScore
  const targetScore = state.baseline.targetScore ?? 704;
  const grammarGap = Math.max(0, targetScore - projected.axes.grammar.projected);
  const readingGap = Math.max(
    0,
    targetScore -
      Math.min(
        projected.axes.reading.projected,
        projected.axes.inferential.projected,
        projected.axes.vocabulary.projected,
      ),
  );
  const listeningGap = Math.max(0, targetScore - projected.axes.listening.projected);
  const totalGap = grammarGap + readingGap + listeningGap;

  if (totalGap > 0) {
    const activeBudget = weights.grammar + weights.reading_inference + weights.listening;
    const gShare = grammarGap + 15;
    const rShare = readingGap + 15;
    const lShare = listeningGap + 15;
    const shareSum = gShare + rShare + lShare;
    weights.grammar = Math.max(4, Math.round((activeBudget * gShare) / shareSum));
    weights.reading_inference = Math.max(4, Math.round((activeBudget * rShare) / shareSum));
    weights.listening = Math.max(4, activeBudget - weights.grammar - weights.reading_inference);
  }

  // Countdown-aware pacing for exam eve / final stretch
  if (daysUntilExam !== null && daysUntilExam <= 1) {
    weights.error_review += Math.round(6 * boostScale);
    weights.spaced_review += Math.round(5 * boostScale);
  } else if (daysUntilExam !== null && daysUntilExam <= 14) {
    weights.error_review += Math.round(5 * boostScale);
    weights.listening += Math.round(3 * boostScale);
  }

  if (mistakes >= 4) weights.error_review += Math.round(4 * boostScale);
  if (dueReviews >= 4) weights.spaced_review += Math.round(3 * boostScale);

  const rawOrder: StudyPlanBlockId[] = foundationLesson
    ? [
        "foundation_lesson",
        "spaced_review",
        "grammar",
        "reading_inference",
        "listening",
        "error_review",
      ]
    : [
        "spaced_review",
        "grammar",
        "reading_inference",
        "listening",
        "error_review",
      ];

  const totalWeight = rawOrder.reduce((sum, id) => sum + weights[id], 0);

  // Largest-remainder proportional allocation summing strictly to durationMinutes
  const minutesMap: Record<StudyPlanBlockId, number> = {
    foundation_lesson: 0,
    spaced_review: 0,
    grammar: 0,
    reading_inference: 0,
    listening: 0,
    error_review: 0,
  };
  const fractions: Array<{ id: StudyPlanBlockId; frac: number }> = [];

  for (const id of rawOrder) {
    const exact = (durationMinutes * weights[id]) / totalWeight;
    const whole = Math.floor(exact);
    minutesMap[id] = whole;
    fractions.push({ id, frac: exact - whole });
  }

  let allocated = rawOrder.reduce((sum, id) => sum + minutesMap[id], 0);
  fractions.sort((a, b) => b.frac - a.frac);
  let idx = 0;
  while (allocated < durationMinutes) {
    minutesMap[fractions[idx % fractions.length].id] += 1;
    allocated += 1;
    idx += 1;
  }

  // Enforce >= 1 minute per active block while preserving exact total
  for (const id of rawOrder) {
    if (minutesMap[id] < 1) {
      const donor = [...rawOrder].sort((a, b) => minutesMap[b] - minutesMap[a])[0];
      minutesMap[id] += 1;
      minutesMap[donor] -= 1;
    }
  }

  const estimateQuestions = (id: StudyPlanBlockId, mins: number) => {
    if (id === "foundation_lesson") {
      return Math.max(1, Math.min(4, Math.round(mins / BLOCK_MINUTES_PER_QUESTION[id]) || 1));
    }
    return Math.max(id === "error_review" ? 1 : 2, Math.round(mins / BLOCK_MINUTES_PER_QUESTION[id]));
  };

  const blocks: StudyPlanBlock[] = [
    ...(foundationLesson
      ? [
          {
            id: "foundation_lesson" as const,
            titlePt: "Aula de inglês (vídeo + prática)",
            minutes: minutesMap.foundation_lesson,
            descriptionPt: foundationLesson.unlocksTitlePt
              ? `Comece por "${foundationLesson.titlePt}" para destravar "${foundationLesson.unlocksTitlePt}".`
              : !foundationLesson.videoWatched
                ? `Assista à aula "${foundationLesson.titlePt}" e resolva os exercícios guiados.`
                : `Conclua a aula "${foundationLesson.titlePt}" com exemplos em áudio e prática inicial.`,
            cycleLabelPt: "Ciclo 1 · Base",
            recommendedQuestions: estimateQuestions("foundation_lesson", minutesMap.foundation_lesson),
            colorToken: BLOCK_COLOR_TOKENS.foundation_lesson,
            actionKind: "lesson" as const,
            recommendedTopicId: foundationLesson.topicId,
            recommendedVideoEpisodeId: foundationLesson.videoEpisodeId,
          },
        ]
      : []),
    {
      id: "spaced_review",
      titlePt: "Revisão espaçada",
      minutes: minutesMap.spaced_review,
      descriptionPt:
        dueReviews > 0
          ? `${dueReviews} ${dueReviews === 1 ? "questão pendente" : "questões pendentes"} para reforçar a memória.`
          : "Aquecimento rápido para fixar regras e padrões já vistos.",
      cycleLabelPt: "Ciclo 1 · Revisão",
      recommendedQuestions: estimateQuestions("spaced_review", minutesMap.spaced_review),
      colorToken: BLOCK_COLOR_TOKENS.spaced_review,
      actionKind: "optimal",
    },
    {
      id: "grammar",
      titlePt: "Gramática contextualizada",
      minutes: minutesMap.grammar,
      descriptionPt:
        "Estruturas mais cobradas no ELTiS e erros comuns de quem fala português.",
      cycleLabelPt: "Ciclo 1 · Gramática",
      recommendedQuestions: estimateQuestions("grammar", minutesMap.grammar),
      ...(includeBreaks
        ? {
            breakAfterPt: "Pausa de 5 min · hidratação e descanso visual",
          }
        : {}),
      colorToken: BLOCK_COLOR_TOKENS.grammar,
      actionAxis: "grammar",
      actionKind: "axis",
    },
    {
      id: "reading_inference",
      titlePt: "Reading e inferência",
      minutes: minutesMap.reading_inference,
      descriptionPt:
        "Textos acadêmicos, leitura de tabelas e compreensão nas entrelinhas.",
      cycleLabelPt: "Ciclo 2 · Leitura",
      recommendedQuestions: estimateQuestions("reading_inference", minutesMap.reading_inference),
      ...(includeBreaks
        ? {
            breakAfterPt: "Pausa de 5 min · descanse antes do Listening",
          }
        : {}),
      colorToken: BLOCK_COLOR_TOKENS.reading_inference,
      actionAxis: "inferential",
      actionKind: "axis",
    },
    {
      id: "listening",
      titlePt: "Listening acadêmico",
      minutes: minutesMap.listening,
      descriptionPt:
        "Instruções escolares, matemática falada, diálogos e palestras curtas.",
      cycleLabelPt: "Ciclo 3 · Áudio",
      recommendedQuestions: estimateQuestions("listening", minutesMap.listening),
      colorToken: BLOCK_COLOR_TOKENS.listening,
      actionAxis: "listening",
      actionKind: "axis",
    },
    {
      id: "error_review",
      titlePt: "Revisão de erros e prática final",
      minutes: minutesMap.error_review,
      descriptionPt:
        mistakes > 0
          ? `Revise ${mistakes} ${mistakes === 1 ? "erro recente" : "erros recentes"} e teste uma questão equivalente inédita.`
          : "Questões inéditas para confirmar se o conteúdo ficou firme.",
      cycleLabelPt: "Ciclo 3 · Fechamento",
      recommendedQuestions: estimateQuestions("error_review", minutesMap.error_review),
      colorToken: BLOCK_COLOR_TOKENS.error_review,
      actionKind: mistakes > 0 ? "mistakes" : "optimal",
    },
  ];

  const durationLabelPt = formatStudyDurationPt(durationMinutes);
  const totalRecommendedQuestions = blocks.reduce((sum, b) => sum + b.recommendedQuestions, 0);
  const suggestedBreaksCount = blocks.filter((b) => Boolean(b.breakAfterPt)).length;

  const focusSummaryPt =
    daysUntilExam !== null && daysUntilExam <= 1
      ? "Véspera de prova: sessão leve para revisar erros sem cansar."
      : daysUntilExam !== null && daysUntilExam <= 14
        ? `Reta final (${daysUntilExam} ${daysUntilExam === 1 ? "dia" : "dias"}): foco em simulados, ritmo e revisão de erros.`
        : daysUntilExam !== null
          ? `Faltam ${daysUntilExam} dias para a prova: combine o treino diário com 1 simulado por semana.`
          : suggestedBreaksCount > 0
            ? `3 sessões de estudo com ${suggestedBreaksCount} pausas programadas.`
            : "Sessão direta focada nas suas maiores prioridades de hoje.";

  return {
    durationMinutes,
    durationLabelPt,
    daysUntilExam,
    focusSummaryPt,
    totalRecommendedQuestions,
    suggestedBreaksCount,
    blocks,
  };
}

/**
 * Computes honest, non-vanity performance metrics from real drill & exam evidence.
 */
export function computeRealPerformanceSummary(
  state: EltisCoachState,
  items: EltisCoachItem[],
  now = new Date(),
): RealPerformanceSummary {
  const itemById = new Map(items.map((item) => [item.id, item]));
  let unseenTotal = 0;
  let unseenCorrect = 0;
  let reviewedTotal = 0;
  let reviewedCorrect = 0;
  let timeRatioSum = 0;
  let timeRatioCount = 0;

  const errorCounts: Record<ErrorCategoryKey, number> = {
    grammar: 0,
    inference: 0,
    vocabulary: 0,
    listening_processing: 0,
    literal_detail: 0,
    time_pressure: 0,
    technical_audio: 0,
  };

  for (const [id, m] of Object.entries(state.drillMastery)) {
    const item = itemById.get(id);
    if (!item || m.attempts <= 0) continue;

    if (m.attempts === 1) {
      unseenTotal += 1;
      if (m.lastCorrect) unseenCorrect += 1;
    } else {
      reviewedTotal += 1;
      if (m.lastCorrect) reviewedCorrect += 1;
    }

    if (m.avgTimeSec > 0 && item.targetSec > 0) {
      timeRatioSum += m.avgTimeSec / item.targetSec;
      timeRatioCount += 1;
      if (m.avgTimeSec > item.targetSec * 1.35) {
        errorCounts.time_pressure += 1;
      }
    }

    const misses = Math.max(0, m.attempts - m.correct);
    if (misses > 0) {
      if (item.axes.includes("grammar")) errorCounts.grammar += misses;
      if (item.axes.includes("inferential")) errorCounts.inference += misses;
      if (item.axes.includes("vocabulary")) errorCounts.vocabulary += misses;
      if (item.section === "Listening") errorCounts.listening_processing += misses;
      if (item.axes.includes("literal")) errorCounts.literal_detail += misses;
    }
  }

  for (const exam of state.examHistory) {
    const failedSet = new Set(exam.technicalFailures ?? []);
    errorCounts.technical_audio += failedSet.size;
    for (const ans of exam.answers) {
      if (failedSet.has(ans.itemId)) continue;
      const item = itemById.get(ans.itemId);
      if (!item) continue;
      // Exam items not previously seen in drills count toward unseen transfer accuracy
      if (!state.drillMastery[ans.itemId]) {
        unseenTotal += 1;
        if (ans.correct) unseenCorrect += 1;
      }
      if (!ans.correct) {
        if (item.axes.includes("grammar")) errorCounts.grammar += 1;
        if (item.axes.includes("inferential")) errorCounts.inference += 1;
        if (item.axes.includes("vocabulary")) errorCounts.vocabulary += 1;
        if (item.section === "Listening") errorCounts.listening_processing += 1;
        if (item.axes.includes("literal")) errorCounts.literal_detail += 1;
      }
    }
  }

  const topErrorCategories = (Object.entries(errorCounts) as Array<[ErrorCategoryKey, number]>)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([key, count]) => ({
      key,
      labelPt: ERROR_CATEGORY_LABELS[key],
      count,
    }));

  const unseenStatus: MetricConfidenceStatus =
    unseenTotal === 0
      ? "empty"
      : unseenTotal < MIN_UNSEEN_EVAL_SAMPLE
        ? "evaluating"
        : "ready";

  const retentionStatus: MetricConfidenceStatus =
    reviewedTotal === 0
      ? "empty"
      : reviewedTotal < MIN_RETENTION_EVAL_SAMPLE
        ? "evaluating"
        : "ready";

  const studyDayKeys = new Set<string>();
  for (const m of Object.values(state.drillMastery)) {
    if (m.attempts > 0 && typeof m.updatedAt === "string" && m.updatedAt.length >= 10) {
      studyDayKeys.add(m.updatedAt.slice(0, 10));
    }
  }
  for (const exam of state.examHistory) {
    if (typeof exam.completedAt === "string" && exam.completedAt.length >= 10) {
      studyDayKeys.add(exam.completedAt.slice(0, 10));
    }
  }
  if (state.dailyAnswered > 0 && state.dailyDay) {
    studyDayKeys.add(state.dailyDay);
  }

  const seenItemIds = new Set<string>(Object.keys(state.drillMastery));
  for (const exam of state.examHistory) {
    for (const ans of exam.answers) {
      seenItemIds.add(ans.itemId);
    }
  }
  const availableUnseenItems = items.reduce(
    (acc, item) => (seenItemIds.has(item.id) ? acc : acc + 1),
    0,
  );

  let recentExamDelta: number | null = null;
  if (state.examHistory.length >= 2) {
    const latest = state.examHistory[state.examHistory.length - 1];
    const previous = state.examHistory[state.examHistory.length - 2];
    recentExamDelta = latest.estimatedScore - previous.estimatedScore;
  } else if (state.examHistory.length === 1 && state.baseline.hasOfficialReport) {
    recentExamDelta = state.examHistory[0].estimatedScore - state.baseline.overall;
  }

  return {
    unseenAccuracyPct: unseenTotal > 0 ? Math.round((unseenCorrect / unseenTotal) * 100) : null,
    unseenCount: unseenTotal,
    unseenStatus,
    minUnseenSample: MIN_UNSEEN_EVAL_SAMPLE,
    retentionRatePct: reviewedTotal > 0 ? Math.round((reviewedCorrect / reviewedTotal) * 100) : null,
    reviewedCount: reviewedTotal,
    retentionStatus,
    minRetentionSample: MIN_RETENTION_EVAL_SAMPLE,
    availableUnseenItems,
    studyDaysCount: studyDayKeys.size,
    recentExamDelta,
    avgTimeRatio: timeRatioCount > 0 ? Number((timeRatioSum / timeRatioCount).toFixed(2)) : null,
    dueReviewsCount: countDueReviews(state, now),
    mistakesCount: state.mistakeQueue.length,
    totalEvaluatedItems: unseenTotal + reviewedTotal,
    topErrorCategories,
  };
}

/**
 * Finds an unseen (or least-practiced) transfer partner for an item sharing `transferPairId`,
 * enabling verification of real understanding in a new context instead of memorization.
 */
export function findTransferPartner(
  itemId: string,
  state: EltisCoachState,
  items: EltisCoachItem[],
): EltisCoachItem | null {
  const current = items.find((i) => i.id === itemId);
  if (!current?.transferPairId) return null;
  const partners = items.filter(
    (i) => i.id !== itemId && i.transferPairId === current.transferPairId,
  );
  if (partners.length === 0) return null;
  const unseen = partners.find((p) => !state.drillMastery[p.id]);
  if (unseen) return unseen;
  return [...partners].sort(
    (a, b) => (state.drillMastery[a.id]?.attempts ?? 0) - (state.drillMastery[b.id]?.attempts ?? 0),
  )[0];
}
