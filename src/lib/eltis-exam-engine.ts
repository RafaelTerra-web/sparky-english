import {
  buildExamReport,
  ELTIS_BANK_VERSION,
  orderEltisOptions,
  selectExamBlueprint,
  type ExamBlueprintOptions,
} from "./eltis-coach-state.ts";
import type {
  EltisActiveExam,
  EltisCoachItem,
  EltisExamMode,
  EltisExamRecord,
  PublicEltisCoachItem,
  PublicEltisExamSession,
} from "./eltis-coach-types.ts";

export type ServerEltisExamSession = {
  id: string;
  mode: EltisExamMode;
  seed: string;
  bankVersion: string;
  itemIds: string[];
  shuffledOptions: Record<string, string[]>;
  section: "Listening" | "Reading";
  awaitingReadingStart: boolean;
  listeningCount: number;
  index: number;
  listeningDurationSec: number;
  readingDurationSec: number;
  sectionStartedAt: number;
  sectionDeadlineAt: number;
  startedAt: number;
  answers: Record<string, string>;
  flagged: string[];
  eliminated: Record<string, string[]>;
  playCounts: Record<string, number>;
  itemTimings: Record<string, number>;
  technicalFailures: string[];
};

export function getSectionDurationsSec(mode: EltisExamMode): {
  listeningDurationSec: number;
  readingDurationSec: number;
} {
  if (mode === "full-50") {
    return { listeningDurationSec: 35 * 60, readingDurationSec: 45 * 60 };
  }
  return { listeningDurationSec: 17 * 60 + 30, readingDurationSec: 22 * 60 + 30 };
}

export function createServerExamSession(
  items: EltisCoachItem[],
  mode: EltisExamMode,
  options?: ExamBlueprintOptions & { id?: string; now?: number },
): ServerEltisExamSession {
  const now = options?.now ?? Date.now();
  const id = options?.id ?? `exam-${now}-${Math.random().toString(36).slice(2, 8)}`;
  const seed = options?.seed ?? `seed-${now}`;
  const selected = selectExamBlueprint(items, mode, { ...options, seed });
  const listeningCount = selected.filter((i) => i.section === "Listening").length;
  const { listeningDurationSec, readingDurationSec } = getSectionDurationsSec(mode);

  const shuffledOptions: Record<string, string[]> = {};
  selected.forEach((item, idx) => {
    shuffledOptions[item.id] = orderEltisOptions(item, idx, id);
  });

  return {
    id,
    mode,
    seed,
    bankVersion: ELTIS_BANK_VERSION,
    itemIds: selected.map((i) => i.id),
    shuffledOptions,
    section: listeningCount > 0 ? "Listening" : "Reading",
    awaitingReadingStart: false,
    listeningCount,
    index: 0,
    listeningDurationSec,
    readingDurationSec,
    sectionStartedAt: now,
    sectionDeadlineAt: now + (listeningCount > 0 ? listeningDurationSec : readingDurationSec) * 1000,
    startedAt: now,
    answers: {},
    flagged: [],
    eliminated: {},
    playCounts: {},
    itemTimings: {},
    technicalFailures: [],
  };
}

export function toPublicEltisItem(
  item: EltisCoachItem,
  shuffledOptions?: string[],
): PublicEltisCoachItem {
  return {
    id: item.id,
    section: item.section,
    part: item.part,
    partLabel: item.partLabel,
    microSkill: item.microSkill,
    targetSec: item.targetSec,
    difficulty: item.difficulty,
    axes: [...item.axes],
    prompt: item.prompt,
    options: shuffledOptions ? [...shuffledOptions] : [...item.options],
    ...(item.audioId ? { audioId: item.audioId } : {}),
    ...(item.speakerLabel ? { speakerLabel: item.speakerLabel } : {}),
    ...(item.maxPlays ? { maxPlays: item.maxPlays } : {}),
    ...(item.passageTitle ? { passageTitle: item.passageTitle } : {}),
    ...(item.passageSubject ? { passageSubject: item.passageSubject } : {}),
    ...(item.passage ? { passage: item.passage } : {}),
    ...(item.dataTable ? { dataTable: item.dataTable } : {}),
    ...(item.visualScene ? { visualScene: item.visualScene } : {}),
  };
}

