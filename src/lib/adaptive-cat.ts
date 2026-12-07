import { ELTIS_AXES, levelForScore } from "./eltis-coach-state.ts";
import type {
  EltisCoachItem,
  EltisDiagnosticAxis,
  EltisOfficialBaseline,
} from "./eltis-coach-types.ts";

export type BayesianObservation = {
  difficulty: number;
  correct: boolean;
};

export type BayesianPosterior = {
  grid: number[];
  weights: number[];
  totalWeight: number;
  expectedTheta: number;
  bestIndex: number;
  bestProbability: number;
};

export function estimateBayesianTheta(
  observations: readonly BayesianObservation[],
  options?: {
    grid?: number[];
    priorMean?: number;
    priorVariance?: number;
    discrimination?: number;
    guessing?: number;
  },
): BayesianPosterior {
  const grid =
    options?.grid ?? Array.from({ length: 121 }, (_, i) => -0.5 + i * 0.05);
  const priorMean = options?.priorMean ?? 2.5;
  const priorVariance = options?.priorVariance ?? 9;
  const a = options?.discrimination ?? 1.7;
  const c = options?.guessing ?? 0.25;

  const logs = grid.map((theta) =>
    observations.reduce(
      (sum, obs) => {
        const p = c + (1 - c) / (1 + Math.exp(-(theta - obs.difficulty) * a));
        return sum + Math.log(obs.correct ? p : 1 - p);
      },
      -((theta - priorMean) ** 2) / (2 * priorVariance),
    ),
  );

  const maxLog = Math.max(...logs);
  const weights = logs.map((v) => Math.exp(v - maxLog));
  const totalWeight = weights.reduce((acc, w) => acc + w, 0);

  let bestIndex = 0;
  let bestWeight = -1;
  let expectedTheta = 0;

  for (let i = 0; i < grid.length; i++) {
    const w = weights[i] / totalWeight;
    expectedTheta += w * grid[i];
    if (weights[i] > bestWeight) {
      bestWeight = weights[i];
      bestIndex = i;
    }
  }

  return {
    grid,
    weights,
    totalWeight,
    expectedTheta,
    bestIndex,
    bestProbability: bestWeight / totalWeight,
  };
}

export function selectNextAdaptiveItem<T extends { id: string }>(
  pool: readonly T[],
  answeredIds: ReadonlySet<string>,
  getDifficulty: (item: T) => number,
  targetTheta: number,
  getMissingPriority?: (item: T) => number,
): T | null {
  const remaining = pool.filter((item) => !answeredIds.has(item.id));
  if (remaining.length === 0) return null;

  remaining.sort((a, b) => {
    const prioA = getMissingPriority ? getMissingPriority(a) : 0;
    const prioB = getMissingPriority ? getMissingPriority(b) : 0;
    if (prioA !== prioB) return prioA - prioB;
    const diffDist =
      Math.abs(getDifficulty(a) - targetTheta) -
      Math.abs(getDifficulty(b) - targetTheta);
    if (Math.abs(diffDist) > 1e-6) return diffDist;
    return a.id.localeCompare(b.id);
  });

  return remaining[0] ?? null;
}

// ============================================================================
// ELTiS 2.0 Quick Adaptive Diagnostic (16-18 items across 6 axes + Listening)
// ============================================================================

export const ELTIS_DIAGNOSTIC_MIN_ITEMS = 16;
export const ELTIS_DIAGNOSTIC_MAX_ITEMS = 18;

const AXIS_MINIMUM_COVERAGE: Record<EltisDiagnosticAxis, number> = {
  listening: 4,
  reading: 3,
  grammar: 3,
  vocabulary: 2,
  literal: 2,
  inferential: 2,
};

export type EltisDiagnosticAnswer = {
  itemId: string;
  selected: string;
  correct: boolean;
  difficulty: number;
  axes: EltisDiagnosticAxis[];
  section: "Listening" | "Reading";
};

export type EltisDiagnosticState = {
  answers: EltisDiagnosticAnswer[];
  currentItemId: string | null;
  complete: boolean;
};

function getEltisDiagnosticPool(items: readonly EltisCoachItem[]): EltisCoachItem[] {
  // Strictly exclude pool === "exam" so official timed simulations remain 100% unseen.
  const eligible = items.filter(
    (item) => item.pool === "diagnostic" || item.pool === "training",
  );
  return eligible.length > 0 ? eligible : items.filter((item) => item.pool !== "exam");
}

function axisCoverageCounts(answers: readonly EltisDiagnosticAnswer[]): Record<EltisDiagnosticAxis, number> {
  const counts = Object.fromEntries(ELTIS_AXES.map((a) => [a, 0])) as Record<EltisDiagnosticAxis, number>;
  for (const ans of answers) {
    for (const axis of ans.axes) {
      counts[axis] = (counts[axis] ?? 0) + 1;
    }
  }
  return counts;
}

