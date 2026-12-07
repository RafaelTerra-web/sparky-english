import type {
  EltisCoachItem,
  EltisCoachPart,
  EltisDiagnosticAxis,
  EltisDifficulty,
} from "./eltis-coach-types.ts";
import { ELTIS_LISTENING_SCRIPTS } from "./eltis-listening-scripts.ts";

const PARTS = {
  directions: { label: "Directions", seconds: 45, plays: 1 },
  math: { label: "Math", seconds: 50, plays: 2 },
  dialogue: { label: "Dialogue", seconds: 55, plays: 1 },
  lecture: { label: "Lecture", seconds: 60, plays: 1 },
  vocabulary: { label: "Vocabulary", seconds: 35, plays: undefined },
  grammar: { label: "Grammar", seconds: 40, plays: undefined },
  passage: { label: "Passage", seconds: 65, plays: undefined },
} as const satisfies Record<EltisCoachPart, { label: string; seconds: number; plays?: 1 | 2 }>;

type StudyQuestion = Omit<
  EltisCoachItem,
  "partLabel" | "targetSec" | "axes" | "maxPlays" | "difficulty" | "answer"
> & {
  axis: EltisDiagnosticAxis;
  extraAxes?: EltisDiagnosticAxis[];
  difficulty: EltisDifficulty;
  answer: string;
  partLabel?: string;
  targetSec?: number;
  maxPlays?: 1 | 2;
};

function question({
  axis,
  extraAxes,
  partLabel,
  targetSec,
  maxPlays,
  transcript,
  ...item
}: StudyQuestion): EltisCoachItem {
  const part = PARTS[item.part];
  const sectionAxis: EltisDiagnosticAxis = item.section === "Reading" ? "reading" : "listening";
  const axes: EltisDiagnosticAxis[] = [];
  for (const a of [sectionAxis, axis, ...(extraAxes ?? [])]) {
    if (!axes.includes(a)) axes.push(a);
  }
  const resolvedTranscript =
    transcript ??
    (item.audioId ? ELTIS_LISTENING_SCRIPTS[item.audioId]?.transcript : undefined);

  return {
    ...item,
    partLabel: partLabel ?? part.label,
    targetSec: targetSec ?? part.seconds,
    axes,
    maxPlays: maxPlays ?? part.plays,
    ...(resolvedTranscript !== undefined ? { transcript: resolvedTranscript } : {}),
  };
}

