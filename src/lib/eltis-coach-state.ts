import type {
  EltisActiveExam,
  EltisAxisEvaluation,
  EltisCoachItem,
  EltisCoachPart,
  EltisCoachState,
  EltisDataTable,
  EltisDiagnosticAxis,
  EltisDifficulty,
  EltisDrillLevelMode,
  EltisExamMode,
  EltisExamRecord,
  EltisLevelBand,
  EltisOfficialBaseline,
  EltisProfessorPrefs,
  EltisStartupPref,
} from "./eltis-coach-types.ts";
import { getCanonicalMicroSkillMeta } from "./eltis-taxonomy.ts";
import { ELTIS_PENDING_REGEN_AUDIO_IDS } from "./eltis-voice-policy.ts";

export const ELTIS_AXES: EltisDiagnosticAxis[] = [
  "grammar",
  "inferential",
  "reading",
  "vocabulary",
  "listening",
  "literal",
];

export const ELTIS_AXIS_META: Record<
  EltisDiagnosticAxis,
  { labelPt: string; labelEn: string; shortPt: string; targetTipPt: string }
> = {
  grammar: {
    labelPt: "Gramática",
    labelEn: "Grammar",
    shortPt: "Gramática",
    targetTipPt: "Concordância, tempos verbais e conectores que mais derrubam pontos na prova.",
  },
  inferential: {
    labelPt: "Leitura nas entrelinhas",
    labelEn: "Inferential Comprehension",
    shortPt: "Entrelinhas",
    targetTipPt: "Entender intenções, tom e consequências que o texto sugere sem dizer diretamente.",
  },
  reading: {
    labelPt: "Leitura de textos",
    labelEn: "Reading",
    shortPt: "Leitura",
    targetTipPt: "Textos escolares de Ciências, História e Literatura com tabelas e ideias principais.",
  },
  vocabulary: {
    labelPt: "Vocabulário em contexto",
    labelEn: "Vocabulary",
    shortPt: "Vocabulário",
    targetTipPt: "Descobrir o sentido de palavras acadêmicas pelo contexto, sem dicionário.",
  },
  listening: {
    labelPt: "Compreensão de áudio",
    labelEn: "Listening",
    shortPt: "Áudio",
    targetTipPt: "Instruções em sala, problemas de matemática falados, diálogos e pequenas aulas.",
  },
  literal: {
    labelPt: "Detalhes diretos",
    labelEn: "Literal Comprehension",
    shortPt: "Detalhes",
    targetTipPt: "Localizar prazos, regras, exceções e sequência exata de fatos.",
  },
};

export const ELTIS_BANK_VERSION = "eltis-bank-v3-2026-12" as const;

export const DEFAULT_ELTIS_BASELINE: EltisOfficialBaseline = {
  studentName: "",
  organization: "",
  testDate: "",
  nextExamDate: "",
  hasOfficialReport: false,
  targetLevel: 4,
  targetScore: 670,
  overall: 606,
  skills: {
    listening: 606,
    reading: 606,
    vocabulary: 606,
    grammar: 606,
    literal: 606,
    inferential: 606,
  },
};

export const DEFAULT_PROFESSOR_PREFS: EltisProfessorPrefs = {
  autoSpeak: true,
  voiceRate: 1.0,
  ttsTier: "fast",
};

export const ELTIS_LEVEL_BANDS: EltisLevelBand[] = [
  {
    level: 1,
    min: 500,
    max: 569,
    labelPt: "Nível 1 · Inicial",
    summaryPt: "Compreende palavras simples, instruções diretas com apoio visual e frases curtas.",
    criteriaEn: "Understands simple words, basic directions, and familiar topic keywords with support.",
  },
  {
    level: 2,
    min: 570,
    max: 605,
    labelPt: "Nível 2 · Em desenvolvimento",
    summaryPt: "Reconhece frases frequentes, ideias principais simples e instruções claras de aula.",
    criteriaEn: "Recognizes high-frequency phrases and main ideas when delivery is clear and predictable.",
  },
  {
    level: 3,
    min: 606,
    max: 669,
    labelPt: "Nível 3 · Intermediário escolar",
    summaryPt: "Entende discussões claras e textos simples, mas ainda oscila em gramática complexa e inferências.",
    criteriaEn: "Understands multi-step directions and main ideas; complex grammar and nuance cause gaps.",
  },
  {
    level: 4,
    min: 670,
    max: 703,
    labelPt: "Nível 4 · Proficiência acadêmica",
    summaryPt: "Acompanha linhas de argumento, explicações conceituais e textos escolares completos.",
    criteriaEn: "Follows lines of argument, detailed instructions, and grade-level conceptual explanations.",
  },
  {
    level: 5,
    min: 704,
    max: 800,
    labelPt: "Nível 5 · Domínio pleno",
    summaryPt: "Domina vocabulário acadêmico complexo, nuances de tom, gramática avançada e significados implícitos.",
    criteriaEn: "Understands nuanced instructional dialogue, complex syntax, and implicit literary/informational meanings.",
  },
];

export function levelForScore(score: number): 1 | 2 | 3 | 4 | 5 {
  if (score >= 704) return 5;
  if (score >= 670) return 4;
  if (score >= 606) return 3;
  if (score >= 570) return 2;
  return 1;
}

export function bandForScore(score: number): EltisLevelBand {
  const level = levelForScore(score);
  return ELTIS_LEVEL_BANDS.find((band) => band.level === level) ?? ELTIS_LEVEL_BANDS[2];
}

export function estimateScaledScore(correct: number, total: number, avgDifficulty = 4.2): number {
  if (total <= 0) return 500;
  const ratio = Math.max(0, Math.min(1, correct / total));
  const diffBonus = (avgDifficulty - 4) * 6;
  let base: number;
  if (ratio <= 0.35) {
    base = 500 + (ratio / 0.35) * 69;
  } else if (ratio <= 0.5) {
    base = 570 + ((ratio - 0.35) / 0.15) * 35;
  } else if (ratio <= 0.71) {
    base = 606 + ((ratio - 0.5) / 0.21) * 63;
  } else if (ratio <= 0.83) {
    base = 670 + ((ratio - 0.71) / 0.12) * 33;
  } else {
    base = 704 + ((ratio - 0.83) / 0.17) * 90;
  }
  return Math.max(500, Math.min(800, Math.round(base + diffBonus * ratio)));
}

