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
    "durationSec": 226.58,
    "audioSrc": "/audio/eltis-video/fn01-simple-past.wav",
    "scenes": [
      {
        "id": "fn01-s1-gancho",
        "startSec": 0,
        "endSec": 29.7,
        "durationSec": 29.7
      },
      {
        "id": "fn01-s2-mecanica",
        "startSec": 30.08,
        "endSec": 61.6,
        "durationSec": 31.52
      },
      {
        "id": "fn01-s3-transformacao",
        "startSec": 61.98,
        "endSec": 96.65,
        "durationSec": 34.67
      },
      {
        "id": "fn01-s4-contexto",
        "startSec": 97.03,
        "endSec": 126.36,
        "durationSec": 29.33
      },
      {
        "id": "fn01-s5-armadilha",
        "startSec": 126.74,
        "endSec": 156.97,
        "durationSec": 30.23
      },
      {
        "id": "fn01-s6-desafio",
        "startSec": 157.35,
        "endSec": 193.2,
        "durationSec": 35.85
      },
      {
        "id": "fn01-s7-resumo",
        "startSec": 193.58,
        "endSec": 226.58,
        "durationSec": 33
      }
    ]
  },
  "fn02-simple-present-continuous": {
    "durationSec": 220.24,
    "audioSrc": "/audio/eltis-video/fn02-simple-present-continuous.wav",
    "scenes": [
      {
        "id": "fn02-s1-gancho",
        "startSec": 0,
        "endSec": 29.07,
        "durationSec": 29.07
      },
      {
        "id": "fn02-s2-mecanica",
        "startSec": 29.45,
        "endSec": 63.83,
        "durationSec": 34.38
      },
      {
        "id": "fn02-s3-transformacao",
        "startSec": 64.21,
        "endSec": 95.4,
        "durationSec": 31.19
      },
      {
        "id": "fn02-s4-contexto",
        "startSec": 95.78,
        "endSec": 124.9,
        "durationSec": 29.12
      },
      {
        "id": "fn02-s5-armadilha",
        "startSec": 125.28,
        "endSec": 156.7,
        "durationSec": 31.42
      },
      {
        "id": "fn02-s6-desafio",
        "startSec": 157.08,
        "endSec": 186.39,
        "durationSec": 29.31
      },
      {
        "id": "fn02-s7-resumo",
        "startSec": 186.77,
        "endSec": 220.24,
        "durationSec": 33.47
      }
    ]
  },
  "fn03-present-perfect-vs-past": {
    "durationSec": 223.37,
    "audioSrc": "/audio/eltis-video/fn03-present-perfect-vs-past.wav",
    "scenes": [
      {
        "id": "fn03-s1-gancho",
        "startSec": 0,
        "endSec": 31.99,
        "durationSec": 31.99
      },
      {
        "id": "fn03-s2-mecanica",
        "startSec": 32.37,
        "endSec": 67.66,
        "durationSec": 35.29
      },
      {
        "id": "fn03-s3-transformacao",
        "startSec": 68.04,
        "endSec": 97.06,
        "durationSec": 29.02
      },
      {
        "id": "fn03-s4-contexto",
        "startSec": 97.44,
        "endSec": 126.24,
        "durationSec": 28.8
      },
      {
        "id": "fn03-s5-armadilha",
        "startSec": 126.62,
        "endSec": 156.75,
        "durationSec": 30.13
      },
      {
        "id": "fn03-s6-desafio",
        "startSec": 157.13,
        "endSec": 191.06,
        "durationSec": 33.93
      },
      {
        "id": "fn03-s7-resumo",
        "startSec": 191.44,
        "endSec": 223.37,
        "durationSec": 31.93
      }
    ]
  },
  "fn04-conectivos-ideias": {
    "durationSec": 223.18,
    "audioSrc": "/audio/eltis-video/fn04-conectivos-ideias.wav",
    "scenes": [
      {
        "id": "fn04-s1-gancho",
        "startSec": 0,
        "endSec": 27.46,
        "durationSec": 27.46
      },
      {
        "id": "fn04-s2-mecanica",
        "startSec": 27.84,
        "endSec": 57.61,
        "durationSec": 29.77
      },
      {
        "id": "fn04-s3-transformacao",
        "startSec": 57.99,
        "endSec": 91.45,
        "durationSec": 33.46
      },
      {
        "id": "fn04-s4-contexto",
        "startSec": 91.83,
        "endSec": 123.49,
        "durationSec": 31.66
      },
      {
        "id": "fn04-s5-armadilha",
        "startSec": 123.87,
        "endSec": 158.65,
        "durationSec": 34.78
      },
      {
        "id": "fn04-s6-desafio",
        "startSec": 159.03,
        "endSec": 191.11,
        "durationSec": 32.08
      },
      {
        "id": "fn04-s7-resumo",
        "startSec": 191.49,
        "endSec": 223.18,
        "durationSec": 31.69
      }
    ]
  },
  "fn05-interpretacao-texto-zero": {
    "durationSec": 206.6,
    "audioSrc": "/audio/eltis-video/fn05-interpretacao-texto-zero.wav",
    "scenes": [
      {
        "id": "fn05-s1-gancho",
        "startSec": 0,
        "endSec": 28.47,
        "durationSec": 28.47
      },
      {
        "id": "fn05-s2-mecanica",
        "startSec": 28.85,
        "endSec": 55.39,
        "durationSec": 26.54
      },
      {
        "id": "fn05-s3-transformacao",
        "startSec": 55.77,
        "endSec": 84.84,
        "durationSec": 29.07
      },
      {
        "id": "fn05-s4-contexto",
        "startSec": 85.22,
        "endSec": 116.33,
        "durationSec": 31.11
      },
      {
        "id": "fn05-s5-armadilha",
        "startSec": 116.71,
        "endSec": 148.9,
        "durationSec": 32.19
      },
      {
        "id": "fn05-s6-desafio",
        "startSec": 149.28,
        "endSec": 175.8,
        "durationSec": 26.52
      },
      {
        "id": "fn05-s7-resumo",
        "startSec": 176.18,
        "endSec": 206.6,
        "durationSec": 30.42
      }
    ]
  },
  "fn06-passado-condicionais": {
    "durationSec": 224.29,
    "audioSrc": "/audio/eltis-video/fn06-passado-condicionais.wav",
    "scenes": [
      {
        "id": "fn06-s1-gancho",
        "startSec": 0,
        "endSec": 24.81,
        "durationSec": 24.81
      },
      {
        "id": "fn06-s2-mecanica",
        "startSec": 25.19,
        "endSec": 62.01,
        "durationSec": 36.82
      },
      {
        "id": "fn06-s3-transformacao",
        "startSec": 62.39,
        "endSec": 94.56,
        "durationSec": 32.17
      },
      {
        "id": "fn06-s4-contexto",
        "startSec": 94.94,
        "endSec": 123.74,
        "durationSec": 28.8
      },
      {
        "id": "fn06-s5-armadilha",
        "startSec": 124.12,
        "endSec": 156.99,
        "durationSec": 32.87
      },
      {
        "id": "fn06-s6-desafio",
        "startSec": 157.37,
        "endSec": 191.2,
        "durationSec": 33.83
      },
      {
        "id": "fn06-s7-resumo",
        "startSec": 191.58,
        "endSec": 224.29,
        "durationSec": 32.71
      }
    ]
  },
  "fn07-vocabulario-contexto": {
    "durationSec": 238.44,
    "audioSrc": "/audio/eltis-video/fn07-vocabulario-contexto.wav",
    "scenes": [
      {
        "id": "fn07-s1-gancho",
        "startSec": 0,
        "endSec": 28.61,
        "durationSec": 28.61
      },
      {
        "id": "fn07-s2-mecanica",
        "startSec": 28.99,
        "endSec": 66.9,
        "durationSec": 37.91
      },
      {
        "id": "fn07-s3-transformacao",
        "startSec": 67.28,
        "endSec": 102.66,
        "durationSec": 35.38
      },
      {
        "id": "fn07-s4-contexto",
        "startSec": 103.04,
        "endSec": 135.21,
        "durationSec": 32.17
      },
      {
        "id": "fn07-s5-armadilha",
        "startSec": 135.59,
        "endSec": 170.61,
        "durationSec": 35.02
      },
      {
        "id": "fn07-s6-desafio",
        "startSec": 170.99,
        "endSec": 204.43,
        "durationSec": 33.44
      },
      {
        "id": "fn07-s7-resumo",
        "startSec": 204.81,
        "endSec": 238.44,
        "durationSec": 33.63
      }
    ]
  },
  "fn08-listening-basico-eltis": {
    "durationSec": 208.21,
    "audioSrc": "/audio/eltis-video/fn08-listening-basico-eltis.wav",
    "scenes": [
      {
        "id": "fn08-s1-gancho",
        "startSec": 0,
        "endSec": 26.1,
        "durationSec": 26.1
      },
      {
        "id": "fn08-s2-mecanica",
        "startSec": 26.48,
        "endSec": 58.16,
        "durationSec": 31.68
      },
      {
        "id": "fn08-s3-transformacao",
        "startSec": 58.54,
        "endSec": 86.1,
        "durationSec": 27.56
      },
      {
        "id": "fn08-s4-contexto",
        "startSec": 86.48,
        "endSec": 116.75,
        "durationSec": 30.27
      },
      {
        "id": "fn08-s5-armadilha",
        "startSec": 117.13,
        "endSec": 148.21,
        "durationSec": 31.08
      },
      {
        "id": "fn08-s6-desafio",
        "startSec": 148.59,
        "endSec": 179.54,
        "durationSec": 30.95
      },
      {
        "id": "fn08-s7-resumo",
        "startSec": 179.92,
        "endSec": 208.21,
        "durationSec": 28.29
      }
    ]
  }
};
