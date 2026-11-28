import type { EltisDiagnosticAxis, EltisTab } from "./eltis-coach-types.ts";

export type EltisTutorDirector = {
  openTab?: EltisTab;
  startAxis?: EltisDiagnosticAxis;
  openMistakes?: boolean;
  startOptimal?: boolean;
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
  director?: EltisTutorDirector;
  source: string;
};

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
  if (d.openMistakes === true) out.openMistakes = true;
  if (d.startOptimal === true) out.startOptimal = true;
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
      answer: `${item.explanationPt || "Observe a estrutura central e elimine os extremos."} Armadilha comum: ${item.trapPt || "distratores repetem palavras do texto mudando a relação lógica."}`,
      englishExample: item.answer ? `Correct answer: "${item.answer}"` : undefined,
      memoryRule: item.microSkill ? `${item.microSkill}: confira a evidência antes de marcar` : undefined,
      director: { highlightRule: item.partLabel?.slice(0, 42) || "Revisão da questão" },
      source: "local-eltis",
    };
  }

  if (q.includes("despite") || q.includes("although") || q.includes("even though")) {
    return {
      answer:
        "No ELTiS, 'although' e 'even though' exigem uma oração completa (sujeito + verbo). Já 'despite' e 'in spite of' são preposições seguidas de substantivo ou verbo com -ing. Olhe o que vem logo depois da lacuna: se não houver verbo conjugado, escolha 'despite'!",
      englishExample: "Despite the heavy rain (noun), we practiced. / Although it rained (S+V), we practiced.",
      memoryRule: "Despite + substantivo/-ing  |  Although + sujeito + verbo",
      director: { openTab: "drills", startAxis: "grammar", highlightRule: "Despite + Noun vs Although + S+V" },
      source: "local-eltis",
    };
  }

  if (q.includes("neither") || q.includes("nor") || q.includes("concord") || q.includes("subject")) {
    return {
      answer:
        "Duas regras de ouro que destravam sua Gramática (621 → 704+): em 'neither A nor B', o verbo concorda com o termo MAIS PRÓXIMO de 'nor'. E quando houver preposições como 'of' ou 'from' entre sujeito e verbo ('The collection of letters...'), ignore o bloco preposicional para achar o sujeito real!",
      englishExample: "Neither the coach nor the players WERE ready. / The collection of letters WAS donated.",
      memoryRule: "Neither A nor B → concorda com B | Corte 'of / from' p/ achar o sujeito",
      director: { openTab: "drills", startAxis: "grammar", highlightRule: "Subject-Verb & Neither...nor" },
      source: "local-eltis",
    };
  }

  if (q.includes("past perfect") || q.includes("had ") || q.includes("invers") || q.includes("condicional") || q.includes("if")) {
    return {
      answer:
        "Para o Nível 5, domine dois tempos-chave: 'had + particípio' marca o passado mais antigo antes de outro evento passado ('by the time...'). Já em condicionais formais, 'Had the team calibrated...' equivale a 'If the team had calibrated...' — a inversão dispensa o 'If'!",
      englishExample: "Had the team calibrated the sensor, the readings would not have drifted.",
      memoryRule: "Had + sujeito + particípio = If + sujeito + had + particípio",
      director: { openTab: "drills", startAxis: "grammar", highlightRule: "Past Perfect & Formal Inversion" },
      source: "local-eltis",
    };
  }

  if (q.includes("infer") || q.includes("subtexto") || q.includes("implic") || q.includes("interpre")) {
    return {
      answer:
        "Para subir sua Inferência de 626 para 704+, corte primeiro opções com extremos absolutos ('always', 'never', 'completely'). Em diálogos, foque no que vem depois de 'but', 'still' ou 'the catch is'; em textos literários, observe gestos físicos que revelam tensão ou alívio sem dizer explicitamente.",
      englishExample: "Tip: Focus on 'the catch is...' or character reactions instead of exaggerated choices.",
      memoryRule: "Corte extremos (always/never) e leia o que vem após 'but / still'",
      director: { openTab: "drills", startAxis: "inferential", highlightRule: "Eliminação de Extremos & Subtexto" },
      source: "local-eltis",
    };
  }

  if (q.includes("matem") || q.includes("math") || q.includes("equa") || q.includes("porcent") || q.includes("desconto")) {
    return {
      answer:
        "Na Parte 2 do Listening, você ouve o problema até 2 vezes. Na 1ª audição anote só os números e o que é taxa fixa ('flat fee') versus variável ('per hour'). Lembre: '20% discount' multiplica por 0.80, e 'four greater than twice w' vira 2w + 4!",
      englishExample: "Flat fee $45 + $18 per hour <= $153  →  45 + 18h = 153",
      memoryRule: "Flat fee = fixo | Per hour = × variável | Less than = ordem invertida",
      director: { openTab: "drills", startAxis: "listening", highlightRule: "Tradução de Matemática Falada" },
      source: "local-eltis",
    };
  }

  if (q.includes("plano") || q.includes("652") || q.includes("704") || q.includes("nivel 5") || q.includes("nível 5") || q.includes("estudar")) {
    const overall = context?.projectedOverall ?? 652;
    return {
      answer: `Você está em ${overall} pontos e a meta é 704+ (Nível 5). O caminho de maior retorno é zerar seu Caderno de Erros, fazer 1 Sessão Otimizada por dia focando Gramática (621) e Inferência (626) e validar o ganho com o Simulado de 50 questões!`,
      memoryRule: "Fórmula N5: Zerar Erros → Sessão ROI diária → Gramática & Inferência",
      director: { openTab: "drills", startOptimal: true, highlightRule: "Sessão Otimizada · Máximo ROI" },
      source: "local-eltis",
    };
  }

  if (q.includes("erro") || q.includes("revis")) {
    return {
      answer:
        "Revisar exatamente o que você errou antes de passar para questões novas gera o maior salto de nota por minuto. Vou abrir seu Caderno de Erros ou sua Sessão Otimizada para limpar essas armadilhas agora!",
      memoryRule: "Cada erro resolvido em 24h vira ponto garantido na prova",
      director: { openTab: "drills", openMistakes: true, highlightRule: "Caderno de Erros Prioritário" },
      source: "local-eltis",
    };
  }

  return {
    answer:
      "Estou pronto para treinar você rumo ao Nível 5 (704+)! Pode me pedir explicações de qualquer questão, regras de Gramática (621), técnicas de Inferência (626), vocabulário acadêmico ou como montar equações no Listening — e eu falo e abro o treino certo para você.",
    memoryRule: "Foco cirúrgico: Gramática (621) e Inferência (626) dão o maior salto",
    director: { openTab: "drills", startOptimal: true, highlightRule: "Treino Dirigido Nível 5" },
    source: "local-eltis",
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
