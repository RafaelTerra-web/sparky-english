import { NextRequest, NextResponse } from "next/server";
import { readBoundedJson } from "@/lib/bounded-json";
import { readSession, sameOrigin, SESSION_COOKIE } from "@/lib/auth-session";
import {
  buildLocalEltisTutorResponse,
  redactGeminiSecrets,
  resolveGeminiEndpoint,
  sanitizeEltisDirector,
  type EltisTutorContext,
  type EltisTutorResponse,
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
    const body = (await readBoundedJson(request, 24000)) as {
      question?: string;
      history?: Array<{ role?: string; text?: string }>;
      context?: EltisTutorContext;
      customApiKey?: string;
    };

    const question = typeof body.question === "string" ? body.question.trim().slice(0, 1200) : "";
    if (!question) {
      return NextResponse.json({ error: "Pergunta vazia." }, { status: 400, headers });
    }

    if (body.context?.examActive) {
      return NextResponse.json(
        {
          answer:
            "Durante o simulado em modo prova real eu fico em silêncio para não invalidar seu resultado. Assim que você concluir, analisamos juntos cada questão e montamos seu plano de ataque!",
          source: "exam-lock",
        } satisfies EltisTutorResponse,
        { headers },
      );
    }

    const apiKey =
      typeof body.customApiKey === "string" && body.customApiKey.trim()
        ? body.customApiKey.trim()
        : (process.env.GEMINI_API_KEY ?? "").trim();

    if (apiKey) {
      const ctx = body.context ?? {};
      const recentHistory = Array.isArray(body.history)
        ? body.history
            .slice(-6)
            .filter((h) => h && typeof h.text === "string")
            .map((h) => `${h.role === "user" ? "Ana" : "Professor"}: ${String(h.text).slice(0, 300)}`)
            .join("\n")
        : "";

      const itemContext = ctx.currentItem?.prompt
        ? `\nQuestão atual que a Ana está analisando (${ctx.currentItem.partLabel ?? "ELTiS"}${ctx.currentItem.microSkill ? ` · ${ctx.currentItem.microSkill}` : ""}):\nPrompt: ${ctx.currentItem.prompt}\nResposta correta: ${ctx.currentItem.answer ?? ""}\nExplicação base: ${ctx.currentItem.explanationPt ?? ""}\nArmadilha: ${ctx.currentItem.trapPt ?? ""}`
        : "";

      const prompt = `Você é o Professor ELTiS IA do Sparky English, tutor particular de voz e estratégia da estudante brasileira Ana Beatriz (17 anos, intercâmbio AFS).
Boletim oficial de referência (27/11/2026): Overall 652 (Level 3) | Grammar 621 | Inferential Comprehension 626 | Reading 642 | Vocabulary 648 | Listening 663 | Literal 679.
Meta obrigatória: atingir Nível 5 (704–800 pontos).
Projeção atual nos treinos: ${ctx.projectedOverall ?? 652}. Eixos mais fracos agora: ${(ctx.weakestAxes ?? ["grammar", "inferential"]).join(", ")}. Aba atual: ${ctx.currentTab ?? "dashboard"}.${itemContext}
${recentHistory ? `\nHistórico recente:\n${recentHistory}\n` : ""}
Diretrizes pedagógicas:
- Explique sempre o PORQUÊ da regra (não apenas o gabarito) de forma calorosa, ativa e fácil de lembrar em português do Brasil.
- Quando houver armadilha de tradução literal do português ou falsos cognatos, alerte explicitamente.
- Mantenha a prosa fluida (2 a 4 frases, sem listas ou markdown) para soar natural quando lida em voz neural.

Responda EXCLUSIVAMENTE em JSON válido neste formato exato:
{
  "answer": "Explicação clara, calorosa e cirúrgica em português do Brasil.",
  "englishExample": "Opcional: 1 frase curta em inglês exemplificando a regra ou contraste",
  "memoryRule": "Opcional: regra de bolso em 1 linha curta para memorizar (máx 72 chars)",
  "director": {
    "openTab": "dashboard | drills | exam | strategy (opcional)",
    "startAxis": "grammar | inferential | reading | vocabulary | listening | literal (opcional)",
    "openMistakes": false,
    "startOptimal": false,
    "highlightRule": "Título curto da regra (máx 42 chars, opcional)"
  }
}

Pergunta da Ana: ${question}`;

      for (const model of ["gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-2.5-flash"]) {
        try {
          const { url } = resolveGeminiEndpoint(model, apiKey);
          const res = await fetch(url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
            },
            signal: AbortSignal.timeout(25000),
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: prompt }] }],
              generationConfig: {
                responseMimeType: "application/json",
                temperature: 0.45,
              },
            }),
          });

          if (res.ok) {
            const data = (await res.json()) as {
              candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
            };
            const raw = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
            if (raw) {
              try {
                const parsed = JSON.parse(raw) as {
                  answer?: string;
                  englishExample?: string;
                  memoryRule?: string;
                  director?: unknown;
                };
                if (typeof parsed.answer === "string" && parsed.answer.trim()) {
                  return NextResponse.json(
                    {
                      answer: parsed.answer.trim(),
                      englishExample:
                        typeof parsed.englishExample === "string" && parsed.englishExample.trim()
                          ? parsed.englishExample.trim()
                          : undefined,
                      memoryRule:
                        typeof parsed.memoryRule === "string" && parsed.memoryRule.trim()
                          ? parsed.memoryRule.trim().slice(0, 96)
                          : undefined,
                      director: sanitizeEltisDirector(parsed.director),
                      source: model,
                    } satisfies EltisTutorResponse,
                    { headers },
                  );
                }
              } catch {
                // fall through to next model or local fallback
              }
            }
          } else {
            const errText = await res.text().catch(() => "");
            console.warn("ELTiS tutor Gemini fallback:", res.status, redactGeminiSecrets(errText.slice(0, 140)));
            if (res.status === 401 || res.status === 402 || res.status === 403) break;
          }
        } catch (cause) {
          console.warn(
            "ELTiS tutor request error:",
            redactGeminiSecrets(cause instanceof Error ? cause.message : "unknown"),
          );
        }
      }
    }

    return NextResponse.json(buildLocalEltisTutorResponse(question, body.context), { headers });
  } catch {
    return NextResponse.json(buildLocalEltisTutorResponse("plano nivel 5"), { headers });
  }
}
