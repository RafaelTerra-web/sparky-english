import type { EltisCoachItem } from "./eltis-coach-types.ts";

export type EltisStudyTrack = EltisCoachItem["section"];

type StudyTopic = {
  id: string;
  track: EltisStudyTrack;
  title: string;
  points: { audioId: string; example: string; explanation: string }[];
  questionIds: string[];
  sparkyLessonId?: string;
};

export const ELTIS_STUDY_TOPICS: StudyTopic[] = [
  {
    id: "connectors",
    track: "Reading",
    title: "Conectivos e relações entre ideias",
    points: [
      {
        audioId: "topic-ex-01",
        example: "Although the road was icy, the buses ran on time.",
        explanation: "Use although antes de sujeito e verbo para introduzir uma ideia que contrasta com a principal. Aqui, o gelo faria esperar atrasos.",
      },
      {
        audioId: "topic-ex-02",
        example: "Despite the ice, the buses ran on time.",
        explanation: "Despite expressa o mesmo contraste e vem antes de um substantivo ou de uma forma em -ing. Em uma nova frase, however também indica contraste, enquanto therefore introduz uma consequência.",
      },
    ],
    questionIds: ["ec-study-r01", "ec-study-r02", "ec-r13", "ec-r16"],
    sparkyLessonId: "b1-argumentos-02",
  },
  {
    id: "grammar",
    track: "Reading",
    title: "Tempos e condições no passado",
    points: [
      {
        audioId: "topic-ex-03",
        example: "By the time Mia arrived, the class had already started.",
        explanation: "Use had + particípio para mostrar qual ação ocorreu primeiro no passado. A aula começou antes de Mia chegar.",
      },
      {
        audioId: "topic-ex-04",
        example: "Had Mia left earlier, she would have caught the bus.",
        explanation: "Had + sujeito + particípio é uma forma mais formal de dizer if + sujeito + had + particípio. Com would have na outra oração, a frase imagina um resultado diferente no passado.",
      },
    ],
    questionIds: ["ec-study-r03", "ec-study-r04", "ec-r15", "ec-r17"],
    sparkyLessonId: "b2-autonomia-05",
  },
  {
    id: "evidence",
    track: "Reading",
    title: "Vocabulário, certeza e evidências",
    points: [
      {
        audioId: "topic-ex-05",
        example: "The results suggest an improvement, but they do not establish its cause.",
        explanation: "Suggest indica que os dados apontam para uma interpretação. Establish é mais forte e significa demonstrar com evidência suficiente. Em um artigo, essa diferença muda a conclusão que você pode tirar.",
      },
      {
        audioId: "topic-ex-06",
        example: "Attendance rose in both classes, but only one class changed its schedule.",
        explanation: "Both se refere às duas turmas. Only limita a mudança de horário a uma. Como a frequência subiu nas duas, é preciso mais evidência para atribuir a melhora ao novo horário.",
      },
    ],
    questionIds: ["ec-study-r05", "ec-study-r06", "ec-r01", "ec-r25"],
    sparkyLessonId: "b2-argumentacao-02",
  },
  {
    id: "directions",
    track: "Listening",
    title: "Instruções, ordem e exceções",
    points: [
      {
        audioId: "topic-ex-07",
        example: "Before you upload the report, check the file name. Keep a copy until Friday.",
        explanation: "Before indica que a conferência vem antes do envio, mesmo quando o envio é mencionado primeiro. Until indica por quanto tempo uma ação continua.",
      },
      {
        audioId: "topic-ex-08",
        example: "Hand in the worksheet by noon unless your group is still collecting data.",
        explanation: "By noon dá o prazo máximo para entregar. Unless introduz a exceção. Nesse exemplo, o prazo vale para os grupos que já terminaram de coletar os dados.",
      },
    ],
    questionIds: ["ec-study-l01", "ec-study-l02", "ec-l03", "ec-l04"],
  },
  {
    id: "math",
    track: "Listening",
    title: "Quantidades e taxas em inglês",
    points: [
      {
        audioId: "topic-ex-09",
        example: "The club pays a flat fee of ten dollars, plus two dollars per student.",
        explanation: "A flat fee é cobrada uma vez. Per student quer dizer por aluno. Com seis alunos, são dez dólares mais seis vezes dois.",
      },
      {
        audioId: "topic-ex-10",
        example: "Set aside a quarter of the samples and divide the remaining samples equally among three teams.",
        explanation: "A quarter of pede que você separe um quarto. Remaining aponta para o que sobrou, e equally among indica como distribuir essa parte entre as três equipes.",
      },
    ],
    questionIds: ["ec-study-l03", "ec-study-l04", "ec-l08", "ec-l11"],
  },
  {
    id: "dialogue",
    track: "Listening",
    title: "Contraste e pedidos indiretos",
    points: [
      {
        audioId: "topic-ex-11",
        example: "I'd love to join you, but I promised to help at the library.",
        explanation: "I'd love to transmite boa vontade. But introduz o compromisso que impede a pessoa de aceitar o convite.",
      },
      {
        audioId: "topic-ex-12",
        example: "Would you mind sending the updated file before lunch?",
        explanation: "Would you mind + verbo em -ing é uma maneira educada de pedir que alguém faça algo. Neste caso, a ação esperada é enviar a versão atualizada antes do almoço.",
      },
    ],
    questionIds: ["ec-study-l05", "ec-study-l06", "ec-l16", "ec-l17"],
  },
  {
    id: "lectures",
    track: "Listening",
    title: "Causas, ressalvas e conclusões",
    points: [
      {
        audioId: "topic-ex-13",
        example: "Because the pond was shallower, it warmed faster. As a result, the algae grew earlier.",
        explanation: "Because introduz a causa, enquanto as a result apresenta o efeito. Aqui, a pouca profundidade acelera o aquecimento, que por sua vez antecipa o crescimento das algas.",
      },
      {
        audioId: "topic-ex-14",
        example: "The results are promising. That said, we tested only one species.",
        explanation: "That said introduz uma ressalva ao que acabou de ser dito. Only one species limita o alcance da conclusão a uma espécie.",
      },
    ],
    questionIds: ["ec-study-l07", "ec-study-l08", "ec-l22", "ec-l25"],
  },
];