export const ELTIS_STUDY_QUESTIONS: EltisCoachItem[] = [
  // =========================================================================
  // EXISTING ELTiS STUDY ITEMS (14 preserved — explicit difficulty & topicId)
  // =========================================================================
  question({
    id: "ec-study-r01",
    topicId: "connectors",
    section: "Reading",
    part: "grammar",
    axis: "grammar",
    difficulty: 5,
    pool: "training",
    grammarTags: ["connectors", "despite-although"],
    prerequisites: ["simple-past"],
    reviewed: true,
    microSkill: "Contraste e estrutura",
    prompt:
      "_____ having collected data for only two days, the class detected a pattern. _____, they postponed publication until another class could repeat the experiment.",
    options: [
      "Despite / Nevertheless",
      "Despite / In other words",
      "Although / For instance",
      "Because of / Similarly",
    ],
    answer: "Despite / Nevertheless",
    explanationPt:
      "Despite aceita having collected. Nevertheless introduz a decisão de esperar, que contrasta com o fato de a turma já ter detectado um padrão.",
    trapPt:
      "In other words introduziria uma reformulação. Adiar a publicação é uma decisão nova, em contraste com a descoberta inicial.",
    distractorNotesPt: {
      "Despite / In other words":
        "'In other words' reformula a mesma ideia com outras palavras, mas adiar a publicação contrasta com já ter achado um padrão.",
      "Although / For instance":
        "'Although' exige sujeito + verbo conjugado (não 'having collected'), e 'For instance' introduziria um exemplo, não um contraste.",
      "Because of / Similarly":
        "Troca concessão por causa ('Because of') e contraste por semelhança ('Similarly'), invertendo a lógica da frase.",
    },
    evidenceCue: "having collected data for only two days",
  }),
  question({
    id: "ec-study-r02",
    topicId: "connectors",
    section: "Reading",
    part: "passage",
    axis: "inferential",
    difficulty: 5,
    pool: "training",
    grammarTags: ["connectors", "concession"],
    prerequisites: ["reading-basics"],
    reviewed: true,
    microSkill: "Concessão em comunicados",
    passageTitle: "Library access during renovations",
    passageSubject: "School Policy",
    passage:
      "Although the main entrance will reopen on Monday, the elevator beside it will remain closed. Students who need step-free access should continue to enter through the east courtyard. The elevator will reopen once it passes inspection, which is scheduled for Wednesday.",
    prompt: "Which plan is supported by the notice?",
    options: [
      "Use the courtyard on Monday and switch to the main entrance on Wednesday morning.",
      "Use the courtyard on Monday and check the elevator status after inspection.",
      "Use the main entrance on Monday, but ask staff to operate the elevator.",
      "Keep using the east courtyard until the main entrance reopens on Wednesday.",
    ],
    answer:
      "Use the courtyard on Monday and check the elevator status after inspection.",
    explanationPt:
      "Although marca a diferença entre entrada e elevador. Once condiciona a reabertura do elevador à aprovação na vistoria.",
    trapPt:
      "A data prevista para a vistoria não garante que o elevador estará disponível naquela manhã.",
    distractorNotesPt: {
      "Use the courtyard on Monday and switch to the main entrance on Wednesday morning.":
        "A vistoria está agendada para quarta, mas o elevador só reabre DEPOIS de aprovado ('once it passes inspection') — não automaticamente na quarta de manhã.",
      "Use the main entrance on Monday, but ask staff to operate the elevator.":
        "O aviso afirma que o elevador permanecerá fechado ('will remain closed'), sem exceção com funcionários.",
      "Keep using the east courtyard until the main entrance reopens on Wednesday.":
        "Troca as datas: a entrada principal reabre na segunda ('reopen on Monday'), não na quarta.",
    },
    evidenceCue: "once it passes inspection",
  }),
  question({
    id: "ec-study-r03",
    topicId: "grammar",
    section: "Reading",
    part: "grammar",
    axis: "grammar",
    difficulty: 5,
    pool: "training",
    grammarTags: ["conditionals", "mixed-conditionals", "inversion"],
    prerequisites: ["simple-past", "present-perfect-vs-past"],
    reviewed: true,
    microSkill: "Anterioridade e consequência atual",
    prompt:
      "The records have been inaccessible since Monday's upgrade. Had the technicians _____ the backup before that upgrade, the records _____.",
    options: [
      "verified / would have become inaccessible before the upgrade",
      "been verified / would still be accessible today",
      "verified / would still be accessible today",
      "verified / will become accessible later today",
    ],
    answer: "verified / would still be accessible today",
    explanationPt:
      "Had the technicians verified equivale a if the technicians had verified. A condição está no passado e o resultado imaginado é no presente, sinalizado por today.",
    trapPt:
      "Will become accessible faria uma previsão real. A frase imagina a consequência atual de uma ação que não aconteceu.",
    distractorNotesPt: {
      "verified / would have become inaccessible before the upgrade":
        "Inverte o sentido lógico: verificar o backup teria mantido os registros ACESSÍVEIS, não inacessíveis.",
      "been verified / would still be accessible today":
        "Voz passiva errada ('Had the technicians been verified' = se os técnicos tivessem sido verificados), quando eles é que deveriam verificar o backup.",
      "verified / will become accessible later today":
        "Mistura condicional contrafactual ('Had...') com previsão futura real ('will become'), quebrando o modo hipotético ('would').",
    },
    evidenceCue: "before the upgrade",
  }),
  question({
    id: "ec-study-r04",
    topicId: "grammar",
    section: "Reading",
    part: "grammar",
    axis: "grammar",
    difficulty: 5,
    pool: "training",
    grammarTags: ["past-perfect", "passive-voice"],
    prerequisites: ["simple-past", "present-perfect-vs-past"],
    reviewed: true,
    microSkill: "Voz passiva e ordem dos eventos",
    prompt:
      "By the time the review panel met, the original data _____ from the public dashboard. The panel found only a blank page and had to request a copy.",
    options: [
      "were about to be removed",
      "were still being removed",
      "would subsequently be removed",
      "had already been removed",
    ],
    answer: "had already been removed",
    explanationPt:
      "Had already been removed combina passado anterior e voz passiva. A remoção já estava concluída quando o comitê se reuniu.",
    trapPt:
      "Were still being removed descreve um processo em andamento, enquanto o pedido de cópia decorre da ausência dos dados.",
    distractorNotesPt: {
      "were about to be removed":
        "Significa que ainda iam ser removidos, contradizendo 'found only a blank page'.",
      "were still being removed":
        "Indica ação ainda em andamento durante a reunião, mas a página já estava completamente em branco.",
      "would subsequently be removed":
        "Aponta para um momento POSTERIOR à reunião, invertendo a ordem temporal exigida por 'By the time'.",
    },
    evidenceCue: "By the time the review panel met",
  }),
  question({
    id: "ec-study-r05",
    topicId: "evidence",
    section: "Reading",
    part: "vocabulary",
    axis: "vocabulary",
    difficulty: 5,
    pool: "training",
    vocabTags: ["evidence", "academic-verbs"],
    prerequisites: ["reading-basics", "connectors"],
    reviewed: true,
    microSkill: "Evidência e grau de certeza",
    prompt:
      "The second trial largely _____ the original findings: it showed the same trend, although the effect was smaller than first reported.",
    options: ["corroborated", "extrapolated", "superseded", "contradicted"],
    answer: "corroborated",
    explanationPt:
      "Corroborated quer dizer que o segundo teste deu apoio à conclusão anterior. O efeito foi menor, mas a tendência reapareceu.",
    trapPt:
      "Superseded sugeriria que o estudo novo substituiu os resultados anteriores. A relação descrita é de apoio, com diferença na intensidade do efeito.",
    distractorNotesPt: {
      extrapolated:
        "Significa projetar/estender dados além do intervalo observado, não confirmar uma tendência anterior.",
      superseded:
        "Significa substituir/tornar obsoleto, mas o texto afirma que o segundo teste mostrou a mesma tendência ('same trend').",
      contradicted:
        "Tem sentido oposto ('contradisse'), o que entra em choque com 'showed the same trend'.",
    },
    evidenceCue: "it showed the same trend",
  }),
  question({
    id: "ec-study-r06",
    topicId: "evidence",
    section: "Reading",
    part: "passage",
    axis: "inferential",
    difficulty: 5,
    pool: "training",
    prerequisites: ["reading-basics", "connectors"],
    reviewed: true,
    microSkill: "Correlação e controle",
    passageTitle: "Attendance after a schedule change",
    passageSubject: "School Policy",
    passage:
      "After School A moved its first class from 8:00 to 8:30, attendance rose from 86% to 93%. Over the same term, School B kept its original start time and rose from 88% to 94%. The district introduced free bus passes at both schools that term. The report did not compare students who used the passes with those who did not.",
    prompt: "Which conclusion best respects the limitations of the report?",
    options: [
      "The one-point difference in gains establishes a separate effect from the later start.",
      "The increases are consistent with a shared influence, so the effect of the later start remains uncertain.",
      "Because both schools improved, the free bus passes can account for the full increase at each school.",
      "School B's gain shows that a later start cannot improve attendance at School A.",
    ],
    answer:
      "The increases are consistent with a shared influence, so the effect of the later start remains uncertain.",
    explanationPt:
      "As duas escolas melhoraram e compartilham pelo menos uma mudança. Sem dados adicionais, o relatório não isola o efeito do horário nem o dos passes.",
    trapPt:
      "Subtrair os ganhos das duas escolas não controla automaticamente as outras diferenças entre elas.",
    distractorNotesPt: {
      "The one-point difference in gains establishes a separate effect from the later start.":
        "Uma diferença de 1 ponto percentual (+7% vs +6%) sem controle estatístico não comprova efeito causal isolado do horário.",
      "Because both schools improved, the free bus passes can account for the full increase at each school.":
        "Exagero causal: o relatório nem comparou quem usou os passes com quem não usou, logo não prova que os passes explicam 100% da alta.",
      "School B's gain shows that a later start cannot improve attendance at School A.":
        "Conclusão absoluta ('cannot improve') sem respaldo — o estudo apenas deixa o efeito do horário incerto.",
    },
    evidenceCue: "School B kept its original start time",
  }),
  question({
    id: "ec-study-l01",
    topicId: "directions",
    section: "Listening",
    part: "directions",
    axis: "listening",
    difficulty: 5,
    pool: "training",
    reviewed: true,
    microSkill: "Prazo, exceção e armazenamento",
    audioId: "ec-study-l01-sensor-backup",
    speakerLabel: "Science Teacher (Lab Data Upload)",
    transcript:
      "Before you leave, upload the spreadsheet, but keep the original measurements in your notebook until I return the marked reports. If your sensor failed, upload the spreadsheet anyway and attach a note explaining which readings are missing. Only groups without a backup file should email me separately.",
    prompt: "What should a group with a failed sensor and a backup file do?",
    options: [
      "Email an explanation instead of uploading the spreadsheet and keep the measurements until grading ends.",
      "Upload the spreadsheet now, then email the missing readings when reports are returned.",
      "Upload the spreadsheet with an explanation and keep the original measurements in the notebook.",
      "Wait for the marked reports before uploading the spreadsheet and attaching an explanation.",
    ],
    answer:
      "Upload the spreadsheet with an explanation and keep the original measurements in the notebook.",
    explanationPt:
      "Anyway mantém a obrigação de enviar o arquivo. Attach a note acrescenta um passo, e only exclui da obrigação de mandar e-mail os grupos que têm backup.",
    trapPt:
      "Until se refere ao período de guardar as anotações. O envio vence ao sair da aula.",
    distractorNotesPt: {
      "Email an explanation instead of uploading the spreadsheet and keep the measurements until grading ends.":
        "O e-mail é restrito a grupos SEM backup ('Only groups without a backup file'); quem tem backup faz o upload com nota anexa.",
      "Upload the spreadsheet now, then email the missing readings when reports are returned.":
        "As leituras faltantes devem ser explicadas agora numa nota anexada ao upload, não por e-mail depois da correção.",
      "Wait for the marked reports before uploading the spreadsheet and attaching an explanation.":
        "Inverte a condição temporal: o upload é 'Before you leave'; só as anotações no caderno ficam guardadas até o retorno dos relatórios.",
    },
    evidenceCue: "Only groups without a backup file should email me separately",
  }),
  question({
    id: "ec-study-l02",
    topicId: "directions",
    section: "Listening",
    part: "directions",
    axis: "literal",
    difficulty: 5,
    pool: "training",
    reviewed: true,
    microSkill: "Condições simultâneas",
    audioId: "ec-study-l02-permission-slip",
    speakerLabel: "School Coordinator (Trip Logistics)",
    transcript:
      "Bring the signed permission slip to the front desk by Thursday unless you submitted the online form. Students traveling with a host family should also confirm their pickup location before Friday. Anyone who changes their location after confirming it must call the office rather than submitting a new form.",
    prompt:
      "A student submitted the online form and then changed a pickup location that they had already confirmed. What should the student do?",
    options: [
      "Call the office and hand in a paper slip by Thursday.",
      "Submit a fresh online form with the new pickup location.",
      "Take the signed slip to the front desk with the revised location.",
      "Call the office about the change without handing in a paper slip.",
    ],
    answer: "Call the office about the change without handing in a paper slip.",
    explanationPt:
      "O formulário online satisfaz a condição de unless. Mudar um local já confirmado ativa uma regra diferente, a de telefonar.",
    trapPt:
      "Also acrescenta uma obrigação para quem viaja com a família anfitriã. Não cancela a exceção do formulário online.",
    distractorNotesPt: {
      "Call the office and hand in a paper slip by Thursday.":
        "Quem já enviou o formulário online está dispensado do papel ('unless you submitted the online form').",
      "Submit a fresh online form with the new pickup location.":
        "Contradiz a instrução final: quem muda o local após confirmar deve ligar ('must call the office rather than submitting a new form').",
      "Take the signed slip to the front desk with the revised location.":
        "Mistura duas regras: o papel não é necessário e alterações após confirmação devem ser comunicadas por telefone.",
    },
    evidenceCue: "must call the office rather than submitting a new form",
  }),
  question({
    id: "ec-study-l03",
    topicId: "math",
    section: "Listening",
    part: "math",
    axis: "listening",
    difficulty: 5,
    pool: "training",
    prerequisites: ["directions"],
    reviewed: true,
    microSkill: "Escopo do desconto",
    audioId: "ec-study-l03-museum-voucher",
    speakerLabel: "Math Teacher (Word Problem)",
    transcript:
      "The museum charges an eighteen-dollar booking fee plus four dollars per student. A voucher gives the group twenty-five percent off the student tickets, but the booking fee stays the same. If twelve students attend, which expression gives the total cost?",
    prompt: "Which expression gives the group’s total cost?",
    options: [
      "18 + (4 × 12 × 0.75)",
      "(18 + 4 × 12) × 0.75",
      "18 + (4 × 12 × 0.25)",
      "(18 × 0.75) + 4 × 12",
    ],
    answer: "18 + (4 × 12 × 0.75)",
    explanationPt:
      "Per student multiplica o preço por doze. Twenty-five percent off deixa 75% do valor dos ingressos. A taxa de reserva é somada inteira.",
    trapPt:
      "Aplicar o desconto ao total também descontaria a taxa, contrariando stays the same.",
    distractorNotesPt: {
      "(18 + 4 × 12) × 0.75":
        "Aplica o desconto de 25% também sobre a taxa de $18, contradizendo 'the booking fee stays the same'.",
      "18 + (4 × 12 × 0.25)":
        "Usa 0.25 (o valor economizado) em vez de 0.75 (o valor efetivamente pago após 25% de desconto).",
      "(18 × 0.75) + 4 × 12":
        "Inverte onde o desconto incide: aplica 25% off na taxa de reserva e deixa os ingressos sem desconto.",
    },
    evidenceCue: "the booking fee stays the same",
  }),
  question({
    id: "ec-study-l04",
    topicId: "math",
    section: "Listening",
    part: "math",
    axis: "literal",
    difficulty: 5,
    pool: "training",
    prerequisites: ["directions"],
    reviewed: true,
    microSkill: "Frações com bases diferentes",
    audioId: "ec-study-l04-seedlings-fraction",
    speakerLabel: "Math Teacher (Word Problem)",
    transcript:
      "The school bought forty-eight seedlings. A quarter of the original shipment went to the greenhouse. Then one third of the seedlings that remained went to the courtyard. The rest were divided equally among four science classes. How many seedlings did each class receive?",
    prompt: "How many seedlings did each science class receive?",
    options: ["5", "6", "8", "9"],
    answer: "6",
    explanationPt:
      "A estufa recebe 12. O pátio recebe um terço das 36 restantes, ou seja, 12. As 24 finais são divididas entre 4 turmas.",
    trapPt:
      "5 resultaria de calcular o segundo terço sobre as 48 mudas originais.",
    distractorNotesPt: {
      "5": "Erro de base fracionária: calcula 1/3 de 48 (= 16) em vez de 1/3 das 36 restantes (= 12), chegando a (48 − 12 − 16) ÷ 4 = 5.",
      "8": "Resulta de dividir 24 por 3 em vez de 4 turmas, ou de pular a etapa do pátio incorretamente.",
      "9": "Calcula 36 ÷ 4 = 9, esquecendo de subtrair o terço das mudas restantes que foi para o pátio.",
    },
    evidenceCue: "one third of the seedlings that remained",
  }),
  question({
    id: "ec-study-l05",
    topicId: "dialogue",
    section: "Listening",
    part: "directions",
    maxPlays: 1,
    axis: "inferential",
    difficulty: 5,
    pool: "training",
    prerequisites: ["directions"],
    reviewed: true,
    microSkill: "Pedido indireto e restrição",
    audioId: "ec-study-l05-rehearsal-swap",
    speakerLabel: "Classmate (Rehearsal Schedule)",
    transcript:
      "Lena, I saw your rehearsal slot for Thursday. I'd be happy to swap, but the lighting crew already has the room on my slot. Would you mind asking Mr. Patel whether we could use the smaller studio instead? I can bring the microphones if he says yes.",
    prompt: "What does the speaker want Lena to arrange first?",
    options: [
      "Ask the lighting crew to give up the room during its scheduled slot.",
      "Collect the microphones so they can rehearse while the crew works.",
      "Check if a smaller studio is available before confirming the swap.",
      "Tell Mr. Patel the original room has been secured for Thursday.",
    ],
    answer: "Check if a smaller studio is available before confirming the swap.",
    explanationPt:
      "Would you mind asking é o pedido direto em forma educada. If he says yes deixa o transporte dos microfones para depois da confirmação.",
    trapPt:
      "Trocar os horários é a intenção geral. A primeira ação é verificar se há outro estúdio disponível.",
    distractorNotesPt: {
      "Ask the lighting crew to give up the room during its scheduled slot.":
        "O falante respeita a reserva da equipe de iluminação e busca um estúdio alternativo ('smaller studio instead').",
      "Collect the microphones so they can rehearse while the crew works.":
        "Quem levaria os microfones é o próprio falante ('I can bring the microphones'), e somente após Mr. Patel aprovar.",
      "Tell Mr. Patel the original room has been secured for Thursday.":
        "A sala original está ocupada pela equipe de iluminação; o objetivo é pedir o estúdio menor.",
    },
    evidenceCue: "asking Mr. Patel whether we could use the smaller studio instead",
  }),
  question({
    id: "ec-study-l06",
    topicId: "dialogue",
    section: "Listening",
    part: "lecture",
    maxPlays: 1,
    axis: "inferential",
    difficulty: 5,
    pool: "training",
    prerequisites: ["directions"],
    reviewed: true,
    microSkill: "Sugestão e viabilidade",
    audioId: "ec-study-l06-outline-feedback",
    speakerLabel: "Teacher (Presentation Feedback)",
    transcript:
      "Your outline is much clearer now. I could see that opening example working in a longer presentation, but we only have four minutes tomorrow. Would you be open to putting it on the final slide as a reference? That would give you time to explain how you gathered the data.",
    prompt: "What revision is the speaker proposing?",
    options: [
      "Shorten the explanation of the method so the opening example fits.",
      "Ask for a longer presentation slot and keep the current outline.",
      "Use the final slide to present the method and leave the example at the beginning.",
      "Put the example on the final slide and focus on explaining the method.",
    ],
    answer: "Put the example on the final slide and focus on explaining the method.",
    explanationPt:
      "Could see it working expressa aprovação com uma condição. Would you be open to introduz a proposta de manter o exemplo no slide final para priorizar o método na fala.",
    trapPt:
      "A avaliação positiva do exemplo não implica que ele deva continuar na abertura de uma apresentação curta.",
    distractorNotesPt: {
      "Shorten the explanation of the method so the opening example fits.":
        "Propõe exatamente o inverso: o professor quer ganhar tempo para explicar o método ('how you gathered the data').",
      "Ask for a longer presentation slot and keep the current outline.":
        "O limite de 4 minutos é fixo ('we only have four minutes tomorrow'); a proposta adapta o roteiro ao tempo disponível.",
      "Use the final slide to present the method and leave the example at the beginning.":
        "Inverte as posições: o exemplo vai para o slide final como referência e o método ganha espaço na fala.",
    },
    evidenceCue: "putting it on the final slide as a reference",
  }),
  question({
    id: "ec-study-l07",
    topicId: "lectures",
    section: "Listening",
    part: "lecture",
    axis: "inferential",
    difficulty: 5,
    pool: "training",
    prerequisites: ["directions", "connectors"],
    reviewed: true,
    microSkill: "Ressalva sobre o mecanismo",
    audioId: "ec-study-l07-seedling-control",
    speakerLabel: "Science Lecture (Experimental Control)",
    transcript:
      "In the first trial, seedlings next to the window grew taller, presumably because they received more light. That said, the thermostat showed that the window bench was also warmer. To isolate the role of light, we repeated the trial at a constant temperature and moved the lamps instead.",
    prompt: "Why did the researchers keep the temperature constant in the second trial?",
    options: [
      "To test whether light affected growth when differences in warmth were removed.",
      "To reproduce the warmer conditions near the window without using lamps.",
      "To check whether warming, by itself, could explain why the first seedlings grew taller.",
      "To make it possible to vary light and temperature together more precisely.",
    ],
    answer: "To test whether light affected growth when differences in warmth were removed.",
    explanationPt:
      "Presumably sinaliza uma hipótese. That said introduz um fator alternativo, e a repetição mantém esse fator fixo enquanto muda a iluminação.",
    trapPt:
      "Para testar o calor sozinho, o experimento teria de variar a temperatura e manter a luz fixa. O áudio descreve o contrário.",
    distractorNotesPt: {
      "To reproduce the warmer conditions near the window without using lamps.":
        "Eles usaram lâmpadas ('moved the lamps instead') justamente para variar a luz mantendo a temperatura igual.",
      "To check whether warming, by itself, could explain why the first seedlings grew taller.":
        "Inverte a variável controlada: mantendo a temperatura constante, eles isolam o efeito da LUZ, não do calor.",
      "To make it possible to vary light and temperature together more precisely.":
        "Variar as duas coisas juntas recriaria a mesma confusão do primeiro teste; o controle científico exige fixar uma variável.",
    },
    evidenceCue: "at a constant temperature and moved the lamps instead",
  }),
  question({
    id: "ec-study-l08",
    topicId: "lectures",
    section: "Listening",
    part: "lecture",
    axis: "inferential",
    difficulty: 5,
    pool: "training",
    prerequisites: ["directions", "connectors"],
    reviewed: true,
    microSkill: "Causa, exceção e alcance",
    audioId: "ec-study-l08-bike-path",
    speakerLabel: "Social Studies Lecture (Evidence Analysis)",
    transcript:
      "More cyclists used the riverside path after the city installed lighting. Because the count was taken in spring, however, warmer weather may also have encouraged people to ride. On the nearby unlit path, evening use rose too, though by a smaller amount. So the lights may have helped, but we can't attribute the entire rise to them.",
    prompt: "How does the unlit path affect the speaker’s interpretation?",
    options: [
      "Its smaller increase isolates exactly how much of the growth came from the new lighting.",
      "Its increase supports a possible seasonal effect without ruling out a benefit from lighting.",
      "Its increase suggests that people switched from the riverside route to the nearby path.",
      "Its increase makes it unlikely that the lighting contributed to the change at all.",
    ],
    answer:
      "Its increase supports a possible seasonal effect without ruling out a benefit from lighting.",
    explanationPt:
      "Too indica que o aumento também ocorreu sem luz nova. Though by a smaller amount preserva a possibilidade de que a iluminação tenha contribuído na outra rota.",
    trapPt:
      "A diferença de crescimento entre duas rotas não mede, sozinha, o efeito das lâmpadas.",
    distractorNotesPt: {
      "Its smaller increase isolates exactly how much of the growth came from the new lighting.":
        "Exagero de precisão ('isolates exactly'): o falante usa linguagem cautelosa ('may have helped') sem atribuir valor exato.",
      "Its increase suggests that people switched from the riverside route to the nearby path.":
        "As duas rotas tiveram aumento de ciclistas — não há evidência de migração de uma para a outra.",
      "Its increase makes it unlikely that the lighting contributed to the change at all.":
        "Contradiz a conclusão explícita do falante ('So the lights may have helped'), que não descarta o benefício da iluminação.",
    },
    evidenceCue: "evening use rose too, though by a smaller amount",
  }),

  // =========================================================================
  // READING — EASY / GUIDED FOUNDATION BANK (difficulty 1–2, pool: "training")
  // =========================================================================

  // --- Topic: simple-past (4 easy guided) ---
  question({
    id: "ec-g-sp01",
    topicId: "simple-past",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Base: Simple Past",
    axis: "grammar",
    difficulty: 1,
    pool: "training",
    targetSec: 35,
    grammarTags: ["simple-past", "regular-verbs"],
    reviewed: true,
    microSkill: "Simple Past regular (-ed)",
    prompt: "Yesterday afternoon, our science class _____ the school garden after the rain.",
    options: ["visits", "visiting", "visited", "will visit"],
    answer: "visited",
    explanationPt:
      "O marcador 'Yesterday afternoon' indica uma ação totalmente concluída no passado. Como 'visit' é um verbo regular, basta acrescentar '-ed' para formar o Simple Past: 'visited'.",
    trapPt:
      "Não use Simple Present ('visits') nem '-ing' sozinho ('visiting') quando há uma data fechada no passado como 'yesterday'.",
    distractorNotesPt: {
      visits:
        "Está no Simple Present (rotina atual), o que entra em choque com o passado fechado 'Yesterday afternoon'.",
      visiting:
        "O gerúndio '-ing' sozinho não funciona como verbo principal conjugado sem auxiliar ('was/were').",
      "will visit":
        "Indica futuro ('vai visitar'), mas 'Yesterday afternoon' aponta claramente para ontem à tarde.",
    },
    evidenceCue: "Yesterday afternoon",
  }),
  question({
    id: "ec-g-sp02",
    topicId: "simple-past",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Base: Simple Past",
    axis: "grammar",
    difficulty: 1,
    pool: "training",
    targetSec: 35,
    grammarTags: ["simple-past", "irregular-verbs"],
    reviewed: true,
    microSkill: "Simple Past irregular (went / saw / wrote)",
    prompt: "Last Friday, Lucas _____ a short summary of the history chapter and handed it to Ms. Lee.",
    options: ["writed", "writes", "writing", "wrote"],
    answer: "wrote",
    explanationPt:
      "'Last Friday' e 'handed' mostram que a frase inteira está no Simple Past. O verbo 'write' é irregular e sua forma no passado simples é 'wrote' (nunca 'writed').",
    trapPt:
      "Muitos alunos aplicam '-ed' em verbos irregulares muito usados; memorize o trio write -> wrote -> written.",
    distractorNotesPt: {
      writed:
        "Erro comum de regularização: 'write' é um verbo irregular e nunca recebe '-ed' no passado.",
      writes:
        "Está no Simple Present, quebrando a concordância temporal com 'Last Friday' e 'handed'.",
      writing:
        "Forma em '-ing' isolada não conjuga o passado simples nem acompanha o sujeito 'Lucas' sem auxiliar.",
    },
    evidenceCue: "Last Friday ... handed it",
  }),
  question({
    id: "ec-g-sp03",
    topicId: "simple-past",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Base: Simple Past",
    axis: "grammar",
    difficulty: 2,
    pool: "training",
    targetSec: 35,
    grammarTags: ["simple-past", "did-negatives"],
    reviewed: true,
    microSkill: "Negativa no Simple Past (didn't + base)",
    prompt: "Maya stayed home with a cold on Monday, so she _____ to choir rehearsal.",
    options: ["didn't go", "didn't went", "doesn't went", "not went"],
    answer: "didn't go",
    explanationPt:
      "Na negativa do Simple Past usamos 'didn't' seguido do verbo na forma base (infinitivo sem 'to'). Como 'didn't' já carrega a marca de passado, o verbo principal fica normal: 'didn't go'.",
    trapPt:
      "Armadilha clássica: colocar o passado duas vezes ('didn't went'). Depois de 'did' ou 'didn't', o verbo sempre volta à forma base.",
    distractorNotesPt: {
      "didn't went":
        "Dupla marcação de passado: 'didn't' já coloca a frase no passado, então o verbo precisa voltar para 'go'.",
      "doesn't went":
        "Mistura auxiliar do presente ('doesn't') com verbo no passado ('went'), combinação impossível em inglês.",
      "not went":
        "Em inglês, verbos comuns como 'go' exigem o auxiliar 'did' para formar negativa no passado simples.",
    },
    evidenceCue: "stayed home ... on Monday",
  }),
  question({
    id: "ec-g-sp04",
    topicId: "simple-past",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Base: Simple Past",
    axis: "grammar",
    difficulty: 2,
    pool: "training",
    targetSec: 40,
    grammarTags: ["simple-past", "was-were"],
    reviewed: true,
    microSkill: "Was / Were vs. Did no passado",
    prompt: "_____ the science lab notebooks ready before the quiz started yesterday?",
    options: ["Did", "Were", "Was", "Are"],
    answer: "Were",
    explanationPt:
      "Não há outro verbo de ação na frase, apenas o adjetivo 'ready' (prontos), por isso precisamos do verbo 'to be' no passado. Como 'the science lab notebooks' está no plural, usamos 'Were'.",
    trapPt:
      "Não use 'Did' com adjetivos como 'ready', 'happy' ou 'late' — adjetivos no passado pedem sempre 'was' (singular) ou 'were' (plural).",
    distractorNotesPt: {
      Did: "'Did' exige um verbo de ação na forma base ('Did you finish...?'), mas aqui só temos o adjetivo 'ready'.",
      Was: "É a forma singular do verbo 'to be' no passado, mas 'notebooks' está no plural.",
      Are: "Está no presente, contradizendo o marcador de passado 'started yesterday'.",
    },
    evidenceCue: "notebooks ready ... yesterday",
  }),

  // --- Topic: present-tenses (3 easy guided) ---
  question({
    id: "ec-g-pt01",
    topicId: "present-tenses",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Base: Presente",
    axis: "grammar",
    difficulty: 1,
    pool: "training",
    targetSec: 35,
    grammarTags: ["simple-present", "third-person-s"],
    reviewed: true,
    microSkill: "Simple Present (rotina e 3ª pessoa -s)",
    prompt: "The school library _____ at 7:30 every morning so students can print assignments before class.",
    options: ["open", "opening", "opens", "opened"],
    answer: "opens",
    explanationPt:
      "'Every morning' indica rotina habitual, o que pede Simple Present. Como o sujeito 'The school library' equivale a 'it' (3ª pessoa do singular), o verbo recebe '-s': 'opens'.",
    trapPt:
      "No Simple Present afirmativo, nunca esqueça o '-s' final quando o sujeito for singular (he, she, it ou 'the library').",
    distractorNotesPt: {
      open: "Falta o '-s' obrigatório da 3ª pessoa do singular ('The school library' = 'it') no Simple Present.",
      opening:
        "Forma em '-ing' sem verbo auxiliar ('is') não forma frase completa e não expressa rotina diária.",
      opened:
        "Está no Simple Past, mas 'every morning' descreve um hábito recorrente no presente.",
    },
    evidenceCue: "every morning",
  }),
  question({
    id: "ec-g-pt02",
    topicId: "present-tenses",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Base: Presente",
    axis: "grammar",
    difficulty: 1,
    pool: "training",
    targetSec: 35,
    grammarTags: ["present-continuous"],
    reviewed: true,
    microSkill: "Present Continuous (ação agora)",
    prompt: "Please speak softly in the hallway; the tenth-grade students _____ a listening quiz right now.",
    options: ["take", "took", "will take", "are taking"],
    answer: "are taking",
    explanationPt:
      "As pistas 'Please speak softly' e 'right now' mostram uma ação acontecendo exatamente neste momento. Para ações em andamento agora, usamos Present Continuous: 'are taking'.",
    trapPt:
      "Não use Simple Present ('take') para algo que está ocorrendo neste exato segundo — use 'am / is / are + verbo-ing'.",
    distractorNotesPt: {
      take: "Simple Present indica hábito geral, não uma prova acontecendo neste exato instante ('right now').",
      took: "Simple Past indica algo já terminado, o que não explicaria o pedido para falar baixo agora.",
      "will take":
        "Indica futuro, contradizendo a pista imediata 'right now' (agora mesmo).",
    },
    evidenceCue: "right now",
  }),
  question({
    id: "ec-g-pt03",
    topicId: "present-tenses",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Base: Presente",
    axis: "grammar",
    difficulty: 2,
    pool: "training",
    targetSec: 40,
    grammarTags: ["simple-present", "present-continuous"],
    reviewed: true,
    microSkill: "Rotina (Simple Present) vs. Temporário (Continuous)",
    prompt: "Usually Noah walks to school, but this week he _____ the bus because his bicycle has a flat tire.",
    options: ["is taking", "takes", "took", "has taken"],
    answer: "is taking",
    explanationPt:
      "A primeira parte traz a rotina habitual ('Usually... walks'), enquanto 'but this week' introduz uma situação temporária em andamento agora — por isso usamos Present Continuous: 'is taking'.",
    trapPt:
      "Não se prenda ao 'Usually' do começo da frase: o contraste 'but this week' muda o foco para uma ação temporária.",
    distractorNotesPt: {
      takes:
        "Simple Present serviria para uma rotina permanente, não para a exceção temporária desta semana ('but this week').",
      took: "Simple Past coloca a ação no passado encerrado, mas a semana ainda está acontecendo ('his bicycle has a flat tire').",
      "has taken":
        "Present Perfect foca resultado ou experiência até agora, e não uma rotina temporária em curso nesta semana.",
    },
    evidenceCue: "Usually ... but this week",
  }),

  // --- Topic: present-perfect-vs-past (4 easy guided) ---
  question({
    id: "ec-g-pp01",
    topicId: "present-perfect-vs-past",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Base: Present Perfect vs. Past",
    axis: "grammar",
    difficulty: 1,
    pool: "training",
    targetSec: 35,
    grammarTags: ["simple-past", "time-markers"],
    prerequisites: ["simple-past"],
    reviewed: true,
    microSkill: "Simple Past com tempo fechado (in 2024)",
    prompt: "Our school _____ its new robotics workshop in 2024.",
    options: ["has opened", "opened", "have opened", "opens"],
    answer: "opened",
    explanationPt:
      "'In 2024' é um marcador de tempo passado totalmente encerrado. Sempre que a frase diz QUANDO a ação aconteceu no passado fechado, o inglês exige Simple Past: 'opened'.",
    trapPt:
      "Mesmo que o laboratório ainda exista hoje, a data fechada 'in 2024' proíbe o uso de Present Perfect ('has opened').",
    distractorNotesPt: {
      "has opened":
        "Present Perfect não pode ser usado junto com data fechada no passado como 'in 2024'.",
      "have opened":
        "Além de errar o tempo verbal com 'in 2024', usa 'have' (plural) para o sujeito singular 'Our school'.",
      opens:
        "Simple Present expressa rotina atual, incompatível com um evento concluído em 2024.",
    },
    evidenceCue: "in 2024",
  }),
  question({
    id: "ec-g-pp02",
    topicId: "present-perfect-vs-past",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Base: Present Perfect vs. Past",
    axis: "grammar",
    difficulty: 1,
    pool: "training",
    targetSec: 35,
    grammarTags: ["present-perfect", "since-for"],
    prerequisites: ["simple-past"],
    reviewed: true,
    microSkill: "Present Perfect com since / for",
    prompt: "Ms. Rivera _____ world history at Oakridge High School for six years, and she still teaches here today.",
    options: ["taught", "teaches", "has taught", "was teaching"],
    answer: "has taught",
    explanationPt:
      "A ação começou há seis anos e continua verdadeira hoje ('for six years, and she still teaches here today'). Essa ponte entre passado e presente exige Present Perfect: 'has taught'.",
    trapPt:
      "Em português falamos 'ensina há seis anos' (presente), mas em inglês 'for six years' até hoje pede Present Perfect, não 'teaches'.",
    distractorNotesPt: {
      taught:
        "Simple Past ('taught') sugeriria que ela não dá mais aula na escola, contradizendo 'still teaches here today'.",
      teaches:
        "Interferência do português ('ensina há 6 anos'): em inglês, duração do passado até o presente exige 'has taught'.",
      "was teaching":
        "Past Continuous descreve uma ação em andamento num momento específico do passado, não uma duração contínua até hoje.",
    },
    evidenceCue: "for six years, and she still teaches here today",
  }),
  question({
    id: "ec-g-pp03",
    topicId: "present-perfect-vs-past",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Base: Present Perfect vs. Past",
    axis: "grammar",
    difficulty: 2,
    pool: "training",
    targetSec: 40,
    grammarTags: ["present-perfect", "already-yet"],
    prerequisites: ["simple-past"],
    reviewed: true,
    microSkill: "Present Perfect (already / resultado presente)",
    prompt: "You don't need to print another map; Clara _____ already _____ three copies for our group.",
    options: ["did / made", "was / making", "had / make", "has / made"],
    answer: "has / made",
    explanationPt:
      "A frase fala de uma ação recente sem data fechada cujo resultado importa agora ('You don't need to print another map'). Com 'already' ligado ao presente, usamos Present Perfect: 'has already made'.",
    trapPt:
      "Fique atenta ao verbo auxiliar + particípio: 'has' pede particípio passado ('made'), nunca a forma base ('make').",
    distractorNotesPt: {
      "did / made":
        "Não se usa 'did' seguido de passado ('made') em afirmativas normais com resultado presente.",
      "was / making":
        "Past Continuous indica que ela ainda estava fazendo no passado, não que as cópias já estão prontas agora.",
      "had / make":
        "Erro duplo: 'had' exigiria particípio ('made') e também precisaria de outro evento passado de referência.",
    },
    evidenceCue: "You don't need to print another map ... already",
  }),
  question({
    id: "ec-g-pp04",
    topicId: "present-perfect-vs-past",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Base: Present Perfect vs. Past",
    axis: "grammar",
    difficulty: 2,
    pool: "training",
    targetSec: 40,
    grammarTags: ["present-perfect", "simple-past", "l1-interference"],
    prerequisites: ["simple-past"],
    reviewed: true,
    microSkill: "Armadilha PT-BR: Present Perfect vs. Yesterday",
    prompt: "Which sentence uses the past tense correctly in standard English?",
    options: [
      "I visited the science museum with my host family yesterday.",
      "I have visited the science museum with my host family yesterday.",
      "I am visiting the science museum with my host family yesterday.",
      "I has visited the science museum with my host family yesterday.",
    ],
    answer: "I visited the science museum with my host family yesterday.",
    explanationPt:
      "Como a frase traz o tempo fechado 'yesterday', somente o Simple Past ('visited') está correto. O Present Perfect nunca acompanha marcadores fechados como 'yesterday' ou 'last week'.",
    trapPt:
      "Não misture 'have + particípio' com 'yesterday'! Sempre cheque o final da frase antes de escolher o tempo verbal.",
    distractorNotesPt: {
      "I have visited the science museum with my host family yesterday.":
        "Erro clássico de alunos brasileiros: Present Perfect ('have visited') não combina com o tempo fechado 'yesterday'.",
      "I am visiting the science museum with my host family yesterday.":
        "Present Continuous ('am visiting') indica agora ou futuro combinado, não ontem ('yesterday').",
      "I has visited the science museum with my host family yesterday.":
        "Erro duplo: 'I' nunca usa 'has' e o Present Perfect é incompatível com 'yesterday'.",
    },
    evidenceCue: "yesterday",
  }),

  // --- Topic: connectors (4 easy guided) ---
  question({
    id: "ec-g-cn01",
    topicId: "connectors",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Base: Conectivos",
    axis: "grammar",
    difficulty: 1,
    pool: "training",
    targetSec: 35,
    grammarTags: ["connectors", "cause-result"],
    prerequisites: ["simple-past"],
    reviewed: true,
    microSkill: "Causa vs. Resultado (because / so)",
    prompt: "The soccer field was flooded after the storm, _____ the coach moved practice into the gym.",
    options: ["because", "so", "although", "unless"],
    answer: "so",
    explanationPt:
      "A primeira parte traz a CAUSA (o campo estava alagado) e a segunda parte traz o RESULTADO (o técnico levou o treino para o ginásio). Para introduzir resultado após vírgula, usamos 'so' (então/por isso).",
    trapPt:
      "Não inverta 'because' e 'so': 'because' apresenta o motivo, enquanto 'so' apresenta a consequência.",
    distractorNotesPt: {
      because:
        "Introduziria a causa, mas levar o treino ao ginásio foi a CONSEQUÊNCIA da chuva, não a causa do campo alagado.",
      although:
        "Indica contraste ('embora'), mas mudar para o ginásio faz todo sentido diante do campo alagado.",
      unless:
        "Expressa condição negativa ('a menos que'), o que não conecta causa e consequência no passado.",
    },
    evidenceCue: "field was flooded ... moved practice into the gym",
  }),
  question({
    id: "ec-g-cn02",
    topicId: "connectors",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Base: Conectivos",
    axis: "grammar",
    difficulty: 1,
    pool: "training",
    targetSec: 35,
    grammarTags: ["connectors", "contrast"],
    prerequisites: ["simple-past"],
    reviewed: true,
    microSkill: "Contraste básico (although / but / however)",
    prompt: "_____ the math worksheet looked long, Sofia finished every problem before lunch.",
    options: ["Because", "Therefore", "Although", "So"],
    answer: "Although",
    explanationPt:
      "Existe um contraste claro entre as duas ideias: a lista parecia longa, MAS Sofia terminou tudo antes do almoço. Para abrir a frase de contraste seguida de sujeito + verbo, usamos 'Although' (embora).",
    trapPt:
      "'Because' e 'Therefore' indicam causa/consequência; aqui as duas partes vão em direções opostas (contraste).",
    distractorNotesPt: {
      Because:
        "Indica causa ('porque'): uma lista longa normalmente atrapalharia, não causaria terminar cedo.",
      Therefore:
        "Significa 'portanto' (consequência) e não abre uma oração subordinada como a primeira parte desta frase.",
      So: "Indica resultado ('então') e vai entre duas orações, nunca no início para marcar concessão.",
    },
    evidenceCue: "looked long, Sofia finished every problem",
  }),
  question({
    id: "ec-g-cn03",
    topicId: "connectors",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Base: Conectivos",
    axis: "grammar",
    difficulty: 2,
    pool: "training",
    targetSec: 40,
    grammarTags: ["connectors", "despite-although"],
    prerequisites: ["simple-past"],
    reviewed: true,
    microSkill: "Despite (+ substantivo) vs. Although (+ oração)",
    prompt: "_____ the cold wind, the biology students measured the pond temperature outdoors.",
    options: ["Although", "Even though", "Because", "Despite"],
    answer: "Despite",
    explanationPt:
      "Observe o que vem logo depois da lacuna: 'the cold wind' é apenas um substantivo (não tem verbo!). Em inglês, para expressar contraste antes de substantivo sem verbo, usamos 'Despite' (apesar de).",
    trapPt:
      "'Although' e 'Even though' têm o mesmo sentido de contraste, mas exigem sujeito + verbo conjugado ('Although the wind was cold').",
    distractorNotesPt: {
      Although:
        "Exige uma oração completa com verbo ('Although the wind was cold'), não apenas o substantivo 'the cold wind'.",
      "Even though":
        "Funciona igual a 'Although': precisa de sujeito + verbo conjugado depois dele.",
      Because:
        "Além de exigir oração com verbo, indica causa em vez de contraste — o vento frio não foi o motivo de medir lá fora.",
    },
    evidenceCue: "the cold wind",
  }),
  question({
    id: "ec-g-cn04",
    topicId: "connectors",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Base: Conectivos",
    axis: "grammar",
    difficulty: 2,
    pool: "training",
    targetSec: 40,
    grammarTags: ["connectors", "addition-consequence"],
    prerequisites: ["simple-past"],
    reviewed: true,
    microSkill: "Consequência e adição (therefore / in addition)",
    prompt: "The bus broke down near the library; _____, the debate team arrived fifteen minutes late.",
    options: ["therefore", "however", "in addition", "although"],
    answer: "therefore",
    explanationPt:
      "Chegar quinze minutos atrasado é a consequência direta de o ônibus quebrar. Depois de ponto e vírgula, o conector formal de consequência ('portanto / por isso') é 'therefore'.",
    trapPt:
      "'However' indica oposição e 'in addition' apenas soma um segundo fato — cheque sempre se a segunda frase é resultado da primeira.",
    distractorNotesPt: {
      however:
        "Expressa contraste ('no entanto'), mas chegar atrasado confirma a consequência lógica do ônibus quebrado.",
      "in addition":
        "Significa 'além disso' (adição de outro item), perdendo a relação direta de causa e efeito.",
      although:
        "Não se usa após ponto e vírgula seguida de vírgula e indica contraste, não consequência.",
    },
    evidenceCue: "The bus broke down ... arrived fifteen minutes late",
  }),

  // --- Topic: reading-basics (6 easy guided reading passages!) ---
  question({
    id: "ec-g-rb01",
    topicId: "reading-basics",
    section: "Reading",
    part: "passage",
    partLabel: "Reading · Base: Leitura Fácil",
    axis: "literal",
    difficulty: 1,
    pool: "training",
    targetSec: 45,
    reviewed: true,
    microSkill: "Detalhe explícito em aviso escolar",
    passageTitle: "Robotics Club Weekly Meeting",
    passageSubject: "School Policy",
    passage:
      "The Robotics Club meets every Wednesday after school from 3:30 PM to 4:45 PM in Room 204. New members do not need any coding experience. Students only need to bring a notebook and a pencil. Snacks are provided by the parent volunteer group.",
    prompt: "Where does the Robotics Club meet every Wednesday?",
    options: ["In the school cafeteria", "In Room 204", "In the main library", "In the computer lab"],
    answer: "In Room 204",
    explanationPt:
      "Na primeira frase do aviso está escrito literalmente: 'meets every Wednesday after school from 3:30 PM to 4:45 PM in Room 204'. Em leitura literal, basta localizar a palavra-chave 'Where' -> 'Room 204'.",
    trapPt:
      "Não presuma 'computer lab' só porque o clube é de robótica! Sempre confira exatamente o local escrito no texto.",
    distractorNotesPt: {
      "In the school cafeteria":
        "O aviso menciona lanches ('Snacks'), mas não diz que a reunião acontece na cantina.",
      "In the main library":
        "A biblioteca nem sequer aparece no comunicado do clube.",
      "In the computer lab":
        "Armadilha de associação: mesmo sendo clube de robótica, o texto especifica 'Room 204'.",
    },
    evidenceCue: "meets every Wednesday after school from 3:30 PM to 4:45 PM in Room 204",
  }),
  question({
    id: "ec-g-rb02",
    topicId: "reading-basics",
    section: "Reading",
    part: "passage",
    partLabel: "Reading · Base: Leitura Fácil",
    axis: "literal",
    difficulty: 1,
    pool: "training",
    targetSec: 45,
    reviewed: true,
    microSkill: "Ideia principal de comunicado curto",
    passageTitle: "Library Book Return Box",
    passageSubject: "School Policy",
    passage:
      "Starting Monday, the school library will place a blue book-return box outside the front entrance. Students who arrive early or leave after 4:00 PM can drop off library books even when the library doors are locked. Staff will empty the box every morning at 8:00 AM.",
    prompt: "What is the main purpose of this notice?",
    options: [
      "To announce that the library will close permanently on Monday",
      "To ask students to volunteer at 8:00 AM every morning",
      "To let students know they can return books outside library hours using a new box",
      "To explain how to borrow new textbooks from the front entrance",
    ],
    answer: "To let students know they can return books outside library hours using a new box",
    explanationPt:
      "Todas as frases do texto giram em torno da nova caixa azul de devolução ('blue book-return box') que permite devolver livros mesmo quando a biblioteca estiver fechada.",
    trapPt:
      "Atenção para não confundir 'return books' (devolver livros) com 'borrow books' (pegar emprestado) nem exagerar dizendo que a biblioteca vai fechar de vez.",
    distractorNotesPt: {
      "To announce that the library will close permanently on Monday":
        "O texto diz que os funcionários esvaziam a caixa toda manhã às 8h — a biblioteca continua funcionando normalmente.",
      "To ask students to volunteer at 8:00 AM every morning":
        "Quem esvazia a caixa às 8h é a equipe da biblioteca ('Staff'), não alunos voluntários.",
      "To explain how to borrow new textbooks from the front entrance":
        "A caixa é apenas para DEVOLUÇÃO ('book-return box / drop off'), não para empréstimo.",
    },
    evidenceCue: "drop off library books even when the library doors are locked",
  }),
  question({
    id: "ec-g-rb03",
    topicId: "reading-basics",
    section: "Reading",
    part: "passage",
    partLabel: "Reading · Base: Leitura Fácil",
    axis: "literal",
    difficulty: 2,
    pool: "training",
    targetSec: 50,
    reviewed: true,
    microSkill: "Busca por palavra-chave em e-mail escolar",
    passageTitle: "Email About the Science Museum Field Trip",
    passageSubject: "School Policy",
    passage:
      "Hi everyone, our bus to the Science Museum leaves at 8:15 AM sharp this Friday from the north parking lot. Please bring a packed lunch because the museum cafe is closed for repairs. Students should wear comfortable walking shoes and bring a jacket in case it rains.",
    prompt: "Why should students bring a packed lunch on the field trip?",
    options: [
      "The bus leaves too early to stop for breakfast.",
      "The museum does not allow outside drinks or snacks.",
      "Comfortable shoes are required inside the dining room.",
      "The museum cafe is closed for repairs.",
    ],
    answer: "The museum cafe is closed for repairs.",
    explanationPt:
      "Usando escaneamento por palavra-chave ('packed lunch'), encontramos imediatamente o motivo logo após 'because': 'because the museum cafe is closed for repairs'.",
    trapPt:
      "Em perguntas com 'Why', procure direto pelas palavras 'because', 'since' ou 'so' próximas ao termo perguntado.",
    distractorNotesPt: {
      "The bus leaves too early to stop for breakfast.":
        "O horário das 8h15 é citado para a saída do ônibus, sem relação com café da manhã.",
      "The museum does not allow outside drinks or snacks.":
        "Contradiz o e-mail: os alunos são justamente orientados a levar lanche de casa ('packed lunch').",
      "Comfortable shoes are required inside the dining room.":
        "Os tênis confortáveis são mencionados para caminhar no passeio, não como regra de refeitório.",
    },
    evidenceCue: "because the museum cafe is closed for repairs",
  }),
  question({
    id: "ec-g-rb04",
    topicId: "reading-basics",
    section: "Reading",
    part: "passage",
    partLabel: "Reading · Base: Leitura Fácil",
    axis: "vocabulary",
    extraAxes: ["literal"],
    difficulty: 2,
    pool: "training",
    targetSec: 50,
    vocabTags: ["context-clues"],
    reviewed: true,
    microSkill: "Palavra no contexto em parágrafo simples",
    passageTitle: "How the School Garden Saves Water",
    passageSubject: "Science",
    passage:
      "Last spring, students covered the soil around the tomato plants with a thick layer of dry leaves called mulch. Mulch blocks direct sunlight from hitting the ground, which keeps the soil moist for several days. As a result, the garden club only needs to water the plants twice a week instead of every day.",
    prompt: "Based on the paragraph, what does the word 'moist' most likely mean?",
    options: [
      "Slightly wet or damp",
      "Frozen solid",
      "Completely dry and dusty",
      "Covered in heavy rocks",
    ],
    answer: "Slightly wet or damp",
    explanationPt:
      "O contexto entrega o significado sem precisar de dicionário: a cobertura bloqueia o sol direto, mantém o solo 'moist' por dias e, como resultado, o clube precisa regar bem menos ('only twice a week'). Logo, 'moist' = úmido.",
    trapPt:
      "Nunca pare de ler quando encontra uma palavra desconhecida — leia a frase seguinte ('As a result...') para descobrir o sentido pelo efeito descrito.",
    distractorNotesPt: {
      "Frozen solid":
        "A cena acontece na primavera com plantas de tomate e luz solar — não há nada sobre congelamento.",
      "Completely dry and dusty":
        "É exatamente o oposto: se o solo ficasse seco, o clube precisaria regar MAIS, não menos.",
      "Covered in heavy rocks":
        "O texto diz que o solo foi coberto com folhas secas ('dry leaves'), não com pedras pesadas.",
    },
    evidenceCue: "keeps the soil moist for several days",
  }),
  question({
    id: "ec-g-rb05",
    topicId: "reading-basics",
    section: "Reading",
    part: "passage",
    partLabel: "Reading · Base: Leitura Fácil",
    axis: "literal",
    difficulty: 1,
    pool: "training",
    targetSec: 45,
    reviewed: true,
    microSkill: "Quem / Quando / Onde em cartaz escolar",
    passageTitle: "Spring Guitar Club Sign-Up",
    passageSubject: "School Policy",
    passage:
      "Interested in playing guitar? Join the Spring Guitar Club! Beginners and advanced players are both welcome. Practice takes place on Tuesdays at 4:00 PM in the Music Room. To sign up, write your name on the sheet outside Mr. Gomez's office before Friday at 3:00 PM.",
    prompt: "How should a student sign up for the Spring Guitar Club?",
    options: [
      "Send an email to the school principal before Tuesday",
      "Write their name on the sheet outside Mr. Gomez's office before Friday at 3:00 PM",
      "Bring a guitar to the cafeteria on Monday morning",
      "Pass an advanced music test in the Music Room",
    ],
    answer: "Write their name on the sheet outside Mr. Gomez's office before Friday at 3:00 PM",
    explanationPt:
      "A frase final responde diretamente 'How to sign up': 'write your name on the sheet outside Mr. Gomez's office before Friday at 3:00 PM'.",
    trapPt:
      "Não confunda o horário do ensaio ('Tuesdays at 4:00 PM') com o prazo e o modo de inscrição ('before Friday at 3:00 PM').",
    distractorNotesPt: {
      "Send an email to the school principal before Tuesday":
        "O cartaz não pede e-mail nem menciona a direção da escola.",
      "Bring a guitar to the cafeteria on Monday morning":
        "A cantina e a segunda de manhã não são citadas no cartaz.",
      "Pass an advanced music test in the Music Room":
        "O cartaz afirma explicitamente que iniciantes são bem-vindos ('Beginners and advanced players are both welcome').",
    },
    evidenceCue: "write your name on the sheet outside Mr. Gomez's office before Friday at 3:00 PM",
  }),
  question({
    id: "ec-g-rb06",
    topicId: "reading-basics",
    section: "Reading",
    part: "passage",
    partLabel: "Reading · Base: Leitura Fácil",
    axis: "literal",
    difficulty: 2,
    pool: "training",
    targetSec: 50,
    reviewed: true,
    microSkill: "Leitura literal com because / but",
    passageTitle: "Rainy-Day Bus Dismissal Notice",
    passageSubject: "School Policy",
    passage:
      "Because heavy rain is expected at 3:00 PM today, after-school buses will wait under the covered gym walkway instead of the open front circle. Morning bus routes are not affected, but students taking Route 4 home should expect a five-minute delay due to road construction.",
    prompt: "Where will after-school buses wait today?",
    options: [
      "In the open front circle as usual",
      "Along the road construction area",
      "Under the covered gym walkway",
      "Behind the morning bus stop",
    ],
    answer: "Under the covered gym walkway",
    explanationPt:
      "A primeira frase mostra a mudança por causa da chuva: os ônibus da saída vão esperar sob a passarela coberta do ginásio ('under the covered gym walkway') em vez do círculo frontal aberto.",
    trapPt:
      "Cuidado com 'instead of' ('em vez de'): o lugar que vem depois de 'instead of' ('the open front circle') é o lugar ANTIGO, não o de hoje!",
    distractorNotesPt: {
      "In the open front circle as usual":
        "Cai na armadilha de 'instead of': hoje os ônibus NÃO ficarão no círculo frontal aberto.",
      "Along the road construction area":
        "A obra na rua é apenas o motivo do atraso de 5 minutos da Rota 4, não o ponto de embarque.",
      "Behind the morning bus stop":
        "O texto apenas diz que as rotas da manhã não foram afetadas, sem citar embarque atrás de outro ponto.",
    },
    evidenceCue: "wait under the covered gym walkway instead of the open front circle",
  }),

  // --- Topic: grammar (3 easy guided) ---
  question({
    id: "ec-g-gr01",
    topicId: "grammar",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Base: Estruturas Verbais",
    axis: "grammar",
    difficulty: 1,
    pool: "training",
    targetSec: 35,
    grammarTags: ["past-continuous", "simple-past"],
    prerequisites: ["simple-past", "present-perfect-vs-past"],
    reviewed: true,
    microSkill: "Past Continuous + when (ação interrompida)",
    prompt: "Elena _____ her science notes when the classroom lights suddenly went out.",
    options: ["writes", "has written", "will write", "was writing"],
    answer: "was writing",
    explanationPt:
      "Quando uma ação longa no passado estava em andamento e foi interrompida por outra ação curta ('when the classroom lights suddenly went out'), usamos Past Continuous na ação em andamento: 'was writing'.",
    trapPt:
      "Lembre o par clássico: ação em andamento ('was/were + -ing') + 'when' + interrupção curta no Simple Past ('went out').",
    distractorNotesPt: {
      writes:
        "Simple Present não combina com a interrupção no passado 'suddenly went out'.",
      "has written":
        "Present Perfect liga ao presente e quebra a cena narrativa passada de 'went out'.",
      "will write":
        "Futuro simples entra em choque com o verbo no passado 'went out'.",
    },
    evidenceCue: "when the classroom lights suddenly went out",
  }),
  question({
    id: "ec-g-gr02",
    topicId: "grammar",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Base: Estruturas Verbais",
    axis: "grammar",
    difficulty: 2,
    pool: "training",
    targetSec: 40,
    grammarTags: ["past-perfect", "sequence-of-events"],
    prerequisites: ["simple-past", "present-perfect-vs-past"],
    reviewed: true,
    microSkill: "Past Perfect básico (qual passado veio primeiro)",
    prompt: "When we arrived at the auditorium, the school band _____ already _____ the first song.",
    options: ["had / finished", "has / finished", "did / finished", "is / finishing"],
    answer: "had / finished",
    explanationPt:
      "Temos dois momentos no passado: (1) a banda terminar a primeira música e (2) nós chegarmos ('arrived'). Para mostrar claramente qual ação aconteceu ANTES da outra no passado, usamos Past Perfect: 'had already finished'.",
    trapPt:
      "'Has finished' liga ao presente; quando a outra ação está no passado ('arrived'), o auxiliar precisa recuar para 'had'.",
    distractorNotesPt: {
      "has / finished":
        "Present Perfect ('has') liga a ação ao presente, mas o ponto de referência 'arrived' está no passado.",
      "did / finished":
        "Erro de estrutura: 'did' não acompanha particípio/passado 'finished' em frases afirmativas.",
      "is / finishing":
        "Present Continuous está no presente e entra em conflito com 'When we arrived'.",
    },
    evidenceCue: "When we arrived ... already",
  }),
  question({
    id: "ec-g-gr03",
    topicId: "grammar",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Base: Estruturas Verbais",
    axis: "grammar",
    difficulty: 2,
    pool: "training",
    targetSec: 40,
    grammarTags: ["conditionals", "first-conditional"],
    prerequisites: ["simple-past", "present-perfect-vs-past"],
    reviewed: true,
    microSkill: "First Conditional (if + presente -> will)",
    prompt: "If our lab group finishes the chart before noon, we _____ time to check every number twice.",
    options: ["had", "will have", "would have had", "having"],
    answer: "will have",
    explanationPt:
      "A oração com 'If' está no Simple Present ('finishes'), indicando uma possibilidade real no futuro (First Conditional). Por isso, a oração principal usa 'will + verbo base': 'will have'.",
    trapPt:
      "Combine os tempos das condicionais em pares: If + presente -> will; If + passado -> would.",
    distractorNotesPt: {
      had: "Simple Past não combina com a condição real no presente ('If our lab group finishes...').",
      "would have had":
        "Pertence à Third Conditional (passado imaginário), que exigiria 'If our lab group had finished...'.",
      having:
        "Gerúndio isolado não pode atuar como verbo principal depois do sujeito 'we'.",
    },
    evidenceCue: "If our lab group finishes the chart before noon",
  }),

  // --- Topic: evidence (3 easy guided) ---
  question({
    id: "ec-g-ev01",
    topicId: "evidence",
    section: "Reading",
    part: "vocabulary",
    partLabel: "Reading · Base: Vocabulário e Evidência",
    axis: "vocabulary",
    difficulty: 1,
    pool: "training",
    targetSec: 35,
    vocabTags: ["context-clues", "academic-verbs"],
    prerequisites: ["reading-basics", "connectors"],
    reviewed: true,
    microSkill: "Pista de contexto para palavra acadêmica",
    prompt: "The teacher asked students to _____ their measurements twice so that no small mistake would stay in the table.",
    options: ["ignore", "hide", "verify", "forget"],
    answer: "verify",
    explanationPt:
      "A pista 'twice so that no small mistake would stay' mostra que os alunos precisam conferir/checar os números. Em inglês acadêmico, 'verify' significa verificar ou confirmar se algo está correto.",
    trapPt:
      "Mesmo sem conhecer uma palavra acadêmica, leia o objetivo ('so that no small mistake...') para descartar opções de sentido oposto.",
    distractorNotesPt: {
      ignore:
        "Ignorar as medições faria os erros continuarem na tabela, o oposto do objetivo do professor.",
      hide: "Esconder números não corrige pequenos erros de laboratório.",
      forget:
        "Esquecer as medições contradiz o cuidado de conferir duas vezes ('twice').",
    },
    evidenceCue: "twice so that no small mistake would stay",
  }),
  question({
    id: "ec-g-ev02",
    topicId: "evidence",
    section: "Reading",
    part: "vocabulary",
    partLabel: "Reading · Base: Vocabulário e Evidência",
    axis: "vocabulary",
    difficulty: 2,
    pool: "training",
    targetSec: 40,
    vocabTags: ["hedging", "certainty"],
    prerequisites: ["reading-basics", "connectors"],
    reviewed: true,
    microSkill: "Grau de certeza (might / suggest vs. prove)",
    prompt: "Only eight students answered the short lunch survey, so the results _____ a trend, but they do not prove it for the whole school.",
    options: ["guarantee", "prove", "force", "suggest"],
    answer: "suggest",
    explanationPt:
      "Como apenas oito alunos responderam e a frase diz 'but they do not prove it', precisamos de um verbo cauteloso. 'Suggest' (sugerem) mostra uma indicação inicial sem exagero.",
    trapPt:
      "No ELTiS, palavras absolutas como 'prove' ou 'guarantee' quase sempre falham quando a amostra é pequena ou há um 'but' de ressalva.",
    distractorNotesPt: {
      guarantee:
        "Forte demais ('garantem'): apenas 8 respostas não garantem nada para a escola inteira.",
      prove:
        "Contradiz diretamente o final da frase ('but they do not prove it').",
      force:
        "Resultados de uma pesquisa não 'forçam' uma tendência; o verbo não faz sentido nesse contexto.",
    },
    evidenceCue: "but they do not prove it for the whole school",
  }),
  question({
    id: "ec-g-ev03",
    topicId: "evidence",
    section: "Reading",
    part: "passage",
    partLabel: "Reading · Base: Evidência vs. Exagero",
    axis: "literal",
    difficulty: 2,
    pool: "training",
    targetSec: 50,
    prerequisites: ["reading-basics", "connectors"],
    reviewed: true,
    microSkill: "Fato literal vs. Exagero em pesquisa escolar",
    passageTitle: "After-School Reading Lounge Survey",
    passageSubject: "School Policy",
    passage:
      "Last month, the student council asked 60 ninth-grade students how they use the library after school. Forty-two students said they would like a quiet corner with beanbag chairs for independent reading. Eighteen students preferred group tables for homework. No tenth-grade students were included in the survey.",
    prompt: "Which statement is supported by the survey results?",
    options: [
      "More surveyed ninth graders wanted a quiet reading corner than group homework tables.",
      "Every student in the school prefers beanbag chairs over desks.",
      "Tenth-grade students voted against adding beanbag chairs.",
      "The student council decided to remove all group tables from the library.",
    ],
    answer: "More surveyed ninth graders wanted a quiet reading corner than group homework tables.",
    explanationPt:
      "Dos 60 alunos do 9º ano consultados, 42 escolheram o cantinho silencioso contra 18 que preferiram mesas em grupo. Essa afirmação traduz os números com exatidão e sem extrapolar para o 10º ano.",
    trapPt:
      "Desconfie de palavras extremas como 'Every student' ou 'all group tables', e cheque sempre quem realmente participou ('No tenth-grade students').",
    distractorNotesPt: {
      "Every student in the school prefers beanbag chairs over desks.":
        "Exagero duplo: 18 alunos preferiram mesas em grupo e só o 9º ano respondeu à pesquisa.",
      "Tenth-grade students voted against adding beanbag chairs.":
        "O texto afirma exatamente que nenhum aluno do 10º ano participou ('No tenth-grade students were included').",
      "The student council decided to remove all group tables from the library.":
        "O texto apresenta apenas a enquete, sem nenhuma decisão de remover todas as mesas.",
    },
    evidenceCue: "Forty-two students said they would like a quiet corner with beanbag chairs for independent reading. Eighteen students preferred group tables for homework.",
  }),

  // =========================================================================
  // READING — NEW ELTiS-MODEL ITEMS (difficulty 3–4, pool: "training")
  // =========================================================================

  // --- Topic: simple-past (3 ELTiS-model) ---
  question({
    id: "ec-e-sp01",
    topicId: "simple-past",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Modelo ELTiS: Simple Past",
    axis: "grammar",
    difficulty: 3,
    pool: "training",
    targetSec: 40,
    grammarTags: ["simple-past", "irregular-verbs", "narrative-consistency"],
    reviewed: true,
    microSkill: "Consistência narrativa no Simple Past",
    prompt:
      "During the 1920s, marine biologist William Beebe designed a steel sphere, _____ hundreds of feet below the ocean surface, and recorded rare deep-sea fish.",
    options: ["sinks", "sank", "has sunk", "sinking"],
    answer: "sank",
    explanationPt:
      "A frase lista três ações concluídas em sequência nos anos 1920 ('designed..., _____..., and recorded...'). Mantendo o paralelismo no Simple Past, o passado irregular de 'sink' é 'sank'.",
    trapPt:
      "Em listas de verbos ligados por 'and' num relato histórico ('During the 1920s'), todos os verbos precisam ficar no Simple Past.",
    distractorNotesPt: {
      sinks:
        "Simple Present quebra a linha temporal dos anos 1920 e destoa de 'designed' e 'recorded'.",
      "has sunk":
        "Present Perfect não combina com a época passada encerrada 'During the 1920s'.",
      sinking:
        "Gerúndio quebra o paralelismo com os verbos conjugados 'designed' e 'recorded'.",
    },
    evidenceCue: "During the 1920s ... designed ... and recorded",
  }),
  question({
    id: "ec-e-sp02",
    topicId: "simple-past",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Modelo ELTiS: Simple Past",
    axis: "grammar",
    difficulty: 3,
    pool: "training",
    targetSec: 40,
    grammarTags: ["simple-past", "did-negatives"],
    reviewed: true,
    microSkill: "Simple Past negativo em relatório escolar",
    prompt:
      "Although the first battery lit the small bulb briefly, the second prototype _____ enough current to keep the circuit glowing.",
    options: ["did not produced", "does not produce", "did not produce", "was not produce"],
    answer: "did not produce",
    explanationPt:
      "O verbo 'lit' (passado irregular de 'light') situa o experimento no passado. Na forma negativa do Simple Past, usamos 'did not' + verbo na forma base ('produce'): 'did not produce'.",
    trapPt:
      "Não use 'was not' antes de um verbo na forma base ativa ('produce') nem repita '-ed' depois de 'did not'.",
    distractorNotesPt: {
      "did not produced":
        "Marca o passado duas vezes: após 'did not', o verbo principal deve voltar à forma base 'produce'.",
      "does not produce":
        "Está no presente ('does not'), quebrando a sequência passada iniciada por 'lit'.",
      "was not produce":
        "Mistura o auxiliar 'was' com a forma base 'produce' (gramaticalmente incorreto em inglês).",
    },
    evidenceCue: "the first battery lit the small bulb briefly",
  }),
  question({
    id: "ec-e-sp03",
    topicId: "simple-past",
    section: "Reading",
    part: "passage",
    partLabel: "Reading · Modelo ELTiS: Passado em Ciências",
    axis: "literal",
    difficulty: 4,
    pool: "training",
    targetSec: 60,
    grammarTags: ["simple-past", "chronology"],
    reviewed: true,
    microSkill: "Sequência histórica no Simple Past",
    passageTitle: "Early Weather Balloons",
    passageSubject: "Science",
    passage:
      "In 1892, French meteorologist Gustave Hermite launched the first unmanned paper balloons carrying small thermometers into the upper atmosphere. Early instruments often froze or broke upon landing, so Hermite attached return labels offering a small reward to farmers who found them. Six years later, Léon Teisserenc de Bort used similar balloons and discovered a warmer upper layer now known as the stratosphere.",
    prompt: "According to the passage, why did Gustave Hermite attach return labels to his weather balloons?",
    options: [
      "To prove that the stratosphere was warmer than the lower air",
      "To prevent the paper balloons from freezing in the upper atmosphere",
      "To compare paper balloons with metal instruments built by farmers",
      "To encourage people who found the landed instruments to send them back",
    ],
    answer: "To encourage people who found the landed instruments to send them back",
    explanationPt:
      "O texto explica em Simple Past que Hermite colocou etiquetas de devolução com uma pequena recompensa para fazendeiros que encontrassem os instrumentos ('offering a small reward to farmers who found them').",
    trapPt:
      "A descoberta da estratosfera aconteceu seis anos depois com Léon Teisserenc de Bort — não misture o feito do segundo cientista com a ação do primeiro!",
    distractorNotesPt: {
      "To prove that the stratosphere was warmer than the lower air":
        "Essa descoberta foi feita seis anos depois por Léon Teisserenc de Bort, não foi o motivo das etiquetas de Hermite.",
      "To prevent the paper balloons from freezing in the upper atmosphere":
        "Etiquetas de retorno ajudam a recuperar os instrumentos após o pouso, não evitam congelamento no ar.",
      "To compare paper balloons with metal instruments built by farmers":
        "O texto não menciona instrumentos de metal construídos por fazendeiros.",
    },
    evidenceCue: "attached return labels offering a small reward to farmers who found them",
  }),

  // --- Topic: present-tenses (2 ELTiS-model) ---
  question({
    id: "ec-e-pt01",
    topicId: "present-tenses",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Modelo ELTiS: Presente",
    axis: "grammar",
    difficulty: 3,
    pool: "training",
    targetSec: 40,
    grammarTags: ["simple-present", "present-continuous"],
    reviewed: true,
    microSkill: "Fato científico (Simple Present) vs. Experimento atual",
    prompt:
      "Pure water normally _____ at 100 degrees Celsius at sea level, though our lab group _____ how added salt changes that temperature right now.",
    options: [
      "boils / is testing",
      "is boiling / tests",
      "boiled / is testing",
      "boils / tested",
    ],
    answer: "boils / is testing",
    explanationPt:
      "A primeira lacuna descreve uma lei científica permanente ('normally... at sea level'), que exige Simple Present ('boils'). A segunda traz 'right now', exigindo Present Continuous ('is testing').",
    trapPt:
      "Em textos de Ciências do ELTiS, fatos gerais permanentes usam sempre Simple Present, mesmo quando o experimento da turma acontece agora.",
    distractorNotesPt: {
      "is boiling / tests":
        "Inverte os dois tempos: usa contínuo para uma lei geral da natureza e presente simples para o teste em andamento agora.",
      "boiled / is testing":
        "Simple Past ('boiled') trata um fato físico universal como se só tivesse valido no passado.",
      "boils / tested":
        "Simple Past ('tested') entra em conflito direto com a expressão 'right now' (neste momento).",
    },
    evidenceCue: "normally ... at sea level ... right now",
  }),
  question({
    id: "ec-e-pt02",
    topicId: "present-tenses",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Modelo ELTiS: Presente",
    axis: "grammar",
    difficulty: 4,
    pool: "training",
    targetSec: 40,
    grammarTags: ["simple-present", "stative-verbs"],
    reviewed: true,
    microSkill: "Verbos de estado (stative verbs) no presente",
    prompt:
      "Even though the school orchestra is practicing in the gym this week, the music director _____ that the auditorium acoustics are much clearer.",
    options: ["is believing", "believes", "believing", "has been believing"],
    answer: "believes",
    explanationPt:
      "Verbos de estado cognitivo ou opinião como 'believe', 'know' e 'prefer' não costumam ser usados na forma contínua ('-ing'). Como o sujeito é singular ('the music director'), usamos Simple Present: 'believes'.",
    trapPt:
      "Não copie o '-ing' da primeira oração ('is practicing'): verbos de estado como 'believe' permanecem no Simple Present mesmo falando de hoje.",
    distractorNotesPt: {
      "is believing":
        "'Believe' é verbo de estado (opinião/crença) e não aceita Present Continuous no inglês acadêmico padrão.",
      believing:
        "Forma em '-ing' isolada não funciona como verbo principal conjugado da oração.",
      "has been believing":
        "Mesmo erro de usar forma contínua com verbo de estado ('believe'), além de não haver marcador de duração ('since/for').",
    },
    evidenceCue: "the music director _____ that the auditorium acoustics are much clearer",
  }),

  // --- Topic: present-perfect-vs-past (3 ELTiS-model) ---
  question({
    id: "ec-e-pp01",
    topicId: "present-perfect-vs-past",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Modelo ELTiS: Present Perfect vs. Past",
    axis: "grammar",
    difficulty: 3,
    pool: "training",
    targetSec: 40,
    grammarTags: ["present-perfect", "simple-past"],
    prerequisites: ["simple-past"],
    reviewed: true,
    microSkill: "Since + ano (Present Perfect) vs. Last semester (Past)",
    prompt:
      "The peer-tutoring center _____ open after school since 2022, and last semester more than ninety students _____ its math sessions.",
    options: [
      "was / have attended",
      "is / attended",
      "has been / attended",
      "has been / have attended",
    ],
    answer: "has been / attended",
    explanationPt:
      "A primeira lacuna traz 'since 2022' (começou no passado e continua aberto hoje) -> Present Perfect ('has been'). A segunda traz 'last semester' (período fechado) -> Simple Past ('attended').",
    trapPt:
      "Leia as duas metades separadamente: cada marcador temporal ('since 2022' e 'last semester') comanda seu próprio tempo verbal!",
    distractorNotesPt: {
      "was / have attended":
        "Inverte exatamente os dois tempos: coloca Simple Past com 'since 2022' e Present Perfect com o tempo fechado 'last semester'.",
      "is / attended":
        "Interferência do português ('está aberto desde 2022'): em inglês, 'since 2022' exige 'has been', não 'is'.",
      "has been / have attended":
        "Acerta a primeira parte, mas usa Present Perfect ('have attended') com o marcador fechado 'last semester'.",
    },
    evidenceCue: "since 2022 ... last semester",
  }),
  question({
    id: "ec-e-pp02",
    topicId: "present-perfect-vs-past",
    section: "Reading",
    part: "grammar",
    partLabel: "Reading · Modelo ELTiS: Present Perfect vs. Past",
    axis: "grammar",
    difficulty: 4,
    pool: "training",
    targetSec: 40,
    grammarTags: ["present-perfect", "simple-past", "academic-reports"],
    prerequisites: ["simple-past"],
    reviewed: true,
    microSkill: "Relatório acadêmico: has risen vs. rose in 2019",
    prompt:
      "City bike-lane ridership rose sharply in 2019, and it _____ steadily over the past five years as more residents commute without cars.",
    options: ["rose", "is rising", "had risen", "has risen"],
    answer: "has risen",
    explanationPt:
      "'Over the past five years' conecta os últimos cinco anos até o presente (reforçado por 'as more residents commute'), exigindo Present Perfect: 'has risen'.",
    trapPt:
      "Diferencie 'in 2019' (ano fechado -> 'rose') de 'over the past five years' (janela que termina hoje -> 'has risen').",
    distractorNotesPt: {
      rose: "Simple Past serve para um período totalmente encerrado (como 'in 2019'), não para 'over the past five years' até o presente.",
      "is rising":
        "Present Continuous não combina com a expressão de duração acumulada 'over the past five years'.",
      "had risen":
        "Past Perfect exigiria um segundo evento passado posterior como referência de encerramento, não o presente 'commute'.",
    },
    evidenceCue: "over the past five years as more residents commute",
  }),
  question({
    id: "ec-e-pp03",
    topicId: "present-perfect-vs-past",
    section: "Reading",
    part: "passage",
    partLabel: "Reading · Modelo ELTiS: Leitura e Tempo Verbal",
    axis: "inferential",
    difficulty: 4,
    pool: "training",
    targetSec: 60,
    grammarTags: ["present-perfect", "simple-past"],
    prerequisites: ["simple-past", "reading-basics"],
    reviewed: true,
    microSkill: "Tempo verbal que muda se a regra ainda vale",
    passageTitle: "Cafeteria Reusable Bottle Policy",
    passageSubject: "School Policy",
    passage:
      "In 2023, Lincoln High School replaced single-use plastic cups with water-refill stations on every floor. Since that change, the cafeteria has offered a fifty-cent discount to any student who brings a reusable cup for hot tea or cocoa. Last April, the school also held a one-week recycling contest to celebrate Earth Day.",
    prompt: "Based on the verb tenses in the passage, which statement is accurate today?",
    options: [
      "The fifty-cent reusable-cup discount is still in effect.",
      "The one-week Earth Day recycling contest is still running every week.",
      "The cafeteria stopped offering the fifty-cent discount in 2023.",
      "Lincoln High School has not yet installed water-refill stations.",
    ],
    answer: "The fifty-cent reusable-cup discount is still in effect.",
    explanationPt:
      "O Present Perfect 'Since that change, the cafeteria has offered a fifty-cent discount' indica uma política iniciada em 2023 e ainda ativa hoje, ao contrário do concurso pontual no Simple Past ('Last April... held').",
    trapPt:
      "No ELTiS, prestar atenção em Present Perfect ('has offered since...') vs. Simple Past ('held last April') revela o que continua valendo agora!",
    distractorNotesPt: {
      "The one-week Earth Day recycling contest is still running every week.":
        "O verbo no Simple Past ('Last April, the school also held a one-week... contest') mostra um evento encerrado de uma semana.",
      "The cafeteria stopped offering the fifty-cent discount in 2023.":
        "Contradiz 'Since that change... has offered', que indica continuidade até o presente.",
      "Lincoln High School has not yet installed water-refill stations.":
        "A primeira frase confirma no Simple Past que a escola já instalou as estações em 2023 ('replaced... in 2023').",
    },
    evidenceCue: "Since that change, the cafeteria has offered a fifty-cent discount",
  }),

  // --- Topic: reading-basics (1 ELTiS-model bridge passage) ---
  question({
    id: "ec-e-rb01",
    topicId: "reading-basics",
    section: "Reading",
    part: "passage",
    partLabel: "Reading · Modelo ELTiS: Ponte de Leitura",
    axis: "literal",
    difficulty: 3,
    pool: "training",
    targetSec: 55,
    reviewed: true,
    microSkill: "Ponte de leitura literal + regra escolar",
    passageTitle: "Media Center Laptop Loan Guidelines",
    passageSubject: "School Policy",
    passage:
      "Students whose personal laptops are being repaired may borrow a school Chromebook from the Media Center for up to three school days. Borrowers must present their student ID card at the desk and return the charger along with the laptop before 3:15 PM on the third day. Students who need a device for more than three days must ask their counselor to approve an extended loan.",
    prompt: "What must a student do if they need to keep a borrowed Chromebook for five school days?",
    options: [
      "Return only the charger on the third day and keep the laptop",
      "Ask their counselor to approve an extended loan",
      "Leave two student ID cards at the Media Center desk",
      "Wait until after 3:15 PM to borrow a second Chromebook",
    ],
    answer: "Ask their counselor to approve an extended loan",
    explanationPt:
      "O empréstimo normal vai até 3 dias ('up to three school days'). A última frase explica exatamente a regra para mais de 3 dias (como 5 dias): pedir ao orientador ('counselor') para aprovar um empréstimo estendido.",
    trapPt:
      "Não fique presa só ao prazo de 3 dias da primeira frase — em regulamentos do ELTiS, a exceção ou regra especial costuma aparecer na última frase.",
    distractorNotesPt: {
      "Return only the charger on the third day and keep the laptop":
        "O texto exige devolver o carregador junto com o laptop ('along with the laptop'), nunca separados.",
      "Leave two student ID cards at the Media Center desk":
        "A carteirinha é apenas apresentada no balcão ('present their student ID card'), sem regra de duas carteirinhas.",
      "Wait until after 3:15 PM to borrow a second Chromebook":
        "3:15 PM é o horário limite de devolução do terceiro dia, não um truque para pegar outro aparelho.",
    },
    evidenceCue: "Students who need a device for more than three days must ask their counselor to approve an extended loan",
  }),

  // =========================================================================
  // LISTENING — EASY / GUIDED FOUNDATION BANK (difficulty 1–2, pool: "training")
  // Every audioId verified in BOTH ELTIS_LISTENING_SCRIPTS & eltis-audio-manifest.json
  // =========================================================================

  // --- Topic: directions (4 easy guided) ---
  question({
    id: "ec-g-ls01",
    topicId: "directions",
    section: "Listening",
    part: "directions",
    partLabel: "Listening · Base: Instruções",
    axis: "literal",
    difficulty: 1,
    pool: "training",
    targetSec: 40,
    listeningStage: 1,
    audioId: "topic-ex-07",
    speakerLabel: "Classroom Teacher (Upload Reminder)",
    reviewed: true,
    microSkill: "Ordem simples com before",
    prompt: "What should students do BEFORE uploading the report?",
    options: [
      "Delete the extra copy on Friday",
      "Email the file to their partner",
      "Check the file name",
      "Print a paper version for the desk",
    ],
    answer: "Check the file name",
    explanationPt:
      "A professora diz diretamente: 'Before you upload the report, check the file name.' A palavra 'Before' marca exatamente a primeira ação que precisa acontecer antes do envio.",
    trapPt:
      "Não confunda a primeira ação ('check the file name') com a segunda frase ('Keep a copy until Friday').",
    distractorNotesPt: {
      "Delete the extra copy on Friday":
        "A professora pede para GUARDAR uma cópia até sexta ('Keep a copy until Friday'), não apagar.",
      "Email the file to their partner":
        "O áudio não menciona enviar o arquivo por e-mail para um colega.",
      "Print a paper version for the desk":
        "O envio é digital ('upload the report'), sem pedido de impressão em papel.",
    },
    evidenceCue: "Before you upload the report, check the file name",
  }),
  question({
    id: "ec-g-ls02",
    topicId: "directions",
    section: "Listening",
    part: "directions",
    partLabel: "Listening · Base: Instruções",
    axis: "literal",
    difficulty: 1,
    pool: "training",
    targetSec: 45,
    listeningStage: 1,
    audioId: "bell-work",
    speakerLabel: "Teacher (Classroom Morning Routine)",
    reviewed: true,
    microSkill: "Detalhe literal de tempo em instrução",
    prompt: "How long should students work independently before comparing answers?",
    options: ["Two minutes", "Ten minutes", "Fifteen minutes", "Five minutes"],
    answer: "Five minutes",
    explanationPt:
      "A professora instrui claramente: 'Work independently for five minutes. Then compare your answer with the person beside you.' O número ligado ao tempo de trabalho individual é cinco minutos.",
    trapPt:
      "Não confunda 'two sentences' (duas frases para escrever) com o tempo de trabalho ('five minutes').",
    distractorNotesPt: {
      "Two minutes":
        "Armadilha numérica: o número 'two' se refere a duas frases ('two sentences'), não a dois minutos.",
      "Ten minutes":
        "Esse número não aparece em nenhum momento da gravação.",
      "Fifteen minutes":
        "O áudio menciona apenas cinco minutos de trabalho independente.",
    },
    evidenceCue: "Work independently for five minutes",
  }),
  question({
    id: "ec-g-ls03",
    topicId: "directions",
    section: "Listening",
    part: "directions",
    partLabel: "Listening · Base: Instruções",
    axis: "literal",
    difficulty: 2,
    pool: "training",
    targetSec: 45,
    listeningStage: 1,
    audioId: "lab-safety",
    speakerLabel: "Science Teacher (Lab Safety)",
    reviewed: true,
    microSkill: "Primeira etapa de segurança (before)",
    prompt: "What should students do first before picking up any equipment?",
    options: [
      "Place safety goggles over their eyes",
      "Carry the glass tube across the room",
      "Raise their hand to call the teacher",
      "Wash the tray with warm water",
    ],
    answer: "Place safety goggles over their eyes",
    explanationPt:
      "Logo na abertura, o professor diz: 'Place your goggles over your eyes before you pick up any equipment.' Colocar os óculos de proteção é a etapa obrigatória inicial.",
    trapPt:
      "Levantar a mão só acontece SE houver rachadura ('If either of you sees damage'), e carregar o tubo pela sala é proibido ('Do not carry').",
    distractorNotesPt: {
      "Carry the glass tube across the room":
        "O professor proíbe exatamente isso na última frase ('Do not carry it across the room').",
      "Raise their hand to call the teacher":
        "Isso é feito apenas se algum aluno notar dano no tubo de vidro, não como primeiro passo geral.",
      "Wash the tray with warm water":
        "Lavar a bandeja não é mencionado em nenhum trecho do áudio.",
    },
    evidenceCue: "Place your goggles over your eyes before you pick up any equipment",
  }),
  question({
    id: "ec-g-ls04",
    topicId: "directions",
    section: "Listening",
    part: "directions",
    partLabel: "Listening · Base: Instruções",
    axis: "literal",
    difficulty: 2,
    pool: "training",
    targetSec: 40,
    listeningStage: 2,
    audioId: "topic-ex-08",
    speakerLabel: "Teacher (Deadline & Exception)",
    reviewed: true,
    microSkill: "Prazo com by e exceção com unless",
    prompt: "When must groups that have already finished collecting data hand in the worksheet?",
    options: ["After school", "By noon", "Next Monday", "Before breakfast"],
    answer: "By noon",
    explanationPt:
      "A frase diz: 'Hand in the worksheet by noon unless your group is still collecting data.' Quem já terminou os dados não entra na exceção ('unless') e entrega até o meio-dia ('by noon').",
    trapPt:
      "'By noon' significa 'até meio-dia' (prazo máximo), e 'unless' abre uma exceção apenas para quem ainda coleta dados.",
    distractorNotesPt: {
      "After school":
        "O áudio marca o prazo até meio-dia ('by noon'), não depois da aula.",
      "Next Monday":
        "Nenhum dia da próxima semana é citado na gravação.",
      "Before breakfast":
        "Horário inventado que não aparece na instrução do professor.",
    },
    evidenceCue: "Hand in the worksheet by noon",
  }),

  // --- Topic: math (3 easy guided) ---
  question({
    id: "ec-g-ma01",
    topicId: "math",
    section: "Listening",
    part: "math",
    partLabel: "Listening · Base: Matemática Falada",
    axis: "literal",
    difficulty: 1,
    pool: "training",
    targetSec: 40,
    listeningStage: 1,
    prerequisites: ["directions"],
    audioId: "topic-ex-09",
    speakerLabel: "Math Teacher (Linear Cost Basics)",
    reviewed: true,
    microSkill: "Identificar taxa fixa (flat fee)",
    prompt: "In this statement, what is the flat fee that stays the same regardless of how many students join?",
    options: ["Two dollars", "Twelve dollars", "Ten dollars", "Twenty dollars"],
    answer: "Ten dollars",
    explanationPt:
      "A professora diz: 'The club pays a flat fee of ten dollars, plus two dollars per student.' Em problemas de matemática do ELTiS, 'flat fee' é sempre o valor fixo que não multiplica pelo número de alunos: 10 dólares.",
    trapPt:
      "Separe os dois números: 'ten dollars' é a taxa fixa ('flat fee') e 'two dollars' é o valor por estudante ('per student').",
    distractorNotesPt: {
      "Two dollars":
        "Dois dólares é a taxa variável ('per student'), que muda conforme a quantidade de alunos.",
      "Twelve dollars":
        "Soma 10 + 2 como se houvesse apenas 1 aluno, mas a pergunta pede somente a taxa fixa ('flat fee').",
      "Twenty dollars":
        "Valor ausente no áudio — a taxa fixa informada é exatamente dez dólares.",
    },
    evidenceCue: "a flat fee of ten dollars",
  }),
  question({
    id: "ec-g-ma02",
    topicId: "math",
    section: "Listening",
    part: "math",
    partLabel: "Listening · Base: Matemática Falada",
    axis: "literal",
    difficulty: 2,
    pool: "training",
    targetSec: 45,
    listeningStage: 2,
    prerequisites: ["directions"],
    audioId: "ec-l11-robotics-rental",
    speakerLabel: "Algebra Teacher (Workshop Rental)",
    reviewed: true,
    microSkill: "Identificar taxa variável (per hour)",
    prompt: "Step 1 (from the audio): How much does the robotics club pay for each hour of workshop rental?",
    options: [
      "Forty-five dollars per hour",
      "One hundred fifty-three dollars per hour",
      "Sixty-three dollars per hour",
      "Eighteen dollars per hour",
    ],
    answer: "Eighteen dollars per hour",
    explanationPt:
      "O professor informa três valores: $45 é a taxa fixa ('flat setup fee'), $18 é o preço por hora ('eighteen dollars per hour') e $153 é o orçamento total do dia. Logo, o custo por hora é $18.",
    trapPt:
      "Em problemas falados, anote cada número junto da etiqueta: $45 = flat fee, $18 = per hour, $153 = budget.",
    distractorNotesPt: {
      "Forty-five dollars per hour":
        "45 dólares é a taxa fixa de montagem ('flat setup fee'), cobrada apenas uma vez.",
      "One hundred fifty-three dollars per hour":
        "153 dólares é o orçamento máximo total do clube para o dia inteiro ('budget for the day').",
      "Sixty-three dollars per hour":
        "Erro de somar a taxa fixa com o valor por hora (45 + 18 = 63).",
    },
    evidenceCue: "eighteen dollars per hour",
  }),
  question({
    id: "ec-g-ma03",
    topicId: "math",
    section: "Listening",
    part: "math",
    partLabel: "Listening · Base: Matemática Falada",
    axis: "literal",
    difficulty: 2,
    pool: "training",
    targetSec: 45,
    listeningStage: 2,
    prerequisites: ["directions"],
    audioId: "math-ratio",
    speakerLabel: "Math Teacher (Paper Fraction Step 1)",
    reviewed: true,
    microSkill: "Primeiro passo de fração (one third of 36)",
    prompt: "Step 1 (from the audio): How many sheets of blue paper does the art club use for posters (one third of 36)?",
    options: ["12 sheets", "9 sheets", "4 sheets", "24 sheets"],
    answer: "12 sheets",
    explanationPt:
      "O clube começa com 36 folhas ('thirty-six sheets') e usa um terço delas para cartazes ('one third of them for posters'). Dividindo 36 por 3, obtemos 12 folhas usadas nos cartazes.",
    trapPt:
      "Não confunda o que foi USADO nos cartazes (12 folhas) com o que SOBROU para os quatro grupos (24 folhas).",
    distractorNotesPt: {
      "9 sheets":
        "Resulta de dividir 36 por 4 em vez de calcular um terço (36 ÷ 3).",
      "4 sheets":
        "4 é o número de grupos ('four groups') que dividem as folhas restantes no passo seguinte.",
      "24 sheets":
        "24 é a quantidade que RESTA depois dos cartazes (36 − 12), não a quantidade usada nos cartazes.",
    },
    evidenceCue: "thirty-six sheets of blue paper. It uses one third of them for posters",
  }),

  // --- Topic: dialogue (3 easy guided) ---
  question({
    id: "ec-g-di01",
    topicId: "dialogue",
    section: "Listening",
    part: "directions",
    maxPlays: 1,
    partLabel: "Listening · Base: Instruções e Recados",
    axis: "literal",
    difficulty: 1,
    pool: "training",
    targetSec: 40,
    listeningStage: 1,
    prerequisites: ["directions"],
    audioId: "topic-ex-11",
    speakerLabel: "Classmate (Polite Decline)",
    reviewed: true,
    microSkill: "Motivo após but em recusa educada",
    prompt: "Why can the speaker NOT join the other student?",
    options: [
      "She has a dentist appointment right after school",
      "She promised to help at the library",
      "She already went to the movie yesterday",
      "She forgot her notebook at home",
    ],
    answer: "She promised to help at the library",
    explanationPt:
      "A estudante abre com gentileza ('I'd love to join you') e logo após 'but' explica o motivo real: 'but I promised to help at the library'. Em diálogos escolares, a informação chave vem depois do 'but'.",
    trapPt:
      "Não se engane pelo começo educado ('I'd love to') — o 'but' sinaliza que ela vai recusar e explicar o motivo.",
    distractorNotesPt: {
      "She has a dentist appointment right after school":
        "Nenhum compromisso médico ou dentista aparece na fala da estudante.",
      "She already went to the movie yesterday":
        "O áudio não menciona cinema nem nada que aconteceu ontem.",
      "She forgot her notebook at home":
        "Cadernos não são citados; o compromisso dela é ajudar na biblioteca.",
    },
    evidenceCue: "I promised to help at the library",
  }),
  question({
    id: "ec-g-di02",
    topicId: "dialogue",
    section: "Listening",
    part: "dialogue",
    partLabel: "Listening · Base: Diálogos",
    axis: "literal",
    difficulty: 2,
    pool: "training",
    targetSec: 50,
    listeningStage: 2,
    prerequisites: ["directions"],
    audioId: "history-project",
    speakerLabel: "Student & History Teacher",
    reviewed: true,
    microSkill: "Detalhe literal em diálogo aluno-professor",
    prompt: "According to Ms. Rivera, how many sources should each partner explain during the presentation?",
    options: ["Three sources", "Two sources", "One source", "No sources"],
    answer: "One source",
    explanationPt:
      "Quando o aluno pergunta se os dois precisam falar, Ms. Rivera responde diretamente: 'Yes, each person should explain one source'. Cada integrante da dupla explica uma fonte histórica.",
    trapPt:
      "O aluno pergunta sobre 'both partners' (os dois parceiros), mas a resposta especifica o papel de cada pessoa ('each person' = uma fonte).",
    distractorNotesPt: {
      "Three sources":
        "Esse número não é mencionado em nenhuma parte da conversa.",
      "Two sources":
        "Dois é o total de parceiros na dupla ('both partners'), não o número de fontes por pessoa.",
      "No sources":
        "Contradiz diretamente a fala de Ms. Rivera, que confirma que cada aluno deve explicar uma fonte.",
    },
    evidenceCue: "each person should explain one source",
  }),
  question({
    id: "ec-g-di03",
    topicId: "dialogue",
    section: "Listening",
    part: "directions",
    maxPlays: 1,
    partLabel: "Listening · Base: Instruções e Recados",
    axis: "literal",
    difficulty: 2,
    pool: "training",
    targetSec: 50,
    listeningStage: 2,
    prerequisites: ["directions"],
    audioId: "counselor-schedule",
    speakerLabel: "School Counselor",
    reviewed: true,
    microSkill: "Prazo final em conversa com orientador",
    prompt: "By what time should the student email the counselor with their schedule choice?",
    options: [
      "Before lunch today",
      "By Friday afternoon",
      "During second period today",
      "By ten tomorrow morning",
    ],
    answer: "By ten tomorrow morning",
    explanationPt:
      "Na última frase, o orientador dá a instrução final de prazo: 'Look at both schedules tonight, and email me your choice by ten tomorrow morning.'",
    trapPt:
      "Não misture os horários das aulas ('second period', 'after lunch', 'Friday afternoon') com o prazo para enviar o e-mail ('by ten tomorrow morning').",
    distractorNotesPt: {
      "Before lunch today":
        "'After lunch' é o horário em que Álgebra ficaria na primeira opção, não o prazo do e-mail.",
      "By Friday afternoon":
        "Sexta à tarde é o possível novo horário da aula de Arte, não o prazo de resposta.",
      "During second period today":
        "Segundo período é o horário proposto para Química, não quando o aluno deve responder.",
    },
    evidenceCue: "email me your choice by ten tomorrow morning",
  }),

  // --- Topic: lectures (3 easy guided) ---
  question({
    id: "ec-g-lc01",
    topicId: "lectures",
    section: "Listening",
    part: "lecture",
    partLabel: "Listening · Base: Palestras",
    axis: "literal",
    difficulty: 1,
    pool: "training",
    targetSec: 40,
    listeningStage: 1,
    prerequisites: ["directions", "connectors"],
    audioId: "topic-ex-13",
    speakerLabel: "Science Lecturer (Cause & Effect)",
    reviewed: true,
    microSkill: "Causa explícita em mini-palestra (because)",
    prompt: "According to the speaker, why did the pond warm up faster?",
    options: [
      "Because it was shallower",
      "Because more fish lived in it",
      "Because it rained all morning",
      "Because the algae blocked the wind",
    ],
    answer: "Because it was shallower",
    explanationPt:
      "A palestrante abre diretamente com a causa ligada a 'Because': 'Because the pond was shallower, it warmed faster.' Como o lago era mais raso, esquentou mais rápido.",
    trapPt:
      "O crescimento das algas ('As a result, the algae grew earlier') é a CONSEQUÊNCIA do aquecimento, não a causa.",
    distractorNotesPt: {
      "Because more fish lived in it":
        "Peixes não são mencionados na explicação científica.",
      "Because it rained all morning":
        "Não há nenhuma referência a chuva no áudio.",
      "Because the algae blocked the wind":
        "As algas cresceram mais cedo como resultado da água mais quente, não causaram o aquecimento.",
    },
    evidenceCue: "Because the pond was shallower, it warmed faster",
  }),
  question({
    id: "ec-g-lc02",
    topicId: "lectures",
    section: "Listening",
    part: "lecture",
    partLabel: "Listening · Base: Palestras",
    axis: "literal",
    difficulty: 2,
    pool: "training",
    targetSec: 50,
    listeningStage: 2,
    prerequisites: ["directions", "connectors"],
    audioId: "biology-lecture",
    speakerLabel: "Biology Lecture (Plant Leaves)",
    reviewed: true,
    microSkill: "Ideia principal de palestra curta",
    prompt: "What is the main topic of this short biology lecture?",
    options: [
      "How farmers irrigate dry soil during winter",
      "How plants reduce water loss through tiny openings in their leaves",
      "Why tree roots grow deeper in cold forests",
      "How insects carry pollen between desert flowers",
    ],
    answer: "How plants reduce water loss through tiny openings in their leaves",
    explanationPt:
      "Desde a primeira frase ('Plants lose water through tiny openings in their leaves'), toda a palestra explica como as plantas fecham essas aberturas em dias quentes e secos para economizar água.",
    trapPt:
      "Em perguntas de ideia principal ('main topic'), foque na primeira frase da palestra e no assunto que se repete até o final.",
    distractorNotesPt: {
      "How farmers irrigate dry soil during winter":
        "A palestra não fala sobre agricultores nem sobre irrigação no inverno.",
      "Why tree roots grow deeper in cold forests":
        "As raízes são citadas apenas para comparar a reposição de água em dias quentes e secos, não em florestas frias.",
      "How insects carry pollen between desert flowers":
        "Insetos e polinização não fazem parte deste áudio.",
    },
    evidenceCue: "Plants lose water through tiny openings in their leaves",
  }),
  question({
    id: "ec-g-lc03",
    topicId: "lectures",
    section: "Listening",
    part: "lecture",
    partLabel: "Listening · Base: Palestras",
    axis: "literal",
    difficulty: 2,
    pool: "training",
    targetSec: 50,
    listeningStage: 2,
    prerequisites: ["directions", "connectors"],
    audioId: "exchange-orientation",
    speakerLabel: "Exchange Program Orientation",
    reviewed: true,
    microSkill: "Orientação prática em palestra de boas-vindas",
    prompt: "Who does the speaker suggest asking about where to find academic support?",
    options: [
      "The sports coach",
      "The cafeteria manager",
      "The school counselor",
      "The bus driver",
    ],
    answer: "The school counselor",
    explanationPt:
      "Na segunda frase, o orientador recomenda claramente: 'Ask your counselor where to find academic support before you need it.' Em escolas americanas, o 'counselor' é quem orienta grade e apoio acadêmico.",
    trapPt:
      "Preste atenção nos substantivos escolares comuns nos EUA: 'counselor' (orientador educacional) aparece com muita frequência no ELTiS.",
    distractorNotesPt: {
      "The sports coach":
        "O áudio menciona clubes escolares para fazer amigos, não um técnico esportivo para apoio acadêmico.",
      "The cafeteria manager":
        "A cantina não é citada na palestra de orientação.",
      "The bus driver":
        "Transporte escolar não aparece em nenhum momento da gravação.",
    },
    evidenceCue: "Ask your counselor where to find academic support before you need it",
  }),

  // =========================================================================
  // READING — VOCABULARY FILL-IN-THE-BLANK (16 reviewed items: 8 guided + 8 ELTiS)
  // =========================================================================
  question({
    id: "ec-g-vb01",
    topicId: "vocab-fill-blanks",
    section: "Reading",
    part: "vocabulary",
    partLabel: "Reading · Vocabulário em Lacunas",
    axis: "vocabulary",
    difficulty: 1,
    pool: "training",
    targetSec: 35,
    vocabTags: ["workplace", "daily-verbs", "confusing-pairs"],
    reviewed: true,
    microSkill: "Verbos de trabalho e rotina em lacuna",
    prompt: "The company is looking to _____ more workers this year.",
    options: ["hire", "lend", "settle", "organize"],
    answer: "hire",
    explanationPt:
      "A frase fala de uma empresa procurando novos trabalhadores ('more workers') este ano. O verbo exato para contratar ou empregar alguém em inglês é 'hire'.",
    trapPt:
      "Não confunda 'lend' (emprestar algo para alguém) com 'hire' (contratar); e lembre que pedir emprestado em inglês é 'borrow'.",
    distractorNotesPt: {
      lend: "'Lend' significa emprestar (dar emprestado), o que não faz sentido com contratar trabalhadores para uma empresa.",
      settle: "'Settle' significa resolver um acordo ou estabelecer-se em um lugar, não contratar funcionários.",
      organize: "'Organize' significa organizar objetos, eventos ou tarefas, mas não expressa contratar novos funcionários.",
    },
    wordGlossPt: {
      hire: "empregar, contratar",
      lend: "emprestar (dar emprestado)",
      settle: "resolver, acertar, estabelecer-se",
      organize: "organizar",
      company: "empresa",
      workers: "trabalhadores, funcionários",
    },
    confusingPairsPt: [
      {
        leftEn: "lend",
        leftPt: "emprestar (dar para alguém)",
        rightEn: "borrow",
        rightPt: "pedir emprestado (pegar de alguém)",
        tipPt: "Quem entrega usa 'lend' (Can you lend me a pen?); quem pega usa 'borrow' (Can I borrow a pen?).",
      },
    ],
    evidenceCue: "more workers this year",
  }),
  question({
    id: "ec-g-vb02",
    topicId: "vocab-fill-blanks",
    section: "Reading",
    part: "vocabulary",
    partLabel: "Reading · Vocabulário em Lacunas",
    axis: "vocabulary",
    difficulty: 1,
    pool: "training",
    targetSec: 35,
    vocabTags: ["travel", "daily-verbs"],
    reviewed: true,
    microSkill: "Verbos de viagem e planejamento em lacuna",
    prompt: "Before traveling, you should _____ a hotel room.",
    options: ["collect", "reserve", "install", "exchange"],
    answer: "reserve",
    explanationPt:
      "Antes de viajar ('Before traveling'), a ação lógica para garantir um quarto de hotel ('a hotel room') com antecedência é reservar — em inglês, 'reserve' (ou 'book').",
    trapPt:
      "Fique atento a verbos parecidos com o português: 'install' (instalar equipamentos/apps) e 'exchange' (trocar/permutar) mudam completamente o sentido.",
    distractorNotesPt: {
      collect: "'Collect' significa coletar ou colecionar itens, não fazer reserva de hospedagem.",
      install: "'Install' é instalar programas ou equipamentos — não se instala um quarto de hotel.",
      exchange: "'Exchange' significa trocar ou permutar uma coisa por outra, não garantir um quarto antes da viagem.",
    },
    wordGlossPt: {
      reserve: "reservar",
      collect: "coletar, recolher, colecionar",
      install: "instalar",
      exchange: "trocar, permutar",
      "Before traveling": "antes de viajar",
      "hotel room": "quarto de hotel",
    },
    evidenceCue: "Before traveling ... a hotel room",
  }),
  question({
    id: "ec-g-vb03",
    topicId: "vocab-fill-blanks",
    section: "Reading",
    part: "vocabulary",
    partLabel: "Reading · Vocabulário em Lacunas",
    axis: "vocabulary",
    difficulty: 1,
    pool: "training",
    targetSec: 35,
    vocabTags: ["abstract-nouns", "school-tech"],
    reviewed: true,
    microSkill: "Substantivos de resultado e melhora em lacuna",
    prompt: "The new system improved communication and increased _____.",
    options: ["destination", "permission", "efficiency", "neighborhood"],
    answer: "efficiency",
    explanationPt:
      "O verbo 'improved' (melhorou) e 'increased' (aumentou) mostram um ganho de desempenho do novo sistema. 'Efficiency' (eficiência) completa a ideia positiva de comunicação e produtividade.",
    trapPt:
      "Não escolha um substantivo só por parecer familiar: 'destination' (destino), 'permission' (permissão) e 'neighborhood' (vizinhança) não são resultados de um sistema mais rápido.",
    distractorNotesPt: {
      destination: "'Destination' significa destino (local onde se quer chegar), sem relação com melhorar um sistema.",
      permission: "'Permission' significa permissão/autorização; um sistema novo não aumenta 'permissão'.",
      neighborhood: "'Neighborhood' significa vizinhança ou bairro, o que não combina com 'increased' nesse contexto.",
    },
    wordGlossPt: {
      efficiency: "eficiência, rendimento",
      destination: "destino, local onde se quer chegar",
      permission: "permissão, autorização",
      neighborhood: "vizinhança, bairro",
      improved: "melhorou",
      increased: "aumentou",
    },
    evidenceCue: "improved communication and increased",
  }),
  question({
    id: "ec-g-vb04",
    topicId: "vocab-fill-blanks",
    section: "Reading",
    part: "vocabulary",
    partLabel: "Reading · Vocabulário em Lacunas",
    axis: "vocabulary",
    difficulty: 1,
    pool: "training",
    targetSec: 35,
    vocabTags: ["school-library", "confusing-pairs"],
    reviewed: true,
    microSkill: "Par confundível: borrow vs. lend",
    prompt: "Students with a library card may _____ up to three books for two weeks.",
    options: ["lend", "afford", "deliver", "borrow"],
    answer: "borrow",
    explanationPt:
      "Aqui o sujeito são os estudantes ('Students') pegando livros emprestados da biblioteca para devolver depois. Quem pega emprestado usa sempre 'borrow', enquanto quem cede o livro usa 'lend'.",
    trapPt:
      "Armadilha clássica de brasileiros: em português dizemos 'emprestar' para os dois lados, mas em inglês pegar = 'borrow' e dar emprestado = 'lend'.",
    distractorNotesPt: {
      lend: "'Lend' é o oposto: a biblioteca faz 'lend' (empresta); os alunos fazem 'borrow' (pegam emprestado).",
      afford: "'Afford' significa ter dinheiro/condições de pagar por algo, mas livros da biblioteca escolar são gratuitos.",
      deliver: "'Deliver' significa entregar uma encomenda ou discurso, não retirar livros com carteirinha.",
    },
    wordGlossPt: {
      borrow: "pedir/pegar emprestado",
      lend: "emprestar (dar emprestado)",
      afford: "ter condições de pagar",
      deliver: "entregar",
      "library card": "carteirinha da biblioteca",
      "up to": "até (limite máximo)",
    },
    confusingPairsPt: [
      {
        leftEn: "borrow",
        leftPt: "pegar emprestado",
        rightEn: "lend",
        rightPt: "dar emprestado",
        tipPt: "Lembre: Students BORROW from the library; the library LENDS to students.",
      },
    ],
    evidenceCue: "Students with a library card ... three books for two weeks",
  }),
  question({
    id: "ec-g-vb05",
    topicId: "vocab-fill-blanks",
    section: "Reading",
    part: "vocabulary",
    partLabel: "Reading · Vocabulário em Lacunas",
    axis: "vocabulary",
    difficulty: 2,
    pool: "training",
    targetSec: 35,
    vocabTags: ["school-events", "false-cognates"],
    reviewed: true,
    microSkill: "Falsos cognatos escolares: attend vs. assist",
    prompt: "All ninth-grade students are invited to _____ the science fair in the gym this Friday.",
    options: ["attend", "assist", "pretend", "ignore"],
    answer: "attend",
    explanationPt:
      "Os alunos foram convidados ('invited') para comparecer/participar da feira de ciências no ginásio. Em inglês, comparecer a uma aula, reunião ou evento é 'attend'.",
    trapPt:
      "Falso cognato clássico: 'assist' NÃO significa assistir a um evento — significa AJUDAR! Para comparecer/assistir a uma aula ou evento, use 'attend'.",
    distractorNotesPt: {
      assist: "'Assist' significa ajudar/auxiliar alguém, não comparecer a uma feira de ciências.",
      pretend: "'Pretend' é falso cognato: significa FINGIR, não pretender nem comparecer.",
      ignore: "'Ignore' (ignorar) contraria totalmente o convite feito aos alunos ('are invited').",
    },
    wordGlossPt: {
      attend: "comparecer a, frequentar, participar de",
      assist: "ajudar, auxiliar",
      pretend: "fingir",
      ignore: "ignorar",
      invited: "convidados",
      "science fair": "feira de ciências",
    },
    confusingPairsPt: [
      {
        leftEn: "attend",
        leftPt: "comparecer, frequentar",
        rightEn: "assist",
        rightPt: "ajudar, auxiliar",
        tipPt: "Você faz 'attend a class / a meeting', mas 'assist a classmate with homework'.",
      },
      {
        leftEn: "pretend",
        leftPt: "fingir",
        rightEn: "intend",
        rightPt: "pretender, ter a intenção",
        tipPt: "'Pretend' nunca é pretender — para intenção, use sempre 'intend' ou 'plan'.",
      },
    ],
    evidenceCue: "invited to ... the science fair in the gym",
  }),
  question({
    id: "ec-g-vb06",
    topicId: "vocab-fill-blanks",
    section: "Reading",
    part: "vocabulary",
    partLabel: "Reading · Vocabulário em Lacunas",
    axis: "vocabulary",
    difficulty: 2,
    pool: "training",
    targetSec: 35,
    vocabTags: ["daily-verbs", "confusing-pairs"],
    reviewed: true,
    microSkill: "Par confundível: remind vs. remember",
    prompt: "Please _____ me to bring my calculator before we leave for math class.",
    options: ["remember", "remind", "repeat", "repair"],
    answer: "remind",
    explanationPt:
      "Quando uma pessoa pede a OUTRA pessoa para fazê-la lembrar de algo ('_____ me to bring'), o verbo obrigatório é 'remind' (lembrar alguém). 'Remember' é lembrar-se sozinho.",
    trapPt:
      "Em português usamos 'lembrar' nos dois casos, mas em inglês 'remind someone to...' exige objeto (me/him/us), enquanto 'remember to...' não leva outra pessoa antes de 'to'.",
    distractorNotesPt: {
      remember: "'Remember' significa lembrar-se por conta própria; não se diz 'remember me to bring'.",
      repeat: "'Repeat' significa repetir algo já dito, não avisar alguém para não esquecer um objeto.",
      repair: "'Repair' significa consertar algo quebrado, sem sentido antes de 'me to bring'.",
    },
    wordGlossPt: {
      remind: "lembrar alguém de algo",
      remember: "lembrar-se (sozinho)",
      repeat: "repetir",
      repair: "consertar, reparar",
      "before we leave": "antes de sairmos",
    },
    confusingPairsPt: [
      {
        leftEn: "remind",
        leftPt: "lembrar outra pessoa",
        rightEn: "remember",
        rightPt: "lembrar-se por si mesmo",
        tipPt: "Tem pessoa logo depois (me / him / her)? Use 'remind'! Só tem a ação? Use 'remember'.",
      },
    ],
    evidenceCue: "me to bring my calculator",
  }),
  question({
    id: "ec-g-vb07",
    topicId: "vocab-fill-blanks",
    section: "Reading",
    part: "vocabulary",
    partLabel: "Reading · Vocabulário em Lacunas",
    axis: "vocabulary",
    difficulty: 2,
    pool: "training",
    targetSec: 35,
    vocabTags: ["school-budget", "daily-verbs"],
    reviewed: true,
    microSkill: "Verbos de custo e escolha em lacuna",
    prompt: "After the bake sale raised extra funds, the robotics club could finally _____ a new battery pack.",
    options: ["avoid", "award", "afford", "absorb"],
    answer: "afford",
    explanationPt:
      "A pista 'raised extra funds' (arrecadou dinheiro extra) mostra que agora o clube tem condições financeiras de comprar a bateria nova. O verbo exato para ter condições de pagar é 'afford'.",
    trapPt:
      "Cuidado com palavras visualmente parecidas: 'afford' (arcar com o custo), 'avoid' (evitar) e 'award' (premiar) têm sentidos totalmente diferentes.",
    distractorNotesPt: {
      avoid: "'Avoid' significa evitar algo, o que contradiz arrecadar dinheiro para comprar a bateria.",
      award: "'Award' significa premiar ou conceder um prêmio, não comprar equipamento para o próprio clube.",
      absorb: "'Absorb' significa absorver líquido, calor ou informação, não pagar por um equipamento.",
    },
    wordGlossPt: {
      afford: "ter condições financeiras de pagar",
      avoid: "evitar",
      award: "premiar, conceder prêmio",
      absorb: "absorver",
      "raised extra funds": "arrecadou fundos extras",
      "battery pack": "conjunto de baterias",
    },
    confusingPairsPt: [
      {
        leftEn: "afford",
        leftPt: "ter dinheiro/condições de pagar",
        rightEn: "avoid",
        rightPt: "evitar",
        tipPt: "Quase sempre 'afford' aparece depois de 'can / could / be able to' quando há dinheiro ou orçamento na frase.",
      },
    ],
    evidenceCue: "raised extra funds ... a new battery pack",
  }),
  question({
    id: "ec-g-vb08",
    topicId: "vocab-fill-blanks",
    section: "Reading",
    part: "vocabulary",
    partLabel: "Reading · Vocabulário em Lacunas",
    axis: "vocabulary",
    difficulty: 2,
    pool: "training",
    targetSec: 35,
    vocabTags: ["school-nouns", "time-management"],
    reviewed: true,
    microSkill: "Substantivos de rotina escolar em lacuna",
    prompt: "Because many students were sick this week, the history teacher extended the essay _____ until Monday.",
    options: ["headline", "landscape", "belonging", "deadline"],
    answer: "deadline",
    explanationPt:
      "O verbo 'extended' (prorrogou/estendeu) e a marca temporal 'until Monday' (até segunda-feira) mostram claramente que se trata do prazo final de entrega da redação: 'deadline'.",
    trapPt:
      "Palavras terminadas em '-line' enganam rápido: 'deadline' é prazo final de entrega, enquanto 'headline' é manchete de jornal.",
    distractorNotesPt: {
      headline: "'Headline' significa manchete ou título de notícia, não data limite de entrega de trabalho.",
      landscape: "'Landscape' significa paisagem, sem ligação com prazos de redação.",
      belonging: "'Belonging' refere-se a pertencimento (ou 'belongings' = pertences pessoais), não a prazo escolar.",
    },
    wordGlossPt: {
      deadline: "prazo final de entrega",
      headline: "manchete de jornal",
      landscape: "paisagem",
      belonging: "pertencimento",
      extended: "prorrogou, estendeu",
      essay: "redação, ensaio",
    },
    evidenceCue: "extended the essay ... until Monday",
  }),
  question({
    id: "ec-e-vb01",
    topicId: "vocab-fill-blanks",
    section: "Reading",
    part: "vocabulary",
    partLabel: "Reading · Modelo ELTiS: Vocabulário",
    axis: "vocabulary",
    difficulty: 3,
    pool: "training",
    targetSec: 40,
    vocabTags: ["false-cognates", "adverbs"],
    reviewed: true,
    microSkill: "Falsos cognatos: currently vs. actually",
    prompt: "Which option means 'at present' in this sentence? The biology wing is _____ under renovation, so lab classes will meet in Room 108 until next month.",
    options: ["currently", "actually", "eventually", "rarely"],
    answer: "currently",
    explanationPt:
      "A pergunta pede o sentido de 'at present' (atualmente, no momento). 'Currently' indica que a ala está em reforma agora; 'actually' significaria 'na verdade' e não indica tempo.",
    trapPt:
      "Falso cognato nº 1 de brasileiros: 'actually' = na verdade (para corrigir uma ideia), enquanto 'currently' = atualmente (agora).",
    distractorNotesPt: {
      actually: "'Actually' significa 'na verdade' e serve para corrigir ou contrastar uma expectativa, não para dizer 'atualmente'.",
      eventually: "'Eventually' significa 'por fim / depois de algum tempo', não 'agora / no momento'.",
      rarely: "'Rarely' significa 'raramente': indica frequência, não o momento atual.",
    },
    wordGlossPt: {
      currently: "atualmente, no momento",
      actually: "na verdade, de fato",
      eventually: "por fim, depois de algum tempo",
      rarely: "raramente",
      "under renovation": "em reforma",
    },
    confusingPairsPt: [
      {
        leftEn: "currently",
        leftPt: "atualmente, agora",
        rightEn: "actually",
        rightPt: "na verdade",
        tipPt: "Se puder trocar por 'right now', escolha 'currently'. Se puder trocar por 'in fact', escolha 'actually'.",
      },
      {
        leftEn: "eventually",
        leftPt: "por fim, após um tempo",
        rightEn: "occasionally",
        rightPt: "de vez em quando",
        tipPt: "'Eventually' NÃO significa 'de vez em quando' — indica algo que acaba acontecendo no final.",
      },
    ],
    evidenceCue: "at present",
  }),
  question({
    id: "ec-e-vb02",
    topicId: "vocab-fill-blanks",
    section: "Reading",
    part: "vocabulary",
    partLabel: "Reading · Modelo ELTiS: Vocabulário",
    axis: "vocabulary",
    difficulty: 3,
    pool: "training",
    targetSec: 40,
    vocabTags: ["false-cognates", "academic-verbs"],
    reviewed: true,
    microSkill: "Falsos cognatos: intend vs. pretend",
    prompt: "Our debate team members _____ to interview three local journalists before drafting their final argument.",
    options: ["pretend", "intend", "attend", "extend"],
    answer: "intend",
    explanationPt:
      "A equipe tem o plano/intenção de entrevistar três jornalistas antes de redigir o argumento final. O verbo correto para 'pretender / planejar fazer' é 'intend' (seguido de 'to + verbo').",
    trapPt:
      "Nunca marque 'pretend' achando que é 'pretender'! Em inglês, 'pretend' significa FINGIR; quem tem um plano usa 'intend'.",
    distractorNotesPt: {
      pretend: "'Pretend' significa fingir — a equipe não vai fingir que entrevista jornalistas.",
      attend: "'Attend' significa comparecer a um evento e não se constrói como 'attend to interview'.",
      extend: "'Extend' significa estender ou prorrogar algo (como um prazo), não planejar uma entrevista.",
    },
    wordGlossPt: {
      intend: "pretender, ter a intenção de",
      pretend: "fingir",
      attend: "comparecer a, frequentar",
      extend: "estender, prorrogar",
      drafting: "rascunhando, redigindo",
      "final argument": "argumento final",
    },
    confusingPairsPt: [
      {
        leftEn: "intend",
        leftPt: "pretender, planejar",
        rightEn: "pretend",
        rightPt: "fingir",
        tipPt: "Ligue 'intend' a 'intention' (intenção) — assim você nunca mais confunde com 'pretend' (fingir).",
      },
    ],
    evidenceCue: "before drafting their final argument",
  }),
  question({
    id: "ec-e-vb03",
    topicId: "vocab-fill-blanks",
    section: "Reading",
    part: "vocabulary",
    partLabel: "Reading · Modelo ELTiS: Vocabulário",
    axis: "vocabulary",
    difficulty: 3,
    pool: "training",
    targetSec: 40,
    vocabTags: ["confusing-pairs", "school-verbs"],
    reviewed: true,
    microSkill: "Par confundível: raise vs. rise",
    prompt: "The student council organized a weekend car wash to _____ money for new library computers.",
    options: ["rise", "arise", "raise", "lay"],
    answer: "raise",
    explanationPt:
      "Como há um objeto direto logo depois ('money'), precisamos de um verbo transitivo que signifique arrecadar ou levantar algo: 'raise money'. 'Rise' não aceita objeto direto.",
    trapPt:
      "Diferença essencial no ELTiS: 'raise + objeto' (raise money, raise your hand), enquanto 'rise' acontece sozinho (prices rise, the sun rises).",
    distractorNotesPt: {
      rise: "'Rise' é intransitivo (subir por conta própria) e nunca recebe objeto direto como 'money'.",
      arise: "'Arise' significa surgir (ex.: a problem arises), nunca arrecadar fundos.",
      lay: "'Lay' significa colocar/deitar algo sobre uma superfície, não arrecadar dinheiro.",
    },
    wordGlossPt: {
      raise: "arrecadar, levantar algo",
      rise: "subir, elevar-se (sozinho)",
      arise: "surgir (um problema ou dúvida)",
      lay: "colocar, deitar algo",
      "student council": "grêmio estudantil",
    },
    confusingPairsPt: [
      {
        leftEn: "raise",
        leftPt: "levantar algo / arrecadar (pede objeto)",
        rightEn: "rise",
        rightPt: "subir sozinho (sem objeto)",
        tipPt: "Tem substantivo logo depois (raise your hand / raise money)? Use 'raise'. Não tem objeto (temperatures rise)? Use 'rise'.",
      },
    ],
    evidenceCue: "money for new library computers",
  }),
  question({
    id: "ec-e-vb04",
    topicId: "vocab-fill-blanks",
    section: "Reading",
    part: "vocabulary",
    partLabel: "Reading · Modelo ELTiS: Vocabulário",
    axis: "vocabulary",
    difficulty: 3,
    pool: "training",
    targetSec: 40,
    vocabTags: ["academic-adjectives", "science-lab"],
    reviewed: true,
    microSkill: "Adjetivos de precisão em contexto científico",
    prompt: "Because the older thermometer gave different readings every minute, the teacher replaced it with a more _____ sensor.",
    options: ["fragile", "temporary", "reluctant", "reliable"],
    answer: "reliable",
    explanationPt:
      "O termômetro antigo dava medições inconsistentes ('different readings every minute'), então precisou ser trocado por um sensor mais confiável e consistente: 'reliable'.",
    trapPt:
      "Use o contraste implícito do 'Because': se o aparelho antigo falhava a cada minuto, a qualidade buscada no novo é exatamente o oposto — confiabilidade ('reliable').",
    distractorNotesPt: {
      fragile: "'Fragile' significa frágil/quebradiço, o que não resolve medições imprecisas.",
      temporary: "'Temporary' significa temporário, mas o problema descrito é falta de precisão, não duração.",
      reluctant: "'Reluctant' significa relutante/hesitante e descreve pessoas, não sensores eletrônicos.",
    },
    wordGlossPt: {
      reliable: "confiável, consistente",
      fragile: "frágil, quebradiço",
      temporary: "temporário, provisório",
      reluctant: "relutante, hesitante",
      readings: "medições, leituras",
      replaced: "substituiu",
    },
    evidenceCue: "gave different readings every minute",
  }),
  question({
    id: "ec-e-vb05",
    topicId: "vocab-fill-blanks",
    section: "Reading",
    part: "vocabulary",
    partLabel: "Reading · Modelo ELTiS: Vocabulário",
    axis: "vocabulary",
    difficulty: 3,
    pool: "training",
    targetSec: 40,
    vocabTags: ["school-policy", "academic-verbs"],
    reviewed: true,
    microSkill: "Verbos de agenda e decisão em lacuna",
    prompt: "Heavy fog forced the athletic director to _____ the outdoor track meet until next Saturday.",
    options: ["postpone", "allocate", "persuade", "resume"],
    answer: "postpone",
    explanationPt:
      "A neblina forte ('Heavy fog') impediu o evento hoje e empurrou a data para o próximo sábado ('until next Saturday'). Adiar um compromisso para depois é 'postpone'.",
    trapPt:
      "Atenção ao falso cognato 'resume': em inglês, 'resume' significa RETOMAR algo que parou (e não 'resumir', que é 'summarize').",
    distractorNotesPt: {
      allocate: "'Allocate' significa destinar/alocar recursos ou verba, não remarcar uma competição.",
      persuade: "'Persuade' significa convencer alguém, não mudar a data de um evento esportivo.",
      resume: "'Resume' significa retomar algo após uma pausa — o oposto de empurrar o evento para o próximo sábado.",
    },
    wordGlossPt: {
      postpone: "adiar, remarcar para depois",
      allocate: "alocar, destinar recursos",
      persuade: "convencer, persuadir",
      resume: "retomar (continuar após pausa)",
      "Heavy fog": "neblina forte",
      "track meet": "competição de atletismo",
    },
    confusingPairsPt: [
      {
        leftEn: "resume",
        leftPt: "retomar algo interrompido",
        rightEn: "summarize",
        rightPt: "resumir um texto ou ideia",
        tipPt: "Em inglês, 'resume' nunca é resumir! Pense no botão 'Resume' de um vídeo ou jogo (retomar).",
      },
    ],
    evidenceCue: "Heavy fog forced ... until next Saturday",
  }),
  question({
    id: "ec-e-vb06",
    topicId: "vocab-fill-blanks",
    section: "Reading",
    part: "vocabulary",
    partLabel: "Reading · Modelo ELTiS: Vocabulário",
    axis: "vocabulary",
    difficulty: 4,
    pool: "training",
    targetSec: 45,
    vocabTags: ["academic-verbs", "argumentation"],
    reviewed: true,
    microSkill: "Verbos de argumentação em contexto escolar",
    prompt: "Clara presented clear budget charts to _____ the principal to fund two extra microscopes for the lab.",
    options: ["hesitate", "persuade", "prevent", "complain"],
    answer: "persuade",
    explanationPt:
      "Clara usou gráficos claros de orçamento com o objetivo de convencer o diretor ('the principal to fund...') a financiar os microscópios. A estrutura 'persuade someone to do something' encaixa perfeitamente.",
    trapPt:
      "Observe também a regência: 'persuade someone to + verbo' indica convencer alguém a agir, enquanto 'prevent someone from + -ing' indica impedir.",
    distractorNotesPt: {
      hesitate: "'Hesitate' significa hesitar/ficar em dúvida e não leva outra pessoa como objeto ('hesitate the principal').",
      prevent: "'Prevent' significa impedir — Clara quer que o diretor financie os microscópios, não impedi-lo.",
      complain: "'Complain' significa reclamar e não usa a estrutura 'complain someone to fund'.",
    },
    wordGlossPt: {
      persuade: "convencer, persuadir",
      hesitate: "hesitar, ficar em dúvida",
      prevent: "impedir, prevenir",
      complain: "reclamar",
      "budget charts": "gráficos de orçamento",
      fund: "financiar, custear",
    },
    evidenceCue: "presented clear budget charts to ... the principal to fund",
  }),
  question({
    id: "ec-e-vb07",
    topicId: "vocab-fill-blanks",
    section: "Reading",
    part: "vocabulary",
    partLabel: "Reading · Modelo ELTiS: Vocabulário",
    axis: "vocabulary",
    difficulty: 4,
    pool: "training",
    targetSec: 45,
    vocabTags: ["science-ecology", "academic-adjectives"],
    reviewed: true,
    microSkill: "Adjetivos de contraste em Ciências",
    prompt: "During a long drought, fresh water becomes _____, so desert plants store moisture inside thick stems.",
    options: ["abundant", "adequate", "scarce", "visible"],
    answer: "scarce",
    explanationPt:
      "Durante uma seca prolongada ('During a long drought'), a água doce fica escassa/rara — e por isso ('so') as plantas armazenam umidade nos caules. 'Scarce' significa escasso.",
    trapPt:
      "Use o conector 'so' como bússola: se as plantas precisam estocar água por causa da seca, a água está faltando ('scarce'), não sobrando ('abundant').",
    distractorNotesPt: {
      abundant: "'Abundant' (abundante) é exatamente o oposto do que acontece em uma seca prolongada.",
      adequate: "'Adequate' (adequado/suficiente) não explicaria a necessidade de estocar água em caules grossos.",
      visible: "'Visible' (visível) não descreve a falta de água em uma seca.",
    },
    wordGlossPt: {
      scarce: "escasso, raro, em falta",
      abundant: "abundante, em grande quantidade",
      adequate: "adequado, suficiente",
      visible: "visível",
      drought: "seca prolongada",
      moisture: "umidade",
    },
    confusingPairsPt: [
      {
        leftEn: "scarce",
        leftPt: "escasso, pouco disponível",
        rightEn: "abundant",
        rightPt: "abundante, farto",
        tipPt: "Em textos de Ciências e Geografia do ELTiS, 'scarce' e 'abundant' formam um par de antônimos muito cobrado.",
      },
    ],
    evidenceCue: "During a long drought ... store moisture inside thick stems",
  }),
  question({
    id: "ec-e-vb08",
    topicId: "vocab-fill-blanks",
    section: "Reading",
    part: "vocabulary",
    partLabel: "Reading · Modelo ELTiS: Vocabulário",
    axis: "vocabulary",
    difficulty: 4,
    pool: "training",
    targetSec: 45,
    vocabTags: ["academic-nouns", "cause-effect"],
    reviewed: true,
    microSkill: "Substantivos de causa e efeito acadêmico",
    prompt: "Skipping the safety check had a serious _____: the entire chemistry experiment had to be repeated from the start.",
    options: ["permission", "precaution", "equipment", "consequence"],
    answer: "consequence",
    explanationPt:
      "Os dois-pontos (:) apresentam o resultado negativo direto de pular a checagem de segurança ('had to be repeated from the start'). O substantivo que nomeia esse efeito é 'consequence'.",
    trapPt:
      "Atenção à direção lógica: 'precaution' (precaução) é o cuidado feito ANTES para evitar erros; 'consequence' é o resultado que vem DEPOIS.",
    distractorNotesPt: {
      permission: "'Permission' (permissão) não se refere a ter de repetir um experimento inteiro por falta de checagem.",
      precaution: "'Precaution' é uma medida preventiva anterior; aqui a frase mostra o resultado negativo após pular a checagem.",
      equipment: "'Equipment' (equipamento) é material físico de laboratório, não um efeito ou desdobramento.",
    },
    wordGlossPt: {
      consequence: "consequência, resultado",
      permission: "permissão, autorização",
      precaution: "precaução, medida preventiva",
      equipment: "equipamento",
      skipping: "pular, deixar de fazer",
      "had to be repeated": "teve de ser repetido",
    },
    evidenceCue: "the entire chemistry experiment had to be repeated from the start",
  }),

  // =========================================================================
  // READING — EXPANDED TEXT COMPREHENSION PASSAGES (4 reviewed items: 2 guided + 2 ELTiS)
  // =========================================================================
  question({
    id: "ec-g-rb07",
    topicId: "reading-basics",
    section: "Reading",
    part: "passage",
    partLabel: "Reading · Base: Leitura de E-mail Escolar",
    axis: "literal",
    difficulty: 1,
    pool: "training",
    targetSec: 50,
    reviewed: true,
    microSkill: "Detalhes explícitos em e-mail escolar",
    passageTitle: "Saturday Science Museum Trip",
    passageSubject: "School Policy",
    passage:
      "Dear Students, our Saturday trip to the City Science Museum leaves from the school front gate at 8:30 AM sharp. Museum admission is already paid by the school, so you do not need money for tickets. However, please bring a packed lunch and a refillable water bottle, because the museum café is closed for repairs this weekend.",
    prompt: "Why should students bring a packed lunch on Saturday?",
    options: [
      "Because the museum café is closed for repairs this weekend",
      "Because the bus leaves after noon from the front gate",
      "Because students must pay for their own museum tickets",
      "Because water bottles are not allowed inside the museum",
    ],
    answer: "Because the museum café is closed for repairs this weekend",
    explanationPt:
      "A última frase responde exatamente ao 'Why?': 'please bring a packed lunch ... because the museum café is closed for repairs this weekend.' (a lanchonete do museu está fechada para reforma).",
    trapPt:
      "Em textos curtos de aviso ou e-mail, procure imediatamente a palavra 'because' após o detalhe citado na pergunta ('packed lunch').",
    distractorNotesPt: {
      "Because the bus leaves after noon from the front gate":
        "O e-mail informa que o ônibus sai às 8:30 AM em ponto, não depois do meio-dia.",
      "Because students must pay for their own museum tickets":
        "O texto diz o contrário: a entrada já está paga pela escola ('already paid by the school').",
      "Because water bottles are not allowed inside the museum":
        "O e-mail pede justamente para os alunos levarem uma garrafa reutilizável ('refillable water bottle').",
    },
    wordGlossPt: {
      admission: "entrada, ingresso",
      "packed lunch": "lanche trazido de casa",
      "front gate": "portão principal",
      repairs: "reparos, reforma",
      refillable: "reutilizável, recarregável",
    },
    evidenceCue: "because the museum café is closed for repairs this weekend",
  }),
  question({
    id: "ec-g-rb08",
    topicId: "reading-basics",
    section: "Reading",
    part: "passage",
    partLabel: "Reading · Base: Narrativa Curta",
    axis: "literal",
    extraAxes: ["vocabulary"],
    difficulty: 2,
    pool: "training",
    targetSec: 55,
    reviewed: true,
    microSkill: "Ideia principal em narrativa cotidiana",
    passageTitle: "The Neighborhood Book Box",
    passageSubject: "Literature",
    passage:
      "Last summer, Lucas built a small wooden box with a glass door and placed it near the bus stop on his street. He painted a sign on top that read: 'Take a book, leave a book.' At first, only ten paperbacks from his own shelf sat inside. Within a month, neighbors of all ages began to borrow mysteries, cookbooks, and comic books, and always left new titles behind so the box never went empty.",
    prompt: "What is this short text mainly about?",
    options: [
      "How a student built a free book-exchange box that his neighborhood started using",
      "Why the local city bus stop moved to a different street last summer",
      "How Lucas sold old comic books to buy a new wooden shelf",
      "Why neighbors preferred reading cookbooks instead of mystery stories",
    ],
    answer: "How a student built a free book-exchange box that his neighborhood started using",
    explanationPt:
      "Todo o parágrafo acompanha uma única história central: Lucas construiu uma pequena caixa de troca gratuita de livros ('Take a book, leave a book') e os vizinhos passaram a emprestar e deixar novos títulos lá.",
    trapPt:
      "Em perguntas de 'mainly about' (ideia principal), descarte opções que distorcem a história (como vender livros) ou focam em um detalhe inventado.",
    distractorNotesPt: {
      "Why the local city bus stop moved to a different street last summer":
        "O ponto de ônibus é citado apenas como local onde Lucas instalou a caixa; ele não mudou de lugar.",
      "How Lucas sold old comic books to buy a new wooden shelf":
        "Os livros eram trocados gratuitamente ('Take a book, leave a book'), não vendidos.",
      "Why neighbors preferred reading cookbooks instead of mystery stories":
        "O texto lista os três gêneros juntos como exemplos, sem dizer que os vizinhos preferiam um sobre o outro.",
    },
    wordGlossPt: {
      neighborhood: "vizinhança, bairro",
      borrow: "pegar emprestado",
      exchange: "trocar, permutar",
      paperbacks: "livros de bolso (capa comum)",
      "never went empty": "nunca ficava vazia",
    },
    evidenceCue: "Take a book, leave a book",
  }),
  question({
    id: "ec-e-rb02",
    topicId: "reading-basics",
    section: "Reading",
    part: "passage",
    partLabel: "Reading · Modelo ELTiS: Texto de Regras",
    axis: "inferential",
    extraAxes: ["reading"],
    difficulty: 3,
    pool: "training",
    targetSec: 60,
    reviewed: true,
    microSkill: "Inferência prática em regulamento escolar",
    passageTitle: "Updated Library Study Zones",
    passageSubject: "School Policy",
    passage:
      "Starting Monday, the school library is divided into two designated zones. The north wing is reserved for silent independent study: students working there must keep phones on silent and use headphones if watching educational videos. The south wing welcomes small study groups of up to four students, provided conversations stay at a low whisper so neighboring tables are not disturbed.",
    prompt: "Which student action follows the updated library rules?",
    options: [
      "Six teammates rehearsing a loud presentation in the south wing",
      "A student watching a biology video with headphones in the north wing",
      "Two friends discussing a math worksheet aloud in the north wing",
      "A student taking a phone call in the south wing because voices are allowed there",
    ],
    answer: "A student watching a biology video with headphones in the north wing",
    explanationPt:
      "Na ala norte ('north wing'), o estudo silencioso individual permite assistir a vídeos educacionais desde que o aluno use fones de ouvido ('use headphones if watching educational videos').",
    trapPt:
      "Cruze sempre TODAS as condições do texto: na ala sul o limite é de até 4 alunos ('up to four') em sussurro ('low whisper'), não grupos de seis ou ligações.",
    distractorNotesPt: {
      "Six teammates rehearsing a loud presentation in the south wing":
        "Quebra duas regras da ala sul: o limite é de até 4 alunos e as conversas precisam ser em sussurro baixo.",
      "Two friends discussing a math worksheet aloud in the north wing":
        "A ala norte é exclusiva para estudo individual silencioso ('silent independent study').",
      "A student taking a phone call in the south wing because voices are allowed there":
        "A ala sul permite apenas grupos de estudo em sussurro baixo para não incomodar mesas vizinhas, não ligações telefônicas.",
    },
    wordGlossPt: {
      designated: "designadas, reservadas para um fim",
      whisper: "sussurro, falar bem baixo",
      headphones: "fones de ouvido",
      "provided": "contanto que, desde que",
      disturbed: "incomodadas, atrapalhadas",
    },
    evidenceCue: "use headphones if watching educational videos",
  }),
  question({
    id: "ec-e-rb03",
    topicId: "reading-basics",
    section: "Reading",
    part: "passage",
    partLabel: "Reading · Modelo ELTiS: Texto Informativo",
    axis: "inferential",
    extraAxes: ["reading", "vocabulary"],
    difficulty: 4,
    pool: "training",
    targetSec: 65,
    reviewed: true,
    microSkill: "Causa, efeito e dupla função em texto de Ciências",
    passageTitle: "How Green Roofs Cool City Buildings",
    passageSubject: "Science",
    passage:
      "Dark asphalt roofs absorb intense summer sunlight and trap heat inside city buildings, forcing air conditioners to work harder. To improve energy efficiency, several high schools have installed green roofs covered with shallow soil and drought-resistant plants. The soil layer insulates top-floor classrooms against extreme temperatures while the plants absorb rainwater, sharply reducing storm runoff into city drains.",
    prompt: "According to the passage, what are two benefits of installing a green roof on a school building?",
    options: [
      "It eliminates the need for soil layers and replaces classroom windows",
      "It increases asphalt heat absorption and speeds up storm runoff",
      "It insulates upper classrooms against heat and reduces rainwater runoff into drains",
      "It allows air conditioners to run louder while storing drinking water for the cafeteria",
    ],
    answer: "It insulates upper classrooms against heat and reduces rainwater runoff into drains",
    explanationPt:
      "A última frase resume os dois benefícios diretos: a camada de solo isola termicamente as salas do último andar ('insulates top-floor classrooms') e as plantas absorvem água da chuva, reduzindo o escoamento para os bueiros ('reducing storm runoff into city drains').",
    trapPt:
      "Atenção a verbos que invertem o efeito: 'increases heat absorption' e 'speeds up runoff' descrevem o PROBLEMA do asfalto escuro, não o benefício do telhado verde!",
    distractorNotesPt: {
      "It eliminates the need for soil layers and replaces classroom windows":
        "O telhado verde USA uma camada rasa de solo ('shallow soil') e não substitui janelas.",
      "It increases asphalt heat absorption and speeds up storm runoff":
        "Inverte totalmente o texto: o telhado verde REDUZ o calor e REDUZ o escoamento de água da chuva.",
      "It allows air conditioners to run louder while storing drinking water for the cafeteria":
        "O texto fala em melhorar a eficiência energética e absorver chuva nas plantas, não em armazenar água potável para a cantina.",
    },
    wordGlossPt: {
      absorb: "absorver",
      efficiency: "eficiência",
      insulates: "isola termicamente",
      runoff: "escoamento superficial de água da chuva",
      "drought-resistant": "resistentes à seca",
    },
    evidenceCue: "The soil layer insulates top-floor classrooms against extreme temperatures while the plants absorb rainwater, sharply reducing storm runoff into city drains.",
  }),

  // Original classroom and academic reading: infer only what the clues support.
  question({
    id: "ec-reading-evidence-01",
    topicId: "evidence",
    section: "Reading",
    part: "passage",
    axis: "inferential",
    difficulty: 2,
    pool: "training",
    practiceOnly: true,
    passageTitle: "A Notice in the Art Room",
    passageSubject: "School Policy",
    passage: "The art room is open after school on Mondays. This week, the hallway outside the art room will be painted on Monday afternoon. Students may finish their projects in Room 12 that day. Bring your own pencil; paper and brushes will be there.",
    microSkill: "Inferir o que muda e o que continua",
    prompt: "What can students infer about Monday's art work?",
    options: [
      "Students need to bring their own brushes.",
      "Students can continue their projects in a different room.",
      "Students have to help paint the hallway.",
      "Students must wait until next Monday to finish.",
    ],
    answer: "Students can continue their projects in a different room.",
    explanationPt: "O aviso muda o local para a sala 12, mas ainda permite terminar os projetos naquele dia. O trabalho foi transferido, não cancelado.",
    trapPt: "Não confunda a pintura do corredor com os projetos dos alunos.",
    evidenceCue: "Students may finish their projects in Room 12 that day",
    reviewed: true,
    distractorNotesPt: {
      "Students need to bring their own brushes.": "O aviso pede que levem lápis; os pincéis já estarão na sala.",
      "Students have to help paint the hallway.": "O corredor será pintado, mas o texto não manda os alunos ajudarem.",
      "Students must wait until next Monday to finish.": "A expressão 'that day' permite terminar os projetos na própria segunda-feira.",
    },
  }),
  question({
    id: "ec-reading-evidence-02",
    topicId: "evidence",
    section: "Reading",
    part: "passage",
    axis: "inferential",
    difficulty: 2,
    pool: "training",
    practiceOnly: true,
    passageTitle: "Library Study Tables",
    passageSubject: "School Policy",
    passage: "In March, two large tables near the library entrance were replaced by six small desks. Each desk faces a wall. At lunchtime, students can still work together in the back room, where the large tables remain.",
    microSkill: "Inferir finalidade por contraste entre espaços",
    prompt: "What are the new desks near the entrance probably meant for?",
    options: [
      "Keeping the entrance closed at lunchtime",
      "Displaying large posters for school events",
      "Replacing all spaces for group work",
      "Giving students space to work on their own",
    ],
    answer: "Giving students space to work on their own",
    explanationPt: "As mesas novas são pequenas e voltadas para a parede. O contraste com a sala do fundo, onde ainda dá para trabalhar em grupo, sugere estudo individual na entrada.",
    trapPt: "Uma mudança num lugar não significa que aconteceu na biblioteca toda.",
    evidenceCue: "Each desk faces a wall",
    reviewed: true,
    distractorNotesPt: {
      "Keeping the entrance closed at lunchtime": "O texto não diz que a entrada será fechada. O horário só aparece para descrever o uso da sala do fundo.",
      "Displaying large posters for school events": "Não há menção a cartazes, e as mesas são pequenas.",
      "Replacing all spaces for group work": "A sala do fundo ainda oferece mesas para trabalhar em grupo.",
    },
  }),
  question({
    id: "ec-reading-evidence-03",
    topicId: "evidence",
    section: "Reading",
    part: "passage",
    axis: "inferential",
    difficulty: 3,
    pool: "training",
    practiceOnly: true,
    passageTitle: "Finding a Clearer School Entrance",
    passageSubject: "Technology",
    passage: "A school tested a new entrance sign while a construction fence blocked its main path. The sign showed a map with arrows to the side door. On the first day of the trial, twelve visitors asked the office for directions. By the end of the week, only three did. However, staff members had also started meeting visitors near the fence on the second day. The principal proposed testing the same sign again on a day when no staff member was there to give directions.",
    microSkill: "Separar evidência de explicações concorrentes",
    prompt: "Why does the principal propose another trial?",
    options: [
      "To find out whether the sign helps without staff assistance",
      "To find out whether visitors want the main path closed",
      "To prove that staff members gave visitors wrong directions",
      "To show that the side door is harder to find late in the week",
    ],
    answer: "To find out whether the sign helps without staff assistance",
    explanationPt: "As perguntas diminuíram após duas mudanças: a placa e o apoio dos funcionários. Repetir o teste sem esse apoio ajuda a isolar o efeito da placa.",
    trapPt: "Menos pedidos de ajuda não provam, sozinhos, que a placa causou a redução.",
    evidenceCue: "when no staff member was there to give directions",
    reviewed: true,
    distractorNotesPt: {
      "To find out whether visitors want the main path closed": "O caminho foi bloqueado pela obra. O teste mede a utilidade da sinalização, não preferências sobre o trajeto.",
      "To prove that staff members gave visitors wrong directions": "Não há evidência de instruções erradas, nem o teste avalia o desempenho dos funcionários.",
      "To show that the side door is harder to find late in the week": "Os pedidos de orientação diminuíram, e o novo teste não compara dias da semana.",
    },
  }),
  question({
    id: "ec-reading-evidence-04",
    topicId: "evidence",
    section: "Reading",
    part: "passage",
    axis: "inferential",
    difficulty: 5,
    pool: "training",
    practiceOnly: true,
    passageTitle: "Comparing Two Paths After Rain",
    passageSubject: "Science",
    passage: "To compare how different surfaces dry after rain, a science class measured the time until two paths looked dry. The gravel path dried in twenty minutes, while the concrete path took thirty-five. Both paths were measured after the same shower. Yet the gravel path received direct sunlight for most of the morning, and the concrete path lay beside a tall wall in the shade. The class could not move either path, but students planned to place trays of both materials next to one another in the schoolyard for a second trial.",
    microSkill: "Inferir qual comparação permite testar uma hipótese",
    prompt: "Which statement best explains what the second trial could help the class determine?",
    options: [
      "Whether gravel dries first in every possible weather condition",
      "Whether all paths dry at the same rate after a single shower",
      "Whether gravel and concrete dry at different rates under similar light",
      "Whether the wall was built to keep the concrete path cooler",
    ],
    answer: "Whether gravel and concrete dry at different rates under similar light",
    explanationPt: "No primeiro teste, material e incidência de luz variaram ao mesmo tempo. Colocar as bandejas lado a lado torna a iluminação mais comparável e ajuda a testar a diferença entre os materiais.",
    trapPt: "Um ensaio com luz parecida não autoriza generalizar para todo tipo de clima.",
    evidenceCue: "place trays of both materials next to one another",
    reviewed: true,
    distractorNotesPt: {
      "Whether gravel dries first in every possible weather condition": "O segundo teste controla a comparação em condições parecidas. Ele não cobre todos os climas.",
      "Whether all paths dry at the same rate after a single shower": "As bandejas representam só dois materiais, não todos os caminhos.",
      "Whether the wall was built to keep the concrete path cooler": "O texto descreve a sombra do muro, mas não investiga o motivo de sua construção.",
    },
  }),
];
