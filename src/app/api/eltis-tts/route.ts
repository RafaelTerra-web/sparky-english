import { NextRequest, NextResponse } from "next/server";
import { readBoundedJson } from "@/lib/bounded-json";
import { readSession, sameOrigin, SESSION_COOKIE } from "@/lib/auth-session";
import {
  cleanGeminiTtsPcm,
  pcm16ToWav,
  redactGeminiSecrets,
  resolveGeminiEndpoint,
} from "@/lib/eltis-gemini-shared";

const headers = { "Cache-Control": "private, no-store" };

function sanitizeForSpeech(input: string): string {
  return input
    .replace(/→/g, " para ")
    .replace(/−(\d)/g, " menos $1 ")
    .replace(/÷/g, " dividido por ")
    .replace(/×/g, " vezes ")
    .replace(/ELTiS/g, "Eltis")
    .replace(/[*_`#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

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
    if (!rawText) {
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
        ? ["gemini-3.8-flash-lite-tts", "gemini-2.5-flash-preview-tts", "gemini-3.8-flash-tts"]
        : ["gemini-3.8-flash-tts", "gemini-2.5-flash-preview-tts", "gemini-3.1-flash-tts-preview"];

    const cleanScript = sanitizeForSpeech(rawText);
    const isPinky = body.mascot === "pinky";
    const spokenPrompt =
      lang === "en-US"
        ? `You are an encouraging American English teacher. Read only the script cleanly in natural American English at a steady conversational pace:\n<speech>${cleanScript}</speech>`
        : isPinky
          ? `Você é a Professora Pinky, uma professora brasileira calorosa e clara preparando a aluna para a prova ELTiS. Leia exatamente o roteiro em português brasileiro natural, mantendo termos em inglês com pronúncia clara e sem comentários extras:\n<speech>${cleanScript}</speech>`
          : `Você é o Professor Sparky, um professor brasileiro caloroso e claro preparando a aluna para a prova ELTiS. Leia exatamente o roteiro em português brasileiro natural, mantendo termos em inglês com pronúncia clara e sem comentários extras:\n<speech>${cleanScript}</speech>`;

    let lastStatus = 0;
    let lastReason = "empty_audio_payload";

    for (const model of models) {
      try {
        const { isVertex, url } = resolveGeminiEndpoint(model, apiKey);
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
            contents: [{ role: "user", parts: [{ text: spokenPrompt }] }],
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
          console.warn("ELTiS TTS fallback:", model, res.status, detail);
          if (res.status === 401 || res.status === 402 || res.status === 403) break;
          continue;
        }

        const json = (await res.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }> };
          }>;
        };
        const inline = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData;
        if (!inline?.data) continue;

        const rawBytes = Buffer.from(inline.data, "base64");
        const mime = inline.mimeType || "audio/L16;rate=24000";
        let outBuffer: Buffer = rawBytes;
        let outMime = mime;

        if (/l16|pcm/i.test(mime)) {
          const rateMatch = mime.match(/rate=(\d+)/i);
          const rate = rateMatch ? Number(rateMatch[1]) : 24000;
          const cleanPcm = cleanGeminiTtsPcm(rawBytes, rate);
          outBuffer = pcm16ToWav(cleanPcm, rate, 1);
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
