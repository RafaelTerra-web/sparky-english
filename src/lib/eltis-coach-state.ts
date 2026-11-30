import type {
  EltisActiveExam,
  EltisCoachItem,
  EltisCoachState,
  EltisDiagnosticAxis,
  EltisExamMode,
  EltisExamRecord,
  EltisLevelBand,
  EltisOfficialBaseline,
  EltisProfessorPrefs,
  EltisStartupPref,
} from "./eltis-coach-types.ts";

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

export const ANA_OFFICIAL_BASELINE: EltisOfficialBaseline = {
  studentName: "Ana Beatriz",
  organization: "AFS Intercultura Brasil",
  testDate: "2026-11-27",
  targetLevel: 5,
  targetScore: 704,
  overall: 652,
  skills: {
    listening: 663,
    reading: 642,
    vocabulary: 648,
    grammar: 621,
    literal: 679,
    inferential: 626,
  },
};

export const DEFAULT_PROFESSOR_PREFS: EltisProfessorPrefs = {
  autoSpeak: true,
  voiceRate: 1.0,
  ttsTier: "expressive",
  customGeminiKey: "",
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
    labelPt: "Nível 4 · Proficiência acadêmica (Aprovação AFS)",
    summaryPt: "Acompanha linhas de argumento, explicações conceituais e textos escolares completos.",
    criteriaEn: "Follows lines of argument, detailed instructions, and grade-level conceptual explanations.",
  },
  {
    level: 5,
    min: 704,
    max: 800,
    labelPt: "Nível 5 · Domínio pleno (Meta da Ana)",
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
      ...ANA_OFFICIAL_BASELINE,
      skills: { ...ANA_OFFICIAL_BASELINE.skills },
    },
    dailyGoalQuestions: 15,
    dailyDay: today,
    dailyAnswered: 0,
    drillMastery: {},
    mistakeQueue: [],
    examHistory: [],
    activeExam: null,
    professorPrefs: { ...DEFAULT_PROFESSOR_PREFS },
    watchedVideos: [],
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
          studentName: typeof rawBase.studentName === "string" && rawBase.studentName.trim() ? rawBase.studentName.slice(0, 80) : blank.baseline.studentName,
          organization: typeof rawBase.organization === "string" && rawBase.organization.trim() ? rawBase.organization.slice(0, 80) : blank.baseline.organization,
          testDate: typeof rawBase.testDate === "string" ? rawBase.testDate.slice(0, 20) : blank.baseline.testDate,
          targetLevel: rawBase.targetLevel === 4 ? 4 : 5,
          targetScore: rawBase.targetLevel === 4 ? 670 : 704,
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
        drillMastery[id] = {
          attempts: Math.max(0, Math.min(500, Math.round(m.attempts))),
          correct: Math.max(0, Math.min(500, Math.round(m.correct))),
          streak: Math.max(0, Math.min(100, Math.round(m.streak))),
          lastAnswer: m.lastAnswer.slice(0, 300),
          lastCorrect: m.lastCorrect,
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
      itemIds: input.activeExam.itemIds.filter((id): id is string => typeof id === "string"),
      index: Math.max(0, Math.min(input.activeExam.itemIds.length - 1, Math.round(input.activeExam.index))),
      answers: input.activeExam.answers && typeof input.activeExam.answers === "object" ? input.activeExam.answers : {},
      eliminated: input.activeExam.eliminated && typeof input.activeExam.eliminated === "object" ? input.activeExam.eliminated : {},
      playCounts: input.activeExam.playCounts && typeof input.activeExam.playCounts === "object" ? input.activeExam.playCounts : {},
      startedAt: typeof input.activeExam.startedAt === "number" ? input.activeExam.startedAt : Date.now(),
      elapsedSec: typeof input.activeExam.elapsedSec === "number" ? Math.max(0, Math.round(input.activeExam.elapsedSec)) : 0,
    };
  }

  const rawPrefs = input.professorPrefs;
  const professorPrefs: EltisProfessorPrefs =
    rawPrefs && typeof rawPrefs === "object"
      ? {
          autoSpeak: rawPrefs.autoSpeak !== false,
          voiceRate:
            typeof rawPrefs.voiceRate === "number" && Number.isFinite(rawPrefs.voiceRate)
              ? Math.max(0.8, Math.min(1.35, Number(rawPrefs.voiceRate.toFixed(2))))
              : DEFAULT_PROFESSOR_PREFS.voiceRate,
          ttsTier: rawPrefs.ttsTier === "fast" ? "fast" : "expressive",
          customGeminiKey: typeof rawPrefs.customGeminiKey === "string" ? rawPrefs.customGeminiKey.trim().slice(0, 200) : "",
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
    ? Array.from(new Set(input.watchedVideos.filter((id): id is string => typeof id === "string"))).slice(0, 20)
    : [];
  return {
    version: 1,
    onboardingCompleted:
      typeof input.onboardingCompleted === "boolean" ? input.onboardingCompleted : hasPriorActivity,
    baseline,
    dailyGoalQuestions: [10, 15, 25].includes(Number(input.dailyGoalQuestions)) ? Number(input.dailyGoalQuestions) : 15,
    dailyDay: today,
    dailyAnswered,
    drillMastery,
    mistakeQueue,
    examHistory,
    activeExam,
    professorPrefs,
    watchedVideos,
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

  // SM-2-lite spaced repetition intervals: wrong -> immediate, 1st -> 24h, 2nd -> 72h, 3rd+ -> 168h
  const intervalHours = !isCorrect ? 0 : nextStreak === 1 ? 24 : nextStreak === 2 ? 72 : 168;
  const nextReviewAt = new Date(now.getTime() + intervalHours * 3600000).toISOString();

  const cleanElapsed = Math.max(0, Math.min(600, Math.round(elapsedSec)));
  const avgTimeSec = existing?.avgTimeSec
    ? Math.round(existing.avgTimeSec * 0.6 + cleanElapsed * 0.4)
    : cleanElapsed;

  const nextMastery = {
    attempts: (existing?.attempts ?? 0) + 1,
    correct: (existing?.correct ?? 0) + (isCorrect ? 1 : 0),
    streak: nextStreak,
    lastAnswer: selectedAnswer,
    lastCorrect: isCorrect,
    updatedAt: now.toISOString(),
    intervalHours,
    nextReviewAt,
    avgTimeSec,
  };

  let nextQueue = [...state.mistakeQueue];
  if (!isCorrect) {
    if (!nextQueue.includes(item.id)) nextQueue.push(item.id);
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
      const rate = mastery.lastCorrect
        ? Math.max(mastery.correct / mastery.attempts, 0.75)
        : mastery.correct / mastery.attempts;
      stats[axis].total += weight;
      stats[axis].correct += weight * rate;
      stats[axis].diffSum += weight * item.difficulty;
    }
  }

  for (const exam of state.examHistory.slice(-5)) {
    for (const ans of exam.answers) {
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
    const evidenceWeight = Math.min(0.75, s.total / 18);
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

  const baselineWeighted =
    state.baseline.skills.listening * 0.24 +
    state.baseline.skills.reading * 0.2 +
    state.baseline.skills.grammar * 0.18 +
    state.baseline.skills.vocabulary * 0.14 +
    state.baseline.skills.inferential * 0.14 +
    state.baseline.skills.literal * 0.1;

  const projectedOverall = Math.max(
    500,
    Math.min(800, Math.round(state.baseline.overall + (weighted - baselineWeighted))),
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
): EltisCoachItem[] {
  const projected = computeProjectedProfile(state, items);
  const topWeak1 = projected.priorityAxes[0];
  const topWeak2 = projected.priorityAxes[1];
  const nowMs = now.getTime();

  const scored = items.map((item) => {
    let roi = 0;
    const mastery = state.drillMastery[item.id];
    const isMistake = state.mistakeQueue.includes(item.id);
    if (isMistake) roi += 100;

    if (!mastery) {
      roi += 40;
    } else {
      const dueMs = Date.parse(mastery.nextReviewAt);
      const isDue = Number.isFinite(dueMs) && dueMs <= nowMs;
      if (isDue) roi += 65;
      else if (mastery.lastCorrect) roi -= 80;
      if (mastery.avgTimeSec > item.targetSec * 1.25) roi += 22;
    }

    if (item.axes.includes(topWeak1)) roi += 50;
    else if (item.axes.includes(topWeak2)) roi += 35;

    if (item.difficulty === 5) roi += 12;
    else if (item.difficulty === 4) roi += 6;

    return { item, roi };
  });

  scored.sort((a, b) => b.roi - a.roi || b.item.difficulty - a.item.difficulty);
  return scored.slice(0, count).map((entry) => entry.item);
}

export type MicroSkillStat = {
  microSkill: string;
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
export function extractEvidenceHighlight(
  sourceText: string,
  evidenceCue: string,
): { before: string; match: string; after: string } | null {
  if (!sourceText || !evidenceCue) return null;
  const cleaned = evidenceCue.replace(/[“”"']/g, "").trim();
  if (!cleaned) return null;

  const lowerSource = sourceText.toLowerCase();
  const rawChunks = cleaned
    .split(/\.{3}|…/)
    .map((chunk) => chunk.trim().replace(/^[,;:\-–—]+|[,;:\-–—.]+$/g, "").trim())
    .filter((chunk) => chunk.length >= 10)
    .sort((a, b) => b.length - a.length);

  for (const chunk of rawChunks) {
    const idx = lowerSource.indexOf(chunk.toLowerCase());
    if (idx !== -1) {
      return {
        before: sourceText.slice(0, idx),
        match: sourceText.slice(idx, idx + chunk.length),
        after: sourceText.slice(idx + chunk.length),
      };
    }
  }

  // Fallback: try overlapping 4-word windows from the longest chunk
  const words = cleaned.replace(/[.,;:!?]/g, " ").split(/\s+/).filter(Boolean);
  for (let len = Math.min(6, words.length); len >= 4; len--) {
    for (let start = 0; start <= words.length - len; start++) {
      const sub = words.slice(start, start + len).join(" ");
      if (sub.length < 12) continue;
      const idx = lowerSource.indexOf(sub.toLowerCase());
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

export function orderEltisOptions(item: EltisCoachItem, position: number, sessionId: string): string[] {
  const block = `${sessionId}:${Math.floor(position / 4)}`;
  const slots = [0, 1, 2, 3];
  let hash = Array.from(block).reduce((value, char) => Math.imul(value, 31) + char.charCodeAt(0), 0) >>> 0;
  for (let index = slots.length - 1; index > 0; index--) {
    hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0;
    const swap = (hash >>> 8) % (index + 1);
    [slots[index], slots[swap]] = [slots[swap], slots[index]];
  }
  const distractors = item.options.filter((option) => option !== item.answer);
  const shift = (position + hash) % distractors.length;
  const options = [...distractors.slice(shift), ...distractors.slice(0, shift)];
  options.splice(slots[position % 4], 0, item.answer);
  return options;
}

export function selectExamBlueprint(items: EltisCoachItem[], mode: EltisExamMode): EltisCoachItem[] {
  const listening = items.filter((item) => item.section === "Listening");
  const reading = items.filter((item) => item.section === "Reading");

  const orderListening = (pool: EltisCoachItem[]) => {
    const order = { directions: 0, math: 1, dialogue: 2, lecture: 3, vocabulary: 4, grammar: 5, passage: 6 } as const;
    return [...pool].sort((a, b) => order[a.part] - order[b.part] || a.id.localeCompare(b.id));
  };

  if (mode === "sprint-24") {
    const lPick = [
      ...listening.filter((i) => i.part === "directions").slice(0, 3),
      ...listening.filter((i) => i.part === "math").slice(0, 2),
      ...listening.filter((i) => i.part === "dialogue").slice(0, 3),
      ...listening.filter((i) => i.part === "lecture").slice(0, 4),
    ].slice(0, 12);

    const vocabPick = reading.filter((i) => i.part === "vocabulary").slice(0, 4);
    const grammarPick = reading.filter((i) => i.part === "grammar").slice(0, 4);
    const passagePick = reading.filter((i) => i.part === "passage").slice(0, 4);

    return [...orderListening(lPick), ...vocabPick, ...grammarPick, ...passagePick];
  }

  const lPick = [
    ...listening.filter((i) => i.part === "directions").slice(0, 6),
    ...listening.filter((i) => i.part === "math").slice(0, 5),
    ...listening.filter((i) => i.part === "dialogue").slice(0, 6),
    ...listening.filter((i) => i.part === "lecture").slice(0, 7),
  ];
  for (const extra of listening) {
    if (lPick.length >= 24) break;
    if (!lPick.some((i) => i.id === extra.id)) lPick.push(extra);
  }

  const vocabPick = reading.filter((i) => i.part === "vocabulary").slice(0, 6);
  const grammarPick = reading.filter((i) => i.part === "grammar").slice(0, 8);
  const passagePool = reading.filter((i) => i.part === "passage");
  const passagePick: EltisCoachItem[] = [];
  for (const item of passagePool) {
    if (passagePick.length >= 12) break;
    passagePick.push(item);
  }

  return [...orderListening(lPick.slice(0, 24)), ...vocabPick, ...grammarPick, ...passagePick.slice(0, 12)];
}

export function buildExamReport(
  items: EltisCoachItem[],
  active: EltisActiveExam,
  durationSec: number,
): EltisExamRecord {
  const itemById = new Map(items.map((item) => [item.id, item]));
  const selectedItems = active.itemIds.map((id) => itemById.get(id)).filter((item): item is EltisCoachItem => Boolean(item));
  const answers = selectedItems.map((item) => ({
    itemId: item.id,
    selected: active.answers[item.id] ?? "",
    correct: active.answers[item.id] === item.answer,
  }));

  const correct = answers.filter((a) => a.correct).length;
  const total = selectedItems.length;
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
  const avgDiff = total > 0 ? selectedItems.reduce((acc, item) => acc + item.difficulty, 0) / total : 4.2;
  const estimatedScore = estimateScaledScore(correct, total, avgDiff);
  const estimatedLevel = levelForScore(estimatedScore);

  const axisScores = {} as Record<EltisDiagnosticAxis, number>;
  for (const axis of ELTIS_AXES) {
    const axisItems = selectedItems.filter((item) => item.axes.includes(axis));
    if (axisItems.length === 0) {
      axisScores[axis] = estimatedScore;
      continue;
    }
    const axisCorrect = axisItems.filter((item) => active.answers[item.id] === item.answer).length;
    const axisAvgDiff = axisItems.reduce((acc, item) => acc + item.difficulty, 0) / axisItems.length;
    axisScores[axis] = estimateScaledScore(axisCorrect, axisItems.length, axisAvgDiff);
  }

  return {
    id: active.id,
    mode: active.mode,
    completedAt: new Date().toISOString(),
    durationSec: Math.max(1, durationSec),
    total,
    correct,
    percent,
    estimatedScore,
    estimatedLevel,
    axisScores,
    answers,
  };
}
