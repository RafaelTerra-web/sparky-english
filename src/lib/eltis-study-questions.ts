import type { EltisCoachItem, EltisCoachPart, EltisDiagnosticAxis } from "./eltis-coach-types.ts";

const PARTS = {
  directions: { label: "Directions", seconds: 45, plays: 2 },
  math: { label: "Math", seconds: 50, plays: 2 },
  dialogue: { label: "Dialogue", seconds: 55, plays: 1 },
  lecture: { label: "Lecture", seconds: 60, plays: 1 },
  vocabulary: { label: "Vocabulary", seconds: 35, plays: undefined },
  grammar: { label: "Grammar", seconds: 40, plays: undefined },
  passage: { label: "Passage", seconds: 65, plays: undefined },
} as const satisfies Record<EltisCoachPart, { label: string; seconds: number; plays?: 1 | 2 }>;

type StudyQuestion = Omit<EltisCoachItem, "partLabel" | "difficulty" | "targetSec" | "axes" | "maxPlays" | "answer"> & {
  axis: EltisDiagnosticAxis;
};

function question({ axis, ...item }: StudyQuestion): EltisCoachItem {
  const part = PARTS[item.part];
  const sectionAxis = item.section === "Reading" ? "reading" : "listening";
  return {
    ...item,
    partLabel: part.label,
    targetSec: part.seconds,
    difficulty: 5,
    axes: axis === sectionAxis ? [axis] : [sectionAxis, axis],
    maxPlays: part.plays,
    answer: item.options[0],
  };
}

