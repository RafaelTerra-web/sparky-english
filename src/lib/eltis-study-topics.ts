import type {
  EltisStudyExample,
  EltisStudyPoint,
  EltisStudySection,
  EltisStudyTopic,
  EltisStudyTrack,
  EltisStudyTrap,
} from "./eltis-coach-types.ts";

export type {
  EltisStudyExample,
  EltisStudyPoint,
  EltisStudySection,
  EltisStudyTopic,
  EltisStudyTrack,
  EltisStudyTrap,
};

export const ELTIS_STUDY_TOPICS: EltisStudyTopic[] = [
  // =========================================================================
  // READING TRACK (8 Topics: 5 Foundations + 3 Expanded ELTiS Core)
  // =========================================================================
  {
    id: "simple-past",
    track: "Reading",
    title: "Simple Past na Prática: Regulares, Irregulares, Did e Was/Were",
    subtitlePt: "Entenda e monte frases sobre ações encerradas no passado sem cair na armadilha do did.",
    levelRange: "Base → ELTiS",
    summaryPt:
      "O Simple Past é a base para entender narrativas escolares, biografias, relatórios de laboratório e avisos sobre o que já aconteceu no ELTiS. Você vai dominar os verbos regulares (-ed), os irregulares mais cobrados, as perguntas e negativas com did/didn't e a diferença essencial entre did e was/were.",
    sections: [
      {
        id: "sp-quando-usar",
        headingPt: "1. Quando usar o Simple Past (tempo fechado no passado)",
        bodyPt:
          "Use o Simple Past sempre que a ação começou e terminou em um momento específico do passado — mesmo que esse momento só fique implícito na história. Marcadores clássicos como yesterday, last week, two days ago e in 2023 quase sempre pedem Simple Past.",
        formulaEn: "Afirmativa: Sujeito + verbo no passado (regular -ed ou irregular)",
        tipPt: "Em inglês, o verbo no Simple Past não muda de acordo com a pessoa: I worked, she worked, they worked.",
      },
      {
        id: "sp-regulares-irregulares",
        headingPt: "2. Verbos regulares (-ed) vs. irregulares essenciais",
        bodyPt:
          "Verbos regulares ganham -ed no final (watch → watched, study → studied, stop → stopped). Já os irregulares mudam de forma na afirmativa e aparecem o tempo todo em textos do ELTiS: go → went, take → took, write → wrote, see → saw, make → made, give → gave, find → found, begin → began.",
        formulaEn: "Regular: finish → finished | Irregular: go → went, write → wrote, take → took",
        tipPt: "Se o verbo terminar em consoante + y, troque y por ied (study → studied). Se terminar em vogal + y, apenas adicione ed (play → played).",
      },
      {
        id: "sp-did-negativa-pergunta",
        headingPt: "3. Negativa e pergunta com did / didn't (regra de ouro)",
        bodyPt:
          "Assim que did ou didn't entra na frase, ele já carrega a marca de passado. Por isso, o verbo principal SEMPRE volta para a forma base (infinitivo sem to). Essa é uma das estruturas mais testadas em questões de gramática.",
        formulaEn: "Negativa: Sujeito + didn't + verbo base | Pergunta: Did + sujeito + verbo base?",
        tipPt: "Pense em did como um 'ímã de passado': se did está lá, o outro verbo fica limpo (didn't go, Did she finish?).",
      },
      {
        id: "sp-was-were",
        headingPt: "4. Verbo to be no passado: was / were (sem did!)",
        bodyPt:
          "O verbo to be é independente e nunca usa did. Use was com I, he, she, it e substantivos no singular; use were com you, we, they e substantivos no plural. Para negar, use wasn't / weren't; para perguntar, coloque was/were antes do sujeito.",
        formulaEn: "I / he / she / it + was (wasn't) | you / we / they + were (weren't)",
        tipPt: "Use was/were para estado, lugar ou característica (The lab was closed). Use did para ações com outros verbos (The lab closed at five).",
      },
    ],
    examples: [
      {
        sentenceEn: "Our biology class finished the microscope lab yesterday.",
        translationPt: "Nossa turma de biologia terminou o laboratório de microscópio ontem.",
        breakdownPt: "Finished é verbo regular (+ed) usado com yesterday, um marcador de passado encerrado.",
      },
      {
        sentenceEn: "Clara wrote her summary and took photos of the chart.",
        translationPt: "Clara escreveu o resumo dela e tirou fotos do gráfico.",
        breakdownPt: "Wrote (de write) e took (de take) são verbos irregulares na afirmativa.",
      },
      {
        sentenceEn: "The students didn't bring calculators to the practice test.",
        translationPt: "Os alunos não trouxeram calculadoras para o simulado.",
        breakdownPt: "Com didn't, o verbo principal volta para a forma base bring (nunca brought).",
        contrastEn: "Afirmativa equivalente: The students brought calculators.",
      },
      {
        sentenceEn: "Did the coach explain the new schedule after lunch?",
        translationPt: "O treinador explicou o novo horário depois do almoço?",
        breakdownPt: "Did abre a pergunta no passado e mantém explain na forma base.",
      },
      {
        sentenceEn: "The library wasn't open on Sunday, so the study group met online.",
        translationPt: "A biblioteca não estava aberta no domingo, então o grupo de estudo se reuniu online.",
        breakdownPt: "Wasn't descreve estado (to be no passado); met é o passado irregular de meet (ação).",
      },
    ],
    ptBrTraps: [
      {
        wrongEn: "She didn't went to the science fair last Friday.",
        rightEn: "She didn't go to the science fair last Friday.",
        whyPt: "Em português conjugamos o verbo mesmo na negativa ('não foi'), mas em inglês didn't já marca o passado — o verbo volta para go.",
      },
      {
        wrongEn: "Did you were at the library yesterday afternoon?",
        rightEn: "Were you at the library yesterday afternoon?",
        whyPt: "Nunca misture did com was/were. O verbo to be faz pergunta e negativa sozinho.",
      },
      {
        wrongEn: "Yesterday I studyed for two hours and maked notes.",
        rightEn: "Yesterday I studied for two hours and made notes.",
        whyPt: "Study troca y por ied (studied) e make é irregular (made, nunca maked).",
      },
    ],
    points: [],
    videoEpisodeId: "fn01-simple-past",
    grammarTopicId: "simple-past",
    sparkyLessonId: "a2-passado-02",
    guidedQuestionIds: ["ec-g-sp01", "ec-g-sp02", "ec-g-sp03", "ec-g-sp04"],
    eltisQuestionIds: ["ec-e-sp01", "ec-e-sp02", "ec-e-sp03"],
    questionIds: ["ec-g-sp01", "ec-g-sp02", "ec-g-sp03", "ec-g-sp04", "ec-e-sp01", "ec-e-sp02", "ec-e-sp03"],
    prerequisites: [],
  },

  {
    id: "present-tenses",
    track: "Reading",
    title: "Simple Present vs. Present Continuous: Rotina e Ações em Andamento",
    subtitlePt: "Saiba escolher entre rotina/fatos científicos e ações temporárias ou em andamento agora.",
    levelRange: "Base → ELTiS",
    summaryPt:
      "Textos escolares e científicos do ELTiS alternam o tempo todo entre fatos permanentes (Simple Present) e projetos ou experimentos em andamento (Present Continuous). Dominar o -s da 3ª pessoa, os auxiliares do/does e os verbos de estado evita erros rápidos em Reading e Grammar.",
    sections: [
      {
        id: "pt-simple-present",
        headingPt: "1. Simple Present: rotina, regras escolares e fatos científicos",
        bodyPt:
          "Use o Simple Present para hábitos, horários fixos, regras da escola e verdades da ciência (ex.: água ferve a 100 °C). Com he, she, it ou qualquer sujeito no singular, o verbo recebe -s / -es na afirmativa. Em perguntas e negativas, use do / don't ou does / doesn't + verbo base.",
        formulaEn: "He / She / It + verbo-s | Negativa/Pergunta: does / doesn't + verbo base",
        tipPt: "Palavras-pista de Simple Present: always, usually, every day, on Mondays, generally.",
      },
      {
        id: "pt-present-continuous",
        headingPt: "2. Present Continuous: acontecendo agora ou projeto temporário",
        bodyPt:
          "Use o Present Continuous para descrever o que está acontecendo no momento da fala ou uma mudança/projeto temporário nesta semana ou neste semestre. Ele SEMPRE precisa de duas peças juntas: am/is/are + verbo com -ing.",
        formulaEn: "Sujeito + am / is / are + verbo-ing",
        tipPt: "Palavras-pista de Present Continuous: right now, at the moment, today, this week, currently.",
      },
      {
        id: "pt-contraste-stative",
        headingPt: "3. Quando NÃO usar -ing: verbos de estado (stative verbs)",
        bodyPt:
          "Verbos que expressam conhecimento, posse, opinião ou preferência — como know, understand, believe, need, want, belong, seem — normalmente ficam no Simple Present, mesmo quando falamos sobre o momento atual.",
        formulaEn: "Correto: She understands the rule now. (e não 'is understanding')",
        tipPt: "No ELTiS, questões de ciência contrastam um fato geral (Plants absorb light) com um experimento atual (This week, the class is testing two lamps).",
      },
    ],
    examples: [
      {
        sentenceEn: "The school bus arrives at 7:30 every morning.",
        translationPt: "O ônibus escolar chega às 7h30 todas as manhãs.",
        breakdownPt: "Rotina diária + sujeito singular (The school bus = it) → verbo ganha -s (arrives).",
      },
      {
        sentenceEn: "Water freezes at zero degrees Celsius.",
        translationPt: "A água congela a zero grau Celsius.",
        breakdownPt: "Fato científico permanente usa sempre Simple Present.",
      },
      {
        sentenceEn: "Right now, the ninth-graders are setting up the science booths.",
        translationPt: "Agora mesmo, os alunos do nono ano estão montando os estandes de ciências.",
        breakdownPt: "Right now pede Present Continuous: sujeito plural → are + setting.",
      },
      {
        sentenceEn: "Normally we meet in Room 12, but today we are using the auditorium.",
        translationPt: "Normalmente nos reunimos na Sala 12, mas hoje estamos usando o auditório.",
        breakdownPt: "Contraste clássico do ELTiS: rotina (normally + meet) vs. exceção temporária de hoje (are using).",
        contrastEn: "Rotina (meet) ↔ Situação temporária (are using)",
      },
      {
        sentenceEn: "Does the chemistry lab have enough goggles for everyone?",
        translationPt: "O laboratório de química tem óculos de proteção suficientes para todos?",
        breakdownPt: "Com does na pergunta, o verbo principal fica na forma base have (nunca has).",
      },
    ],
    ptBrTraps: [
      {
        wrongEn: "He study English every evening after dinner.",
        rightEn: "He studies English every evening after dinner.",
        whyPt: "Em inglês, he/she/it exige -s/-es/-ies na afirmativa do Simple Present. Esquecer o -s é o erro nº 1 em concordância.",
      },
      {
        wrongEn: "The teacher explaining the worksheet right now.",
        rightEn: "The teacher is explaining the worksheet right now.",
        whyPt: "Sem am/is/are, o verbo em -ing não forma Present Continuous completo.",
      },
      {
        wrongEn: "I am knowing the answer to question four.",
        rightEn: "I know the answer to question four.",
        whyPt: "Know é verbo de estado (conhecimento) e não usa forma contínua com -ing.",
      },
    ],
    points: [],
    videoEpisodeId: "fn02-simple-present-continuous",
    grammarTopicId: "simple-present",
    sparkyLessonId: "a1-rotina-01",
    guidedQuestionIds: ["ec-g-pt01", "ec-g-pt02", "ec-g-pt03"],
    eltisQuestionIds: ["ec-e-pt01", "ec-e-pt02", "ec-r11", "ec-r12"],
    questionIds: ["ec-g-pt01", "ec-g-pt02", "ec-g-pt03", "ec-e-pt01", "ec-e-pt02", "ec-r11", "ec-r12"],
    prerequisites: [],
  },

  {
    id: "present-perfect-vs-past",
    track: "Reading",
    title: "Present Perfect vs. Simple Past: A Maior Armadilha de Brasileiros",
    subtitlePt: "Aprenda a distinguir passado com data fechada de experiências, resultados e duração até hoje.",
    levelRange: "Base → ELTiS",
    summaryPt:
      "Em português, usamos o pretérito perfeito para quase tudo ('já visitei', 'visitei ontem'). Em inglês, essa diferença separa dois tempos verbais obrigatórios no ELTiS: Simple Past (tempo fechado e acabado) e Present Perfect (ponte entre o passado e o presente).",
    sections: [
      {
        id: "pp-estrutura",
        headingPt: "1. Como montar o Present Perfect (have/has + particípio)",
        bodyPt:
          "O Present Perfect usa o auxiliar have (I, you, we, they) ou has (he, she, it) seguido do particípio passado do verbo (3ª coluna dos irregulares, ou -ed nos regulares: worked, finished, seen, written, taken, gone, been).",
        formulaEn: "Sujeito + have / has + particípio passado (V3)",
        tipPt: "Na negativa use haven't / hasn't + V3. Na pergunta, inverta: Have you finished? / Has the bus arrived?",
      },
      {
        id: "pp-tres-usos",
        headingPt: "2. Os 3 usos que mais caem no ELTiS",
        bodyPt:
          "Use Present Perfect quando: (1) algo começou no passado e continua até agora (com since + ponto inicial ou for + duração); (2) você fala de experiências de vida sem dizer quando (ever, never, before); ou (3) uma ação recente tem efeito visível agora (already, just, yet, recently).",
        formulaEn: "since 2022 (ponto de início) | for three years (duração total)",
        tipPt: "Se a política da escola 'has reduced waste since 2022', ela ainda está ativa hoje!",
      },
      {
        id: "pp-vs-simple-past",
        headingPt: "3. O teste decisivo: o período de tempo já acabou?",
        bodyPt:
          "Olhe sempre para a pista de tempo na frase. Se houver uma data ou período encerrado (yesterday, last semester, in 2019, two weeks ago), o Present Perfect é PROIBIDO — use Simple Past. Se o tempo continua aberto (since last fall, so far, this year, for five months), use Present Perfect.",
        formulaEn: "Tempo fechado (in 2019 / yesterday) → Simple Past | Tempo aberto (since 2019 / for 2 years) → Present Perfect",
        tipPt: "Em textos de leitura, trocar Simple Past por Present Perfect muda se uma regra ou tendência ainda vale hoje.",
      },
    ],
    examples: [
      {
        sentenceEn: "The robotics club won first place in 2023.",
        translationPt: "O clube de robótica ganhou o primeiro lugar em 2023.",
        breakdownPt: "In 2023 é um ano encerrado → Simple Past obrigatório (won).",
      },
      {
        sentenceEn: "The robotics club has won three regional awards since 2023.",
        translationPt: "O clube de robótica ganhou três prêmios regionais desde 2023.",
        breakdownPt: "Since 2023 liga 2023 até hoje → Present Perfect (has won).",
        contrastEn: "in 2023 (won) ↔ since 2023 (has won)",
      },
      {
        sentenceEn: "Ms. Rivera has taught geometry at this school for eight years.",
        translationPt: "A Sra. Rivera ensina geometria nesta escola há oito anos.",
        breakdownPt: "Começou há 8 anos e continua ensinando hoje. Em inglês usa-se has taught + for (não 'teaches since 8 years').",
      },
      {
        sentenceEn: "Have you already submitted the permission slip?",
        translationPt: "Você já entregou a autorização?",
        breakdownPt: "Não pergunta 'quando', e sim se a tarefa já está concluída agora → Have + sujeito + particípio.",
      },
      {
        sentenceEn: "Attendance rose sharply last semester, and it has remained high this month.",
        translationPt: "A frequência subiu bastante no semestre passado e permaneceu alta neste mês.",
        breakdownPt: "Last semester (acabou → rose) contrasta com this month (ainda em andamento → has remained).",
      },
    ],
    ptBrTraps: [
      {
        wrongEn: "I have visited the museum yesterday with my class.",
        rightEn: "I visited the museum yesterday with my class.",
        whyPt: "Yesterday fecha o tempo no passado. Nunca use have/has + particípio junto com yesterday, last week ou ago.",
      },
      {
        wrongEn: "She lives in Seattle since 2021.",
        rightEn: "She has lived in Seattle since 2021.",
        whyPt: "Em português dizemos 'mora desde 2021' no presente, mas em inglês duração que começou no passado e segue até hoje exige Present Perfect.",
      },
      {
        wrongEn: "We have studied biology since two hours.",
        rightEn: "We have studied biology for two hours.",
        whyPt: "Use for para duração (two hours, five days) e since apenas para o momento em que começou (2 p.m., Monday, 2021).",
      },
    ],
    points: [],
    videoEpisodeId: "fn03-present-perfect-vs-past",
    grammarTopicId: "present-perfect",
    sparkyLessonId: "a2-experiencias-01",
    guidedQuestionIds: ["ec-g-pp01", "ec-g-pp02", "ec-g-pp03", "ec-g-pp04"],
    eltisQuestionIds: ["ec-e-pp01", "ec-e-pp02", "ec-e-pp03"],
    questionIds: ["ec-g-pp01", "ec-g-pp02", "ec-g-pp03", "ec-g-pp04", "ec-e-pp01", "ec-e-pp02", "ec-e-pp03"],
    prerequisites: ["simple-past"],
  },

  {
    id: "connectors",
    track: "Reading",
    title: "Conectivos e Relações entre Ideias (Contraste, Causa, Consequência e Condição)",
    subtitlePt: "Reconheça rapidamente se duas ideias se opõem, se explicam ou dependem de uma condição.",
    levelRange: "Fácil → Nível 5",
    summaryPt:
      "No ELTiS, uma única palavra de ligação muda completamente a lógica da frase. Você vai dominar os quatro grandes grupos de conectivos — contraste, causa, consequência e condição — e a diferença estrutural entre conectivos que pedem oração (sujeito + verbo) e preposições que pedem substantivo ou -ing.",
    sections: [
      {
        id: "cn-mapa-logico",
        headingPt: "1. Os 4 grandes blocos de sentido",
        bodyPt:
          "Antes de olhar a gramática, descubra a relação lógica entre a parte A e a parte B: Contraste (but, although, though, despite, however, nevertheless), Causa (because, since, because of), Consequência (so, therefore, as a result, consequently) e Condição (if, unless, provided that).",
        formulaEn: "Causa (because) → Efeito (therefore / so) | Expectativa ↔ Contraste (although / despite / however)",
        tipPt: "Leia a frase sem a lacuna e pergunte: a segunda parte confirma, explica ou surpreende a primeira?",
      },
      {
        id: "cn-although-vs-despite",
        headingPt: "2. A estrutura que mais cai: although vs. despite",
        bodyPt:
          "Although e even though introduzem uma oração completa (sujeito + verbo). Despite e in spite of expressam o mesmo contraste, mas só podem vir antes de um substantivo, pronome ou verbo em -ing. Essa diferença sozinha resolve várias questões de nível 4 e 5.",
        formulaEn: "Although + sujeito + verbo | Despite + substantivo / verbo-ing",
        tipPt: "Viu um verbo em -ing logo após a lacuna (ex.: ___ having little time)? Descarte although e procure despite!",
      },
      {
        id: "cn-however-therefore",
        headingPt: "3. Pontuação com however, nevertheless e therefore",
        bodyPt:
          "However (no entanto), nevertheless (apesar disso) e therefore (portanto) funcionam como pontes entre duas frases independentes — geralmente depois de ponto final ou ponto e vírgula, seguidos de vírgula. Eles não juntam duas orações só com vírgula simples.",
        formulaEn: "Frase 1. However, frase 2. | Frase 1; therefore, frase 2.",
        tipPt: "Na prova, teste sempre sentido + pontuação juntos: however muda a direção; therefore fecha a conclusão.",
      },
      {
        id: "cn-because-unless",
        headingPt: "4. Causa (because vs. because of) e exceção (unless)",
        bodyPt:
          "Assim como although/despite, because pede sujeito + verbo, enquanto because of pede substantivo. Já unless significa 'a menos que' (= if ... not) e inverte a condição sem precisar de not.",
        formulaEn: "because + sujeito + verbo | because of + substantivo | unless = if ... not",
        tipPt: "Para checar unless, substitua mentalmente por 'se não': Unless it rains = If it does not rain.",
      },
    ],
    examples: [
      {
        audioId: "topic-ex-01",
        sentenceEn: "Although the road was icy, the buses ran on time.",
        translationPt: "Embora a estrada estivesse com gelo, os ônibus circularam no horário.",
        breakdownPt: "Although vem antes de sujeito (the road) + verbo (was) para introduzir um contraste inesperado.",
      },
      {
        audioId: "topic-ex-02",
        sentenceEn: "Despite the ice, the buses ran on time.",
        translationPt: "Apesar do gelo, os ônibus circularam no horário.",
        breakdownPt: "Despite expressa o mesmo contraste, mas seguido de substantivo (the ice), sem verbo conjugado.",
        contrastEn: "Although the road was icy ↔ Despite the ice",
      },
      {
        sentenceEn: "The lab ran out of slides; therefore, the teacher postponed the experiment.",
        translationPt: "O laboratório ficou sem lâminas; portanto, a professora adiou o experimento.",
        breakdownPt: "Faltar lâminas é a causa; adiar o experimento é a consequência direta (therefore).",
      },
      {
        sentenceEn: "We canceled the outdoor rehearsal because it started pouring.",
        translationPt: "Cancelamos o ensaio ao ar livre porque começou a chover forte.",
        breakdownPt: "Because introduz a razão com sujeito + verbo (it started). Com substantivo seria because of the rain.",
      },
      {
        sentenceEn: "The club will meet in the courtyard unless the weather turns cold.",
        translationPt: "O clube se reunirá no pátio, a menos que o tempo esfrie.",
        breakdownPt: "Unless marca a única exceção que muda o plano (se o tempo não esfriar, o encontro será no pátio).",
      },
    ],
    ptBrTraps: [
      {
        wrongEn: "Despite it was raining heavily, the game continued.",
        rightEn: "Although it was raining heavily, the game continued. / Despite the heavy rain, the game continued.",
        whyPt: "Nunca coloque sujeito + verbo direto depois de despite. Ou use although, ou transforme a causa em substantivo/gerúndio.",
      },
      {
        wrongEn: "Although the quiz was hard, but most students passed.",
        rightEn: "Although the quiz was hard, most students passed.",
        whyPt: "Em inglês não se usa although e but na mesma frase — escolha apenas um marcador de contraste.",
      },
      {
        wrongEn: "The bus was late because of the traffic was heavy.",
        rightEn: "The bus was late because of the heavy traffic. / ...because the traffic was heavy.",
        whyPt: "Because of pede substantivo; quando há verbo (was), use apenas because.",
      },
    ],
    points: [
      {
        audioId: "topic-ex-01",
        example: "Although the road was icy, the buses ran on time.",
        explanation:
          "Use although antes de sujeito e verbo para introduzir uma ideia que contrasta com a principal. Aqui, o gelo faria esperar atrasos.",
      },
      {
        audioId: "topic-ex-02",
        example: "Despite the ice, the buses ran on time.",
        explanation:
          "Despite expressa o mesmo contraste e vem antes de um substantivo ou de uma forma em -ing. Em uma nova frase, however também indica contraste, enquanto therefore introduz uma consequência.",
      },
    ],
    videoEpisodeId: "fn04-conectivos-ideias",
    grammarTopicId: "linking-words",
    sparkyLessonId: "b1-argumentos-02",
    guidedQuestionIds: ["ec-g-cn01", "ec-g-cn02", "ec-g-cn03", "ec-g-cn04"],
    eltisQuestionIds: ["ec-study-r01", "ec-study-r02", "ec-r13", "ec-r16"],
    questionIds: [
      "ec-g-cn01",
      "ec-g-cn02",
      "ec-g-cn03",
      "ec-g-cn04",
      "ec-study-r01",
      "ec-study-r02",
      "ec-r13",
      "ec-r16",
    ],
    prerequisites: ["simple-past"],
  },

  {
    id: "reading-basics",
    track: "Reading",
    title: "Interpretação de Texto do Zero: Ideia Principal e Informação Explícita",
    subtitlePt: "Leia avisos, e-mails e textos curtos encontrando respostas exatas sem travar em palavras desconhecidas.",
    levelRange: "Base → ELTiS",
    summaryPt:
      "Você não precisa conhecer 100% das palavras para gabaritar interpretação de texto. Nesta aula você aprende um método em 3 passos — ler a pergunta primeiro, rastrear palavras-chave (quem, quando, onde, por quê) e diferenciar a ideia principal de um detalhe isolado.",
    sections: [
      {
        id: "rb-metodo-3-passos",
        headingPt: "1. O método em 3 passos (sem traduzir palavra por palavra)",
        bodyPt:
          "Passo 1: Leia o título e a pergunta antes de mergulhar no texto para saber exatamente o que procurar. Passo 2: Faça uma varredura (scanning) procurando nomes, horários, números e palavras-chave da pergunta. Passo 3: Leia a frase inteira onde a pista aparece — nunca só uma palavra solta.",
        formulaEn: "Pergunta primeiro → Palavras-chave (Who / When / Where / Why) → Conferir a frase inteira",
        tipPt: "Palavras difíceis no meio do parágrafo quase nunca impedem de achar um horário, motivo ou regra explícita.",
      },
      {
        id: "rb-ideia-principal",
        headingPt: "2. Como identificar a ideia principal (Main Idea / Purpose)",
        bodyPt:
          "A ideia principal responde: 'Por que este texto foi escrito?' ou 'Qual assunto atravessa o texto inteiro?'. Ela costuma aparecer na primeira frase de avisos e parágrafos escolares e é reforçada no fechamento. Alternativas que falam de apenas um detalhe secundário são distratores clássicos.",
        formulaEn: "Ideia Principal = tema geral do texto inteiro (nem muito estreito, nem exagerado)",
        tipPt: "Desconfie de alternativas com palavras absolutas como always, never, all students ou only quando o texto é mais moderado.",
      },
      {
        id: "rb-parafrase",
        headingPt: "3. Informação explícita vs. paráfrase",
        bodyPt:
          "No nível base, a resposta pode repetir a informação de forma direta (ex.: Room 204, 3:30 p.m.). Conforme você avança para o ELTiS, a resposta correta diz a MESMA ideia com palavras sinônimas (ex.: 'bring a reusable bottle' vira 'avoid disposable cups').",
        formulaEn: "Texto: 'free of charge' → Alternativa correta: 'does not cost money'",
        tipPt: "Não escolha uma alternativa só porque ela repete uma palavra do texto; confira se o sentido completo combina!",
      },
      {
        id: "rb-vocabulario-texto",
        headingPt: "4. Como crescer seu vocabulário lendo textos sem travar",
        bodyPt:
          "Depois de responder cada texto, abra o bloco 'Vocabulário & Tradução' dentro de Mais informações. Anote 2 ou 3 palavras novas com a frase real em que apareceram — ver a palavra em contexto grava o significado muito mais rápido do que listas soltas.",
        formulaEn: "Ler o texto → Responder pelo contexto → Revisar o glossário em português",
        tipPt: "Priorize verbos e substantivos que aparecem em avisos, e-mails e textos de Ciências (ex.: admission, borrow, absorb, efficiency).",
      },
    ],
    examples: [
      {
        sentenceEn: "Notice: The Robotics Club will meet in Lab B on Thursday at 3:45 p.m. instead of Tuesday.",
        translationPt: "Aviso: O Clube de Robótica vai se reunir no Lab B na quinta às 15h45 em vez de terça.",
        breakdownPt: "Scanning rápido acha 3 fatos explícitos: local (Lab B), dia novo (Thursday) e horário (3:45 p.m.). 'Instead of Tuesday' alerta que terça foi cancelada.",
      },
      {
        sentenceEn: "Students who want to join the field trip must return the signed form by Wednesday noon.",
        translationPt: "Os alunos que quiserem ir ao passeio devem devolver o formulário assinado até meio-dia de quarta.",
        breakdownPt: "Duas condições juntas: formulário assinado (signed form) + prazo máximo (by Wednesday noon).",
      },
      {
        sentenceEn: "Because the library roof is being repaired, quiet study tables have been moved to the cafeteria.",
        translationPt: "Como o telhado da biblioteca está em reforma, as mesas de estudo silencioso foram movidas para o refeitório.",
        breakdownPt: "Pergunta de 'Why?' acha a causa depois de Because; pergunta de 'Where?' acha the cafeteria.",
      },
      {
        sentenceEn: "Our school garden uses rainwater collected from the gym roof to water vegetables during dry weeks.",
        translationPt: "Nossa horta escolar usa água da chuva coletada do telhado do ginásio para regar legumes em semanas secas.",
        breakdownPt: "Ideia principal: como a escola economiza/usa água da chuva na horta — mesmo sem saber cada nome de planta.",
      },
    ],
    ptBrTraps: [
      {
        wrongEn: "Escolher a alternativa só porque ela repete uma palavra exata do parágrafo.",
        rightEn: "Conferir quem faz a ação e se há palavras como 'instead of', 'except' ou 'not' mudando o sentido.",
        whyPt: "No ELTiS, alternativas erradas costumam copiar palavras reais do texto, mas trocam o dia, o local ou invertem a regra.",
      },
      {
        wrongEn: "Parar a leitura e desistir ao encontrar uma palavra desconhecida.",
        rightEn: "Pular a palavra na primeira leitura e usar a frase ao redor para entender o sentido geral.",
        whyPt: "Muitas vezes a palavra difícil é um exemplo ou adjetivo que nem entra na resposta da pergunta.",
      },
    ],
    points: [],
    videoEpisodeId: "fn05-interpretacao-texto-zero",
    grammarTopicId: "cause-result",
    sparkyLessonId: "a2-textos-02",
    guidedQuestionIds: [
      "ec-g-rb01",
      "ec-g-rb02",
      "ec-g-rb03",
      "ec-g-rb04",
      "ec-g-rb05",
      "ec-g-rb06",
      "ec-g-rb07",
      "ec-g-rb08",
    ],
    eltisQuestionIds: ["ec-e-rb01", "ec-e-rb02", "ec-e-rb03", "ec-r23", "ec-r24", "ec-r25"],
    questionIds: [
      "ec-g-rb01",
      "ec-g-rb02",
      "ec-g-rb03",
      "ec-g-rb04",
      "ec-g-rb05",
      "ec-g-rb06",
      "ec-g-rb07",
      "ec-g-rb08",
      "ec-e-rb01",
      "ec-e-rb02",
      "ec-e-rb03",
      "ec-r23",
      "ec-r24",
      "ec-r25",
    ],
    prerequisites: [],
  },

  {
    id: "vocab-fill-blanks",
    track: "Reading",
    title: "Vocabulário em Lacunas (_____): Palavras Essenciais e Pares Confundíveis",
    subtitlePt: "Complete frases com a palavra certa usando contexto, tradução das opções e contraste de pares que confundem brasileiros.",
    levelRange: "Base → ELTiS",
    summaryPt:
      "Questões de completar lacunas (_____) testam se você reconhece o significado real das palavras dentro de uma frase completa. Aqui você domina verbos e substantivos do cotidiano escolar e acadêmico, aprende a eliminar distratores pela classe gramatical e vence pares confundíveis clássicos como lend × borrow, attend × assist e actually × currently.",
    sections: [
      {
        id: "vb-metodo-3-passos",
        headingPt: "1. Método em 3 passos para completar lacunas (_____)",
        bodyPt:
          "Passo 1: Leia a frase inteira antes de olhar as opções e descubra que tipo de palavra cabe no espaço (verbo de ação, substantivo, adjetivo ou advérbio). Passo 2: Sublinhe mentalmente a pista de contexto (ex.: 'more workers' → contratar; 'hotel room' → reservar). Passo 3: Encaixe a opção escolhida na lacuna e releia a frase toda para confirmar se faz sentido natural.",
        formulaEn: "Classe gramatical + Pista da frase → Encaixar a palavra na lacuna (_____)",
        tipPt: "No Sparky, clique na alternativa para vê-la encaixada ao vivo dentro da frase antes de confirmar!",
      },
      {
        id: "vb-verbos-cotidiano",
        headingPt: "2. Verbos campeões de prova (trabalho, viagem e escola)",
        bodyPt:
          "Domine verbos de alta frequência em frases de lacuna: hire (contratar), reserve (reservar), improve (melhorar), exchange (trocar/permutar), settle (resolver), afford (ter condições de pagar), postpone (adiar), persuade (convencer) e attend (comparecer).",
        formulaEn: "hire workers | reserve a room | afford a battery | postpone an event",
        tipPt: "Associe sempre o verbo ao objeto com que ele costuma andar junto (collocation): 'raise money', 'meet a deadline', 'borrow a book'.",
      },
      {
        id: "vb-substantivos-essenciais",
        headingPt: "3. Substantivos que aparecem o tempo todo no ELTiS",
        bodyPt:
          "Substantivos abstratos e escolares definem muitas respostas: efficiency (eficiência), permission (permissão), destination (destino), neighborhood (vizinhança), deadline (prazo final), consequence (consequência) e precaution (precaução).",
        formulaEn: "increased efficiency | extended the deadline | serious consequence",
        tipPt: "Verbos vizinhos entregam o substantivo certo: 'extended' combina com 'deadline'; 'improved / increased' combina com 'efficiency'.",
      },
      {
        id: "vb-pares-confundiveis",
        headingPt: "4. Pares confundíveis e falsos cognatos (cuidado PT-BR!)",
        bodyPt:
          "Brasileiros erram muitas questões de lacuna por causa de palavras que parecem outra coisa em português: lend (emprestar) × borrow (pedir emprestado), pretend (fingir) × intend (pretender), actually (na verdade) × currently (atualmente), remind (lembrar alguém) × remember (lembrar-se), raise (levantar algo/arrecadar) × rise (subir sozinho).",
        formulaEn: "lend ≠ borrow | pretend ≠ intend | actually ≠ currently | remind ≠ remember",
        tipPt: "Após responder cada questão de lacuna, revise o cartão 'Vocabulário & Tradução' para fixar o significado de todas as 4 opções.",
      },
    ],
    examples: [
      {
        sentenceEn: "The company is looking to hire more workers this year.",
        translationPt: "A empresa está procurando contratar mais trabalhadores este ano.",
        breakdownPt: "Hire = empregar/contratar. A pista 'more workers' descarta lend (emprestar) e settle (resolver).",
        contrastEn: "lend (emprestar) × borrow (pedir emprestado)",
      },
      {
        sentenceEn: "Before traveling, you should reserve a hotel room.",
        translationPt: "Antes de viajar, você deve reservar um quarto de hotel.",
        breakdownPt: "Reserve = reservar com antecedência. Descarta install (instalar) e exchange (trocar/permutar).",
      },
      {
        sentenceEn: "The new system improved communication and increased efficiency.",
        translationPt: "O novo sistema melhorou a comunicação e aumentou a eficiência.",
        breakdownPt: "Improved (melhorou) + increased (aumentou) pedem um ganho de desempenho (efficiency), não destination (destino) nem neighborhood (vizinhança).",
      },
      {
        sentenceEn: "Please remind me to bring my calculator before math class.",
        translationPt: "Por favor, me lembre de trazer minha calculadora antes da aula de matemática.",
        breakdownPt: "Remind = lembrar outra pessoa (vem seguido de me/him/us); remember = lembrar-se sozinho.",
        contrastEn: "remind someone to... ↔ remember to...",
      },
      {
        sentenceEn: "The science wing is currently under renovation, so classes moved to Room 108.",
        translationPt: "A ala de ciências está atualmente em reforma, então as aulas mudaram para a sala 108.",
        breakdownPt: "Currently = atualmente/no momento; actually significaria 'na verdade'.",
        contrastEn: "currently (atualmente) ↔ actually (na verdade)",
      },
    ],
    ptBrTraps: [
      {
        wrongEn: "Can I lend your pencil for the quiz?",
        rightEn: "Can I borrow your pencil for the quiz? / Can you lend me your pencil?",
        whyPt: "Quem PEGA emprestado usa 'borrow'; quem DÁ emprestado usa 'lend'.",
      },
      {
        wrongEn: "I pretend to study biology in college.",
        rightEn: "I intend to study biology in college.",
        whyPt: "'Pretend' significa FINGIR; para expressar intenção/plano, use 'intend' ou 'plan'.",
      },
      {
        wrongEn: "Actually, our school library is closed for repairs this week.",
        rightEn: "Currently, our school library is closed for repairs this week.",
        whyPt: "'Currently' significa atualmente (agora); 'actually' significa 'na verdade' (para corrigir uma ideia).",
      },
      {
        wrongEn: "Can you remember me to send the email?",
        rightEn: "Can you remind me to send the email?",
        whyPt: "Quando outra pessoa ajuda você a lembrar, o verbo obrigatório em inglês é 'remind'.",
      },
    ],
    points: [],
    videoEpisodeId: "fn07-vocabulario-contexto",
    grammarTopicId: "hedging",
    sparkyLessonId: "b1-argumentos-02",
    guidedQuestionIds: [
      "ec-g-vb01",
      "ec-g-vb02",
      "ec-g-vb03",
      "ec-g-vb04",
      "ec-g-vb05",
      "ec-g-vb06",
      "ec-g-vb07",
      "ec-g-vb08",
    ],
    eltisQuestionIds: [
      "ec-e-vb01",
      "ec-e-vb02",
      "ec-e-vb03",
      "ec-e-vb04",
      "ec-e-vb05",
      "ec-e-vb06",
      "ec-e-vb07",
      "ec-e-vb08",
    ],
    questionIds: [
      "ec-g-vb01",
      "ec-g-vb02",
      "ec-g-vb03",
      "ec-g-vb04",
      "ec-g-vb05",
      "ec-g-vb06",
      "ec-g-vb07",
      "ec-g-vb08",
      "ec-e-vb01",
      "ec-e-vb02",
      "ec-e-vb03",
      "ec-e-vb04",
      "ec-e-vb05",
      "ec-e-vb06",
      "ec-e-vb07",
      "ec-e-vb08",
    ],
    prerequisites: [],
  },

  {
    id: "grammar",
    track: "Reading",
    title: "Tempos no Passado e Condicionais (Past Continuous, Past Perfect e If-Clauses)",
    subtitlePt: "Faça a ponte do Simple Past para narrativas com duas ações no passado e frases com 'se'.",
    levelRange: "Fácil → Nível 5",
    summaryPt:
      "Quando uma história tem duas ações no passado — uma interrompendo a outra, ou uma acontecendo antes da outra — o ELTiS testa Past Continuous e Past Perfect. Além disso, as condicionais (1st, 2nd, 3rd e inversão formal com Had...) aparecem com frequência nas questões de nível 4 e 5.",
    sections: [
      {
        id: "gr-past-continuous",
        headingPt: "1. Past Continuous + Simple Past (ação em andamento interrompida)",
        bodyPt:
          "Use was/were + verbo-ing para a ação longa que estava acontecendo de fundo no passado, e Simple Past para o evento curto que a interrompeu (geralmente introduzido por when). While costuma acompanhar a ação longa.",
        formulaEn: "was / were + verbo-ing (fundo) + when + Simple Past (interrupção)",
        tipPt: "Imagine um filme: o cenário em movimento usa was/were + -ing; o 'corte' repentino usa Simple Past.",
      },
      {
        id: "gr-past-perfect",
        headingPt: "2. Past Perfect: o 'passado do passado' (had + particípio)",
        bodyPt:
          "Quando há dois eventos passados e você precisa deixar claro qual aconteceu PRIMEIRO, use had + particípio passado (V3) na ação mais antiga e Simple Past na mais recente. Expressões como by the time, before e already são pistas fortíssimas.",
        formulaEn: "1ª ação (mais antiga): had + V3 | 2ª ação (mais recente): Simple Past",
        tipPt: "Se Mia chegou (arrived) e a aula já tinha começado (had started), o começo da aula veio primeiro na linha do tempo.",
      },
      {
        id: "gr-condicionais",
        headingPt: "3. Condicionais (1st, 2nd e 3rd Conditional)",
        bodyPt:
          "1st Conditional (futuro provável): If + Simple Present → will + verbo base. 2nd Conditional (hipótese imaginária no presente/futuro): If + Simple Past → would + verbo base. 3rd Conditional (passado que não aconteceu): If + had + V3 → would have + V3.",
        formulaEn: "1st: If + present → will | 2nd: If + past → would | 3rd: If + had + V3 → would have + V3",
        tipPt: "Nunca coloque will ou would dentro da parte do If em condicionais padrão!",
      },
      {
        id: "gr-inversao-formal",
        headingPt: "4. Nível 5 ELTiS: inversão formal sem 'if' (Had + sujeito + V3)",
        bodyPt:
          "Em textos acadêmicos e questões avançadas do ELTiS, 'If Mia had left earlier' pode aparecer de forma condensada sem if: 'Had Mia left earlier, she would have caught the bus.' O sentido é idêntico ao da 3rd Conditional.",
        formulaEn: "Had + sujeito + V3, sujeito + would have + V3  (= If + sujeito + had + V3...)",
        tipPt: "Viu uma frase começando com Had + sujeito + particípio sem ponto de interrogação? É uma condicional formal!",
      },
    ],
    examples: [
      {
        audioId: "topic-ex-03",
        sentenceEn: "By the time Mia arrived, the class had already started.",
        translationPt: "Quando Mia chegou, a aula já tinha começado.",
        breakdownPt: "Had started (Past Perfect) mostra a ação mais antiga; arrived (Simple Past) é a ação posterior.",
      },
      {
        audioId: "topic-ex-04",
        sentenceEn: "Had Mia left earlier, she would have caught the bus.",
        translationPt: "Se Mia tivesse saído mais cedo, ela teria pegado o ônibus.",
        breakdownPt: "Inversão formal da 3rd Conditional (= If Mia had left earlier) combinada com would have + caught.",
        contrastEn: "If Mia had left earlier ↔ Had Mia left earlier",
      },
      {
        sentenceEn: "We were reviewing our notes when the fire alarm rang.",
        translationPt: "Nós estávamos revisando nossas anotações quando o alarme de incêndio tocou.",
        breakdownPt: "Were reviewing (Past Continuous) era a ação em curso; rang (Simple Past) foi a interrupção.",
      },
      {
        sentenceEn: "If the club raises enough money, it will buy two new sensors.",
        translationPt: "Se o clube arrecadar dinheiro suficiente, comprará dois sensores novos.",
        breakdownPt: "1st Conditional: situação real/possível (If + Presente → will + verbo base).",
      },
      {
        sentenceEn: "If I lived closer to school, I would walk there every morning.",
        translationPt: "Se eu morasse mais perto da escola, iria a pé todas as manhãs.",
        breakdownPt: "2nd Conditional: hipótese imaginária agora (If + Past → would + verbo base).",
      },
    ],
    ptBrTraps: [
      {
        wrongEn: "If it will rain tomorrow, the picnic moves indoors.",
        rightEn: "If it rains tomorrow, the picnic will move indoors.",
        whyPt: "Em português usamos futuro depois de 'se' ('se chover'), mas em inglês a cláusula do If na 1ª condicional usa Simple Present.",
      },
      {
        wrongEn: "If she would have studied harder, she would have passed.",
        rightEn: "If she had studied harder, she would have passed.",
        whyPt: "Na 3rd Conditional, o lado do If usa Past Perfect (had + V3); would have vai apenas na oração do resultado.",
      },
      {
        wrongEn: "When we arrived at the gym, the match already started.",
        rightEn: "When we arrived at the gym, the match had already started.",
        whyPt: "Para destacar que a partida começou ANTES da chegada, o inglês pede had + particípio (Past Perfect).",
      },
    ],
    points: [
      {
        audioId: "topic-ex-03",
        example: "By the time Mia arrived, the class had already started.",
        explanation:
          "Use had + particípio para mostrar qual ação ocorreu primeiro no passado. A aula começou antes de Mia chegar.",
      },
      {
        audioId: "topic-ex-04",
        example: "Had Mia left earlier, she would have caught the bus.",
        explanation:
          "Had + sujeito + particípio é uma forma mais formal de dizer if + sujeito + had + particípio. Com would have na outra oração, a frase imagina um resultado diferente no passado.",
      },
    ],
    videoEpisodeId: "fn06-passado-condicionais",
    grammarTopicId: "past-perfect",
    sparkyLessonId: "b2-autonomia-05",
    guidedQuestionIds: ["ec-g-gr01", "ec-g-gr02", "ec-g-gr03"],
    eltisQuestionIds: ["ec-study-r03", "ec-study-r04", "ec-r15", "ec-r17"],
    questionIds: ["ec-g-gr01", "ec-g-gr02", "ec-g-gr03", "ec-study-r03", "ec-study-r04", "ec-r15", "ec-r17"],
    prerequisites: ["simple-past", "present-perfect-vs-past"],
  },

  {
    id: "evidence",
    track: "Reading",
    title: "Vocabulário Acadêmico, Certeza e Pistas de Contexto",
    subtitlePt: "Deduza significados pelo texto e calibre a diferença entre sugerir, indicar e provar.",
    levelRange: "Fácil → Nível 5",
    summaryPt:
      "Textos de ciências e história no ELTiS usam linguagem cautelosa (hedging) e vocabulário escolar específico. Nesta aula você aprende a decifrar palavras novas usando pistas de definição, contraste e exemplo, além de reconhecer palavras que limitam ou calibram a certeza de uma conclusão.",
    sections: [
      {
        id: "ev-pistas-contexto",
        headingPt: "1. Como deduzir palavras novas por pistas de contexto",
        bodyPt:
          "Quando o ELTiS pergunta o sentido de uma palavra sublinhada, a pista quase sempre está na mesma frase ou na frase vizinha: definição direta ('X, or ...'), exemplos ('such as ...'), contraste ('unlike ... / however ...') ou causa e efeito.",
        formulaEn: "Palavra difícil + pista (or / such as / unlike / because) → teste a substituição na frase",
        tipPt: "Troque a palavra original por cada alternativa dentro da frase do texto e veja qual mantém o sentido lógico.",
      },
      {
        id: "ev-escala-certeza",
        headingPt: "2. Escala de certeza (Hedging): sugerir ≠ provar",
        bodyPt:
          "Autores acadêmicos raramente afirmam certeza absoluta sem evidência completa. Compare os verbos: may / might / suggest / appear to / likely indicam possibilidade ou indício; já prove / establish / confirm / guarantee exigem prova definitiva.",
        formulaEn: "Cautela: suggest / might / likely / indicate  ≠  Certeza total: prove / establish / always",
        tipPt: "Se o texto diz 'the findings suggest', uma alternativa dizendo 'the study proves' exagera e costuma estar errada!",
      },
      {
        id: "ev-limitadores",
        headingPt: "3. Palavras pequenas que mudam a conclusão (only, both, most, rarely)",
        bodyPt:
          "Preste atenção máxima a quantificadores e limitadores: both (ambos), only (apenas), most (a maioria, não todos), few (poucos), primarily (principalmente). Se a frequência subiu nas duas turmas (both), mas só uma (only one) mudou o horário, você não pode provar que o horário causou a melhora.",
        formulaEn: "Correlação (aconteceu junto) ≠ Causa provada (um causou o outro)",
        tipPt: "Em questões de inferência, escolha sempre a conclusão mais fiel e proporcional às evidências do texto.",
      },
    ],
    examples: [
      {
        audioId: "topic-ex-05",
        sentenceEn: "The results suggest an improvement, but they do not establish its cause.",
        translationPt: "Os resultados sugerem uma melhora, mas não comprovam a causa dela.",
        breakdownPt: "Suggest indica indício cauteloso; establish é forte (comprovar). O contraste com but limita a conclusão.",
      },
      {
        audioId: "topic-ex-06",
        sentenceEn: "Attendance rose in both classes, but only one class changed its schedule.",
        translationPt: "A frequência subiu em ambas as turmas, mas apenas uma turma mudou o horário.",
        breakdownPt: "Both e only impedem concluir que a mudança de horário sozinha explicou o aumento.",
      },
      {
        sentenceEn: "Desert plants are adapted to arid climates, where rainfall is extremely scarce.",
        translationPt: "Plantas do deserto são adaptadas a climas áridos, onde a chuva é extremamente escassa.",
        breakdownPt: "A pista 'where rainfall is extremely scarce' revela o sentido de arid (= muito seco) e scarce (= raro/pouco).",
      },
      {
        sentenceEn: "Unlike fragile glass beakers, plastic cylinders rarely shatter when dropped.",
        translationPt: "Diferente dos béqueres de vidro frágeis, cilindros de plástico raramente se estilhaçam quando caem.",
        breakdownPt: "Unlike cria contraste direto; dropped + glass ajuda a deduzir que shatter significa quebrar em pedaços.",
        contrastEn: "fragile glass ↔ plastic that rarely shatters",
      },
    ],
    ptBrTraps: [
      {
        wrongEn: "Confundir falsos cognatos (ex.: achar que 'actually' significa 'atualmente' ou 'pretend' significa 'pretender').",
        rightEn: "Actually = na verdade | Currently = atualmente | Pretend = fingir | Intend = pretender.",
        whyPt: "Falsos cognatos são armadilhas muito comuns em vocabulário de leitura. Sempre confira se o sentido encaixa no contexto.",
      },
      {
        wrongEn: "Tratar 'may / might / suggest' como se fosse certeza absoluta ('proves / definitely').",
        rightEn: "Respeitar o grau de certeza do autor ao escolher a alternativa correta.",
        whyPt: "O ELTiS cria distratores fortes transformando uma hipótese cautelosa do texto em afirmação absoluta.",
      },
    ],
    points: [
      {
        audioId: "topic-ex-05",
        example: "The results suggest an improvement, but they do not establish its cause.",
        explanation:
          "Suggest indica que os dados apontam para uma interpretação. Establish é mais forte e significa demonstrar com evidência suficiente. Em um artigo, essa diferença muda a conclusão que você pode tirar.",
      },
      {
        audioId: "topic-ex-06",
        example: "Attendance rose in both classes, but only one class changed its schedule.",
        explanation:
          "Both se refere às duas turmas. Only limita a mudança de horário a uma. Como a frequência subiu nas duas, é preciso mais evidência para atribuir a melhora ao novo horário.",
      },
    ],
    videoEpisodeId: "fn07-vocabulario-contexto",
    grammarTopicId: "hedging",
    sparkyLessonId: "b2-argumentacao-02",
    guidedQuestionIds: [
      "ec-g-ev01", "ec-g-ev02", "ec-g-ev03", "ec-reading-evidence-01", "ec-reading-evidence-02",
    ],
    eltisQuestionIds: [
      "ec-study-r05", "ec-study-r06", "ec-r01", "ec-r25", "ec-reading-evidence-03", "ec-reading-evidence-04",
    ],
    questionIds: [
      "ec-g-ev01", "ec-g-ev02", "ec-g-ev03", "ec-reading-evidence-01", "ec-reading-evidence-02",
      "ec-study-r05", "ec-study-r06", "ec-r01", "ec-r25", "ec-reading-evidence-03", "ec-reading-evidence-04",
    ],
    prerequisites: ["reading-basics", "connectors"],
  },

  // =========================================================================
  // LISTENING TRACK (4 Expanded Topics — ALL with verified sparkyLessonId & grammarTopicId)
  // =========================================================================
  {
    id: "directions",
    track: "Listening",
    title: "Instruções em Sala, Ordem e Exceções (Listening Base → ELTiS)",
    subtitlePt: "Ouça comandos de professores sabendo exatamente o que fazer primeiro, até quando e quem é exceção.",
    levelRange: "Base → Nível 5",
    summaryPt:
      "A primeira parte do Listening no ELTiS simula um professor dando orientações rápidas em sala ou laboratório. O segredo não é decorar cada palavra, mas pescar três sinais sonoros: o verbo no imperativo (ação), a ordem no tempo (before/after/first) e o prazo ou exceção (by/until/unless/except).",
    sections: [
      {
        id: "dir-imperativo",
        headingPt: "1. Verbos de comando em sala (Imperatives)",
        bodyPt:
          "Professores usam verbos diretos no imperativo para dizer a ação principal: turn in / hand in (entregar), check (conferir), label (etiquetar), put away (guardar), sign up (inscrever-se), leave (deixar). Na negativa, fique atento a don't / do not / make sure you don't.",
        formulaEn: "Verbo base no início da frase = ação obrigatória | Don't + verbo = proibição",
        tipPt: "No Listening base, foque primeiro no verbo de ação + objeto (ex.: hand in the worksheet).",
      },
      {
        id: "dir-ordem",
        headingPt: "2. Ordem das ações (Before vs. After)",
        bodyPt:
          "Cuidado: a ordem em que o professor FALA as ações nem sempre é a ordem em que o aluno deve FAZÊ-LAS! Em 'Before you upload the report, check the file name', a conferência vem PRIMEIRO mesmo sendo mencionada por último.",
        formulaEn: "Before A, do B → faça B primeiro, depois A | After A, do B → faça A primeiro, depois B",
        tipPt: "Quando ouvir before, desenhe mentalmente uma seta invertendo a ordem: o que vem depois da vírgula acontece antes!",
      },
      {
        id: "dir-prazos-excecoes",
        headingPt: "3. Prazos (by vs. until) e exceções (unless / except / instead of)",
        bodyPt:
          "By marca o limite máximo para entregar ou concluir (by noon = no máximo até meio-dia). Until mostra até quando algo continua acontecendo (keep a copy until Friday). Unless e except apontam quem NÃO segue a regra geral.",
        formulaEn: "by + prazo limite | until + duração contínua | unless / except = exceção à regra",
        tipPt: "Quase toda pegadinha de Classroom Directions está nos últimos segundos do áudio, depois de unless, except ou however.",
      },
    ],
    examples: [
      {
        audioId: "topic-ex-07",
        sentenceEn: "Before you upload the report, check the file name. Keep a copy until Friday.",
        translationPt: "Antes de enviar o relatório, confira o nome do arquivo. Guarde uma cópia até sexta-feira.",
        breakdownPt: "Before coloca 'check the file name' como 1º passo; until Friday indica por quanto tempo guardar a cópia.",
      },
      {
        audioId: "topic-ex-08",
        sentenceEn: "Hand in the worksheet by noon unless your group is still collecting data.",
        translationPt: "Entregue a folha de atividades até meio-dia, a menos que seu grupo ainda esteja coletando dados.",
        breakdownPt: "By noon é o prazo máximo; unless cria exceção apenas para quem ainda coleta dados.",
      },
      {
        sentenceEn: "Put your backpacks under the desks and take out only a pencil.",
        translationPt: "Coloquem as mochilas embaixo das carteiras e tirem apenas um lápis.",
        breakdownPt: "Dois imperativos diretos (put / take out) + limitador only (nada de caderno ou celular na mesa).",
      },
      {
        sentenceEn: "Wait until everyone has safety goggles on before turning on the burners.",
        translationPt: "Esperem até todos estarem de óculos de proteção antes de ligar os queimadores.",
        breakdownPt: "Condição obrigatória prévia: primeiro colocar óculos (until everyone has goggles), só depois ligar.",
        contrastEn: "1º passo: óculos → 2º passo: ligar os queimadores",
      },
    ],
    ptBrTraps: [
      {
        wrongEn: "Achar que a primeira ação mencionada no áudio é sempre a que se faz primeiro.",
        rightEn: "Checar se a frase começou com 'Before...' — se começou, a ação da segunda metade vem primeiro!",
        whyPt: "Na pressa do Listening, o cérebro fixa a primeira ação ouvida e ignora o conector temporal no início.",
      },
      {
        wrongEn: "Confundir 'by Friday' (entregar no máximo até sexta) com 'on Friday only' (só na sexta).",
        rightEn: "By Friday permite entregar antes também — sexta é o limite final.",
        whyPt: "Em português dizemos 'até sexta' para prazo e duração, mas em inglês by é prazo-limite e until é continuidade.",
      },
    ],
    points: [
      {
        audioId: "topic-ex-07",
        example: "Before you upload the report, check the file name. Keep a copy until Friday.",
        explanation:
          "Before indica que a conferência vem antes do envio, mesmo quando o envio é mencionado primeiro. Until indica por quanto tempo uma ação continua.",
      },
      {
        audioId: "topic-ex-08",
        example: "Hand in the worksheet by noon unless your group is still collecting data.",
        explanation:
          "By noon dá o prazo máximo para entregar. Unless introduz a exceção. Nesse exemplo, o prazo vale para os grupos que já terminaram de coletar os dados.",
      },
    ],
    videoEpisodeId: "fn08-listening-basico-eltis",
    grammarTopicId: "imperative",
    sparkyLessonId: "a1-casa-04",
    guidedQuestionIds: ["ec-g-ls01", "ec-g-ls02", "ec-g-ls03", "ec-g-ls04"],
    eltisQuestionIds: ["ec-study-l01", "ec-study-l02", "ec-l03", "ec-l04"],
    questionIds: [
      "ec-g-ls01",
      "ec-g-ls02",
      "ec-g-ls03",
      "ec-g-ls04",
      "ec-study-l01",
      "ec-study-l02",
      "ec-l03",
      "ec-l04",
    ],
    prerequisites: [],
  },

  {
    id: "math",
    track: "Listening",
    title: "Quantidades, Taxas e Matemática Falada em Inglês",
    subtitlePt: "Reconheça números, frações, taxas fixas e operações passo a passo enquanto ouve o áudio.",
    levelRange: "Fácil → Nível 5",
    summaryPt:
      "Na seção Comprehend Mathematical Language do ELTiS, a conta em si costuma ser simples — o desafio real é entender os termos em inglês ditos em voz alta (flat fee, per student, half, a quarter, twice as many, remaining, equally among). Vamos traduzir cada expressão direto para a operação certa.",
    sections: [
      {
        id: "ma-taxas-fixas",
        headingPt: "1. Valor fixo vs. valor por unidade (flat fee vs. per)",
        bodyPt:
          "Uma flat fee (ou base fee / setup fee) entra UMA única vez na conta (soma). Já expressões com per ou each (two dollars per student, three sheets each) significam multiplicação pelo número de pessoas ou itens.",
        formulaEn: "Total = flat fee + (valor per item × quantidade)",
        tipPt: "Anote no papel assim que ouvir: '10 fixo + 2 × alunos'. Não tente guardar tudo só de cabeça!",
      },
      {
        id: "ma-fracoes-comparacoes",
        headingPt: "2. Frações e comparações faladas",
        bodyPt:
          "Fique craque nos sons mais cobrados: half (metade = ÷2), a third (um terço = ÷3), a quarter / one-fourth (um quarto = ÷4), twice as many / double (×2), three times as much (×3), ten percent off (desconto de 10%).",
        formulaEn: "half = ÷2 | a quarter = ÷4 | twice = ×2 | remaining = o que sobrou",
        tipPt: "Cuidado com o som parecido entre números terminados em -teen (fifteen = 15) e -ty (fifty = 50): observe a sílaba tônica!",
      },
      {
        id: "ma-passos-restante",
        headingPt: "3. Operações em duas etapas (set aside → remaining → divide equally)",
        bodyPt:
          "Muitas questões têm 2 passos: primeiro você separa/retira uma parte (set aside, remove, spend), depois trabalha com o que sobrou (the remaining / the rest), dividindo igualmente (divide equally among).",
        formulaEn: "1º: retire a parte inicial → 2º: aplique a operação no remaining (restante)",
        tipPt: "Se há 24 amostras e você separa a quarter (6), sobram 18 (remaining). Dividindo entre 3 grupos: 18 ÷ 3 = 6.",
      },
    ],
    examples: [
      {
        audioId: "topic-ex-09",
        sentenceEn: "The club pays a flat fee of ten dollars, plus two dollars per student.",
        translationPt: "O clube paga uma taxa fixa de dez dólares, mais dois dólares por aluno.",
        breakdownPt: "Flat fee ($10) soma uma vez; per student ($2) multiplica pelo número de alunos.",
      },
      {
        audioId: "topic-ex-10",
        sentenceEn: "Set aside a quarter of the samples and divide the remaining samples equally among three teams.",
        translationPt: "Separe um quarto das amostras e divida as amostras restantes igualmente entre três equipes.",
        breakdownPt: "A quarter = ÷4; remaining = o que sobrou depois de separar; equally among three = ÷3.",
      },
      {
        sentenceEn: "Each lab table needs three beakers, and there are eight tables in the room.",
        translationPt: "Cada bancada do laboratório precisa de três béqueres, e há oito bancadas na sala.",
        breakdownPt: "Each indica multiplicação direta: 3 × 8 = 24 béqueres.",
      },
      {
        sentenceEn: "The morning bus carries twice as many students as the late bus.",
        translationPt: "O ônibus da manhã leva o dobro de alunos do ônibus mais tarde.",
        breakdownPt: "Twice as many = multiplicar por 2. Se o ônibus mais tarde leva 15, o da manhã leva 30.",
        contrastEn: "half as many (÷2) ↔ twice as many (×2)",
      },
    ],
    ptBrTraps: [
      {
        wrongEn: "Multiplicar a flat fee (taxa fixa) pelo número de alunos junto com a taxa por pessoa.",
        rightEn: "Somar a flat fee apenas UMA vez no final: 10 + (2 × 6) = 22.",
        whyPt: "A palavra 'flat' significa 'fixo/plano' — ela nunca se multiplica pela quantidade.",
      },
      {
        wrongEn: "Dividir o total original em vez de dividir apenas o 'remaining' (o que sobrou).",
        rightEn: "Sempre subtrair primeiro o que foi separado (set aside / removed) e só depois dividir o restante.",
        whyPt: "As alternativas erradas quase sempre trazem o resultado de quem esqueceu de subtrair antes de dividir.",
      },
    ],
    points: [
      {
        audioId: "topic-ex-09",
        example: "The club pays a flat fee of ten dollars, plus two dollars per student.",
        explanation:
          "A flat fee é cobrada uma vez. Per student quer dizer por aluno. Com seis alunos, são dez dólares mais seis vezes dois.",
      },
      {
        audioId: "topic-ex-10",
        example: "Set aside a quarter of the samples and divide the remaining samples equally among three teams.",
        explanation:
          "A quarter of pede que você separe um quarto. Remaining aponta para o que sobrou, e equally among indica como distribuir essa parte entre as três equipes.",
      },
    ],
    videoEpisodeId: "ep02-listening-instrucoes-math",
    grammarTopicId: "quantifiers",
    sparkyLessonId: "a2-escolhas-05",
    guidedQuestionIds: ["ec-g-ma01", "ec-g-ma02", "ec-g-ma03"],
    eltisQuestionIds: ["ec-study-l03", "ec-study-l04", "ec-l08", "ec-l11"],
    questionIds: [
      "ec-g-ma01",
      "ec-g-ma02",
      "ec-g-ma03",
      "ec-study-l03",
      "ec-study-l04",
      "ec-l08",
      "ec-l11",
    ],
    prerequisites: ["directions"],
  },

  {
    id: "dialogue",
    track: "Listening",
    title: "Diálogos Escolares, Contraste e Pedidos Indiretos",
    subtitlePt: "Entenda o que os falantes realmente querem dizer por trás de recusas educadas e perguntas indiretas.",
    levelRange: "Fácil → Nível 5",
    summaryPt:
      "Nos diálogos entre alunos, professores e orientadores do ELTiS, nem tudo é dito de forma seca. As pessoas suavizam recusas com 'I'd love to, but...' e fazem pedidos usando perguntas educadas como 'Would you mind...?' ou 'Could you...?'. Saber ler a intenção real garante acertos seguros.",
    sections: [
      {
        id: "di-virada-but",
        headingPt: "1. Recusa educada e a virada do 'but'",
        bodyPt:
          "Em inglês escolar, é comum começar concordando ou mostrando simpatia ('I'd love to...', 'That sounds great...') e logo depois usar but / actually / unfortunately para dar a resposta real. O que decide o que vai acontecer quase sempre vem DEPOIS da virada.",
        formulaEn: "Cortesia inicial ('I'd love to') + BUT + decisão real ('I promised to help...')",
        tipPt: "Não marque 'ela vai aceitar' só porque ouviu 'I'd love to' no primeiro segundo — espere a segunda metade da fala!",
      },
      {
        id: "di-pedidos-indiretos",
        headingPt: "2. Pedidos disfarçados de pergunta (Indirect Requests)",
        bodyPt:
          "Perguntas como 'Would you mind sending...?', 'Could you possibly...?', 'Do you think you could...?' ou comentários como 'It's a bit loud in here' funcionam na prática como pedidos de ação, não como perguntas literais de sim/não.",
        formulaEn: "Would you mind + verbo-ing? = Por favor, você pode fazer isso?",
        tipPt: "Atenção à resposta de 'Would you mind...?': responder 'Not at all!' ou 'Of course not!' significa SIM, eu faço sem problema!",
      },
      {
        id: "di-decisao-final",
        headingPt: "3. Acompanhando quem concorda com qual plano",
        bodyPt:
          "Em diálogos de planejamento (trabalho em grupo, troca de horário, conselheiro escolar), a primeira sugestão muitas vezes é descartada. Preste atenção no fechamento ('Let's go with...', 'Sounds like a plan', 'Okay, I'll handle...') para saber a decisão final.",
        formulaEn: "Sugestão 1 → Obstáculo (but / actually) → Solução final combinada",
        tipPt: "Identifique os dois papéis logo no início (ex.: aluno + bibliotecária, dois colegas de projeto) para saber quem fará cada tarefa.",
      },
    ],
    examples: [
      {
        audioId: "topic-ex-11",
        sentenceEn: "I'd love to join you, but I promised to help at the library.",
        translationPt: "Eu adoraria ir com você, mas prometi ajudar na biblioteca.",
        breakdownPt: "I'd love to mostra boa vontade; but introduz o compromisso que impede de aceitar o convite.",
      },
      {
        audioId: "topic-ex-12",
        sentenceEn: "Would you mind sending the updated file before lunch?",
        translationPt: "Você se importaria de enviar o arquivo atualizado antes do almoço?",
        breakdownPt: "Would you mind + -ing é um pedido educado: a ação esperada é enviar o arquivo antes do almoço.",
      },
      {
        sentenceEn: "A: Should we print the slides tonight? B: Actually, the teacher said we only need the digital copy.",
        translationPt: "A: Devemos imprimir os slides hoje à noite? B: Na verdade, a professora disse que só precisamos da cópia digital.",
        breakdownPt: "Actually corrige a ideia inicial com delicadeza — o grupo NÃO vai imprimir os slides.",
        contrastEn: "Ideia inicial (imprimir) → Correção com actually (só cópia digital)",
      },
      {
        sentenceEn: "Why don't we split the research so you cover the timeline and I handle the graphs?",
        translationPt: "Por que não dividimos a pesquisa para você cobrir a linha do tempo e eu cuidar dos gráficos?",
        breakdownPt: "Why don't we...? não é reclamação — é uma sugestão colaborativa de divisão de tarefas.",
      },
    ],
    ptBrTraps: [
      {
        wrongEn: "Achar que 'Not at all!' em resposta a 'Would you mind helping me?' significa recusa.",
        rightEn: "'Not at all' = 'Não me importo nem um pouco' → a pessoa ACEITOU ajudar!",
        whyPt: "A tradução literal confunde porque mind significa 'importar-se/incomodar-se'. Dizer 'não' significa que não incomoda.",
      },
      {
        wrongEn: "Marcar a primeira opção sugerida no diálogo ignorando a mudança de plano no final.",
        rightEn: "Ouvir o diálogo até a última fala para confirmar qual plano os dois aceitaram.",
        whyPt: "O ELTiS coloca a primeira sugestão descartada como alternativa isca para testar se você ouviu até o fim.",
      },
    ],
    points: [
      {
        audioId: "topic-ex-11",
        example: "I'd love to join you, but I promised to help at the library.",
        explanation:
          "I'd love to transmite boa vontade. But introduz o compromisso que impede a pessoa de aceitar o convite.",
      },
      {
        audioId: "topic-ex-12",
        example: "Would you mind sending the updated file before lunch?",
        explanation:
          "Would you mind + verbo em -ing é uma maneira educada de pedir que alguém faça algo. Neste caso, a ação esperada é enviar a versão atualizada antes do almoço.",
      },
    ],
    videoEpisodeId: "ep03-listening-dialogos-palestras",
    grammarTopicId: "implicit-requests",
    sparkyLessonId: "c1-interacao-03",
    guidedQuestionIds: ["ec-g-di01", "ec-g-di02", "ec-g-di03"],
    eltisQuestionIds: ["ec-study-l05", "ec-study-l06", "ec-l16", "ec-l17"],
    questionIds: [
      "ec-g-di01",
      "ec-g-di02",
      "ec-g-di03",
      "ec-study-l05",
      "ec-study-l06",
      "ec-l16",
      "ec-l17",
    ],
    prerequisites: ["directions"],
  },

  {
    id: "lectures",
    track: "Listening",
    title: "Palestras Acadêmicas, Transições e Ideia Principal",
    subtitlePt: "Acompanhe explicações mais longas identificando o tema central, cadeias de causa e ressalvas.",
    levelRange: "Fácil → Nível 5",
    summaryPt:
      "Nas minipalestras de ciências, história e orientação escolar do ELTiS, o segredo é ouvir como um mapa mental: a abertura apresenta o tema principal, os marcadores de transição anunciam exemplos ou causas (because, for instance, as a result), e expressões de ressalva (that said, however) mostram limites da conclusão.",
    sections: [
      {
        id: "lc-abertura-tema",
        headingPt: "1. Abertura da palestra: capture o tema nos primeiros 10 segundos",
        bodyPt:
          "Professores quase sempre anunciam o assunto logo no começo com frases-sinal: 'Today we're going to look at...', 'Let's talk about why...', 'One key reason...'. Essa abertura geralmente responde diretamente às perguntas de ideia principal (What is the talk mainly about?).",
        formulaEn: "Abertura ('Today we'll look at...') → Ideia principal da palestra",
        tipPt: "Mesmo se perder um termo técnico no meio, volte sempre para o tema anunciado no início e retomado no final.",
      },
      {
        id: "lc-causa-efeito",
        headingPt: "2. Cadeias de causa e efeito (Because → As a result)",
        bodyPt:
          "Em palestras de biologia, geografia e história, um fenômeno desencadeia o seguinte: A causa B, que causa C. Fique atento a because, since, leads to, causes, as a result e therefore para não inverter o que causou o quê.",
        formulaEn: "Causa (because / since) → Consequência (as a result / leads to / therefore)",
        tipPt: "Use setinhas curtas nas suas anotações: 'lago raso → esquenta rápido → algas mais cedo'.",
      },
      {
        id: "lc-ressalvas",
        headingPt: "3. Ressalvas e limites da conclusão (That said / Keep in mind)",
        bodyPt:
          "No nível 4 e 5, o professor apresenta um resultado positivo e depois faz uma ressalva importante usando that said, however, keep in mind ou only. Essa ressalva quase sempre vira pergunta sobre a atitude do falante ou o próximo passo necessário.",
        formulaEn: "Resultado promissor + That said / However + limite ou cuidado",
        tipPt: "Quando ouvir 'That said...' ou 'Keep in mind...', redobre a atenção: ali costuma estar a resposta da última questão!",
      },
    ],
    examples: [
      {
        audioId: "topic-ex-13",
        sentenceEn: "Because the pond was shallower, it warmed faster. As a result, the algae grew earlier.",
        translationPt: "Como o lago era mais raso, ele aqueceu mais rápido. Como resultado, as algas cresceram mais cedo.",
        breakdownPt: "Cadeia de 3 elos marcada por because (causa) e as a result (efeito final).",
      },
      {
        audioId: "topic-ex-14",
        sentenceEn: "The results are promising. That said, we tested only one species.",
        translationPt: "Os resultados são promissores. Dito isso, testamos apenas uma espécie.",
        breakdownPt: "That said introduz uma ressalva; only one species mostra que ainda é preciso testar outras espécies.",
      },
      {
        sentenceEn: "Today we're looking at how urban trees lower street temperatures during summer.",
        translationPt: "Hoje vamos observar como árvores urbanas reduzem a temperatura das ruas durante o verão.",
        breakdownPt: "Frase típica de abertura que entrega a ideia principal logo de cara.",
      },
      {
        sentenceEn: "For instance, neighborhoods with wide tree canopies measured three degrees cooler at noon.",
        translationPt: "Por exemplo, bairros com copas de árvores largas registraram três graus a menos ao meio-dia.",
        breakdownPt: "For instance sinaliza que o dado é um exemplo que sustenta a ideia principal, e não um novo assunto.",
        contrastEn: "Ideia principal (árvores reduzem calor) → Exemplo (3 graus a menos)",
      },
    ],
    ptBrTraps: [
      {
        wrongEn: "Confundir um exemplo citado no meio da palestra com a ideia principal do áudio inteiro.",
        rightEn: "Separar o tema geral (anunciado no início) dos exemplos introduzidos por 'for example / for instance'.",
        whyPt: "Distratores de palestra pegam um exemplo verdadeiro citado no áudio, mas estreito demais para resumir a aula toda.",
      },
      {
        wrongEn: "Ignorar 'That said' ou 'However' no final e achar que o professor está 100% convencido sem ressalvas.",
        rightEn: "Ouvir o fechamento da palestra para captar limitações, exceções ou próximos passos.",
        whyPt: "Em inglês acadêmico, expressões curtas como 'that said' mudam drasticamente a força da conclusão.",
      },
    ],
    points: [
      {
        audioId: "topic-ex-13",
        example: "Because the pond was shallower, it warmed faster. As a result, the algae grew earlier.",
        explanation:
          "Because introduz a causa, enquanto as a result apresenta o efeito. Aqui, a pouca profundidade acelera o aquecimento, que por sua vez antecipa o crescimento das algas.",
      },
      {
        audioId: "topic-ex-14",
        example: "The results are promising. That said, we tested only one species.",
        explanation:
          "That said introduz uma ressalva ao que acabou de ser dito. Only one species limita o alcance da conclusão a uma espécie.",
      },
    ],
    videoEpisodeId: "ep03-listening-dialogos-palestras",
    grammarTopicId: "cause-result",
    sparkyLessonId: "b1-leitura-05",
    guidedQuestionIds: ["ec-g-lc01", "ec-g-lc02", "ec-g-lc03"],
    eltisQuestionIds: ["ec-study-l07", "ec-study-l08", "ec-l22", "ec-l25"],
    questionIds: [
      "ec-g-lc01",
      "ec-g-lc02",
      "ec-g-lc03",
      "ec-study-l07",
      "ec-study-l08",
      "ec-l22",
      "ec-l25",
    ],
    prerequisites: ["directions", "connectors"],
  },
];

export function getStudyTopicById(id: string): EltisStudyTopic | undefined {
  return ELTIS_STUDY_TOPICS.find((topic) => topic.id === id);
}

export function getStudyTopicsByTrack(track: EltisStudyTrack): EltisStudyTopic[] {
  return ELTIS_STUDY_TOPICS.filter((topic) => topic.track === track);
}
