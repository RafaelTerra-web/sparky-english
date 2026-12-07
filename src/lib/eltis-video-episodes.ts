import type {
  EltisVideoEpisode,
  EltisVideoMetadata,
  EltisVideoPracticeCta,
  EltisVideoScene,
  EltisVideoSceneDef,
  EltisVideoTrack,
} from "./eltis-coach-types.ts";
import { getDemoVideoByEpisodeId } from "./eltis-demo-videos.ts";
import { ELTIS_VIDEO_TIMINGS } from "./eltis-video-timings.ts";

export type {
  EltisVideoEpisode,
  EltisVideoMetadata,
  EltisVideoPracticeCta,
  EltisVideoScene,
  EltisVideoSceneDef,
  EltisVideoTrack,
};

type RawEpisodeDef = Omit<EltisVideoEpisode, "durationSec" | "scenes" | "audioSrc"> & {
  track: EltisVideoTrack;
  scenes: EltisVideoSceneDef[];
};

const RAW_EPISODES: RawEpisodeDef[] = [
  // =========================================================================
  // TRACK 1: AULAS DE INGLÊS (APRENDA ANTES DE PRATICAR) — english_foundations
  // =========================================================================
  {
    id: "fn01-simple-past",
    number: "01",
    tag: "AULA 01 · Passado Simples",
    title: "Simple Past na Prática",
    summary:
      "Aprenda do zero como falar de ações concluídas no passado: verbos regulares com -ed, irregulares essenciais, negativas e perguntas com did e was/were.",
    takeaway:
      "Ação concluída com tempo definido no passado pede Simple Past; com did ou didn't, o verbo principal volta à forma base.",
    accent: "#38bdf8",
    illustration: "/illustrations/eltis/fn01-simple-past.png",
    track: "english_foundations",
    studyTopicId: "simple-past",
    grammarTopicId: "simple-past",
    sparkyLessonId: "a2-passado-02",
    guidedQuestionIds: ["ec-g-sp01", "ec-g-sp02", "ec-g-sp03", "ec-g-sp04"],
    eltisQuestionIds: ["ec-e-sp01", "ec-e-sp02", "ec-e-sp03"],
    practiceCta: {
      label: "Praticar fácil · Simple Past na Prática",
      kind: "launch",
      request: {
        labelPt: "Fácil · Simple Past na Prática",
        levelMode: "easy",
        questionIds: ["ec-g-sp01", "ec-g-sp02", "ec-g-sp03", "ec-g-sp04"],
        topicId: "simple-past",
        videoEpisodeId: "fn01-simple-past",
      },
    },
    scenes: [
      {
        id: "fn01-s1-gancho",
        label: "Por que importa",
        subtitle:
          "Simple Past descreve ações que começaram e terminaram num momento fechado do passado (yesterday, last week, in 2022).",
        narrationPt:
          "Oi! Que bom ter você na nossa primeira aula de inglês. Hoje você vai dominar o Simple Past, o tempo verbal que aparece em quase toda história, diálogo e texto de ciências no Éltis. Pense no Simple Past como uma fotografia congelada no álbum: a ação começou lá atrás, terminou lá atrás e ficou num tempo fechado, como ontem, semana passada ou em dois mil e vinte e dois. Quando você entende essa foto fechada, ler e ouvir em inglês fica muito mais leve.",
        defaultDurationSec: 31,
      },
      {
        id: "fn01-s2-mecanica",
        label: "Como funciona",
        subtitle:
          "Afirmativa: verbo + -ed (regular) ou 2ª coluna (went, wrote, saw). Negativa/Pergunta: didn't / Did + forma base. To be: was / were.",
        narrationPt:
          "Vamos montar a engrenagem peça por peça. Na frase afirmativa, os verbos regulares ganham e d no final, como finished e studied. Já os irregulares mudam de forma, como go que vira went, write que vira wrote, e see que vira saw. Agora vem o segredo de ouro: para negar ou perguntar, chamamos o auxiliar did ou didn't, e o verbo principal volta imediatamente para a forma normal. Só o verbo to be trabalha sozinho, usando was no singular e were no plural.",
        defaultDurationSec: 32,
      },
      {
        id: "fn01-s3-transformacao",
        label: "Passo a passo",
        subtitle:
          "Afirmativa: 'Maya wrote the report.' → Negativa: 'Maya didn't write the report.' → Pergunta: 'Did Maya write the report?' · To be: 'The notes were clear.'",
        narrationPt:
          "Observe a transformação acontecendo passo a passo com a mesma frase. Começamos na afirmativa: Maya wrote the report yesterday. Repare no verbo irregular wrote no passado. Agora vamos transformar em negativa: entra didn't na frente e wrote volta na hora para write: Maya didn't write the report yesterday. Para virar pergunta, colocamos Did no começo: Did Maya write the report? E com o verbo to be, nada de did: The notes were clear, e na negativa, The notes weren't clear.",
        defaultDurationSec: 32,
      },
      {
        id: "fn01-s4-contexto",
        label: "Exemplo escolar",
        subtitle:
          "Relatório de Ciências: 'Last Friday, our class tested two water samples. The first sample stayed clear, so we recorded the data and didn't repeat the trial.'",
        narrationPt:
          "Veja como o Simple Past aparece de verdade num texto escolar do Éltis, num relatório de ciências: Last Friday, our class tested two water samples. The first sample stayed clear, so we recorded the data and didn't repeat the trial. Olhe a pista de tempo logo no início: Last Friday, sexta passada, tempo fechado! Por isso todos os verbos seguem em linha reta no passado: tested, stayed, recorded e a negativa didn't repeat com o verbo na forma base.",
        defaultDurationSec: 31,
      },
      {
        id: "fn01-s5-armadilha",
        label: "Armadilhas BR",
        subtitle:
          "Armadilha 1: 'She didn't went' × → 'She didn't go' ✓ · Armadilha 2: 'Did you was late?' × → 'Were you late?' ✓",
        narrationPt:
          "Atenção a duas armadilhas clássicas de brasileiros. Armadilha número um: dobrar o passado na mesma frase. Muita gente fala she didn't went ou did you studied. Nunca faça isso! O auxiliar did já carregou o passado sozinho, então o verbo principal fica limpo: she didn't go e did you study. Armadilha número dois: colocar did junto com was ou were. Errado dizer did you was late! O verbo to be faz a própria pergunta: Were you late?",
        defaultDurationSec: 31,
      },
      {
        id: "fn01-s6-desafio",
        label: "Desafio guiado",
        subtitle:
          "Desafio: 'Yesterday, the biology club ___ (not / bring) the microscope.' (didn't brought vs didn't bring) · Pista: yesterday + didn't → Resposta: 'didn't bring'!",
        narrationPt:
          "Hora do seu desafio guiado! Complete a frase mentalmente: Yesterday, the biology club, espaço, the microscope, usando a forma negativa do verbo bring. As opções são didn't brought ou didn't bring. Pense comigo na pista: temos yesterday marcando passado fechado e uma frase negativa com didn't, que já carrega o passado. A resposta certa é didn't bring! Porque depois de didn't, o verbo volta sempre à forma base bring, nunca brought. Mandou muito bem!",
        defaultDurationSec: 30,
      },
      {
        id: "fn01-s7-resumo",
        label: "Resumo + Treino",
        subtitle:
          "1) Tempo fechado = Simple Past · 2) Did/didn't devolve o verbo à forma base · 3) Was/were dispensa did. Clique abaixo: Praticar Fácil (1–2) e Modelo ELTiS (3–5)!",
        narrationPt:
          "Para fechar e nunca mais esquecer, guarde três regras de bolso. Primeira: ação concluída com data ou momento fechado pede Simple Past. Segunda: usou did ou didn't, o verbo principal volta na hora para a forma base, sem e d e sem segunda coluna. Terceira: com was e were, nunca misture did. Agora clique no botão de treino fácil níveis um e dois logo abaixo para aquecer, e depois encare as questões modelo Éltis de níveis três a cinco!",
        defaultDurationSec: 30,
      },
    ],
  },
  {
    id: "fn02-simple-present-continuous",
    number: "02",
    tag: "AULA 02 · Presente",
    title: "Simple Present vs. Present Continuous",
    summary:
      "Domine a diferença entre hábitos, regras escolares e fatos científicos (Simple Present) versus ações acontecendo agora ou temporárias (Present Continuous).",
    takeaway:
      "Rotina e fatos gerais usam Simple Present (com -s em he/she/it); ações em andamento agora usam am/is/are + verbo com -ing.",
    accent: "#34d399",
    illustration: "/illustrations/eltis/fn02-present.png",
    track: "english_foundations",
    studyTopicId: "present-tenses",
    grammarTopicId: "simple-present",
    sparkyLessonId: "a1-rotina-01",
    guidedQuestionIds: ["ec-g-pt01", "ec-g-pt02", "ec-g-pt03"],
    eltisQuestionIds: ["ec-e-pt01", "ec-e-pt02", "ec-r11", "ec-r12"],
    practiceCta: {
      label: "Praticar fácil · Simple Present vs. Present Continuous",
      kind: "launch",
      request: {
        labelPt: "Fácil · Simple Present vs. Present Continuous",
        levelMode: "easy",
        questionIds: ["ec-g-pt01", "ec-g-pt02", "ec-g-pt03"],
        topicId: "present-tenses",
        videoEpisodeId: "fn02-simple-present-continuous",
      },
    },
    scenes: [
      {
        id: "fn02-s1-gancho",
        label: "Por que importa",
        subtitle:
          "Simple Present = rotina, regras e fatos científicos (mural fixo). Present Continuous = ação ao vivo agora ou temporária (câmera ligada).",
        narrationPt:
          "No inglês escolar e nas provas do Éltis, escolher entre Simple Present e Present Continuous muda completamente o sentido da história. Use esta imagem mental muito simples: o Simple Present é como o mural de horários da escola — ele mostra rotinas, hábitos e fatos científicos que são sempre verdade, como a água ferver a cem graus. Já o Present Continuous é uma câmera filmando ao vivo: mostra algo que está acontecendo neste exato momento ou um projeto temporário desta semana.",
        defaultDurationSec: 32,
      },
      {
        id: "fn02-s2-mecanica",
        label: "Como funciona",
        subtitle:
          "Simple Present: He/She/It + verbo com -s/-es (does / doesn't). Present Continuous: am / is / are + verbo-ing.",
        narrationPt:
          "Vamos ver como cada fórmula é montada. No Simple Present, com I, you, we e they o verbo fica intacto, mas com he, she e it ele ganha s ou e s no final, como the bus arrives e she studies. Para negar ou perguntar, usamos do ou does, e o verbo principal perde o s. Já no Present Continuous, você precisa sempre de duas peças inseparáveis: o verbo to be, am, is ou are, mais o verbo principal com i n g.",
        defaultDurationSec: 32,
      },
      {
        id: "fn02-s3-transformacao",
        label: "Passo a passo",
        subtitle:
          "Rotina: 'Every Tuesday, Leo reads in the library' (doesn't read) → Agora: 'Right now, Leo is reading a physics guide' (isn't reading).",
        narrationPt:
          "Veja a mesma pessoa mudando de rotina para ação ao vivo passo a passo. Na rotina de toda terça-feira: Every Tuesday, Leo reads in the library. Como Leo é he e a pista é every Tuesday, colocamos s em reads; na negativa vira Leo doesn't read. Agora ligue a câmera ao vivo: Right now, Leo is reading a physics guide. Entrou right now, então trocamos para is mais reading; e na negativa fica Leo isn't reading right now.",
        defaultDurationSec: 31,
      },
      {
        id: "fn02-s4-contexto",
        label: "Exemplo escolar",
        subtitle:
          "Aula de Ciências: 'Plants normally absorb sunlight through their leaves. This week, our class is measuring how shade slows that process.'",
        narrationPt:
          "No Éltis, os dois presentes costumam aparecer lado a lado no mesmo parágrafo de ciências! Leia este exemplo real de aula: Plants normally absorb sunlight through their leaves. This week, our class is measuring how shade slows that process. Olhe a lógica cristalina: a primeira frase traz normally e uma lei geral da biologia, por isso Simple Present em absorb. A segunda traz this week, um experimento temporário em andamento, por isso Present Continuous em is measuring.",
        defaultDurationSec: 31,
      },
      {
        id: "fn02-s5-armadilha",
        label: "Armadilhas BR",
        subtitle:
          "Armadilha 1: 'The sensor measure heat' × → 'The sensor measures heat' ✓ · Armadilha 2: 'I am knowing the answer' × → 'I know the answer' ✓",
        narrationPt:
          "Cuidado com duas armadilhas brasileiras muito comuns. Primeira armadilha: esquecer o s quando o sujeito é singular sem ser pessoa, como a máquina, a escola ou o sensor. Errado escrever the sensor measure heat; como sensor equivale a it, o certo é the sensor measures heat. Segunda armadilha: colocar i n g em verbos de estado mental, como know, believe, understand e prefer. Nunca diga I am knowing ou she is preferring; use sempre I know e she prefers.",
        defaultDurationSec: 32,
      },
      {
        id: "fn02-s6-desafio",
        label: "Desafio guiado",
        subtitle:
          "Desafio: 'Usually Anna walks to school, but today she ___ (take) the bus.' (takes vs is taking) · Pista: 'but today' (temporário) → Resposta: 'is taking'!",
        narrationPt:
          "Desafio guiado na tela! Leia com calma e complete a frase: Usually Anna walks to school, but today she, espaço, the bus. Entre as duas opções, você escolheria takes ou is taking? Olhe a pista de contraste bem no meio: usually marca a rotina, mas but today indica algo temporário. A resposta certa é is taking! Como hoje ela mudou a rotina, usamos is mais verbo com i n g para a ação temporária. Excelente!",
        defaultDurationSec: 30,
      },
      {
        id: "fn02-s7-resumo",
        label: "Resumo + Treino",
        subtitle:
          "1) Rotina/fato = Simple Present (+ -s em he/she/it) · 2) Agora/temporário = am/is/are + -ing · 3) Verbos de estado sem -ing. Pratique abaixo!",
        narrationPt:
          "Vamos fechar com três lembretes rápidos para acertar de primeira. Primeiro: rotina, horário fixo e fato científico pedem Simple Present, sempre checando o s com he, she e it. Segundo: ação acontecendo agora ou nesta semana pede am, is ou are mais verbo com i n g. Terceiro: verbos de estado como know, believe e prefer ficam no Simple Present, nunca com i n g. Clique agora no treino fácil níveis um e dois abaixo e depois avance para o modelo Éltis!",
        defaultDurationSec: 31,
      },
    ],
  },
  {
    id: "fn03-present-perfect-vs-past",
    number: "03",
    tag: "AULA 03 · Armadilha BR",
    title: "Present Perfect vs. Simple Past",
    summary:
      "Vença de vez a maior armadilha para brasileiros: quando usar have/has + particípio (conexão com o presente) versus Simple Past (tempo fechado no passado).",
    takeaway:
      "Tempo fechado (yesterday, in 2021, ago) exige Simple Past; ação ligada ao agora (since, for, already, yet, ever) pede Present Perfect.",
    accent: "#f472b6",
    illustration: "/illustrations/eltis/fn03-present-perfect.png",
    track: "english_foundations",
    studyTopicId: "present-perfect-vs-past",
    grammarTopicId: "present-perfect",
    sparkyLessonId: "a2-experiencias-01",
    guidedQuestionIds: ["ec-g-pp01", "ec-g-pp02", "ec-g-pp03", "ec-g-pp04"],
    eltisQuestionIds: ["ec-e-pp01", "ec-e-pp02", "ec-e-pp03"],
    practiceCta: {
      label: "Praticar fácil · Present Perfect vs. Simple Past",
      kind: "launch",
      request: {
        labelPt: "Fácil · Present Perfect vs. Simple Past",
        levelMode: "easy",
        questionIds: ["ec-g-pp01", "ec-g-pp02", "ec-g-pp03", "ec-g-pp04"],
        topicId: "present-perfect-vs-past",
        videoEpisodeId: "fn03-present-perfect-vs-past",
      },
    },
    scenes: [
      {
        id: "fn03-s1-gancho",
        label: "Por que importa",
        subtitle:
          "Simple Past = porta fechada no passado (quando aconteceu). Present Perfect = ponte ligando o passado ao AGORA (ainda vale hoje!).",
        narrationPt:
          "Chegamos à dúvida número um de estudantes brasileiros no Éltis: Present Perfect versus Simple Past. Em português a gente usa quase sempre o mesmo passado, mas em inglês a diferença é visual e super clara. Imagine o Simple Past como uma porta fechada lá atrás: você diz exatamente quando o evento aconteceu e pronto. Já o Present Perfect é uma ponte que liga o passado até o presente — a ação começou antes e continua viva hoje, ou o resultado dela importa neste momento.",
        defaultDurationSec: 32,
      },
      {
        id: "fn03-s2-mecanica",
        label: "Como funciona",
        subtitle:
          "Present Perfect: have / has + particípio (3ª coluna: written, been, studied). Pistas: since, for, already, yet, ever, recently. Simple Past: yesterday, ago, in 2021.",
        narrationPt:
          "Veja a fórmula do Present Perfect. Você combina o auxiliar have para I, you, we e they, ou has para he, she e it, mais o verbo na terceira coluna, o particípio passado — como have finished, has studied ou has written. E repare nas palavras-chave amigas dessa ponte: since marca quando começou, for marca a duração até agora, além de already, yet, ever e recently. Já yesterday, last month, ago e datas fechadas pertencem sempre ao Simple Past.",
        defaultDurationSec: 32,
      },
      {
        id: "fn03-s3-transformacao",
        label: "Passo a passo",
        subtitle:
          "Ponto fechado (2022): 'The school installed solar panels in 2022.' → Ponte até hoje: 'has used since 2022' / 'has used for four years.'",
        narrationPt:
          "Vamos ver essa linha do tempo se transformar passo a passo. Primeiro, um ponto fechado no passado: The school installed solar panels in twenty twenty-two. Só estamos contando o dia da instalação, então Simple Past em installed. Agora puxamos a ponte de dois mil e vinte e dois até hoje: The school has used solar panels since twenty twenty-two. Quer falar da duração até hoje? Troque since por for: The school has used solar panels for four years!",
        defaultDurationSec: 31,
      },
      {
        id: "fn03-s4-contexto",
        label: "Exemplo escolar",
        subtitle:
          "Jornal escolar: 'In 2023, the robotics club won its first regional prize. Since then, twelve new students have joined the team.'",
        narrationPt:
          "Veja como o Éltis mistura os dois tempos no mesmo texto de jornal escolar para testar se você percebe a diferença: In twenty twenty-three, the robotics club won its first regional prize. Since then, twelve new students have joined the team. Na primeira frase, a data fechada in twenty twenty-three exige Simple Past em won. Na segunda frase, since then abre a ponte até o presente, mostrando que a equipe cresceu e continua com esses doze novos alunos: have joined.",
        defaultDurationSec: 32,
      },
      {
        id: "fn03-s5-armadilha",
        label: "Armadilhas BR",
        subtitle:
          "Armadilha 1: 'I have finished yesterday' × → 'I finished yesterday' ✓ · Armadilha 2: 'I study here for 3 years' × → 'I have studied here for 3 years' ✓",
        narrationPt:
          "Fique de olho em duas armadilhas que derrubam muitos brasileiros. Armadilha um: misturar Present Perfect com data fechada. Nunca diga I have finished the essay yesterday! Se apareceu yesterday ou last night, a porta fechou: diga apenas I finished the essay yesterday. Armadilha dois: traduzir eu estudo aqui há três anos usando presente simples. Errado dizer I study here for three years! Como começou no passado e segue até hoje, em inglês é obrigatório dizer I have studied here for three years.",
        defaultDurationSec: 32,
      },
      {
        id: "fn03-s6-desafio",
        label: "Desafio guiado",
        subtitle:
          "Desafio: 'Our club ___ (collect) 200 books since March.' (collected vs has collected) · Pista: 'since March' + singular → Resposta: 'has collected'!",
        narrationPt:
          "Agora é sua vez no desafio guiado! Leia a frase e escolha a opção correta: Our club, espaço, two hundred books since March. Você preencheria a lacuna com collected ou com has collected? Pare um segundo e olhe a pista de tempo no final: since March liga março diretamente até o presente, e our club é um sujeito singular. A resposta certa é has collected! Porque since exige Present Perfect com has mais particípio, mostrando uma coleta ainda ligada ao agora.",
        defaultDurationSec: 31,
      },
      {
        id: "fn03-s7-resumo",
        label: "Resumo + Treino",
        subtitle:
          "1) Data fechada (yesterday, in 2021, ago) = Simple Past · 2) Ligado ao agora (since, for, yet, already) = have/has + particípio · 3) Nunca misture have com yesterday. Treine abaixo!",
        narrationPt:
          "Para consolidar este tema de ouro, leve três regras com você. Primeira: apareceu data fechada como yesterday, ago ou um ano específico, vá direto de Simple Past. Segunda: apareceu ponte até hoje com since, for, already, yet ou ever, use have ou has mais o particípio. Terceira: nunca junte Present Perfect com tempo fechado e nunca use presente simples para duração até hoje. Clique abaixo no treino fácil níveis um e dois e depois teste no modelo Éltis!",
        defaultDurationSec: 30,
      },
    ],
  },
  {
    id: "fn04-conectivos-ideias",
    number: "04",
    tag: "AULA 04 · Conectivos",
    title: "Conectivos e Relações entre Ideias",
    summary:
      "Entenda como conectivos de contraste, causa, consequência, adição e condição funcionam como placas de trânsito em frases e textos do ELTiS.",
    takeaway:
      "Identifique primeiro a relação lógica (contraste, causa, efeito ou condição) e depois confira se vem frase completa ou substantivo.",
    accent: "#a78bfa",
    illustration: "/illustrations/eltis/fn04-connectors.png",
    track: "english_foundations",
    studyTopicId: "connectors",
    grammarTopicId: "linking-words",
    sparkyLessonId: "b1-argumentos-02",
    guidedQuestionIds: ["ec-g-cn01", "ec-g-cn02", "ec-g-cn03", "ec-g-cn04"],
    eltisQuestionIds: ["ec-study-r01", "ec-study-r02", "ec-r13", "ec-r16"],
    practiceCta: {
      label: "Praticar fácil · Conectivos e Relações entre Ideias",
      kind: "launch",
      request: {
        labelPt: "Fácil · Conectivos e Relações entre Ideias",
        levelMode: "easy",
        questionIds: ["ec-g-cn01", "ec-g-cn02", "ec-g-cn03", "ec-g-cn04"],
        topicId: "connectors",
        videoEpisodeId: "fn04-conectivos-ideias",
      },
    },
    scenes: [
      {
        id: "fn04-s1-gancho",
        label: "Por que importa",
        subtitle:
          "Conectivos são placas de trânsito do texto: avisam se a próxima ideia vai virar (contraste), explicar (causa), concluir (efeito) ou impor condição.",
        narrationPt:
          "Se existe um assunto que turbina tanto gramática quanto interpretação de texto no Éltis, esse assunto é conectivos. Pense nos conectivos como placas de trânsito numa estrada entre duas frases. Antes mesmo de terminar o parágrafo, a placa já te avisa o caminho: vai fazer uma curva fechada de contraste, explicar o motivo por trás de um fato, mostrar a consequência final ou impor uma condição obrigatória? Quem lê as placas nunca se perde no meio da prova.",
        defaultDurationSec: 31,
      },
      {
        id: "fn04-s2-mecanica",
        label: "Como funciona",
        subtitle:
          "Contraste: although (+ frase), despite (+ substantivo/-ing), however (nova frase). Causa: because / since. Efeito: so / therefore. Condição: if / unless (= se não).",
        narrationPt:
          "Organize os quatro grandes grupos de placas na memória. No grupo de contraste, temos although e even though antes de sujeito mais verbo, despite antes de substantivo ou verbo com i n g, e however iniciando uma nova frase após ponto ou ponto e vírgula. No grupo de causa, usamos because e since. Para consequência, usamos so e therefore, que significa portanto. E na condição, além de if, guarde unless, que significa a menos que, ou seja, se não.",
        defaultDurationSec: 32,
      },
      {
        id: "fn04-s3-transformacao",
        label: "Passo a passo",
        subtitle:
          "Mesma ideia, 3 placas de contraste: 'Although it rained, we played.' → 'Despite the rain, we played.' → 'It rained; however, we played.'",
        narrationPt:
          "Veja a mesma ideia de contraste trocando de roupa passo a passo conforme a estrutura muda. Primeira versão: Although it rained, we played. Repare que depois de although existe sujeito it e verbo rained. Agora vamos enxugar it rained para o substantivo the rain: sai although e entra despite — Despite the rain, we played. Terceira forma: separamos com ponto e vírgula e ligamos com however — It rained; however, we played. Mesma ideia lógica, gramática perfeita em cada encaixe!",
        defaultDurationSec: 31,
      },
      {
        id: "fn04-s4-contexto",
        label: "Exemplo escolar",
        subtitle:
          "Comunicado escolar: 'Because heavy wind damaged the gym roof, practice was canceled; therefore, players must meet in Room 12 unless the coach emails an update.'",
        narrationPt:
          "Olhe como três placas trabalham juntas num único comunicado típico de High School no Éltis: Because heavy wind damaged the gym roof, basketball practice was canceled; therefore, players must meet in Room twelve unless the coach emails an update. Veja o mapa completo: because explica a causa, o vento danificou o telhado; therefore aponta a consequência, reunir na sala doze; e unless cria a exceção, a menos que o técnico mande um aviso novo.",
        defaultDurationSec: 31,
      },
      {
        id: "fn04-s5-armadilha",
        label: "Armadilhas BR",
        subtitle:
          "Armadilha 1: 'Although it was late, but we stayed' × → 'Although it was late, we stayed' ✓ · Armadilha 2: 'Despite of the rain' × → 'Despite the rain' ✓",
        narrationPt:
          "Atenção a duas armadilhas clássicas que custam pontos bobos na prova. Armadilha um: colocar although e but na mesma frase, tipo although it was late, but we stayed. Nunca duplique o contraste! Escolha só um deles: Although it was late, we stayed. Armadilha dois: escrever despite of por influência do português apesar de. Errado! A palavra despite já carrega o sentido inteiro sozinha, sem of: diga sempre despite the rain, ou então a forma longa in spite of the rain.",
        defaultDurationSec: 32,
      },
      {
        id: "fn04-s6-desafio",
        label: "Desafio guiado",
        subtitle:
          "Desafio: '___ the tight budget, the club built two robots.' (Although vs Despite) · Pista: contraste + só substantivo (sem verbo!) → Resposta: 'Despite'!",
        narrationPt:
          "Vamos testar agora no desafio guiado! Leia com atenção e complete o início desta frase: espaço, the tight budget, the club built two robots. Qual conectivo encaixa perfeitamente: Although ou Despite? Duas pistas rápidas: há contraste entre orçamento apertado e dois robôs, e depois da lacuna não existe verbo. A resposta certa é Despite! Quando vem apenas um substantivo sem verbo conjugado, usamos Despite; se houvesse sujeito e verbo, usaríamos although. Excelente!",
        defaultDurationSec: 30,
      },
      {
        id: "fn04-s7-resumo",
        label: "Resumo + Treino",
        subtitle:
          "1) Descubra a relação lógica (contraste, causa, efeito, condição) · 2) Olhe depois da lacuna (frase vs substantivo) · 3) Corte although+but e despite of. Pratique abaixo!",
        narrationPt:
          "Para dominar qualquer questão de conectivos em segundos, siga este checklist de três passos. Primeiro: leia as duas metades e decida a relação lógica — contraste, causa, consequência ou condição. Segundo: olhe imediatamente depois da lacuna para conferir se vem frase completa com verbo ou apenas substantivo. Terceiro: elimine na hora armadilhas proibidas como although junto com but e despite of. Agora clique no treino fácil níveis um e dois abaixo e depois avance para o modelo Éltis!",
        defaultDurationSec: 31,
      },
    ],
  },
  {
    id: "fn05-interpretacao-texto-zero",
    number: "05",
    tag: "AULA 05 · Leitura Fácil",
    title: "Interpretação de Texto do Zero",
    summary:
      "Aprenda um método simples em 3 etapas para entender textos em inglês desde o nível básico: ideia principal, informação explícita e palavras-chave sem travar.",
    takeaway:
      "Você não precisa traduzir cada palavra: ache Quem/O quê (tema), leia a pergunta primeiro e confirme a resposta numa frase exata do texto.",
    accent: "#fbbf24",
    illustration: "/illustrations/eltis/fn05-reading-basics.png",
    track: "english_foundations",
    studyTopicId: "reading-basics",
    grammarTopicId: "cause-result",
    sparkyLessonId: "a2-textos-02",
    guidedQuestionIds: ["ec-g-rb01", "ec-g-rb02", "ec-g-rb03", "ec-g-rb04"],
    eltisQuestionIds: ["ec-e-rb01", "ec-r23", "ec-r24", "ec-r25"],
    practiceCta: {
      label: "Praticar fácil · Interpretação de Texto do Zero",
      kind: "launch",
      request: {
        labelPt: "Fácil · Interpretação de Texto do Zero",
        levelMode: "easy",
        questionIds: ["ec-g-rb01", "ec-g-rb02", "ec-g-rb03", "ec-g-rb04"],
        topicId: "reading-basics",
        videoEpisodeId: "fn05-interpretacao-texto-zero",
      },
    },
    scenes: [
      {
        id: "fn05-s1-gancho",
        label: "Por que importa",
        subtitle:
          "Ler bem em inglês NÃO é traduzir 100% das palavras: é capturar o assunto geral, localizar palavras-chave e confirmar a frase-âncora.",
        narrationPt:
          "Muita gente trava quando vê um texto em inglês porque acredita que precisa traduzir cem por cento das palavras antes de olhar as perguntas. Respira fundo: ninguém lê assim na prova! Interpretar texto do zero é como usar um radar inteligente. Primeiro você descobre quem fala e qual é o tema geral do aviso ou artigo; depois você usa a própria pergunta como bússola para pousar exatamente na frase que guarda a resposta, sem pânico com palavras desconhecidas.",
        defaultDurationSec: 31,
      },
      {
        id: "fn05-s2-mecanica",
        label: "Como funciona",
        subtitle:
          "Método 3 Passos: 1) Título + 1ª frase = Ideia Principal · 2) Pergunta = 2 palavras-chave (Quem/Onde/Quando/Por quê) · 3) Varredura = Frase-âncora + sinônimos.",
        narrationPt:
          "Guarde este método em três passos que funciona do texto mais curto até o texto mais longo do Éltis. Passo um: leia o título e a primeira frase para capturar a ideia principal — sobre o que é este texto? Passo dois: vá à pergunta e circule duas palavras-chave concretas, como um local, um horário, um objeto ou um porquê. Passo três: passe o olho no texto até localizar a frase-âncora, lembrando que a alternativa certa muitas vezes usa sinônimos daquela frase.",
        defaultDurationSec: 32,
      },
      {
        id: "fn05-s3-transformacao",
        label: "Passo a passo",
        subtitle:
          "Aviso: 'Library Robotics Fair · Friday 3 PM · Students must show a valid ID at the front desk to borrow kits.' → Palavra-chave 'borrow kits' → Âncora: 'valid ID'!",
        narrationPt:
          "Vamos aplicar os três passos ao vivo num aviso da biblioteca: Library Robotics Fair, Friday at three p m. Students must show a valid ID at the front desk to borrow kits. Passo um: pelo título, o tema é a feira de robótica na sexta. Passo dois: a pergunta pede o que é obrigatório mostrar para pegar um kit. Passo três: localizamos borrow kits e grifamos a frase-âncora: must show a valid ID, ou seja, carteirinha válida!",
        defaultDurationSec: 31,
      },
      {
        id: "fn05-s4-contexto",
        label: "Exemplo escolar",
        subtitle:
          "Aviso escolar: 'The science room closes at 3:30 PM on Friday for floor waxing. Please drop off lab posters in Room 104 before noon.' → Pôsteres: Room 104!",
        narrationPt:
          "Veja como funciona num aviso escolar de dois detalhes parecidos, igualzinho ao Éltis: The science room closes at three thirty p m on Friday for floor waxing. Please drop off lab posters in Room one oh four before noon. Note que existem dois horários e duas salas! Se a pergunta pedir onde entregar os pôsteres na sexta, você não trava em floor waxing nem se confunde com três e meia: você busca lab posters e encontra direto Room one oh four, antes do meio-dia.",
        defaultDurationSec: 32,
      },
      {
        id: "fn05-s5-armadilha",
        label: "Armadilhas BR",
        subtitle:
          "Armadilha 1: 'Efeito espelho' (opção repete palavras do texto mas mistura horário/lugar!) × · Armadilha 2: Inventar detalhes fora do texto ×",
        narrationPt:
          "Cuidado com duas armadilhas que pegam muita gente na leitura. Primeira armadilha: o efeito espelho. A alternativa errada repete palavras idênticas do texto, como science room e three thirty, só que mistura o horário de fechar a sala com o horário de entregar os pôsteres! Sempre confira quem faz o quê. Segunda armadilha: escolher uma opção que parece fazer sentido na vida real, mas não está escrita no texto. No Éltis, a resposta certa sempre tem prova explícita na frase-âncora.",
        defaultDurationSec: 32,
      },
      {
        id: "fn05-s6-desafio",
        label: "Desafio guiado",
        subtitle:
          "Desafio: Por que a sala de ciências fecha às 15h30? A) Reunião de professores · B) Manutenção do piso ('for floor waxing') → Resposta: B!",
        narrationPt:
          "Desafio guiado usando o mesmo aviso da sala de ciências! Responda: por que a sala fecha às três e meia na sexta-feira? Opção A: para uma reunião de professores. Opção B: para limpeza e enceramento do piso. Olhe a pista bem depois do horário na primeira frase: aparece for floor waxing, onde floor é piso. A resposta certa é a letra B! Mesmo sem conhecer a palavra waxing, ligar floor ao contexto resolve a questão com cem por cento de segurança!",
        defaultDurationSec: 31,
      },
      {
        id: "fn05-s7-resumo",
        label: "Resumo + Treino",
        subtitle:
          "1) Título + 1ª frase revelam o tema · 2) Pergunta primeiro = palavras-chave na mão · 3) Confirme na frase-âncora (evite efeito espelho). Pratique abaixo!",
        narrationPt:
          "Leve estes três passos de leitura para todas as provas. Primeiro: capture o assunto geral pelo título e pela primeira frase sem tentar traduzir cada palavra. Segundo: use a pergunta para caçar duas palavras-chave e pousar direto na frase-âncora. Terceiro: desconfie de alternativas espelho que misturam horários ou inventam fatos fora do texto. Agora clique no treino fácil níveis um e dois logo abaixo para praticar textos curtos e depois encare as questões modelo Éltis!",
        defaultDurationSec: 30,
      },
    ],
  },
  {
    id: "fn06-passado-condicionais",
    number: "06",
    tag: "AULA 06 · Passado & Se",
    title: "Tempos no Passado e Condicionais",
    summary:
      "Construa a ponte do Simple Past para o Past Continuous (ação interrompida), Past Perfect (passado anterior ao passado) e Condicionais (If... will / would / had).",
    takeaway:
      "Past Continuous mostra a cena em andamento; Past Perfect marca o que veio ANTES; Condicionais combinam o tempo do 'If' com o resultado.",
    accent: "#c084fc",
    illustration: "/illustrations/eltis/fn06-past-conditionals.png",
    track: "english_foundations",
    studyTopicId: "grammar",
    grammarTopicId: "past-perfect",
    sparkyLessonId: "b2-autonomia-05",
    guidedQuestionIds: ["ec-g-gr01", "ec-g-gr02", "ec-g-gr03"],
    eltisQuestionIds: ["ec-study-r03", "ec-study-r04", "ec-r15", "ec-r17"],
    practiceCta: {
      label: "Praticar fácil · Tempos no Passado e Condicionais",
      kind: "launch",
      request: {
        labelPt: "Fácil · Tempos no Passado e Condicionais",
        levelMode: "easy",
        questionIds: ["ec-g-gr01", "ec-g-gr02", "ec-g-gr03"],
        topicId: "grammar",
        videoEpisodeId: "fn06-passado-condicionais",
      },
    },
    scenes: [
      {
        id: "fn06-s1-gancho",
        label: "Por que importa",
        subtitle:
          "Linha do tempo: Past Perfect (1º evento) → Past Continuous (em andamento) + Simple Past (interrupção) → Condicionais (causa e hipótese com If).",
        narrationPt:
          "Agora que você já domina o Simple Past, vamos subir de nível para duas estruturas que aparecem direto nos textos de ciências e narrativas do Éltis: organizar dois eventos no passado e montar frases condicionais com if. Pense sempre numa linha do tempo dupla: o que estava em andamento quando algo interrompeu, o que já tinha acontecido ainda antes, e qual seria o resultado se uma condição mudasse. Com essa linha visual na cabeça, a gramática vira pura lógica.",
        defaultDurationSec: 31,
      },
      {
        id: "fn06-s2-mecanica",
        label: "Como funciona",
        subtitle:
          "Past Continuous: was/were + -ing (+ when + Simple Past). Past Perfect: had + particípio. Condicionais: If + Present → will · If + Past → would · If + had → would have.",
        narrationPt:
          "Confira os três blocos de fórmula lado a lado. Primeiro, o Past Continuous: was ou were mais verbo com i n g para a ação longa em andamento, interrompida por when mais Simple Past. Segundo, o Past Perfect: had mais o verbo na terceira coluna para marcar o evento mais antigo de dois passados. Terceiro, a escada das condicionais com if: if mais presente chama will; if mais passado chama would; e if mais had mais particípio chama would have.",
        defaultDurationSec: 32,
      },
      {
        id: "fn06-s3-transformacao",
        label: "Passo a passo",
        subtitle:
          "Interrupção: 'We were heating the beaker when the bell rang.' · Anterioridade: 'Before class began, Leo had labeled the tubes.' · If: 'melts → will rise' / 'melted → would rise'.",
        narrationPt:
          "Veja na linha do tempo cada estrutura em ação. Primeiro, interrupção: We were heating the beaker when the bell rang — estávamos aquecendo o vidro quando o sinal tocou. Segundo, passado antes do passado: Before class began, Leo had labeled the tubes — Leo etiquetou antes da aula começar, por isso had labeled. Terceiro, mudando o degrau da condicional: If the ice melts, water will rise; no plano imaginário, If the ice melted, water would rise.",
        defaultDurationSec: 31,
      },
      {
        id: "fn06-s4-contexto",
        label: "Exemplo escolar",
        subtitle:
          "Laboratório escolar: 'By 9 AM, the team had checked the wires. They were testing the battery when a spark appeared. If a wire breaks, the circuit will stop.'",
        narrationPt:
          "Olhe como um único trecho de laboratório escolar no Éltis junta tudo isso naturalmente: By nine a m, the team had checked the wires. They were testing the battery when a spark appeared. If a wire breaks, the circuit will stop. Veja cada peça no lugar: by nine a m marca algo concluído antes das nove, had checked; were testing mostra o momento interrompido pela faísca, appeared; e if a wire breaks fecha o par real com will stop.",
        defaultDurationSec: 32,
      },
      {
        id: "fn06-s5-armadilha",
        label: "Armadilhas BR",
        subtitle:
          "Armadilha 1: 'If it will rain, we stay' × → 'If it rains, we will stay' ✓ · Armadilha 2: Esquecer 'had' com 'before / by 9 AM' (passado anterior) ×",
        narrationPt:
          "Atenção a duas armadilhas fortes para quem fala português. Primeira: colocar will ou would dentro da parte que tem if! A gente pensa se choverá ou se eu teria, e acaba escrevendo if it will rain. Nunca faça isso! O will e o would ficam só na outra metade da frase: If it rains, we will stay inside. Segunda armadilha: esquecer o had quando há pistas como by nine a m ou before the bell rang indicando qual ação veio primeiro no passado.",
        defaultDurationSec: 32,
      },
      {
        id: "fn06-s6-desafio",
        label: "Desafio guiado",
        subtitle:
          "Desafio: 'Before the teacher arrived, the students ___ (already / open) their notebooks.' (already opened vs had already opened) → Resposta: 'had already opened'!",
        narrationPt:
          "Desafio guiado na linha do tempo! Leia a frase e escolha a melhor forma: Before the teacher arrived, the students, espaço, their notebooks. Você escolheria already opened ou had already opened? Repare na pista logo no começo: before the teacher arrived mostra que os alunos abriram o caderno antes de outro evento no passado. A resposta certa é had already opened! Porque passado anterior a outro passado pede Past Perfect com had mais particípio. Mandou bem demais!",
        defaultDurationSec: 31,
      },
      {
        id: "fn06-s7-resumo",
        label: "Resumo + Treino",
        subtitle:
          "1) Ação interrompida = was/were + -ing + when + Past · 2) Passado anterior = had + particípio · 3) Nunca coloque will/would no lado do If. Pratique abaixo!",
        narrationPt:
          "Vamos fechar com três regras de ouro para acertar passado avançado e condicionais. Primeira: cena em andamento interrompida junta was ou were mais i n g com Simple Past. Segunda: dois eventos no passado com pistas como before ou by nine a m pedem had mais particípio no evento mais antigo. Terceira: nunca coloque will ou would dentro da cláusula com if; sempre combine o par certo. Clique abaixo no treino fácil níveis um e dois e depois encare o modelo Éltis!",
        defaultDurationSec: 31,
      },
    ],
  },
  {
    id: "fn07-vocabulario-contexto",
    number: "07",
    tag: "AULA 07 · Vocabulário",
    title: "Vocabulário Acadêmico e Pistas de Contexto",
    summary:
      "Descubra como deduzir o significado de palavras desconhecidas pelo contexto e reconhecer o grau de certeza (hedging) em textos de Ciências e História.",
    takeaway:
      "Não chute pela aparência parecida com português: use sinais de definição, contraste e palavras de cautela (might, suggest, likely) para acertar.",
    accent: "#2dd4bf",
    illustration: "/illustrations/eltis/fn07-vocab-context.png",
    track: "english_foundations",
    studyTopicId: "evidence",
    grammarTopicId: "hedging",
    sparkyLessonId: "b2-argumentacao-02",
    guidedQuestionIds: ["ec-g-ev01", "ec-g-ev02", "ec-g-ev03"],
    eltisQuestionIds: ["ec-study-r05", "ec-study-r06", "ec-r01", "ec-r25"],
    practiceCta: {
      label: "Praticar fácil · Vocabulário Acadêmico e Pistas de Contexto",
      kind: "launch",
      request: {
        labelPt: "Fácil · Vocabulário Acadêmico e Pistas de Contexto",
        levelMode: "easy",
        questionIds: ["ec-g-ev01", "ec-g-ev02", "ec-g-ev03"],
        topicId: "evidence",
        videoEpisodeId: "fn07-vocabulario-contexto",
      },
    },
    scenes: [
      {
        id: "fn07-s1-gancho",
        label: "Por que importa",
        subtitle:
          "Ninguém sabe todas as palavras acadêmicas! O ELTiS testa se você usa pistas da frase para deduzir sentido e grau de certeza (hedging).",
        narrationPt:
          "Quando aparece uma palavra difícil num texto de biologia, geografia ou história, a reação natural é travar e achar que não sabe inglês suficiente. Mas guarde este segredo do Éltis: a banca coloca vocabulário acadêmico de propósito justamente para ver se você sabe agir como detetive! Quase sempre a própria frase entrega pistas de significado ao redor da palavra, além de sinais sutis que mostram se o autor está cravando uma certeza ou apenas levantando uma hipótese científica.",
        defaultDurationSec: 31,
      },
      {
        id: "fn07-s2-mecanica",
        label: "Como funciona",
        subtitle:
          "3 Pistas: (1) Definição (vírgula, 'or', 'such as') · (2) Contraste ('unlike', 'but') · (3) Causa/Efeito ('because', 'so'). Certeza: 'might/suggests/likely' ≠ 'proves/always'.",
        narrationPt:
          "Conheça as três lentes do detetive de vocabulário mais o termômetro da certeza. Lente um, definição: procure vírgulas, travessões, or ou such as explicando a palavra logo ao lado. Lente dois, contraste: palavras como unlike, but e however revelam que o termo desconhecido é o oposto do exemplo conhecido. Lente três, causa e efeito: because e so mostram a consequência da palavra. E no termômetro da certeza, verbos cautelosos como suggests, might e likely indicam hipótese, nunca garantia total como proves ou always.",
        defaultDurationSec: 33,
      },
      {
        id: "fn07-s3-transformacao",
        label: "Passo a passo",
        subtitle:
          "Contraste: 'Unlike abundant rain, water is scarce' (= escasso) · Definição: 'nocturnal, or active only at night' · Certeza: 'suggest / may recover' (hipótese).",
        narrationPt:
          "Vamos decifrar palavras difíceis passo a passo sem dicionário! Primeira: Unlike abundant coastal rain, water in the basin is scarce. Como unlike marca o oposto de chuva abundante, scarce significa escasso! Segunda: Owls are nocturnal, or active only at night. Aqui o conector or entrega a definição pronta: ativo só à noite. Terceira: Early data suggest the river may recover. Os termos suggest e may avisam que é hipótese provável, e nunca certeza absoluta.",
        defaultDurationSec: 31,
      },
      {
        id: "fn07-s4-contexto",
        label: "Exemplo escolar",
        subtitle:
          "Texto de Ciências: 'Because desert soil is porous, rainwater drains rapidly underground. Scientists say this feature likely helps roots survive dry seasons.'",
        narrationPt:
          "Veja um mini-parágrafo de ciências no estilo exato do Éltis: Because desert soil is porous, rainwater drains rapidly underground. Scientists say this feature likely helps roots survive dry seasons. Mesmo sem decorar a palavra porous, a relação de causa e efeito resolve tudo: se a água da chuva escoa rápido para o subsolo, porous significa poroso, cheio de furinhos que deixam a água passar. E repare na palavra likely: os cientistas apontam algo provável, não garantido cem por cento.",
        defaultDurationSec: 32,
      },
      {
        id: "fn07-s5-armadilha",
        label: "Armadilhas BR",
        subtitle:
          "Armadilha 1: Falsos cognatos ('actually' = na verdade, 'pretend' = fingir, 'eventually' = finalmente) · Armadilha 2: Trocar 'suggests' por 'proves' ×",
        narrationPt:
          "Atenção total a duas armadilhas clássicas no vocabulário acadêmico. Primeira armadilha: falsos cognatos que parecem português mas significam outra coisa! Actually significa na verdade, e não atualmente; pretend significa fingir, e não pretender; e eventually quer dizer finalmente, com o tempo, e não de vez em quando. Segunda armadilha: cair em alternativas exageradas na interpretação científica. Se o texto diz data suggests ou might help, corte na hora qualquer opção que diga proves ou guarantees!",
        defaultDurationSec: 31,
      },
      {
        id: "fn07-s6-desafio",
        label: "Desafio guiado",
        subtitle:
          "Desafio: 'The fragile glass cracked easily, so students handled it carefully.' → 'fragile' = A) Pesado · B) Delicado/quebrável · Pista: 'cracked easily' → Resposta: B!",
        narrationPt:
          "Desafio guiado de detetive! Leia esta frase de laboratório: The fragile glass cracked easily, so students handled it carefully. Pelo contexto, o que significa a palavra fragile? Opção A: muito pesado e resistente. Opção B: delicado e fácil de quebrar. Olhe a pista de efeito logo depois: cracked easily, rachou com facilidade, e os alunos seguraram com cuidado. A resposta certa é a letra B! O próprio contexto entregou o sentido sem precisar chutar. Excelente trabalho!",
        defaultDurationSec: 31,
      },
      {
        id: "fn07-s7-resumo",
        label: "Resumo + Treino",
        subtitle:
          "1) Use pistas de definição, contraste e causa · 2) Respeite o grau de certeza (suggests/might ≠ proves) · 3) Cuidado com falsos cognatos. Treine abaixo!",
        narrationPt:
          "Para nunca mais travar diante de uma palavra nova, guarde três chaves. Primeira: use a frase ao redor como lupa — procure definições com or, contrastes com unlike e efeitos com so ou because. Segunda: meça sempre o termômetro da certeza, diferenciando hipóteses com suggests e might de certezas absolutas. Terceira: fique esperta com falsos cognatos como actually, pretend e eventually. Clique agora no treino fácil níveis um e dois abaixo e depois enfrente as questões modelo Éltis!",
        defaultDurationSec: 31,
      },
    ],
  },
  {
    id: "fn08-listening-basico-eltis",
    number: "08",
    tag: "AULA 08 · Listening",
    title: "Listening do Básico ao ELTiS",
    summary:
      "Treine seu ouvido em degraus: comandos imperativos de sala de aula, números e quantidades, e viradas de sentido em diálogos escolares.",
    takeaway:
      "Não tente traduzir cada sílaba: foque nos verbos de ação (imperativo), números/horários e nas palavras de virada (but, actually, instead).",
    accent: "#fb7185",
    illustration: "/illustrations/eltis/fn08-listening-basics.png",
    track: "english_foundations",
    studyTopicId: "directions",
    grammarTopicId: "imperative",
    sparkyLessonId: "a1-casa-04",
    guidedQuestionIds: ["ec-g-ls01", "ec-g-ls02", "ec-g-ls03", "ec-g-ls04"],
    eltisQuestionIds: ["ec-study-l01", "ec-study-l02", "ec-l03", "ec-l04"],
    practiceCta: {
      label: "Praticar fácil · Listening do Básico ao ELTiS",
      kind: "launch",
      request: {
        labelPt: "Fácil · Listening do Básico ao ELTiS",
        levelMode: "easy",
        questionIds: ["ec-g-ls01", "ec-g-ls02", "ec-g-ls03", "ec-g-ls04"],
        topicId: "directions",
        videoEpisodeId: "fn08-listening-basico-eltis",
      },
    },
    scenes: [
      {
        id: "fn08-s1-gancho",
        label: "Por que importa",
        subtitle:
          "Ouvir bem NÃO é traduzir cada sílaba: pesque 3 âncoras sonoras — AÇÃO (imperativo), DADOS (números/horários) e VIRADA (mudança de plano).",
        narrationPt:
          "Muita gente sente frio na barriga no Listening porque tenta traduzir cada sílaba na velocidade do áudio e acaba se perdendo no meio. A virada de chave é muito mais simples: você não precisa entender cem por cento das palavras para gabaritar! Treine o seu ouvido como um radar de três âncoras: primeiro o verbo de ação que diz o que fazer; segundo os números, salas e horários; e terceiro qualquer palavra de virada que mude o combinado no final.",
        defaultDurationSec: 31,
      },
      {
        id: "fn08-s2-mecanica",
        label: "Como funciona",
        subtitle:
          "1) Imperativo: 'Turn in / Do not open / Make sure to...' · 2) Dados: 'half / twice / by 3 PM / at least' · 3) Virada: 'but / actually / instead / unless'.",
        narrationPt:
          "Vamos afinar o ouvido para essas três famílias que caem em quase todo áudio escolar do Éltis. Família um, imperativos de sala de aula: turn in significa entregar, hand out é distribuir, do not open é não abra, e make sure to é certifique-se de. Família dois, números e quantidades: half é metade, twice é o dobro, at least é pelo menos, e by three p m significa até às três. Família três, palavras de virada: but, actually, instead e unless.",
        defaultDurationSec: 32,
      },
      {
        id: "fn08-s3-transformacao",
        label: "Passo a passo",
        subtitle:
          "Diálogo com virada: 'Room 14 at 3:30' → 'Actually, choir booked Room 14, so let's move to Room 20 at 4 instead.' → Risca 14/3:30, vale Room 20 / 4:00!",
        narrationPt:
          "Observe ao vivo como uma virada muda a resposta certa num diálogo escolar. O aluno propõe: Let's meet in Room fourteen at three thirty. Você anota sala quatorze às três e meia. Mas a colega responde: Actually, choir booked Room fourteen, so let's move to Room twenty at four instead. Ouviu as pistas actually e instead? Risca sala quatorze e três e meia na hora: a resposta final correta é sala vinte às quatro!",
        defaultDurationSec: 31,
      },
      {
        id: "fn08-s4-contexto",
        label: "Exemplo escolar",
        subtitle:
          "Instrução no laboratório: 'Before entering the lab, leave your backpack by the door, put on safety goggles, and do not touch the microscopes until I call your group.'",
        narrationPt:
          "Agora escute uma instrução completa de professor em laboratório, bem no ritmo do Éltis: Before entering the lab, leave your backpack by the door, put on safety goggles, and do not touch the microscopes until I call your group. Repare nas três âncoras em sequência clara: ação um, deixar a mochila na porta antes de entrar; ação dois, colocar os óculos de proteção; e atenção à regra negativa no final, não tocar nos microscópios até o professor chamar o grupo.",
        defaultDurationSec: 32,
      },
      {
        id: "fn08-s5-armadilha",
        label: "Armadilhas BR",
        subtitle:
          "Armadilha 1: Travar numa palavra perdida e perder o resto × · Armadilha 2: Sons parecidos (15 fifTEEN vs 50 FIFty) e negativos ('don't', 'except', 'unless')!",
        narrationPt:
          "Fique de olho em duas armadilhas clássicas no Listening. Primeira: congelar numa única palavra que você não entendeu! Se uma palavra escapou, solte ela na hora e continue pescando o resto da frase, porque a resposta quase sempre aparece logo à frente. Segunda armadilha: confundir pares de números com som parecido, como fifteen com final forte versus fifty com começo forte, além de negativos rápidos como don't, except e unless, que invertem completamente o que o aluno deve fazer.",
        defaultDurationSec: 32,
      },
      {
        id: "fn08-s6-desafio",
        label: "Desafio guiado",
        subtitle:
          "Desafio: 'Submit the worksheet by noon, unless you have lab today.' → Sem lab hoje, entrega: A) Até meio-dia · B) Só amanhã · Pista: 'unless' → Resposta: A!",
        narrationPt:
          "Desafio guiado para testar seu ouvido! Ouça a instrução: Submit the worksheet by noon, unless you have lab today. Se você não tem laboratório hoje, quando entrega? Opção A: até meio-dia. Opção B: só amanhã. Olhe a pista de condição: unless significa a menos que, criando exceção só para quem tem lab. A resposta certa é a letra A! Como você não tem laboratório hoje, vale a regra principal: entregar by noon, até meio-dia. Parabéns!",
        defaultDurationSec: 31,
      },
      {
        id: "fn08-s7-resumo",
        label: "Resumo + Treino",
        subtitle:
          "1) Pesque Ação + Dados + Virada (sem traduzir tudo) · 2) Risca o plano antigo após 'actually / instead' · 3) Não trave em 1 palavra perdida. Treine abaixo!",
        narrationPt:
          "Fechamos as oito aulas de base com chave de ouro! Para mandar bem no Listening, leve três hábitos com você. Primeiro: foque sempre nas três âncoras — verbo de ação, números e horários, e palavras de virada. Segundo: quando ouvir actually, but ou instead, risque o plano antigo e fique com o plano final. Terceiro: nunca trave se perder uma palavra. Clique abaixo nos áudios fáceis níveis um e dois para aquecer o ouvido e depois encare o modelo Éltis!",
        defaultDurationSec: 31,
      },
    ],
  },

  // =========================================================================
  // TRACK 2: ESTRATÉGIA DA PROVA ELTiS 2.0 — exam_strategy (6 episódios originais)
  // =========================================================================
  {
    id: "ep01-mapa-eltis",
    number: "01",
    tag: "EP. 01 · Mapa da Prova",
    title: "O que é o ELTiS 2.0 e como a prova funciona",
    summary:
      "Entenda a divisão entre Listening e Reading, quantas vezes cada áudio toca e o que separa os níveis 3, 4 e 5.",
    takeaway: "24 questões de áudio + 26 de leitura numa escala de 500 a 800 pontos.",
    accent: "#f472b6",
    illustration: "/illustrations/eltis/ep01-structure.png",
    track: "exam_strategy",
    studyTopicId: "reading-basics",
    guidedQuestionIds: ["ec-g-rb01", "ec-g-sp01", "ec-g-ls01"],
    eltisQuestionIds: ["ec-l01", "ec-r11", "ec-r23"],
    practiceCta: { label: "Fazer treino recomendado", kind: "optimal" },
    scenes: [
      {
        id: "s1-estrutura",
        label: "Estrutura 24 + 26",
        subtitle: "50 questões no total: 24 de Listening (áudio) seguidas por 26 de Reading (gramática e leitura).",
        narrationPt:
          "Oi! Que bom ter você nas nossas aulas práticas do Éltis dois ponto zero. Muita gente perde pontos não por falta de vocabulário, mas porque entra na prova sem saber a regra do jogo. O exame oficial tem cinquenta questões divididas em dois blocos claros: primeiro vinte e quatro questões de Listening, compreendendo instruções, matemática falada, diálogos e pequenas palestras; depois vinte e seis questões de Reading, cobrindo gramática em contexto, vocabulário e leitura de textos acadêmicos.",
        defaultDurationSec: 18,
      },
      {
        id: "s2-regras-audio",
        label: "Áudio 2x vs 1x",
        subtitle: "Instruções em sala e matemática tocam 2 vezes; diálogos e palestras tocam apenas 1 vez!",
        narrationPt:
          "Regra de ouro no bloco de áudio: nas partes um e dois, que são instruções do professor e problemas matemáticos, a gravação toca duas vezes. Aproveite a primeira para captar a estrutura e a segunda para checar números e condições. Já nas partes três e quatro, diálogos e palestras escolares, o áudio toca uma única vez. Você precisa estar com o ouvido ligado antes de apertar o play.",
        defaultDurationSec: 16,
      },
      {
        id: "s3-escala",
        label: "Escala 500–800",
        subtitle: "Escala de 500 a 800: Nível 4 começa em 670 e o Nível 5 (domínio pleno) começa em 704+.",
        narrationPt:
          "A nota vai de quinhentos a oitocentos pontos em seis habilidades observadas juntas: gramática, leitura nas entrelinhas, leitura geral, vocabulário, compreensão de áudio e detalhes diretos. A aprovação acadêmica do Nível quatro começa em seiscentos e setenta pontos, e o Nível cinco, de domínio pleno, começa em setecentos e quatro. Com método cirúrgico, cada seção vira ponto previsível.",
        defaultDurationSec: 16,
      },
      {
        id: "s4-metodo",
        label: "Roteiro em 3 passos",
        subtitle: "Identificar o tipo de questão → Eliminar 2 distratores → Validar a evidência antes de marcar.",
        narrationPt:
          "Durante todos estes episódios, vamos usar sempre o mesmo roteiro em três passos: primeiro identificar o que a questão realmente está testando, depois riscar duas alternativas armadilhas e, por fim, confirmar a evidência exata no áudio ou no texto. Agora avance para o episódio dois para dominar o Listening!",
        defaultDurationSec: 15,
      },
    ],
  },
  {
    id: "ep02-listening-instrucoes-math",
    number: "02",
    tag: "EP. 02 · Listening 1–2",
    title: "Instruções em Sala (1x) & Matemática Falada (2x)",
    summary:
      "Como usar as duas execuções do áudio a seu favor, montar equações sem se perder e evitar inversões.",
    takeaway: "1ª audição = papel de cada número; 2ª audição = condições, descontos e sinais.",
    accent: "#38bdf8",
    illustration: "/illustrations/eltis/ep02-listening-math.png",
    track: "exam_strategy",
    studyTopicId: "math",
    grammarTopicId: "quantifiers",
    sparkyLessonId: "a2-escolhas-05",
    guidedQuestionIds: ["ec-g-ma01", "ec-g-ma02", "ec-g-ma03"],
    eltisQuestionIds: ["ec-study-l03", "ec-study-l04", "ec-l08", "ec-l11"],
    practiceCta: { label: "Treinar Áudio agora", kind: "axis", axis: "listening" },
    scenes: [
      {
        id: "s1-duas-audicoes",
        label: "Protocolo 2x",
        subtitle: "Na 1ª audição anote o enredo e os números; na 2ª audição confira condições e pegadinhas.",
        narrationPt:
          "Nas duas primeiras partes do Listening, você ouve o áudio duas vezes, e muita gente desperdiça a primeira tentativa tentando decorar tudo. Faça melhor: na primeira execução, anote rapidamente quem faz o quê e os números principais; na segunda execução, concentre toda a atenção nas exceções, nas unidades e na pergunta final.",
        defaultDurationSec: 15,
      },
      {
        id: "s2-sequencia",
        label: "Ordem & Condições",
        subtitle: "Fique atento a 'before', 'after', 'unless' e 'do not' — opções que trocam a ordem são distratores.",
        narrationPt:
          "Em instruções de sala de aula e laboratório, a banca adora inverter a ordem dos passos usando palavras como before, after, until e unless. Se o professor diz para desligar o equipamento antes de preencher o formulário, uma alternativa que manda preencher primeiro está errada na hora. Olhe sempre quem executa a ação e em qual sequência.",
        defaultDurationSec: 15,
      },
      {
        id: "s3-taxa-fixa",
        label: "Fixo vs Variável",
        subtitle: "Separe 'flat fee / initial' (valor fixo) de 'per hour / each' (multiplicado pela variável).",
        narrationPt:
          "Nos problemas de matemática falados em inglês, separe logo o valor fixo da taxa que se repete. Quando o problema fala flat fee de quarenta e cinco dólares mais dezoito dólares por hora até o limite de cento e cinquenta e três, a equação nasce sozinha: quarenta e cinco mais dezoito vezes h igual a cento e cinquenta e três, dando seis horas exatas.",
        defaultDurationSec: 16,
      },
      {
        id: "s4-pegadinhas-math",
        label: "Descontos & Inversões",
        subtitle: "'20% off' multiplica por 0.80; '4 greater than twice w' vira 2w + 4; 'remaining' pede parênteses.",
        narrationPt:
          "Atenção a três armadilhas clássicas de tradução na matemática: um desconto de vinte por cento significa multiplicar o preço por zero ponto oitenta; expressões como four less than twice w invertem a ordem para dois w menos quatro; e palavras como remaining ou left over exigem parênteses envolvendo a soma antes de dividir!",
        defaultDurationSec: 15,
      },
    ],
  },
  {
    id: "ep03-listening-dialogos-palestras",
    number: "03",
    tag: "EP. 03 · Listening 3–4",
    title: "Diálogos & Palestras Escolares (Áudio 1x)",
    summary:
      "Técnica de escuta ativa em dose única: capture a virada no 'but', entenda o tom e organize palestras acadêmicas.",
    takeaway: "Em áudio 1x, a verdade quase sempre mora logo depois de 'but', 'still' ou 'the catch is'.",
    accent: "#fbbf24",
    illustration: "/illustrations/eltis/ep03-dialogues.png",
    track: "exam_strategy",
    studyTopicId: "dialogue",
    grammarTopicId: "implicit-requests",
    sparkyLessonId: "c1-interacao-03",
    guidedQuestionIds: ["ec-g-di01", "ec-g-di02", "ec-g-di03"],
    eltisQuestionIds: ["ec-study-l05", "ec-study-l06", "ec-l16", "ec-l22"],
    practiceCta: { label: "Treinar Entrelinhas agora", kind: "axis", axis: "inferential" },
    scenes: [
      {
        id: "s1-uma-chance",
        label: "Escuta 1x",
        subtitle: "Áudio 1x: capture imediatamente Quem conversa, Qual é o impasse e O que decidem fazer.",
        narrationPt:
          "Quando chegamos aos diálogos escolares e às pequenas aulas acadêmicas, o áudio toca apenas uma vez. Por isso, não tente traduzir palavra por palavra na cabeça. Escute buscando três peças simples: quem está conversando, qual problema precisa ser resolvido agora e qual decisão prática eles tomam no final.",
        defaultDurationSec: 15,
      },
      {
        id: "s2-virada",
        label: "Sinal de Virada",
        subtitle: "Após 'but', 'actually', 'however' ou 'the catch is...' surge o verdadeiro obstáculo da questão.",
        narrationPt:
          "Preste atenção redobrada ao sinal de virada no diálogo. Um aluno quase sempre concorda no começo dizendo que a ideia parece ótima, e logo depois solta um but, actually ou the catch is. Tudo que veio antes costuma virar distração na prova; o obstáculo real e a resposta certa moram depois da vírgula de contraste.",
        defaultDurationSec: 15,
      },
      {
        id: "s3-intencao",
        label: "Tom & Intenção",
        subtitle: "O ELTiS testa subtexto: hesitação, preocupação prática ou gentileza para recusar um pedido.",
        narrationPt:
          "Nas perguntas de intenção, o exame quer saber por que alguém disse determinada frase ou como o aluno realmente se sente. Observe a entonação: pausas de dúvida ou respostas cautelosas mostram que o estudante não está cem por cento convicto, mesmo usando palavras educadas. Corte respostas extremas que inventam raiva ou entusiasmo exagerado.",
        defaultDurationSec: 16,
      },
      {
        id: "s4-palestra",
        label: "Mapa da Palestra",
        subtitle: "Em aulas de Biologia ou História, separe Tema Central → Causa/Mecanismo → Exemplo citado.",
        narrationPt:
          "Por fim, nas pequenas palestras de ciências ou história, o professor segue uma arquitetura clara: apresenta o conceito central, explica a causa ou o mecanismo com conectores como because ou as a result, e fecha com um exemplo concreto. Não confunda quem causou o fenômeno com quem sofreu a consequência!",
        defaultDurationSec: 15,
      },
    ],
  },
  {
    id: "ep04-gramatica-nivel5",
    number: "04",
    tag: "EP. 04 · Gramática",
    title: "As 5 Estruturas que Mais Valem Pontos na Gramática",
    summary:
      "Resolva questões de gramática em segundos cortando blocos preposicionais e dominando concordância e conectores.",
    takeaway: "Nunca confie no substantivo mais próximo antes de verificar preposições e conectivos.",
    accent: "#a78bfa",
    illustration: "/illustrations/eltis/ep04-grammar.png",
    track: "exam_strategy",
    studyTopicId: "connectors",
    grammarTopicId: "linking-words",
    sparkyLessonId: "b1-argumentos-02",
    guidedQuestionIds: ["ec-g-cn01", "ec-g-cn02", "ec-g-gr01"],
    eltisQuestionIds: ["ec-study-r01", "ec-r11", "ec-r13", "ec-r15"],
    practiceCta: { label: "Treinar Gramática agora", kind: "axis", axis: "grammar" },
    scenes: [
      {
        id: "s1-corte-sujeito",
        label: "Sujeito Distante",
        subtitle: "Corte blocos entre preposições ('of / from / with'): 'The collection [of letters] WAS donated.'",
        narrationPt:
          "Gramática costuma ser a forma mais rápida de ganhar pontos se você parar de ler no piloto automático. Primeiro truque cirúrgico: corte mentalmente qualquer bloco começado por of, from ou with entre o sujeito e o verbo. Em The collection of handwritten letters was donated, letters é só complemento plural; o sujeito real é collection, no singular!",
        defaultDurationSec: 16,
      },
      {
        id: "s2-neither-nor",
        label: "Neither A nor B",
        subtitle: "Com 'neither A nor B' ou 'either A or B', o verbo concorda com o termo mais próximo do verbo.",
        narrationPt:
          "Segundo padrão clássico do exame: expressões como neither A nor B e either A or B. Aqui o verbo concorda com quem está mais perto dele, depois do nor ou do or. Em Neither the coach nor the players were ready, o verbo fica no plural porque players está colado nele. Se inverter a ordem e o singular ficar por último, o verbo vai para o singular.",
        defaultDurationSec: 16,
      },
      {
        id: "s3-despite-although",
        label: "Despite vs Although",
        subtitle: "'Despite / In spite of' pede substantivo ou -ing; 'Although / Even though' pede sujeito + verbo.",
        narrationPt:
          "Terceira campeã de erros: apesar de traduzirem de forma parecida em português, despite e in spite of são preposições e pedem substantivo ou verbo com i n g logo depois. Já although e even though são conjunções que exigem sujeito e verbo conjugado. Olhou depois da lacuna e não tem verbo? Marque despite sem hesitar.",
        defaultDurationSec: 16,
      },
      {
        id: "s4-past-perfect",
        label: "Past Perfect & Inversão",
        subtitle: "'Had + sujeito + particípio' substitui formalmente 'If + sujeito + had + particípio'.",
        narrationPt:
          "Por último, para destravar as questões mais difíceis, domine o Past Perfect com had mais particípio indicando uma ação anterior a outra no passado, e lembre da inversão formal sem a palavra if: Had the team calibrated the sensor equivale exatamente a If the team had calibrated. É pura estética acadêmica que vale ponto alto!",
        defaultDurationSec: 16,
      },
    ],
  },
  {
    id: "ep05-leitura-tabelas-entrelinhas",
    number: "05",
    tag: "EP. 05 · Reading",
    title: "Textos Acadêmicos, Tabelas & Leitura nas Entrelinhas",
    summary:
      "Como ler textos escolares longos com estratégia, cruzar dados em tabelas de ciências e fazer inferências seguras.",
    takeaway: "Leia a pergunta antes do texto, cruze tabela + explicação causal e use pistas concretas.",
    accent: "#34d399",
    illustration: "/illustrations/eltis/ep05-reading-tables.png",
    track: "exam_strategy",
    studyTopicId: "evidence",
    grammarTopicId: "hedging",
    sparkyLessonId: "b2-argumentacao-02",
    guidedQuestionIds: ["ec-g-rb02", "ec-g-rb03", "ec-g-ev01"],
    eltisQuestionIds: ["ec-study-r05", "ec-study-r06", "ec-r24", "ec-r25"],
    practiceCta: { label: "Treinar Leitura agora", kind: "axis", axis: "reading" },
    scenes: [
      {
        id: "s1-pergunta-primeiro",
        label: "Pergunta Primeiro",
        subtitle: "Leia o enunciado antes de mergulhar no texto para saber exatamente que evidência procurar.",
        narrationPt:
          "Em textos mais longos do Reading, nunca leia do começo ao fim no escuro para só depois ver o que foi perguntado. Leia primeiro o enunciado da questão. Assim o seu cérebro liga um radar para datas, nomes, contrastes ou termos exatos enquanto você percorre os parágrafos com propósito e sem reler tudo duas vezes.",
        defaultDurationSec: 15,
      },
      {
        id: "s2-texto-tabela",
        label: "Texto + Tabela",
        subtitle: "Cruze linha da tabela (números/tendências) com a explicação causal escrita no parágrafo.",
        narrationPt:
          "Muitos textos de ciências ou história trazem uma tabela de dados logo abaixo, como em estudos de biologia marinha sobre kelp. A regra é cruzar os dois: ache na tabela a linha exata citada na pergunta para ver se o número subiu ou caiu, e depois volte ao parágrafo para confirmar o porquê daquela mudança.",
        defaultDurationSec: 15,
      },
      {
        id: "s3-vocab-contexto",
        label: "Vocabulário em Contexto",
        subtitle: "Substitua a palavra destacada pelo sentido positivo, neutro ou negativo pedido pela frase.",
        narrationPt:
          "Quando aparecer uma palavra acadêmica desconhecida destacada no texto, não entre em pânico nem traduza pelo som parecido com o português. Olhe os verbos vizinhos e os conectivos de contraste ou explicação na mesma frase, descubra se o sentido é positivo, negativo ou de cautela, e teste a alternativa direto dentro da frase.",
        defaultDurationSec: 16,
      },
      {
        id: "s4-entrelinhas",
        label: "Inferência Segura",
        subtitle: "Em narrativas, gestos físicos ('folded the note twice') revelam emoção sem inventar história.",
        narrationPt:
          "Já nas questões de leitura nas entrelinhas, especialmente em pequenas histórias escolares, os autores raramente dizem que alguém está ansioso ou aliviado com todas as letras; eles mostram gestos físicos, pausas ou mudanças de assunto. Ancore sua resposta sempre em uma pista concreta do trecho, sem viajar além do texto!",
        defaultDurationSec: 15,
      },
    ],
  },
  {
    id: "ep06-tatica-prova-real",
    number: "06",
    tag: "EP. 06 · Prova Real",
    title: "Método de Eliminação & Ritmo para Bater 704+",
    summary:
      "Use o método de cortar extremos e distratores, controle o relógio em cada seção e valide tudo no simulado.",
    takeaway: "Corte palavras absolutas, use o botão riscar (×) nas opções erradas e mantenha o ritmo constante.",
    accent: "#fb7185",
    illustration: "/illustrations/eltis/ep06-exam-tactics.png",
    track: "exam_strategy",
    needsAudioRegen: true,
    studyTopicId: "lectures",
    grammarTopicId: "cause-result",
    sparkyLessonId: "a2-textos-02",
    guidedQuestionIds: ["ec-g-lc01", "ec-g-lc02", "ec-g-lc03"],
    eltisQuestionIds: ["ec-study-l07", "ec-study-l08", "ec-l22", "ec-l25"],
    practiceCta: { label: "Iniciar simulado rápido (24q)", kind: "exam", examMode: "sprint-24" },
    scenes: [
      {
        id: "s1-extremos",
        label: "Cortar Extremos",
        subtitle: "Desconfie de termos absolutos: 'always', 'never', 'completely', 'impossible', 'everyone'.",
        narrationPt:
          "Chegamos ao episódio de tática de prova real — o momento de transformar preparo em pontos no placar. O primeiro filtro mais poderoso em múltiplas escolhas é desconfiar de afirmações absolutas e exageradas. Alternativas com palavras como always, never, completely ou everyone quase sempre são armadilhas, porque textos escolares trabalham com nuances, tendências e exceções.",
        defaultDurationSec: 15,
      },
      {
        id: "s2-eliminacao",
        label: "Riscar Distratores (×)",
        subtitle: "Risque visualmente as 2 opções claramente erradas antes de decidir entre as finalistas.",
        narrationPt:
          "Aqui dentro do próprio aplicativo você tem a ferramenta de riscar alternativas com o ícone de xis. Crie o hábito de eliminar primeiro duas opções impossíveis: uma que foge do tempo ou do foco da pergunta, e outra que só recicla palavras do texto mudando quem causou a ação. Decidir entre duas finalistas dobra sua clareza e reduz a dúvida na hora da prova.",
        defaultDurationSec: 15,
      },
      {
        id: "s3-ritmo",
        label: "Gestão do Tempo",
        subtitle: "Média ideal: ~35s em gramática e vocabulário; até ~65s para textos longos e tabelas.",
        narrationPt:
          "Cuide do relógio com inteligência e calma. Questões objetivas de gramática e vocabulário levam cerca de trinta e cinco segundos quando você isola as preposições e observa a palavra logo após a lacuna. Esse tempo economizado vira respiro de sobra — de sessenta a sessenta e cinco segundos — para você cruzar tabelas e interpretar textos longos sem afobação.",
        defaultDurationSec: 16,
      },
      {
        id: "s4-simulado",
        label: "Tudo pronto para o Simulado",
        subtitle: "Feche o ciclo: assista → pratique no Treino cirúrgico → valide evolução no Simulado de 24 questões.",
        narrationPt:
          "Agora você conhece cada peça do exame e os atalhos exatos para resolver cada questão com tranquilidade. Alterne entre estes vídeos, os treinos focados nas suas habilidades prioritárias e o simulado cronometrado de vinte e quatro questões para consolidar o ritmo oficial. Respire fundo, confie no que você já construiu — eu estou aqui com você!",
        defaultDurationSec: 16,
      },
    ],
  },
];

