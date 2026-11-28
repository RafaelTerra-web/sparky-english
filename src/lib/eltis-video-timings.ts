export type EltisSceneTiming = {
  id: string;
  startSec: number;
  endSec: number;
  durationSec: number;
};

export type EltisEpisodeTiming = {
  durationSec: number;
  audioSrc: string;
  scenes: EltisSceneTiming[];
};

export const ELTIS_VIDEO_TIMINGS: Record<string, EltisEpisodeTiming> = {
  "ep01-mapa-eltis": {
    "durationSec": 96.732,
    "audioSrc": "/audio/eltis-video/ep01-mapa-eltis.wav",
    "scenes": [
      {
        "id": "s1-estrutura",
        "startSec": 0,
        "endSec": 28.771,
        "durationSec": 28.771
      },
      {
        "id": "s2-regras-audio",
        "startSec": 29.151,
        "endSec": 53.252,
        "durationSec": 24.101
      },
      {
        "id": "s3-escala",
        "startSec": 53.632,
        "endSec": 77.013,
        "durationSec": 23.381
      },
      {
        "id": "s4-metodo",
        "startSec": 77.393,
        "endSec": 96.734,
        "durationSec": 19.341
      }
    ]
  },
  "ep02-listening-instrucoes-math": {
    "durationSec": 84.552,
    "audioSrc": "/audio/eltis-video/ep02-listening-instrucoes-math.wav",
    "scenes": [
      {
        "id": "s1-duas-audicoes",
        "startSec": 0,
        "endSec": 18.721,
        "durationSec": 18.721
      },
      {
        "id": "s2-sequencia",
        "startSec": 19.101,
        "endSec": 40.452,
        "durationSec": 21.351
      },
      {
        "id": "s3-taxa-fixa",
        "startSec": 40.832,
        "endSec": 61.623,
        "durationSec": 20.791
      },
      {
        "id": "s4-pegadinhas-math",
        "startSec": 62.003,
        "endSec": 84.554,
        "durationSec": 22.551
      }
    ]
  },
  "ep03-listening-dialogos-palestras": {
    "durationSec": 80.622,
    "audioSrc": "/audio/eltis-video/ep03-listening-dialogos-palestras.wav",
    "scenes": [
      {
        "id": "s1-uma-chance",
        "startSec": 0,
        "endSec": 19.761,
        "durationSec": 19.761
      },
      {
        "id": "s2-virada",
        "startSec": 20.141,
        "endSec": 40.182,
        "durationSec": 20.041
      },
      {
        "id": "s3-intencao",
        "startSec": 40.562,
        "endSec": 61.413,
        "durationSec": 20.851
      },
      {
        "id": "s4-palestra",
        "startSec": 61.793,
        "endSec": 80.624,
        "durationSec": 18.831
      }
    ]
  },
  "ep04-gramatica-nivel5": {
    "durationSec": 93.822,
    "audioSrc": "/audio/eltis-video/ep04-gramatica-nivel5.wav",
    "scenes": [
      {
        "id": "s1-corte-sujeito",
        "startSec": 0,
        "endSec": 21.721,
        "durationSec": 21.721
      },
      {
        "id": "s2-neither-nor",
        "startSec": 22.101,
        "endSec": 46.422,
        "durationSec": 24.321
      },
      {
        "id": "s3-despite-although",
        "startSec": 46.802,
        "endSec": 69.583,
        "durationSec": 22.781
      },
      {
        "id": "s4-past-perfect",
        "startSec": 69.963,
        "endSec": 93.824,
        "durationSec": 23.861
      }
    ]
  },
  "ep05-leitura-tabelas-entrelinhas": {
    "durationSec": 82.412,
    "audioSrc": "/audio/eltis-video/ep05-leitura-tabelas-entrelinhas.wav",
    "scenes": [
      {
        "id": "s1-pergunta-primeiro",
        "startSec": 0,
        "endSec": 19.011,
        "durationSec": 19.011
      },
      {
        "id": "s2-texto-tabela",
        "startSec": 19.391,
        "endSec": 38.512,
        "durationSec": 19.121
      },
      {
        "id": "s3-vocab-contexto",
        "startSec": 38.892,
        "endSec": 61.533,
        "durationSec": 22.641
      },
      {
        "id": "s4-entrelinhas",
        "startSec": 61.913,
        "endSec": 82.414,
        "durationSec": 20.501
      }
    ]
  },
  "ep06-tatica-prova-real": {
    "durationSec": 86.282,
    "audioSrc": "/audio/eltis-video/ep06-tatica-prova-real.wav",
    "scenes": [
      {
        "id": "s1-extremos",
        "startSec": 0,
        "endSec": 21.131,
        "durationSec": 21.131
      },
      {
        "id": "s2-eliminacao",
        "startSec": 21.511,
        "endSec": 42.432,
        "durationSec": 20.921
      },
      {
        "id": "s3-ritmo",
        "startSec": 42.812,
        "endSec": 65.043,
        "durationSec": 22.231
      },
      {
        "id": "s4-simulado",
        "startSec": 65.423,
        "endSec": 86.284,
        "durationSec": 20.861
      }
    ]
  }
};
