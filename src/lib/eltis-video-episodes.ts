import type { EltisDiagnosticAxis } from "./eltis-coach-types.ts";
import { ELTIS_VIDEO_TIMINGS } from "./eltis-video-timings.ts";

export type EltisVideoSceneDef = {
  id: string;
  label: string;
  subtitle: string;
  narrationPt: string;
  defaultDurationSec: number;
};

export type EltisVideoScene = EltisVideoSceneDef & {
  startSec: number;
  endSec: number;
};

export type EltisVideoPracticeCta =
  | { label: string; kind: "optimal" }
  | { label: string; kind: "axis"; axis: EltisDiagnosticAxis }
  | { label: string; kind: "exam"; examMode: "sprint-24" | "full-50" };

export type EltisVideoEpisode = {
  id: string;
  number: string;
  tag: string;
  title: string;
  summary: string;
  takeaway: string;
  accent: string;
  illustration: string;
  audioSrc: string;
  durationSec: number;
  scenes: EltisVideoScene[];
  practiceCta: EltisVideoPracticeCta;
};

type RawEpisodeDef = Omit<EltisVideoEpisode, "durationSec" | "scenes" | "audioSrc"> & {
  scenes: EltisVideoSceneDef[];
};

const RAW_EPISODES: RawEpisodeDef[] = [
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
