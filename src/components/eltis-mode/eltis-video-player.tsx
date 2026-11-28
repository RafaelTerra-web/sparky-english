"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Captions,
  Check,
  Maximize2,
  MessageCircle,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { getSupportLocale, localizeAttribute, supportT, t } from "@/lib/interface-language";
import type { EltisDiagnosticAxis } from "@/lib/eltis-coach-types";
import {
  ELTIS_VIDEO_EPISODES,
  getEpisodeSceneAtTime,
  type EltisVideoEpisode,
  type EltisVideoPracticeCta,
} from "@/lib/eltis-video-episodes";
import type { DrillPreset } from "./eltis-drill-studio";
import { PinkyLipSyncMascot, type MouthFrame } from "./pinky-lip-sync-mascot";
import { EltisVideoCanvas } from "./eltis-video-canvas";
import styles from "./eltis-video-player.module.css";

const SPEEDS = [0.85, 1, 1.15, 1.25] as const;

function formatClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

function classifyMouth(rms: number): MouthFrame {
  if (rms < 0.025) return "closed";
  if (rms < 0.068) return "small";
  if (rms < 0.135) return "mid";
  return "open";
}

function syntheticLipFrame(timeSec: number): { mouth: MouthFrame; energy: number } {
  const wave = Math.abs(Math.sin(timeSec * 8.4) * Math.cos(timeSec * 3.1));
  const syllablePause = Math.sin(timeSec * 2.2) > -0.78;
  const energy = syllablePause ? Math.min(1, 0.2 + wave * 0.78) : 0.05;
  if (!syllablePause) return { mouth: "closed", energy };
  if (energy > 0.68) return { mouth: "open", energy };
  if (energy > 0.42) return { mouth: "mid", energy };
  return { mouth: "small", energy };
}