export function localStudyDay(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function blankEltisCoachState(today = localStudyDay()): EltisCoachState {
  return {
    version: 1,
    onboardingCompleted: false,
    baseline: {
      ...DEFAULT_ELTIS_BASELINE,
      skills: { ...DEFAULT_ELTIS_BASELINE.skills },
    },
    dailyGoalQuestions: 15,
    dailyDay: today,
    dailyAnswered: 0,
    planDuration: 150,
    completedPlanBlocksDay: today,
    completedPlanBlocks: [],
    drillMastery: {},
    mistakeQueue: [],
    examHistory: [],
    activeExam: null,
    professorPrefs: { ...DEFAULT_PROFESSOR_PREFS },
    watchedVideos: [],
    completedTopics: [],
  };
}

const VALID_AXES = new Set<EltisDiagnosticAxis>(ELTIS_AXES);
const clampScore = (v: unknown, fallback: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.max(500, Math.min(800, Math.round(v))) : fallback;

export function normalizeEltisCoachState(raw: unknown, today = localStudyDay()): EltisCoachState {
  const blank = blankEltisCoachState(today);
  if (!raw || typeof raw !== "object" || (raw as EltisCoachState).version !== 1) return blank;
  const input = raw as Partial<EltisCoachState>;
  const rawBase = input.baseline;
  const baseline: EltisOfficialBaseline =
    rawBase && typeof rawBase === "object"
      ? {
          studentName: typeof rawBase.studentName === "string" ? rawBase.studentName.trim().slice(0, 80) : blank.baseline.studentName,
          organization: typeof rawBase.organization === "string" ? rawBase.organization.trim().slice(0, 80) : blank.baseline.organization,
          testDate: typeof rawBase.testDate === "string" ? rawBase.testDate.slice(0, 20) : blank.baseline.testDate,
          nextExamDate: typeof rawBase.nextExamDate === "string" ? rawBase.nextExamDate.slice(0, 20) : "",
          hasOfficialReport: rawBase.hasOfficialReport === true || Boolean(typeof rawBase.testDate === "string" && rawBase.testDate.trim()),
          targetLevel: rawBase.targetLevel === 5 ? 5 : 4,
          targetScore: rawBase.targetLevel === 5 ? 704 : 670,
          overall: clampScore(rawBase.overall, blank.baseline.overall),
          skills: {
            listening: clampScore(rawBase.skills?.listening, blank.baseline.skills.listening),
            reading: clampScore(rawBase.skills?.reading, blank.baseline.skills.reading),
            vocabulary: clampScore(rawBase.skills?.vocabulary, blank.baseline.skills.vocabulary),
            grammar: clampScore(rawBase.skills?.grammar, blank.baseline.skills.grammar),
            literal: clampScore(rawBase.skills?.literal, blank.baseline.skills.literal),
            inferential: clampScore(rawBase.skills?.inferential, blank.baseline.skills.inferential),
          },
        }
      : blank.baseline;

  const drillMastery: EltisCoachState["drillMastery"] = {};
  if (input.drillMastery && typeof input.drillMastery === "object") {
    for (const [id, m] of Object.entries(input.drillMastery)) {
      if (
        typeof id === "string" &&
        m &&
        typeof m === "object" &&
        typeof m.attempts === "number" &&
        typeof m.correct === "number" &&
        typeof m.streak === "number" &&
        typeof m.lastAnswer === "string" &&
        typeof m.lastCorrect === "boolean"
      ) {
        const updatedAt = typeof m.updatedAt === "string" ? m.updatedAt : new Date().toISOString();
        const safeAttempts = Math.max(0, Math.min(500, Math.round(m.attempts)));
        const safeCorrect = Math.max(0, Math.min(safeAttempts, Math.round(m.correct)));
        drillMastery[id] = {
          attempts: safeAttempts,
          correct: safeCorrect,
          streak: Math.max(0, Math.min(100, Math.round(m.streak))),
          lastAnswer: m.lastAnswer.slice(0, 300),
          lastCorrect: m.lastCorrect,
          ...(typeof m.firstAttemptCorrect === "boolean" ? { firstAttemptCorrect: m.firstAttemptCorrect } : {}),
          updatedAt,
          intervalHours: typeof m.intervalHours === "number" && Number.isFinite(m.intervalHours) ? Math.max(0, Math.min(720, m.intervalHours)) : m.lastCorrect ? 24 : 0,
          nextReviewAt: typeof m.nextReviewAt === "string" && Number.isFinite(Date.parse(m.nextReviewAt)) ? m.nextReviewAt : updatedAt,
          avgTimeSec: typeof m.avgTimeSec === "number" && Number.isFinite(m.avgTimeSec) ? Math.max(0, Math.min(600, Math.round(m.avgTimeSec))) : 0,
        };
      }
    }
  }

  const mistakeQueue = Array.isArray(input.mistakeQueue)
    ? Array.from(new Set(input.mistakeQueue.filter((id): id is string => typeof id === "string"))).slice(0, 100)
    : [];

  const examHistory: EltisExamRecord[] = Array.isArray(input.examHistory)
    ? input.examHistory
        .filter(
          (rec): rec is EltisExamRecord =>
            Boolean(
              rec &&
                typeof rec.id === "string" &&
                (rec.mode === "full-50" || rec.mode === "sprint-24") &&
                typeof rec.total === "number" &&
                typeof rec.correct === "number" &&
                typeof rec.estimatedScore === "number" &&
                Array.isArray(rec.answers),
            ),
        )
        .slice(-20)
    : [];

  let activeExam: EltisActiveExam | null = null;
  if (
    input.activeExam &&
    typeof input.activeExam === "object" &&
    typeof input.activeExam.id === "string" &&
    (input.activeExam.mode === "full-50" || input.activeExam.mode === "sprint-24") &&
    Array.isArray(input.activeExam.itemIds) &&
    input.activeExam.itemIds.length > 0 &&
    typeof input.activeExam.index === "number"
  ) {
    activeExam = {
      id: input.activeExam.id,
      mode: input.activeExam.mode,
      seed: typeof input.activeExam.seed === "string" ? input.activeExam.seed.slice(0, 80) : undefined,
      bankVersion: typeof input.activeExam.bankVersion === "string" ? input.activeExam.bankVersion.slice(0, 60) : undefined,
      itemIds: input.activeExam.itemIds.filter((id): id is string => typeof id === "string"),
      index: Math.max(0, Math.min(input.activeExam.itemIds.length - 1, Math.round(input.activeExam.index))),
      answers: input.activeExam.answers && typeof input.activeExam.answers === "object" ? input.activeExam.answers : {},
      eliminated: input.activeExam.eliminated && typeof input.activeExam.eliminated === "object" ? input.activeExam.eliminated : {},
      playCounts: input.activeExam.playCounts && typeof input.activeExam.playCounts === "object" ? input.activeExam.playCounts : {},
      itemTimings:
        input.activeExam.itemTimings && typeof input.activeExam.itemTimings === "object"
          ? Object.fromEntries(
              Object.entries(input.activeExam.itemTimings)
                .filter(([id, sec]) => typeof id === "string" && typeof sec === "number" && Number.isFinite(sec) && sec >= 0)
                .map(([id, sec]) => [id, Math.min(3600, Math.round(sec))]),
            )
          : undefined,
      technicalFailures: Array.isArray(input.activeExam.technicalFailures)
        ? Array.from(new Set(input.activeExam.technicalFailures.filter((id): id is string => typeof id === "string")))
        : [],
      startedAt: typeof input.activeExam.startedAt === "number" ? input.activeExam.startedAt : Date.now(),
      elapsedSec: typeof input.activeExam.elapsedSec === "number" ? Math.max(0, Math.round(input.activeExam.elapsedSec)) : 0,
    };
  }

  const rawPrefs = input.professorPrefs;
  // Security: intentionally ignore and strip any legacy `customGeminiKey` field from stored prefs.
  const professorPrefs: EltisProfessorPrefs =
    rawPrefs && typeof rawPrefs === "object"
      ? {
          autoSpeak: rawPrefs.autoSpeak !== false,
          voiceRate:
            typeof rawPrefs.voiceRate === "number" && Number.isFinite(rawPrefs.voiceRate)
              ? Math.max(0.8, Math.min(1.35, Number(rawPrefs.voiceRate.toFixed(2))))
              : DEFAULT_PROFESSOR_PREFS.voiceRate,
          ttsTier: rawPrefs.ttsTier === "expressive" ? "expressive" : "fast",
        }
      : { ...DEFAULT_PROFESSOR_PREFS };

  const sameDay = input.dailyDay === today;
  const dailyAnswered =
    sameDay && typeof input.dailyAnswered === "number"
      ? Math.max(0, Math.min(500, Math.round(input.dailyAnswered)))
      : 0;
  const hasPriorActivity =
    Object.keys(drillMastery).length > 0 || examHistory.length > 0 || dailyAnswered > 0;
  const watchedVideos = Array.isArray(input.watchedVideos)
    ? Array.from(new Set(input.watchedVideos.filter((id): id is string => typeof id === "string"))).slice(0, 40)
    : [];
  const completedTopics = Array.isArray(input.completedTopics)
    ? Array.from(
        new Set(
          input.completedTopics.filter((id): id is string => typeof id === "string" && id.trim().length > 0),
        ),
      ).slice(0, 40)
    : [];
  const VALID_PLAN_DURATIONS = new Set([15, 30, 45, 60, 90, 120, 150]);
  const planDuration = VALID_PLAN_DURATIONS.has(Number(input.planDuration))
    ? (Number(input.planDuration) as NonNullable<EltisCoachState["planDuration"]>)
    : 150;
  const samePlanDay = input.completedPlanBlocksDay === today;
  const completedPlanBlocks =
    samePlanDay && Array.isArray(input.completedPlanBlocks)
      ? Array.from(
          new Set(
            input.completedPlanBlocks.filter((id): id is string => typeof id === "string" && id.trim().length > 0),
          ),
        ).slice(0, 12)
      : [];
  return {
    version: 1,
    onboardingCompleted:
      typeof input.onboardingCompleted === "boolean" ? input.onboardingCompleted : hasPriorActivity,
    baseline,
    dailyGoalQuestions: [10, 15, 25].includes(Number(input.dailyGoalQuestions)) ? Number(input.dailyGoalQuestions) : 15,
    dailyDay: today,
    dailyAnswered,
    planDuration,
    completedPlanBlocksDay: today,
    completedPlanBlocks,
    drillMastery,
    mistakeQueue,
    examHistory,
    activeExam,
    professorPrefs,
    watchedVideos,
    completedTopics,
  };
}

export function markTopicCompleted(state: EltisCoachState, topicId: string): EltisCoachState {
  const cleanId = topicId.trim();
  if (!cleanId) return state;
  const current = Array.isArray(state.completedTopics) ? state.completedTopics : [];
  if (current.includes(cleanId)) return state;
  return {
    ...state,
    completedTopics: [...current, cleanId].slice(0, 40),
  };
}

export const coachStateKey = (userId: string) => `sparky-eltis-coach:state:${userId}`;
export const startupPrefKey = (userId: string) => `sparky-eltis-coach:startup:${userId}`;

export function readEltisCoachState(userId: string): EltisCoachState {
  try {
    return normalizeEltisCoachState(JSON.parse(localStorage.getItem(coachStateKey(userId)) || "null"));
  } catch {
    return blankEltisCoachState();
  }
}

export function saveEltisCoachState(userId: string, state: EltisCoachState): boolean {
  try {
    localStorage.setItem(coachStateKey(userId), JSON.stringify(normalizeEltisCoachState(state)));
    return true;
  } catch {
    return false;
  }
}

export function readStartupPref(userId: string): EltisStartupPref {
  try {
    const parsed = JSON.parse(localStorage.getItem(startupPrefKey(userId)) || "null");
    if (parsed && typeof parsed === "object") {
      return {
        hasChosenInitialMode: parsed.hasChosenInitialMode === true,
        preferredMode: parsed.preferredMode === "traditional" ? "traditional" : "eltis",
      };
    }
  } catch {
    /* fallback below */
  }
  return { hasChosenInitialMode: false, preferredMode: "eltis" };
}

export function saveStartupPref(userId: string, pref: EltisStartupPref): void {
  try {
    localStorage.setItem(startupPrefKey(userId), JSON.stringify(pref));
  } catch {
    /* ignore storage errors */
  }
}

export function recordDrillAnswer(
  state: EltisCoachState,
  item: EltisCoachItem,
  selectedAnswer: string,
  elapsedSec = 0,
  now = new Date(),
): EltisCoachState {
  const today = localStudyDay(now);
  const isCorrect = selectedAnswer === item.answer;
  const existing = state.drillMastery[item.id];
  const nextStreak = isCorrect ? (existing?.streak ?? 0) + 1 : 0;

  // SM-2-lite spaced repetition intervals (bounded so intervals never explode):
  // wrong -> immediate (0h), 1st -> 24h, 2nd -> 72h, 3rd -> 168h, 4th+ -> 336h (14d max)
  const intervalHours = !isCorrect
    ? 0
    : nextStreak === 1
      ? 24
      : nextStreak === 2
        ? 72
        : nextStreak === 3
          ? 168
          : 336;
  const nextReviewAt = new Date(now.getTime() + intervalHours * 3600000).toISOString();

  const cleanElapsed = Number.isFinite(elapsedSec) ? Math.max(0, Math.min(600, Math.round(elapsedSec))) : 0;
  const avgTimeSec =
    cleanElapsed <= 0
      ? existing?.avgTimeSec ?? 0
      : existing?.avgTimeSec
        ? Math.round(existing.avgTimeSec * 0.6 + cleanElapsed * 0.4)
        : cleanElapsed;

  const nextMastery = {
    attempts: (existing?.attempts ?? 0) + 1,
    correct: (existing?.correct ?? 0) + (isCorrect ? 1 : 0),
    streak: nextStreak,
    lastAnswer: selectedAnswer,
    lastCorrect: isCorrect,
    firstAttemptCorrect:
      existing && typeof existing.firstAttemptCorrect === "boolean"
        ? existing.firstAttemptCorrect
        : isCorrect,
    updatedAt: now.toISOString(),
    intervalHours,
    nextReviewAt,
    avgTimeSec,
  };

  let nextQueue = [...state.mistakeQueue];
  if (!isCorrect) {
    if (!nextQueue.includes(item.id)) nextQueue.push(item.id);
    if (nextQueue.length > 100) nextQueue = nextQueue.slice(-100);
  } else {
    nextQueue = nextQueue.filter((id) => id !== item.id);
  }

  const sameDay = state.dailyDay === today;
  return {
    ...state,
    dailyDay: today,
    dailyAnswered: (sameDay ? state.dailyAnswered : 0) + 1,
    drillMastery: {
      ...state.drillMastery,
      [item.id]: nextMastery,
    },
    mistakeQueue: nextQueue,
  };
}

export function countDueReviews(state: EltisCoachState, now = new Date()): number {
  const nowMs = now.getTime();
  return Object.values(state.drillMastery).filter((m) => {
    if (!m.lastCorrect) return false;
    const dueMs = Date.parse(m.nextReviewAt);
    return Number.isFinite(dueMs) && dueMs <= nowMs;
  }).length;
}

export type ProjectedEltisProfile = {
  projectedOverall: number;
  projectedLevel: 1 | 2 | 3 | 4 | 5;
  deltaFromBaseline: number;
  gapToLevel4: number;
  gapToLevel5: number;
  axes: Record<
    EltisDiagnosticAxis,
    {
      baseline: number;
      projected: number;
      observations: number;
      accuracy: number | null;
      level: 1 | 2 | 3 | 4 | 5;
      delta: number;
    }
  >;
  priorityAxes: EltisDiagnosticAxis[];
  recommendedNextAxis: EltisDiagnosticAxis;
  totalObservations: number;
};

export function computeProjectedProfile(
  state: EltisCoachState,
  items: EltisCoachItem[],
): ProjectedEltisProfile {
  const itemById = new Map(items.map((item) => [item.id, item]));
  const stats = Object.fromEntries(
    ELTIS_AXES.map((axis) => [axis, { correct: 0, total: 0, diffSum: 0 }]),
  ) as Record<EltisDiagnosticAxis, { correct: number; total: number; diffSum: number }>;

  for (const [id, mastery] of Object.entries(state.drillMastery)) {
    const item = itemById.get(id);
    if (!item || mastery.attempts <= 0) continue;
    for (const axis of item.axes) {
      if (!VALID_AXES.has(axis)) continue;
      const weight = Math.min(2, mastery.attempts);
      const rawRate = Math.max(0, Math.min(1, mastery.correct / mastery.attempts));
      const rate =
        mastery.attempts > 1 && typeof mastery.firstAttemptCorrect === "boolean"
          ? 0.65 * (mastery.firstAttemptCorrect ? 1 : 0) + 0.35 * rawRate
          : rawRate;
      stats[axis].total += weight;
      stats[axis].correct += weight * rate;
      stats[axis].diffSum += weight * item.difficulty;
    }
  }

  for (const exam of state.examHistory.slice(-5)) {
    const failedSet = new Set(exam.technicalFailures ?? []);
    for (const ans of exam.answers) {
      if (failedSet.has(ans.itemId)) continue;
      const item = itemById.get(ans.itemId);
      if (!item) continue;
      for (const axis of item.axes) {
        if (!VALID_AXES.has(axis)) continue;
        stats[axis].total += 1.25;
        stats[axis].correct += ans.correct ? 1.25 : 0;
        stats[axis].diffSum += 1.25 * item.difficulty;
      }
    }
  }

  const axes = {} as ProjectedEltisProfile["axes"];
  let totalObservations = 0;

  for (const axis of ELTIS_AXES) {
    const baseline = state.baseline.skills[axis];
    const s = stats[axis];
    totalObservations += Math.round(s.total);
    if (s.total <= 0) {
      axes[axis] = {
        baseline,
        projected: baseline,
        observations: 0,
        accuracy: null,
        level: levelForScore(baseline),
        delta: 0,
      };
      continue;
    }
    const accuracy = Math.round((s.correct / s.total) * 100);
    const avgDiff = s.diffSum / s.total;
    const practiceScore = estimateScaledScore(s.correct, s.total, avgDiff);
    const evidenceWeight = Math.min(1, s.total / 30);
    const projected = Math.max(
      500,
      Math.min(800, Math.round(baseline * (1 - evidenceWeight) + practiceScore * evidenceWeight)),
    );
    axes[axis] = {
      baseline,
      projected,
      observations: Math.round(s.total),
      accuracy,
      level: levelForScore(projected),
      delta: projected - baseline,
    };
  }

  const weighted =
    axes.listening.projected * 0.24 +
    axes.reading.projected * 0.2 +
    axes.grammar.projected * 0.18 +
    axes.vocabulary.projected * 0.14 +
    axes.inferential.projected * 0.14 +
    axes.literal.projected * 0.1;

  const overallEvidenceWeight = Math.min(1, totalObservations / 36);
  const projectedOverall = Math.max(
    500,
    Math.min(
      800,
      Math.round(
        state.baseline.overall * (1 - overallEvidenceWeight) +
          weighted * overallEvidenceWeight,
      ),
    ),
  );
  const priorityAxes = [...ELTIS_AXES].sort((a, b) => axes[a].projected - axes[b].projected);

  return {
    projectedOverall,
    projectedLevel: levelForScore(projectedOverall),
    deltaFromBaseline: projectedOverall - state.baseline.overall,
    gapToLevel4: Math.max(0, 670 - projectedOverall),
    gapToLevel5: Math.max(0, 704 - projectedOverall),
    axes,
    priorityAxes,
    recommendedNextAxis: priorityAxes[0],
    totalObservations,
  };
}

/**
 * High-ROI session builder:
 * Combines active mistakes, overdue spaced-repetition reviews, weakest diagnostic axes,
 * and slow-pacing items to maximize score gain per minute.
 */
export function buildOptimalSession(
  state: EltisCoachState,
  items: EltisCoachItem[],
  count = 8,
  now = new Date(),
  levelMode?: EltisDrillLevelMode,
): EltisCoachItem[] {
  if (count <= 0 || items.length === 0) return [];

  if (levelMode === "easy") {
    const easyPool = items.filter((item) => item.difficulty <= 2);
    const basePool = easyPool.length > 0 ? easyPool : items;
    return selectDrillQueueByLevelMode(state, basePool, { levelMode: "easy", count });
  }
  if (levelMode === "progressive") {
    const easyPool = items.filter((item) => item.difficulty <= 2);
    const examPool = items.filter((item) => item.difficulty >= 3);
    if (easyPool.length > 0 && examPool.length > 0) {
      const easyTarget = Math.min(easyPool.length, Math.ceil(count / 2));
      const easyPart = selectDrillQueueByLevelMode(state, easyPool, { levelMode: "easy", count: easyTarget });
      const examPart = buildOptimalSession(state, examPool, count - easyPart.length, now, "exam");
      return [...easyPart, ...examPart].slice(0, count);
    }
  }

  const candidateItems =
    levelMode === "exam"
      ? (() => {
          const examOnly = items.filter((item) => item.difficulty >= 3);
          return examOnly.length > 0 ? examOnly : items;
        })()
      : items;

  const projected = computeProjectedProfile(state, candidateItems);
  const topWeak1 = projected.priorityAxes[0];
  const topWeak2 = projected.priorityAxes[1];
  const nowMs = now.getTime();
  const itemById = new Map(candidateItems.map((item) => [item.id, item]));

  // Track transferPairIds of active mistakes and previously missed items so unseen
  // equivalent transfer partners are surfaced to verify genuine understanding.
  const activeMistakeTransferPairs = new Set<string>();
  for (const mistakeId of state.mistakeQueue) {
    const pairId = itemById.get(mistakeId)?.transferPairId;
    if (pairId) activeMistakeTransferPairs.add(pairId);
  }
  const recoveredMistakeTransferPairs = new Set<string>();
  for (const [id, mastery] of Object.entries(state.drillMastery)) {
    if (mastery.attempts > mastery.correct && mastery.lastCorrect) {
      const pairId = itemById.get(id)?.transferPairId;
      if (pairId && !activeMistakeTransferPairs.has(pairId)) {
        recoveredMistakeTransferPairs.add(pairId);
      }
    }
  }

  const scored = candidateItems.map((item) => {
    let roi = 0;
    const mastery = state.drillMastery[item.id];
    const isMistake = state.mistakeQueue.includes(item.id);
    if (isMistake) roi += 100;

    if (!mastery) {
      roi += 40;
      if (item.transferPairId && activeMistakeTransferPairs.has(item.transferPairId) && !isMistake) {
        roi += 88;
      } else if (item.transferPairId && recoveredMistakeTransferPairs.has(item.transferPairId)) {
        roi += 58;
      }
    } else {
      const dueMs = Date.parse(mastery.nextReviewAt);
      const isDue = Number.isFinite(dueMs) && dueMs <= nowMs;
      if (isDue) roi += 65;
      else if (mastery.lastCorrect) roi -= 80;
      if (mastery.avgTimeSec > item.targetSec * 1.25) roi += 22;
    }

    if (item.axes.includes(topWeak1)) roi += 50;
    else if (item.axes.includes(topWeak2)) roi += 35;

    const axisScore = projected.axes[item.axes[0]]?.projected ?? projected.projectedOverall;
    const zpdTarget =
      axisScore < 600 ? 2.5 : axisScore < 670 ? 3.5 : axisScore < 704 ? 4.0 : 4.5;
    roi += Math.max(0, 14 - Math.round(Math.abs(item.difficulty - zpdTarget) * 6));

    return { item, roi };
  });

  scored.sort((a, b) => b.roi - a.roi || b.item.difficulty - a.item.difficulty);
  return scored.slice(0, count).map((entry) => entry.item);
}

export type DifficultyMetaPt = {
  level: EltisDifficulty;
  labelPt: string;
  shortPt: string;
  tier: "base" | "easy" | "eltis" | "strong" | "challenge";
};

export function getDifficultyMetaPt(difficulty: EltisDifficulty): DifficultyMetaPt {
  switch (difficulty) {
    case 1:
      return { level: 1, labelPt: "Nível 1 · Base", shortPt: "Base", tier: "base" };
    case 2:
      return { level: 2, labelPt: "Nível 2 · Fácil", shortPt: "Fácil", tier: "easy" };
    case 3:
      return { level: 3, labelPt: "Nível 3 · ELTiS", shortPt: "ELTiS", tier: "eltis" };
    case 4:
      return { level: 4, labelPt: "Nível 4 · Forte", shortPt: "Forte", tier: "strong" };
    case 5:
      return { level: 5, labelPt: "Nível 5 · Desafio", shortPt: "Desafio", tier: "challenge" };
  }
}

export type DrillQueueSelectionOptions = {
  levelMode?: EltisDrillLevelMode;
  questionIds?: string[];
  axis?: EltisDiagnosticAxis;
  part?: EltisCoachPart;
  microSkill?: string;
  topicId?: string;
  easyReadingOnly?: boolean;
  count?: number;
};

function sortByMasteryAndDifficulty(
  pool: EltisCoachItem[],
  state: EltisCoachState,
  ascendingDifficulty: boolean,
): EltisCoachItem[] {
  const mistakeSet = new Set(state.mistakeQueue);
  return [...pool].sort((a, b) => {
    const ma = state.drillMastery[a.id];
    const mb = state.drillMastery[b.id];
    const scoreA = mistakeSet.has(a.id) ? -1 : !ma ? 0 : !ma.lastCorrect ? 1 : 2 + ma.streak;
    const scoreB = mistakeSet.has(b.id) ? -1 : !mb ? 0 : !mb.lastCorrect ? 1 : 2 + mb.streak;
    if (scoreA !== scoreB) return scoreA - scoreB;
    return ascendingDifficulty ? a.difficulty - b.difficulty : b.difficulty - a.difficulty;
  });
}

/**
 * Selects and sequences a drill queue according to `EltisDrillLevelMode`:
 * - "easy": prioritizes difficulty 1-2 (Base & Interpretação Simples).
 * - "progressive": sequences difficulty 1-2 FIRST, followed by difficulty 3-5 (Fácil -> ELTiS).
 * - "exam": prioritizes difficulty 3-5 (Ritmo de Prova ELTiS 2.0).
 * When explicit `questionIds` are passed (from a video or lesson CTA), preserves/orders those exact items cleanly.
 */
export function selectDrillQueueByLevelMode(
  state: EltisCoachState,
  items: EltisCoachItem[],
  options: DrillQueueSelectionOptions = {},
): EltisCoachItem[] {
  const { levelMode, questionIds, axis, part, microSkill, topicId, easyReadingOnly, count = 10 } = options;
  if (items.length === 0 || count <= 0) return [];

  // Explicit questionIds (from video/lesson CTAs): resolve and order cleanly without dropping curated order
  if (Array.isArray(questionIds) && questionIds.length > 0) {
    const byId = new Map(items.map((item) => [item.id, item]));
    const resolved: EltisCoachItem[] = [];
    const seen = new Set<string>();
    for (const id of questionIds) {
      if (seen.has(id)) continue;
      const found = byId.get(id);
      if (found) {
        seen.add(id);
        resolved.push(found);
      }
    }
    if (resolved.length === 0) return [];
    if (!levelMode) return resolved;

    const easyItems = resolved.filter((i) => i.difficulty <= 2);
    const examItems = resolved.filter((i) => i.difficulty >= 3);

    if (levelMode === "easy") {
      if (easyItems.length > 0) {
        return [...easyItems].sort((a, b) => a.difficulty - b.difficulty);
      }
      return [...resolved].sort((a, b) => a.difficulty - b.difficulty);
    }
    if (levelMode === "progressive") {
      return [
        ...[...easyItems].sort((a, b) => a.difficulty - b.difficulty),
        ...[...examItems].sort((a, b) => a.difficulty - b.difficulty),
      ];
    }
    // "exam"
    if (examItems.length > 0) {
      return examItems;
    }
    return resolved;
  }

  let pool: EltisCoachItem[];
  if (easyReadingOnly) {
    const easyPassages = items.filter(
      (i) => i.section === "Reading" && i.part === "passage" && i.difficulty <= 2,
    );
    const easyReadingLiteral = items.filter(
      (i) =>
        i.section === "Reading" &&
        i.difficulty <= 2 &&
        (i.axes.includes("reading") || i.axes.includes("literal")),
    );
    const fallbackLiteralPassages = items.filter(
      (i) => i.section === "Reading" && (i.part === "passage" || i.axes.includes("literal")),
    );
    pool =
      easyPassages.length > 0
        ? easyPassages
        : easyReadingLiteral.length > 0
          ? easyReadingLiteral
          : fallbackLiteralPassages;
    return sortByMasteryAndDifficulty(pool, state, true).slice(0, count);
  }

  if (microSkill) {
    const matching = items.filter((i) => i.microSkill === microSkill);
    const extras = axis
      ? items.filter((i) => i.microSkill !== microSkill && i.axes.includes(axis))
      : [];
    const combined = [...matching, ...extras];
    pool = combined.length > 0 ? combined : items;
  } else if (part) {
    const byPart = items.filter((i) => i.part === part);
    const filtered = topicId ? byPart.filter((i) => i.topicId === topicId) : byPart;
    pool = filtered.length > 0 ? filtered : byPart.length > 0 ? byPart : items;
  } else if (topicId) {
    const byTopic = items.filter((i) => i.topicId === topicId);
    pool = byTopic.length > 0 ? byTopic : axis ? items.filter((i) => i.axes.includes(axis)) : items;
  } else if (axis) {
    pool = items.filter((i) => i.axes.includes(axis));
  } else {
    pool = items;
  }

  if (pool.length === 0) return [];

  const easyPool = pool.filter((i) => i.difficulty <= 2);
  const examPool = pool.filter((i) => i.difficulty >= 3);

  if (levelMode === "easy") {
    if (easyPool.length > 0) {
      return sortByMasteryAndDifficulty(easyPool, state, true).slice(0, count);
    }
    return sortByMasteryAndDifficulty(pool, state, true).slice(0, count);
  }

  if (levelMode === "progressive") {
    if (easyPool.length > 0 && examPool.length > 0) {
      const easyTarget = Math.min(easyPool.length, Math.ceil(count / 2));
      const easyPicked = sortByMasteryAndDifficulty(easyPool, state, true).slice(0, easyTarget);
      const examPicked = sortByMasteryAndDifficulty(examPool, state, true).slice(
        0,
        Math.max(0, count - easyPicked.length),
      );
      return [...easyPicked, ...examPicked];
    }
    return sortByMasteryAndDifficulty(pool, state, true).slice(0, count);
  }

  if (levelMode === "exam") {
    const targetPool = examPool.length > 0 ? examPool : pool;
    return sortByMasteryAndDifficulty(targetPool, state, false).slice(0, count);
  }

  return sortByMasteryAndDifficulty(pool, state, false).slice(0, count);
}

export type MicroSkillStat = {
  microSkill: string;
  labelPt?: string;
  primaryAxis: EltisDiagnosticAxis;
  totalItems: number;
  attempted: number;
  accuracy: number | null;
  avgTimeSec: number | null;
  targetSec: number;
  needsWork: boolean;
};

const SKILL_AXIS_PRIORITY: EltisDiagnosticAxis[] = [
  "grammar",
  "inferential",
  "vocabulary",
  "literal",
  "listening",
  "reading",
];

export function computeMicroSkillHeatmap(
  state: EltisCoachState,
  items: EltisCoachItem[],
): MicroSkillStat[] {
  const groups = new Map<string, EltisCoachItem[]>();
  for (const item of items) {
    const list = groups.get(item.microSkill) ?? [];
    list.push(item);
    groups.set(item.microSkill, list);
  }

  const stats: MicroSkillStat[] = [];
  for (const [microSkill, group] of groups.entries()) {
    let attempts = 0;
    let correct = 0;
    let attemptedItems = 0;
    let timeSum = 0;
    let timeCount = 0;
    const targetSec = Math.round(group.reduce((a, b) => a + b.targetSec, 0) / group.length);

    for (const item of group) {
      const m = state.drillMastery[item.id];
      if (!m || m.attempts <= 0) continue;
      attemptedItems++;
      attempts += m.attempts;
      correct += m.correct;
      if (m.avgTimeSec > 0) {
        timeSum += m.avgTimeSec;
        timeCount++;
      }
    }

    const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : null;
    const avgTimeSec = timeCount > 0 ? Math.round(timeSum / timeCount) : null;
    const needsWork =
      (accuracy !== null && accuracy < 75) ||
      (avgTimeSec !== null && avgTimeSec > targetSec * 1.25) ||
      group.some((item) => state.mistakeQueue.includes(item.id));
    const sampleAxes = group[0]?.axes ?? ["grammar"];
    const primaryAxis =
      SKILL_AXIS_PRIORITY.find((axis) => sampleAxes.includes(axis)) ?? sampleAxes[0] ?? "grammar";

    stats.push({
      microSkill,
      labelPt: getCanonicalMicroSkillMeta(microSkill)?.labelPt,
      primaryAxis,
      totalItems: group.length,
      attempted: attemptedItems,
      accuracy,
      avgTimeSec,
      targetSec,
      needsWork,
    });
  }

  return stats.sort((a, b) => {
    if (a.needsWork !== b.needsWork) return a.needsWork ? -1 : 1;
    const accA = a.accuracy ?? 55;
    const accB = b.accuracy ?? 55;
    return accA - accB || b.totalItems - a.totalItems;
  });
}

/**
 * Socratic 2-step method hint tailored to each ELTiS item type (never reveals the answer).
 */
export function getStrategyNudgePt(item: EltisCoachItem): { title: string; steps: [string, string] } {
  if (item.part === "grammar") {
    return {
      title: "Método Nível 5 · Gramática",
      steps: [
        "Corte mentalmente blocos entre preposições ('of / from / with') até achar o sujeito real e verifique o tempo verbal exigido pela frase.",
        "Cheque se a lacuna vem antes de sujeito + verbo ou antes de substantivo/-ing, e risque (×) as opções que quebram concordância ou paralelismo.",
      ],
    };
  }
  if (item.part === "vocabulary") {
    return {
      title: "Método Nível 5 · Vocabulário Acadêmico",
      steps: [
        "Observe os verbos vizinhos, o grau de certeza (certeza vs. cautela) e se a frase exige sentido positivo, neutro ou negativo.",
        "Desconfie de falsos cognatos com o português; teste sua escolha lendo a frase inteira para validar registro acadêmico e precisão.",
      ],
    };
  }
  if (item.part === "math") {
    return {
      title: "Método Nível 5 · Matemática no Listening (2x)",
      steps: [
        "Identifique o que é valor fixo ('flat fee / initial') versus variável ('per / each') e atenção à ordem invertida em 'less than' ou 'greater than'.",
        "Procure palavras de agrupamento como 'remaining / left over' (pedem parênteses antes de dividir) e descontos ('20% off' = × 0.80).",
      ],
    };
  }
  if (item.part === "directions") {
    return {
      title: "Método Nível 5 · Instruções Escolares",
      steps: [
        "Mapeie a sequência temporal ('before / first / then / until') e o agente correto (aluno, dupla ou professor).",
        "Foque nas condições e proibições ('do not / unless / only if') antes de clicar; opções que trocam a ordem dos passos são distratores clássicos.",
      ],
    };
  }
  if (item.part === "dialogue") {
    return {
      title: "Método Nível 5 · Diálogos & Intenção",
      steps: [
        "Preste atenção máxima ao que vem depois de ressalvas ('but / actually / the catch is / however') — é ali que mora o problema real.",
        "Leia a entonação e a consequência prática pedida pela pergunta; elimine respostas extremas que extrapolam o combinado.",
      ],
    };
  }
  if (item.part === "lecture") {
    return {
      title: "Método Nível 5 · Palestra Acadêmica (1x)",
      steps: [
        "Anote mentalmente palavras de transição causal ('conserves water, although...', 'as a result', 'for instance') enquanto ouve.",
        "Diferencie causa de consequência e desconfie de alternativas que repetem palavras da palestra trocando quem causou o quê.",
      ],
    };
  }
  if (item.dataTable) {
    return {
      title: "Método Nível 5 · Cruzamento Texto + Tabela",
      steps: [
        "Localize na tabela exatamente a linha ou variável citada na pergunta e compare com a explicação causal no texto.",
        "Verifique tendências (sobe/cai, antes/depois) e elimine opções que invertem colunas ou generalizam além dos dados.",
      ],
    };
  }
  if (item.axes.includes("inferential")) {
    return {
      title: "Método Nível 5 · Inferência Controlada",
      steps: [
        "Busque indícios concretos — gestos, escolhas de palavras, contrastes — que apontem intenção ou implicação sem inventar história extra.",
        "Elimine com (×) afirmações absolutas ('always', 'never', 'only') e respostas que apenas copiam um detalhe literal fora da pergunta.",
      ],
    };
  }
  return {
    title: "Método Nível 5 · Leitura Literal & Regras",
    steps: [
      "Leia a pergunta antes de varrer o trecho buscando nomes, prazos exatos ('at least 24h', 'before') ou exceções.",
      "Compare detalhes minuciosamente: 'either A or B' difere de 'both A and B', e prazos incluem hora limite exata.",
    ],
  };
}

/**
 * Returns a transparent Portuguese tag explaining why the ROI engine surfaced this item now.
 */
export function getItemReasonTagPt(
  item: EltisCoachItem,
  state: EltisCoachState,
  projected: ProjectedEltisProfile,
): string {
  if (state.mistakeQueue.includes(item.id)) return "Você errou esta recentemente";
  const mastery = state.drillMastery[item.id];
  if (mastery) {
    const dueMs = Date.parse(mastery.nextReviewAt);
    if (Number.isFinite(dueMs) && dueMs <= Date.now()) return "Na hora certa de revisar";
    if (mastery.avgTimeSec > item.targetSec * 1.25) return "Para ganhar agilidade";
  }
  const top1 = projected.priorityAxes[0];
  const top2 = projected.priorityAxes[1];
  if (top1 && item.axes.includes(top1)) return `Foco principal: ${ELTIS_AXIS_META[top1].shortPt}`;
  if (top2 && item.axes.includes(top2)) return `Segundo foco: ${ELTIS_AXIS_META[top2].shortPt}`;
  return mastery ? "Prática complementar" : `Treino Nível ${item.difficulty}`;
}

/**
 * Finds the best matching substring of `evidenceCue` inside `sourceText` (passage or transcript)
 * so the student immediately sees the textual evidence highlighted after answering.
 */
function normalizeForHighlightMatch(text: string): string {
  // Strictly 1-to-1 character replacement so slice indices map directly onto sourceText.
  return text
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—−]/g, "-")
    .toLowerCase();
}

