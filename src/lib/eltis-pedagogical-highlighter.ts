export type PedagogicalHighlightTone = "english" | "rule" | "trap" | "focus";

export type PedagogicalHighlightCue = {
  phrase: string;
  tone: PedagogicalHighlightTone;
};

export type PedagogicalSegment = {
  text: string;
  tone?: PedagogicalHighlightTone;
  /** Sequential index among highlighted segments in this text (0-based) for staggered animations */
  highlightIndex?: number;
};

export const HIGHLIGHT_TONE_META: Record<
  PedagogicalHighlightTone,
  { labelPt: string; shortPt: string }
> = {
  english: { labelPt: "Inglês / Estrutura", shortPt: "Inglês" },
  rule: { labelPt: "Regra / Pista", shortPt: "Regra" },
  trap: { labelPt: "Armadilha", shortPt: "Alerta" },
  focus: { labelPt: "Foco de Estudo", shortPt: "Foco" },
};

const VALID_TONES = new Set<PedagogicalHighlightTone>(["english", "rule", "trap", "focus"]);

export function sanitizePedagogicalHighlights(raw: unknown): PedagogicalHighlightCue[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const seen = new Set<string>();
  const out: PedagogicalHighlightCue[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const rec = entry as Record<string, unknown>;
    const phrase = typeof rec.phrase === "string" ? rec.phrase.trim() : "";
    const tone = typeof rec.tone === "string" ? (rec.tone.trim() as PedagogicalHighlightTone) : "rule";
    if (phrase.length < 2 || phrase.length > 64) continue;
    if (!VALID_TONES.has(tone)) continue;
    const key = phrase.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ phrase, tone });
    if (out.length >= 8) break;
  }
  return out.length > 0 ? out : undefined;
}

type MatchCandidate = {
  start: number;
  end: number;
  tone: PedagogicalHighlightTone;
  priority: number;
};

const BUILTIN_PATTERNS: Array<{ pattern: RegExp; tone: PedagogicalHighlightTone; priority: number }> = [
  // Quoted English expressions, connectors, or structural examples: 'despite', 'had + particípio', "the catch is"
  {
    pattern: /['"“«]([A-Za-z][A-Za-z0-9\s\-+/.:'’]{1,42})['"”»]/g,
    tone: "english",
    priority: 92,
  },
  // Core grammar & English structural terms
  {
    pattern:
      /\b(Past Perfect|Present Perfect|Future Perfect|Passive Voice|Reported Speech|Zero Conditional|First Conditional|Second Conditional|Third Conditional|Mixed Conditional|Modal Verbs?|Relative Clauses?|Subject[- ]Verb Agreement|Despite|Although|Even though|In spite of|However|Whereas|Nevertheless|Unless|Rather than|Neither\s+[^\s,.]{1,18}\s+nor\b|Either\s+[^\s,.]{1,18}\s+or\b|Not only\b|Had \+ (?:sujeito \+ )?particípio|had \+ V3|used to|would rather|should have|could have|must have|flat fee|per hour|less than|greater than|twice|the catch is|substantivo\/-ing|sujeito \+ verbo|verbo conjugado|voz passiva|discurso indireto|inversão condicional|ordem invertida)\b/gi,
    tone: "english",
    priority: 85,
  },
  // Exam traps, warnings, false friends & distractors
  {
    pattern:
      /\b(armadilhas?|pegadinhas?|cuidado|atenção|não confunda|tradução literal|falso cognato|falsos cognatos|opções? exageradas?|extremos?|distrator(?:es)?|erro(?:s)? comun(?:s)?|exceç(?:ão|ões)|sem verbo conjugado|não existe|nunca use|evite|cortar extremos?|corte extremos?)\b/gi,
    tone: "trap",
    priority: 80,
  },
  // Golden rules, clues, score targets & strategic logic
  {
    pattern:
      /\b(Nível [1-5]|Level [1-5]|704\+|704[–-]800|652(?:\s*pontos|\s*pts)?|regra(?:s)? de ouro|pista(?:-chave)?|evidência(?:s)?|sujeito real|concorda sempre|mais próximo|corte mentalmente|ponto real|entrelinhas|inferência(?:s)?|contexto|resposta certa|resposta correta|elimine|2x|1x|0\.80|\+\d+\s*pts?)\b/gi,
    tone: "rule",
    priority: 74,
  },
  // Study axes & app focus modules
  {
    pattern:
      /\b(Gramática|Leitura nas entrelinhas|Leitura|Vocabulário|Listening|Reading|Caderno de Erros|Simulado(?: rápido| completo)?|Sparky Tradicional|Treino recomendado|Modo Prova Real)\b/g,
    tone: "focus",
    priority: 65,
  },
];

const ENGLISH_PASSAGE_SIGNALS_REGEX =
  /\b(however|although|even though|despite|in spite of|nevertheless|nonetheless|whereas|while|therefore|consequently|furthermore|moreover|instead|rather than|unless|unlike|in contrast|on the other hand|for instance|for example|as a result|meanwhile|actually|the catch is|because of|due to|not only|neither|either)\b/gi;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isWordBoundaryOk(text: string, start: number, end: number): boolean {
  const before = start > 0 ? text[start - 1] : "";
  const after = end < text.length ? text[end] : "";
  const isWordChar = (ch: string) => /[A-Za-zÀ-ÿ0-9]/.test(ch);
  const startsWord = isWordChar(text[start] ?? "");
  const endsWord = isWordChar(text[end - 1] ?? "");
  if (startsWord && before && isWordChar(before)) return false;
  if (endsWord && after && isWordChar(after)) return false;
  return true;
}