export function toPublicExamSession(
  session: ServerEltisExamSession,
  bankById: Map<string, EltisCoachItem>,
): PublicEltisExamSession {
  const publicItems: PublicEltisCoachItem[] = [];
  for (const id of session.itemIds) {
    const item = bankById.get(id);
    if (item) {
      publicItems.push(toPublicEltisItem(item, session.shuffledOptions[id]));
    }
  }
  return {
    id: session.id,
    mode: session.mode,
    bankVersion: session.bankVersion,
    section: session.section,
    awaitingReadingStart: session.awaitingReadingStart,
    listeningCount: session.listeningCount,
    total: publicItems.length,
    index: session.index,
    listeningDurationSec: session.listeningDurationSec,
    readingDurationSec: session.readingDurationSec,
    sectionStartedAt: session.sectionStartedAt,
    sectionDeadlineAt: session.sectionDeadlineAt,
    startedAt: session.startedAt,
    answers: { ...session.answers },
    flagged: [...session.flagged],
    eliminated: { ...session.eliminated },
    playCounts: { ...session.playCounts },
    technicalFailures: [...session.technicalFailures],
    items: publicItems,
  };
}

export function applyExamPlay(
  session: ServerEltisExamSession,
  audioKey: string,
  bankById: Map<string, EltisCoachItem>,
): { ok: true; session: ServerEltisExamSession } | { ok: false; error: string } {
  if (session.awaitingReadingStart || session.section !== "Listening") {
    return { ok: false, error: "Áudio disponível apenas durante a seção de Listening." };
  }
  const currentId = session.itemIds[session.index];
  const item = currentId ? bankById.get(currentId) : undefined;
  if (!item || item.section !== "Listening") {
    return { ok: false, error: "Questão atual não possui áudio." };
  }
  const expectedKey = item.audioId ?? item.id;
  if (audioKey !== expectedKey) {
    return { ok: false, error: "Identificador de áudio inválido." };
  }
  const maxPlays = item.maxPlays ?? (item.part === "math" ? 2 : 1);
  const used = session.playCounts[expectedKey] ?? 0;
  if (used >= maxPlays) {
    return { ok: false, error: "Limite de reproduções atingido para este áudio." };
  }
  return {
    ok: true,
    session: {
      ...session,
      playCounts: {
        ...session.playCounts,
        [expectedKey]: used + 1,
      },
    },
  };
}

export function startReadingSection(
  session: ServerEltisExamSession,
  now = Date.now(),
): ServerEltisExamSession {
  if (session.section === "Reading" && !session.awaitingReadingStart) {
    return session;
  }
  return {
    ...session,
    section: "Reading",
    awaitingReadingStart: false,
    index: Math.min(session.itemIds.length - 1, session.listeningCount),
    sectionStartedAt: now,
    sectionDeadlineAt: now + session.readingDurationSec * 1000,
  };
}

