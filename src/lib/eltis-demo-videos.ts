import type { EltisDemoVideoBeat, EltisDemoVideoSpec } from "./eltis-coach-types.ts";
import rawManifest from "./eltis-demo-video-manifest.json" with { type: "json" };

export type EltisDemoVideoBrief = EltisDemoVideoSpec & {
  episodeId: string;
  model: "gemini-omni-1.2-flash";
  aspectRatio: "16:9";
  omniPrompt: string;
};

type ManifestRecord = {
  available?: boolean;
  videoSrc?: string;
  model?: string;
  resolution?: "360p" | "720p" | "1080p";
  durationSec?: number;
  aspectRatio?: string;
};

const manifest = rawManifest as Record<string, ManifestRecord>;

const COMMON_AUDIO_GUARD =
  "Calm ambient classroom soundscape with soft acoustic warmth. No spoken dialogue, no gibberish text, no jarring cuts.";

const RAW_BRIEFS: Array<{
  episodeId: string;
  titlePt: string;
  sceneHookPt: string;
  pedagogicalFocusPt: string;
  referenceImage: string;
  beats: [EltisDemoVideoBeat, EltisDemoVideoBeat, EltisDemoVideoBeat];
  omniPrompt: string;
}> = [
  {
    episodeId: "fn01-simple-past",
    titlePt: "Laboratório de Sexta Passada",
    sceneHookPt: "Dois frascos de água na bancada de ciências e um caderno fechado marcado com LAST FRIDAY.",
    pedagogicalFocusPt: "Tempo fechado no passado: tudo que aconteceu na sexta-feira já terminou (tested, stayed, didn't repeat).",
    referenceImage: "/illustrations/eltis/fn01-simple-past.png",
    beats: [
      { range: "0–3s", visualPt: "Mesa de laboratório iluminada; o caderno abre na página 'LAST FRIDAY'." },
      { range: "3–7s", visualPt: "A primeira amostra permanece cristalina enquanto a mão anota 'tested & stayed'." },
      { range: "7–10s", visualPt: "O caderno fecha suavemente, selando a foto concluída no passado." },
    ],
    omniPrompt:
      `Use the attached illustration as the artistic style, lighting, and color-palette reference rather than a literal freeze frame. Continuous single-take cinematic shot in a warm modern high-school science lab. [0-3s] Soft morning sunlight sweeps across a wooden lab desk as an open notebook rests beside two clear glass water sample beakers, with a neat calendar tab reading "LAST FRIDAY". [3-7s] A student hand gently swirls the first beaker, which stays crystal clear, then writes clean checkmark notes in the lab log while dust motes float in the light. [7-10s] The student closes the notebook gently and sets the pen down, symbolizing a completed past moment. ${COMMON_AUDIO_GUARD}`,
  },
  {
    episodeId: "fn02-simple-present-continuous",
    titlePt: "Rotina Diária vs. Ao Vivo Agora",
    sceneHookPt: "Relógio de parede marcando a rotina escolar enquanto um experimento ferve na frente da câmera.",
    pedagogicalFocusPt: "Simple Present mostra o hábito de todo dia; Present Continuous mostra o que está acontecendo neste exato instante.",
    referenceImage: "/illustrations/eltis/fn02-present.png",
    beats: [
      { range: "0–3s", visualPt: "Ônibus escolar chegando no mesmo horário de manhã — rotina constante." },
      { range: "3–7s", visualPt: "Câmera desliza para dentro da sala: líquido azul borbulhando ao vivo no béquer." },
      { range: "7–10s", visualPt: "Foco alternado entre o relógio fixo e o movimento contínuo da reação." },
    ],
    omniPrompt:
      `Use the attached illustration as the artistic style, lighting, and color-palette reference rather than a literal freeze frame. Continuous smooth tracking shot bridging daily school routine and live action. [0-3s] Through a sunlit high-school window, a yellow school bus glides smoothly along its morning route while a wall clock ticks steadily, evoking daily habit. [3-7s] The camera pushes inward across a classroom table where a bright blue solution is actively bubbling and swirling inside a flask right now. [7-10s] Warm bokeh settles on the glowing flask in motion while the steady window frame remains calm behind it. ${COMMON_AUDIO_GUARD}`,
  },
  {
    episodeId: "fn03-present-perfect-vs-past",
    titlePt: "A Ponte do Passado até Agora",
    sceneHookPt: "Uma foto antiga datada de 2021 se conecta por um fio de luz dourado à mesa de estudo de hoje.",
    pedagogicalFocusPt: "Simple Past fecha a cena lá atrás (in 2021); Present Perfect estende a ponte até o presente (since / for).",
    referenceImage: "/illustrations/eltis/fn03-present-perfect.png",
    beats: [
      { range: "0–3s", visualPt: "Foto polaroid marcada '2021' repousa em foco suave sobre a escrivaninha." },
      { range: "3–7s", visualPt: "Um feixe de luz quente percorre a mesa ligando a foto ao caderno aberto hoje." },
      { range: "7–10s", visualPt: "Plano aberto mostrando passado e presente conectados na mesma cena contínua." },
    ],
    omniPrompt:
      `Use the attached illustration as the artistic style, lighting, and color-palette reference rather than a literal freeze frame. Continuous single-take cinematic desk shot with warm golden-hour rim lighting. [0-3s] Close-up on a framed school photograph dated "2021" resting on the left side of a clean study desk. [3-7s] The camera glides smoothly rightward along a glowing thread of warm amber light connecting the 2021 photo across a ruler-like timeline toward an open modern workbook. [7-10s] Both the past milestone and the glowing present desk settle in balanced harmony in the frame. ${COMMON_AUDIO_GUARD}`,
  },
  {
    episodeId: "fn04-conectivos-ideias",
    titlePt: "Pontes Lógicas entre Ideias",
    sceneHookPt: "Duas trilhas visuais — chuva na janela e estudo focado — unidas por uma ponte luminosa de contraste.",
    pedagogicalFocusPt: "Conectivos como although, despite e therefore indicam a direção lógica antes mesmo de você ler toda a frase.",
    referenceImage: "/illustrations/eltis/fn04-connectors.png",
    beats: [
      { range: "0–3s", visualPt: "Gotas de chuva na vidraça da biblioteca simbolizando um obstáculo." },
      { range: "3–7s", visualPt: "Câmera gira suavemente para uma luminária acesa e livros organizados." },
      { range: "7–10s", visualPt: "Arco luminoso sutil conecta os dois lados em equilíbrio visual." },
    ],
    omniPrompt:
      `Use the attached illustration as the artistic style, lighting, and color-palette reference rather than a literal freeze frame. Continuous unbroken panning shot inside a quiet, cozy school library. [0-3s] Soft rain droplets shimmer against a tall library window under cool slate-blue light, suggesting an obstacle. [3-7s] The camera smoothly pans right across the oak table toward a warm glowing brass lamp illuminating neat open study books. [7-10s] Warm golden reflections link the cool window light and the bright study desk into one cohesive, balanced composition. ${COMMON_AUDIO_GUARD}`,
  },
  {
    episodeId: "fn05-interpretacao-texto-zero",
    titlePt: "O Holofote da Evidência",
    sceneHookPt: "Um marca-texto luminoso desliza sobre o parágrafo até travar exatamente na frase que responde à pergunta.",
    pedagogicalFocusPt: "Você não precisa traduzir palavra por palavra: localize quem age e confirme a resposta numa frase exata.",
    referenceImage: "/illustrations/eltis/fn05-reading-basics.png",
    beats: [
      { range: "0–3s", visualPt: "Página acadêmica impressa com linhas nítidas em iluminação suave." },
      { range: "3–7s", visualPt: "Luz de leitura varre o texto rápido e ilumina apenas uma linha-chave." },
      { range: "7–10s", visualPt: "A linha selecionada ganha nitidez e destaque dourado enquanto o resto suaviza." },
    ],
    omniPrompt:
      `Use the attached illustration as the artistic style, lighting, and color-palette reference rather than a literal freeze frame. Continuous overhead macro tracking shot over a crisp printed school article on a dark studio desk. [0-3s] Soft directional light reveals neat columns of English academic text resting beside a yellow highlighter. [3-7s] A warm spotlight beam glides purposefully down the paragraph, scanning past supporting sentences until it pauses directly over one key evidence line. [7-10s] The focused evidence line glows warmly in sharp clarity while surrounding lines gently soften into calm bokeh. ${COMMON_AUDIO_GUARD}`,
  },
  {
    episodeId: "fn06-passado-condicionais",
    titlePt: "Linha do Tempo e Cenários 'If'",
    sceneHookPt: "Relógio girando para trás antes da campainha e uma janela que se abre de um dia nublado para um pátio ensolarado.",
    pedagogicalFocusPt: "Past Perfect marca o que aconteceu antes; Condicionais ligam a condição no 'If' ao seu resultado lógico.",
    referenceImage: "/illustrations/eltis/fn06-past-conditionals.png",
    beats: [
      { range: "0–3s", visualPt: "Sino escolar e porta da sala mostram duas ações em sequência temporal." },
      { range: "3–7s", visualPt: "Transição suave de luz fria para raios de sol entrando pela janela aberta." },
      { range: "7–10s", visualPt: "Caderno aberto exibe duas colunas visuais de causa e consequência." },
    ],
    omniPrompt:
      `Use the attached illustration as the artistic style, lighting, and color-palette reference rather than a literal freeze frame. Continuous single-take shot in an airy high-school classroom. [0-3s] A hallway wall clock ticks softly above a classroom doorway as morning light shifts from cool overcast tones to warm amber. [3-7s] The camera glides smoothly past the window as clouds part and golden sunlight floods across a student's open notebook. [7-10s] Light patterns split cleanly across the open pages, illustrating two parallel possibilities unfolding smoothly. ${COMMON_AUDIO_GUARD}`,
  },
  {
    episodeId: "fn07-vocabulario-contexto",
    titlePt: "Lupa nas Pistas de Contexto",
    sceneHookPt: "Uma lupa de vidro realça sinais sutis ao redor de uma palavra acadêmica difícil, revelando seu sentido.",
    pedagogicalFocusPt: "Definições embutidas, contrastes e verbos de cautela (might, suggest) revelam o significado sem precisar de dicionário.",
    referenceImage: "/illustrations/eltis/fn07-vocab-context.png",
    beats: [
      { range: "0–3s", visualPt: "Lupa se aproxima de uma página de livro didático com ilustrações botânicas." },
      { range: "3–7s", visualPt: "A lente percorre as palavras vizinhas, conectando pistas visuais e notas." },
      { range: "7–10s", visualPt: "A página inteira ganha foco cristalino com brilho sutil na palavra-alvo." },
    ],
    omniPrompt:
      `Use the attached illustration as the artistic style, lighting, and color-palette reference rather than a literal freeze frame. Continuous cinematic close-up shot over an illustrated biology textbook. [0-3s] A sleek glass magnifying lens drifts smoothly into frame above a richly illustrated page of leaves and clean diagrams. [3-7s] Through the glass, surrounding clue phrases and small margin sketches come into crisp magnified focus one by one. [7-10s] The lens lifts slightly as warm studio light bathes the whole page in clear, effortless understanding. ${COMMON_AUDIO_GUARD}`,
  },
  {
    episodeId: "fn08-listening-basico-eltis",
    titlePt: "Escuta Ativa na Sala de Aula",
    sceneHookPt: "Corredor e sala de aula ganhando vida enquanto o foco recai sobre ações práticas, horários e mudanças de plano.",
    pedagogicalFocusPt: "No Listening do ELTiS, ouça primeiro o verbo de ação, o número/horário e o momento em que o falante muda de ideia (but / instead).",
    referenceImage: "/illustrations/eltis/fn08-listening-basics.png",
    beats: [
      { range: "0–3s", visualPt: "Professora aponta para uma bancada organizada com materiais numerados." },
      { range: "3–7s", visualPt: "Câmera acompanha o gesto indicando a segunda prateleira em vez da primeira." },
      { range: "7–10s", visualPt: "Foco nítido nos itens corretos iluminados suavemente sobre a mesa." },
    ],
    omniPrompt:
      `Use the attached illustration as the artistic style, lighting, and color-palette reference rather than a literal freeze frame. Continuous single-take classroom perspective shot. [0-3s] Warm morning light enters an art-and-science classroom as neatly labeled supply trays sit on two shelves. [3-7s] Gently, a teacher's silhouette gestures past the first tray and directs attention toward the second shelf beside the window. [7-10s] The camera smoothly settles on the chosen tray bathed in soft emerald-cyan highlight, crisp and unambiguous. ${COMMON_AUDIO_GUARD}`,
  },
  {
    episodeId: "ep01-mapa-eltis",
    titlePt: "Visão Panorâmica do ELTiS 2.0",
    sceneHookPt: "Do fone de ouvido da Parte 1 (Listening) até o caderno da Parte 2 (Reading) numa única tomada fluida.",
    pedagogicalFocusPt: "24 questões de áudio + 26 de leitura numa escala oficial de 500 a 800 pontos — cada parte exige um ritmo próprio.",
    referenceImage: "/illustrations/eltis/ep01-structure.png",
    beats: [
      { range: "0–3s", visualPt: "Fones de ouvido estéreos repousam ao lado de um timer silencioso." },
      { range: "3–7s", visualPt: "Câmera desliza para um caderno de leitura e lápis alinhados com precisão." },
      { range: "7–10s", visualPt: "Plano superior amplo mostrando o mapa completo de duas etapas." },
    ],
    omniPrompt:
      `Use the attached illustration as the artistic style, lighting, and color-palette reference rather than a literal freeze frame. Continuous fluid overhead dolly shot over a sleek modern study desk. [0-3s] Matte studio headphones rest beside a calm glowing timer dial on the left side of the desk. [3-7s] The camera glides smoothly rightward across clean graphic dividers toward an open reading booklet and sharpened pencil. [7-10s] Pulling slightly upward, the two halves form a balanced two-part exam map glowing softly against deep navy surfaces. ${COMMON_AUDIO_GUARD}`,
  },
  {
    episodeId: "ep02-listening-instrucoes-math",
    titlePt: "Instruções 1× & Matemática Falada 2×",
    sceneHookPt: "Diagrama geométrico de sala de aula e régua/proporções ganhando clareza visual em duas passagens.",
    pedagogicalFocusPt: "Na 1ª audição de Math, capture o papel de cada número; na 2ª audição, confira condições, descontos e sinais.",
    referenceImage: "/illustrations/eltis/ep02-listening-math.png",
    beats: [
      { range: "0–3s", visualPt: "Quadro escuro exibe figuras geométricas limpas e proporcionais." },
      { range: "3–7s", visualPt: "Traços luminosos conectam medidas e frações sobre o quadro sem poluição." },
      { range: "7–10s", visualPt: "Resultado final se ilumina suavemente no centro da lousa." },
    ],
    omniPrompt:
      `Use the attached illustration as the artistic style, lighting, and color-palette reference rather than a literal freeze frame. Continuous smooth studio shot facing a modern dark-glass classroom board. [0-3s] Crisp geometric shapes and neat grid lines glow softly on the board beside a wooden ruler on the tray. [3-7s] Delicate luminous amber arcs trace between two proportions, visually comparing a whole unit and a shaded fraction. [7-10s] The final balanced ratio settles with a warm golden glow in the center of the clean frame. ${COMMON_AUDIO_GUARD}`,
  },
  {
    episodeId: "ep03-listening-dialogos-palestras",
    titlePt: "A Virada Depois do 'But'",
    sceneHookPt: "Armários escolares iluminados em cena contínua, captando o momento exato em que dois planos mudam de direção.",
    pedagogicalFocusPt: "Em áudios 1×, a resposta oficial quase sempre mora logo após uma palavra de virada como 'but', 'still' ou 'actually'.",
    referenceImage: "/illustrations/eltis/ep03-dialogues.png",
    beats: [
      { range: "0–3s", visualPt: "Corredor escolar tranquilo com luz azulada suave ao amanhecer." },
      { range: "3–7s", visualPt: "Câmera faz curva suave revelando um mural iluminado com aviso atualizado." },
      { range: "7–10s", visualPt: "Foco fecha no novo horário destacado no mural." },
    ],
    omniPrompt:
      `Use the attached illustration as the artistic style, lighting, and color-palette reference rather than a literal freeze frame. Continuous single-take tracking shot turning smoothly around a high-school locker corner. [0-3s] Cool indigo hallway light illuminates a row of quiet school lockers and a backpack resting on a bench. [3-7s] The camera pivots smoothly to reveal a warm sunlit bulletin board where a fresh sticky note covers an older schedule card. [7-10s] Soft focus holds on the updated amber note, symbolizing the key turning point in a conversation. ${COMMON_AUDIO_GUARD}`,
  },
  {
    episodeId: "ep04-gramatica-nivel5",
    titlePt: "Engrenagem da Concordância & Preposições",
    sceneHookPt: "Blocos translúcidos representando sujeito e verbo se alinhando após atravessar uma ponte de vidro.",
    pedagogicalFocusPt: "Isole frases preposicionais entre vírgulas ou após 'of/in/with' para enxergar o núcleo real do sujeito.",
    referenceImage: "/illustrations/eltis/ep04-grammar.png",
    beats: [
      { range: "0–3s", visualPt: "Peças de vidro fosco alinhadas sobre superfície escura elegante." },
      { range: "3–7s", visualPt: "Bloco central desliza levemente para baixo, revelando a conexão direta nas pontas." },
      { range: "7–10s", visualPt: "Os blocos das extremidades brilham juntos em encaixe perfeito." },
    ],
    omniPrompt:
      `Use the attached illustration as the artistic style, lighting, and color-palette reference rather than a literal freeze frame. Continuous architectural macro shot on a dark slate studio surface. [0-3s] Three sleek frosted-glass blocks rest in a row, catching cool violet and cyan edge highlights. [3-7s] The middle decorative block softly dims and glides slightly back, opening a clear luminous beam between the left and right blocks. [7-10s] The first and last blocks lock gently together with a crisp violet pulse of clarity. ${COMMON_AUDIO_GUARD}`,
  },
  {
    episodeId: "ep05-leitura-tabelas-entrelinhas",
    titlePt: "Cruzando Texto e Tabela",
    sceneHookPt: "Dois feixes de luz cruzam uma linha de tabela até o parágrafo explicativo logo abaixo.",
    pedagogicalFocusPt: "Questões de nível alto cruzam um número da tabela com a explicação de causa no texto.",
    referenceImage: "/illustrations/eltis/ep05-reading-tables.png",
    beats: [
      { range: "0–3s", visualPt: "Grade limpa de dados laboratoriais iluminada em perspectiva suave." },
      { range: "3–7s", visualPt: "Luz de destaque acompanha uma linha da tabela até uma nota lateral." },
      { range: "7–10s", visualPt: "Os dois pontos se conectam numa síntese visual nítida." },
    ],
    omniPrompt:
      `Use the attached illustration as the artistic style, lighting, and color-palette reference rather than a literal freeze frame. Continuous slow-motion tabletop shot over a clean printed chart and research summary. [0-3s] Soft rose-amber light skims across crisp printed table rows beside a glass stylus. [3-7s] A gentle warm light reflection traces from the third row of the chart down toward a single explanatory sentence below. [7-10s] Both the highlighted row and its matching explanation rest in serene, balanced focus. ${COMMON_AUDIO_GUARD}`,
  },
  {
    episodeId: "ep06-tatica-prova-real",
    titlePt: "Foco Calmo & Ritmo Constante",
    sceneHookPt: "Mesa de prova serena com relógio estável e luz suave, transmitindo controle e confiança.",
    pedagogicalFocusPt: "Corte extremos absolutos, elimine 2 distratores impossíveis primeiro e mantenha ritmo estável entre 35s e 65s.",
    referenceImage: "/illustrations/eltis/ep06-exam-tactics.png",
    beats: [
      { range: "0–3s", visualPt: "Cartão de alternativas limpo com duas opções suavizando em segundo plano." },
      { range: "3–7s", visualPt: "Relógio analógico elegante marca ritmo calmo e constante sobre a mesa." },
      { range: "7–10s", visualPt: "Uma única opção clara ganha luz dourada serena enquanto a cena se estabiliza." },
    ],
    omniPrompt:
      `Use the attached illustration as the artistic style, lighting, and color-palette reference rather than a literal freeze frame. Continuous calm, reassuring single-take shot in a serene sunlit study room. [0-3s] Soft amber morning light illuminates a clean desk with an uncluttered answer card and an elegant minimal desk clock. [3-7s] Two faint shadows drift away from the card as the clock second hand sweeps smoothly and steadily, evoking poised focus. [7-10s] A warm golden glow settles calmly over the desk, conveying readiness, clarity, and quiet confidence. ${COMMON_AUDIO_GUARD}`,
  },
];

