"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { ArrowRight, BookOpen, Headphones, PlayCircle, Square, Volume2 } from "lucide-react";
import { getSupportLocale, supportT, t } from "@/lib/interface-language";
import { lessons, type Lesson } from "@/lib/curriculum";
import { playEltisStimulus, type EltisAudioController } from "@/lib/eltis-coach-audio";
import { ELTIS_STUDY_TOPICS, type EltisStudyTrack } from "@/lib/eltis-study-topics";
import { EltisVideoPlayer } from "./eltis-video-player";

const VIEWS = [
  { id: "Reading", label: "Reading", icon: BookOpen },
  { id: "Listening", label: "Listening", icon: Headphones },
  { id: "videos", label: "Vídeos de apoio", icon: PlayCircle },
] as const;

export type EltisLessonsView = EltisStudyTrack | "videos";

export function EltisLessons({ view, onChangeView, onOpenSparkyLesson, ...video }: ComponentProps<typeof EltisVideoPlayer> & {
  view: EltisLessonsView;
  onChangeView: (view: EltisLessonsView) => void;
  onOpenSparkyLesson: (lesson: Lesson) => void;
}) {
  const controller = useRef<EltisAudioController | null>(null);
  const [playing, setPlaying] = useState("");
  const [audioError, setAudioError] = useState("");

  useEffect(() => () => controller.current?.stop(), []);

  function changeView(next: EltisLessonsView) {
    if (view === next) return;
    controller.current?.stop();
    setAudioError("");
    onChangeView(next);
  }

  function playExample(example: string) {
    controller.current?.stop();
    setAudioError("");
    if (playing === example) return;

    controller.current = playEltisStimulus({ transcript: example }, {
      onStatus: (status) => {
        setPlaying(status === "playing" ? example : "");
        if (status === "unavailable") setAudioError(example);
      },
    });
  }

  return (
    <div className="eltis-study" data-study-view={view}>
      <header className="page-heading">
        <h1>{t("Aulas de inglês")}</h1>
      </header>
      <nav className="eltis-study-nav" aria-label={t("Aulas de inglês").trim()}>
        {VIEWS.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" className="secondary-button" aria-pressed={view === id} onClick={() => changeView(id)}>
            <Icon size={18} aria-hidden="true" /> {t(label)}
          </button>
        ))}
      </nav>

      {view === "videos" ? <EltisVideoPlayer {...video} /> : (
        <section className="eltis-study-track" aria-label={view}>
          <p className="eltis-muted-note" lang={getSupportLocale()}>
            {supportT(view === "Reading"
              ? "Veja como a gramática e o vocabulário mudam o sentido de um texto. Depois, pratique cada tópico."
              : "Ouça exemplos de inglês usado na escola. Veja o que cada expressão indica e pratique com áudios novos.")}
          </p>
          <div className="eltis-study-grid">
            {ELTIS_STUDY_TOPICS.filter((topic) => topic.track === view).map((topic) => {
              const sparkyLesson = lessons.find((lesson) => lesson.id === topic.sparkyLessonId);
              return (
                <article key={topic.id} className="eltis-card eltis-study-topic" data-study-topic={topic.id}>
                  <h2 lang={getSupportLocale()}>{supportT(topic.title)}</h2>
                  <div className="eltis-study-points">
                    {topic.points.map(({ example, explanation }, index) => (
                      <div key={example} className="eltis-study-point">
                        <div className="eltis-study-example">
                          <p lang="en">{example}</p>
                          {view === "Listening" && (
                            <button type="button" className="icon-button" onClick={() => playExample(example)}
                              aria-label={`${t(playing === example ? "Parar exemplo" : "Ouvir exemplo").trim()} ${index + 1}`}>
                              {playing === example ? <Square size={16} aria-hidden="true" /> : <Volume2 size={19} aria-hidden="true" />}
                            </button>
                          )}
                        </div>
                        <p lang={getSupportLocale()}>{supportT(explanation)}</p>
                      </div>
                    ))}
                    {audioError && topic.points.some(({ example }) => example === audioError) && (
                      <p role="status" lang={getSupportLocale()}>{supportT("Áudio por voz não disponível neste navegador.")}</p>
                    )}
                  </div>
                  <div className="eltis-study-actions">
                    <button type="button" className="primary-button" onClick={() => video.onLaunchDrill({ kind: "topic", topicId: topic.id })}>
                      {t("Fazer exercícios")} <ArrowRight size={16} aria-hidden="true" />
                    </button>
                    {sparkyLesson && (
                      <button type="button" className="secondary-button" onClick={() => onOpenSparkyLesson(sparkyLesson)}>
                        {t("Praticar com frases")}
                      </button>
                    )}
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