export function extractEvidenceHighlight(
  sourceText: string,
  evidenceCue: string,
): { before: string; match: string; after: string } | null {
  if (!sourceText || !evidenceCue) return null;
  const cleaned = evidenceCue
    .trim()
    .replace(/^[“”"'‘’]+|[“”"'‘’]+$/g, "")
    .trim();
  if (!cleaned) return null;

  const normSource = normalizeForHighlightMatch(sourceText);
  const rawChunks = cleaned
    .split(/\.{3}|…/)
    .map((chunk) =>
      chunk
        .trim()
        .replace(/^[“”"'‘’,;:\-–—]+|[“”"'‘’,;:\-–—.]+$/g, "")
        .trim(),
    )
    .filter((chunk) => chunk.length >= 6)
    .sort((a, b) => b.length - a.length);

  for (const minLen of [10, 6]) {
    for (const chunk of rawChunks) {
      if (chunk.length < minLen) continue;
      const normChunk = normalizeForHighlightMatch(chunk);
      const idx = normSource.indexOf(normChunk);
      if (idx !== -1) {
        return {
          before: sourceText.slice(0, idx),
          match: sourceText.slice(idx, idx + chunk.length),
          after: sourceText.slice(idx + chunk.length),
        };
      }
    }
  }

  // Fallback: try overlapping 4-to-6-word windows from the cleaned cue
  const words = cleaned.replace(/[.,;:!?“”"]/g, " ").split(/\s+/).filter(Boolean);
  for (let len = Math.min(6, words.length); len >= 4; len--) {
    for (let start = 0; start <= words.length - len; start++) {
      const sub = words.slice(start, start + len).join(" ");
      if (sub.length < 12) continue;
      const normSub = normalizeForHighlightMatch(sub);
      const idx = normSource.indexOf(normSub);
      if (idx !== -1) {
        return {
          before: sourceText.slice(0, idx),
          match: sourceText.slice(idx, idx + sub.length),
          after: sourceText.slice(idx + sub.length),
        };
      }
    }
  }

  return null;
}

/**
 * Matches fragments of `evidenceCue` against `dataTable` cells and row headers
 * so tabular evidence is highlighted cleanly when the cue references table values.
 */
export function extractTableEvidenceMatches(
  table: EltisDataTable,
  evidenceCue: string,
): { rows: Set<number>; cells: Set<string> } {
  const rows = new Set<number>();
  const cells = new Set<string>();
  if (!table || !Array.isArray(table.rows) || !evidenceCue) {
    return { rows, cells };
  }

  const cleaned = evidenceCue
    .trim()
    .replace(/^[“”"'‘’]+|[“”"'‘’]+$/g, "")
    .trim();
  if (!cleaned) return { rows, cells };

  const fragments = cleaned
    .split(/(?:\.{3}|…|->|→|[;|,])+/)
    .map((frag) =>
      normalizeForHighlightMatch(
        frag.trim().replace(/^[“”"'‘’:\-–—]+|[“”"'‘’:\-–—.]+$/g, "").trim(),
      ),
    )
    .filter((frag) => frag.length >= 2);

  // Also include full normalized cue for direct single-cell phrases
  const fullNorm = normalizeForHighlightMatch(cleaned);
  const terms = Array.from(new Set([...fragments, fullNorm]));

  table.rows.forEach((row, rIdx) => {
    let rowMatched = false;
    row.forEach((cell, cIdx) => {
      const normCell = normalizeForHighlightMatch(String(cell));
      if (!normCell) return;
      const hit = terms.some(
        (term) =>
          term.length >= 2 &&
          (normCell === term ||
            (term.length >= 4 && normCell.includes(term)) ||
            (normCell.length >= 4 && term.includes(normCell))),
      );
      if (hit) {
        cells.add(`${rIdx}:${cIdx}`);
        rowMatched = true;
      }
    });
    if (rowMatched) {
      rows.add(rIdx);
    }
  });

  return { rows, cells };
}

export function orderEltisOptions(item: EltisCoachItem, position: number, sessionId: string): string[] {
  const safePos = Number.isFinite(position) ? Math.max(0, Math.floor(position)) : 0;
  const block = `${sessionId}:${Math.floor(safePos / 4)}`;
  const slots = [0, 1, 2, 3];
  let hash = Array.from(block).reduce((value, char) => Math.imul(value, 31) + char.charCodeAt(0), 0) >>> 0;
  for (let index = slots.length - 1; index > 0; index--) {
    hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0;
    const swap = (hash >>> 8) % (index + 1);
    [slots[index], slots[swap]] = [slots[swap], slots[index]];
  }
  const distractors = item.options.filter((option) => option !== item.answer);
  if (distractors.length === 0) return [...item.options];
  const shift = (safePos + hash) % distractors.length;
  const options = [...distractors.slice(shift), ...distractors.slice(0, shift)];
  options.splice(slots[safePos % 4], 0, item.answer);
  return options;
}

export type ExamBlueprintOptions = {
  seed?: string;
  seenItemIds?: Iterable<string>;
  recentExamItemIds?: Iterable<string>;
};

function hashSeed(seed: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 1;
}

function nextRand(state: { s: number }): number {
  let x = state.s >>> 0;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  state.s = x >>> 0;
  return (state.s >>> 0) / 4294967296;
}

function stimulusKeyFor(item: EltisCoachItem): string {
  if (item.section === "Listening" && item.audioId) return `audio:${item.audioId}`;
  if (item.section === "Reading" && item.passageTitle) return `passage:${item.passageTitle}`;
  return `single:${item.id}`;
}

/**
 * Stratified, seeded, exposure-aware exam form builder.
 * - Prioritizes unseen items, then least-recently-exposed items.
 * - Keeps items that share the same audio stimulus or reading passage grouped contiguously.
 * - Balances difficulty across the selected pool without deterministic `.slice(0, N)` repetition.
 */
function pickStratifiedGroups(
  pool: EltisCoachItem[],
  targetCount: number,
  seenSet: Set<string>,
  recentSet: Set<string>,
  rng: { s: number },
  onePerStimulus = false,
): EltisCoachItem[] {
  if (targetCount <= 0 || pool.length === 0) return [];

  // Prefer non-recent items first when enough exist so sequential full-50 exams have 0 overlap
  const freshPool = pool.filter((i) => !recentSet.has(i.id));
  const candidatePool = freshPool.length >= targetCount ? freshPool : pool;

  // Group items by shared stimulus so multi-question audio/passages stay together
  const groupMap = new Map<string, EltisCoachItem[]>();
  for (const item of candidatePool) {
    const key = stimulusKeyFor(item);
    const list = groupMap.get(key) ?? [];
    list.push(item);
    groupMap.set(key, list);
  }

  const groups = Array.from(groupMap.values()).map((items) => {
    const recentHits = items.filter((i) => recentSet.has(i.id)).length / items.length;
    const seenHits = items.filter((i) => seenSet.has(i.id)).length / items.length;
    const pendingRegenPenalty = items.some(
      (i) => i.audioId && ELTIS_PENDING_REGEN_AUDIO_IDS.has(i.audioId),
    )
      ? 1.5
      : 0;
    // Lower exposureScore = preferred first; add small seeded jitter for variety
    const exposureScore = recentHits * 2 + seenHits + pendingRegenPenalty;
    return {
      items,
      exposureScore,
      jitter: nextRand(rng),
    };
  });

  // Sort primarily by exposure bucket (0 = completely unseen, 1 = seen in drills, 2+ = recent exam) then seeded jitter
  groups.sort((a, b) => {
    const bucketA = Math.floor(a.exposureScore * 2);
    const bucketB = Math.floor(b.exposureScore * 2);
    if (bucketA !== bucketB) return bucketA - bucketB;
    return a.jitter - b.jitter;
  });

  const picked: EltisCoachItem[] = [];
  const usedIds = new Set<string>();

  // Pass 1: fit whole stimulus groups cleanly (or 1 best item per stimulus when onePerStimulus is true)
  for (const group of groups) {
    if (picked.length >= targetCount) break;
    if (onePerStimulus) {
      const sortedItems = [...group.items].sort((a, b) => {
        const expA = (recentSet.has(a.id) ? 2 : 0) + (seenSet.has(a.id) ? 1 : 0);
        const expB = (recentSet.has(b.id) ? 2 : 0) + (seenSet.has(b.id) ? 1 : 0);
        return expA - expB;
      });
      const chosen = sortedItems[0];
      if (chosen) {
        picked.push(chosen);
        usedIds.add(chosen.id);
      }
      continue;
    }
    if (picked.length + group.items.length <= targetCount) {
      for (const item of group.items) {
        picked.push(item);
        usedIds.add(item.id);
      }
    }
  }

  // Pass 2: if targetCount still needs items (e.g. a 2-item group was skipped when 1 slot remained), fill from remaining
  if (picked.length < targetCount) {
    for (const group of groups) {
      for (const item of group.items) {
        if (picked.length >= targetCount) break;
        if (!usedIds.has(item.id)) {
          picked.push(item);
          usedIds.add(item.id);
        }
      }
    }
  }

  return picked;
}

export function selectExamBlueprint(
  items: EltisCoachItem[],
  mode: EltisExamMode,
  options?: ExamBlueprintOptions,
): EltisCoachItem[] {
  // Timed official ELTiS simulations ONLY use exam-pool items (difficulty >= 3 and pool === "exam"),
  // never leaking training, diagnostic, or transfer items into sealed exams.
  const examEligible = items.filter((item) => item.difficulty >= 3 && item.pool === "exam" && !item.practiceOnly);
  const listening = examEligible.filter((item) => item.section === "Listening");
  const reading = examEligible.filter((item) => item.section === "Reading");
  const seed = options?.seed ?? `eltis-${mode}-default`;
  const rng = { s: hashSeed(seed) };
  const seenSet = new Set(options?.seenItemIds ?? []);
  const recentSet = new Set(options?.recentExamItemIds ?? []);

  const quotas =
    mode === "sprint-24"
      ? {
          directions: 3,
          math: 2,
          dialogue: 3,
          lecture: 4,
          listeningTotal: 12,
          vocabulary: 4,
          grammar: 4,
          passage: 4,
        }
      : {
          directions: 6,
          math: 5,
          dialogue: 6,
          lecture: 7,
          listeningTotal: 24,
          vocabulary: 6,
          grammar: 8,
          passage: 12,
        };

  const lPick: EltisCoachItem[] = [
    ...pickStratifiedGroups(listening.filter((i) => i.part === "directions"), quotas.directions, seenSet, recentSet, rng, true),
    ...pickStratifiedGroups(listening.filter((i) => i.part === "math"), quotas.math, seenSet, recentSet, rng, true),
    ...pickStratifiedGroups(listening.filter((i) => i.part === "dialogue"), quotas.dialogue, seenSet, recentSet, rng, true),
    ...pickStratifiedGroups(listening.filter((i) => i.part === "lecture"), quotas.lecture, seenSet, recentSet, rng, true),
  ];

  if (lPick.length < quotas.listeningTotal) {
    const used = new Set(lPick.map((i) => i.id));
    const extras = pickStratifiedGroups(
      listening.filter((i) => !used.has(i.id)),
      quotas.listeningTotal - lPick.length,
      seenSet,
      recentSet,
      rng,
    );
    lPick.push(...extras);
  }

  const vocabPick = pickStratifiedGroups(reading.filter((i) => i.part === "vocabulary"), quotas.vocabulary, seenSet, recentSet, rng);
  const grammarPick = pickStratifiedGroups(reading.filter((i) => i.part === "grammar"), quotas.grammar, seenSet, recentSet, rng);
  const passagePick = pickStratifiedGroups(reading.filter((i) => i.part === "passage"), quotas.passage, seenSet, recentSet, rng);

  // Preserve ELTiS section order (directions -> math -> dialogue -> lecture -> vocabulary -> grammar -> passage)
  // while keeping shared stimuli contiguous within each part.
  return [...lPick.slice(0, quotas.listeningTotal), ...vocabPick, ...grammarPick, ...passagePick];
}

export function buildExamReport(
  items: EltisCoachItem[],
  active: EltisActiveExam,
  durationSec: number,
): EltisExamRecord {
  const itemById = new Map(items.map((item) => [item.id, item]));
  const selectedItems = active.itemIds.map((id) => itemById.get(id)).filter((item): item is EltisCoachItem => Boolean(item));
  const techFailureSet = new Set(active.technicalFailures ?? []);

  const answers = selectedItems.map((item) => {
    const rawSec = active.itemTimings?.[item.id];
    const elapsedSec =
      typeof rawSec === "number" && Number.isFinite(rawSec) && rawSec >= 0
        ? Math.min(3600, Math.round(rawSec))
        : undefined;
    return {
      itemId: item.id,
      selected: techFailureSet.has(item.id) ? "" : active.answers[item.id] ?? "",
      correct: !techFailureSet.has(item.id) && active.answers[item.id] === item.answer,
      ...(elapsedSec !== undefined ? { elapsedSec } : {}),
    };
  });

  const evaluatedItems = selectedItems.filter((item) => !techFailureSet.has(item.id));
  const technicalFailures = selectedItems.filter((item) => techFailureSet.has(item.id)).map((item) => item.id);
  const evaluatedTotal = evaluatedItems.length;
  const total = selectedItems.length;
  const correct = evaluatedItems.filter((item) => active.answers[item.id] === item.answer).length;
  const percent = evaluatedTotal > 0 ? Math.round((correct / evaluatedTotal) * 100) : 0;
  const avgDiff =
    evaluatedTotal > 0
      ? evaluatedItems.reduce((acc, item) => acc + item.difficulty, 0) / evaluatedTotal
      : 4.2;
  const estimatedScore = evaluatedTotal > 0 ? estimateScaledScore(correct, evaluatedTotal, avgDiff) : 500;
  const estimatedLevel = levelForScore(estimatedScore);

  const failureRatio = total > 0 ? technicalFailures.length / total : 0;
  const confidence: "low" | "medium" | "high" =
    evaluatedTotal < 15 || failureRatio > 0.15
      ? "low"
      : evaluatedTotal >= 36 && technicalFailures.length === 0
        ? "high"
        : "medium";

  const axisScores = {} as Record<EltisDiagnosticAxis, number>;
  const axisBreakdown = {} as Record<EltisDiagnosticAxis, EltisAxisEvaluation>;

  for (const axis of ELTIS_AXES) {
    const axisItems = evaluatedItems.filter((item) => item.axes.includes(axis));
    if (axisItems.length === 0) {
      axisScores[axis] = 0;
      axisBreakdown[axis] = {
        correct: 0,
        total: 0,
        percent: null,
        status: "insufficient_data",
      };
      continue;
    }
    const axisCorrect = axisItems.filter((item) => active.answers[item.id] === item.answer).length;
    const axisAvgDiff = axisItems.reduce((acc, item) => acc + item.difficulty, 0) / axisItems.length;
    axisScores[axis] = estimateScaledScore(axisCorrect, axisItems.length, axisAvgDiff);
    axisBreakdown[axis] = {
      correct: axisCorrect,
      total: axisItems.length,
      percent: Math.round((axisCorrect / axisItems.length) * 100),
      status: "evaluated",
    };
  }

  return {
    id: active.id,
    mode: active.mode,
    seed: active.seed,
    bankVersion: active.bankVersion ?? ELTIS_BANK_VERSION,
    completedAt: new Date().toISOString(),
    durationSec: Math.max(1, Number.isFinite(durationSec) ? Math.round(durationSec) : 1),
    total,
    evaluatedTotal,
    technicalFailures,
    correct,
    percent,
    confidence,
    estimatedScore,
    estimatedLevel,
    axisScores,
    axisBreakdown,
    answers,
  };
}

/**
 * Integrates a completed exam into `EltisCoachState`:
 * - Clears `activeExam` and appends `record` to `examHistory` (max 20)
 * - Updates `drillMastery` (preserving `firstAttemptCorrect` for unseen items)
 * - Adds missed evaluated items to `mistakeQueue` and removes correctly answered ones
 * - Increments `dailyAnswered` for today by the number of evaluated items
 */
export function applyCompletedExamToState(
  state: EltisCoachState,
  record: EltisExamRecord,
  items: EltisCoachItem[],
  now = new Date(),
): EltisCoachState {
  const today = localStudyDay(now);
  const itemById = new Map(items.map((item) => [item.id, item]));
  const techFailureSet = new Set(record.technicalFailures ?? []);

  const nextMasteryMap = { ...state.drillMastery };
  let nextQueue = [...state.mistakeQueue];
  let evaluatedCount = 0;

  for (const ans of record.answers) {
    if (techFailureSet.has(ans.itemId)) continue;
    evaluatedCount += 1;
    const item = itemById.get(ans.itemId);
    if (!item) continue;

    const existing = nextMasteryMap[item.id];
    const isCorrect = ans.correct;
    const nextStreak = isCorrect ? (existing?.streak ?? 0) + 1 : 0;
    const intervalHours = !isCorrect
      ? 0
      : nextStreak === 1
        ? 24
        : nextStreak === 2
          ? 72
          : nextStreak === 3
            ? 168
            : 336;
    const nextReviewAt = new Date(now.getTime() + intervalHours * 3600000).toISOString();

    const cleanElapsed =
      typeof ans.elapsedSec === "number" && Number.isFinite(ans.elapsedSec) && ans.elapsedSec > 0
        ? Math.max(1, Math.min(600, Math.round(ans.elapsedSec)))
        : 0;
    const avgTimeSec =
      cleanElapsed <= 0
        ? existing?.avgTimeSec ?? 0
        : existing?.avgTimeSec
          ? Math.round(existing.avgTimeSec * 0.6 + cleanElapsed * 0.4)
          : cleanElapsed;

    nextMasteryMap[item.id] = {
      attempts: (existing?.attempts ?? 0) + 1,
      correct: (existing?.correct ?? 0) + (isCorrect ? 1 : 0),
      streak: nextStreak,
      lastAnswer: ans.selected,
      lastCorrect: isCorrect,
      firstAttemptCorrect:
        existing && typeof existing.firstAttemptCorrect === "boolean"
          ? existing.firstAttemptCorrect
          : isCorrect,
      updatedAt: now.toISOString(),
      intervalHours,
      nextReviewAt,
      avgTimeSec,
    };

    if (!isCorrect) {
      if (!nextQueue.includes(item.id)) nextQueue.push(item.id);
    } else {
      nextQueue = nextQueue.filter((id) => id !== item.id);
    }
  }

  if (nextQueue.length > 100) {
    nextQueue = nextQueue.slice(-100);
  }

  const sameDay = state.dailyDay === today;
  return {
    ...state,
    activeExam: null,
    examHistory: [...state.examHistory, record].slice(-20),
    dailyDay: today,
    dailyAnswered: (sameDay ? state.dailyAnswered : 0) + evaluatedCount,
    drillMastery: nextMasteryMap,
    mistakeQueue: nextQueue,
  };
}

export function updatePlanDuration(
  state: EltisCoachState,
  planDuration: NonNullable<EltisCoachState["planDuration"]>,
): EltisCoachState {
  return {
    ...state,
    planDuration,
  };
}

export function markPlanBlockCompleted(
  state: EltisCoachState,
  blockId: string,
  today = localStudyDay(),
): EltisCoachState {
  const cleanId = blockId.trim();
  if (!cleanId) return state;
  const currentBlocks = state.completedPlanBlocksDay === today ? state.completedPlanBlocks ?? [] : [];
  if (currentBlocks.includes(cleanId)) {
    return state.completedPlanBlocksDay === today
      ? state
      : { ...state, completedPlanBlocksDay: today, completedPlanBlocks: currentBlocks };
  }
  return {
    ...state,
    completedPlanBlocksDay: today,
    completedPlanBlocks: [...currentBlocks, cleanId].slice(0, 12),
  };
}

export function hasMeaningfulEltisProgress(state: EltisCoachState): boolean {
  return Boolean(
    state.onboardingCompleted ||
      state.baseline.hasOfficialReport ||
      state.baseline.studentName.trim() ||
      state.baseline.nextExamDate?.trim() ||
      state.dailyAnswered > 0 ||
      Object.keys(state.drillMastery).length > 0 ||
      state.examHistory.length > 0 ||
      state.activeExam !== null ||
      state.watchedVideos.length > 0 ||
      (state.completedTopics?.length ?? 0) > 0 ||
      (state.completedPlanBlocks?.length ?? 0) > 0,
  );
}

/**
 * Merges two EltisCoachState snapshots without losing progress from either device/tab.
 */
export function mergeEltisCoachStates(
  serverRaw: EltisCoachState,
  incomingRaw: EltisCoachState,
  today = localStudyDay(),
): EltisCoachState {
  const server = normalizeEltisCoachState(serverRaw, today);
  const incoming = normalizeEltisCoachState(incomingRaw, today);

  const useIncomingBaseline =
    incoming.baseline.hasOfficialReport ||
    !server.baseline.hasOfficialReport ||
    Boolean(incoming.baseline.studentName.trim()) ||
    Boolean(incoming.baseline.nextExamDate?.trim());
  const baseline: EltisOfficialBaseline = useIncomingBaseline
    ? {
        ...server.baseline,
        ...incoming.baseline,
        studentName: incoming.baseline.studentName.trim() || server.baseline.studentName,
        organization: incoming.baseline.organization.trim() || server.baseline.organization,
        testDate: incoming.baseline.testDate || server.baseline.testDate,
        nextExamDate: incoming.baseline.nextExamDate || server.baseline.nextExamDate,
        hasOfficialReport: server.baseline.hasOfficialReport || incoming.baseline.hasOfficialReport,
        skills: { ...server.baseline.skills, ...incoming.baseline.skills },
      }
    : server.baseline;

  const drillMastery: EltisCoachState["drillMastery"] = { ...server.drillMastery };
  for (const [id, inc] of Object.entries(incoming.drillMastery)) {
    const cur = drillMastery[id];
    if (!cur) {
      drillMastery[id] = inc;
      continue;
    }
    const curTime = Date.parse(cur.updatedAt) || 0;
    const incTime = Date.parse(inc.updatedAt) || 0;
    const winner = inc.attempts > cur.attempts || (inc.attempts === cur.attempts && incTime >= curTime) ? inc : cur;
    const firstAttemptCorrect =
      typeof cur.firstAttemptCorrect === "boolean"
        ? cur.firstAttemptCorrect
        : inc.firstAttemptCorrect;
    drillMastery[id] = {
      ...winner,
      ...(typeof firstAttemptCorrect === "boolean" ? { firstAttemptCorrect } : {}),
    };
  }

  const examMap = new Map<string, EltisExamRecord>();
  for (const rec of [...server.examHistory, ...incoming.examHistory]) {
    examMap.set(rec.id, rec);
  }
  const examHistory = Array.from(examMap.values())
    .sort((a, b) => (Date.parse(a.completedAt) || 0) - (Date.parse(b.completedAt) || 0))
    .slice(-20);
  const completedExamIds = new Set(examHistory.map((e) => e.id));

  const watchedVideos = Array.from(
    new Set([...server.watchedVideos, ...incoming.watchedVideos]),
  ).slice(0, 40);
  const completedTopics = Array.from(
    new Set([...(server.completedTopics ?? []), ...(incoming.completedTopics ?? [])]),
  ).slice(0, 40);
  const completedPlanBlocks = Array.from(
    new Set([...(server.completedPlanBlocks ?? []), ...(incoming.completedPlanBlocks ?? [])]),
  ).slice(0, 12);

  const mergedMistakes = Array.from(new Set([...server.mistakeQueue, ...incoming.mistakeQueue])).filter(
    (id) => {
      const m = drillMastery[id];
      return !m || !m.lastCorrect;
    },
  );
  for (const [id, m] of Object.entries(drillMastery)) {
    if (!m.lastCorrect && !mergedMistakes.includes(id)) {
      mergedMistakes.push(id);
    }
  }

  const candidateActiveExam = incoming.activeExam ?? server.activeExam;
  const activeExam =
    candidateActiveExam && !completedExamIds.has(candidateActiveExam.id) ? candidateActiveExam : null;

  return normalizeEltisCoachState(
    {
      version: 1,
      onboardingCompleted: server.onboardingCompleted || incoming.onboardingCompleted,
      baseline,
      dailyGoalQuestions: incoming.dailyGoalQuestions || server.dailyGoalQuestions,
      dailyDay: today,
      dailyAnswered: Math.max(server.dailyAnswered, incoming.dailyAnswered),
      planDuration: incoming.planDuration ?? server.planDuration ?? 150,
      completedPlanBlocksDay: today,
      completedPlanBlocks,
      drillMastery,
      mistakeQueue: mergedMistakes.slice(-100),
      examHistory,
      activeExam,
      professorPrefs: incoming.professorPrefs ?? server.professorPrefs,
      watchedVideos,
      completedTopics,
    },
    today,
  );
}