export const ELTIS_DEMO_VIDEOS: EltisDemoVideoBrief[] = RAW_BRIEFS.map((item) => {
  const entry = manifest[item.episodeId];
  return {
    episodeId: item.episodeId,
    titlePt: item.titlePt,
    sceneHookPt: item.sceneHookPt,
    pedagogicalFocusPt: item.pedagogicalFocusPt,
    referenceImage: item.referenceImage,
    model: "gemini-omni-1.2-flash",
    aspectRatio: "16:9",
    durationSec: entry?.durationSec ?? 10,
    resolution: entry?.resolution ?? "720p",
    videoSrc: entry?.videoSrc ?? `/videos/eltis/${item.episodeId}.mp4`,
    available: entry?.available === true,
    beats: item.beats,
    omniPrompt: item.omniPrompt,
  };
});

export const ELTIS_DEMO_VIDEO_MAP: Record<string, EltisDemoVideoBrief> = Object.fromEntries(
  ELTIS_DEMO_VIDEOS.map((item) => [item.episodeId, item]),
);

export function getDemoVideoByEpisodeId(episodeId: string): EltisDemoVideoSpec | undefined {
  const brief = ELTIS_DEMO_VIDEO_MAP[episodeId];
  if (!brief) return undefined;
  return {
    titlePt: brief.titlePt,
    sceneHookPt: brief.sceneHookPt,
    pedagogicalFocusPt: brief.pedagogicalFocusPt,
    videoSrc: brief.videoSrc,
    referenceImage: brief.referenceImage,
    available: brief.available,
    durationSec: brief.durationSec,
    resolution: brief.resolution,
    beats: brief.beats,
  };
}
