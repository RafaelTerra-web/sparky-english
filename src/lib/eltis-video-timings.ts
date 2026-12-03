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
  },
  "fn01-simple-past": {
    "durationSec": 106.89,
    "audioSrc": "/audio/eltis-video/fn01-simple-past.wav",
    "scenes": [
      {
        "id": "fn01-s1-conceito",
        "startSec": 0,
        "endSec": 20.16,
        "durationSec": 20.16
      },
      {
        "id": "fn01-s2-formula",
        "startSec": 20.54,
        "endSec": 44.59,
        "durationSec": 24.05
      },
      {
        "id": "fn01-s3-exemplos",
        "startSec": 44.97,
        "endSec": 66.17,
        "durationSec": 21.2
      },
      {
        "id": "fn01-s4-armadilha",
        "startSec": 66.55,
        "endSec": 86.74,
        "durationSec": 20.19
      },
      {
        "id": "fn01-s5-checagem",
        "startSec": 87.12,
        "endSec": 106.89,
        "durationSec": 19.77
      }
    ]
  },
  "fn02-simple-present-continuous": {
    "durationSec": 109,
    "audioSrc": "/audio/eltis-video/fn02-simple-present-continuous.wav",
    "scenes": [
      {
        "id": "fn02-s1-conceito",
        "startSec": 0,
        "endSec": 19.98,
        "durationSec": 19.98
      },
      {
        "id": "fn02-s2-formula",
        "startSec": 20.36,
        "endSec": 44.46,
        "durationSec": 24.1
      },
      {
        "id": "fn02-s3-exemplos",
        "startSec": 44.84,
        "endSec": 70.48,
        "durationSec": 25.64
      },
      {
        "id": "fn02-s4-armadilha",
        "startSec": 70.86,
        "endSec": 89.34,
        "durationSec": 18.48
      },
      {
        "id": "fn02-s5-checagem",
        "startSec": 89.72,
        "endSec": 109,
        "durationSec": 19.28
      }
    ]
  },
  "fn03-present-perfect-vs-past": {
    "durationSec": 115.53,
    "audioSrc": "/audio/eltis-video/fn03-present-perfect-vs-past.wav",
    "scenes": [
      {
        "id": "fn03-s1-conceito",
        "startSec": 0,
        "endSec": 24.39,
        "durationSec": 24.39
      },
      {
        "id": "fn03-s2-formula",
        "startSec": 24.77,
        "endSec": 48.34,
        "durationSec": 23.57
      },
      {
        "id": "fn03-s3-exemplos",
        "startSec": 48.72,
        "endSec": 71.19,
        "durationSec": 22.47
      },
      {
        "id": "fn03-s4-armadilha",
        "startSec": 71.57,
        "endSec": 95.52,
        "durationSec": 23.95
      },
      {
        "id": "fn03-s5-checagem",
        "startSec": 95.9,
        "endSec": 115.53,
        "durationSec": 19.63
      }
    ]
  },
  "fn04-conectivos-ideias": {
    "durationSec": 103.24,
    "audioSrc": "/audio/eltis-video/fn04-conectivos-ideias.wav",
    "scenes": [
      {
        "id": "fn04-s1-conceito",
        "startSec": 0,
        "endSec": 18.57,
        "durationSec": 18.57
      },
      {
        "id": "fn04-s2-formula",
        "startSec": 18.95,
        "endSec": 38.58,
        "durationSec": 19.63
      },
      {
        "id": "fn04-s3-exemplos",
        "startSec": 38.96,
        "endSec": 60.35,
        "durationSec": 21.39
      },
      {
        "id": "fn04-s4-armadilha",
        "startSec": 60.73,
        "endSec": 82.37,
        "durationSec": 21.64
      },
      {
        "id": "fn04-s5-checagem",
        "startSec": 82.75,
        "endSec": 103.24,
        "durationSec": 20.49
      }
    ]
  },
  "fn05-interpretacao-texto-zero": {
    "durationSec": 104.41,
    "audioSrc": "/audio/eltis-video/fn05-interpretacao-texto-zero.wav",
    "scenes": [
      {
        "id": "fn05-s1-conceito",
        "startSec": 0,
        "endSec": 18.67,
        "durationSec": 18.67
      },
      {
        "id": "fn05-s2-formula",
        "startSec": 19.05,
        "endSec": 43.16,
        "durationSec": 24.11
      },
      {
        "id": "fn05-s3-exemplos",
        "startSec": 43.54,
        "endSec": 65.7,
        "durationSec": 22.16
      },
      {
        "id": "fn05-s4-armadilha",
        "startSec": 66.08,
        "endSec": 86.31,
        "durationSec": 20.23
      },
      {
        "id": "fn05-s5-checagem",
        "startSec": 86.69,
        "endSec": 104.41,
        "durationSec": 17.72
      }
    ]
  },
  "fn06-passado-condicionais": {
    "durationSec": 107.69,
    "audioSrc": "/audio/eltis-video/fn06-passado-condicionais.wav",
    "scenes": [
      {
        "id": "fn06-s1-conceito",
        "startSec": 0,
        "endSec": 19.73,
        "durationSec": 19.73
      },
      {
        "id": "fn06-s2-formula",
        "startSec": 20.11,
        "endSec": 45.25,
        "durationSec": 25.14
      },
      {
        "id": "fn06-s3-exemplos",
        "startSec": 45.63,
        "endSec": 65.66,
        "durationSec": 20.03
      },
      {
        "id": "fn06-s4-armadilha",
        "startSec": 66.04,
        "endSec": 86.96,
        "durationSec": 20.92
      },
      {
        "id": "fn06-s5-checagem",
        "startSec": 87.34,
        "endSec": 107.69,
        "durationSec": 20.35
      }
    ]
  },
  "fn07-vocabulario-contexto": {
    "durationSec": 104.7,
    "audioSrc": "/audio/eltis-video/fn07-vocabulario-contexto.wav",
    "scenes": [
      {
        "id": "fn07-s1-conceito",
        "startSec": 0,
        "endSec": 15.87,
        "durationSec": 15.87
      },
      {
        "id": "fn07-s2-formula",
        "startSec": 16.25,
        "endSec": 40.23,
        "durationSec": 23.98
      },
      {
        "id": "fn07-s3-exemplos",
        "startSec": 40.61,
        "endSec": 65.87,
        "durationSec": 25.26
      },
      {
        "id": "fn07-s4-armadilha",
        "startSec": 66.25,
        "endSec": 86.25,
        "durationSec": 20
      },
      {
        "id": "fn07-s5-checagem",
        "startSec": 86.63,
        "endSec": 104.7,
        "durationSec": 18.07
      }
    ]
  },
  "fn08-listening-basico-eltis": {
    "durationSec": 100.88,
    "audioSrc": "/audio/eltis-video/fn08-listening-basico-eltis.wav",
    "scenes": [
      {
        "id": "fn08-s1-conceito",
        "startSec": 0,
        "endSec": 16.66,
        "durationSec": 16.66
      },
      {
        "id": "fn08-s2-formula",
        "startSec": 17.04,
        "endSec": 38.87,
        "durationSec": 21.83
      },
      {
        "id": "fn08-s3-exemplos",
        "startSec": 39.25,
        "endSec": 61.67,
        "durationSec": 22.42
      },
      {
        "id": "fn08-s4-armadilha",
        "startSec": 62.05,
        "endSec": 81.45,
        "durationSec": 19.4
      },
      {
        "id": "fn08-s5-checagem",
        "startSec": 81.83,
        "endSec": 100.88,
        "durationSec": 19.05
      }
    ]
  }
};
