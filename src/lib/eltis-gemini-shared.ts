import type {
  EltisActiveStudyContext,
  EltisCoachItem,
  EltisConfusingPair,
  EltisDiagnosticAxis,
  EltisTab,
} from "./eltis-coach-types.ts";
import {
  sanitizePedagogicalHighlights,
  type PedagogicalHighlightCue,
} from "./eltis-pedagogical-highlighter.ts";

export type EltisTutorDirector = {
  openTab?: EltisTab;
  startAxis?: EltisDiagnosticAxis;
  startMicroSkill?: string;
  openMistakes?: boolean;
  startOptimal?: boolean;
  startExamMode?: "sprint-24" | "full-50";
  openLessonId?: string;
  switchToTraditional?: boolean;
  actionLabel?: string;
  highlightRule?: string;
};

export type EltisExplanationMode =
  | "quick"
  | "full"
  | "word_by_word"
  | "grammar"
  | "why_missed"
  | "similar_question";

export type EltisAskProfessorOverride = {
  item?: EltisCoachItem;
  selectedAnswer?: string;
  wasCorrect?: boolean;
  explanationMode?: EltisExplanationMode;
  source?: "drill" | "exam-review" | "lesson";
  activityLabel?: string;
};

export type EltisLiveDrillContext = {
  item: EltisCoachItem;
  selectedAnswer?: string;
  wasCorrect?: boolean;
  checked: boolean;
  elapsedSec?: number;
  activityLabel?: string;
};

export type EltisTutorContext = {
  projectedOverall?: number;
  baselineOverall?: number;
  targetScore?: number;
  daysUntilExam?: number | null;
  weakestAxes?: EltisDiagnosticAxis[];
  recentWeakMicroSkills?: string[];
  recentMistakeSkills?: string[];
  unseenAccuracyPct?: number | null;
  studyPlanMinutes?: number;
  currentTab?: EltisTab;
  activityLabel?: string;
  screenSummary?: string;
  examActive?: boolean;
  explanationMode?: EltisExplanationMode;
  activeStudyContext?: EltisActiveStudyContext;
  currentItem?: {
    id?: string;
    partLabel?: string;
    microSkill?: string;
    prompt?: string;
    answer?: string;
    checked?: boolean;
    selectedAnswer?: string;
    wasCorrect?: boolean;
    options?: string[];
    explanationPt?: string;
    trapPt?: string;
    evidenceCue?: string;
    distractorNotesPt?: Record<string, string>;
    wordGlossPt?: Record<string, string>;
    confusingPairsPt?: EltisConfusingPair[];
    passage?: string;
    transcript?: string;
    elapsedSec?: number;
    targetSec?: number;
  };
};

export type EltisTutorResponse = {
  answer: string;
  englishExample?: string;
  memoryRule?: string;
  highlights?: PedagogicalHighlightCue[];
  director?: EltisTutorDirector;
  source: string;
};

export { sanitizePedagogicalHighlights };

