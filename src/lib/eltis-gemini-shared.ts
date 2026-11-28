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
        "Preparei aulas visuais curtas mostrando exatamente o que é cobrado em cada parte da prova e o passo a passo para resolver sem cair nas pegadinhas. Vale começar pelo Mapa da Prova ou ir direto para a seção que você quer destravar!",
      memoryRule: "Assista à aula da seção → Pratique no treino indicado logo abaixo",
      highlights: [
        { phrase: "passo a passo", tone: "rule" },
        { phrase: "pegadinhas", tone: "trap" },
        { phrase: "Mapa da Prova", tone: "focus" },
      ],
      director: {
        openTab: "lessons",
        actionLabel: "Assistir aulas da Pinky",
        highlightRule: "Aulas do ELTiS 2.0",
      },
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
