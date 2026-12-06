import type { LessonOpening } from "./content/lesson-openings.ts";
import type { SupportLocale } from "./language-policy.ts";
import type { MascotId } from "./rewards-shared.ts";
import { extractPcm16FromGeminiAudio, pcm16ToWav, resolveGeminiEndpoint } from "./eltis-gemini-shared.ts";
import { ELTIS_TTS_STUDIO_MODEL, ELTIS_VOICE_CAST } from "./eltis-voice-policy.ts";

export async function generateOpeningAudio(opening: LessonOpening, locale: SupportLocale, mascot: MascotId) {
  const openingKey = process.env.GEMINI_LESSON_OPENING_API_KEY?.trim();
  const apiKey = openingKey || process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error("voice-unavailable");
  const { url } = resolveGeminiEndpoint(ELTIS_TTS_STUDIO_MODEL, apiKey, openingKey ? "studio" : process.env.GEMINI_TTS_PROVIDER);
  const language = locale === "pt-BR" ? "portuguese" : "english";
  const text = [opening.rule[language], ...opening.examples.map(example => example.english), opening.usage[language]].join("\n\n");
  const style = locale === "pt-BR"
    ? "Warm Brazilian Portuguese tutor, conversational and clear. Use natural American English pronunciation for English terms and examples."
    : "Warm American English tutor, conversational and clear. Pause briefly between the rule, examples, and usage note.";
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    signal: AbortSignal.timeout(25000),
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text, speechMetadata: { style } }] }],
      generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { voice: ELTIS_VOICE_CAST[mascot].voiceName } } },
    }),
  });
  if (!response.ok) throw new Error("voice-unavailable");
  const result: {
    candidates?: { content?: { parts?: { inlineData?: { data?: string; mimeType?: string } }[] } }[];
  } = await response.json();
  const inline = result.candidates?.[0]?.content?.parts?.find(part => part.inlineData?.data)?.inlineData;
  if (!inline?.data || inline.data.length > 5_600_000) throw new Error("voice-empty");
  const audio = extractPcm16FromGeminiAudio(Buffer.from(inline.data, "base64"), inline.mimeType ?? "");
  if (!audio || audio.pcm.length < 2000) throw new Error("voice-empty");
  return pcm16ToWav(audio.pcm, audio.sampleRate, audio.channels);
}