function EltisEpisodeStage({
  episode,
  nextEpisode,
  autoPlay,
  speed,
  muted,
  captionsOn,
  watched,
  onToggleSpeed,
  onToggleMuted,
  onToggleCaptions,
  onMarkWatched,
  onSelectEpisode,
  onLaunchCta,
  onAskAboutEpisode,
}: {
  episode: EltisVideoEpisode;
  nextEpisode: EltisVideoEpisode | null;
  autoPlay: boolean;
  speed: number;
  muted: boolean;
  captionsOn: boolean;
  watched: boolean;
  onToggleSpeed: () => void;
  onToggleMuted: () => void;
  onToggleCaptions: () => void;
  onMarkWatched: (episodeId: string) => void;
  onSelectEpisode: (episodeId: string, autoplay?: boolean) => void;
  onLaunchCta: (cta: EltisVideoPracticeCta) => void;
  onAskAboutEpisode: (episode: EltisVideoEpisode) => void;
}) {
  const stageCardRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const audioFailedRef = useRef(false);
  const watchedSentRef = useRef(watched);
  const synthTimeRef = useRef(0);
  const didAutoPlayRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [syntheticMode, setSyntheticMode] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState<number | null>(null);
  const [mouth, setMouth] = useState<MouthFrame>("closed");
  const [energy, setEnergy] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [nextUpCountdown, setNextUpCountdown] = useState<number | null>(null);

  const effectiveDuration =
    audioDuration && Number.isFinite(audioDuration) && audioDuration > 1
      ? audioDuration
      : episode.durationSec;

  const { scene, sceneIndex, sceneProgress } = getEpisodeSceneAtTime(episode, currentTime);

  const reportWatchedIfNeeded = useCallback(
    (timeValue: number) => {
      if (watchedSentRef.current) return;
      if (timeValue >= effectiveDuration * 0.8) {
        watchedSentRef.current = true;
        onMarkWatched(episode.id);
      }
    },
    [effectiveDuration, episode.id, onMarkWatched],
  );

  const handleEpisodeEnded = useCallback(() => {
    setIsPlaying(false);
    setSyntheticMode(false);
    setMouth("closed");
    setEnergy(0);
    setCurrentTime(effectiveDuration);
    if (!watchedSentRef.current) {
      watchedSentRef.current = true;
      onMarkWatched(episode.id);
    }
    if (nextEpisode) {
      setNextUpCountdown(5);
    }
  }, [effectiveDuration, episode.id, nextEpisode, onMarkWatched]);

  const ensureAudioAnalyser = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || typeof window === "undefined") return;
    if (sourceNodeRef.current) {
      if (audioCtxRef.current?.state === "suspended") {
        void audioCtxRef.current.resume().catch(() => undefined);
      }
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    try {
      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.52;
      source.connect(analyser);
      analyser.connect(ctx.destination);
      audioCtxRef.current = ctx;
      sourceNodeRef.current = source;
      analyserRef.current = analyser;
      dataArrayRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      if (ctx.state === "suspended") {
        void ctx.resume().catch(() => undefined);
      }
    } catch {
      // Fallback stays smooth via synthetic energy when Web Audio cannot bind.
    }
  }, []);

  const startPlayback = useCallback(() => {
    setNextUpCountdown(null);
    const restartFromStart = currentTime >= effectiveDuration - 0.15;
    if (restartFromStart) {
      synthTimeRef.current = 0;
      setCurrentTime(0);
    } else {
      synthTimeRef.current = currentTime;
    }
    const audio = audioRef.current;
    if (!audio || audioFailedRef.current) {
      setSyntheticMode(true);
      setIsPlaying(true);
      return;
    }
    if (restartFromStart) {
      audio.currentTime = 0;
    }
    audio.playbackRate = speed;
    audio.muted = muted;
    ensureAudioAnalyser();
    const playPromise = audio.play();
    setIsPlaying(true);
    if (playPromise && typeof playPromise.catch === "function") {
      void playPromise.catch(() => {
        audioFailedRef.current = true;
        setSyntheticMode(true);
        setIsPlaying(true);
      });
    }
  }, [currentTime, effectiveDuration, ensureAudioAnalyser, muted, speed]);

  const pausePlayback = useCallback(() => {
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
    }
    setIsPlaying(false);
    setSyntheticMode(false);
    setMouth("closed");
    setEnergy(0);
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) pausePlayback();
    else startPlayback();
  }, [isPlaying, pausePlayback, startPlayback]);

  const seekTo = useCallback(
    (targetSec: number) => {
      const clamped = Math.max(0, Math.min(effectiveDuration, targetSec));
      setNextUpCountdown(null);
      synthTimeRef.current = clamped;
      setCurrentTime(clamped);
      const audio = audioRef.current;
      if (audio && !audioFailedRef.current) {
        try {
          audio.currentTime = clamped;
        } catch {
          // Safe before metadata loads.
        }
      }
      reportWatchedIfNeeded(clamped);
    },
    [effectiveDuration, reportWatchedIfNeeded],
  );

  // Apply playbackRate & mute changes onto active <audio>
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = speed;
    audio.muted = muted;
  }, [muted, speed]);

  // Auto-play on next-episode advance
  useEffect(() => {
    if (!autoPlay || didAutoPlayRef.current) return;
    const timer = window.setTimeout(() => {
      if (didAutoPlayRef.current) return;
      didAutoPlayRef.current = true;
      startPlayback();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [autoPlay, startPlayback]);

  // Main 60fps animation & real-time RMS lip-sync loop
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;

      if (syntheticMode || !audioRef.current || audioFailedRef.current) {
        const next = synthTimeRef.current + dt * speed;
        if (next >= effectiveDuration) {
          synthTimeRef.current = effectiveDuration;
          handleEpisodeEnded();
          return;
        }
        synthTimeRef.current = next;
        setCurrentTime(next);
        const { mouth: simMouth, energy: simEnergy } = syntheticLipFrame(next);
        setMouth(simMouth);
        setEnergy(muted ? Math.min(0.25, simEnergy) : simEnergy);
        reportWatchedIfNeeded(next);
      } else {
        const audio = audioRef.current;
        const pos = audio.currentTime || 0;
        synthTimeRef.current = pos;
        setCurrentTime(pos);
        reportWatchedIfNeeded(pos);

        const analyser = analyserRef.current;
        const buf = dataArrayRef.current;
        if (analyser && buf && !muted) {
          analyser.getByteTimeDomainData(buf);
          let sumSq = 0;
          for (let i = 0; i < buf.length; i++) {
            const norm = (buf[i] - 128) / 128;
            sumSq += norm * norm;
          }
          const rms = Math.sqrt(sumSq / buf.length);
          setMouth(classifyMouth(rms));
          setEnergy(Math.min(1, rms * 4.2));
        } else {
          const { mouth: simMouth, energy: simEnergy } = syntheticLipFrame(pos);
          setMouth(simMouth);
          setEnergy(muted ? 0.14 : simEnergy);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    effectiveDuration,
    handleEpisodeEnded,
    isPlaying,
    muted,
    reportWatchedIfNeeded,
    speed,
    syntheticMode,
  ]);

  // End-of-episode auto-advance countdown
  useEffect(() => {
    if (nextUpCountdown === null || !nextEpisode) return;
    if (nextUpCountdown <= 0) {
      const frame = window.requestAnimationFrame(() => {
        onSelectEpisode(nextEpisode.id, true);
      });
      return () => window.cancelAnimationFrame(frame);
    }
    const timer = window.setTimeout(() => {
      setNextUpCountdown((n) => (n === null ? null : n - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [nextEpisode, nextUpCountdown, onSelectEpisode]);

  // Clean up Web Audio node on unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => undefined);
      }
    };
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = stageCardRef.current;
    if (!el) return;
    if (document.fullscreenElement === el) {
      void document.exitFullscreen().catch(() => setExpanded(false));
      setExpanded(false);
      return;
    }
    if (expanded) {
      setExpanded(false);
      return;
    }
    if (typeof el.requestFullscreen === "function") {
      void el.requestFullscreen().catch(() => setExpanded(true));
      setExpanded(true);
    } else {
      setExpanded(true);
    }
  }, [expanded]);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setExpanded(false);
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Keyboard shortcuts when user isn't typing in a field or dialog
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.code === "Space") {
        event.preventDefault();
        togglePlay();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        seekTo(currentTime - 5);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        seekTo(currentTime + 5);
      } else if (event.key.toLowerCase() === "m") {
        onToggleMuted();
      } else if (event.key.toLowerCase() === "f") {
        toggleFullscreen();
      } else if (event.key === "Escape" && expanded) {
        setExpanded(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentTime, expanded, onToggleMuted, seekTo, toggleFullscreen, togglePlay]);

  return (
    <div className={styles.playerColumn}>
      <div
        ref={stageCardRef}
        className={styles.stageCard}
        data-expanded={expanded ? "true" : "false"}
      >
        <audio
          ref={audioRef}
          src={episode.audioSrc}
          preload="metadata"
          onLoadedMetadata={(e) => {
            const dur = e.currentTarget.duration;
            if (Number.isFinite(dur) && dur > 1) setAudioDuration(dur);
          }}
          onError={() => {
            audioFailedRef.current = true;
          }}
          onEnded={handleEpisodeEnded}
        />

        <div
          className={styles.stageViewport}
          data-video-stage="true"
          onClick={togglePlay}
          data-active-episode={episode.id}
          data-active-scene={scene.id}
        >
          <EltisVideoCanvas
            episode={episode}
            sceneIndex={sceneIndex}
            sceneProgress={sceneProgress}
            isPlaying={isPlaying}
          />

          <PinkyLipSyncMascot
            mouth={mouth}
            energy={energy}
            isPlaying={isPlaying}
            accent={episode.accent}
          />

          {!isPlaying && nextUpCountdown === null && (
            <button
              type="button"
              className={styles.playOverlay}
              onClick={(event) => {
                event.stopPropagation();
                startPlayback();
              }}
              aria-label={localizeAttribute("Reproduzir aula")}
            >
              <Play size={18} fill="currentColor" aria-hidden="true" />
              <span>{currentTime > 1 ? t("Continuar aula") : t("Assistir aula")}</span>
            </button>
          )}

          {nextUpCountdown !== null && nextEpisode && (
            <div
              className={styles.nextUpOverlay}
              onClick={(event) => event.stopPropagation()}
            >
              <div className={styles.nextUpCard}>
                <span>{t(`Próxima aula em ${nextUpCountdown}s`)}</span>
                <strong>{nextEpisode.title}</strong>
                <div className={styles.nextUpActions}>
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => onSelectEpisode(nextEpisode.id, true)}
                  >
                    {t("Assistir agora")} <ArrowRight size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setNextUpCountdown(null)}
                  >
                    {t("Cancelar")}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {captionsOn && (
          <div
            className={styles.captionDock}
            data-video-caption-dock="true"
            lang={getSupportLocale()}
          >
            <span className={styles.captionDockTag} aria-hidden="true" style={{ color: episode.accent }}>
              {scene.label}
            </span>
            <p className={styles.captionDockText}>{supportT(scene.subtitle)}</p>
          </div>
        )}

        <div className={styles.transport}>
          <div className={styles.scrubberRow} role="group" aria-label={localizeAttribute("Capítulos da aula")}>
            {episode.scenes.map((sc, idx) => {
              const span = Math.max(0.5, sc.endSec - sc.startSec);
              const fillPct =
                currentTime >= sc.endSec
                  ? 100
                  : currentTime <= sc.startSec
                    ? 0
                    : Math.round(((currentTime - sc.startSec) / span) * 100);
              return (
                <button
                  key={sc.id}
                  type="button"
                  className={styles.segmentBtn}
                  style={{ flex: span }}
                  aria-label={localizeAttribute(`Ir para cena ${idx + 1}: ${sc.label}`)}
                  onClick={() => seekTo(sc.startSec + 0.05)}
                >
                  <span className={styles.scrubTooltip}>
                    {idx + 1}. {sc.label} ({formatClock(sc.startSec)})
                  </span>
                  <span className={styles.segmentTrack}>
                    <span
                      className={styles.segmentFill}
                      style={{ width: `${fillPct}%`, backgroundColor: episode.accent }}
                    />
                  </span>
                </button>
              );
            })}
          </div>

          <div className={styles.controlsRow}>
            <div className={styles.controlGroup}>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={togglePlay}
                aria-label={localizeAttribute(isPlaying ? "Pausar aula" : "Reproduzir aula")}
              >
                {isPlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
              </button>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => seekTo(currentTime - 5)}
                aria-label={localizeAttribute("Voltar 5 segundos")}
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>5s</span>
              </button>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => seekTo(currentTime + 5)}
                aria-label={localizeAttribute("Avançar 5 segundos")}
              >
                <RotateCw size={14} aria-hidden="true" />
                <span>5s</span>
              </button>
              <button
                type="button"
                className={styles.iconBtn}
                disabled={sceneIndex === 0 && currentTime <= 1}
                onClick={() => {
                  const prevIdx = Math.max(0, sceneIndex - 1);
                  seekTo(episode.scenes[prevIdx].startSec + 0.05);
                }}
                aria-label={localizeAttribute("Cena anterior")}
              >
                <SkipBack size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={styles.iconBtn}
                disabled={sceneIndex >= episode.scenes.length - 1}
                onClick={() => {
                  const nextIdx = Math.min(episode.scenes.length - 1, sceneIndex + 1);
                  seekTo(episode.scenes[nextIdx].startSec + 0.05);
                }}
                aria-label={localizeAttribute("Próxima cena")}
              >
                <SkipForward size={14} aria-hidden="true" />
              </button>
              <span className={styles.timeReadout}>
                {formatClock(currentTime)} / {formatClock(effectiveDuration)}
              </span>
            </div>

            <div className={styles.controlGroup}>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={onToggleSpeed}
                aria-label={localizeAttribute(`Velocidade da aula: ${speed}x`)}
              >
                {speed}x
              </button>
              <button
                type="button"
                className={captionsOn ? `${styles.iconBtn} ${styles.iconBtnActive}` : styles.iconBtn}
                aria-pressed={captionsOn}
                onClick={onToggleCaptions}
                aria-label={localizeAttribute("Alternar legendas da aula")}
              >
                <Captions size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={muted ? `${styles.iconBtn} ${styles.iconBtnActive}` : styles.iconBtn}
                aria-pressed={muted}
                onClick={onToggleMuted}
                aria-label={localizeAttribute(muted ? "Ativar som da aula" : "Silenciar som da aula")}
              >
                {muted ? <VolumeX size={15} aria-hidden="true" /> : <Volume2 size={15} aria-hidden="true" />}
              </button>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={toggleFullscreen}
                aria-label={localizeAttribute(expanded ? "Sair da tela cheia" : "Tela cheia")}
              >
                {expanded ? <Minimize2 size={15} aria-hidden="true" /> : <Maximize2 size={15} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      <section className={styles.actionStrip} aria-label={localizeAttribute("Ação recomendada desta aula")}>
        <div className={styles.actionStripCopy}>
          <h2>{episode.title}</h2>
          <p lang={getSupportLocale()}>{supportT(episode.takeaway)}</p>
        </div>
        <div className={styles.actionStripBtns}>
          <button
            type="button"
            className="primary-button"
            onClick={() => onLaunchCta(episode.practiceCta)}
          >
            {t(episode.practiceCta.label)} <ArrowRight size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() => onAskAboutEpisode(episode)}
          >
            <MessageCircle size={15} aria-hidden="true" />
            {t("Tirar dúvida com a Pinky")}
          </button>
        </div>
      </section>
    </div>
  );
}

export function EltisVideoPlayer({
  watchedVideoIds,
  onMarkWatched,
  onLaunchDrill,
  onStartExam,
  onAskProfessor,
}: {
  watchedVideoIds: string[];
  onMarkWatched: (episodeId: string) => void;
  onLaunchDrill: (preset: DrillPreset) => void;
  onStartExam: (mode: "sprint-24" | "full-50") => void;
  onAskProfessor: (prompt: string) => void;
}) {
  const [activeId, setActiveId] = useState(ELTIS_VIDEO_EPISODES[0].id);
  const [autoPlayNext, setAutoPlayNext] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1);
  const [muted, setMuted] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);

  const activeIdx = Math.max(
    0,
    ELTIS_VIDEO_EPISODES.findIndex((ep) => ep.id === activeId),
  );
  const activeEpisode = ELTIS_VIDEO_EPISODES[activeIdx];
  const nextEpisode = ELTIS_VIDEO_EPISODES[activeIdx + 1] ?? null;
  const watchedSet = new Set(watchedVideoIds);
  const watchedCount = ELTIS_VIDEO_EPISODES.filter((ep) => watchedSet.has(ep.id)).length;

  const handleSelectEpisode = useCallback((episodeId: string, autoplay = false) => {
    setAutoPlayNext(autoplay);
    setActiveId(episodeId);
  }, []);

  const handleLaunchCta = useCallback(
    (cta: EltisVideoPracticeCta) => {
      if (cta.kind === "optimal") {
        onLaunchDrill({ kind: "optimal" });
      } else if (cta.kind === "axis") {
        onLaunchDrill({ kind: "axis", axis: cta.axis as EltisDiagnosticAxis });
      } else {
        onStartExam(cta.examMode);
      }
    },
    [onLaunchDrill, onStartExam],
  );

  const handleAskAboutEpisode = useCallback(
    (episode: EltisVideoEpisode) => {
      onAskProfessor(
        `Acabei de ver a aula "${episode.title}". Pode me dar um exemplo prático e dizer qual armadilha evitar?`,
      );
    },
    [onAskProfessor],
  );

  return (
    <div className={styles.lessonsRoot} data-eltis-lessons-view="true">
      <header className={styles.lessonsHeader}>
        <div>
          <p className="eyebrow">{t("VIDEOAULAS COM A PROFESSORA PINKY")}</p>
          <h1>{t("Como o ELTiS 2.0 cobra e como resolver")}</h1>
        </div>
      </header>

      <div className={styles.playerLayout}>
        <EltisEpisodeStage
          key={activeEpisode.id}
          episode={activeEpisode}
          nextEpisode={nextEpisode}
          autoPlay={autoPlayNext}
          speed={SPEEDS[speedIdx]}
          muted={muted}
          captionsOn={captionsOn}
          watched={watchedSet.has(activeEpisode.id)}
          onToggleSpeed={() => setSpeedIdx((i) => (i + 1) % SPEEDS.length)}
          onToggleMuted={() => setMuted((m) => !m)}
          onToggleCaptions={() => setCaptionsOn((c) => !c)}
          onMarkWatched={onMarkWatched}
          onSelectEpisode={handleSelectEpisode}
          onLaunchCta={handleLaunchCta}
          onAskAboutEpisode={handleAskAboutEpisode}
        />

        <aside className={styles.playlistPanel} aria-label={localizeAttribute("Lista de aulas")}>
          <div className={styles.playlistTop}>
            <div className={styles.playlistTopRow}>
              <h2>{t("Trilha de aulas")}</h2>
              <span>
                {watchedCount}/{ELTIS_VIDEO_EPISODES.length} {t("assistidas")}
              </span>
            </div>
            <progress
              max={ELTIS_VIDEO_EPISODES.length}
              value={watchedCount}
              aria-label={localizeAttribute("Progresso nas aulas em vídeo")}
            />
          </div>

          <ul className={styles.playlistList} role="list">
            {ELTIS_VIDEO_EPISODES.map((ep) => {
              const isActive = ep.id === activeEpisode.id;
              const isWatched = watchedSet.has(ep.id);
              return (
                <li key={ep.id}>
                  <button
                    type="button"
                    className={
                      isActive ? `${styles.playlistItem} ${styles.playlistItemActive}` : styles.playlistItem
                    }
                    aria-current={isActive ? "true" : undefined}
                    data-episode-id={ep.id}
                    onClick={() => handleSelectEpisode(ep.id, false)}
                  >
                    <div className={styles.playlistThumbWrap}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={ep.illustration} alt="" aria-hidden="true" />
                    </div>
                    <div className={styles.playlistBody}>
                      <div className={styles.playlistMeta}>
                        <span>{ep.tag}</span>
                        <span>{formatClock(ep.durationSec)}</span>
                      </div>
                      <strong>{ep.title}</strong>
                      {isWatched && (
                        <span className={styles.watchedBadge}>
                          <Check size={12} aria-hidden="true" /> {t("Aula concluída")}
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </div>
  );
}
