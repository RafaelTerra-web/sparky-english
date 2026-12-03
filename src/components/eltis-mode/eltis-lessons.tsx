"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ComponentType,
  type CSSProperties,
} from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  GraduationCap,
  Headphones,
  Lightbulb,
  MessageCircle,
  PlayCircle,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import { getSupportLocale, localizeAttribute, supportT, t } from "@/lib/interface-language";
import { lessons, type Lesson } from "@/lib/curriculum";
import { grammarTopics } from "@/lib/grammar-topics";
import { playEltisStimulus, type EltisAudioController } from "@/lib/eltis-coach-audio";
import {
  ELTIS_STUDY_TOPICS,
  getStudyTopicById,
  type EltisStudyExample,
  type EltisStudyTopic,
  type EltisStudyTrack,
} from "@/lib/eltis-study-topics";
import type {
  EltisActiveStudyContext,
  EltisDrillLaunchRequest,
  EltisVideoTrack,
} from "@/lib/eltis-coach-types";
import type { EltisAskProfessorOverride } from "@/lib/eltis-gemini-shared";
import type { DrillPreset } from "./eltis-drill-studio";
import { EltisVideoPlayer } from "./eltis-video-player";

const VIEWS = [
  { id: "Reading", label: "Reading", icon: BookOpen },
  { id: "Listening", label: "Listening", icon: Headphones },
  { id: "videos", label: "Vídeos de apoio", icon: PlayCircle },
] as const;

export type EltisLessonsView = EltisStudyTrack | "videos";

type ExtendedVideoPlayerProps = Omit<ComponentProps<typeof EltisVideoPlayer>, "onAskProfessor"> & {
  onAskProfessor: (prompt: string, contextOverride?: EltisAskProfessorOverride) => void;
  initialEpisodeId?: string | null;
  initialTrack?: EltisVideoTrack;
  onActiveStudyContextChange?: (ctx: EltisActiveStudyContext | null) => void;
  onOpenStudyTopic?: (topicId: string) => void;
  onOpenSparkyLesson?: (lesson: Lesson) => void;
};

const VideoPlayerCompat = EltisVideoPlayer as ComponentType<ExtendedVideoPlayerProps>;

const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]));
const grammarTopicById = new Map(grammarTopics.map((topic) => [topic.id, topic]));

function inferVideoTrack(episodeId?: string | null): EltisVideoTrack | undefined {
  if (!episodeId) return undefined;
  return episodeId.startsWith("fn") ? "english_foundations" : "exam_strategy";
}

function buildTopicContext(topic: EltisStudyTopic): EltisActiveStudyContext {
  return {
    kind: "topic",
    id: topic.id,
    title: topic.title,
    summaryPt: topic.summaryPt,
    keyPoints: topic.sections?.map((section) => section.headingPt),
    grammarTopicId: topic.grammarTopicId,
    studyTopicId: topic.id,
  };
}

function makeLaunchPreset(request: EltisDrillLaunchRequest): DrillPreset {
  return { kind: "launch", request } as unknown as DrillPreset;
}

const pillStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  padding: "4px 10px",
  borderRadius: "999px",
  fontSize: "12px",
  fontWeight: 650,
  border: "1px solid var(--line)",
  background: "var(--surface-soft)",
  color: "var(--foreground)",
};

const accentPillStyle: CSSProperties = {
  ...pillStyle,
  background: "var(--accent-soft)",
  borderColor: "var(--accent)",
};

const sectionCardStyle: CSSProperties = {
  display: "grid",
  gap: "8px",
  padding: "14px 16px",
  borderRadius: "12px",
  border: "1px solid var(--line)",
  background: "var(--surface-soft)",
};

const formulaBoxStyle: CSSProperties = {
  padding: "9px 12px",
  borderRadius: "8px",
  borderInlineStart: "3px solid var(--accent)",
  background: "var(--surface)",
  fontSize: "13.5px",
  fontWeight: 650,
  lineHeight: 1.45,
};

const trapCardStyle: CSSProperties = {
  display: "grid",
  gap: "6px",
  padding: "12px 14px",
  borderRadius: "10px",
  border: "1px solid var(--line)",
  background: "var(--surface)",
};

