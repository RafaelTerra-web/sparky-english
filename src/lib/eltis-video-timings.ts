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
    "durationSec": 94.52,
    "audioSrc": "/audio/eltis-video/ep01-mapa-eltis.wav",
    "scenes": [
      {
        "id": "s1-estrutura",
        "startSec": 0,
        "endSec": 27.94,
        "durationSec": 27.94
      },
      {
        "id": "s2-regras-audio",
        "startSec": 28.32,
        "endSec": 50.82,
        "durationSec": 22.5
      },
      {
        "id": "s3-escala",
        "startSec": 51.2,
        "endSec": 74.21,
        "durationSec": 23.01
      },
      {
        "id": "s4-metodo",
        "startSec": 74.59,
        "endSec": 94.52,
        "durationSec": 19.93
      }
    ]
  },
  "ep02-listening-instrucoes-math": {
    "durationSec": 84.03,
    "audioSrc": "/audio/eltis-video/ep02-listening-instrucoes-math.wav",
    "scenes": [
      {
        "id": "s1-duas-audicoes",
        "startSec": 0,
        "endSec": 19.95,
        "durationSec": 19.95
      },
      {
        "id": "s2-sequencia",
        "startSec": 20.33,
        "endSec": 43.41,
        "durationSec": 23.08
      },
      {
        "id": "s3-taxa-fixa",
        "startSec": 43.79,
        "endSec": 63.2,
        "durationSec": 19.41
      },
      {
        "id": "s4-pegadinhas-math",
        "startSec": 63.58,
        "endSec": 84.03,
        "durationSec": 20.45
      }
    ]
  },
  "ep03-listening-dialogos-palestras": {
    "durationSec": 83.3,
    "audioSrc": "/audio/eltis-video/ep03-listening-dialogos-palestras.wav",
    "scenes": [
      {
        "id": "s1-uma-chance",
        "startSec": 0,
        "endSec": 19.43,
        "durationSec": 19.43
      },
      {
        "id": "s2-virada",
        "startSec": 19.81,
        "endSec": 40.25,
        "durationSec": 20.44
      },
      {
        "id": "s3-intencao",
        "startSec": 40.63,
        "endSec": 63.59,
        "durationSec": 22.96
      },
      {
        "id": "s4-palestra",
        "startSec": 63.97,
        "endSec": 83.3,
        "durationSec": 19.33
      }
    ]
  },
  "ep04-gramatica-nivel5": {
    "durationSec": 89.72,
    "audioSrc": "/audio/eltis-video/ep04-gramatica-nivel5.wav",
    "scenes": [
      {
        "id": "s1-corte-sujeito",
        "startSec": 0,
        "endSec": 23.03,
        "durationSec": 23.03
      },
      {
        "id": "s2-neither-nor",
        "startSec": 23.41,
        "endSec": 45.55,
        "durationSec": 22.14
      },
      {
        "id": "s3-despite-although",
        "startSec": 45.93,
        "endSec": 66.76,
        "durationSec": 20.83
      },
      {
        "id": "s4-past-perfect",
        "startSec": 67.14,
        "endSec": 89.72,
        "durationSec": 22.58
      }
    ]
  },
  "ep05-leitura-tabelas-entrelinhas": {
    "durationSec": 82.55,
    "audioSrc": "/audio/eltis-video/ep05-leitura-tabelas-entrelinhas.wav",
    "scenes": [
      {
        "id": "s1-pergunta-primeiro",
        "startSec": 0,
        "endSec": 20.29,
        "durationSec": 20.29
      },
      {
        "id": "s2-texto-tabela",
        "startSec": 20.67,
        "endSec": 39.51,
        "durationSec": 18.84
      },
      {
        "id": "s3-vocab-contexto",
        "startSec": 39.89,
        "endSec": 61.58,
        "durationSec": 21.69
      },
      {
        "id": "s4-entrelinhas",
        "startSec": 61.96,
        "endSec": 82.55,
        "durationSec": 20.59
      }
    ]
  },
  "ep06-tatica-prova-real": {
    "durationSec": 85.84,
    "audioSrc": "/audio/eltis-video/ep06-tatica-prova-real.wav",
    "scenes": [
      {
        "id": "s1-extremos",
        "startSec": 0,
        "endSec": 22.93,
        "durationSec": 22.93
      },
      {
        "id": "s2-eliminacao",
        "startSec": 23.31,
        "endSec": 44.49,
        "durationSec": 21.18
      },
      {
        "id": "s3-ritmo",
        "startSec": 44.87,
        "endSec": 66.61,
        "durationSec": 21.74
      },
      {
        "id": "s4-simulado",
        "startSec": 66.99,
        "endSec": 85.84,
        "durationSec": 18.85
      }
    ]
  }
};
