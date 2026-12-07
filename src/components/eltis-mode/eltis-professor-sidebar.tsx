"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  ArrowUpRight,
  CheckCheck,
  LoaderCircle,
  Lock,
  MessageCircleMore,
  Mic,
  MicOff,
  RefreshCw,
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
import { getProfessorPersona } from "@/lib/eltis-professor-persona";
import type { ProjectedEltisProfile } from "@/lib/eltis-coach-state";
import type {
  EltisCoachItem,
  EltisOfficialBaseline,
  EltisProfessorPrefs,
  EltisTab,
} from "@/lib/eltis-coach-types";
import type {
  EltisAskProfessorOverride,
  EltisExplanationMode,
  EltisTutorContext,
  EltisTutorDirector,
  EltisTutorResponse,
} from "@/lib/eltis-gemini-shared";
import {
  extractHighlightedTakeaways,
  tokenizePedagogicalText,
  type PedagogicalHighlightCue,
} from "@/lib/eltis-pedagogical-highlighter";
import { PedagogicalText } from "@/components/eltis-mode/pedagogical-text";

const INTRO_MESSAGE_ID = "eltis-prof-intro";
const CHAT_EXCLUDED_TONES = ["english"] as const;
const STUDY_START_QUESTION = "Por onde devo começar meu estudo hoje?";
const FOLLOW_DISTANCE_PX = 36;
const REVEAL_WORD_MS = 32;
const REVEAL_MAX_MS = 2800;

type RevealProgress = {
  id: string;
  answerChars: number;
  answerDone: boolean;
  memoryChars: number;
  memoryDone: boolean;
  exampleChars: number;
  exampleDone: boolean;
};

type ChatEntry = {
  id: string;
  role: "user" | "tutor";
  text: string;
  sentAt?: string;
  englishExample?: string;
  memoryRule?: string;
  highlights?: PedagogicalHighlightCue[];
  director?: EltisTutorDirector;
};

function getWordEndOffsets(text: string): number[] {
  return Array.from(text.matchAll(/\S+\s*/g), (word) => word.index + word[0].length);
}

