import type {
  EltisVideoEpisode,
  EltisVideoMetadata,
  EltisVideoPracticeCta,
  EltisVideoScene,
  EltisVideoSceneDef,
  EltisVideoTrack,
} from "./eltis-coach-types.ts";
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
        id: "fn01-s1-conceito",
        label: "1. Conceito",
        subtitle:
          "Use Simple Past para ações que começaram e terminaram num momento definido do passado (yesterday, last week, in 2022).",
        narrationPt:
          "Oi! Vamos começar pela base de quase todas as histórias e textos escolares em inglês: o Simple Past. Você usa o passado simples sempre que uma ação começou e terminou num tempo fechado do passado, como ontem, semana passada ou em dois mil e vinte e dois. Pense nele como uma foto congelada de algo que já acabou.",
        defaultDurationSec: 15,
      },
      {
        id: "fn01-s2-formula",
        label: "2. Estrutura",
        subtitle:
          "Afirmativa: verbo + -ed ou irregular (went, saw, wrote). Negativa/Pergunta: didn't / Did + sujeito + verbo na forma base! Exceção: was / were.",
        narrationPt:
          "Na afirmativa, verbos regulares ganham e d no final, como finished e studied, enquanto irregulares mudam de forma, como go que vira went, e write que vira wrote. Já para negar ou perguntar, entra o auxiliar did ou didn't, e o verbo principal volta imediatamente para a forma normal. Só o verbo to be dispensa o did, usando was para singular e were para plural.",
        defaultDurationSec: 17,
      },
      {
        id: "fn01-s3-exemplos",
        label: "3. Exemplos",
        subtitle:
          "Afirmativa: 'Maya wrote the lab report yesterday.' · Negativa: 'She didn't forget the graph.' · Pergunta: 'Did you finish?' · Be: 'The results were clear.'",
        narrationPt:
          "Veja em contexto escolar: Maya wrote the lab report yesterday. Maya escreveu o relatório ontem. Na negativa: She didn't forget the graph. Note que usamos forget, e não forgot. Em pergunta: Did you finish on time? E com o verbo to be, nada de did: The results were clear, os resultados estavam claros.",
        defaultDurationSec: 16,
      },
      {
        id: "fn01-s4-armadilha",
        label: "4. Armadilha BR",
        subtitle:
          "Nunca conjugue o verbo duas vezes! Errado: 'She didn't went' / 'Did you studied?' → Certo: 'She didn't go' / 'Did you study?'.",
        narrationPt:
          "Atenção à armadilha número um dos brasileiros: dobrar o passado na mesma frase! Como em português a gente conjuga o verbo na negativa, dá vontade de dizer she didn't went ou did you studied. Não faça isso! O did já carregou o passado sozinho, então o verbo principal fica limpo: she didn't go, did you study.",
        defaultDurationSec: 16,
      },
      {
        id: "fn01-s5-checagem",
        label: "5. Mini-checagem",
        subtitle:
          "Teste rápido: 'Yesterday, the class ___ (not / visit) the museum.' → Resposta: 'didn't visit'. Agora pratique nos exercícios guiados!",
        narrationPt:
          "Mini-checagem rápida antes de praticar: Yesterday, the class, tracinho, the museum, no negativo com o verbo visit. Como temos yesterday e frase negativa, colocamos didn't mais o verbo na forma base: didn't visit! Fácil, né? Agora clique no botão de nível fácil para fixar na prática.",
        defaultDurationSec: 15,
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
        id: "fn02-s1-conceito",
        label: "1. Conceito",
        subtitle:
          "Simple Present = rotina, horários e fatos científicos sempre verdadeiros. Present Continuous = algo acontecendo agora ou nesta semana.",
        narrationPt:
          "No inglês escolar e no Éltis, escolher o presente certo muda todo o sentido da frase. O Simple Present descreve rotinas, regras da escola e fatos científicos que são sempre verdade, como a água ferver a cem graus. Já o Present Continuous mostra uma ação em andamento agora mesmo ou um projeto temporário desta semana.",
        defaultDurationSec: 16,
      },
      {
        id: "fn02-s2-formula",
        label: "2. Estrutura",
        subtitle:
          "Simple Present: He/She/It + verbo com -s/-es (does/doesn't). Present Continuous: am / is / are + verbo-ing.",
        narrationPt:
          "Veja as fórmulas lado a lado. No Simple Present, com I, you, we e they o verbo fica normal, mas com he, she e it você coloca o s no final, como the bus arrives, e usa does ou doesn't em perguntas e negativas. No Present Continuous, nunca esqueça os dois pedaços juntos: am, is ou are seguido do verbo com i n g.",
        defaultDurationSec: 17,
      },
      {
        id: "fn02-s3-exemplos",
        label: "3. Exemplos",
        subtitle:
          "Rotina/Fato: 'The library opens at 8 AM every day.' · Em andamento: 'Right now, students are testing a solar car.'",
        narrationPt:
          "Compare estes dois exemplos típicos da prova: The library opens at eight a m every day. É horário fixo, rotina, então Simple Present com s em opens. Agora olhe o segundo: Right now, students are testing a solar car. Temos right now indicando ação acontecendo neste instante, então are testing.",
        defaultDurationSec: 16,
      },
      {
        id: "fn02-s4-armadilha",
        label: "4. Armadilha BR",
        subtitle:
          "Cuidado duplo: (1) esquecer o '-s' em he/she/it ('The plant grow' × → 'grows' ✓) e (2) usar '-ing' em verbos de estado ('I am knowing' × → 'I know' ✓).",
        narrationPt:
          "Duas pegadinhas clássicas de português: primeira, esquecer o s quando o sujeito é singular, como the sensor measures, não measure. Segunda, colocar i n g em verbos de estado mental, como know, believe e prefer. Nunca diga I am knowing ou she is preferring; use sempre I know e she prefers!",
        defaultDurationSec: 16,
      },
      {
        id: "fn02-s5-checagem",
        label: "5. Mini-checagem",
        subtitle:
          "Teste rápido: 'Usually Anna walks to school, but today she ___ (take) the bus.' → Resposta: 'is taking'. Hora de praticar!",
        narrationPt:
          "Mini-checagem para fechar: Usually Anna walks to school, but today she, tracinho, the bus. A primeira parte é rotina com usually, por isso walks. Já o but today mostra uma exceção acontecendo hoje, então a resposta certa é is taking! Bora treinar nos exercícios fáceis.",
        defaultDurationSec: 15,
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
        id: "fn03-s1-conceito",
        label: "1. Conceito",
        subtitle:
          "Simple Past = porta fechada no passado (quando aconteceu importa). Present Perfect = ponte entre o passado e o AGORA (o resultado ainda vale!).",
        narrationPt:
          "Esta é a dúvida número um de estudantes brasileiros no Éltis: Present Perfect versus Simple Past. A lógica é visual: o Simple Past é uma porta fechada lá atrás, quando você diz exatamente quando algo aconteceu. Já o Present Perfect é uma ponte que liga o passado ao presente — a ação começou antes e continua ativa, ou o resultado dela importa agora.",
        defaultDurationSec: 17,
      },
      {
        id: "fn03-s2-formula",
        label: "2. Estrutura",
        subtitle:
          "Present Perfect: have / has + particípio (3ª coluna: written, been, studied). Pistas: since, for, already, yet, ever, recently.",
        narrationPt:
          "A fórmula do Present Perfect é have ou has mais o verbo na terceira coluna, o particípio passado, como have finished ou has grown. Fique de olho nas palavras-chave amigas dele: since para ponto de início, for para duração até hoje, already, yet, ever e recently. Já yesterday, last year e ago pertencem ao Simple Past.",
        defaultDurationSec: 17,
      },
      {
        id: "fn03-s3-exemplos",
        label: "3. Exemplos",
        subtitle:
          "Ligado ao agora: 'The school has used solar panels since 2022.' (ainda usa!) · Fechado: 'The school installed them in 2022.' (evento pontual).",
        narrationPt:
          "Veja como o sentido muda de verdade num texto escolar: The school has used solar panels since twenty twenty-two significa que a escola ainda usa painéis solares hoje. Já The school installed them in twenty twenty-two foca só no momento fechado em que a instalação aconteceu. No Éltis, essa diferença decide questões inteiras de interpretação!",
        defaultDurationSec: 17,
      },
      {
        id: "fn03-s4-armadilha",
        label: "4. Armadilha BR",
        subtitle:
          "NUNCA junte Present Perfect com data fechada! Errado: 'I have finished yesterday.' × → Certo: 'I finished yesterday.' ✓ ou 'I have already finished.' ✓.",
        narrationPt:
          "Cuidado com duas armadilhas clássicas do português: primeiro, nunca misture have ou has com data fechada, como I have finished yesterday — se tem yesterday, use só finished. Segundo, não traduza eu estudo aqui há três anos como I study here for three years; em inglês, algo que começou antes e segue até hoje exige I have studied here for three years!",
        defaultDurationSec: 17,
      },
      {
        id: "fn03-s5-checagem",
        label: "5. Mini-checagem",
        subtitle:
          "Teste rápido: 'Our club ___ (collect) 200 books since March.' → Pista 'since March' = ação ligada ao agora → 'has collected'!",
        narrationPt:
          "Mini-checagem relâmpago: Our club, tracinho, two hundred books since March. Qual é a pista mágica? Since March! Como liga março até hoje e club é singular, usamos has mais particípio: has collected. Pronto! Clique em praticar no nível fácil para treinar esse contraste.",
        defaultDurationSec: 15,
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
        id: "fn04-s1-conceito",
        label: "1. Conceito",
        subtitle:
          "Conectivos são placas de trânsito do texto: mostram se a próxima ideia vai virar (contraste), explicar (causa), concluir (efeito) ou somar (adição).",
        narrationPt:
          "Se você dominar conectivos, destrava tanto gramática quanto leitura no Éltis. Pense nos conectivos como placas de trânsito entre duas ideias: eles avisam na hora se o autor vai dar uma virada de contraste, explicar uma causa, mostrar uma consequência, somar uma informação ou impor uma condição.",
        defaultDurationSec: 15,
      },
      {
        id: "fn04-s2-formula",
        label: "2. Estrutura",
        subtitle:
          "Contraste: although / even though (+ frase) · despite (+ substantivo/-ing) · however (nova frase). Causa: because / since. Efeito: so / therefore. Condição: unless (= if not).",
        narrationPt:
          "Organize os quatro grupos essenciais na cabeça. Contraste usa although e even though antes de sujeito e verbo, despite antes de substantivo ou verbo com i n g, e however ligando frases com ponto ou ponto e vírgula. Causa usa because e since. Consequência usa so e therefore. E condição traz if e unless, que significa a menos que.",
        defaultDurationSec: 18,
      },
      {
        id: "fn04-s3-exemplos",
        label: "3. Exemplos",
        subtitle:
          "Contraste: 'Although it rained, we played.' / 'Despite the rain, we played.' · Causa/Efeito: 'The trail flooded; therefore, the hike was canceled.'",
        narrationPt:
          "Observe a engrenagem em frases reais: Although it rained, we played — tem sujeito it e verbo rained, por isso although. Já em Despite the rain, we played, vem só o substantivo the rain. E veja causa e consequência: The trail flooded; therefore, the hike was canceled. A trilha alagou; portanto, a caminhada foi cancelada.",
        defaultDurationSec: 17,
      },
      {
        id: "fn04-s4-armadilha",
        label: "4. Armadilha BR",
        subtitle:
          "Erro clássico: traduzir 'although' e 'but' juntos ('Although it was late, but we stayed' ×) ou usar 'despite of' × (certo: 'despite' ou 'in spite of').",
        narrationPt:
          "Fique alerta a duas pegadinhas que derrubam muita gente: nunca use although e but na mesma frase, porque os dois já fazem o contraste sozinhos! E nunca escreva despite of — o certo é só despite, sem of, ou então in spite of com três palavras. Conferir a palavra logo após a lacuna evita esse erro em dois segundos.",
        defaultDurationSec: 16,
      },
      {
        id: "fn04-s5-checagem",
        label: "5. Mini-checagem",
        subtitle:
          "Teste rápido: '___ the tight budget, the club built two robots.' (Sem verbo depois da lacuna!) → Resposta: 'Despite'. Agora treine!",
        narrationPt:
          "Mini-checagem rápida: Tracinho, the tight budget, the club built two robots. Há contraste entre orçamento apertado e construir dois robôs, e logo após a lacuna só temos o substantivo the tight budget, sem verbo conjugado. Logo, a resposta exata é Despite! Partiu praticar no nível fácil.",
        defaultDurationSec: 15,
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
        id: "fn05-s1-conceito",
        label: "1. Conceito",
        subtitle:
          "Ler bem em inglês NÃO é traduzir 100% das palavras: é capturar o assunto geral, localizar pistas explícitas e ligar quem fez o quê.",
        narrationPt:
          "Muita gente trava na leitura em inglês porque acha que precisa saber todas as palavras do texto antes de responder. Relaxa: ninguém lê assim na prova! Interpretar texto do zero é usar estratégia: primeiro entender sobre o que o aviso ou parágrafo fala, depois caçar a informação exata que a pergunta pediu.",
        defaultDurationSec: 16,
      },
      {
        id: "fn05-s2-formula",
        label: "2. Método 3 Passos",
        subtitle:
          "1) Título + 1ª frase = Ideia Principal · 2) Leia a pergunta e grife 2 palavras-chave · 3) Volte ao texto e ache a frase-âncora (mesmo com sinônimo).",
        narrationPt:
          "Guarde este método em três passos simples. Passo um: leia o título e a primeira frase para descobrir a ideia principal. Passo dois: leia a pergunta e destaque duas palavras-chave, como uma data, um local ou um motivo. Passo três: passe o olho no texto até achar a frase-âncora que responde exatamente aquilo, lembrando que a resposta certa pode usar sinônimos.",
        defaultDurationSec: 17,
      },
      {
        id: "fn05-s3-exemplos",
        label: "3. Exemplo Guiado",
        subtitle:
          "Aviso: 'The science room closes at 3:30 PM on Friday for floor waxing. Bring projects to Room 104.' → Pergunta: Onde entregar projetos na sexta? → Room 104!",
        narrationPt:
          "Vamos fazer juntos num aviso curto da escola: The science room closes at three thirty p m on Friday for floor waxing. Bring projects to Room one oh four. Se a pergunta quiser saber onde levar os projetos na sexta, você não trava em floor waxing! Você procura a palavra projects no texto e encontra na hora: Room one oh four.",
        defaultDurationSec: 17,
      },
      {
        id: "fn05-s4-armadilha",
        label: "4. Armadilha BR",
        subtitle:
          "Não marque uma opção só porque repete palavras do texto! Distratores misturam horários, trocam pessoas ou inventam detalhes fora do trecho.",
        narrationPt:
          "A maior armadilha na leitura básica é o efeito espelho: uma alternativa errada copia palavras idênticas do texto, mas troca o horário, inverte quem faz a ação ou inventa algo que não está escrito. Sempre confira se a alternativa diz a mesma verdade da frase-âncora, e não apenas palavras parecidas.",
        defaultDurationSec: 15,
      },
      {
        id: "fn05-s5-checagem",
        label: "5. Mini-checagem",
        subtitle:
          "No mesmo aviso, por que a sala fecha às 15h30? 'for floor waxing' = manutenção do piso! Pronto para praticar textos curtos fáceis?",
        narrationPt:
          "Mini-checagem no mesmo aviso: se perguntarem por que a sala de ciências fecha às três e meia, olhamos logo depois do horário e vemos for floor waxing, ou seja, manutenção do piso! Mesmo sem traduzir cada sílaba, você acertou cem por cento. Agora clique para praticar leitura fácil passo a passo.",
        defaultDurationSec: 15,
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
        id: "fn06-s1-conceito",
        label: "1. Linha do Tempo",
        subtitle:
          "Na linha do tempo: Past Perfect (1º evento) → Past Continuous (ação em curso) + Simple Past (interrupção) → Condicionais (causa hipotética).",
        narrationPt:
          "Agora que você já conhece o Simple Past, vamos dar o próximo passo que aparece direto nos textos de ciências e histórias do Éltis: organizar dois eventos no passado e falar de hipóteses com if. Pense sempre numa linha do tempo: o que estava acontecendo, o que aconteceu antes de tudo, e o que aconteceria se algo mudasse.",
        defaultDurationSec: 16,
      },
      {
        id: "fn06-s2-formula",
        label: "2. Fórmulas",
        subtitle:
          "Past Continuous: was/were + -ing (interrompido por when + Simple Past). Past Perfect: had + particípio. Condicionais: If + Present → will · If + Past → would · If + had → would have.",
        narrationPt:
          "Veja as três fórmulas-chave. Uma ação em andamento interrompida usa was ou were mais i n g junto com Simple Past. O evento que aconteceu antes de outro no passado usa had mais particípio, o Past Perfect. E nas condicionais, cada par anda casado: if mais presente chama will; if mais passado chama would; e if mais had chama would have.",
        defaultDurationSec: 18,
      },
      {
        id: "fn06-s3-exemplos",
        label: "3. Exemplos",
        subtitle:
          "Interrupção: 'We were measuring the liquid when the bell rang.' · Anterioridade: 'By 9 AM, the team had finished.' · Condicional: 'If it rains, the lab will move indoors.'",
        narrationPt:
          "Escute como fica natural em contexto escolar: We were measuring the liquid when the bell rang — estávamos medindo quando o sinal tocou. No Past Perfect: By nine a m, the team had finished — às nove, a equipe já tinha terminado antes. E na condicional: If it rains, the lab will move indoors.",
        defaultDurationSec: 17,
      },
      {
        id: "fn06-s4-armadilha",
        label: "4. Armadilha BR",
        subtitle:
          "Nunca coloque 'will' ou 'would' dentro da parte do 'If'! Errado: 'If it will rain...' × → Certo: 'If it rains, we will...' ✓.",
        narrationPt:
          "Armadilha clássica para brasileiros: colocar will ou would logo depois de if! A gente pensa se choverá ou se eu iria, mas em inglês a cláusula com if quase nunca leva will nem would. Diga sempre If it rains, we will stay inside, ou no plano imaginário, If I had more time, I would join the robotics club.",
        defaultDurationSec: 16,
      },
      {
        id: "fn06-s5-checagem",
        label: "5. Mini-checagem",
        subtitle:
          "Teste rápido: 'Before the teacher arrived, the students ___ (already / open) their books.' → Ação anterior no passado = 'had already opened'!",
        narrationPt:
          "Mini-checagem para testar a linha do tempo: Before the teacher arrived, the students, tracinho, their books. Os alunos abriram os livros antes de a professora chegar — passado antes do passado! Portanto, Past Perfect: had already opened. Agora pratique no nível fácil para consolidar!",
        defaultDurationSec: 15,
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
        id: "fn07-s1-conceito",
        label: "1. Conceito",
        subtitle:
          "Ninguém conhece todas as palavras de um texto acadêmico! O ELTiS testa se você usa pistas da frase para deduzir sentido e grau de certeza.",
        narrationPt:
          "Quando aparece uma palavra difícil num texto de biologia ou história, a reação natural é travar. Mas saiba de um segredo: o Éltis coloca palavras acadêmicas justamente para ver se você sabe usar as pistas ao redor da frase e perceber se o autor está afirmando com certeza ou apenas levantando uma hipótese.",
        defaultDurationSec: 16,
      },
      {
        id: "fn07-s2-formula",
        label: "2. 3 Pistas + Certeza",
        subtitle:
          "Pistas: (1) Definição ('or', 'such as', vírgula), (2) Contraste ('unlike', 'but'), (3) Causa ('because'). Cautela (hedging): 'suggests', 'might', 'likely' ≠ 'proves / always'.",
        narrationPt:
          "Use três pistas detetives. Primeira: definição ou exemplo logo depois de vírgula, or ou such as. Segunda: contraste com but ou unlike, que entrega o oposto da palavra. Terceira: escala de certeza! Na ciência, verbos como suggests, might e likely indicam cautela e evidência parcial, bem diferente de proves ou always.",
        defaultDurationSec: 17,
      },
      {
        id: "fn07-s3-exemplos",
        label: "3. Exemplos",
        subtitle:
          "Contexto: 'Unlike arid deserts, coastal valleys stay damp.' → 'arid' = seco! · Cautela: 'Early data suggest the river may recover.' → hipótese, não garantia total.",
        narrationPt:
          "Olhe como funciona na prática: Unlike arid deserts, coastal valleys stay damp. Mesmo sem saber arid, a palavra unlike faz contraste com vales úmidos, revelando que arid significa seco! E em Early data suggest the river may recover, os termos suggest e may avisam que é uma tendência provável, não uma garantia absoluta.",
        defaultDurationSec: 17,
      },
      {
        id: "fn07-s4-armadilha",
        label: "4. Armadilha BR",
        subtitle:
          "Cuidado com falsos cognatos! 'actually' = na verdade (não atualmente), 'pretend' = fingir (não pretender), 'eventually' = finalmente (não eventualmente).",
        narrationPt:
          "Atenção total aos falsos cognatos que enganam brasileiros! Actually significa na verdade, e não atualmente. Pretend significa fingir, e não pretender. Eventually quer dizer finalmente, com o tempo, e não de vez em quando. Sempre teste o significado escolhido dentro da frase inteira para ver se a lógica bate.",
        defaultDurationSec: 16,
      },
      {
        id: "fn07-s5-checagem",
        label: "5. Mini-checagem",
        subtitle:
          "Teste rápido: 'The fragile glass cracked easily, so students handled it carefully.' → O que é 'fragile'? → Delicado / fácil de quebrar! Vamos treinar!",
        narrationPt:
          "Mini-checagem de contexto: The fragile glass cracked easily, so students handled it carefully. O próprio verbo cracked easily entrega que fragile significa delicado, que quebra fácil. Viu como o contexto resolve? Agora clique para praticar no nível fácil e depois encarar questões modelo Éltis!",
        defaultDurationSec: 15,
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
        id: "fn08-s1-conceito",
        label: "1. Conceito",
        subtitle:
          "Ouvir em inglês fica leve quando você busca 3 âncoras: AÇÃO (verbo imperativo), DADOS (números, salas, horários) e VIRADA (mudança de plano).",
        narrationPt:
          "Muita gente acha que Listening é difícil porque tenta traduzir cada palavra na velocidade do áudio. A virada de chave é simples: seu ouvido só precisa pescar três âncoras principais — o verbo que manda fazer uma ação, os números e horários importantes, e qualquer palavra que mude o plano no meio da fala.",
        defaultDurationSec: 16,
      },
      {
        id: "fn08-s2-formula",
        label: "2. 3 Âncoras",
        subtitle:
          "1) Imperativo: 'Turn in / Do not open / Make sure to...' · 2) Quantidades: 'half / twice / by 3 PM / at least' · 3) Virada: 'but / actually / instead'.",
        narrationPt:
          "Fique craque nessas três famílias sonoras. Primeiro, comandos de sala de aula no imperativo, como turn in, entregar, do not open, não abra, e make sure to, certifique-se de. Segundo, números e expressões de quantidade como half, twice e at least. Terceiro, sinais de correção como actually e instead, que mudam a resposta final.",
        defaultDurationSec: 17,
      },
      {
        id: "fn08-s3-exemplos",
        label: "3. Exemplos",
        subtitle:
          "Instrução: 'Leave your backpack by the door before entering the lab.' · Virada: 'We planned to meet at 2, but Room 12 is booked, so let's meet at 3 instead.'",
        narrationPt:
          "Ouça dois modelos que caem direto na escola: Leave your backpack by the door before entering the lab. Ação um: deixar a mochila na porta; ação dois: entrar no laboratório. Agora o diálogo com virada: We planned to meet at two, but Room twelve is booked, so let's meet at three instead. Esqueça as duas horas; a resposta final é às três!",
        defaultDurationSec: 17,
      },
      {
        id: "fn08-s4-armadilha",
        label: "4. Armadilha BR",
        subtitle:
          "Não trave numa palavra que você não entendeu! E cuidado com sons parecidos: 15 (fifTEEN) vs 50 (FIFty), e instruções negativas ('don't forget' / 'except').",
        narrationPt:
          "Dois cuidados de ouro no Listening: primeiro, se escapou uma palavra, deixe ir e continue ouvindo o resto da frase — travar faz você perder a resposta logo à frente. Segundo, atenção aos pares de números parecidos como fifteen e fifty, e a negativos rápidos como don't e except que invertem a instrução.",
        defaultDurationSec: 16,
      },
      {
        id: "fn08-s5-checagem",
        label: "5. Mini-checagem",
        subtitle:
          "Ouça a lógica: 'Submit the worksheet by noon, unless you have lab today.' → Se você NÃO tem lab hoje, entrega até que horas? → Até meio-dia (noon)!",
        narrationPt:
          "Mini-checagem rápida: o professor diz Submit the worksheet by noon, unless you have lab today. Entregue a folha até meio-dia, a menos que tenha laboratório hoje. Quem não tem laboratório entrega até meio-dia! Perfeito — agora comece pelos áudios fáceis para aquecer o ouvido.",
        defaultDurationSec: 16,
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
          "Oi! Bem-vinda às nossas aulas práticas do Éltis dois ponto zero. Muita gente perde pontos não por falta de vocabulário, mas porque entra na prova sem saber a regra do jogo. O exame oficial tem cinquenta questões divididas em dois blocos claros: primeiro vinte e quatro questões de Listening, compreendendo instruções, matemática falada, diálogos e pequenas palestras; depois vinte e seis questões de Reading, cobrindo gramática em contexto, vocabulário e leitura de textos acadêmicos.",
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
    title: "Instruções em Sala & Matemática Falada (Áudio 2x)",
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
          "Chegamos ao episódio de estratégia de prova real. O primeiro filtro mais poderoso em múltiplas escolhas é desconfiar de afirmações absolutas e exageradas. Alternativas com palavras como always, never, completely ou everyone costumam ser falsas porque textos acadêmicos quase sempre trabalham com nuances, tendências e exceções.",
        defaultDurationSec: 15,
      },
      {
        id: "s2-eliminacao",
        label: "Riscar Distratores (×)",
        subtitle: "Risque visualmente as 2 opções claramente erradas antes de decidir entre as finalistas.",
        narrationPt:
          "Aqui dentro do próprio aplicativo você tem a ferramenta de riscar alternativas com o ícone de xis. Crie o hábito de sempre eliminar primeiro duas opções impossíveis: uma que foge do tempo ou escopo da pergunta, e outra que apenas recicla palavras do texto mudando quem causou a ação. Decidir entre duas finalistas dobra sua clareza.",
        defaultDurationSec: 15,
      },
      {
        id: "s3-ritmo",
        label: "Gestão do Tempo",
        subtitle: "Média ideal: ~35s em gramática e vocabulário; até ~65s para textos longos e tabelas.",
        narrationPt:
          "Cuide do relógio com inteligência. Questões objetivas de gramática e vocabulário devem levar cerca de trinta e cinco segundos quando você aplica o corte de preposições e olha a palavra seguinte à lacuna. Esse tempo economizado vira respiro de sobra de sessenta a sessenta e cinco segundos para você cruzar tabelas e interpretar textos longos sem afobação.",
        defaultDurationSec: 16,
      },
      {
        id: "s4-simulado",
        label: "Pronta para o Simulado",
        subtitle: "Feche o ciclo: assista → pratique no Treino cirúrgico → valide evolução no Simulado de 24 questões.",
        narrationPt:
          "Agora você conhece cada peça do exame e os exatos atalhos para resolver cada uma delas com tranquilidade. Alterne sempre entre estes vídeos, treinos focados nas suas habilidades prioritárias e o simulado cronometrado de vinte e quatro questões para sentir o ritmo real da prova. Bom treino, Ana — eu estou aqui com você!",
        defaultDurationSec: 16,
      },
    ],
  },
];

export const ELTIS_VIDEO_EPISODES: EltisVideoEpisode[] = RAW_EPISODES.map((ep) => {
  const measured = ELTIS_VIDEO_TIMINGS[ep.id];
  if (measured && measured.scenes.length === ep.scenes.length && measured.durationSec > 0) {
    return {
      ...ep,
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
