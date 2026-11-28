import { NextRequest, NextResponse } from "next/server";
import { readBoundedJson } from "@/lib/bounded-json";
import { readSession, sameOrigin, SESSION_COOKIE } from "@/lib/auth-session";
import { ANA_OFFICIAL_BASELINE, ELTIS_AXIS_META } from "@/lib/eltis-coach-state";
import {
  buildLocalEltisTutorResponse,
  redactGeminiSecrets,
  resolveGeminiEndpoint,
  sanitizeEltisDirector,
  sanitizePedagogicalHighlights,
  sanitizeTutorAnswer,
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
      mascot?: "sparky" | "pinky";
      customApiKey?: string;
    };

    const isPinky = body.mascot === "pinky";
    const professorTitle = isPinky ? "Professora Pinky" : "Professor Sparky";
    const professorRole = isPinky ? "Professora Particular de Inglês" : "Professor Particular de Inglês";
    const professorTone = isPinky ? "uma professora humana acolhedora, clara e direta" : "um professor humano acolhedor, claro e direto";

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
      const studyAxes = Array.isArray(ctx.weakestAxes)
        ? ctx.weakestAxes.map((axis) => ELTIS_AXIS_META[axis]?.labelPt).filter(Boolean).join(", ")
        : "";
      const asksAboutProgress = /(?:^|[^\p{L}])(?:notas?|pontuaç(?:ão|ões)|pontos?|níve(?:l|is)|progresso|plano)(?=$|[^\p{L}])/iu.test(question);
      const progressContext = asksAboutProgress
        ? `\nDados para responder se a pergunta precisar deles: nota estimada ${ctx.projectedOverall ?? ANA_OFFICIAL_BASELINE.overall}. Meta de estudo: nível ${ANA_OFFICIAL_BASELINE.targetLevel} (${ANA_OFFICIAL_BASELINE.targetScore} pontos).`
        : "";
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

      const prompt = `Você é ${isPinky ? "a" : "o"} ${professorTitle}, ${professorRole} da estudante Ana Beatriz no Sparky English.
Contexto interno (use só para escolher exemplos e o treino; não cite na resposta):
Habilidades a praticar: ${studyAxes || "Gramática e leitura nas entrelinhas"}. Aba atual: ${ctx.currentTab ?? "dashboard"}.${progressContext}${itemContext}
${recentHistory ? `\nHistórico recente:\n${recentHistory}\n` : ""}
Regras de comunicação e didática:
- Fale como ${professorTone} em português do Brasil (2 a 4 frases, sem listas ou markdown para soar natural quando lido em voz alta).
- Responda direto à dúvida, sem se reapresentar nem repetir informações.
- Só mencione nota, pontos, 652, 704, Nível 5, potencial de ganho ou maior ganho se a estudante perguntar explicitamente sobre nota, nível, progresso ou plano.
- Use texto falado, sem rótulos de tom, instruções de narração ou direções de cena.
- NUNCA mencione modelos de inteligência artificial, APIs, vozes neurais, código, JSON ou bastidores do sistema.
- Explique sempre o PORQUÊ da regra com clareza e alerte quando houver armadilha de tradução literal do português.
- Sempre que fizer sentido encaminhar o aluno para praticar no app, preencha o campo "director" com o destino exato e um "actionLabel" claro com verbo de ação (ex: "Treinar Gramática agora", "Iniciar simulado rápido", "Abrir lição de Past Perfect").

Destinos válidos para "director":
- "openTab": "dashboard" | "lessons" | "drills" | "exam" | "strategy" | "settings" ("lessons" abre as videoaulas do ELTiS com a Pinky)
- "startAxis": "grammar" | "inferential" | "reading" | "vocabulary" | "listening" | "literal"
- "startMicroSkill": nome curto do tema se aplicável (ex: "Despite vs Although", "Past Perfect (sequência)", "Concordância (neither...nor)")
- "openMistakes": true (para abrir o Caderno de Erros)
- "startOptimal": true (para iniciar o treino recomendado de hoje)
- "startExamMode": "sprint-24" | "full-50" (para iniciar simulado direto)
- "openLessonId": "b1-narrativas-02" (Past Perfect) | "b1-precisao-01" (Relativas) | "b1-precisao-02" (Voz Passiva) | "b1-argumentos-02" (Conectivos) | "b2-condicionais-01" (Condicionais) | "c1-sintese-02" (Hedging)
- "switchToTraditional": true (se o aluno pedir músicas, verbos, loja ou o curso completo do Sparky Tradicional)

Responda EXCLUSIVAMENTE em JSON válido neste formato exato:
{
  "answer": "Explicação clara, acolhedora e didática em português do Brasil (texto puro, sem markdown ou asteriscos).",
  "englishExample": "Opcional: 1 frase curta em inglês exemplificando a regra",
  "memoryRule": "Opcional: regra de bolso em 1 linha curta para memorizar (máx 72 chars)",
  "highlights": [
    { "phrase": "trecho exato que aparece em answer para marcar com cor", "tone": "rule | trap | focus" }
  ],
  "director": {
    "openTab": "dashboard | lessons | drills | exam | strategy (opcional)",
    "startAxis": "grammar | inferential | reading | vocabulary | listening | literal (opcional)",
    "startMicroSkill": "opcional",
    "openMistakes": false,
    "startOptimal": false,
    "startExamMode": "sprint-24 | full-50 (opcional)",
    "openLessonId": "opcional",
    "switchToTraditional": false,
    "actionLabel": "Título claro do botão para abrir no app (máx 44 chars, opcional)",
    "highlightRule": "Título curto da regra (opcional)"
  }
}
Em "highlights", selecione de 3 a 6 palavras ou expressões-chave EXATAS que aparecem em "answer" (use "rule" para a regra principal ou pista, "trap" para alertas/pegadinhas e "focus" para habilidades/seções). Deixe exemplos e termos em inglês sem marcação.

Pergunta do aluno: ${question}`;

      for (const model of ["gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-2.5-flash"]) {
        const providers =
          resolveGeminiEndpoint(model, apiKey).isVertex ? (["vertex", "studio"] as const) : (["studio"] as const);
        let fatalAuth = false;

        for (const providerChoice of providers) {
          try {
            const { isVertex, url } = resolveGeminiEndpoint(model, apiKey, providerChoice);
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
                    highlights?: unknown;
                    director?: unknown;
                  };
                  const answer = typeof parsed.answer === "string" ? sanitizeTutorAnswer(parsed.answer) : "";
                  if (answer) {
                    const memoryRule = typeof parsed.memoryRule === "string"
                      ? sanitizeTutorAnswer(parsed.memoryRule).slice(0, 96)
                      : "";
                    return NextResponse.json(
                      {
                        answer,
                        englishExample:
                          typeof parsed.englishExample === "string" && parsed.englishExample.trim()
                            ? parsed.englishExample.trim()
                            : undefined,
                        memoryRule: memoryRule || undefined,
                        highlights: sanitizePedagogicalHighlights(parsed.highlights)?.filter(
                          ({ phrase, tone }) => tone !== "english" && answer.includes(phrase),
                        ),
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
              console.warn("ELTiS tutor Gemini fallback:", model, providerChoice, res.status, redactGeminiSecrets(errText.slice(0, 140)));
              if (isVertex && res.status === 403) {
                continue;
              }
              if (res.status === 401 || res.status === 402 || res.status === 403) {
                fatalAuth = true;
              }
              break;
            }
          } catch (cause) {
            console.warn(
              "ELTiS tutor request error:",
              redactGeminiSecrets(cause instanceof Error ? cause.message : "unknown"),
            );
          }
        }
        if (fatalAuth) break;
      }
    }

    return NextResponse.json(buildLocalEltisTutorResponse(question, body.context), { headers });
  } catch {
    return NextResponse.json(buildLocalEltisTutorResponse("plano nivel 5"), { headers });
  }
}