function formatChatTime(): string {
  try {
    return new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function truncateLabel(text: string, maxLen: number): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

function defaultTabActivityLabel(tab: EltisTab): string {
  switch (tab) {
    case "dashboard":
      return "Painel · Plano 2h30";
    case "lessons":
      return "Aulas de inglês";
    case "drills":
      return "Treino guiado";
    case "exam":
      return "Central de Simulados";
    case "strategy":
      return "Guia de Estratégias";
    case "settings":
      return "Configurações";
  }
}

function buildContextPillText(
  item: EltisTutorContext["currentItem"] | undefined,
  activityLabel: string | undefined,
  currentTab: EltisTab,
): string {
  if (item && (item.microSkill || item.partLabel)) {
    const part = item.partLabel?.trim();
    const skill = item.microSkill?.trim();
    const base = part && skill && part !== skill ? `${part} · ${skill}` : skill || part || "Questão";
    if (item.selectedAnswer) {
      return `${base} (você marcou '${truncateLabel(item.selectedAnswer, 26)}')`;
    }
    if (item.checked === false) {
      return `${base} (em andamento)`;
    }
    return base;
  }
  return activityLabel?.trim() || defaultTabActivityLabel(currentTab);
}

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
  minimizing = false,
  onClose,
  mascot,
  equipped,
  userName,
  projected,
  currentTab,
  examActive,
  currentItem,
  liveContext,
  baseline,
  recentMistakeSkills,
  daysUntilExam,
  pendingPrompt,
  pendingOverride,
  onConsumePendingPrompt,
  professorPrefs,
  onToggleAutoSpeak,
  voice,
  onExecuteDirector,
}: {
  open: boolean;
  minimizing?: boolean;
  onClose: () => void;
  mascot: MascotId;
  equipped: PublicRewardState["equipped"];
  userName: string;
  projected: ProjectedEltisProfile;
  currentTab: EltisTab;
  examActive: boolean;
  currentItem: EltisCoachItem | null;
  liveContext?: EltisTutorContext;
  baseline?: EltisOfficialBaseline;
  recentMistakeSkills?: string[];
  daysUntilExam?: number | null;
  pendingPrompt: string | null;
  pendingOverride?: EltisAskProfessorOverride | null;
  onConsumePendingPrompt: () => void;
  professorPrefs: EltisProfessorPrefs;
  onToggleAutoSpeak: () => void;
  voice: ProfessorVoiceState;
  onExecuteDirector: (cmd: EltisTutorDirector) => void;
}) {
  const persona = getProfessorPersona(mascot);
  const name = userName.trim();
  const greeting = name ? `Oi, ${name}! O que vamos estudar hoje?` : "Oi! O que vamos estudar hoje?";
  const interactive = open && !minimizing;
  const [input, setInput] = useState("");
  const [explanationMode, setExplanationMode] = useState<EltisExplanationMode>("quick");
  const [activeOverride, setActiveOverride] = useState<EltisAskProfessorOverride | null>(null);
  const [loading, setLoading] = useState(false);
  const [reveal, setReveal] = useState<RevealProgress | null>(null);
  const [listening, setListening] = useState(false);
  const [micLang, setMicLang] = useState<"pt-BR" | "en-US">("pt-BR");
  const [activePulse, setActivePulse] = useState<{ msgId: string; hlIndex: number } | null>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const followLatestRef = useRef(true);
  const scrollPositionRef = useRef(0);
  const revealFrameRef = useRef<number | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const autoSpeakRef = useRef(professorPrefs.autoSpeak);
  const openRef = useRef(interactive);
  const requestSeqRef = useRef(0);
  const overrideAnchorRef = useRef<{ tab: EltisTab; drillId?: string } | null>(null);

  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      id: INTRO_MESSAGE_ID,
      role: "tutor",
      text: greeting,
    },
  ]);

  useEffect(() => {
    autoSpeakRef.current = professorPrefs.autoSpeak;
  }, [professorPrefs.autoSpeak]);

  useLayoutEffect(() => {
    openRef.current = interactive;
  }, [interactive]);

  useEffect(() => {
    if (!interactive) recognitionRef.current?.stop();
  }, [interactive]);

  useEffect(() => {
    const sidebar = sidebarRef.current;
    const viewport = window.visualViewport;
    if (!open || !sidebar || !viewport) return;

    const updateKeyboardOffset = () => {
      const offset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      sidebar.style.setProperty("--eltis-kb-offset", `${offset}px`);
    };

    updateKeyboardOffset();
    viewport.addEventListener("resize", updateKeyboardOffset);
    viewport.addEventListener("scroll", updateKeyboardOffset);
    return () => {
      viewport.removeEventListener("resize", updateKeyboardOffset);
      viewport.removeEventListener("scroll", updateKeyboardOffset);
      sidebar.style.removeProperty("--eltis-kb-offset");
    };
  }, [open]);

  useEffect(() => {
    return () => {
      requestSeqRef.current += 1;
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
      if (revealFrameRef.current !== null) cancelAnimationFrame(revealFrameRef.current);
    };
  }, []);

  function triggerHighlightPulse(msgId: string, hlIndex: number) {
    if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    setActivePulse({ msgId, hlIndex });
    pulseTimerRef.current = window.setTimeout(() => {
      setActivePulse((prev) =>
        prev && prev.msgId === msgId && prev.hlIndex === hlIndex ? null : prev,
      );
    }, 850);
  }

  useLayoutEffect(() => {
    const stream = scrollRef.current;
    if (stream && followLatestRef.current) stream.scrollTop = stream.scrollHeight;
  }, [open, messages, loading, reveal]);

  useEffect(() => {
    const stream = scrollRef.current;
    if (!open || !stream) return;
    if (!followLatestRef.current) stream.scrollTop = scrollPositionRef.current;
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (followLatestRef.current) stream.scrollTop = stream.scrollHeight;
    });
    observer.observe(stream);
    return () => observer.disconnect();
  }, [open]);

  function stopReveal() {
    if (revealFrameRef.current !== null) cancelAnimationFrame(revealFrameRef.current);
    revealFrameRef.current = null;
    setReveal(null);
  }

  function revealResponse(entry: ChatEntry) {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const answerText = supportT(entry.text);
    const memoryText = entry.memoryRule ? supportT(entry.memoryRule) : "";
    const exampleText = entry.englishExample ? targetText(entry.englishExample) : "";

    const answerWords = getWordEndOffsets(answerText);
    const memoryWords = memoryText ? getWordEndOffsets(memoryText) : [];
    const exampleWords = exampleText ? getWordEndOffsets(exampleText) : [];

    if (!openRef.current || motion.matches || (answerWords.length < 2 && memoryWords.length === 0 && exampleWords.length === 0)) {
      return;
    }

    const answerDur = answerWords.length > 1 ? Math.min(REVEAL_MAX_MS, (answerWords.length - 1) * REVEAL_WORD_MS) : 0;
    const answerStep = answerWords.length > 1 ? answerDur / (answerWords.length - 1) : 1;

    const memoryStart = answerDur + (memoryWords.length > 0 ? 80 : 0);
    const memoryDur = memoryWords.length > 1 ? Math.min(680, (memoryWords.length - 1) * 24) : 0;
    const memoryStep = memoryWords.length > 1 ? memoryDur / (memoryWords.length - 1) : 1;

    const exampleStart = memoryStart + memoryDur + (exampleWords.length > 0 ? 70 : 0);
    const exampleDur = exampleWords.length > 1 ? Math.min(680, (exampleWords.length - 1) * 24) : 0;
    const exampleStep = exampleWords.length > 1 ? exampleDur / (exampleWords.length - 1) : 1;

    const finishAt = exampleStart + exampleDur + 60;
    const startedAt = performance.now();
    let lastKey = "";

    const computeState = (elapsed: number): RevealProgress => {
      const answerDone = elapsed >= answerDur;
      const answerIdx =
        answerWords.length > 1
          ? Math.min(answerWords.length - 1, Math.floor(elapsed / answerStep))
          : 0;
      const answerChars = answerDone ? answerText.length : (answerWords[answerIdx] ?? answerText.length);

      let memoryChars = 0;
      let memoryDone = memoryWords.length === 0;
      if (memoryWords.length > 0 && elapsed >= memoryStart) {
        memoryDone = elapsed >= memoryStart + memoryDur;
        const mIdx =
          memoryWords.length > 1
            ? Math.min(memoryWords.length - 1, Math.floor((elapsed - memoryStart) / memoryStep))
            : 0;
        memoryChars = memoryDone ? memoryText.length : (memoryWords[mIdx] ?? memoryText.length);
      }

      let exampleChars = 0;
      let exampleDone = exampleWords.length === 0;
      if (exampleWords.length > 0 && elapsed >= exampleStart) {
        exampleDone = elapsed >= exampleStart + exampleDur;
        const eIdx =
          exampleWords.length > 1
            ? Math.min(exampleWords.length - 1, Math.floor((elapsed - exampleStart) / exampleStep))
            : 0;
        exampleChars = exampleDone ? exampleText.length : (exampleWords[eIdx] ?? exampleText.length);
      }

      return {
        id: entry.id,
        answerChars,
        answerDone,
        memoryChars,
        memoryDone,
        exampleChars,
        exampleDone,
      };
    };

    const initial = computeState(0);
    lastKey = `${initial.answerChars}:${initial.answerDone}:${initial.memoryChars}:${initial.memoryDone}:${initial.exampleChars}:${initial.exampleDone}`;
    setReveal(initial);

    function advance(now: number) {
      const elapsed = now - startedAt;
      if (!openRef.current || motion.matches || elapsed >= finishAt) {
        stopReveal();
        return;
      }
      const next = computeState(elapsed);
      const key = `${next.answerChars}:${next.answerDone}:${next.memoryChars}:${next.memoryDone}:${next.exampleChars}:${next.exampleDone}`;
      if (key !== lastKey) {
        lastKey = key;
        setReveal(next);
      }
      revealFrameRef.current = requestAnimationFrame(advance);
    }

    revealFrameRef.current = requestAnimationFrame(advance);
  }

  useEffect(() => {
    const anchor = overrideAnchorRef.current;
    if (!anchor) return;
    const liveDrillId = liveContext?.currentItem?.id;
    if (
      currentTab !== anchor.tab ||
      (liveDrillId && liveDrillId !== anchor.drillId)
    ) {
      overrideAnchorRef.current = null;
      setActiveOverride(null);
    }
  }, [currentTab, liveContext?.currentItem?.id]);

  function resolveCurrentItemPayload(
    override?: EltisAskProfessorOverride,
  ): EltisTutorContext["currentItem"] | undefined {
    if (override?.source === "lesson" && !override.item) {
      return undefined;
    }
    const ovItem = override?.item;
    if (ovItem) {
      const sameAsLive = liveContext?.currentItem?.id === ovItem.id;
      const checked =
        override.wasCorrect !== undefined || override.source === "exam-review"
          ? true
          : sameAsLive
            ? liveContext?.currentItem?.checked
            : true;
      return {
        id: ovItem.id,
        partLabel: ovItem.partLabel,
        microSkill: ovItem.microSkill,
        prompt: ovItem.prompt,
        answer: ovItem.answer,
        checked,
        selectedAnswer: override.selectedAnswer ?? (sameAsLive ? liveContext?.currentItem?.selectedAnswer : undefined),
        wasCorrect: override.wasCorrect ?? (sameAsLive ? liveContext?.currentItem?.wasCorrect : undefined),
        options: [...ovItem.options],
        explanationPt: ovItem.explanationPt,
        trapPt: ovItem.trapPt,
        evidenceCue: ovItem.evidenceCue,
        distractorNotesPt: ovItem.distractorNotesPt,
        wordGlossPt: checked !== false ? ovItem.wordGlossPt : undefined,
        confusingPairsPt: checked !== false ? ovItem.confusingPairsPt : undefined,
        passage: ovItem.passage ? ovItem.passage.slice(0, 1600) : undefined,
        transcript: ovItem.transcript ? ovItem.transcript.slice(0, 1600) : undefined,
        targetSec: ovItem.targetSec,
        elapsedSec: sameAsLive ? liveContext?.currentItem?.elapsedSec : undefined,
      };
    }

    if (liveContext?.currentItem) {
      return {
        ...liveContext.currentItem,
        passage: liveContext.currentItem.passage ? liveContext.currentItem.passage.slice(0, 1600) : undefined,
        transcript: liveContext.currentItem.transcript ? liveContext.currentItem.transcript.slice(0, 1600) : undefined,
      };
    }

    if (currentItem) {
      return {
        id: currentItem.id,
        partLabel: currentItem.partLabel,
        microSkill: currentItem.microSkill,
        prompt: currentItem.prompt,
        answer: currentItem.answer,
        options: [...currentItem.options],
        explanationPt: currentItem.explanationPt,
        trapPt: currentItem.trapPt,
        evidenceCue: currentItem.evidenceCue,
        distractorNotesPt: currentItem.distractorNotesPt,
        wordGlossPt: currentItem.wordGlossPt,
        confusingPairsPt: currentItem.confusingPairsPt,
        passage: currentItem.passage ? currentItem.passage.slice(0, 1600) : undefined,
        transcript: currentItem.transcript ? currentItem.transcript.slice(0, 1600) : undefined,
        targetSec: currentItem.targetSec,
      };
    }

    return undefined;
  }

  async function sendQuestion(rawText: string, overrideParam?: EltisAskProfessorOverride) {
    const q = rawText.trim();
    if (!q || loading || !openRef.current) return;

    const reqId = ++requestSeqRef.current;
    voice.stop();
    if (autoSpeakRef.current) {
      voice.unlock?.();
    }
    stopReveal();
    followLatestRef.current = true;

    const userEntry: ChatEntry = {
      id: `u-${Date.now()}`,
      role: "user",
      text: q,
      sentAt: formatChatTime(),
    };
    const nextHistory = [...messages, userEntry];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    const effectiveOverride = overrideParam ?? activeOverride ?? undefined;
    const effectiveMode = overrideParam?.explanationMode ?? explanationMode;
    const effectiveItem = resolveCurrentItemPayload(effectiveOverride);
    const screenSummary = effectiveOverride?.item
      ? effectiveOverride.wasCorrect === false
        ? "Questão respondida incorretamente"
        : effectiveOverride.wasCorrect === true
          ? "Questão respondida corretamente"
          : liveContext?.screenSummary
      : effectiveOverride?.source === "lesson"
        ? "Estudando lição tradicional no Sparky"
        : liveContext?.screenSummary;

    const tutorContext: EltisTutorContext = {
      ...liveContext,
      projectedOverall: projected.projectedOverall,
      baselineOverall: baseline?.overall ?? liveContext?.baselineOverall,
      targetScore: baseline?.targetScore ?? liveContext?.targetScore,
      daysUntilExam: daysUntilExam ?? liveContext?.daysUntilExam ?? null,
      weakestAxes: projected.priorityAxes.slice(0, 2),
      recentMistakeSkills: recentMistakeSkills ?? liveContext?.recentMistakeSkills,
      recentWeakMicroSkills: recentMistakeSkills ?? liveContext?.recentWeakMicroSkills,
      currentTab,
      activityLabel: effectiveOverride?.activityLabel ?? liveContext?.activityLabel,
      screenSummary,
      examActive,
      explanationMode: effectiveMode,
      currentItem: effectiveItem,
    };

    try {
      const res = await fetch("/api/eltis-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          mascot,
          history: nextHistory.slice(-6).map((m) => ({
            role: m.role,
            text: m.id === INTRO_MESSAGE_ID ? persona.greeting(userName) : m.text,
          })),
          context: tutorContext,
        }),
      });
      const data = (await res.json()) as EltisTutorResponse;
      if (requestSeqRef.current !== reqId) return;
      if (!res.ok || typeof data.answer !== "string" || !data.answer.trim()) {
        throw new Error("Invalid Professor reply");
      }

      const msgId = `prof-${Date.now()}`;
      const tutorEntry: ChatEntry = {
        id: msgId,
        role: "tutor",
        text: data.answer,
        englishExample: data.englishExample,
        memoryRule: data.memoryRule,
        highlights: data.highlights,
        director: data.director,
      };

      // Never block text display waiting for TTS synthesis; render text immediately and stream/play voice asynchronously.
      tutorEntry.sentAt = formatChatTime();
      revealResponse(tutorEntry);
      setLoading(false);
      setMessages((prev) => [...prev, tutorEntry]);

      if (autoSpeakRef.current && openRef.current) {
        void voice.speak(msgId, data.answer, {
          lang: "pt-BR",
          rate: professorPrefs.voiceRate,
          mascot,
          modelTier: professorPrefs.ttsTier,
        });
      }
    } catch {
      if (requestSeqRef.current !== reqId) return;
      setLoading(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "tutor",
          text: "Tive uma rápida falha na conexão agora. Tente enviar novamente que já te respondo!",
          sentAt: formatChatTime(),
        },
      ]);
    }
  }

  useEffect(() => {
    if (!interactive || !pendingPrompt || loading) return;
    const prompt = pendingPrompt;
    const override = pendingOverride ?? null;
    const timer = window.setTimeout(() => {
      if (override?.explanationMode) {
        setExplanationMode(override.explanationMode);
      }
      if (override) {
        overrideAnchorRef.current = {
          tab: currentTab,
          drillId: liveContext?.currentItem?.id,
        };
        setActiveOverride(override);
      }
      onConsumePendingPrompt();
      void sendQuestion(prompt, override ?? undefined);
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interactive, loading, pendingPrompt, pendingOverride]);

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
      setInput(STUDY_START_QUESTION);
      return;
    }
    const rec = new SR();
    rec.lang = micLang;
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript && recognitionRef.current === rec) {
        void sendQuestion(transcript);
      }
    };
    const finishListening = () => {
      if (recognitionRef.current !== rec) return;
      recognitionRef.current = null;
      setListening(false);
    };
    rec.onend = finishListening;
    rec.onerror = finishListening;
    recognitionRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      finishListening();
    }
  }

  if (!open) return null;

  const isSpeaking = Boolean(voice.speakingId);
  const displayContextItem = resolveCurrentItemPayload(activeOverride ?? undefined);
  const activeStudyContext = liveContext?.activeStudyContext ?? null;
  const contextPillLabel = buildContextPillText(
    displayContextItem,
    activeOverride?.activityLabel ?? liveContext?.activityLabel,
    currentTab,
  );
  const shortStudyTitle = activeStudyContext ? truncateLabel(activeStudyContext.title, 34) : "";
  const studyQuickChips =
    activeStudyContext && !displayContextItem
      ? [
          {
            label: `Me dá mais exemplos de ${shortStudyTitle}`,
            prompt: `Me dá mais exemplos práticos de "${activeStudyContext.title}" com tradução e explicação simples.`,
          },
          {
            label: `Qual é a armadilha de português em ${shortStudyTitle}?`,
            prompt: `Qual é a armadilha de português em "${activeStudyContext.title}" que mais derruba brasileiros no ELTiS?`,
          },
          {
            label: `Me faz uma pergunta fácil sobre ${shortStudyTitle}`,
            prompt: `Me faz uma pergunta fácil sobre "${activeStudyContext.title}" para eu testar se entendi, sem revelar a resposta!`,
          },
        ]
      : [];

  return (
    <aside
      ref={sidebarRef}
      className="eltis-professor-sidebar"
      aria-label={localizeAttribute(`${persona.name} ao vivo`)}
      data-professor-mascot={mascot}
    >
      <header className="eltis-prof-header">
        <div className="eltis-prof-identity">
          <div className="eltis-prof-avatar">
            <MascotFigure mascot={mascot} equipped={equipped} size="small" decorative />
          </div>

          <div className="eltis-prof-heading-copy">
            <div className="eltis-prof-title-row">
              <strong>{t(persona.name)}</strong>
              {isSpeaking && (
                <span className="eltis-speaking-bars" aria-label={localizeAttribute("Falando")}>
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              )}
            </div>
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
            title={localizeAttribute(`Ler respostas ${persona.ofArticle} ${persona.name} automaticamente`)}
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
            aria-label={localizeAttribute(`Minimizar ${persona.name}`)}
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

      {!examActive && (
        <div
          className="eltis-prof-context-bar eltis-context-pill"
          role="status"
          aria-live="polite"
          data-study-context-id={activeStudyContext && !displayContextItem ? activeStudyContext.id : undefined}
        >
          <span className="eltis-prof-context-dot" aria-hidden="true" />
          {activeStudyContext && !displayContextItem ? (
            <span>
              {t("Estudando:")} <strong>{truncateLabel(activeStudyContext.title, 44)}</strong>
            </span>
          ) : (
            <span>
              {t("Vendo agora:")} <strong>{contextPillLabel}</strong>
            </span>
          )}
        </div>
      )}

      <div className="eltis-prof-fade-top" aria-hidden="true" />
      <div
        ref={scrollRef}
        className="eltis-prof-stream"
        onScroll={({ currentTarget }) => {
          scrollPositionRef.current = currentTarget.scrollTop;
          followLatestRef.current =
            currentTarget.scrollHeight - currentTarget.scrollTop - currentTarget.clientHeight <= FOLLOW_DISTANCE_PX;
        }}
      >
        {messages.map((m) => {
          const messageText = m.id === INTRO_MESSAGE_ID ? greeting : m.text;
          const resolvedSupportMsg = supportT(messageText);
          const activeReveal = reveal?.id === m.id ? reveal : null;
          const answerRevealing = Boolean(activeReveal && !activeReveal.answerDone);
          const isRevealing = Boolean(activeReveal);
          const takeaways =
            !answerRevealing && m.role === "tutor" && m.id !== INTRO_MESSAGE_ID
              ? extractHighlightedTakeaways(
                  tokenizePedagogicalText(resolvedSupportMsg, m.highlights, {
                    maxHighlights: 8,
                    excludeTones: CHAT_EXCLUDED_TONES,
                  }),
                  5,
                )
              : [];
          const speakingThis = voice.speakingId === m.id;
          const loadingThis = voice.loadingId === m.id;
          const exampleId = `${m.id}-en`;
          const speakingEx = voice.speakingId === exampleId;
          const resolvedExampleText = m.englishExample ? targetText(m.englishExample) : "";
          const visibleExampleText =
            activeReveal && !activeReveal.exampleDone
              ? resolvedExampleText.slice(0, activeReveal.exampleChars)
              : resolvedExampleText;

          if (m.role === "user") {
            return (
              <div key={m.id} className="eltis-prof-msg is-user">
                <div className="eltis-prof-bubble">
                  <p>{messageText}</p>
                  <footer className="eltis-prof-bubble-meta">
                    {m.sentAt && <time>{m.sentAt}</time>}
                    <CheckCheck size={13} className="eltis-wa-checks" aria-hidden="true" />
                  </footer>
                </div>
              </div>
            );
          }

          return (
            <div key={m.id} className="eltis-prof-msg is-tutor">
              <div className="eltis-prof-msg-row">
                <div className="eltis-prof-mini-avatar" aria-hidden="true">
                  <MascotFigure mascot={mascot} equipped={equipped} size="small" decorative />
                </div>

                <div className="eltis-prof-msg-body">
                  <div
                    className={
                      speakingThis
                        ? "eltis-prof-bubble is-speaking-msg"
                        : "eltis-prof-bubble"
                    }
                  >
                    <div className="eltis-prof-sender-row">
                      <span className="eltis-prof-sender-name">{t(persona.name)}</span>
                    </div>

                    <p
                      className="eltis-prof-answer"
                      data-revealing={answerRevealing || undefined}
                      lang={getSupportLocale()}
                      aria-live="polite"
                      aria-busy={isRevealing}
                      aria-atomic="true"
                    >
                      <PedagogicalText
                        text={resolvedSupportMsg}
                        highlights={m.highlights}
                        excludeTones={CHAT_EXCLUDED_TONES}
                        visibleCharacters={activeReveal && !activeReveal.answerDone ? activeReveal.answerChars : undefined}
                        streamHighlights
                        animated
                        activeHighlightIndex={activePulse?.msgId === m.id ? activePulse.hlIndex : null}
                        onSelectHighlight={(hlIdx) => triggerHighlightPulse(m.id, hlIdx)}
                      />
                    </p>

                    {takeaways.length >= 2 && (
                      <div className="eltis-prof-keyword-strip" aria-label={localizeAttribute("Palavras-chave da explicação")}>
                        {takeaways.map((chip, cIdx) => (
                          <button
                            key={`${chip.tone}-${chip.label}`}
                            type="button"
                            className={`eltis-kw-chip is-${chip.tone}`}
                            style={{ "--chip-idx": cIdx } as CSSProperties}
                            onClick={() => triggerHighlightPulse(m.id, chip.highlightIndex)}
                          >
                            <i aria-hidden="true" />
                            <span>{chip.label}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {m.memoryRule && (!activeReveal || activeReveal.memoryChars > 0) && (
                      <div className="eltis-prof-memory-rule" lang={getSupportLocale()}>
                        <Sparkles size={13} className="eltis-memory-icon" aria-hidden="true" />
                        <span>
                          <strong>{t("Para lembrar:")}</strong>{" "}
                          <PedagogicalText
                            text={supportT(m.memoryRule)}
                            excludeTones={CHAT_EXCLUDED_TONES}
                            visibleCharacters={activeReveal && !activeReveal.memoryDone ? activeReveal.memoryChars : undefined}
                            streamHighlights
                            animated
                            maxHighlights={4}
                          />
                        </span>
                      </div>
                    )}

                    {m.englishExample && (!activeReveal || activeReveal.exampleChars > 0) && (
                      <div className={speakingEx ? "eltis-prof-example is-playing-example" : "eltis-prof-example"}>
                        <span lang="en">{visibleExampleText}</span>
                        {(!activeReveal || activeReveal.exampleDone) && (
                          <button
                            type="button"
                            onClick={() =>
                              void voice.speak(exampleId, m.englishExample!, {
                                lang: "en-US",
                                rate: professorPrefs.voiceRate,
                                mascot,
                                modelTier: professorPrefs.ttsTier,
                              })
                            }
                          >
                            <Volume2 size={13} aria-hidden="true" />
                            {t(speakingEx ? "Parar EN" : "Ouvir em inglês")}
                          </button>
                        )}
                      </div>
                    )}

                    {!isRevealing && m.sentAt && (
                      <footer className="eltis-prof-bubble-meta">
                        <time>{m.sentAt}</time>
                      </footer>
                    )}
                  </div>

                  {!isRevealing && (
                    <div className="eltis-prof-msg-actions">
                      <button
                        type="button"
                        className={speakingThis ? "is-playing-audio" : undefined}
                        disabled={loadingThis}
                        aria-label={loadingThis ? localizeAttribute("Carregando voz") : undefined}
                        onClick={() =>
                          void voice.speak(m.id, messageText, {
                            lang: "pt-BR",
                            rate: professorPrefs.voiceRate,
                            mascot,
                            modelTier: professorPrefs.ttsTier,
                          })
                        }
                      >
                        {loadingThis ? (
                          <LoaderCircle size={14} aria-hidden="true" />
                        ) : speakingThis ? (
                          <>
                            <VolumeX size={13} aria-hidden="true" /> {t("Parar")}
                          </>
                        ) : (
                          <>
                            <Volume2 size={13} aria-hidden="true" /> {t("Ouvir")}
                          </>
                        )}
                      </button>

                      {!examActive && m.id !== INTRO_MESSAGE_ID && (
                        <button
                          type="button"
                          className="eltis-prof-retry-btn"
                          disabled={loading}
                          onClick={() => {
                            setExplanationMode("full");
                            void sendQuestion(
                              "Não entendi, explica de outro jeito bem simples com outro exemplo.",
                              activeOverride
                                ? { ...activeOverride, explanationMode: "full" }
                                : { explanationMode: "full" },
                            );
                          }}
                        >
                          <RefreshCw size={13} aria-hidden="true" />
                          <span>{t("Não entendi, explica de outro jeito")}</span>
                        </button>
                      )}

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
              </div>
            </div>
          );
        })}

        {loading && (
          <div
            className="eltis-prof-msg is-tutor is-typing-row"
            role="status"
            aria-live="polite"
            aria-label={localizeAttribute(`${persona.name} está digitando`)}
          >
            <div className="eltis-prof-msg-row">
              <div className="eltis-prof-mini-avatar" aria-hidden="true">
                <MascotFigure mascot={mascot} equipped={equipped} size="small" decorative />
              </div>
              <div className="eltis-prof-bubble eltis-typing-bubble">
                <span className="eltis-wa-typing-icon" aria-hidden="true">
                  <MessageCircleMore size={15} />
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {!examActive && studyQuickChips.length > 0 && (
        <div
          className="eltis-prof-quickbar"
          role="group"
          aria-label={localizeAttribute(`Perguntas rápidas sobre ${activeStudyContext?.title ?? "esta aula"}`)}
          data-study-quickbar="true"
        >
          <span className="eltis-prof-quickbar-label">
            <Sparkles size={13} aria-hidden="true" />
            <span>{t("Perguntar sobre esta aula")}</span>
          </span>
          <div className="eltis-prof-quickbar-pills">
            {studyQuickChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                disabled={loading}
                onClick={() => void sendQuestion(chip.prompt)}
              >
                {t(chip.label)}
              </button>
            ))}
          </div>
        </div>
      )}

      {!examActive && (
        <div className="eltis-filter-pills" role="group" aria-label={localizeAttribute("Modo de explicação")}>
          {(
            [
              ["quick", "Rápida"],
              ["full", "Completa"],
              ["word_by_word", "Palavra por palavra"],
              ["grammar", "Gramática"],
              ["why_missed", "Por que errei?"],
              ["similar_question", "Questão parecida"],
            ] as const
          ).map(([modeKey, label]) => (
            <button
              key={modeKey}
              type="button"
              aria-pressed={explanationMode === modeKey}
              onClick={() => setExplanationMode(modeKey)}
            >
              {t(label)}
            </button>
          ))}
        </div>
      )}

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
              : localizeAttribute("Mensagem…")
          }
          aria-label={localizeAttribute(`Pergunta para ${persona.name}`)}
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
