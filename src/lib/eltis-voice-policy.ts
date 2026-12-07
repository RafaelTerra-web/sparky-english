/**
 * Single source of truth for ELTiS neural voice models, voice cast,
 * and style prompt versioning.
 *
 * Policy:
 * - Pre-generated studio assets (exams, dialogues, video lessons, drills, pronunciation):
 *   ALWAYS `gemini-3.8-flash-tts`. Never silently downgrade to Flash-Lite.
 * - Dynamic Pinky/Sparky chat TTS:
 *   PRIMARY `gemini-3.8-flash-lite-tts` (optional transient fallback to `gemini-3.8-flash-tts`).
 * - Pedagogical tutor text reasoning:
 *   PRIMARY `gemini-3.8-flash` (fallback `gemini-2.5-flash`).
 */

export const ELTIS_TTS_STUDIO_MODEL = "gemini-3.8-flash-tts" as const;
export const ELTIS_TTS_CHAT_MODEL = "gemini-3.8-flash-lite-tts" as const;
export const ELTIS_TUTOR_TEXT_MODELS = ["gemini-3.8-flash", "gemini-2.5-flash"] as const;

export const ELTIS_AUDIO_STYLE_VERSION = "v3-2026-12-01" as const;
export const ELTIS_AUDIO_SAMPLE_RATE = 24000 as const;

export type EltisVoiceRole =
  | "teacher_female"
  | "teacher_male"
  | "lecturer_female"
  | "lecturer_male"
  | "student_female"
  | "student_male"
  | "pinky"
  | "sparky";

export const ELTIS_VOICE_CAST: Record<
  EltisVoiceRole,
  {
    voiceName: string;
    defaultStyle: string;
    roleDescription: string;
  }
> = {
  teacher_female: {
    voiceName: "Kore",
    defaultStyle:
      "Clear, patient, professional American high-school teacher with crisp classroom articulation and measured didactic pacing.",
    roleDescription: "Female American high-school teacher, librarian, or advisor",
  },
  teacher_male: {
    voiceName: "Orus",
    defaultStyle:
      "Clear, steady, supportive American high-school teacher or counselor with calm authority and natural classroom pacing.",
    roleDescription: "Male American high-school teacher, counselor, or coach",
  },
  lecturer_female: {
    voiceName: "Sulafat",
    defaultStyle:
      "Articulate academic presenter delivering a high-school classroom lecture with clear emphasis on key terms and brief natural pauses between concepts.",
    roleDescription: "Female academic lecturer",
  },
  lecturer_male: {
    voiceName: "Charon",
    defaultStyle:
      "Warm, measured academic lecturer in an American high-school classroom with clear transitions and natural cadence.",
    roleDescription: "Male academic lecturer",
  },
  student_female: {
    voiceName: "Leda",
    defaultStyle:
      "Natural American high-school student speaking conversationally with authentic curiosity and clear everyday classroom pronunciation.",
    roleDescription: "Female American high-school student",
  },
  student_male: {
    voiceName: "Puck",
    defaultStyle:
      "Natural American high-school student speaking spontaneously and clearly in a realistic school conversation.",
    roleDescription: "Male American high-school student",
  },
  pinky: {
    voiceName: "Zephyr",
    defaultStyle:
      "Warm, encouraging, intelligent, and patient personal English tutor speaking naturally without theatrical exaggeration.",
    roleDescription: "Professora Pinky",
  },
  sparky: {
    voiceName: "Achird",
    defaultStyle:
      "Calm, warm, reassuring adult English tutor with steady clarity and natural conversational cadence.",
    roleDescription: "Professor Sparky",
  },
};

export function getChatTtsModels(tier?: "fast" | "expressive"): readonly string[] {
  if (tier === "expressive") {
    return [ELTIS_TTS_STUDIO_MODEL, ELTIS_TTS_CHAT_MODEL];
  }
  return [ELTIS_TTS_CHAT_MODEL, ELTIS_TTS_STUDIO_MODEL];
}

/**
 * Per-asset playback normalization factors for pre-generated studio audios
 * whose synthesized speaking rate exceeded ~2.68 words/sec, bringing them to
 * a natural American classroom cadence (~2.35 words/sec) with pitch preserved.
 */
export const ELTIS_STIMULUS_PLAYBACK_RATES: Readonly<Record<string, number>> = {
  "topic-ex-12": 0.72,
  "topic-ex-11": 0.72,
  "ec-l17-debate-schedule": 0.72,
  "ec-l05-sub-english": 0.73,
  "ec-x-deadline-ext": 0.73,
  "ec-study-l06-outline-feedback": 0.75,
  "lab-safety": 0.76,
  "ec-study-l05-rehearsal-swap": 0.76,
  "ec-x-science-slides": 0.79,
  "ec-l03-bio-report": 0.80,
  "topic-ex-08": 0.81,
  "exchange-orientation": 0.82,
  "ec-l20-lighting-crew": 0.83,
  "counselor-schedule": 0.83,
  "ec-x-library-renewal": 0.83,
  "ec-l15-pendulum-lab": 0.85,
  "ec-study-l08-bike-path": 0.86,
  "biology-lecture": 0.86,
};

export function getEltisStimulusRate(audioId?: string): number {
  if (!audioId) return 1;
  const factor = ELTIS_STIMULUS_PLAYBACK_RATES[audioId];
  return typeof factor === "number" ? Math.max(0.72, Math.min(1, factor)) : 1;
}