export function sanitizeTutorAnswer(input: string): string {
  return input
    .replace(/\*\*([^*\r\n]+)\*\*/g, "$1")
    .replace(/\[[^\]\r\n]*\]|\*[^*\r\n]+\*/g, "")
    .replace(/^[\t ]*(?:[-•][\t ]+)?(?:tom:|instruç(?:ão|ões):|tone:|directions?:|fale[\t ]|leia[\t ])[^\r\n]*$/gim, "")
    .replace(/\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function sanitizeEltisSpeechText(input: string): string {
  return sanitizeTutorAnswer(input)
    .replace(/→/g, " para ")
    .replace(/−(\d)/g, " menos $1 ")
    .replace(/÷/g, " dividido por ")
    .replace(/×/g, " vezes ")
    .replace(/ELTiS/g, "Eltis")
    .replace(/[_`#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function splitTextForTts(input: string, maxChunkChars = 1000, maxChunks = 4): string[] {
  const clean = sanitizeEltisSpeechText(input);
  if (!clean) return [];
  if (clean.length <= maxChunkChars) return [clean];

  const sentences = clean
    .split(/(?<=[.!?…;])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = "";

  const pushPiece = (piece: string) => {
    if (!piece) return;
    if (piece.length <= maxChunkChars) {
      if (!current) {
        current = piece;
      } else if (current.length + 1 + piece.length <= maxChunkChars) {
        current = `${current} ${piece}`;
      } else {
        chunks.push(current);
        current = piece;
      }
      return;
    }
    // Split an oversized single sentence cleanly on word boundaries
    const words = piece.split(/\s+/);
    for (const word of words) {
      if (!current) {
        current = word.slice(0, maxChunkChars);
      } else if (current.length + 1 + word.length <= maxChunkChars) {
        current = `${current} ${word}`;
      } else {
        chunks.push(current);
        current = word.slice(0, maxChunkChars);
      }
    }
  };

  for (const sentence of sentences) {
    pushPiece(sentence);
    if (chunks.length >= maxChunks) break;
  }
  if (current && chunks.length < maxChunks) {
    chunks.push(current);
  }
  return chunks.slice(0, maxChunks);
}

const VALID_TABS = new Set<EltisTab>(["dashboard", "lessons", "drills", "exam", "strategy", "settings"]);
const VALID_AXES = new Set<EltisDiagnosticAxis>([
  "listening",
  "reading",
  "vocabulary",
  "grammar",
  "literal",
  "inferential",
]);

export function sanitizeEltisDirector(raw: unknown): EltisTutorDirector | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const d = raw as Record<string, unknown>;
  const out: EltisTutorDirector = {};
  if (typeof d.openTab === "string" && VALID_TABS.has(d.openTab as EltisTab)) {
    out.openTab = d.openTab as EltisTab;
  }
  if (typeof d.startAxis === "string" && VALID_AXES.has(d.startAxis as EltisDiagnosticAxis)) {
    out.startAxis = d.startAxis as EltisDiagnosticAxis;
  }
  if (typeof d.startMicroSkill === "string" && d.startMicroSkill.trim()) {
    out.startMicroSkill = d.startMicroSkill.trim().slice(0, 80);
  }
  if (d.openMistakes === true) out.openMistakes = true;
  if (d.startOptimal === true) out.startOptimal = true;
  if (d.startExamMode === "sprint-24" || d.startExamMode === "full-50") {
    out.startExamMode = d.startExamMode;
  }
  if (
    typeof d.openLessonId === "string" &&
    /^[a-z0-9-]{3,50}$/.test(d.openLessonId.trim())
  ) {
    out.openLessonId = d.openLessonId.trim();
  }
  if (d.switchToTraditional === true) out.switchToTraditional = true;
  if (typeof d.actionLabel === "string" && d.actionLabel.trim()) {
    out.actionLabel = d.actionLabel.trim().slice(0, 64);
  }
  if (typeof d.highlightRule === "string" && d.highlightRule.trim()) {
    out.highlightRule = d.highlightRule.trim().slice(0, 60);
  }
  return Object.keys(out).length ? out : undefined;
}

function keepPresentHighlights(
  answer: string,
  candidates: PedagogicalHighlightCue[],
): PedagogicalHighlightCue[] | undefined {
  const valid = candidates.filter((c) => c.phrase && answer.includes(c.phrase));
  return valid.length ? valid : undefined;
}

export function textContainsAnswerLeak(text: string | undefined, answer: string | undefined): boolean {
  if (!text || !answer) return false;
  const cleanAns = answer.trim();
  if (cleanAns.length < 2) return false;
  const escaped = cleanAns.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(?:^|[^\\p{L}\\p{N}])${escaped}(?=$|[^\\p{L}\\p{N}])`, "iu");
  return pattern.test(text);
}

function buildUncheckedSocraticResponse(
  question: string,
  item: NonNullable<EltisTutorContext["currentItem"]>,
): EltisTutorResponse {
  const q = question.toLowerCase();
  const safeSkill =
    item.microSkill && !textContainsAnswerLeak(item.microSkill, item.answer)
      ? item.microSkill
      : item.partLabel && !textContainsAnswerLeak(item.partLabel, item.answer)
        ? item.partLabel
        : "esta questão";
  const hasStimulus = Boolean(item.passage || item.transcript);
  const safeTrap =
    item.trapPt && !textContainsAnswerLeak(item.trapPt, item.answer)
      ? item.trapPt
      : "desconfie de alternativas que repetem palavras do enunciado mudando a lógica ou usando extremos.";
  const safeCue =
    item.evidenceCue && !textContainsAnswerLeak(item.evidenceCue, item.answer)
      ? item.evidenceCue
      : "";
  const selectedPart =
    item.selectedAnswer && !textContainsAnswerLeak(item.selectedAnswer, item.answer)
      ? `Vejo que você está considerando "${item.selectedAnswer}". Antes de confirmar, faça um teste rápido: ela realmente fecha o sentido e a estrutura gramatical pedidos pelo enunciado? `
      : item.selectedAnswer
        ? "Vejo que você já marcou uma opção provisória. Antes de confirmar, faça um teste rápido: ela realmente fecha o sentido e a estrutura pedidos pelo enunciado? "
        : "";
  const retryTone =
    q.includes("não entendi") || q.includes("nao entendi") || q.includes("de outro jeito")
      ? "Vamos olhar por outro ângulo, sem dar spoiler da resposta! "
      : "Como você ainda não verificou esta questão, não vou revelar a resposta certa — vamos achar a pista juntas! ";
  const cuePart = safeCue
    ? `Concentre-se na pista do texto ligada a "${safeCue}" e pergunte qual relação lógica ela exige. `
    : hasStimulus
      ? "Volte ao trecho principal do texto ou áudio e encontre a palavra de conexão que define tempo, contraste ou causa. "
      : "Observe exatamente o que vem imediatamente antes e depois da lacuna no enunciado para identificar a estrutura pedida. ";
  const optionsHint =
    Array.isArray(item.options) && item.options.length >= 2
      ? "Compare as opções eliminando primeiro as que quebram essa estrutura ou inventam informação. "
      : "";

  const answer =
    `${retryTone}${selectedPart}O foco aqui é ${safeSkill}. ${cuePart}${optionsHint}Cuidado com a armadilha: ${safeTrap} Qual alternativa sobra quando você testa essa pista?`.replace(
      /\s+/g,
      " ",
    ).trim();

  return {
    answer,
    memoryRule: "Sem spoiler: ache a pista -> elimine a armadilha -> confirme",
    highlights: keepPresentHighlights(answer, [
      { phrase: "não vou revelar a resposta certa", tone: "focus" },
      { phrase: "sem dar spoiler", tone: "focus" },
      { phrase: safeSkill, tone: "rule" },
      { phrase: "pista", tone: "rule" },
      { phrase: "armadilha", tone: "trap" },
    ]),
    source: "tutor-socratic",
  };
}

export function buildTutorSystemContext(context?: EltisTutorContext): string {
  if (!context) return "";
  const parts: string[] = [];
  if (context.activityLabel) {
    parts.push(`Atividade atual na tela: ${context.activityLabel.slice(0, 120)}.`);
  }
  if (context.screenSummary) {
    parts.push(`Estado factual da tela: ${context.screenSummary.slice(0, 180)}.`);
  }
  const study = context.activeStudyContext;
  if (study?.title) {
    const kindLabel = study.kind === "video" ? "Videoaula ativa" : "Aula de inglês ativa";
    const summaryPart = study.summaryPt ? ` Resumo: ${study.summaryPt.slice(0, 220)}.` : "";
    const pointsPart =
      Array.isArray(study.keyPoints) && study.keyPoints.length > 0
        ? ` Pontos-chave: ${study.keyPoints.slice(0, 5).join(" | ").slice(0, 280)}.`
        : "";
    parts.push(`${kindLabel}: "${study.title}".${summaryPart}${pointsPart}`);
  }
  return parts.join("\n");
}

function buildActiveStudyFallbackResponse(
  question: string,
  study: EltisActiveStudyContext,
): EltisTutorResponse | null {
  const q = question.toLowerCase();
  const title = study.title.trim();
  const summary = study.summaryPt?.trim();
  const keyPoints = Array.isArray(study.keyPoints)
    ? study.keyPoints.map((p) => p.trim()).filter(Boolean)
    : [];
  const firstPoints = keyPoints.slice(0, 2).join("; ");

  const asksTrap =
    q.includes("armadilha") || q.includes("português") || q.includes("portugues") || q.includes("erro comum");
  if (asksTrap) {
    const answer =
      `Na aula "${title}", a principal armadilha de quem fala português é traduzir palavra por palavra em vez de olhar a estrutura que o inglês exige.${summary ? ` Lembre da ideia central: ${summary}` : ""}${firstPoints ? ` Fique de olho nestes pontos: ${firstPoints}.` : ""} Antes de marcar uma resposta, confira o tempo verbal e a palavra de ligação que comanda a frase.`.replace(
        /\s+/g,
        " ",
      ).trim();
    return {
      answer,
      memoryRule: `${title.slice(0, 36)}: observe a estrutura em inglês, não a tradução literal`,
      highlights: keepPresentHighlights(answer, [
        { phrase: "armadilha", tone: "trap" },
        { phrase: "traduzir palavra por palavra", tone: "trap" },
        { phrase: "estrutura", tone: "rule" },
      ]),
      source: "tutor",
    };
  }

  const asksEasyQuestion =
    q.includes("pergunta fácil") ||
    q.includes("pergunta facil") ||
    q.includes("me testa") ||
    q.includes("mini exercício") ||
    q.includes("mini exercicio");
  if (asksEasyQuestion) {
    const answer =
      `Vamos fazer um teste rápido e tranquilo sobre "${title}"!${firstPoints ? ` Pensando em ${firstPoints}, ` : " "}tente montar ou explicar com suas palavras uma frase simples da rotina escolar aplicando esse tema. Me manda sua tentativa aqui que eu corrijo passo a passo com você!`.replace(
        /\s+/g,
        " ",
      ).trim();
    return {
      answer,
      memoryRule: `Prática ativa: criar 1 frase simples fixa "${title.slice(0, 30)}" muito mais rápido`,
      highlights: keepPresentHighlights(answer, [
        { phrase: "teste rápido", tone: "focus" },
        { phrase: "passo a passo", tone: "rule" },
      ]),
      source: "tutor",
    };
  }

  const asksExamples =
    q.includes("exemplo") ||
    q.includes("exemplos") ||
    q.includes("como usar") ||
    q.includes("explica") ||
    q.includes("resumo") ||
    q.includes("essa aula") ||
    q.includes("esse tema") ||
    q.includes("esse vídeo") ||
    q.includes("esse video");
  if (asksExamples) {
    const answer =
      `Sobre "${title}": ${summary || "esse tema aparece o tempo todo em frases escolares e textos do exame."}${firstPoints ? ` Os pontos essenciais para lembrar são: ${firstPoints}.` : ""} Comece observando um exemplo curto, identifique quem faz a ação e qual palavra marca o sentido, e depois teste nos exercícios fáceis desta aula!`.replace(
        /\s+/g,
        " ",
      ).trim();
    return {
      answer,
      memoryRule: `${title.slice(0, 38)}: entenda o padrão e pratique primeiro no nível fácil`,
      highlights: keepPresentHighlights(answer, [
        { phrase: "pontos essenciais", tone: "rule" },
        { phrase: "exercícios fáceis", tone: "focus" },
      ]),
      director: {
        openTab: "lessons",
        actionLabel: "Continuar nesta aula",
        highlightRule: title.slice(0, 48),
      },
      source: "tutor",
    };
  }

  return null;
}

export function buildLocalEltisTutorResponse(
  question: string,
  context?: EltisTutorContext,
): EltisTutorResponse {
  if (context?.examActive) {
    return {
      answer:
        "Durante o simulado em modo prova real eu fico em silêncio para não invalidar seu resultado. Assim que você concluir, analisamos juntos cada questão e montamos seu plano de ataque!",
      source: "exam-lock",
    };
  }

  const q = question.toLowerCase();
  const mode = context?.explanationMode;
  const item = context?.currentItem;

  // Anti-spoiler guard: never reveal the correct answer while a drill item is still unchecked
  if (item?.prompt && item.checked === false) {
    return buildUncheckedSocraticResponse(question, item);
  }

  const activeStudy = context?.activeStudyContext;
  if (activeStudy?.title && !item?.prompt) {
    const contextualReply = buildActiveStudyFallbackResponse(question, activeStudy);
    if (contextualReply) {
      return contextualReply;
    }
  }

  const selectedDistractorNote =
    item?.selectedAnswer && item.distractorNotesPt?.[item.selectedAnswer]
      ? item.distractorNotesPt[item.selectedAnswer]
      : "";
  const isAskingDifferently =
    q.includes("não entendi") ||
    q.includes("nao entendi") ||
    q.includes("de outro jeito") ||
    q.includes("mais simples") ||
    q.includes("outra forma");

  if (isAskingDifferently) {
    if (item?.prompt) {
      const pickedPart =
        item.selectedAnswer && item.wasCorrect === false
          ? `Você marcou "${item.selectedAnswer}", que costuma parecer certa porque ${selectedDistractorNote ? selectedDistractorNote.charAt(0).toLowerCase() + selectedDistractorNote.slice(1) : item.trapPt || "parece fazer sentido na tradução literal do português"}. `
          : "";
      const cueText = item.evidenceCue ? `Passo 1: foque só nesta pista exata: "${item.evidenceCue}". ` : "Passo 1: isole a palavra-chave que comanda a frase. ";
      const step2 = item.explanationPt
        ? `Passo 2: entenda a lógica por trás — ${item.explanationPt} `
        : "Passo 2: pergunte qual relação lógica (tempo, contraste, condição ou consequência) liga as duas partes. ";
      const step3 = item.answer
        ? `Passo 3: por isso a alternativa correta é "${item.answer}". Qual palavra em inglês dessa frase ainda parece estranha para você?`
        : "Passo 3: elimine opções extremas e me diga qual palavra em inglês ainda parece estranha!";
      const answer = `Vamos mudar de abordagem e quebrar em 3 passos bem simples. ${pickedPart}${cueText}${step2}${step3}`.replace(/\s+/g, " ").trim();
      return {
        answer,
        englishExample: item.evidenceCue
          ? `Pista central: "${item.evidenceCue}"${item.answer ? ` -> Correta: "${item.answer}"` : ""}`
          : item.answer
            ? `Correta: "${item.answer}"`
            : undefined,
        memoryRule: item.microSkill
          ? `${item.microSkill}: 1) Pista -> 2) Lógica -> 3) Eliminar distratores`
          : "Quebre a frase: 1) Pista central -> 2) Relação lógica -> 3) Eliminar distratores",
        highlights: keepPresentHighlights(answer, [
          { phrase: "mudar de abordagem", tone: "focus" },
          { phrase: "pista exata", tone: "rule" },
          { phrase: "alternativa correta", tone: "rule" },
          { phrase: "tradução literal", tone: "trap" },
        ]),
        source: "tutor",
      };
    }
    return {
      answer:
        "Tudo bem, vamos tentar de outro jeito! Em vez de decorar a regra abstrata, pense numa frase curta do seu dia na escola e separe quem faz a ação (sujeito) do que acontece (verbo). Me diga qual palavra ou frase específica travou que eu desmonto palavra por palavra com você.",
      memoryRule: "Sem decorar: ache quem faz a ação + qual pista muda o sentido",
      highlights: [
        { phrase: "de outro jeito", tone: "focus" },
        { phrase: "palavra por palavra", tone: "rule" },
      ],
      source: "tutor",
    };
  }

  if (item?.prompt && mode === "word_by_word") {
    const contrastPart =
      item.selectedAnswer && item.wasCorrect === false
        ? ` Quando comparamos sua escolha ("${item.selectedAnswer}") com "${item.answer || ""}", veja o detalhe que muda tudo: ${selectedDistractorNote || item.trapPt || "a opção escolhida altera o sentido lógico da pista"}.`
        : "";
    const glossPart =
      item.wordGlossPt && Object.keys(item.wordGlossPt).length > 0
        ? ` Traduções-chave: ${Object.entries(item.wordGlossPt)
            .slice(0, 6)
            .map(([w, pt]) => `${w} = ${pt}`)
            .join("; ")}.`
        : "";
    const pairPart =
      item.confusingPairsPt && item.confusingPairsPt.length > 0
        ? ` Cuidado com o par confundível: ${item.confusingPairsPt[0].leftEn} (${item.confusingPairsPt[0].leftPt}) × ${item.confusingPairsPt[0].rightEn} (${item.confusingPairsPt[0].rightPt}).`
        : "";
    const answer = `Vamos desmontar a questão parte por parte. O enunciado pede: "${item.prompt}". A evidência-chave no estímulo é "${item.evidenceCue || item.answer || ""}". ${item.explanationPt || ""}${glossPart}${pairPart}${contrastPart} Observe como a alternativa correta ("${item.answer || ""}") respeita essa pista sem inventar informação fora do texto.`.replace(/\s+/g, " ").trim();
    return {
      answer,
      englishExample: item.evidenceCue || item.answer,
      memoryRule: "Leia pista -> traduza a função -> confira a paráfrase exata",
      highlights: keepPresentHighlights(answer, [
        { phrase: "parte por parte", tone: "focus" },
        { phrase: "evidência-chave", tone: "rule" },
        { phrase: "alternativa correta", tone: "rule" },
      ]),
      source: "tutor",
    };
  }

  if (item?.prompt && mode === "why_missed") {
    const picked = item.selectedAnswer
      ? `Você marcou "${item.selectedAnswer}", mas a correta é "${item.answer || ""}". `
      : "";
    const whyDistractorFailed =
      selectedDistractorNote ||
      item.trapPt ||
      "A alternativa marcada repete palavras conhecidas mas quebra a lógica exata do estímulo.";
    const cuePart = item.evidenceCue
      ? ` Olhe para a pista exata no estímulo: "${item.evidenceCue}". `
      : " ";
    const otherOptionsNote =
      Array.isArray(item.options) && item.options.length > 0 && item.answer
        ? `Entre as ${item.options.length} opções, só "${item.answer}" fecha exatamente com essa evidência.`
        : "";
    const pairPart =
      item.confusingPairsPt && item.confusingPairsPt.length > 0
        ? ` Lembre o par confundível: ${item.confusingPairsPt[0].leftEn} = ${item.confusingPairsPt[0].leftPt} × ${item.confusingPairsPt[0].rightEn} = ${item.confusingPairsPt[0].rightPt}.`
        : "";
    const answer = `${picked}${whyDistractorFailed}${cuePart}${item.explanationPt || "Compare a pista diretamente com o que o enunciado pergunta."}${pairPart} ${otherOptionsNote}`.replace(/\s+/g, " ").trim();
    return {
      answer,
      englishExample: item.evidenceCue
        ? `Pista: "${item.evidenceCue}" | Correta: "${item.answer || ""}"`
        : item.answer
          ? `Correta: "${item.answer}"`
          : undefined,
      memoryRule: item.microSkill
        ? `${item.microSkill}: confira a pista exata antes de marcar`
        : "Compare sua escolha com a evidência exata antes de confirmar",
      highlights: keepPresentHighlights(answer, [
        { phrase: "pista exata", tone: "rule" },
        { phrase: "evidência", tone: "rule" },
        { phrase: "correta", tone: "focus" },
      ]),
      source: "tutor",
    };
  }

  if (item?.prompt && mode === "similar_question") {
    return {
      answer: `Para testar se você dominou "${item.microSkill || "este ponto"}" sem decorar, tente esta prática rápida: identifique a pista de evidência em uma frase nova do mesmo tema e elimine opções que inventam informação fora do texto. Clique abaixo para abrir uma questão equivalente!`,
      memoryRule: "Transferência real = acertar o mesmo raciocínio em um contexto novo",
      director: {
        openTab: "drills",
        startMicroSkill: item.microSkill,
        actionLabel: "Praticar questão parecida agora",
        highlightRule: item.microSkill || "Transferência",
      },
      source: "tutor",
    };
  }

  if (
    item?.prompt &&
    (mode === "full" ||
      mode === "grammar" ||
      q.includes("essa") ||
      q.includes("quest") ||
      q.includes("por que") ||
      q.includes("explica") ||
      q.includes("errei") ||
      q.includes("alternativa") ||
      q.includes("opção") ||
      q.includes("opcao") ||
      q.includes("dúvida") ||
      q.includes("duvida"))
  ) {
    const pickedPart =
      item.selectedAnswer && item.wasCorrect === false
        ? `Você marcou "${item.selectedAnswer}", que falha porque ${selectedDistractorNote ? selectedDistractorNote.charAt(0).toLowerCase() + selectedDistractorNote.slice(1) : item.trapPt || "parece plausível na tradução literal, mas contradiz a pista"}. `
        : item.selectedAnswer && item.wasCorrect === true
          ? `Você mandou bem marcando "${item.selectedAnswer}"! `
          : "";
    const cuePart = item.evidenceCue ? `A pista decisiva é "${item.evidenceCue}". ` : "";
    const answer = `${pickedPart}${cuePart}${item.explanationPt || "Observe a estrutura central e elimine os extremos."} Atenção para não cair na pegadinha: ${item.trapPt || "opções erradas repetem palavras do texto mudando o sentido lógico."}`.replace(/\s+/g, " ").trim();
    return {
      answer,
      englishExample: item.evidenceCue && item.answer
        ? `Pista: "${item.evidenceCue}" -> "${item.answer}"`
        : item.answer
          ? `Resposta correta: "${item.answer}"`
          : undefined,
      memoryRule: item.microSkill ? `${item.microSkill}: confira a evidência antes de marcar` : undefined,
      highlights: keepPresentHighlights(answer, [
        { phrase: "pista decisiva", tone: "rule" },
        { phrase: "Atenção", tone: "trap" },
        { phrase: "pegadinha", tone: "trap" },
      ]),
      director: {
        openTab: "drills",
        startMicroSkill: item.microSkill,
        actionLabel: "Continuar praticando questões parecidas",
        highlightRule: item.partLabel?.slice(0, 42) || "Revisão da questão",
      },
      source: "tutor",
    };
  }

  if (q.includes("despite") || q.includes("although") || q.includes("even though")) {
    return {
      answer:
        "No ELTiS, 'although' e 'even though' exigem uma frase completa com sujeito e verbo. Já 'despite' e 'in spite of' são preposições seguidas de substantivo ou verbo com -ing. Olhe o que vem logo depois da lacuna: se não houver verbo conjugado, escolha 'despite'!",
      englishExample: "Despite the heavy rain (substantivo), we practiced. / Although it rained (sujeito + verbo), we practiced.",
      memoryRule: "Despite + substantivo/-ing  |  Although + sujeito + verbo",
      highlights: [
        { phrase: "sujeito e verbo", tone: "rule" },
        { phrase: "preposições", tone: "rule" },
        { phrase: "substantivo ou verbo com -ing", tone: "rule" },
        { phrase: "não houver verbo conjugado", tone: "trap" },
      ],
      director: {
        openTab: "drills",
        startAxis: "grammar",
        startMicroSkill: "Despite vs Although",
        actionLabel: "Treinar Despite vs Although",
        highlightRule: "Despite vs Although",
      },
      source: "tutor",
    };
  }

  if (q.includes("neither") || q.includes("nor") || q.includes("concord") || q.includes("subject")) {
    return {
      answer:
        "Duas regras de concordância em Gramática: em 'neither A nor B', o verbo concorda sempre com o termo mais próximo de 'nor'. E quando houver preposições como 'of' ou 'from' entre sujeito e verbo ('The collection of letters...'), corte mentalmente esse meio para achar o sujeito real!",
      englishExample: "Neither the coach nor the players WERE ready. / The collection of letters WAS donated.",
      memoryRule: "Neither A nor B → concorda com B | Corte 'of / from' p/ achar o sujeito",
      highlights: [
        { phrase: "Gramática", tone: "focus" },
        { phrase: "mais próximo", tone: "rule" },
        { phrase: "corte mentalmente", tone: "trap" },
        { phrase: "sujeito real", tone: "rule" },
      ],
      director: {
        openTab: "drills",
        startAxis: "grammar",
        actionLabel: "Treinar concordância na Gramática",
        highlightRule: "Concordância gramatical",
      },
      source: "tutor",
    };
  }

  if (q.includes("past perfect") || q.includes("had ") || q.includes("invers") || q.includes("condicional") || q.includes("if")) {
    return {
      answer:
        "Domine dois usos: 'had + particípio' mostra o que aconteceu antes de outro momento no passado. Já em textos formais, 'Had the team calibrated...' é igual a 'If the team had calibrated...' — a inversão dispensa o 'If'!",
      englishExample: "Had the team calibrated the sensor, the readings would not have drifted.",
      memoryRule: "Had + sujeito + particípio = If + sujeito + had + particípio",
      highlights: [
        { phrase: "antes de outro momento", tone: "rule" },
        { phrase: "inversão", tone: "trap" },
      ],
      director: {
        openLessonId: "b1-narrativas-02",
        startAxis: "grammar",
        actionLabel: "Abrir lição prática de Past Perfect",
        highlightRule: "Past Perfect & Condicionais",
      },
      source: "tutor",
    };
  }

  if (q.includes("simulado") || q.includes("prova") || q.includes("testar") || q.includes("tempo real")) {
    return {
      answer:
        "Um simulado cronometrado ajuda a sentir o ritmo da prova e a praticar sem dicas extras. O simulado rápido tem 24 questões e você pode começar agora!",
      memoryRule: "Apenas a parte de matemática toca 2x; instruções, diálogos e palestras tocam 1x",
      highlights: [
        { phrase: "simulado cronometrado", tone: "focus" },
        { phrase: "ritmo da prova", tone: "rule" },
        { phrase: "sem dicas extras", tone: "trap" },
      ],
      director: {
        openTab: "exam",
        startExamMode: "sprint-24",
        actionLabel: "Iniciar simulado rápido (24 questões)",
        highlightRule: "Simulado ELTiS 24 questões",
      },
      source: "tutor",
    };
  }

  if (
    q.includes("música") ||
    q.includes("musica") ||
    q.includes("verbo") ||
    q.includes("app padrão") ||
    q.includes("tradicional") ||
    q.includes("loja") ||
    q.includes("mascote")
  ) {
    return {
      answer:
        "Se quiser dar uma pausa do foco no ELTiS para treinar com músicas sincronizadas, verbos ou usar a loja do mascote, você pode ir direto para o Sparky Tradicional sem perder nada do seu progresso por aqui!",
      memoryRule: "Seu progresso nos dois modos fica sempre salvo automaticamente",
      highlights: [
        { phrase: "músicas sincronizadas", tone: "focus" },
        { phrase: "Sparky Tradicional", tone: "focus" },
        { phrase: "sem perder nada", tone: "rule" },
      ],
      director: {
        switchToTraditional: true,
        actionLabel: "Ir para o Sparky Tradicional",
        highlightRule: "Abrir Sparky Tradicional",
      },
      source: "tutor",
    };
  }

  if (q.includes("infer") || q.includes("entrelinha") || q.includes("subtexto") || q.includes("implic") || q.includes("interpre")) {
    return {
      answer:
        "Na leitura nas entrelinhas, corte primeiro opções exageradas com 'always', 'never' ou 'completely'. Nos diálogos, preste atenção ao que vem depois de 'but', 'still' ou 'the catch is'; nas histórias, observe gestos físicos que mostram emoção sem palavras explícitas.",
      englishExample: "Fique atento a frases com 'but...' ou 'the catch is...' — é ali que mora o ponto real.",
      memoryRule: "Corte extremos (always/never) e leia o que vem após 'but / still'",
      highlights: [
        { phrase: "leitura nas entrelinhas", tone: "focus" },
        { phrase: "opções exageradas", tone: "trap" },
        { phrase: "gestos físicos", tone: "rule" },
      ],
      director: {
        openTab: "drills",
        startAxis: "inferential",
        actionLabel: "Treinar leitura nas entrelinhas",
        highlightRule: "Leitura nas entrelinhas",
      },
      source: "tutor",
    };
  }

  if (q.includes("matem") || q.includes("math") || q.includes("equa") || q.includes("porcent") || q.includes("desconto")) {
    return {
      answer:
        "Nos problemas matemáticos falados, você ouve o áudio até 2 vezes. Na primeira audição anote os números e separe taxa fixa ('flat fee') de taxa variável ('per hour'). Lembre: '20% discount' multiplica por 0.80, e 'four greater than twice w' vira 2w + 4!",
      englishExample: "Flat fee $45 + $18 per hour <= $153  →  45 + 18h = 153",
      memoryRule: "Flat fee = fixo | Per hour = × variável | Less than = ordem invertida",
      highlights: [
        { phrase: "2 vezes", tone: "rule" },
        { phrase: "taxa fixa", tone: "rule" },
        { phrase: "taxa variável", tone: "rule" },
        { phrase: "0.80", tone: "rule" },
        { phrase: "2w + 4", tone: "rule" },
      ],
      director: {
        openTab: "drills",
        startAxis: "listening",
        actionLabel: "Treinar problemas de áudio",
        highlightRule: "Matemática falada no áudio",
      },
      source: "tutor",
    };
  }

  if (q.includes("plano") || q.includes("652") || q.includes("704") || q.includes("nivel 5") || q.includes("nível 5") || q.includes("comec") || q.includes("começ") || q.includes("estudar")) {
    return {
      answer: "O caminho mais eficiente hoje é revisar os erros recentes, fazer um bloco curto de Gramática e Entrelinhas e conferir sua evolução num simulado!",
      memoryRule: "Fórmula simples: Revisar erros → Bloco diário → Simulado de validação",
      highlights: [
        { phrase: "erros recentes", tone: "trap" },
        { phrase: "Gramática", tone: "focus" },
        { phrase: "Entrelinhas", tone: "focus" },
      ],
      director: {
        openTab: "drills",
        startOptimal: true,
        actionLabel: "Começar treino recomendado de hoje",
        highlightRule: "Treino de hoje",
      },
      source: "tutor",
    };
  }

  if (q.includes("erro") || q.includes("revis")) {
    return {
      answer:
        "Revise primeiro o que você errou e tente explicar por que a alternativa correta funciona. O Caderno de Erros reúne essas questões para você praticar de novo!",
      memoryRule: "Antes de refazer a questão, identifique onde ficou a dúvida",
      highlights: [
        { phrase: "por que a alternativa correta funciona", tone: "rule" },
        { phrase: "Caderno de Erros", tone: "focus" },
      ],
      director: {
        openTab: "drills",
        openMistakes: true,
        actionLabel: "Revisar meus erros agora",
        highlightRule: "Caderno de Erros",
      },
      source: "tutor",
    };
  }

  if (
    q.includes("videoaula") ||
    q.includes("video aula") ||
    q.includes("vídeo") ||
    q.includes("video") ||
    q.includes("como funciona o eltis") ||
    q.includes("o que cai no eltis") ||
    q.includes("como resolver o eltis")
  ) {
    return {
      answer:
        "Em Aulas, escolha Reading para gramática e interpretação ou Listening para praticar com exemplos falados. Cada tópico tem uma explicação e exercícios. Para ver o formato do exame, abra Vídeos de apoio.",
      memoryRule: "Estude o exemplo e pratique no exercício do mesmo tópico",
      highlights: [
        { phrase: "Reading", tone: "rule" },
        { phrase: "Listening", tone: "rule" },
        { phrase: "Vídeos de apoio", tone: "focus" },
      ],
      director: {
        openTab: "lessons",
        actionLabel: "Abrir aulas de inglês",
        highlightRule: "Aulas do ELTiS 2.0",
      },
      source: "tutor",
    };
  }

  if (activeStudy?.title && !item?.prompt) {
    const summaryBit = activeStudy.summaryPt ? ` ${activeStudy.summaryPt}` : "";
    return {
      answer:
        `Estou acompanhando com você a aula "${activeStudy.title}".${summaryBit} Pode me pedir mais exemplos em inglês, perguntar sobre a armadilha de português ou pedir uma pergunta fácil para testar o que acabou de ver!`.replace(
          /\s+/g,
          " ",
        ).trim(),
      memoryRule: `Foco atual: ${activeStudy.title.slice(0, 52)}`,
      source: "tutor",
    };
  }

  return {
    answer:
      "Pode tirar dúvidas de inglês em português, pedir exemplos falados ou me pedir para abrir um treino de Gramática, Leitura nas entrelinhas, Áudio ou um Simulado.",
    memoryRule: "Pergunte qualquer dúvida: regra, exemplo ou treino",
    director: {
      openTab: "drills",
      startOptimal: true,
      actionLabel: "Abrir treino recomendado",
      highlightRule: "Treino recomendado",
    },
    source: "tutor",
  };
}

export function resolveGeminiEndpoint(
  model: string,
  _apiKey: string,
  providerEnv = process.env.GEMINI_TTS_PROVIDER,
): { isVertex: boolean; url: string } {
  const isVertex = providerEnv === "vertex";

  const url = isVertex
    ? `https://aiplatform.googleapis.com/v1beta1/publishers/google/models/${model}:generateContent`
    : `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  return { isVertex, url };
}

export function redactGeminiSecrets(input: string): string {
  return input
    .replace(/AIza[\w-]+/g, "[redacted]")
    .replace(/AQ\.[\w.-]+/g, "[redacted]");
}

export function cleanGeminiTtsPcm(pcmBuffer: Buffer, sampleRate = 24000): Buffer {
  const totalSamples = Math.floor(pcmBuffer.length / 2);
  if (totalSamples < sampleRate * 0.25) return pcmBuffer;

  const win = Math.floor(0.02 * sampleRate);
  const checkStart = Math.max(0, totalSamples - Math.floor(0.95 * sampleRate));
  const windows: Array<{ s: number; rms: number }> = [];

  for (let s = checkStart; s + win <= totalSamples; s += win) {
    let sumSq = 0;
    for (let i = s; i < s + win; i++) {
      const v = pcmBuffer.readInt16LE(i * 2) / 32768;
      sumSq += v * v;
    }
    windows.push({ s, rms: Math.sqrt(sumSq / win) });
  }

  let cutSample = totalSamples;
  for (let i = windows.length - 1; i >= 12; i--) {
    const tFromEnd = (totalSamples - windows[i].s) / sampleRate;
    if (tFromEnd <= 0.5 && windows[i].rms > 0.05) {
      let j = i - 1;
      while (j >= 0 && windows[j].rms > 0.018) j--;
      const gapEnd = j;
      while (j >= 0 && windows[j].rms <= 0.018) j--;
      const burstWindows = i - gapEnd;
      const silenceWindows = gapEnd - j;
      // Only trim an isolated trailing click/burst (<= 140ms) preceded by >= 220ms of real silence,
      // never a normal voiceless consonant closure inside final speech.
      if (silenceWindows >= 11 && burstWindows <= 7) {
        cutSample = Math.min(
          totalSamples,
          windows[j + 1].s + Math.floor(0.1 * sampleRate),
        );
        break;
      }
    }
  }

  const out = Buffer.from(pcmBuffer.subarray(0, cutSample * 2));
  const nSamples = Math.floor(out.length / 2);
  const fadeIn = Math.min(nSamples, Math.floor(0.01 * sampleRate));
  for (let i = 0; i < fadeIn; i++) {
    out.writeInt16LE(Math.round(out.readInt16LE(i * 2) * (i / fadeIn)), i * 2);
  }
  const fadeOut = Math.min(nSamples, Math.floor(0.015 * sampleRate));
  for (let i = 0; i < fadeOut; i++) {
    const idx = nSamples - fadeOut + i;
    const g = 0.5 * (1 + Math.cos((Math.PI * i) / fadeOut));
    out.writeInt16LE(Math.round(out.readInt16LE(idx * 2) * g), idx * 2);
  }
  return out;
}

export function pcm16ToWav(pcmBuffer: Buffer, sampleRate = 24000, channels = 1): Buffer {
  const byteRate = sampleRate * channels * 2;
  const blockAlign = channels * 2;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

export function extractPcm16FromGeminiAudio(
  rawBytes: Buffer,
  mimeType: string,
): { pcm: Buffer; sampleRate: number; channels: number } | null {
  if (
    rawBytes.length >= 44 &&
    rawBytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    rawBytes.subarray(8, 12).toString("ascii") === "WAVE"
  ) {
    let audioFormat = 0;
    let channels = 1;
    let sampleRate = 24000;
    let bitsPerSample = 0;
    let dataChunk: Buffer | null = null;

    let offset = 12;
    while (offset + 8 <= rawBytes.length) {
      const chunkId = rawBytes.subarray(offset, offset + 4).toString("ascii");
      const size = rawBytes.readUInt32LE(offset + 4);
      const dataStart = offset + 8;
      const dataEnd = Math.min(rawBytes.length, dataStart + size);

      if (chunkId === "fmt " && size >= 16 && dataStart + 16 <= rawBytes.length) {
        audioFormat = rawBytes.readUInt16LE(dataStart);
        channels = rawBytes.readUInt16LE(dataStart + 2) || 1;
        sampleRate = rawBytes.readUInt32LE(dataStart + 4) || 24000;
        bitsPerSample = rawBytes.readUInt16LE(dataStart + 14);
      } else if (chunkId === "data") {
        dataChunk = Buffer.from(rawBytes.subarray(dataStart, dataEnd));
      }

      offset = dataStart + size + (size % 2);
    }

    if (audioFormat === 1 && bitsPerSample === 16 && dataChunk && dataChunk.length >= 2) {
      const alignedLen = dataChunk.length - (dataChunk.length % 2);
      return {
        pcm: Buffer.from(dataChunk.subarray(0, alignedLen)),
        sampleRate,
        channels,
      };
    }
    return null;
  }

  if (/l16|pcm/i.test(mimeType)) {
    const rateMatch = mimeType.match(/rate=(\d+)/i);
    const chMatch = mimeType.match(/channels=(\d+)/i);
    const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
    const channels = chMatch ? Number(chMatch[1]) : 1;
    const alignedLen = rawBytes.length - (rawBytes.length % 2);
    if (alignedLen < 2) return null;
    return {
      pcm: Buffer.from(rawBytes.subarray(0, alignedLen)),
      sampleRate: sampleRate || 24000,
      channels: channels || 1,
    };
  }

  return null;
}

export function masterStudioPcm16(pcmBuffer: Buffer, sampleRate = 24000): Buffer {
  const sampleCount = Math.floor(pcmBuffer.length / 2);
  if (sampleCount <= 0) return pcmBuffer;

  // 1. Remove DC offset before trimming/fading
  let sum = 0;
  for (let i = 0; i < sampleCount; i++) {
    sum += pcmBuffer.readInt16LE(i * 2);
  }
  const mean = sum / sampleCount;
  const dcRemoved = Buffer.alloc(sampleCount * 2);
  for (let i = 0; i < sampleCount; i++) {
    const centered = Math.round(pcmBuffer.readInt16LE(i * 2) - mean);
    dcRemoved.writeInt16LE(Math.max(-32768, Math.min(32767, centered)), i * 2);
  }

  // 2. Trim trailing burst and smooth edges at native sampleRate
  const cleaned = cleanGeminiTtsPcm(dcRemoved, sampleRate);
  const cleanCount = Math.floor(cleaned.length / 2);
  if (cleanCount <= 0) return cleaned;

  // 3. Gentle peak normalization to -1.5 dBFS (targetPeak = 27600)
  let peak = 0;
  for (let i = 0; i < cleanCount; i++) {
    const abs = Math.abs(cleaned.readInt16LE(i * 2));
    if (abs > peak) peak = abs;
  }

  if (peak > 400) {
    const targetPeak = 27600;
    const gain = targetPeak / peak;
    for (let i = 0; i < cleanCount; i++) {
      const scaled = Math.round(cleaned.readInt16LE(i * 2) * gain);
      cleaned.writeInt16LE(Math.max(-32768, Math.min(32767, scaled)), i * 2);
    }
  }

  return cleaned;
}