export function EltisLessons({
  view,
  onChangeView,
  onOpenSparkyLesson,
  initialTopicId = null,
  initialEpisodeId = null,
  initialVideoTrack,
  completedTopicIds = [],
  onMarkTopicCompleted,
  onActiveStudyContextChange,
  watchedVideoIds,
  onMarkWatched,
  onLaunchDrill,
  onStartExam,
  onAskProfessor,
}: {
  view: EltisLessonsView;
  onChangeView: (view: EltisLessonsView) => void;
  onOpenSparkyLesson: (lesson: Lesson) => void;
  initialTopicId?: string | null;
  initialEpisodeId?: string | null;
  initialVideoTrack?: EltisVideoTrack;
  completedTopicIds?: string[];
  onMarkTopicCompleted?: (topicId: string) => void;
  onActiveStudyContextChange?: (ctx: EltisActiveStudyContext | null) => void;
  watchedVideoIds: string[];
  onMarkWatched: (episodeId: string) => void;
  onLaunchDrill: (preset: DrillPreset) => void;
  onStartExam: (mode: "sprint-24" | "full-50") => void;
  onAskProfessor: (prompt: string, contextOverride?: EltisAskProfessorOverride) => void;
}) {
  const controller = useRef<EltisAudioController | null>(null);
  const [playing, setPlaying] = useState("");
  const [audioError, setAudioError] = useState("");
  const [selectedEpisodeId, setSelectedEpisodeId] = useState<string | null>(initialEpisodeId);
  const [selectedVideoTrack, setSelectedVideoTrack] = useState<EltisVideoTrack | undefined>(
    initialVideoTrack ?? inferVideoTrack(initialEpisodeId),
  );

  const trackTopics = useMemo(
    () => (view === "videos" ? [] : ELTIS_STUDY_TOPICS.filter((topic) => topic.track === view)),
    [view],
  );

  const [activeTopicId, setActiveTopicId] = useState<string | null>(() => {
    if (initialTopicId && getStudyTopicById(initialTopicId)) return initialTopicId;
    return ELTIS_STUDY_TOPICS.find((topic) => topic.track === "Reading")?.id ?? null;
  });

  const [expandedTopicIds, setExpandedTopicIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (initialTopicId) initial[initialTopicId] = true;
    const firstReading = ELTIS_STUDY_TOPICS.find((topic) => topic.track === "Reading");
    const firstListening = ELTIS_STUDY_TOPICS.find((topic) => topic.track === "Listening");
    if (firstReading) initial[firstReading.id] = true;
    if (firstListening) initial[firstListening.id] = true;
    return initial;
  });

  const completedSet = useMemo(() => new Set(completedTopicIds), [completedTopicIds]);

  const stopAllAudio = useCallback(() => {
    controller.current?.stop();
    controller.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speech synthesis cancel errors.
      }
    }
    setPlaying("");
  }, []);

  useEffect(() => () => stopAllAudio(), [stopAllAudio]);

  const [prevInitialEpisodeId, setPrevInitialEpisodeId] = useState<string | null>(initialEpisodeId);
  const [prevInitialVideoTrack, setPrevInitialVideoTrack] = useState<EltisVideoTrack | undefined>(initialVideoTrack);
  const [prevInitialTopicId, setPrevInitialTopicId] = useState<string | null>(initialTopicId);

  if (initialEpisodeId !== prevInitialEpisodeId || initialVideoTrack !== prevInitialVideoTrack) {
    setPrevInitialEpisodeId(initialEpisodeId);
    setPrevInitialVideoTrack(initialVideoTrack);
    if (initialEpisodeId) {
      setSelectedEpisodeId(initialEpisodeId);
      setSelectedVideoTrack(initialVideoTrack ?? inferVideoTrack(initialEpisodeId));
    } else if (initialVideoTrack) {
      setSelectedVideoTrack(initialVideoTrack);
    }
  }

  if (initialTopicId !== prevInitialTopicId) {
    setPrevInitialTopicId(initialTopicId);
    if (initialTopicId && getStudyTopicById(initialTopicId)) {
      setActiveTopicId(initialTopicId);
      setExpandedTopicIds((prev) => ({ ...prev, [initialTopicId]: true }));
    }
  }

  // Switch Reading/Listening track if an external initialTopicId points to the other track
  useEffect(() => {
    if (!initialTopicId) return;
    const target = getStudyTopicById(initialTopicId);
    if (target && view !== "videos" && view !== target.track) {
      onChangeView(target.track);
    }
  }, [initialTopicId, onChangeView, view]);

  // Ensure activeTopicId always matches a topic in the current Reading/Listening track
  const focusedTopic = useMemo(() => {
    if (view === "videos") return null;
    return trackTopics.find((topic) => topic.id === activeTopicId) ?? trackTopics[0] ?? null;
  }, [activeTopicId, trackTopics, view]);

  // Report active study context to Profª Pinky whenever a written topic is in focus
  useEffect(() => {
    if (view === "videos" || !focusedTopic) return;
    onActiveStudyContextChange?.(buildTopicContext(focusedTopic));
  }, [focusedTopic, onActiveStudyContextChange, view]);

  function changeView(next: EltisLessonsView) {
    if (view === next) return;
    stopAllAudio();
    setAudioError("");
    onChangeView(next);
  }

  function speakFallbackEn(sentence: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      setAudioError(sentence);
      setPlaying("");
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.lang = "en-US";
      utterance.rate = 0.94;
      utterance.onstart = () => setPlaying(sentence);
      utterance.onend = () => setPlaying((current) => (current === sentence ? "" : current));
      utterance.onerror = () => {
        setPlaying((current) => (current === sentence ? "" : current));
        setAudioError(sentence);
      };
      setPlaying(sentence);
      window.speechSynthesis.speak(utterance);
    } catch {
      setPlaying("");
      setAudioError(sentence);
    }
  }

  function playExample(audioId: string | undefined, example: string) {
    const wasPlayingSame = playing === example;
    stopAllAudio();
    setAudioError("");
    if (wasPlayingSame) return;

    if (!audioId) {
      speakFallbackEn(example);
      return;
    }

    controller.current = playEltisStimulus(
      { audioId, transcript: example },
      {
        onStatus: (status) => {
          if (status === "playing") {
            setPlaying(example);
          } else if (status === "unavailable") {
            speakFallbackEn(example);
          } else {
            setPlaying((current) => (current === example ? "" : current));
          }
        },
      },
    );
  }

  function focusTopic(topicId: string, scrollIntoView = true) {
    const target = getStudyTopicById(topicId);
    if (!target) return;
    setActiveTopicId(target.id);
    setExpandedTopicIds((prev) => ({ ...prev, [target.id]: true }));
    if (view !== target.track) {
      stopAllAudio();
      setAudioError("");
      onChangeView(target.track);
    }
    if (scrollIntoView && typeof document !== "undefined") {
      window.requestAnimationFrame(() => {
        const el = document.querySelector(`[data-study-topic="${target.id}"]`);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  function toggleTopicExpanded(topic: EltisStudyTopic) {
    setActiveTopicId(topic.id);
    setExpandedTopicIds((prev) => ({ ...prev, [topic.id]: !prev[topic.id] }));
  }

  function openTopicVideo(topic: EltisStudyTopic) {
    if (!topic.videoEpisodeId) return;
    stopAllAudio();
    setAudioError("");
    setSelectedEpisodeId(topic.videoEpisodeId);
    setSelectedVideoTrack(inferVideoTrack(topic.videoEpisodeId));
    onChangeView("videos");
  }

  function launchGuidedPractice(topic: EltisStudyTopic) {
    const guidedIds = topic.guidedQuestionIds?.length ? topic.guidedQuestionIds : topic.questionIds;
    onLaunchDrill(
      makeLaunchPreset({
        labelPt: `Nível fácil · ${topic.title}`,
        levelMode: "easy",
        questionIds: guidedIds,
        topicId: topic.id,
        videoEpisodeId: topic.videoEpisodeId,
      }),
    );
  }

  function launchEltisPractice(topic: EltisStudyTopic) {
    const eltisIds = topic.eltisQuestionIds?.length ? topic.eltisQuestionIds : topic.questionIds;
    onLaunchDrill(
      makeLaunchPreset({
        labelPt: `Modelo ELTiS · ${topic.title}`,
        levelMode: "exam",
        questionIds: eltisIds,
        topicId: topic.id,
        videoEpisodeId: topic.videoEpisodeId,
      }),
    );
  }

  function askPinkyAboutTopic(topic: EltisStudyTopic) {
    setActiveTopicId(topic.id);
    onActiveStudyContextChange?.(buildTopicContext(topic));
    onAskProfessor(
      `Estou estudando a aula "${topic.title}". Pode me explicar o ponto principal com um exemplo bem claro e me mostrar a armadilha de português que mais derruba alunos nesse tema?`,
      {
        source: "lesson",
        activityLabel: `Aula · ${topic.title}`,
      },
    );
  }

  const completedInTrack = trackTopics.filter((topic) => completedSet.has(topic.id)).length;

  return (
    <div className="eltis-study" data-study-view={view}>
      <header className="page-heading">
        <h1>{t("Aulas de inglês")}</h1>
      </header>
      <nav className="eltis-study-nav" aria-label={t("Aulas de inglês").trim()}>
        {VIEWS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className="secondary-button"
            aria-pressed={view === id}
            onClick={() => changeView(id)}
          >
            <Icon size={18} aria-hidden="true" /> {t(label)}
          </button>
        ))}
      </nav>

      {view === "videos" ? (
        <VideoPlayerCompat
          watchedVideoIds={watchedVideoIds}
          onMarkWatched={onMarkWatched}
          onLaunchDrill={onLaunchDrill}
          onStartExam={onStartExam}
          onAskProfessor={onAskProfessor}
          initialEpisodeId={selectedEpisodeId}
          initialTrack={selectedVideoTrack}
          onActiveStudyContextChange={onActiveStudyContextChange}
          onOpenStudyTopic={(topicId) => focusTopic(topicId, true)}
          onOpenSparkyLesson={onOpenSparkyLesson}
        />
      ) : (
        <section className="eltis-study-track" aria-label={view}>
          <div style={{ display: "grid", gap: "10px" }}>
            <p className="eltis-muted-note" lang={getSupportLocale()}>
              {supportT(
                view === "Reading"
                  ? "Aprenda a gramática e a leitura passo a passo — do inglês base até o estilo ELTiS. Estude a explicação, ouça os exemplos, veja as armadilhas de português e pratique primeiro no nível fácil."
                  : "Construa seu ouvido escolar do básico ao ELTiS. Entenda comandos, taxas, diálogos e palestras, ouça os exemplos e avance do treino guiado para questões oficiais.",
              )}
            </p>

            <div
              role="navigation"
              aria-label={localizeAttribute("Trilha de aulas deste eixo")}
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <span style={{ ...pillStyle, fontWeight: 700 }}>
                <GraduationCap size={14} aria-hidden="true" />
                {completedInTrack}/{trackTopics.length} {t("aulas concluídas")}
              </span>
              {trackTopics.map((topic, index) => {
                const isSelected = focusedTopic?.id === topic.id;
                const isDone = completedSet.has(topic.id);
                return (
                  <button
                    key={topic.id}
                    type="button"
                    className="secondary-button"
                    aria-current={isSelected ? "true" : undefined}
                    onClick={() => focusTopic(topic.id, true)}
                    style={{
                      padding: "6px 11px",
                      fontSize: "13px",
                      borderColor: isSelected ? "var(--accent)" : undefined,
                      background: isSelected ? "var(--accent-soft)" : undefined,
                    }}
                  >
                    {isDone ? (
                      <CheckCircle2 size={14} aria-hidden="true" />
                    ) : (
                      <span aria-hidden="true">{index + 1}.</span>
                    )}{" "}
                    <span lang={getSupportLocale()}>{supportT(topic.title.split(":")[0])}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="eltis-study-grid"
            style={{ gridTemplateColumns: "minmax(0, 1fr)" }}
          >
            {trackTopics.map((topic, topicIndex) => {
              const sparkyLesson = topic.sparkyLessonId
                ? lessonById.get(topic.sparkyLessonId)
                : undefined;
              const grammarTopic = topic.grammarTopicId
                ? grammarTopicById.get(topic.grammarTopicId)
                : undefined;
              const prereqTopics = (topic.prerequisites ?? [])
                .map((id) => getStudyTopicById(id))
                .filter((item): item is EltisStudyTopic => Boolean(item));

              const isExpanded = Boolean(expandedTopicIds[topic.id]);
              const isCompleted = completedSet.has(topic.id);
              const isFocused = focusedTopic?.id === topic.id;

              const allExamples: EltisStudyExample[] =
                topic.examples && topic.examples.length > 0
                  ? topic.examples
                  : (topic.points ?? []).map((pt) => ({
                      audioId: pt.audioId,
                      sentenceEn: pt.example,
                      translationPt: "",
                      breakdownPt: pt.explanation,
                    }));

              const visibleExamples = isExpanded ? allExamples : allExamples.slice(0, 2);
              const sections = topic.sections ?? [];
              const traps = topic.ptBrTraps ?? [];
              const guidedCount = topic.guidedQuestionIds?.length ?? 0;
              const eltisCount = topic.eltisQuestionIds?.length ?? topic.questionIds.length;

              return (
                <article
                  key={topic.id}
                  className="eltis-card eltis-study-topic"
                  data-study-topic={topic.id}
                  data-expanded={isExpanded ? "true" : "false"}
                  onFocus={() => setActiveTopicId(topic.id)}
                  style={{
                    borderColor: isFocused ? "var(--accent)" : undefined,
                    gap: "18px",
                  }}
                >
                  {/* 1. Lesson Header & Metadata */}
                  <div style={{ display: "grid", gap: "10px" }}>
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "8px",
                      }}
                    >
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
                        <span style={accentPillStyle}>
                          {t(`Aula ${topicIndex + 1}`)} · {topic.track}
                        </span>
                        {topic.levelRange && <span style={pillStyle}>{topic.levelRange}</span>}
                        {grammarTopic && (
                          <span style={pillStyle}>
                            {grammarTopic.level} · {grammarTopic.title}
                          </span>
                        )}
                      </div>

                      {onMarkTopicCompleted && (
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => {
                            setActiveTopicId(topic.id);
                            onMarkTopicCompleted(topic.id);
                          }}
                          aria-pressed={isCompleted}
                          style={{
                            padding: "5px 10px",
                            fontSize: "12.5px",
                            borderColor: isCompleted ? "var(--success)" : undefined,
                            background: isCompleted ? "var(--success-soft)" : undefined,
                            color: isCompleted ? "var(--success)" : undefined,
                          }}
                        >
                          <CheckCircle2 size={14} aria-hidden="true" />
                          {t(isCompleted ? "Aula estudada" : "Marcar como estudada")}
                        </button>
                      )}
                    </div>

                    <h2 lang={getSupportLocale()} style={{ margin: 0 }}>
                      {supportT(topic.title)}
                    </h2>

                    {topic.subtitlePt && (
                      <p
                        className="eltis-muted-note"
                        lang={getSupportLocale()}
                        style={{ margin: 0, fontWeight: 550 }}
                      >
                        {supportT(topic.subtitlePt)}
                      </p>
                    )}

                    {topic.summaryPt && (
                      <p lang={getSupportLocale()} style={{ margin: 0, lineHeight: 1.6 }}>
                        {supportT(topic.summaryPt)}
                      </p>
                    )}

                    {/* Prerequisites badges */}
                    {prereqTopics.length > 0 && (
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <span
                          className="eltis-muted-note"
                          style={{ fontSize: "12.5px", fontWeight: 650 }}
                          lang={getSupportLocale()}
                        >
                          <Compass
                            size={13}
                            aria-hidden="true"
                            style={{ verticalAlign: "-2px", marginInlineEnd: "4px" }}
                          />
                          {supportT("Pré-requisitos recomendados:")}
                        </span>
                        {prereqTopics.map((pre) => {
                          const preDone = completedSet.has(pre.id);
                          return (
                            <button
                              key={pre.id}
                              type="button"
                              className="secondary-button"
                              onClick={() => focusTopic(pre.id, true)}
                              style={{
                                padding: "3px 9px",
                                fontSize: "12px",
                                borderRadius: "999px",
                              }}
                            >
                              {preDone && <CheckCircle2 size={12} aria-hidden="true" />}
                              <span lang={getSupportLocale()}>{supportT(pre.title.split(":")[0])}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Quick study companion links: Video + Sparky + Pinky + Expand toggle */}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", paddingTop: "2px" }}>
                      {topic.videoEpisodeId && (
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => openTopicVideo(topic)}
                        >
                          <PlayCircle size={16} aria-hidden="true" />
                          {t("Assistir videoaula deste tema")}
                        </button>
                      )}
                      {sparkyLesson && (
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => onOpenSparkyLesson(sparkyLesson)}
                          title={
                            grammarTopic
                              ? `${grammarTopic.title} — ${sparkyLesson.title} (${sparkyLesson.level})`
                              : `${sparkyLesson.title} (${sparkyLesson.level})`
                          }
                        >
                          <BookOpen size={15} aria-hidden="true" />
                          {t("Praticar com frases")}
                        </button>
                      )}
                      <button
                        type="button"
                        className="secondary-button eltis-pinky-cta"
                        onClick={() => askPinkyAboutTopic(topic)}
                      >
                        <MessageCircle size={15} aria-hidden="true" />
                        {t("Tirar dúvida com a Profª Pinky")}
                      </button>
                      {sections.length > 0 && (
                        <button
                          type="button"
                          className="secondary-button"
                          aria-expanded={isExpanded}
                          onClick={() => toggleTopicExpanded(topic)}
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp size={15} aria-hidden="true" />
                              {t("Recolher explicação")}
                            </>
                          ) : (
                            <>
                              <ChevronDown size={15} aria-hidden="true" />
                              {t(
                                `Abrir aula completa (${sections.length} blocos + ${allExamples.length} exemplos)`,
                              )}
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 2. Didactic Sections (when expanded) */}
                  <div className="eltis-study-points">
                    {isExpanded && sections.length > 0 && (
                      <div style={{ display: "grid", gap: "12px" }}>
                        <h3
                          lang={getSupportLocale()}
                          style={{ margin: 0, fontSize: "15px", fontWeight: 700 }}
                        >
                          {supportT("Explicação passo a passo")}
                        </h3>
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
                            gap: "12px",
                          }}
                        >
                          {sections.map((section) => (
                            <div key={section.id} style={sectionCardStyle}>
                              <strong lang={getSupportLocale()} style={{ fontSize: "14.5px" }}>
                                {supportT(section.headingPt)}
                              </strong>
                              <p
                                lang={getSupportLocale()}
                                style={{ margin: 0, lineHeight: 1.55, fontSize: "14px" }}
                              >
                                {supportT(section.bodyPt)}
                              </p>
                              {section.formulaEn && (
                                <div style={formulaBoxStyle} lang="en">
                                  {section.formulaEn}
                                </div>
                              )}
                              {section.tipPt && (
                                <p
                                  lang={getSupportLocale()}
                                  className="eltis-muted-note"
                                  style={{
                                    margin: 0,
                                    fontSize: "13px",
                                    display: "flex",
                                    gap: "6px",
                                    alignItems: "flex-start",
                                  }}
                                >
                                  <Lightbulb
                                    size={14}
                                    aria-hidden="true"
                                    style={{ flexShrink: 0, marginTop: "2px" }}
                                  />
                                  <span>{supportT(section.tipPt)}</span>
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 3. Gradual Examples with Audio Playback */}
                    <div style={{ display: "grid", gap: "10px" }}>
                      <h3
                        lang={getSupportLocale()}
                        style={{ margin: 0, fontSize: "15px", fontWeight: 700 }}
                      >
                        {supportT(
                          isExpanded
                            ? "Exemplos graduais com tradução e análise"
                            : "Exemplos essenciais do tema",
                        )}
                      </h3>
                      {visibleExamples.map((example, index) => {
                        const isPlayingThis = playing === example.sentenceEn;
                        return (
                          <div key={example.sentenceEn} className="eltis-study-point">
                            <div className="eltis-study-example">
                              <div style={{ display: "grid", gap: "4px", minWidth: 0 }}>
                                <p lang="en" style={{ margin: 0 }}>
                                  {example.sentenceEn}
                                </p>
                                {example.translationPt && (
                                  <p
                                    lang={getSupportLocale()}
                                    className="eltis-muted-note"
                                    style={{ margin: 0, fontSize: "13.5px", fontWeight: 500 }}
                                  >
                                    {supportT(example.translationPt)}
                                  </p>
                                )}
                              </div>
                              <button
                                type="button"
                                className="icon-button"
                                onClick={() => playExample(example.audioId, example.sentenceEn)}
                                aria-label={`${t(isPlayingThis ? "Parar exemplo" : "Ouvir exemplo").trim()} ${index + 1}`}
                              >
                                {isPlayingThis ? (
                                  <Square size={16} aria-hidden="true" />
                                ) : (
                                  <Volume2 size={19} aria-hidden="true" />
                                )}
                              </button>
                            </div>
                            <p lang={getSupportLocale()} style={{ margin: 0, fontSize: "14px" }}>
                              {supportT(example.breakdownPt)}
                            </p>
                            {example.contrastEn && (
                              <p
                                lang="en"
                                className="eltis-muted-note"
                                style={{ margin: 0, fontSize: "13px", fontWeight: 600 }}
                              >
                                {example.contrastEn}
                              </p>
                            )}
                          </div>
                        );
                      })}
                      {audioError && allExamples.some((item) => item.sentenceEn === audioError) && (
                        <p role="status" lang={getSupportLocale()}>
                          {supportT("Áudio de estúdio temporariamente indisponível. Verifique sua conexão.")}
                        </p>
                      )}
                    </div>

                    {/* 4. PT-BR Traps Block (when expanded) */}
                    {isExpanded && traps.length > 0 && (
                      <div
                        style={{
                          display: "grid",
                          gap: "10px",
                          padding: "14px 16px",
                          borderRadius: "12px",
                          border: "1px solid var(--line)",
                          background: "var(--surface-soft)",
                        }}
                      >
                        <h3
                          lang={getSupportLocale()}
                          style={{
                            margin: 0,
                            fontSize: "15px",
                            fontWeight: 700,
                            display: "flex",
                            alignItems: "center",
                            gap: "7px",
                          }}
                        >
                          <AlertTriangle size={16} aria-hidden="true" />
                          {supportT("Armadilhas de quem fala português")}
                        </h3>
                        <div style={{ display: "grid", gap: "10px" }}>
                          {traps.map((trap) => (
                            <div key={trap.wrongEn} style={trapCardStyle}>
                              <p
                                lang="en"
                                style={{
                                  margin: 0,
                                  textDecoration: "line-through",
                                  color: "var(--danger)",
                                  fontSize: "14px",
                                }}
                              >
                                ✕ {trap.wrongEn}
                              </p>
                              <p
                                lang="en"
                                style={{
                                  margin: 0,
                                  fontWeight: 700,
                                  color: "var(--success)",
                                  fontSize: "14px",
                                }}
                              >
                                ✓ {trap.rightEn}
                              </p>
                              <p
                                lang={getSupportLocale()}
                                className="eltis-muted-note"
                                style={{ margin: 0, fontSize: "13.5px", lineHeight: 1.5 }}
                              >
                                {supportT(trap.whyPt)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Sparky Course Connection Note (when expanded) */}
                    {isExpanded && sparkyLesson && (
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "10px",
                          padding: "12px 14px",
                          borderRadius: "10px",
                          border: "1px dashed var(--line)",
                          background: "var(--surface-soft)",
                        }}
                      >
                        <div style={{ display: "grid", gap: "2px" }}>
                          <strong lang={getSupportLocale()} style={{ fontSize: "13.5px" }}>
                            {supportT("Praticar no curso Sparky")} · {sparkyLesson.level}
                          </strong>
                          <span className="eltis-muted-note" style={{ fontSize: "13px" }} lang={getSupportLocale()}>
                            {supportT(sparkyLesson.title)}
                            {grammarTopic ? ` · ${grammarTopic.title}` : ""}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => onOpenSparkyLesson(sparkyLesson)}
                        >
                          {t("Abrir lição Sparky")} <ArrowRight size={15} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 5. Two-Stage Practice CTAs */}
                  <div className="eltis-study-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => launchGuidedPractice(topic)}
                      style={{
                        borderColor: "var(--accent)",
                        background: "var(--accent-soft)",
                      }}
                    >
                      <Sparkles size={15} aria-hidden="true" />
                      {t("1. Praticar no nível fácil")}
                      {guidedCount > 0 ? ` (${guidedCount})` : ""}
                    </button>

                    <button
                      type="button"
                      className="primary-button"
                      onClick={() => launchEltisPractice(topic)}
                    >
                      {t("2. Fazer exercícios modelo ELTiS")}
                      {eltisCount > 0 ? ` (${eltisCount})` : ""}{" "}
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