/**
 * Splits pedagogical text (Professor reply, drill explanation, trap warning, playbook rule)
 * into plain and color-highlighted segments without duplicating or mutating any characters.
 */
export function tokenizePedagogicalText(
  text: string,
  explicitHighlights?: PedagogicalHighlightCue[],
  options?: { maxHighlights?: number; defaultTone?: PedagogicalHighlightTone },
): PedagogicalSegment[] {
  if (!text) return [];
  const maxHighlights = options?.maxHighlights ?? 8;
  const candidates: MatchCandidate[] = [];

  // 1. Explicit AI/curated highlights (highest priority)
  if (explicitHighlights && explicitHighlights.length > 0) {
    for (const cue of explicitHighlights) {
      const clean = cue.phrase.trim();
      if (clean.length < 2) continue;
      const re = new RegExp(escapeRegex(clean), "gi");
      let m: RegExpExecArray | null;
      while ((m = re.exec(text)) !== null) {
        const start = m.index;
        const end = start + m[0].length;
        if (isWordBoundaryOk(text, start, end)) {
          candidates.push({ start, end, tone: cue.tone, priority: 100 });
          break; // Highlight first occurrence per explicit cue to keep prose scannable
        }
      }
    }
  }

  // 2. Deterministic pedagogical patterns
  for (const rule of BUILTIN_PATTERNS) {
    rule.pattern.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = rule.pattern.exec(text)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      if (end <= start) break;
      const effectiveTone =
        options?.defaultTone === "trap" && rule.tone === "rule" ? "trap" : rule.tone;
      candidates.push({ start, end, tone: effectiveTone, priority: rule.priority });
    }
  }

  if (candidates.length === 0) {
    return [{ text }];
  }

  // Sort by highest priority first, then longest match, then earliest position
  candidates.sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    const lenDiff = b.end - b.start - (a.end - a.start);
    if (lenDiff !== 0) return lenDiff;
    return a.start - b.start;
  });

  // Greedily pick non-overlapping highlights up to maxHighlights, avoiding duplicate normalized strings
  const chosen: MatchCandidate[] = [];
  const seenNormalized = new Set<string>();

  for (const cand of candidates) {
    if (chosen.length >= maxHighlights) break;
    const overlaps = chosen.some((c) => cand.start < c.end && cand.end > c.start);
    if (overlaps) continue;
    const sliceNorm = text
      .slice(cand.start, cand.end)
      .replace(/^['"“«]|['"”»]$/g, "")
      .trim()
      .toLowerCase();
    if (sliceNorm.length < 2) continue;
    // Allow at most 1 highlight of the exact same normalized phrase in a single message
    if (seenNormalized.has(sliceNorm) && cand.priority < 100) continue;
    seenNormalized.add(sliceNorm);
    chosen.push(cand);
  }

  if (chosen.length === 0) {
    return [{ text }];
  }

  // Re-order chosen highlights chronologically for clean text reconstruction and left-to-right animation stagger
  chosen.sort((a, b) => a.start - b.start);

  const segments: PedagogicalSegment[] = [];
  let cursor = 0;
  let hlIndex = 0;

  for (const match of chosen) {
    if (match.start > cursor) {
      segments.push({ text: text.slice(cursor, match.start) });
    }
    segments.push({
      text: text.slice(match.start, match.end),
      tone: match.tone,
      highlightIndex: hlIndex++,
    });
    cursor = match.end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) });
  }

  return segments;
}

/**
 * Extracts unique highlighted takeaways from tokenized segments for compact visual legend chips.
 */
export function extractHighlightedTakeaways(
  segments: PedagogicalSegment[],
  limit = 5,
): Array<{ label: string; tone: PedagogicalHighlightTone; highlightIndex: number }> {
  const out: Array<{ label: string; tone: PedagogicalHighlightTone; highlightIndex: number }> = [];
  const seen = new Set<string>();
  for (const seg of segments) {
    if (!seg.tone || seg.highlightIndex === undefined) continue;
    const clean = seg.text.replace(/^['"“«]|['"”»]$/g, "").trim();
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    out.push({ label: clean, tone: seg.tone, highlightIndex: seg.highlightIndex });
    if (out.length >= limit) break;
  }
  return out;
}

/**
 * Tokenizes an English study passage to softly mark academic discourse connectors
 * (However, Although, Despite, Therefore, etc.) while preserving exact original text.
 */
export function tokenizeEnglishSignals(text: string): PedagogicalSegment[] {
  if (!text) return [];
  ENGLISH_PASSAGE_SIGNALS_REGEX.lastIndex = 0;
  const segments: PedagogicalSegment[] = [];
  let cursor = 0;
  let hlIndex = 0;
  let m: RegExpExecArray | null;

  while ((m = ENGLISH_PASSAGE_SIGNALS_REGEX.exec(text)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start) });
    }
    segments.push({
      text: text.slice(start, end),
      tone: "english",
      highlightIndex: hlIndex++,
    });
    cursor = end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) });
  }
  return segments;
}