export const ELTIS_VIDEO_EPISODES: EltisVideoEpisode[] = RAW_EPISODES.map((ep) => {
  const demoVideo = getDemoVideoByEpisodeId(ep.id);
  const measured = ELTIS_VIDEO_TIMINGS[ep.id];
  if (measured && measured.scenes.length === ep.scenes.length && measured.durationSec > 0) {
    return {
      ...ep,
      demoVideo,
      audioSrc: measured.audioSrc,
      durationSec: measured.durationSec,
      scenes: ep.scenes.map((scene, idx) => ({
        ...scene,
        startSec: measured.scenes[idx].startSec,
        endSec: measured.scenes[idx].endSec,
      })),
    };
  }

  let cursor = 0;
  const scenes: EltisVideoScene[] = ep.scenes.map((scene) => {
    const startSec = Number(cursor.toFixed(2));
    cursor += scene.defaultDurationSec;
    const endSec = Number(cursor.toFixed(2));
    return { ...scene, startSec, endSec };
  });

  return {
    ...ep,
    demoVideo,
    audioSrc: `/audio/eltis-video/${ep.id}.wav`,
    durationSec: Number(cursor.toFixed(2)),
    scenes,
  };
});

export function getEpisodesByTrack(track: EltisVideoTrack): EltisVideoEpisode[] {
  return ELTIS_VIDEO_EPISODES.filter((ep) => (ep.track ?? "exam_strategy") === track);
}

export function getEpisodeById(episodeId: string): EltisVideoEpisode | undefined {
  return ELTIS_VIDEO_EPISODES.find((ep) => ep.id === episodeId);
}

export function getEpisodeSceneAtTime(
  episode: EltisVideoEpisode,
  timeSec: number,
): { scene: EltisVideoScene; sceneIndex: number; sceneProgress: number } {
  const scenes = episode.scenes;
  if (scenes.length === 0) {
    throw new Error(`Episode ${episode.id} has no scenes`);
  }
  const clamped = Math.max(0, Math.min(episode.durationSec, timeSec));
  let idx = scenes.findIndex((s) => clamped >= s.startSec && clamped < s.endSec);
  if (idx === -1) {
    idx = clamped >= scenes[scenes.length - 1].endSec ? scenes.length - 1 : 0;
  }
  const scene = scenes[idx];
  const span = Math.max(0.05, scene.endSec - scene.startSec);
  const sceneProgress = Math.max(0, Math.min(1, (clamped - scene.startSec) / span));
  return { scene, sceneIndex: idx, sceneProgress };
}
