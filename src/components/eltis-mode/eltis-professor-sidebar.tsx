"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Lock,
  MessageSquare,
  Mic,
  MicOff,
  Send,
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
};

const THINKING_STAGES = [
  "Lendo sua dúvida…",
  "Pensando no melhor exemplo…",
  "Escrevendo resposta…",
];

const GENERAL_CHIPS = [
  { label: "Por onde começo?", q: "Por onde devo começar hoje para ir de 652 ao Nível 5?" },
  { label: "Despite vs Although", q: "Qual a diferença entre despite e although?" },
  { label: "Fazer simulado", q: "Quero testar meu nível em um simulado rápido agora." },
  { label: "Ir ao App Padrão", q: "Quero praticar músicas ou verbos no app tradicional." },
  { label: "Dicas de entrelinhas", q: "Como melhorar na leitura nas entrelinhas?" },
];

const ITEM_CHIPS = [
  { label: "Explica essa questão", q: "Explica passo a passo por que essa é a resposta certa." },
  { label: "Outro exemplo", q: "Me dá outro exemplo em inglês parecido para fixar." },
  { label: "Como evitar esse erro?", q: "Como perceber rápido essa pegadinha na prova?" },
];

function hasRedirectAction(d?: EltisTutorDirector): boolean {
  if (!d) return false;
  return Boolean(
    d.openTab ||
      d.startAxis ||
      d.startMicroSkill ||
      d.startOptimal ||
      d.openMistakes ||
      d.startExamMode ||
      d.openLessonId ||
      d.switchToTraditional,
  );
}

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
  const [thinkingStage, setThinkingStage] = useState(0);
  const [revealingId, setRevealingId] = useState<string | null>(null);
  const [revealedWordCount, setRevealedWordCount] = useState<number>(Infinity);
  const [listening, setListening] = useState(false);
  const [micLang, setMicLang] = useState<"pt-BR" | "en-US">("pt-BR");
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      id: "eltis-prof-intro",
      role: "tutor",
      text: `Oi, ${userName}! Sou seu professor particular de inglês. Pode perguntar qualquer dúvida por texto ou microfone — se quiser, eu explico e já abro o treino, a lição ou o simulado certo para você!`,
    },
  ]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, thinkingStage, revealedWordCount]);

  // Natural progressive thinking stage indicator while awaiting tutor reply
  useEffect(() => {
    if (!loading) return;
    const timer = window.setInterval(() => {
      setThinkingStage((s) => (s + 1) % THINKING_STAGES.length);
    }, 1250);
    return () => window.clearInterval(timer);
  }, [loading]);

  // Smooth word-by-word typing reveal for incoming tutor messages (updates only inside timer)
  useEffect(() => {
    if (!revealingId) return;
    const target = messages.find((m) => m.id === revealingId);
    const totalWords = target ? target.text.trim().split(/\s+/).length : 0;
    const interval = window.setInterval(() => {
      setRevealedWordCount((count) => {
        const next = count + 3;
        if (!target || next >= totalWords) {
          window.clearInterval(interval);
          setRevealingId(null);
          return totalWords;
        }
        return next;
      });
    }, 36);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealingId]);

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
    setRevealingId(null);
    setThinkingStage(0);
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
      };
      setMessages((prev) => [...prev, tutorEntry]);
      const words = (data.answer || "").trim().split(/\s+/);
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reducedMotion && words.length > 3) {
        setRevealedWordCount(2);
        setRevealingId(msgId);
      } else {
        setRevealedWordCount(Infinity);
        setRevealingId(null);
      }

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
          text: "Tive uma rápida falha na conexão agora. Tente enviar novamente que já te respondo!",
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
      setInput("Por onde devo começar hoje para ir de 652 ao Nível 5?");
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
  const isTyping = loading || Boolean(revealingId);
  const chips = currentItem && !examActive ? ITEM_CHIPS : GENERAL_CHIPS;
  const statusSubtitle = examActive
    ? "Pausado durante o simulado"
    : listening
      ? "Ouvindo você…"
      : isTyping
        ? "Digitando…"
        : isSpeaking
          ? "Falando com você"
          : "Online agora · Tutor de inglês";

  return (
    <aside
      className="eltis-professor-sidebar"
      aria-label={localizeAttribute("Professor ELTiS IA ao vivo")}
    >
      <header className="eltis-prof-header">
        <div className="eltis-prof-identity">
          <div className={isSpeaking || isTyping ? "eltis-prof-avatar is-speaking" : "eltis-prof-avatar"}>
            <MascotFigure mascot={mascot} equipped={equipped} size="small" decorative />
          </div>
          <div>
            <div className="eltis-prof-title-row">
              <strong>{t("Professor Particular")}</strong>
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
            <small>{t(statusSubtitle)}</small>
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
            aria-label={localizeAttribute("Minimizar Professor")}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      </header>

      {examActive && (
        <div className="eltis-prof-lock-banner" role="status">
          <Lock size={15} aria-hidden="true" />
          <span>{t("Modo Prova Real ativo: ajuda bloqueada até finalizar o simulado.")}</span>
        </div>
      )}

      {currentItem && !examActive && (
        <div className="eltis-prof-context-bar">
          <span>
            {t("Na tela agora:")} <strong>{t(currentItem.microSkill)}</strong>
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
          const isBeingTyped = revealingId === m.id;
          const words = m.text.trim().split(/\s+/);
          const visibleText = isBeingTyped ? words.slice(0, revealedWordCount).join(" ") : m.text;
          const speakingThis = voice.speakingId === m.id;
          const loadingThis = voice.loadingId === m.id;
          const exampleId = `${m.id}-en`;
          const speakingEx = voice.speakingId === exampleId;
          const showExtras = !isBeingTyped;

          return (
            <div
              key={m.id}
              className={m.role === "user" ? "eltis-prof-msg is-user" : "eltis-prof-msg is-tutor"}
            >
              <div className="eltis-prof-bubble">
                <p lang={m.role === "tutor" ? getSupportLocale() : undefined}>
                  {m.role === "tutor" ? supportT(visibleText) : visibleText}
                  {isBeingTyped && <span className="eltis-typing-caret" aria-hidden="true" />}
                </p>
                {showExtras && m.memoryRule && (
                  <div className="eltis-prof-memory-rule" lang={getSupportLocale()}>
                    <strong>{t("Para lembrar:")}</strong> {supportT(m.memoryRule)}
                  </div>
                )}
                {showExtras && m.englishExample && (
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
                      {t(speakingEx ? "Parar EN" : "Ouvir em inglês")}
                    </button>
                  </div>
                )}
              </div>

              {showExtras && m.role === "tutor" && (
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
                        <Volume2 size={13} aria-hidden="true" /> {t(loadingThis ? "Preparando áudio…" : "Ouvir")}
                      </>
                    )}
                  </button>

                  {hasRedirectAction(m.director) && (
                    <button
                      type="button"
                      className="is-director"
                      disabled={examActive}
                      onClick={() => onExecuteDirector(m.director!)}
                    >
                      <span>{m.director!.actionLabel || m.director!.highlightRule || t("Abrir no aplicativo")}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="eltis-prof-msg is-tutor" role="status" aria-live="polite">
            <div className="eltis-prof-bubble eltis-typing-bubble">
              <div className="eltis-typing-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <small className="eltis-typing-stage">{t(THINKING_STAGES[thinkingStage])}</small>
            </div>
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
          title={localizeAttribute("Alternar idioma do microfone (Português / Inglês)")}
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
                : localizeAttribute("Digite ou fale sua dúvida…")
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
