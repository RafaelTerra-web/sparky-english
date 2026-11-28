"use client";

import { useEffect, useRef, useState } from "react";
import {
  Crosshair,
  Lock,
  MessageSquare,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { t, supportT, targetText, getSupportLocale, localizeAttribute } from "@/lib/interface-language";
import type { MascotId, PublicRewardState } from "@/lib/rewards-shared";
import { MascotFigure } from "@/components/mascot-studio";
import type { ProfessorVoiceState } from "@/lib/eltis-professor-voice";
import type { ProjectedEltisProfile } from "@/lib/eltis-coach-state";
import type { EltisCoachItem, EltisProfessorPrefs, EltisTab } from "@/lib/eltis-coach-types";
import type { EltisTutorDirector, EltisTutorResponse } from "@/lib/eltis-gemini-shared";

type ChatEntry = {
  id: string;
  role: "user" | "tutor";
  text: string;
  englishExample?: string;
  memoryRule?: string;
  director?: EltisTutorDirector;
  source?: string;
};

const GENERAL_CHIPS = [
  { label: "Plano 652 → 704+", q: "Como eu subo de 652 para o Nível 5 (704+) mais rápido?" },
  { label: "Despite vs Although", q: "Qual a diferença entre despite e although no ELTiS?" },
  { label: "Neither... nor", q: "Como funciona a concordância de neither... nor e sujeito distante?" },
  { label: "Técnica de Inferência", q: "Como acertar questões de inferência sem cair em armadilhas?" },
  { label: "Matemática no Listening", q: "Quais expressões mais caem na Parte 2 de matemática?" },
];

const ITEM_CHIPS = [
  { label: "Explica essa questão", q: "Explica passo a passo por que essa é a resposta certa e qual a armadilha." },
  { label: "Dá outro exemplo", q: "Me dá outro exemplo em inglês parecido com essa regra para fixar." },
  { label: "Como evitar esse erro?", q: "Como reconhecer essa armadilha rápido na hora da prova?" },
];

export function EltisProfessorSidebar({
  open,
  onClose,
  mascot,
  equipped,
  userName,
  projected,
  currentTab,
  examActive,
  currentItem,
  pendingPrompt,
  onConsumePendingPrompt,
  professorPrefs,
  onToggleAutoSpeak,
  voice,
  onExecuteDirector,
}: {
  open: boolean;
  onClose: () => void;
  mascot: MascotId;
  equipped: PublicRewardState["equipped"];
  userName: string;
  projected: ProjectedEltisProfile;
  currentTab: EltisTab;
  examActive: boolean;
  currentItem: EltisCoachItem | null;
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
  professorPrefs: EltisProfessorPrefs;
  onToggleAutoSpeak: () => void;
  voice: ProfessorVoiceState;
  onExecuteDirector: (cmd: EltisTutorDirector) => void;
}) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [micLang, setMicLang] = useState<"pt-BR" | "en-US">("pt-BR");
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      id: "eltis-prof-intro",
      role: "tutor",
      text: `Oi, ${userName}! Sou seu Professor ELTiS IA com voz. Estou conectado ao seu diagnóstico (652 → Nível 5 / 704+) — pode digitar ou falar no microfone qualquer dúvida de gramática, inferência ou áudio!`,
    },
  ]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  async function sendQuestion(rawText: string) {
    const q = rawText.trim();
    if (!q || loading) return;

    const userEntry: ChatEntry = {
      id: `u-${Date.now()}`,
      role: "user",
      text: q,
    };
    const nextHistory = [...messages, userEntry];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/eltis-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
          customApiKey: professorPrefs.customGeminiKey || undefined,
          context: {
            projectedOverall: projected.projectedOverall,
            baselineOverall: 652,
            weakestAxes: projected.priorityAxes.slice(0, 2),
            currentTab,
            examActive,
            currentItem: currentItem
              ? {
                  id: currentItem.id,
                  partLabel: currentItem.partLabel,
                  microSkill: currentItem.microSkill,
                  prompt: currentItem.prompt,
                  answer: currentItem.answer,
                  explanationPt: currentItem.explanationPt,
                  trapPt: currentItem.trapPt,
                }
              : undefined,
          },
        }),
      });
      const data = (await res.json()) as EltisTutorResponse;
      const msgId = `prof-${Date.now()}`;
      const tutorEntry: ChatEntry = {
        id: msgId,
        role: "tutor",
        text: data.answer,
        englishExample: data.englishExample,
        memoryRule: data.memoryRule,
        director: data.director,
        source: data.source,
      };
      setMessages((prev) => [...prev, tutorEntry]);

      if (professorPrefs.autoSpeak && data.answer) {
        void voice.speak(msgId, data.answer, {
          lang: "pt-BR",
          rate: professorPrefs.voiceRate,
          mascot,
          modelTier: professorPrefs.ttsTier,
          customApiKey: professorPrefs.customGeminiKey || undefined,
        });
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "tutor",
          text: "Tive uma oscilação na conexão agora. Tente enviar novamente que já respondo!",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!open || !pendingPrompt || loading) return;
    const prompt = pendingPrompt;
    const timer = window.setTimeout(() => {
      onConsumePendingPrompt();
      void sendQuestion(prompt);
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, pendingPrompt]);

  function toggleMic() {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    if (typeof window === "undefined") return;
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
        onerror: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
        onerror: () => void;
        start: () => void;
        stop: () => void;
      };
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setInput("Como subir Gramática de 621 para 704+?");
      return;
    }
    const rec = new SR();
    rec.lang = micLang;
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        void sendQuestion(transcript);
      }
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  }

  if (!open) return null;

  const isSpeaking = Boolean(voice.speakingId);
  const chips = currentItem && !examActive ? ITEM_CHIPS : GENERAL_CHIPS;

  return (
    <aside
      className="eltis-professor-sidebar"
      aria-label={localizeAttribute("Professor ELTiS IA ao vivo")}
    >
      <header className="eltis-prof-header">
        <div className="eltis-prof-identity">
          <div className={isSpeaking ? "eltis-prof-avatar is-speaking" : "eltis-prof-avatar"}>
            <MascotFigure mascot={mascot} equipped={equipped} size="small" decorative />
          </div>
          <div>
            <div className="eltis-prof-title-row">
              <strong>{t("Professor ELTiS IA")}</strong>
              {isSpeaking ? (
                <span className="eltis-speaking-bars" aria-label={localizeAttribute("Falando")}>
                  <i />
                  <i />
                  <i />
                </span>
              ) : (
                <span className="eltis-prof-live-dot" aria-hidden="true" />
              )}
            </div>
            <small>
              {voice.engine === "gemini"
                ? `Gemini Voz · ${voice.modelUsed ?? "neural"}`
                : voice.engine === "browser"
                  ? "Voz nativa · Gemini Tutor"
                  : "Gemini 3.8 + Voz Neural"}
            </small>
          </div>
        </div>

        <div className="eltis-prof-controls">
          <button
            type="button"
            className={professorPrefs.autoSpeak ? "eltis-prof-voice-pill is-on" : "eltis-prof-voice-pill"}
            onClick={() => {
              if (professorPrefs.autoSpeak && isSpeaking) voice.stop();
              onToggleAutoSpeak();
            }}
            title={localizeAttribute("Ler respostas do Professor automaticamente")}
          >
            {professorPrefs.autoSpeak ? (
              <>
                <Volume2 size={14} aria-hidden="true" /> {t("Voz")}
              </>
            ) : (
              <>
                <VolumeX size={14} aria-hidden="true" /> {t("Mudo")}
              </>
            )}
          </button>
          <button
            type="button"
            className="eltis-prof-close"
            onClick={onClose}
            aria-label={localizeAttribute("Minimizar Professor IA")}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      </header>

      {examActive && (
        <div className="eltis-prof-lock-banner" role="status">
          <Lock size={15} aria-hidden="true" />
          <span>{t("Modo Prova Real ativo: dicas ficam bloqueadas até o boletim final.")}</span>
        </div>
      )}

      {currentItem && !examActive && (
        <div className="eltis-prof-context-bar">
          <span>
            {t("Focado na questão:")} <strong>{t(currentItem.microSkill)}</strong>
          </span>
        </div>
      )}

      <div className="eltis-prof-chips">
        {chips.map((chip) => (
          <button
            key={chip.label}
            type="button"
            disabled={examActive || loading}
            onClick={() => void sendQuestion(chip.q)}
          >
            <MessageSquare size={12} aria-hidden="true" />
            <span>{t(chip.label)}</span>
          </button>
        ))}
      </div>

      <div ref={scrollRef} className="eltis-prof-stream">
        {messages.map((m) => {
          const speakingThis = voice.speakingId === m.id;
          const loadingThis = voice.loadingId === m.id;
          const exampleId = `${m.id}-en`;
          const speakingEx = voice.speakingId === exampleId;
          return (
            <div
              key={m.id}
              className={m.role === "user" ? "eltis-prof-msg is-user" : "eltis-prof-msg is-tutor"}
            >
              <div className="eltis-prof-bubble">
                <p lang={m.role === "tutor" ? getSupportLocale() : undefined}>
                  {m.role === "tutor" ? supportT(m.text) : m.text}
                </p>
                {m.memoryRule && (
                  <div className="eltis-prof-memory-rule" lang={getSupportLocale()}>
                    <strong>{t("Regra de bolso:")}</strong> {supportT(m.memoryRule)}
                  </div>
                )}
                {m.englishExample && (
                  <div className="eltis-prof-example">
                    <span lang="en">{targetText(m.englishExample)}</span>
                    <button
                      type="button"
                      onClick={() =>
                        void voice.speak(exampleId, m.englishExample!, {
                          lang: "en-US",
                          rate: professorPrefs.voiceRate,
                          mascot,
                          modelTier: professorPrefs.ttsTier,
                          customApiKey: professorPrefs.customGeminiKey || undefined,
                        })
                      }
                    >
                      <Volume2 size={13} aria-hidden="true" />
                      {t(speakingEx ? "Parar EN" : "Ouvir EN")}
                    </button>
                  </div>
                )}
              </div>

              {m.role === "tutor" && (
                <div className="eltis-prof-msg-actions">
                  <button
                    type="button"
                    disabled={loadingThis}
                    onClick={() =>
                      void voice.speak(m.id, m.text, {
                        lang: "pt-BR",
                        rate: professorPrefs.voiceRate,
                        mascot,
                        modelTier: professorPrefs.ttsTier,
                        customApiKey: professorPrefs.customGeminiKey || undefined,
                      })
                    }
                  >
                    {speakingThis ? (
                      <>
                        <VolumeX size={13} aria-hidden="true" /> {t("Parar")}
                      </>
                    ) : (
                      <>
                        <Volume2 size={13} aria-hidden="true" /> {t(loadingThis ? "Gerando voz…" : "Ouvir")}
                      </>
                    )}
                  </button>

                  {m.director && (m.director.openTab || m.director.startAxis || m.director.startOptimal || m.director.openMistakes) && (
                    <button
                      type="button"
                      className="is-director"
                      disabled={examActive}
                      onClick={() => onExecuteDirector(m.director!)}
                    >
                      <Crosshair size={13} aria-hidden="true" />
                      <span>{m.director.highlightRule || t("Abrir treino indicado")}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="eltis-prof-typing">
            <Sparkles size={14} aria-hidden="true" />
            <span>{t("Professor preparando explicação e áudio…")}</span>
          </div>
        )}
      </div>

      <form
        className="eltis-prof-composer"
        onSubmit={(e) => {
          e.preventDefault();
          void sendQuestion(input);
        }}
      >
        <button
          type="button"
          className="eltis-prof-lang-btn"
          onClick={() => setMicLang((l) => (l === "pt-BR" ? "en-US" : "pt-BR"))}
          title={localizeAttribute("Alternar idioma do microfone (PT-BR / EN-US)")}
        >
          {micLang === "pt-BR" ? "PT" : "EN"}
        </button>

        <button
          type="button"
          className={listening ? "eltis-prof-mic is-listening" : "eltis-prof-mic"}
          disabled={examActive}
          onClick={toggleMic}
          aria-label={localizeAttribute("Falar dúvida pelo microfone")}
          title={localizeAttribute(`Falar pelo microfone (${micLang})`)}
        >
          {listening ? <MicOff size={16} aria-hidden="true" /> : <Mic size={16} aria-hidden="true" />}
        </button>

        <input
          type="text"
          value={input}
          disabled={examActive}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            examActive
              ? localizeAttribute("Bloqueado durante o simulado…")
              : listening
                ? localizeAttribute("Ouvindo sua voz…")
                : localizeAttribute("Pergunte por texto ou voz…")
          }
          aria-label={localizeAttribute("Pergunta para o Professor ELTiS IA")}
        />

        <button
          type="submit"
          className="eltis-prof-send"
          disabled={examActive || loading || !input.trim()}
          aria-label={localizeAttribute("Enviar dúvida")}
        >
          <Send size={16} aria-hidden="true" />
        </button>
      </form>
    </aside>
  );
}
