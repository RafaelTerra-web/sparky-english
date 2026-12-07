import type { EltisCoachPart, EltisDiagnosticAxis } from "./eltis-coach-types.ts";

export type CanonicalMicroSkillMeta = {
  id: string;
  axis: EltisDiagnosticAxis;
  part: EltisCoachPart | "cross";
  labelPt: string;
  descriptionPt: string;
};

export const ELTIS_CANONICAL_MICRO_SKILLS: readonly CanonicalMicroSkillMeta[] = [
  // Listening — Directions (literal / listening)
  {
    id: "classroom-directions-sequence",
    axis: "listening",
    part: "directions",
    labelPt: "Sequência de instruções em sala",
    descriptionPt: "Seguir a ordem exata de ações pedidas pelo professor (first, before, after, once).",
  },
  {
    id: "classroom-materials-and-location",
    axis: "literal",
    part: "directions",
    labelPt: "Materiais, locais e entrega",
    descriptionPt: "Identificar onde colocar objetos, qual material usar e onde entregar atividades.",
  },
  {
    id: "classroom-schedule-exception",
    axis: "listening",
    part: "directions",
    labelPt: "Exceções e mudanças de rotina",
    descriptionPt: "Perceber alterações de horário, sala ou regra anunciadas no fim do aviso.",
  },
  {
    id: "lab-safety-and-procedure",
    axis: "literal",
    part: "directions",
    labelPt: "Procedimentos e segurança de laboratório",
    descriptionPt: "Executar regras de segurança e etapas de experimento escolar em inglês.",
  },

  // Listening — Math (listening / literal)
  {
    id: "spoken-math-linear-rates",
    axis: "listening",
    part: "math",
    labelPt: "Equações lineares e taxas faladas",
    descriptionPt: "Traduzir taxa fixa + valor por hora/unidade para expressão ou equação.",
  },
  {
    id: "spoken-math-fractions-percent",
    axis: "listening",
    part: "math",
    labelPt: "Frações, porcentagens e descontos",
    descriptionPt: "Calcular partes restantes, descontos sucessivos e porcentagens em problemas falados.",
  },
  {
    id: "spoken-math-ratios-and-scale",
    axis: "listening",
    part: "math",
    labelPt: "Razões, proporções e misturas",
    descriptionPt: "Manter proporções constantes ao dobrar ou dividir quantidades.",
  },
  {
    id: "spoken-math-geometry-data",
    axis: "literal",
    part: "math",
    labelPt: "Geometria escolar e gráficos falados",
    descriptionPt: "Interpretar perímetro, área, ângulos, médias e comparações numéricas ouvidas.",
  },

  // Listening — Dialogues (listening / inferential)
  {
    id: "dialogue-indirect-intent",
    axis: "inferential",
    part: "dialogue",
    labelPt: "Pedidos indiretos e intenção do falante",
    descriptionPt: "Entender o que o falante realmente sugere ou recusa com educação.",
  },
  {
    id: "dialogue-schedule-resolution",
    axis: "listening",
    part: "dialogue",
    labelPt: "Acordos, horários e prazos em diálogo",
    descriptionPt: "Acompanhar o plano final combinado após mudanças no meio da conversa.",
  },
  {
    id: "dialogue-academic-support",
    axis: "listening",
    part: "dialogue",
    labelPt: "Orientação escolar e feedback",
    descriptionPt: "Captar recomendações de professores, orientadores e colegas sobre tarefas.",
  },

  // Listening — Lectures (listening / inferential / literal)
  {
    id: "lecture-main-idea",
    axis: "listening",
    part: "lecture",
    labelPt: "Ideia principal de palestra",
    descriptionPt: "Distinguir a tese central da palestra de exemplos ou detalhes secundários.",
  },
  {
    id: "lecture-cause-effect",
    axis: "inferential",
    part: "lecture",
    labelPt: "Causa, efeito e processo em palestra",
    descriptionPt: "Rastrear como um fenômeno leva a outro em explicações de Ciências e História.",
  },
  {
    id: "lecture-speaker-attitude-inference",
    axis: "inferential",
    part: "lecture",
    labelPt: "Inferência e propósito do palestrante",
    descriptionPt: "Deduzir por que o professor citou um exemplo ou o que conclui sobre um tema.",
  },

  // Reading — Vocabulary
  {
    id: "academic-vocab-context",
    axis: "vocabulary",
    part: "vocabulary",
    labelPt: "Vocabulário acadêmico em contexto",
    descriptionPt: "Escolher a palavra exata pelo sentido da frase e pistas de contraste/causa.",
  },
  {
    id: "confusing-pairs",
    axis: "vocabulary",
    part: "vocabulary",
    labelPt: "Pares confundíveis e falsos cognatos",
    descriptionPt: "Diferenciar palavras parecidas (ex.: affect/effect, lend/borrow, attend/assist).",
  },
  {
    id: "phrasal-verbs-and-collocations",
    axis: "vocabulary",
    part: "vocabulary",
    labelPt: "Phrasal verbs e colocações escolares",
    descriptionPt: "Usar combinações naturais do inglês escolar (turn in, figure out, carry out).",
  },
  {
    id: "word-forms-and-morphology",
    axis: "vocabulary",
    part: "vocabulary",
    labelPt: "Famílias de palavras e sufixos",
    descriptionPt: "Identificar substantivo, verbo, adjetivo ou advérbio adequado à lacuna.",
  },

  // Reading — Grammar
  {
    id: "subject-verb-agreement",
    axis: "grammar",
    part: "grammar",
    labelPt: "Concordância verbal e sujeitos compostos",
    descriptionPt: "Concordar o verbo com o núcleo real do sujeito ignorando modificadores no meio.",
  },
  {
    id: "tense-sequence-past-perfect",
    axis: "grammar",
    part: "grammar",
    labelPt: "Sequência temporal e Past Perfect",
    descriptionPt: "Ordenar ações no passado (had + participle antes do Simple Past).",
  },
  {
    id: "present-perfect-vs-past",
    axis: "grammar",
    part: "grammar",
    labelPt: "Present Perfect vs. Simple Past",
    descriptionPt: "Distinguir tempo encerrado no passado de experiência/continuidade até o presente.",
  },
  {
    id: "connectors-concession-cause",
    axis: "grammar",
    part: "grammar",
    labelPt: "Conectivos de concessão, causa e contraste",
    descriptionPt: "Usar although, despite, however, therefore e unless corretamente na frase.",
  },
  {
    id: "passive-voice",
    axis: "grammar",
    part: "grammar",
    labelPt: "Voz passiva acadêmica",
    descriptionPt: "Reconhecer sujeito paciente (be + past participle) em textos científicos e escolares.",
  },
  {
    id: "conditionals-inversion",
    axis: "grammar",
    part: "grammar",
    labelPt: "Condicionais e inversões formais",
    descriptionPt: "Dominar 1ª, 2ª e 3ª condicionais e estruturas como Had/Were + sujeito.",
  },
  {
    id: "relative-clauses",
    axis: "grammar",
    part: "grammar",
    labelPt: "Orações relativas e pronomes",
    descriptionPt: "Empregar who, whom, whose, which, where e that sem redundância.",
  },
  {
    id: "modals-and-verb-patterns",
    axis: "grammar",
    part: "grammar",
    labelPt: "Modais, gerúndio e infinitivo",
    descriptionPt: "Selecionar modais de dedução/obrigação e regência verbal (gerúndio vs. to + verbo).",
  },

  // Reading — Passages
  {
    id: "passage-main-idea",
    axis: "reading",
    part: "passage",
    labelPt: "Ideia principal e título do texto",
    descriptionPt: "Identificar o propósito central do texto sem cair em detalhes isolados.",
  },
  {
    id: "passage-literal-detail",
    axis: "literal",
    part: "passage",
    labelPt: "Localização de detalhe literal",
    descriptionPt: "Confirmar fatos explícitos no texto por meio de paráfrase fiel.",
  },
  {
    id: "passage-vocab-in-context",
    axis: "vocabulary",
    part: "passage",
    labelPt: "Sentido de palavra no parágrafo",
    descriptionPt: "Deduzir o significado contextual de um termo acadêmico dentro da passagem.",
  },
  {
    id: "passage-inference-tone",
    axis: "inferential",
    part: "passage",
    labelPt: "Inferência, tom e propósito do autor",
    descriptionPt: "Ler nas entrelinhas o que o texto implica ou por que o autor citou um dado.",
  },
  {
    id: "passage-table-synthesis",
    axis: "reading",
    part: "passage",
    labelPt: "Síntese de texto e tabela/gráfico",
    descriptionPt: "Cruzar informações de parágrafos com linhas e colunas de tabelas de dados.",
  },
] as const;

