import { NextRequest, NextResponse } from "next/server";
import { readBoundedJson } from "@/lib/bounded-json";
import { readSession, sameOrigin, SESSION_COOKIE } from "@/lib/auth-session";
import {
  cleanGeminiTtsPcm,
  extractPcm16FromGeminiAudio,
  pcm16ToWav,
  redactGeminiSecrets,
  resolveGeminiEndpoint,
  sanitizeEltisSpeechText,
} from "@/lib/eltis-gemini-shared";

const headers = { "Cache-Control": "private, no-store" };

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Origem inválida." }, { status: 403, headers });
  }
  const user = await readSession(request.cookies.get(SESSION_COOKIE)?.value);
  if (!user) {
    return NextResponse.json({ error: "Faça login novamente." }, { status: 401, headers });
  }

  try {
    const body = (await readBoundedJson(request, 12000)) as {
      text?: string;
      lang?: "pt-BR" | "en-US";
      modelTier?: "expressive" | "fast";
      mascot?: "sparky" | "pinky";
      customApiKey?: string;
    };

    const rawText = typeof body.text === "string" ? body.text.trim().slice(0, 1400) : "";
    const cleanScript = sanitizeEltisSpeechText(rawText);
    if (!cleanScript) {
      return NextResponse.json({ error: "Texto vazio." }, { status: 400, headers });
    }

    const apiKey = (typeof body.customApiKey === "string" && body.customApiKey.trim())
      ? body.customApiKey.trim()
      : (process.env.GEMINI_API_KEY ?? "").trim();

    if (!apiKey) {
      return NextResponse.json({ fallback: true, reason: "no_api_key" }, { headers });
    }

    const lang = body.lang === "en-US" ? "en-US" : "pt-BR";
    const voiceName = body.mascot === "pinky" ? "Zephyr" : "Achird";
    const models =
      body.modelTier === "fast"
        ? ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts", "gemini-3.1-flash-tts-preview"]
        : [
            "gemini-3.8-flash-tts",
            "gemini-3.8-flash-lite-tts",
            "gemini-2.5-pro-preview-tts",
            "gemini-3.1-flash-tts-preview",
          ];

    let lastStatus = 0;
    let lastReason = "empty_audio_payload";

    for (const model of models) {
      const providers =
        resolveGeminiEndpoint(model, apiKey).isVertex ? (["vertex", "studio"] as const) : (["studio"] as const);

      for (const providerChoice of providers) {
        try {
          const { isVertex, url } = resolveGeminiEndpoint(model, apiKey, providerChoice);
          const generationConfig: Record<string, unknown> = {
            speechConfig: {
              languageCode: lang,
              voiceConfig: { prebuiltVoiceConfig: { voiceName } },
            },
          };
          if (!(isVertex && model === "gemini-3.1-flash-tts-preview")) {
            generationConfig.responseModalities = ["AUDIO"];
          }

          const res = await fetch(url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
            },
            signal: AbortSignal.timeout(45000),
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: cleanScript }] }],
              generationConfig,
            }),
          });

          if (!res.ok) {
            lastStatus = res.status;
            const detail = redactGeminiSecrets((await res.text().catch(() => "")).slice(0, 180));
            lastReason =
              res.status === 402
                ? "credits_depleted"
                : `gemini_http_${res.status}`;
            console.warn("ELTiS TTS fallback:", model, providerChoice, res.status, detail);
            if (isVertex && res.status === 403) {
              continue;
            }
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
          const mime = inline.mimeType || "audio/L16;rate=24000";
          let outBuffer: Buffer = rawBytes;
          let outMime = mime;

          const extracted = extractPcm16FromGeminiAudio(rawBytes, mime);
          if (extracted) {
            const cleanPcm = cleanGeminiTtsPcm(extracted.pcm, extracted.sampleRate);
            outBuffer = pcm16ToWav(cleanPcm, extracted.sampleRate, extracted.channels);
            outMime = "audio/wav";
          }

          return NextResponse.json(
            {
              fallback: false,
              audioBase64: outBuffer.toString("base64"),
              mimeType: outMime,
              modelUsed: model,
              voiceName,
            },
            { headers },
          );
        } catch (cause) {
          lastReason = redactGeminiSecrets(cause instanceof Error ? cause.message : "network_error");
        }
      }
      if (lastStatus === 401 || lastStatus === 402 || lastStatus === 403) break;
    }

    return NextResponse.json(
      {
        fallback: true,
        reason: lastStatus === 402 ? "credits_depleted" : lastReason,
      },
      { headers },
    );
  } catch {
    return NextResponse.json({ fallback: true, reason: "unknown_error" }, { headers });
  }
}
