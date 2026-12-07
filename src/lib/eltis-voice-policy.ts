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
 * Studio Listening MP3s play at their natural 1.0x recorded cadence without
 * browser WSOLA time-stretching, preserving clean articulation and pitch.
 */
export const ELTIS_STIMULUS_PLAYBACK_RATES: Readonly<Record<string, number>> = {};

export function getEltisStimulusRate(audioId?: string): number {
  if (!audioId) return 1;
  const factor = ELTIS_STIMULUS_PLAYBACK_RATES[audioId];
  return typeof factor === "number" ? Math.max(0.72, Math.min(1, factor)) : 1;
}

/**
 * Exam MP3 assets with verified articulation/truncation defects on disk that are
 * queued for regeneration via `scripts/generate-eltis-listening-audio.mjs`.
 * Deprioritized in exam selection so fresh simulados receive 100% clean audio.
 */
export const ELTIS_PENDING_REGEN_AUDIO_IDS: ReadonlySet<string> = new Set([
  "ec-study-l07-seedling-control",
  "ec-study-l02-permission-slip",
  "ec-l12-saline-ratio",
  "exchange-orientation",
  "ec-x-deadline-ext",
  "ec-l17-debate-schedule",
]);