export const ELTIS_CANONICAL_MICRO_SKILL_IDS: ReadonlySet<string> = new Set(
  ELTIS_CANONICAL_MICRO_SKILLS.map((s) => s.id),
);

const MICRO_SKILL_META_MAP = new Map<string, CanonicalMicroSkillMeta>(
  ELTIS_CANONICAL_MICRO_SKILLS.map((s) => [s.id, s]),
);

export function getCanonicalMicroSkillMeta(id: string): CanonicalMicroSkillMeta | undefined {
  return MICRO_SKILL_META_MAP.get(id);
}

export function canonicalizeMicroSkill(item: {
  part: EltisCoachPart;
  microSkill: string;
  axes: EltisDiagnosticAxis[];
  prompt?: string;
  grammarTags?: string[];
  dataTable?: unknown;
}): string {
  if (ELTIS_CANONICAL_MICRO_SKILL_IDS.has(item.microSkill)) {
    return item.microSkill;
  }

  const raw = `${item.microSkill} ${(item.grammarTags ?? []).join(" ")} ${item.prompt ?? ""}`.toLowerCase();

  if (item.part === "directions") {
    if (/(lab|goggles|beaker|petri|chemical|microscope|safety|specimen)/.test(raw)) {
      return "lab-safety-and-procedure";
    }
    if (/(cancel|reschedul|instead|exception|delay|move|change|postpon|bell|deadline|notice|announcement)/.test(raw)) {
      return "classroom-schedule-exception";
    }
    if (/(tray|bin|basket|shelf|desk|front|folder|turn in|submit|place|return|put|bring|seat|map|room|cabinet)/.test(raw)) {
      return "classroom-materials-and-location";
    }
    return "classroom-directions-sequence";
  }

  if (item.part === "math") {
    if (/(ratio|scale|recipe|mixture|saline|solution|proportion|parts|cups|milliliter)/.test(raw)) {
      return "spoken-math-ratios-and-scale";
    }
    if (/(percent|%|discount|fraction|half|third|quarter|tax|off|share|remaining)/.test(raw)) {
      return "spoken-math-fractions-percent";
    }
    if (/(perimeter|area|triangle|rectangle|circle|angle|graph|mean|average|median|chart|volume|width|length)/.test(raw)) {
      return "spoken-math-geometry-data";
    }
    return "spoken-math-linear-rates";
  }

  if (item.part === "dialogue") {
    if (/(intent|imply|mean|reluctant|tone|polite|refus|hesitat|indirect|rather|actually|suggest|attitude)/.test(raw)) {
      return "dialogue-indirect-intent";
    }
    if (/(counselor|advisor|teacher|outline|draft|feedback|rubric|lab partner|library|research|notes|study)/.test(raw)) {
      return "dialogue-academic-support";
    }
    return "dialogue-schedule-resolution";
  }

  if (item.part === "lecture") {
    if (/(main idea|main point|primarily|purpose|best title|topic|central|mostly about|focus)/.test(raw)) {
      return "lecture-main-idea";
    }
    if (/(cause|effect|result|lead to|trigger|process|because|cycle|why does|happens when|stage|step)/.test(raw)) {
      return "lecture-cause-effect";
    }
    return "lecture-speaker-attitude-inference";
  }

  if (item.part === "vocabulary") {
    if (/(false friend|confus|affect\/effect|lend\/borrow|raise\/rise|lay\/lie|fewer\/less|among\/between|pair|homophon)/.test(raw)) {
      return "confusing-pairs";
    }
    if (/(phrasal|collocation|turn in|hand in|look up|carry out|figure out|put off|run out|set up|come up)/.test(raw)) {
      return "phrasal-verbs-and-collocations";
    }
    if (/(word form|suffix|prefix|noun|adjective|adverb|morphology|part of speech)/.test(raw)) {
      return "word-forms-and-morphology";
    }
    return "academic-vocab-context";
  }

  if (item.part === "grammar") {
    if (/(agreement|subject-verb|neither|nor|either|plural|singular|collective|each of|number of)/.test(raw)) {
      return "subject-verb-agreement";
    }
    if (/(past perfect|had\s+\w+|sequence|by the time|before.*past)/.test(raw)) {
      return "tense-sequence-past-perfect";
    }
    if (/(present perfect|since|for\s+\d|already|yet|simple past vs)/.test(raw)) {
      return "present-perfect-vs-past";
    }
    if (/(passive|participle|was\s+\w+ed|were\s+\w+ed|is\s+\w+ed|been\s+\w+)/.test(raw)) {
      return "passive-voice";
    }
    if (/(conditional|if\s+|unless|wish|inversion|had\s+\w+\s+known|were\s+\w+\s+to|would have)/.test(raw)) {
      return "conditionals-inversion";
    }
    if (/(relative|who|whom|whose|which|where|that\s+clause)/.test(raw)) {
      return "relative-clauses";
    }
    if (/(connector|although|despite|however|therefore|whereas|even though|concession|transition|contrast)/.test(raw)) {
      return "connectors-concession-cause";
    }
    if (/(modal|must|might|should|could|gerund|infinitive|used to|would rather|had better)/.test(raw)) {
      return "modals-and-verb-patterns";
    }
    return "connectors-concession-cause";
  }

  // passage
  if (item.dataTable || /(table|chart|graph|row|column|schedule|data)/.test(raw)) {
    return "passage-table-synthesis";
  }
  if (/(closest in meaning|word\s+"|phrase\s+"|vocab|means in the passage|refers to)/.test(raw)) {
    return "passage-vocab-in-context";
  }
  if (/(main idea|best title|primarily about|central|overall purpose|main purpose)/.test(raw)) {
    return "passage-main-idea";
  }
  if (/(infer|imply|suggest|tone|attitude|author.*purpose|why does the author|most likely|conclude)/.test(raw)) {
    return "passage-inference-tone";
  }
  return item.axes.includes("inferential") ? "passage-inference-tone" : "passage-literal-detail";
}
