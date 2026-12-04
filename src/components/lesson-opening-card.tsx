"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Pause, Volume2 } from "lucide-react";
import { claimAudioPlayback, releaseAudioPlayback } from "@/lib/audio-playback";
import { lessonOpeningLabels, type LessonOpening } from "@/lib/content/lesson-openings";
import { localizeAttribute, t, type SupportLocale } from "@/lib/interface-language";
import type { MascotId } from "@/lib/rewards-shared";
import MascotMoment from "./mascot-moment";
import styles from "./quick-player.module.css";

function OpeningVoice({ src, suspended }: { src: string; suspended: boolean }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const media = audio.current;
    if (!media) return;
    // Some browsers require a tap. The same control can start or replay the narration.
    void media.play().catch(() => {});
    return () => {
      media.pause();
      releaseAudioPlayback(media);
    };
  }, [src]);

  useEffect(() => {
    if (suspended) audio.current?.pause();
  }, [suspended]);

  return <>
    <audio ref={audio} src={src} preload="none"
      onPlay={event => {
        claimAudioPlayback(event.currentTarget);
        setPlaying(true);
      }}
      onPause={event => {
        releaseAudioPlayback(event.currentTarget);
        setPlaying(false);
      }}
      onEnded={event => {
        releaseAudioPlayback(event.currentTarget);
        setPlaying(false);
      }}
      onError={event => {
        releaseAudioPlayback(event.currentTarget);
        setPlaying(false);
        setUnavailable(true);
      }}/>
    <button className={styles.openingVoice} type="button" disabled={suspended}
      aria-label={localizeAttribute(playing ? "Pausar explicação" : "Ouvir explicação")}
      onClick={() => {
        const media = audio.current;
        if (!media) return;
        if (!media.paused) {
          media.pause();
          return;
        }
        if (media.error) media.load();
        setUnavailable(false);
        void media.play().catch(() => {});
      }}>{playing ? <Pause size={19} aria-hidden="true"/> : <Volume2 size={19} aria-hidden="true"/>}</button>
    {unavailable && <span className="sr-only" role="status">{t("Áudio indisponível no momento.")}</span>}
  </>;
}

export default function LessonOpeningCard({ opening, lessonId, mascot, locale, suspended }: {
  opening: LessonOpening;
  lessonId: string;
  mascot: MascotId;
  locale: SupportLocale;
  suspended: boolean;
}) {
  const headingId = useId();
  const language = locale === "en" ? "english" : "portuguese";
  const src = `/api/lesson-opening-audio?${new URLSearchParams({ lesson: lessonId, mascot, locale })}`;
  const usage = <p className={styles.openingUsage} lang={locale}>{opening.usage[language]}</p>;
  return <section className={styles.openingStage} aria-labelledby={headingId} data-lesson-opening={opening.format}>
    <MascotMoment mascot={mascot} mood="invite" className={styles.openingMascot}/>
    <div className={styles.openingBubble}>
      <div className={styles.openingHeading}>
        <h3 id={headingId}>{t(lessonOpeningLabels[opening.format])}</h3>
        <OpeningVoice key={src} src={src} suspended={suspended}/>
      </div>
      <p className={styles.openingRule} lang={locale}>{opening.rule[language]}</p>
      {opening.format === "usage" && usage}
      <div className={styles.openingExamples}>
        {opening.examples.map(example => <div className={styles.openingExample} key={example.english}>
          <p lang="en">{example.english}</p>
          {locale === "pt-BR" && <p lang="pt-BR">{example.portuguese}</p>}
        </div>)}
      </div>
      {opening.format !== "usage" && usage}
      {locale === "en" && <details className={styles.openingTranslation}>
        <summary>{t("Ver tradução em português")}</summary>
        <div lang="pt-BR">
          <p>{opening.rule.portuguese}</p>
          {opening.examples.map(example => <p key={example.english}>{example.portuguese}</p>)}
          <p>{opening.usage.portuguese}</p>
        </div>
      </details>}
    </div>
  </section>;
}