function nextEltisDiagnosticItemId(
  pool: readonly EltisCoachItem[],
  answers: readonly EltisDiagnosticAnswer[],
): string | null {
  if (answers.length >= ELTIS_DIAGNOSTIC_MAX_ITEMS) return null;

  const answeredIds = new Set(answers.map((a) => a.itemId));
  const counts = axisCoverageCounts(answers);
  const missingAxes = new Set<EltisDiagnosticAxis>(
    ELTIS_AXES.filter((axis) => counts[axis] < AXIS_MINIMUM_COVERAGE[axis]),
  );

  if (answers.length >= ELTIS_DIAGNOSTIC_MIN_ITEMS && missingAxes.size === 0) {
    return null;
  }

  const posterior = estimateBayesianTheta(
    answers.map((a) => ({ difficulty: a.difficulty, correct: a.correct })),
    {
      grid: Array.from({ length: 41 }, (_, i) => 1 + i * 0.1), // 1.0 .. 5.0
      priorMean: 3.0,
      priorVariance: 1.44,
      discrimination: 1.5,
      guessing: 0.25,
    },
  );

  const targetDifficulty = answers.length === 0 ? 3.0 : posterior.expectedTheta;

  const picked = selectNextAdaptiveItem(
    pool,
    answeredIds,
    (item) => item.difficulty,
    targetDifficulty,
    (item) => {
      const coversMissing = item.axes.some((axis) => missingAxes.has(axis));
      if (coversMissing) {
        // Prefer Listening early if listening coverage is still low
        return missingAxes.has("listening") && item.section === "Listening" ? -20 : -10;
      }
      return 0;
    },
  );

  return picked?.id ?? null;
}

export function startEltisDiagnostic(items: readonly EltisCoachItem[]): EltisDiagnosticState {
  const pool = getEltisDiagnosticPool(items);
  const currentItemId = nextEltisDiagnosticItemId(pool, []);
  return {
    answers: [],
    currentItemId,
    complete: currentItemId === null,
  };
}

export function answerEltisDiagnostic(
  state: EltisDiagnosticState,
  items: readonly EltisCoachItem[],
  itemId: string,
  selected: string,
): EltisDiagnosticState {
  if (state.complete || state.currentItemId !== itemId) {
    return state;
  }
  const item = items.find((i) => i.id === itemId);
  if (!item) return state;

  const nextAnswers: EltisDiagnosticAnswer[] = [
    ...state.answers,
    {
      itemId: item.id,
      selected,
      correct: selected === item.answer,
      difficulty: item.difficulty,
      axes: [...item.axes],
      section: item.section,
    },
  ];

  const pool = getEltisDiagnosticPool(items);
  const nextId = nextEltisDiagnosticItemId(pool, nextAnswers);

  return {
    answers: nextAnswers,
    currentItemId: nextId,
    complete: nextId === null,
  };
}

function thetaToEltisScore(theta: number): number {
  // Maps difficulty 1.0..5.0 to ELTiS 520..790 smoothly
  const normalized = Math.max(0, Math.min(1, (theta - 1) / 4));
  return Math.max(500, Math.min(800, Math.round(520 + normalized * 270)));
}

export function estimateEltisDiagnosticBaseline(
  state: EltisDiagnosticState,
  currentBaseline: EltisOfficialBaseline,
  now = new Date(),
): EltisOfficialBaseline {
  const grid = Array.from({ length: 41 }, (_, i) => 1 + i * 0.1);
  const overallPost = estimateBayesianTheta(
    state.answers.map((a) => ({ difficulty: a.difficulty, correct: a.correct })),
    { grid, priorMean: 3.0, priorVariance: 1.44, discrimination: 1.5, guessing: 0.25 },
  );
  const overall = thetaToEltisScore(overallPost.expectedTheta);

  const skills = { ...currentBaseline.skills };
  for (const axis of ELTIS_AXES) {
    const axisObs = state.answers
      .filter((a) => a.axes.includes(axis))
      .map((a) => ({ difficulty: a.difficulty, correct: a.correct }));
    if (axisObs.length === 0) {
      skills[axis] = overall;
      continue;
    }
    const axisPost = estimateBayesianTheta(axisObs, {
      grid,
      priorMean: overallPost.expectedTheta,
      priorVariance: 0.9,
      discrimination: 1.5,
      guessing: 0.25,
    });
    skills[axis] = thetaToEltisScore(axisPost.expectedTheta);
  }

  return {
    ...currentBaseline,
    hasOfficialReport: false,
    testDate: now.toISOString().slice(0, 10),
    overall,
    skills,
  };
}

export function getEltisDiagnosticMeta(state: EltisDiagnosticState) {
  return {
    answeredCount: state.answers.length,
    minItems: ELTIS_DIAGNOSTIC_MIN_ITEMS,
    maxItems: ELTIS_DIAGNOSTIC_MAX_ITEMS,
    overallLevelEstimate: levelForScore(
      thetaToEltisScore(
        estimateBayesianTheta(
          state.answers.map((a) => ({ difficulty: a.difficulty, correct: a.correct })),
          {
            grid: Array.from({ length: 41 }, (_, i) => 1 + i * 0.1),
            priorMean: 3.0,
            priorVariance: 1.44,
            discrimination: 1.5,
            guessing: 0.25,
          },
        ).expectedTheta,
      ),
    ),
  };
}
