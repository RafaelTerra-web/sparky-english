import { NextRequest, NextResponse } from "next/server";
import { readBoundedJson } from "@/lib/bounded-json";
import { readSession, sameOrigin, SESSION_COOKIE } from "@/lib/auth-session";
import {
  cleanGeminiTtsPcm,
  extractPcm16FromGeminiAudio,
  masterStudioPcm16,
  pcm16ToWav,
  redactGeminiSecrets,
  resolveGeminiEndpoint,
  splitTextForTts,
} from "@/lib/eltis-gemini-shared";
import { checkEltisRateLimit } from "@/lib/eltis-rate-limit";
import {
  ELTIS_AUDIO_SAMPLE_RATE,
  ELTIS_VOICE_CAST,
  getChatTtsModels,
} from "@/lib/eltis-voice-policy";

const headers = { "Cache-Control": "private, no-store" };

async function synthesizeChunk({
  apiKey,
  chunk,
  lang,
  voiceName,
  style,
  models,
}: {
  apiKey: string;
  chunk: string;
  lang: "pt-BR" | "en-US";
  voiceName: string;
  style: string;
  models: readonly string[];
}): Promise<{ pcm: Buffer; sampleRate: number; channels: number; modelUsed: string } | { errorStatus: number; reason: string }> {
  let lastStatus = 0;
  let lastReason = "empty_audio_payload";

  for (const model of models) {
    const providers =
      resolveGeminiEndpoint(model, apiKey).isVertex ? (["vertex", "studio"] as const) : (["studio"] as const);

    for (const providerChoice of providers) {
      try {
        const { isVertex, url } = resolveGeminiEndpoint(model, apiKey, providerChoice);
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          signal: AbortSignal.timeout(45000),
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: chunk,
                    speechMetadata: { style },
                  },
                ],
              },
            ],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                languageCode: lang,
                voiceConfig: { prebuiltVoiceConfig: { voiceName } },
              },
            },
          }),
        });

        if (!res.ok) {
          lastStatus = res.status;
          const detail = redactGeminiSecrets((await res.text().catch(() => "")).slice(0, 180));
          lastReason = res.status === 402 ? "credits_depleted" : `gemini_http_${res.status}`;
          console.warn("ELTiS TTS fallback:", model, providerChoice, res.status, detail);
          if (isVertex && res.status === 403) continue;
          if (res.status === 401 || res.status === 402 || res.status === 403) break;
          break;
        }

        const json = (await res.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }> };
          }>;
        };
        const inline = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData;
        if (!inline?.data) continue;

        const rawBytes = Buffer.from(inline.data, "base64");
        if (rawBytes.length === 0) continue;
        const mime = inline.mimeType || "audio/wav";
        const extracted = extractPcm16FromGeminiAudio(rawBytes, mime);
        if (!extracted) continue;

        const cleanPcm = cleanGeminiTtsPcm(extracted.pcm, extracted.sampleRate);
        return {
          pcm: cleanPcm,
          sampleRate: extracted.sampleRate,
          channels: extracted.channels,
          modelUsed: model,
        };
      } catch (cause) {
        lastReason = redactGeminiSecrets(cause instanceof Error ? cause.message : "network_error");
      }
    }
    if (lastStatus === 401 || lastStatus === 402 || lastStatus === 403) break;
  }

  return { errorStatus: lastStatus, reason: lastReason };
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Origem inválida." }, { status: 403, headers });
  }
  const user = await readSession(request.cookies.get(SESSION_COOKIE)?.value);
  if (!user) {
    return NextResponse.json({ error: "Faça login novamente." }, { status: 401, headers });
  }

  const limit = checkEltisRateLimit(user.id, "eltis-tts", {
    maxRequests: 30,
    windowMs: 60_000,
    maxConcurrent: 2,
  });
  if (!limit.ok) {
    return NextResponse.json(
      { fallback: true, reason: limit.reason, error: "Muitas solicitações de voz. Aguarde alguns segundos." },
      { status: 429, headers: { ...headers, "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  try {
    const body = (await readBoundedJson(request, 16000)) as {
      text?: string;
      lang?: "pt-BR" | "en-US";
      modelTier?: "expressive" | "fast";
      mascot?: "sparky" | "pinky";
      style?: string;
    };

    const rawText = typeof body.text === "string" ? body.text.trim() : "";
    const chunks = splitTextForTts(rawText, 1000, 4);
    if (chunks.length === 0) {
      return NextResponse.json({ error: "Texto vazio." }, { status: 400, headers });
    }

    // Security policy: NEVER accept client-supplied API keys.
    const apiKey = (process.env.GEMINI_API_KEY ?? "").trim();
    if (!apiKey) {
      return NextResponse.json({ fallback: true, reason: "no_api_key" }, { headers });
    }

    const lang = body.lang === "en-US" ? "en-US" : "pt-BR";
    const cast = body.mascot === "pinky" ? ELTIS_VOICE_CAST.pinky : ELTIS_VOICE_CAST.sparky;
    const voiceName = cast.voiceName;
    const style =
      typeof body.style === "string" && body.style.trim()
        ? body.style.trim().slice(0, 220)
        : lang === "pt-BR"
          ? `${cast.defaultStyle} Natural Brazilian Portuguese accent.`
          : cast.defaultStyle;
    const models = getChatTtsModels(body.modelTier ?? "fast");

    const pcmChunks: Buffer[] = [];
    let sampleRate: number = ELTIS_AUDIO_SAMPLE_RATE;
    let channels = 1;
    let modelUsed = models[0];
    const gapBuffer = Buffer.alloc(Math.round(ELTIS_AUDIO_SAMPLE_RATE * 0.18) * 2);

    for (let i = 0; i < chunks.length; i++) {
      const result = await synthesizeChunk({
        apiKey,
        chunk: chunks[i],
        lang,
        voiceName,
        style,
        models,
      });
      if ("errorStatus" in result) {
        return NextResponse.json(
          {
            fallback: true,
            reason: result.errorStatus === 402 ? "credits_depleted" : result.reason,
          },
          { headers },
        );
      }
      sampleRate = result.sampleRate;
      channels = result.channels;
      modelUsed = result.modelUsed;
      pcmChunks.push(masterStudioPcm16(result.pcm, result.sampleRate));
      if (i < chunks.length - 1) {
        pcmChunks.push(gapBuffer);
      }
    }

    const combinedPcm = Buffer.concat(pcmChunks);
    const outBuffer = pcm16ToWav(combinedPcm, sampleRate, channels);

    return NextResponse.json(
      {
        fallback: false,
        audioBase64: outBuffer.toString("base64"),
        mimeType: "audio/wav",
        modelUsed,
        voiceName,
        chunks: chunks.length,
      },
      { headers },
    );
  } catch {
    return NextResponse.json({ fallback: true, reason: "unknown_error" }, { headers });
  } finally {
    limit.release();
  }
}