export function applyExamAnswer(
  session: ServerEltisExamSession,
  payload: {
    itemId?: string;
    selected?: string;
    elapsedSec?: number;
    targetIndex?: number;
    eliminated?: string[];
    flagged?: boolean;
  },
  bankById: Map<string, EltisCoachItem>,
  now = Date.now(),
): { ok: true; session: ServerEltisExamSession; finished?: boolean } | { ok: false; error: string } {
  if (session.awaitingReadingStart) {
    return { ok: false, error: "Inicie a seção de Reading antes de continuar." };
  }
  const currentId = session.itemIds[session.index];
  const item = currentId ? bankById.get(currentId) : undefined;
  if (!item) return { ok: false, error: "Questão inválida." };
  if (payload.itemId && payload.itemId !== currentId) {
    return { ok: false, error: "Questão fora de sincronia." };
  }

  const nextAnswers = { ...session.answers };
  if (typeof payload.selected === "string" && payload.selected) {
    if (!item.options.includes(payload.selected)) {
      return { ok: false, error: "Alternativa inválida." };
    }
    nextAnswers[currentId] = payload.selected;
  }

  const nextEliminated = { ...session.eliminated };
  if (Array.isArray(payload.eliminated)) {
    nextEliminated[currentId] = payload.eliminated.filter(
      (opt) => typeof opt === "string" && item.options.includes(opt),
    );
  }

  let nextFlagged = [...session.flagged];
  if (session.section === "Reading" && typeof payload.flagged === "boolean") {
    if (payload.flagged && !nextFlagged.includes(currentId)) {
      nextFlagged.push(currentId);
    } else if (!payload.flagged) {
      nextFlagged = nextFlagged.filter((id) => id !== currentId);
    }
  }

  const nextTimings = { ...session.itemTimings };
  if (typeof payload.elapsedSec === "number" && Number.isFinite(payload.elapsedSec) && payload.elapsedSec > 0) {
    nextTimings[currentId] = (nextTimings[currentId] ?? 0) + Math.min(3600, Math.round(payload.elapsedSec));
  }

  if (session.section === "Listening") {
    if (!nextAnswers[currentId]) {
      return { ok: false, error: "Selecione uma alternativa antes de avançar." };
    }
    const nextIdx = session.index + 1;
    if (nextIdx >= session.itemIds.length) {
      return {
        ok: true,
        finished: true,
        session: {
          ...session,
          answers: nextAnswers,
          eliminated: nextEliminated,
          itemTimings: nextTimings,
        },
      };
    }
    if (nextIdx >= session.listeningCount) {
      return {
        ok: true,
        session: {
          ...session,
          answers: nextAnswers,
          eliminated: nextEliminated,
          itemTimings: nextTimings,
          index: session.listeningCount,
          awaitingReadingStart: true,
        },
      };
    }
    return {
      ok: true,
      session: {
        ...session,
        answers: nextAnswers,
        eliminated: nextEliminated,
        itemTimings: nextTimings,
        index: nextIdx,
      },
    };
  }

  // Reading section: free navigation within [listeningCount, total - 1]
  const minReadingIdx = session.listeningCount;
  const maxReadingIdx = session.itemIds.length - 1;
  const requestedIndex =
    typeof payload.targetIndex === "number" && Number.isInteger(payload.targetIndex)
      ? Math.max(minReadingIdx, Math.min(maxReadingIdx, payload.targetIndex))
      : session.index;

  // Enforce section deadline if expired
  if (now > session.sectionDeadlineAt + 15000) {
    return {
      ok: true,
      finished: true,
      session: {
        ...session,
        answers: nextAnswers,
        flagged: nextFlagged,
        eliminated: nextEliminated,
        itemTimings: nextTimings,
      },
    };
  }

  return {
    ok: true,
    session: {
      ...session,
      answers: nextAnswers,
      flagged: nextFlagged,
      eliminated: nextEliminated,
      itemTimings: nextTimings,
      index: requestedIndex,
    },
  };
}

export function applyExamTechnicalFailure(
  session: ServerEltisExamSession,
  itemId: string,
): ServerEltisExamSession {
  const failures = Array.from(new Set([...session.technicalFailures, itemId]));
  const nextIdx = session.index + 1;
  const awaitingReadingStart =
    session.section === "Listening" && nextIdx >= session.listeningCount && nextIdx < session.itemIds.length;
  return {
    ...session,
    technicalFailures: failures,
    index: Math.min(session.itemIds.length - 1, nextIdx),
    awaitingReadingStart,
  };
}

export function gradeServerExam(
  session: ServerEltisExamSession,
  bankItems: EltisCoachItem[],
  now = Date.now(),
): { report: EltisExamRecord; reviewItems: EltisCoachItem[] } {
  const durationSec = Math.max(1, Math.round((now - session.startedAt) / 1000));
  const activeProxy: EltisActiveExam = {
    id: session.id,
    mode: session.mode,
    seed: session.seed,
    bankVersion: session.bankVersion,
    itemIds: session.itemIds,
    index: session.index,
    answers: session.answers,
    eliminated: session.eliminated,
    playCounts: session.playCounts,
    itemTimings: session.itemTimings,
    technicalFailures: session.technicalFailures,
    startedAt: session.startedAt,
    elapsedSec: durationSec,
  };
  const report = buildExamReport(bankItems, activeProxy, durationSec);
  const bankById = new Map(bankItems.map((i) => [i.id, i]));
  const reviewItems = session.itemIds
    .map((id) => bankById.get(id))
    .filter((i): i is EltisCoachItem => Boolean(i));
  return { report, reviewItems };
}