export const ELTIS_STUDY_QUESTIONS = [
  question({
    id: "ec-study-r01", section: "Reading", part: "grammar", axis: "grammar", microSkill: "Contraste e estrutura",
    prompt: "_____ having collected data for only two days, the class detected a pattern. _____, they postponed publication until another class could repeat the experiment.",
    options: ["Despite / Nevertheless", "Despite / In other words", "Although / For instance", "Because of / Similarly"],
    explanationPt: "Despite aceita having collected. Nevertheless introduz a decisão de esperar, que contrasta com o fato de a turma já ter detectado um padrão.",
    trapPt: "In other words introduziria uma reformulação. Adiar a publicação é uma decisão nova, em contraste com a descoberta inicial.",
    evidenceCue: "having collected data for only two days",
  }),
  question({
    id: "ec-study-r02", section: "Reading", part: "passage", axis: "inferential", microSkill: "Concessão em comunicados",
    passageTitle: "Library access during renovations",
    passage: "Although the main entrance will reopen on Monday, the lift beside it will remain closed. Students who need step-free access should continue to enter through the east courtyard. The lift will reopen once it passes inspection, which is scheduled for Wednesday.",
    prompt: "Which plan is supported by the notice?",
    options: [
      "Use the courtyard on Monday if you need step-free access and check the lift's status after inspection.",
      "Use the courtyard on Monday and switch to the main entrance on Wednesday morning.",
      "Use the main entrance on Monday, but arrange for staff to operate the lift.",
      "Continue entering through the courtyard until the main entrance reopens on Wednesday.",
    ],
    explanationPt: "Although marca a diferença entre entrada e elevador. Once condiciona a reabertura do elevador à aprovação na vistoria.",
    trapPt: "A data prevista para a vistoria não garante que o elevador estará disponível naquela manhã.",
    evidenceCue: "once it passes inspection",
  }),
  question({
    id: "ec-study-r03", section: "Reading", part: "grammar", axis: "grammar", microSkill: "Anterioridade e consequência atual",
    prompt: "The records have been inaccessible since Monday's upgrade. Had the technicians _____ the backup before that upgrade, the records _____.",
    options: ["verified / would still be accessible today", "verified / would have become inaccessible before the upgrade", "been verified / would still be accessible today", "verified / will become accessible later today"],
    explanationPt: "Had the technicians verified equivale a if the technicians had verified. A condição está no passado e o resultado imaginado é no presente, sinalizado por today.",
    trapPt: "Will become accessible faria uma previsão real. A frase imagina a consequência atual de uma ação que não aconteceu.",
    evidenceCue: "before the upgrade",
  }),
  question({
    id: "ec-study-r04", section: "Reading", part: "grammar", axis: "grammar", microSkill: "Voz passiva e ordem dos eventos",
    prompt: "By the time the review panel met, the original data _____ from the public dashboard. The panel found only a blank page and had to request a copy.",
    options: ["had already been removed", "were about to be removed", "were still being removed", "would subsequently be removed"],
    explanationPt: "Had already been removed combina passado anterior e voz passiva. A remoção já estava concluída quando o comitê se reuniu.",
    trapPt: "Were still being removed descreve um processo em andamento, enquanto o pedido de cópia decorre da ausência dos dados.",
    evidenceCue: "By the time the review panel met",
  }),
  question({
    id: "ec-study-r05", section: "Reading", part: "vocabulary", axis: "vocabulary", microSkill: "Evidência e grau de certeza",
    prompt: "The second trial largely _____ the original findings: it showed the same trend, although the effect was smaller than first reported.",
    options: ["corroborated", "extrapolated", "superseded", "contradicted"],
    explanationPt: "Corroborated quer dizer que o segundo teste deu apoio à conclusão anterior. O efeito foi menor, mas a tendência reapareceu.",
    trapPt: "Superseded sugeriria que o estudo novo substituiu os resultados anteriores. A relação descrita é de apoio, com diferença na intensidade do efeito.",
    evidenceCue: "it showed the same trend",
  }),
  question({
    id: "ec-study-r06", section: "Reading", part: "passage", axis: "inferential", microSkill: "Correlação e controle",
    passageTitle: "Attendance after a schedule change",
    passage: "After School A moved its first class from 8:00 to 8:30, attendance rose from 86% to 93%. Over the same term, School B kept its original start time and rose from 88% to 94%. The district introduced free bus passes at both schools that term. The report did not compare students who used the passes with those who did not.",
    prompt: "Which conclusion best respects the limitations of the report?",
    options: [
      "The increases are consistent with a shared influence, so the effect of the later start remains uncertain.",
      "The one-point difference in gains establishes a separate effect from the later start.",
      "Because both schools improved, the free bus passes can account for the full increase at each school.",
      "School B's gain shows that a later start cannot improve attendance at School A.",
    ],
    explanationPt: "As duas escolas melhoraram e compartilham pelo menos uma mudança. Sem dados adicionais, o relatório não isola o efeito do horário nem o dos passes.",
    trapPt: "Subtrair os ganhos das duas escolas não controla automaticamente as outras diferenças entre elas.",
    evidenceCue: "School B kept its original start time",
  }),
  question({
    id: "ec-study-l01", section: "Listening", part: "directions", axis: "listening", microSkill: "Prazo, exceção e armazenamento",
    transcript: "Before you leave, upload the spreadsheet, but keep the original measurements in your notebook until I return the marked reports. If your sensor failed, upload the spreadsheet anyway and attach a note explaining which readings are missing. Only groups without a backup file should email me separately.",
    prompt: "What should a group with a failed sensor and a backup file do?",
    options: [
      "Upload the spreadsheet with an explanation and keep the original measurements in the notebook.",
      "Email an explanation instead of uploading the spreadsheet and keep the measurements until grading ends.",
      "Upload the spreadsheet now, then email the missing readings when reports are returned.",
      "Wait for the marked reports before uploading the spreadsheet and attaching an explanation.",
    ],
    explanationPt: "Anyway mantém a obrigação de enviar o arquivo. Attach a note acrescenta um passo, e only exclui da obrigação de mandar e-mail os grupos que têm backup.",
    trapPt: "Until se refere ao período de guardar as anotações. O envio vence ao sair da aula.",
    evidenceCue: "Only groups without a backup file should email me separately",
  }),
  question({
    id: "ec-study-l02", section: "Listening", part: "directions", axis: "literal", microSkill: "Condições simultâneas",
    transcript: "Bring the signed permission slip to the front desk by Thursday unless you submitted the online form. Students traveling with a host family should also confirm their pickup location before Friday. Anyone who changes their location after confirming it must call the office rather than submitting a new form.",
    prompt: "A student submitted the online form and then changed a pickup location that they had already confirmed. What should the student do?",
    options: ["Call the office about the change without handing in a paper slip.", "Call the office and hand in a paper slip by Thursday.", "Submit a fresh online form with the new pickup location.", "Take the signed slip to the front desk with the revised location."],
    explanationPt: "O formulário online satisfaz a condição de unless. Mudar um local já confirmado ativa uma regra diferente, a de telefonar.",
    trapPt: "Also acrescenta uma obrigação para quem viaja com a família anfitriã. Não cancela a exceção do formulário online.",
    evidenceCue: "must call the office rather than submitting a new form",
  }),
  question({
    id: "ec-study-l03", section: "Listening", part: "math", axis: "listening", microSkill: "Escopo do desconto",
    transcript: "The museum charges an eighteen-dollar booking fee plus four dollars per student. A voucher gives the group twenty-five percent off the student tickets, but the booking fee stays the same. If twelve students attend, which expression gives the total cost?",
    prompt: "Which expression gives the group’s total cost?",
    options: ["18 + (4 × 12 × 0.75)", "(18 + 4 × 12) × 0.75", "18 + (4 × 12 × 0.25)", "(18 × 0.75) + 4 × 12"],
    explanationPt: "Per student multiplica o preço por doze. Twenty-five percent off deixa 75% do valor dos ingressos. A taxa de reserva é somada inteira.",
    trapPt: "Aplicar o desconto ao total também descontaria a taxa, contrariando stays the same.",
    evidenceCue: "the booking fee stays the same",
  }),
  question({
    id: "ec-study-l04", section: "Listening", part: "math", axis: "literal", microSkill: "Frações com bases diferentes",
    transcript: "The school bought forty-eight seedlings. A quarter of the original shipment went to the greenhouse. Then one third of the seedlings that remained went to the courtyard. The rest were divided equally among four science classes. How many seedlings did each class receive?",
    prompt: "How many seedlings did each science class receive?",
    options: ["6", "5", "8", "9"],
    explanationPt: "A estufa recebe 12. O pátio recebe um terço das 36 restantes, ou seja, 12. As 24 finais são divididas entre 4 turmas.",
    trapPt: "5 resultaria de calcular o segundo terço sobre as 48 mudas originais.",
    evidenceCue: "one third of the seedlings that remained",
  }),
  question({
    id: "ec-study-l05", section: "Listening", part: "dialogue", axis: "inferential", microSkill: "Pedido indireto e restrição",
    transcript: "Lena, I saw your rehearsal slot for Thursday. I'd be happy to swap, but the lighting crew already has the room on my slot. Would you mind asking Mr. Patel whether we could use the smaller studio instead? I can bring the microphones if he says yes.",
    prompt: "What does the speaker want Lena to arrange first?",
    options: ["Ask whether a different studio is available before settling the swap.", "Ask the lighting crew to give up the room during its scheduled slot.", "Collect the microphones so they can rehearse while the crew works.", "Tell Mr. Patel the original room has been secured for Thursday."],
    explanationPt: "Would you mind asking é o pedido direto em forma educada. If he says yes deixa o transporte dos microfones para depois da confirmação.",
    trapPt: "Trocar os horários é a intenção geral. A primeira ação é verificar se há outro estúdio disponível.",
    evidenceCue: "asking Mr. Patel whether we could use the smaller studio instead",
  }),
  question({
    id: "ec-study-l06", section: "Listening", part: "dialogue", axis: "inferential", microSkill: "Sugestão e viabilidade",
    transcript: "Your outline is much clearer now. I could see that opening example working in a longer presentation, but we only have four minutes tomorrow. Would you be open to putting it on the final slide as a reference? That would give you time to explain how you gathered the data.",
    prompt: "What revision is the speaker proposing?",
    options: ["Move the example to the end as a reference and spend speaking time on the method.", "Shorten the explanation of the method so the opening example fits.", "Ask for a longer presentation slot and keep the current outline.", "Use the final slide to present the method and leave the example at the beginning."],
    explanationPt: "Could see it working expressa aprovação com uma condição. Would you be open to introduz a proposta de manter o exemplo no slide final para priorizar o método na fala.",
    trapPt: "A avaliação positiva do exemplo não implica que ele deva continuar na abertura de uma apresentação curta.",
    evidenceCue: "putting it on the final slide as a reference",
  }),
  question({
    id: "ec-study-l07", section: "Listening", part: "lecture", axis: "inferential", microSkill: "Ressalva sobre o mecanismo",
    transcript: "In the first trial, seedlings next to the window grew taller, presumably because they received more light. That said, the thermostat showed that the window bench was also warmer. To isolate the role of light, we repeated the trial at a constant temperature and moved the lamps instead.",
    prompt: "Why did the researchers keep the temperature constant in the second trial?",
    options: ["To test whether light affected growth when differences in warmth were removed.", "To reproduce the warmer conditions near the window without using lamps.", "To check whether warming, by itself, could explain why the first seedlings grew taller.", "To make it possible to vary light and temperature together more precisely."],
    explanationPt: "Presumably sinaliza uma hipótese. That said introduz um fator alternativo, e a repetição mantém esse fator fixo enquanto muda a iluminação.",
    trapPt: "Para testar o calor sozinho, o experimento teria de variar a temperatura e manter a luz fixa. O áudio descreve o contrário.",
    evidenceCue: "at a constant temperature and moved the lamps instead",
  }),
  question({
    id: "ec-study-l08", section: "Listening", part: "lecture", axis: "inferential", microSkill: "Causa, exceção e alcance",
    transcript: "More cyclists used the riverside path after the city installed lighting. Because the count was taken in spring, however, warmer weather may also have encouraged people to ride. On the nearby unlit path, evening use rose too, though by a smaller amount. So the lights may have helped, but we can't attribute the entire rise to them.",
    prompt: "How does the unlit path affect the speaker’s interpretation?",
    options: ["Its increase supports a possible seasonal effect without ruling out a benefit from lighting.", "Its smaller increase isolates exactly how much of the growth came from the new lighting.", "Its increase suggests that people switched from the riverside route to the nearby path.", "Its increase makes it unlikely that the lighting contributed to the change at all."],
    explanationPt: "Too indica que o aumento também ocorreu sem luz nova. Though by a smaller amount preserva a possibilidade de que a iluminação tenha contribuído na outra rota.",
    trapPt: "A diferença de crescimento entre duas rotas não mede, sozinha, o efeito das lâmpadas.",
    evidenceCue: "evening use rose too, though by a smaller amount",
  }),
];
