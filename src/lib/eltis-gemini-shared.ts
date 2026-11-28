import type { EltisDiagnosticAxis, EltisTab } from "./eltis-coach-types.ts";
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

export type EltisTutorContext = {
  projectedOverall?: number;
  baselineOverall?: number;
  weakestAxes?: EltisDiagnosticAxis[];
  currentTab?: EltisTab;
  examActive?: boolean;
  currentItem?: {
    id?: string;
    partLabel?: string;
    microSkill?: string;
    prompt?: string;
    answer?: string;
    explanationPt?: string;
    trapPt?: string;
    passage?: string;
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

const VALID_TABS = new Set<EltisTab>(["dashboard", "drills", "exam", "strategy", "settings"]);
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

export function buildLocalEltisTutorResponse(
  question: string,
  context?: EltisTutorContext,
): EltisTutorResponse {
  const q = question.toLowerCase();

  if (
    context?.currentItem?.prompt &&
    (q.includes("essa") || q.includes("quest") || q.includes("por que") || q.includes("explica"))
  ) {
    const item = context.currentItem;
    return {
      answer: `${item.explanationPt || "Observe a estrutura central e elimine os extremos."} Atenção para não cair na pegadinha: ${item.trapPt || "opções erradas repetem palavras do texto mudando o sentido lógico."}`,
      englishExample: item.answer ? `Resposta correta: "${item.answer}"` : undefined,
      memoryRule: item.microSkill ? `${item.microSkill}: confira a evidência antes de marcar` : undefined,
      highlights: [
        { phrase: "Atenção", tone: "trap" },
        { phrase: "pegadinha", tone: "trap" },
      ],
      director: {
        openTab: "drills",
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
        { phrase: "although", tone: "english" },
        { phrase: "even though", tone: "english" },
        { phrase: "sujeito e verbo", tone: "rule" },
        { phrase: "despite", tone: "english" },
        { phrase: "in spite of", tone: "english" },
        { phrase: "substantivo ou verbo com -ing", tone: "rule" },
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
        "Duas regras que destravam sua nota em Gramática: em 'neither A nor B', o verbo concorda sempre com o termo mais próximo de 'nor'. E quando houver preposições como 'of' ou 'from' entre sujeito e verbo ('The collection of letters...'), corte mentalmente esse meio para achar o sujeito real!",
      englishExample: "Neither the coach nor the players WERE ready. / The collection of letters WAS donated.",
      memoryRule: "Neither A nor B → concorda com B | Corte 'of / from' p/ achar o sujeito",
      highlights: [
        { phrase: "Gramática", tone: "focus" },
        { phrase: "neither A nor B", tone: "english" },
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
        "Para o Nível 5, domine dois usos: 'had + particípio' mostra o que aconteceu antes de outro momento no passado. Já em textos formais, 'Had the team calibrated...' é igual a 'If the team had calibrated...' — a inversão dispensa o 'If'!",
      englishExample: "Had the team calibrated the sensor, the readings would not have drifted.",
      memoryRule: "Had + sujeito + particípio = If + sujeito + had + particípio",
      highlights: [
        { phrase: "Nível 5", tone: "rule" },
        { phrase: "had + particípio", tone: "english" },
        { phrase: "antes de outro momento", tone: "rule" },
        { phrase: "Had the team calibrated...", tone: "english" },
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
        "Fazer um simulado cronometrado é ótimo para sentir o ritmo da prova e medir sua evolução de pontos sem dicas extras. Vou deixar o simulado rápido de 24 questões pronto para você começar agora se quiser!",
      memoryRule: "Instruções e matemática tocam 2x; diálogos e aulas tocam apenas 1x",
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
        "Para subir na leitura nas entrelinhas rumo ao Nível 5, corte primeiro opções exageradas com 'always', 'never' ou 'completely'. Nos diálogos, preste atenção ao que vem depois de 'but', 'still' ou 'the catch is'; nas histórias, observe gestos físicos que mostram emoção sem palavras explícitas.",
      englishExample: "Fique atento a frases com 'but...' ou 'the catch is...' — é ali que mora o ponto real.",
      memoryRule: "Corte extremos (always/never) e leia o que vem após 'but / still'",
      highlights: [
        { phrase: "leitura nas entrelinhas", tone: "focus" },
        { phrase: "Nível 5", tone: "rule" },
        { phrase: "opções exageradas", tone: "trap" },
        { phrase: "always", tone: "english" },
        { phrase: "never", tone: "english" },
        { phrase: "the catch is", tone: "english" },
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
        { phrase: "flat fee", tone: "english" },
        { phrase: "per hour", tone: "english" },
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
    const overall = context?.projectedOverall ?? 652;
    return {
      answer: `Você está hoje em ${overall} pontos e nossa meta é chegar a 704+ (Nível 5). O caminho mais leve e eficiente é revisar os erros recentes, fazer um bloco curto de Gramática e Entrelinhas por dia e conferir sua evolução nos simulados!`,
      memoryRule: "Fórmula simples: Revisar erros → Bloco diário → Simulado de validação",
      highlights: [
        { phrase: "704+", tone: "rule" },
        { phrase: "Nível 5", tone: "rule" },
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
        "Revisar exatamente o que você errou antes de passar para questões novas garante o salto mais rápido de pontuação. Posso abrir seu Caderno de Erros agora mesmo para limpar essas dúvidas!",
      memoryRule: "Cada erro entendido hoje vira ponto garantido na prova",
      highlights: [
        { phrase: "salto mais rápido", tone: "rule" },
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

  return {
    answer:
      "Estou aqui para estudar com você passo a passo rumo ao Nível 5! Pode tirar dúvidas de inglês em português, pedir exemplos falados ou me pedir para abrir um treino de Gramática, Leitura nas entrelinhas, Áudio ou um Simulado.",
    memoryRule: "Foco que mais dá pontos agora: Gramática (621) e Entrelinhas (626)",
    director: {
      openTab: "drills",
      startOptimal: true,
      actionLabel: "Abrir treino recomendado",
      highlightRule: "Treino Nível 5",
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
  for (let i = windows.length - 1; i >= 3; i--) {
    const tFromEnd = (totalSamples - windows[i].s) / sampleRate;
    if (tFromEnd <= 0.5 && windows[i].rms > 0.05) {
      let j = i - 1;
      while (j >= 0 && windows[j].rms > 0.018) j--;
      const gapEnd = j;
      while (j >= 0 && windows[j].rms <= 0.018) j--;
      if (gapEnd - j >= 2) {
        cutSample = Math.min(
          totalSamples,
          windows[j + 1].s + Math.floor(0.06 * sampleRate),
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
  const fadeOut = Math.min(nSamples, Math.floor(0.03 * sampleRate));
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
