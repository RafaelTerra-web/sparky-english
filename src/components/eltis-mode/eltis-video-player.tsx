"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Captions,
  Check,
  Film,
  Layers,
  Maximize2,
  MessageCircle,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Smartphone,
  Sparkles,
  Target,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { claimAudioSession, releaseAudioSession } from "@/lib/audio-playback";
import { getSupportLocale, localizeAttribute, supportT, t } from "@/lib/interface-language";
import type { Lesson } from "@/lib/curriculum";
import type {
  EltisActiveStudyContext,
  EltisVideoTrack,
} from "@/lib/eltis-coach-types";
import type { EltisAskProfessorOverride } from "@/lib/eltis-gemini-shared";
import {
  ELTIS_VIDEO_EPISODES,
  getEpisodeById,
  getEpisodesByTrack,
  getEpisodeSceneAtTime,
  type EltisVideoEpisode,
  type EltisVideoPracticeCta,
} from "@/lib/eltis-video-episodes";
import { getSceneTransitionSound, playEltisVideoCue } from "@/lib/eltis-video-sfx";
import type { DrillPreset } from "./eltis-drill-studio";
import { PinkyLipSyncMascot, type MouthFrame } from "./pinky-lip-sync-mascot";
import { EltisVideoCanvas } from "./eltis-video-canvas";
import { useEltisFullscreen } from "./use-eltis-fullscreen";
import { useEltisVideoControlsFsm } from "./use-eltis-video-controls-fsm";
import styles from "./eltis-video-player.module.css";

const SPEED_OPTIONS = [0.75, 1, 1.15, 1.25, 1.5] as const;
const SYLLABLE_HOLD_MS = 85;

const VIDEO_TRACKS: ReadonlyArray<{
  id: EltisVideoTrack;
  label: string;
  subtitle: string;
}> = [
  {
    id: "english_foundations",
    label: "Aulas de Inglês",
    subtitle: "Aprenda antes de praticar",
  },
  {
    id: "exam_strategy",
    label: "Estratégia ELTiS 2.0",
    subtitle: "Tática da prova oficial",
  },
];

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const safe = Math.floor(sec);
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function classifySmoothedMouth(smoothed: number): MouthFrame {
  if (smoothed < 0.075) return "closed";
  if (smoothed < 0.22) return "small";
  if (smoothed < 0.44) return "mid";
  return "open";
}

function formatChapterLabel(label: string, idx: number): string {
  return /^\d+\./.test(label) ? label : `${idx + 1}. ${label}`;
}

interface ScrubPreviewState {
  ratio: number;
  time: number;
  sceneIndex: number;
  label: string;
  isTouch: boolean;
}

function EltisEpisodeStage({
  episode,
  nextEpisode,
  autoPlay,
  speed,
  muted,
  captionsOn,
  watched,
  onSelectSpeed,
  onToggleMuted,
  onToggleCaptions,
  onMarkWatched,
  onSelectEpisode,
  onLaunchCta,
  onAskAboutEpisode,
  onOpenStudyTopic,
}: {
  episode: EltisVideoEpisode;
  nextEpisode: EltisVideoEpisode | null;
  autoPlay: boolean;
  speed: number;
  muted: boolean;
  captionsOn: boolean;
  watched: boolean;
  onSelectSpeed: (rate: number) => void;
  onToggleMuted: () => void;
  onToggleCaptions: () => void;
  onMarkWatched: (episodeId: string) => void;
  onSelectEpisode: (episodeId: string, autoplay?: boolean) => void;
  onLaunchCta: (cta: EltisVideoPracticeCta) => void;
  onAskAboutEpisode: (episode: EltisVideoEpisode) => void;
  onOpenStudyTopic?: (topicId: string) => void;
}) {
  const stageCardRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const speedMenuRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mixGainRef = useRef<GainNode | null>(null);
  const dataArrayRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  const audioSessionOwnerRef = useRef<{ id: string }>({ id: "eltis-video" });
  const playbackRequestRef = useRef(0);
  const audioFailedRef = useRef(false);
  const watchedSentRef = useRef(watched);
  const currentTimeRef = useRef(0);
  const smoothEnergyRef = useRef(0);
  const currentMouthRef = useRef<MouthFrame>("closed");
  const lastMouthSwitchRef = useRef(0);
  const didAutoPlayRef = useRef(false);
  const lastSpokenSceneRef = useRef<string | null>(null);
  const lastCueSceneIdRef = useRef<string | null>(null);
  const scrubbingRef = useRef(false);
  const pressedCenterRef = useRef(false);
  const mutedRef = useRef(muted);
  const effectiveDurationRef = useRef(episode.durationSec);
  const pausePlaybackRef = useRef<() => void>(() => {});

  const [isPlaying, setIsPlaying] = useState(false);
  const [syntheticMode, setSyntheticMode] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState<number | null>(null);
  const [mouth, setMouth] = useState<MouthFrame>("closed");
  const [energy, setEnergy] = useState(0);
  const [nextUpCountdown, setNextUpCountdown] = useState<number | null>(null);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
  const [scrubPreview, setScrubPreview] = useState<ScrubPreviewState | null>(null);
  const [stageViewMode, setStageViewMode] = useState<"blend" | "demo">("blend");

  const effectiveDuration = Math.max(
    1,
    audioDuration && Number.isFinite(audioDuration) && audioDuration > 1
      ? audioDuration
      : episode.durationSec,
  );

  const {
    scene,
    sceneIndex: activeSceneIndex,
    sceneProgress,
  } = getEpisodeSceneAtTime(episode, currentTime);
  const sceneElapsedSec = Math.max(0, currentTime - scene.startSec);
  const progress = clamp01(currentTime / effectiveDuration);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    effectiveDurationRef.current = effectiveDuration;
  }, [effectiveDuration]);

  const hasDualCtas =
    Boolean(episode.guidedQuestionIds && episode.guidedQuestionIds.length > 0) &&
    Boolean(episode.eltisQuestionIds && episode.eltisQuestionIds.length > 0);
  const showLegacyExamCta =
    (episode.track ?? "exam_strategy") === "exam_strategy" &&
    episode.practiceCta.kind !== "launch";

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

  const playTransitionCue = useCallback((sound: ReturnType<typeof getSceneTransitionSound>) => {
    const ctx = audioCtxRef.current;
    const mix = mixGainRef.current;
    if (ctx && mix && !mutedRef.current && ctx.state === "running") {
      playEltisVideoCue(ctx, mix, sound);
    }
  }, []);

  // iOS-safe Web Audio graph: MediaElementSource -> AnalyserNode -> GainNode -> destination
  const ensureAudioGraph = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || typeof window === "undefined") return;
    if (audioCtxRef.current) {
      if (audioCtxRef.current.state === "suspended") {
        void audioCtxRef.current.resume().catch(() => undefined);
      }
      return;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.65;

      const mix = ctx.createGain();
      mix.gain.value = mutedRef.current ? 0 : 1;

      source.connect(analyser);
      analyser.connect(mix);
      mix.connect(ctx.destination);

      // Keep HTMLMediaElement at unity gain for iOS compatibility; GainNode owns attenuation
      audio.volume = 1;
      audioCtxRef.current = ctx;
      sourceNodeRef.current = source;
      analyserRef.current = analyser;
      mixGainRef.current = mix;
      dataArrayRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));

      if (ctx.state === "suspended") {
        void ctx.resume().catch(() => undefined);
      }
    } catch {
      // Fallback stays smooth via synthetic lip-sync envelope when Web Audio cannot bind.
    }
  }, []);

  const resetLipSync = useCallback(() => {
    smoothEnergyRef.current = 0;
    setEnergy(0);
    if (currentMouthRef.current !== "closed") {
      currentMouthRef.current = "closed";
      setMouth("closed");
    }
  }, []);

  const pausePlayback = useCallback(() => {
    playbackRequestRef.current += 1;
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
    }
    lastSpokenSceneRef.current = null;
    releaseAudioSession(audioSessionOwnerRef.current);
    setIsPlaying(false);
    setSyntheticMode(false);
    resetLipSync();
  }, [resetLipSync]);

  useEffect(() => {
    pausePlaybackRef.current = pausePlayback;
  }, [pausePlayback]);

  const handleEpisodeEnded = useCallback(() => {
    playbackRequestRef.current += 1;
    lastSpokenSceneRef.current = null;
    releaseAudioSession(audioSessionOwnerRef.current);
    setIsPlaying(false);
    setSyntheticMode(false);
    resetLipSync();
    currentTimeRef.current = effectiveDurationRef.current;
    setCurrentTime(effectiveDurationRef.current);
    if (!watchedSentRef.current) {
      watchedSentRef.current = true;
      onMarkWatched(episode.id);
    }
    playTransitionCue("resolve");
    if (nextEpisode) {
      setNextUpCountdown(5);
    }
  }, [episode.id, nextEpisode, onMarkWatched, playTransitionCue, resetLipSync]);

  const startPlayback = useCallback(async () => {
    const reqId = ++playbackRequestRef.current;
    setNextUpCountdown(null);

    const restartFromStart = currentTimeRef.current >= effectiveDurationRef.current - 0.15;
    if (restartFromStart) {
      currentTimeRef.current = 0;
      setCurrentTime(0);
      lastSpokenSceneRef.current = null;
    }

    // Stop any other active audio (e.g. Profª Pinky chat TTS or listening stimuli)
    claimAudioSession(audioSessionOwnerRef.current, () => pausePlaybackRef.current());

    const audio = audioRef.current;
    if (!episode.audioSrc || !audio || audioFailedRef.current) {
      setSyntheticMode(true);
      setIsPlaying(true);
      return;
    }

    if (restartFromStart) {
      try {
        audio.currentTime = 0;
      } catch {
        // Safe before metadata loads
      }
    }

    audio.playbackRate = speed;
    audio.muted = mutedRef.current;
    ensureAudioGraph();

    try {
      await audio.play();
      if (reqId !== playbackRequestRef.current) {
        audio.pause();
        return;
      }
      setSyntheticMode(false);
      setIsPlaying(true);
    } catch (error) {
      if (reqId !== playbackRequestRef.current) return;
      const errName = error instanceof Error ? error.name : "";
      if (
        !audioFailedRef.current &&
        !audio.error &&
        (errName === "AbortError" || errName === "NotAllowedError")
      ) {
        // Transient interruption or iOS autoplay gate: NEVER poison audioFailedRef!
        releaseAudioSession(audioSessionOwnerRef.current);
        setIsPlaying(false);
        resetLipSync();
        return;
      }
      if (audioFailedRef.current || audio.error || errName === "NotSupportedError") {
        audioFailedRef.current = true;
        setSyntheticMode(true);
        setIsPlaying(true);
      } else {
        releaseAudioSession(audioSessionOwnerRef.current);
        setIsPlaying(false);
        resetLipSync();
      }
    }
  }, [ensureAudioGraph, episode.audioSrc, resetLipSync, speed]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pausePlayback();
    } else {
      void startPlayback();
    }
  }, [isPlaying, pausePlayback, startPlayback]);

  const seekTo = useCallback(
    (targetSec: number) => {
      const clamped = Math.max(0, Math.min(effectiveDurationRef.current, targetSec));
      setNextUpCountdown(null);
      currentTimeRef.current = clamped;
      setCurrentTime(clamped);
      lastSpokenSceneRef.current = null;
      const audio = audioRef.current;
      if (audio && !audioFailedRef.current) {
        try {
          audio.currentTime = clamped;
        } catch {
          // Safe before metadata loads
        }
      }
      reportWatchedIfNeeded(clamped);
    },
    [reportWatchedIfNeeded],
  );

  const seekRelative = useCallback(
    (deltaSec: number) => {
      seekTo(currentTimeRef.current + deltaSec);
    },
    [seekTo],
  );

  const fs = useEltisFullscreen(stageCardRef);
  const fsm = useEltisVideoControlsFsm({
    isPlaying,
    isFullscreen: fs.isFullscreen,
    isScrubbing,
    menuOpen: speedMenuOpen,
    upNextVisible: nextUpCountdown !== null,
    onTogglePlay: togglePlay,
    onSeekRelative: seekRelative,
    onToggleFullscreen: () => void fs.toggleFullscreen(),
  });

  // Sync mute & playbackRate to Web Audio GainNode and HTMLAudioElement
  useEffect(() => {
    const audio = audioRef.current;
    const ctx = audioCtxRef.current;
    const mix = mixGainRef.current;
    if (ctx && mix) {
      mix.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.012);
    } else if (audio) {
      audio.volume = muted ? 0 : 1;
    }
    if (audio) {
      audio.muted = muted;
      audio.playbackRate = speed;
    }
  }, [muted, speed]);

  // Subtle Web Audio cue when advancing scenes while playing & unmuted
  useEffect(() => {
    if (!isPlaying) {
      lastCueSceneIdRef.current = scene.id;
      return;
    }
    if (lastCueSceneIdRef.current && lastCueSceneIdRef.current !== scene.id) {
      playTransitionCue(getSceneTransitionSound(scene.id));
    }
    lastCueSceneIdRef.current = scene.id;
  }, [isPlaying, playTransitionCue, scene.id]);

  // Auto-play on next-episode advance (gracefully falls back to paused state if iOS blocks)
  useEffect(() => {
    if (!autoPlay || didAutoPlayRef.current) return;
    const timer = window.setTimeout(() => {
      if (didAutoPlayRef.current) return;
      didAutoPlayRef.current = true;
      void startPlayback();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [autoPlay, startPlayback]);

  // Zero-idle-CPU rAF loop (runs ONLY while isPlaying) with EMA + 85ms syllable hold
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.08, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      let rawScaled = 0;

      if (syntheticMode || !audioRef.current || audioFailedRef.current) {
        const next = currentTimeRef.current + dt * speed;
        if (next >= effectiveDurationRef.current) {
          currentTimeRef.current = effectiveDurationRef.current;
          handleEpisodeEnded();
          return;
        }
        currentTimeRef.current = next;
        setCurrentTime(next);
        reportWatchedIfNeeded(next);

        const wave = Math.abs(Math.sin(next * 8.4) * Math.cos(next * 3.1));
        const activeSyllable = Math.sin(next * 2.3) > -0.74;
        const simRaw = activeSyllable ? Math.min(1, 0.16 + wave * 0.72) : 0.04;
        rawScaled = mutedRef.current ? Math.min(0.18, simRaw * 0.4) : simRaw;
      } else {
        const audio = audioRef.current;
        if (!audio.paused) {
          const pos = audio.currentTime || 0;
          currentTimeRef.current = pos;
          setCurrentTime(pos);
          reportWatchedIfNeeded(pos);

          const analyser = analyserRef.current;
          const buf = dataArrayRef.current;
          let rms = 0;
          if (analyser && buf && !mutedRef.current) {
            analyser.getByteTimeDomainData(buf);
            let sumSq = 0;
            for (let i = 0; i < buf.length; i += 1) {
              const norm = (buf[i] - 128) / 128;
              sumSq += norm * norm;
            }
            rms = Math.sqrt(sumSq / buf.length);
          } else {
            rms =
              0.05 +
              Math.abs(Math.sin(now * 0.011)) * 0.12 +
              Math.abs(Math.sin(now * 0.019)) * 0.06;
          }
          rawScaled = mutedRef.current ? Math.min(0.16, rms * 1.2) : Math.min(1, rms * 3.4);
        }
      }

      // EMA smoothing (0.72 * prev + 0.28 * raw) + 85ms syllable hold
      smoothEnergyRef.current = smoothEnergyRef.current * 0.72 + rawScaled * 0.28;
      const smoothed = smoothEnergyRef.current;
      setEnergy(smoothed);

      const nextMouth = classifySmoothedMouth(smoothed);
      if (
        nextMouth !== currentMouthRef.current &&
        now - lastMouthSwitchRef.current >= SYLLABLE_HOLD_MS
      ) {
        currentMouthRef.current = nextMouth;
        lastMouthSwitchRef.current = now;
        setMouth(nextMouth);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [handleEpisodeEnded, isPlaying, reportWatchedIfNeeded, speed, syntheticMode]);

  // End-of-episode 5s auto-advance countdown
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

  // Dismiss speed popover on outside tap or Escape
  useEffect(() => {
    if (!speedMenuOpen) return;
    const dismiss = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== "Escape") return;
      if (
        !(event instanceof KeyboardEvent) &&
        event.target instanceof Node &&
        speedMenuRef.current?.contains(event.target)
      ) {
        return;
      }
      if (event instanceof KeyboardEvent) {
        event.preventDefault();
        event.stopPropagation();
        speedMenuRef.current?.querySelector("button")?.focus();
      }
      setSpeedMenuOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", dismiss, true);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", dismiss, true);
    };
  }, [speedMenuOpen]);

  // Unified keyboard shortcuts: Space/K, ArrowLeft/J, ArrowRight/L, M, C, F, 0-9, Escape
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && fs.isFullscreen) {
        event.preventDefault();
        void fs.exitFullscreen();
        return;
      }
      if (document.querySelector("dialog[open]")) return;

      const target = event.target instanceof Element ? event.target : null;
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        target?.closest("input, textarea, select, [contenteditable], [role=dialog]")
      ) {
        return;
      }

      if (event.code === "Space" || event.key === "k" || event.key === "K") {
        if (event.code === "Space" && target?.closest("button, a")) return;
        event.preventDefault();
        fsm.revealControls();
        if (!event.repeat) togglePlay();
      } else if (event.key === "ArrowLeft" || event.key === "j" || event.key === "J") {
        event.preventDefault();
        fsm.revealControls();
        seekRelative(-10);
        fsm.triggerSeekFeedback("left", -10);
      } else if (event.key === "ArrowRight" || event.key === "l" || event.key === "L") {
        event.preventDefault();
        fsm.revealControls();
        seekRelative(10);
        fsm.triggerSeekFeedback("right", 10);
      } else if (event.key === "m" || event.key === "M") {
        event.preventDefault();
        fsm.revealControls();
        onToggleMuted();
      } else if (event.key === "c" || event.key === "C") {
        event.preventDefault();
        fsm.revealControls();
        onToggleCaptions();
      } else if (event.key === "f" || event.key === "F") {
        event.preventDefault();
        if (!event.repeat) void fs.toggleFullscreen();
      } else if (/^[0-9]$/.test(event.key)) {
        event.preventDefault();
        fsm.revealControls();
        seekTo((Number(event.key) / 10) * effectiveDurationRef.current);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fs, fsm, onToggleCaptions, onToggleMuted, seekRelative, seekTo, togglePlay]);

  // Release audio session and Web Audio context on unmount
  useEffect(() => {
    const owner = audioSessionOwnerRef.current;
    return () => {
      releaseAudioSession(owner);
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => undefined);
        audioCtxRef.current = null;
        sourceNodeRef.current = null;
        analyserRef.current = null;
        mixGainRef.current = null;
      }
    };
  }, []);

  // Scrubber preview helpers
  const updateScrubPreview = useCallback(
    (clientX: number, isTouch: boolean) => {
      const el = timelineRef.current;
      if (!el || effectiveDuration <= 0) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = clamp01((clientX - rect.left) / rect.width);
      const time = ratio * effectiveDuration;
      const { scene: previewScene, sceneIndex: previewIdx } = getEpisodeSceneAtTime(
        episode,
        time,
      );
      setScrubPreview({
        ratio,
        time,
        sceneIndex: previewIdx,
        label: previewScene.label,
        isTouch,
      });
    },
    [effectiveDuration, episode],
  );

  const finishScrubbing = useCallback(() => {
    if (!scrubbingRef.current) return;
    scrubbingRef.current = false;
    setIsScrubbing(false);
    setScrubPreview(null);
  }, []);

  const handleAudioPlay = useCallback(() => {
    claimAudioSession(audioSessionOwnerRef.current, () => pausePlaybackRef.current());
    setIsPlaying(true);
  }, []);

  const handleAudioPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audio.ended || syntheticMode) return;
    releaseAudioSession(audioSessionOwnerRef.current);
    setIsPlaying((prev) => (prev ? false : prev));
    resetLipSync();
  }, [resetLipSync, syntheticMode]);

  const showCenterButton = (fsm.controlsVisible || !isPlaying) && nextUpCountdown === null;
  const controlsOverlayVisible = fsm.controlsVisible || !isPlaying;

  return (
    <div
      className={styles.playerColumn}
      style={{ "--player-accent": episode.accent } as React.CSSProperties}
    >
      {episode.demoVideo && (
        <div
          className={styles.stageModeBar}
          role="tablist"
          aria-label={localizeAttribute("Modo visual da videoaula")}
        >
          <button
            type="button"
            role="tab"
            aria-selected={stageViewMode === "blend"}
            className={
              stageViewMode === "blend"
                ? `${styles.stageModeBtn} ${styles.stageModeBtnActive}`
                : styles.stageModeBtn
            }
            onClick={() => setStageViewMode("blend")}
          >
            <Layers size={14} aria-hidden="true" />
            <span>{t("Cinema + Quadro")}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={stageViewMode === "demo"}
            className={
              stageViewMode === "demo"
                ? `${styles.stageModeBtn} ${styles.stageModeBtnActive}`
                : styles.stageModeBtn
            }
            onClick={() => {
              pausePlaybackRef.current();
              setStageViewMode("demo");
            }}
          >
            <Film size={14} aria-hidden="true" />
            <span>{t("Cena Demonstrativa")}</span>
          </button>
        </div>
      )}

      {stageViewMode === "demo" && episode.demoVideo ? (
        <div className={styles.demoFocusWrap}>
          {episode.demoVideo.available ? (
            <video
              controls
              playsInline
              preload="metadata"
              poster={episode.demoVideo.referenceImage}
              src={episode.demoVideo.videoSrc}
              className={styles.demoFocusVideo}
            />
          ) : (
            <div className={styles.demoStoryboardStage}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={episode.demoVideo.referenceImage}
                alt=""
                aria-hidden="true"
                className={`${styles.illustrationImg} ${styles.illustrationPlaying}`}
              />
              <div className={styles.stageScrim} aria-hidden="true" />
              <div className={styles.demoStoryboardContent}>
                <span className={styles.demoStoryboardEyebrow}>
                  {t("Roteiro visual da aula · 10s (16:9)")}
                </span>
                <h3>{episode.demoVideo.titlePt}</h3>
                <p>{episode.demoVideo.sceneHookPt}</p>
                <div className={styles.demoBeatGrid}>
                  {episode.demoVideo.beats.map((beat) => (
                    <div key={beat.range} className={styles.demoBeatCard}>
                      <strong>{beat.range}</strong>
                      <span>{beat.visualPt}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          <div className={styles.demoFocusFooter}>
            <div>
              <strong>{episode.demoVideo.titlePt}</strong>
              <p>{episode.demoVideo.pedagogicalFocusPt}</p>
            </div>
            <button
              type="button"
              className="secondary-button"
              onClick={() => setStageViewMode("blend")}
            >
              <Layers size={15} aria-hidden="true" />
              {t("Voltar para Cinema + Quadro")}
            </button>
          </div>
        </div>
      ) : (
      <div
        ref={stageCardRef}
        className={styles.stageCard}
        data-fullscreen={fs.isFullscreen ? "true" : undefined}
        data-expanded={fs.isCssFullscreen ? "true" : "false"}
        data-idle-cursor={fsm.idleCursor ? "true" : undefined}
      >
        <audio
          ref={audioRef}
          src={episode.audioSrc}
          preload="metadata"
          playsInline
          onLoadedMetadata={(e) => {
            const dur = e.currentTarget.duration;
            if (Number.isFinite(dur) && dur > 1) setAudioDuration(dur);
          }}
          onPlay={handleAudioPlay}
          onPause={handleAudioPause}
          onError={() => {
            audioFailedRef.current = true;
            if (isPlaying) {
              setSyntheticMode(true);
            }
          }}
          onEnded={handleEpisodeEnded}
        />

        <div
          className={styles.stageViewport}
          data-video-stage="true"
          data-active-episode={episode.id}
          data-active-scene={scene.id}
        >
          <EltisVideoCanvas
            episode={episode}
            sceneIndex={activeSceneIndex}
            sceneProgress={sceneProgress}
            sceneSeconds={sceneElapsedSec}
            isPlaying={isPlaying}
            speed={speed}
            audioEnergy={energy}
          />

          <PinkyLipSyncMascot
            mouth={mouth}
            energy={energy}
            isPlaying={isPlaying}
            accent={episode.accent}
          />

          {/* YouTube-Grade Gesture Surface (Touch & Mouse FSM) */}
          {nextUpCountdown === null && (
            <div
              className={styles.gestureLayer}
              data-stage-gesture-layer="true"
              onPointerDownCapture={() => {
                pressedCenterRef.current = false;
              }}
              onPointerDown={(event) => {
                const target = event.target as HTMLElement;
                if (
                  event.pointerType !== "mouse" &&
                  !target.closest("button, input, a, [data-no-stage-tap]")
                ) {
                  try {
                    event.currentTarget.setPointerCapture(event.pointerId);
                  } catch {
                    // Ignore capture errors in synthetic tests
                  }
                }
              }}
              onPointerMove={fsm.handleStagePointerMove}
              onPointerUp={fsm.handleStagePointerUp}
            >
              {/* Centered Play / Pause Button with Ghost-Click Guard */}
              <div
                className={
                  showCenterButton
                    ? `${styles.centerPlayWrap} ${styles.centerPlayWrapVisible}`
                    : styles.centerPlayWrap
                }
              >
                <button
                  type="button"
                  data-center-play-btn="true"
                  data-no-stage-tap="true"
                  disabled={!showCenterButton}
                  aria-label={localizeAttribute(
                    isPlaying ? "Pausar videoaula" : "Reproduzir videoaula",
                  )}
                  onPointerDown={() => {
                    pressedCenterRef.current = true;
                  }}
                  onPointerCancel={() => {
                    pressedCenterRef.current = false;
                  }}
                  onClick={(event) => {
                    event.stopPropagation();
                    const startedOnButton = pressedCenterRef.current;
                    pressedCenterRef.current = false;
                    // Guard against mobile ghost-clicks when a surface tap just revealed this button
                    if (event.detail > 0 && !startedOnButton) return;
                    togglePlay();
                    fsm.revealControls();
                  }}
                  style={isPlaying ? undefined : { backgroundColor: episode.accent }}
                  className={[
                    styles.centerPlayBtn,
                    isPlaying ? styles.centerPlayBtnPlaying : "",
                    !showCenterButton ? styles.centerPlayBtnHidden : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {isPlaying ? (
                    <Pause size={24} fill="currentColor" aria-hidden="true" />
                  ) : (
                    <Play
                      size={24}
                      fill="currentColor"
                      className={styles.centerPlayIconShift}
                      aria-hidden="true"
                    />
                  )}
                </button>
              </div>

              {/* Accumulating Double-Tap ±10s Visual Ripple */}
              {fsm.seekFeedback && (
                <div
                  key={fsm.seekFeedback.seq}
                  data-seek-feedback={fsm.seekFeedback.side}
                  className={`${styles.seekRipple} ${
                    fsm.seekFeedback.side === "left"
                      ? styles.seekRippleLeft
                      : styles.seekRippleRight
                  }`}
                >
                  <div className={styles.seekRipplePill}>
                    {fsm.seekFeedback.side === "left" ? (
                      <RotateCcw size={18} aria-hidden="true" />
                    ) : (
                      <RotateCw size={18} aria-hidden="true" />
                    )}
                    <span>
                      {fsm.seekFeedback.deltaSec > 0
                        ? `+${fsm.seekFeedback.deltaSec}s`
                        : `${fsm.seekFeedback.deltaSec}s`}
                    </span>
                  </div>
                </div>
              )}

              {/* iOS Safari Portrait Rotate-to-Landscape Toast */}
              {fs.isFullscreen && fs.showRotateHint && (
                <div
                  className={styles.rotateToast}
                  data-rotate-hint="true"
                  data-no-stage-tap="true"
                  role="status"
                >
                  <Smartphone size={15} className={styles.rotateToastIcon} aria-hidden="true" />
                  <span>{t("Gire o celular para tela cheia em paisagem")}</span>
                  <button
                    type="button"
                    className={styles.rotateToastClose}
                    onClick={(event) => {
                      event.stopPropagation();
                      fs.dismissRotateHint();
                    }}
                    aria-label={localizeAttribute("Dispensar aviso de rotação")}
                  >
                    <X size={13} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Auto-Advance Next Episode Overlay */}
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

        {/* Captions Dock: strictly BELOW stage in inline mode; floats & auto-hides in fullscreen */}
        {captionsOn && (
          <div
            className={styles.captionDock}
            data-video-caption-dock="true"
            data-visible={controlsOverlayVisible ? "true" : undefined}
            lang={getSupportLocale()}
          >
            <span
              className={styles.captionDockTag}
              aria-hidden="true"
              style={{ color: episode.accent }}
            >
              {scene.label}
            </span>
            <p className={styles.captionDockText}>{supportT(scene.subtitle)}</p>
          </div>
        )}

        {/* Transport Bar: Continuous Scrubber, Chapter Pills, & Single-Row Controls */}
        <div
          className={styles.transport}
          data-video-controls="true"
          data-visible={controlsOverlayVisible ? "true" : undefined}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") fsm.setHoveringControls(true);
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") fsm.setHoveringControls(false);
          }}
          onPointerDown={() => fsm.revealControls()}
        >
          {/* Continuous Range Scrubber layered over proportional segmented chapter track */}
          <div
            ref={timelineRef}
            className={styles.timeline}
            onPointerMove={(event) => {
              updateScrubPreview(event.clientX, event.pointerType !== "mouse");
              fsm.revealControls();
            }}
            onPointerLeave={() => {
              if (!scrubbingRef.current) setScrubPreview(null);
            }}
          >
            {scrubPreview && (
              <div
                className={styles.scrubTooltip}
                data-scrub-tooltip="true"
                data-touch={scrubPreview.isTouch ? "true" : undefined}
                style={{
                  left: `${Math.min(82, Math.max(18, scrubPreview.ratio * 100))}%`,
                }}
              >
                <span className={styles.scrubTooltipTime} style={{ color: episode.accent }}>
                  {formatClock(scrubPreview.time)}
                </span>
                <span aria-hidden="true">·</span>
                <span className={styles.scrubTooltipLabel}>
                  {formatChapterLabel(scrubPreview.label, scrubPreview.sceneIndex)}
                </span>
              </div>
            )}

            <div className={styles.track} aria-hidden="true">
              {episode.scenes.map((sc, idx) => {
                const span = Math.max(0.2, sc.endSec - sc.startSec);
                const widthPct = (span / Math.max(0.2, effectiveDuration)) * 100;
                const playedInSeg = clamp01((currentTime - sc.startSec) / span) * 100;
                const hoverInSeg = scrubPreview
                  ? clamp01((scrubPreview.time - sc.startSec) / span) * 100
                  : 0;
                return (
                  <span
                    key={sc.id}
                    className={styles.segment}
                    data-hovered={scrubPreview?.sceneIndex === idx ? "true" : undefined}
                    style={{ width: `${widthPct}%` }}
                  >
                    {hoverInSeg > 0 && (
                      <span className={styles.segmentHover} style={{ width: `${hoverInSeg}%` }} />
                    )}
                    <span
                      className={styles.segmentPlayed}
                      style={{ width: `${playedInSeg}%` }}
                    />
                  </span>
                );
              })}
            </div>

            <input
              type="range"
              min={0}
              max={1000}
              value={Math.round(progress * 1000)}
              className={styles.scrubber}
              aria-label={localizeAttribute("Linha do tempo da aula")}
              aria-valuetext={`${formatClock(currentTime)} de ${formatClock(effectiveDuration)}`}
              onPointerDown={(event) => {
                try {
                  event.currentTarget.setPointerCapture(event.pointerId);
                } catch {
                  // Ignore capture errors in synthetic tests
                }
                scrubbingRef.current = true;
                setIsScrubbing(true);
                updateScrubPreview(event.clientX, event.pointerType !== "mouse");
                fsm.revealControls();
              }}
              onPointerUp={() => {
                finishScrubbing();
                fsm.revealControls();
              }}
              onPointerCancel={finishScrubbing}
              onLostPointerCapture={finishScrubbing}
              onClick={(event) => event.stopPropagation()}
              onChange={(event) => {
                seekTo((Number(event.target.value) / 1000) * effectiveDuration);
                fsm.revealControls();
              }}
            />
          </div>

          {/* Mobile-only clean 1-line clock + chapter counter (keeps buttons on 1 crisp row!) */}
          <div className={styles.mobileMetaRow} aria-hidden="true">
            <span>
              {formatClock(currentTime)} / {formatClock(effectiveDuration)}
            </span>
            <span className={styles.mobileSceneTag}>
              {activeSceneIndex + 1}/{episode.scenes.length} · {scene.label}
            </span>
          </div>

          {/* Main Ergonomic Controls Row (>= 40px tap targets, zero wrapping) */}
          <div className={styles.controlsRow}>
            <div className={styles.controlGroup}>
              <button
                type="button"
                className={`${styles.iconBtn} ${styles.playBtn}`}
                onClick={() => {
                  togglePlay();
                  fsm.revealControls();
                }}
                aria-label={localizeAttribute(isPlaying ? "Pausar aula" : "Reproduzir aula")}
              >
                {isPlaying ? (
                  <>
                    <Pause size={16} fill="currentColor" aria-hidden="true" />
                    <span className={styles.playBtnLabel}>{t("Pausar")}</span>
                  </>
                ) : (
                  <>
                    <Play size={16} fill="currentColor" aria-hidden="true" />
                    <span className={styles.playBtnLabel}>{t("Assistir")}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                className={`${styles.iconBtn} ${styles.seekStepBtn}`}
                onClick={() => {
                  seekRelative(-10);
                  fsm.triggerSeekFeedback("left", -10);
                  fsm.revealControls();
                }}
                title="Retroceder 10 segundos (J ou ←)"
                aria-label={localizeAttribute("Retroceder 10 segundos")}
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span className={styles.seekStepText}>10s</span>
              </button>

              <button
                type="button"
                className={`${styles.iconBtn} ${styles.seekStepBtn}`}
                onClick={() => {
                  seekRelative(10);
                  fsm.triggerSeekFeedback("right", 10);
                  fsm.revealControls();
                }}
                title="Avançar 10 segundos (L ou →)"
                aria-label={localizeAttribute("Avançar 10 segundos")}
              >
                <RotateCw size={14} aria-hidden="true" />
                <span className={styles.seekStepText}>10s</span>
              </button>

              <span className={styles.timeReadoutDesktop}>
                {formatClock(currentTime)} / {formatClock(effectiveDuration)}
              </span>
            </div>

            <div className={styles.controlGroup}>
              {/* Speed Popover Menu (0.75× / 1× / 1.15× / 1.25× / 1.5×) */}
              <div ref={speedMenuRef} className={styles.speedMenuWrap}>
                <button
                  type="button"
                  className={`${styles.iconBtn} ${styles.speedBtn}`}
                  aria-expanded={speedMenuOpen}
                  aria-haspopup="menu"
                  aria-label={localizeAttribute(`Velocidade da aula: ${speed}x`)}
                  onClick={() => {
                    setSpeedMenuOpen((open) => !open);
                    fsm.revealControls();
                  }}
                >
                  {speed}×
                </button>
                {speedMenuOpen && (
                  <div className={styles.speedPopover} role="menu">
                    {SPEED_OPTIONS.map((rate) => {
                      const active = speed === rate;
                      return (
                        <button
                          key={rate}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          className={
                            active
                              ? `${styles.speedOption} ${styles.speedOptionActive}`
                              : styles.speedOption
                          }
                          onClick={() => {
                            onSelectSpeed(rate);
                            setSpeedMenuOpen(false);
                            fsm.revealControls();
                          }}
                        >
                          <span>{rate}×</span>
                          {active && <Check size={13} aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="button"
                className={muted ? `${styles.iconBtn} ${styles.iconBtnActive}` : styles.iconBtn}
                aria-pressed={muted}
                title={muted ? "Ativar som (M)" : "Silenciar (M)"}
                onClick={() => {
                  onToggleMuted();
                  fsm.revealControls();
                }}
                aria-label={localizeAttribute(
                  muted ? "Ativar som da aula" : "Silenciar som da aula",
                )}
              >
                {muted ? (
                  <VolumeX size={16} aria-hidden="true" />
                ) : (
                  <Volume2 size={16} aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                className={
                  captionsOn ? `${styles.iconBtn} ${styles.iconBtnActive}` : styles.iconBtn
                }
                aria-pressed={captionsOn}
                title={captionsOn ? "Ocultar legendas (C)" : "Mostrar legendas (C)"}
                onClick={() => {
                  onToggleCaptions();
                  fsm.revealControls();
                }}
                aria-label={localizeAttribute("Alternar legendas da aula")}
              >
                <Captions size={16} aria-hidden="true" />
              </button>

              <button
                type="button"
                className={styles.iconBtn}
                title={fs.isFullscreen ? "Sair da tela cheia (F)" : "Tela cheia (F)"}
                onClick={() => {
                  void fs.toggleFullscreen();
                  fsm.revealControls();
                }}
                aria-label={localizeAttribute(
                  fs.isFullscreen ? "Sair da tela cheia" : "Tela cheia",
                )}
              >
                {fs.isFullscreen ? (
                  <Minimize2 size={16} aria-hidden="true" />
                ) : (
                  <Maximize2 size={16} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Horizontal Scrollable Chapter Jump Pills (hidden in fullscreen) */}
          <div
            className={styles.chapters}
            role="group"
            aria-label={localizeAttribute("Capítulos da aula")}
          >
            {episode.scenes.map((sc, idx) => {
              const isCurrent = idx === activeSceneIndex;
              return (
                <button
                  key={sc.id}
                  type="button"
                  data-active={isCurrent ? "true" : undefined}
                  className={
                    isCurrent
                      ? `${styles.chapterPill} ${styles.chapterPillActive}`
                      : styles.chapterPill
                  }
                  aria-label={localizeAttribute(`Ir para cena ${idx + 1}: ${sc.label}`)}
                  onClick={() => {
                    seekTo(sc.startSec + 0.05);
                    fsm.revealControls();
                  }}
                >
                  {formatChapterLabel(sc.label, idx)}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      )}

      <section
        className={styles.actionStrip}
        aria-label={localizeAttribute("Ação recomendada desta aula")}
      >
        <div className={styles.actionStripCopy}>
          <h2>{episode.title}</h2>
          <p lang={getSupportLocale()}>{supportT(episode.takeaway)}</p>
        </div>
        <div className={styles.actionStripBtns}>
          {hasDualCtas ? (
            <>
              <button
                type="button"
                className="primary-button"
                onClick={() =>
                  onLaunchCta({
                    label: `Praticar fácil · ${episode.title}`,
                    kind: "launch",
                    request: {
                      labelPt: `Fácil · ${episode.title}`,
                      levelMode: "easy",
                      questionIds: episode.guidedQuestionIds,
                      topicId: episode.studyTopicId,
                      videoEpisodeId: episode.id,
                    },
                  })
                }
              >
                <Sparkles size={15} aria-hidden="true" />
                {t("1. Praticar no nível fácil")}
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() =>
                  onLaunchCta({
                    label: `Modelo ELTiS · ${episode.title}`,
                    kind: "launch",
                    request: {
                      labelPt: `ELTiS · ${episode.title}`,
                      levelMode: "exam",
                      questionIds: episode.eltisQuestionIds,
                      topicId: episode.studyTopicId,
                      videoEpisodeId: episode.id,
                    },
                  })
                }
              >
                <Target size={15} aria-hidden="true" />
                {t("2. Fazer questões modelo ELTiS deste tema")}
              </button>
              {showLegacyExamCta && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => onLaunchCta(episode.practiceCta)}
                >
                  {t(episode.practiceCta.label)} <ArrowRight size={15} aria-hidden="true" />
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              className="primary-button"
              onClick={() => onLaunchCta(episode.practiceCta)}
            >
              {t(episode.practiceCta.label)} <ArrowRight size={16} aria-hidden="true" />
            </button>
          )}
          {onOpenStudyTopic && episode.studyTopicId && (
            <button
              type="button"
              className="secondary-button"
              onClick={() => onOpenStudyTopic(episode.studyTopicId!)}
            >
              <BookOpen size={15} aria-hidden="true" />
              {t("Ver resumo da aula")}
            </button>
          )}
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

      {episode.demoVideo && stageViewMode === "blend" && (
        <section
          className={styles.demoCompanionCard}
          aria-label={localizeAttribute("Cena demonstrativa desta aula")}
        >
          <div className={styles.demoCompanionCopy}>
            <span className={styles.demoCompanionEyebrow}>
              <Film size={13} aria-hidden="true" />
              {t("Cena demonstrativa na prática")}
            </span>
            <strong>{episode.demoVideo.titlePt}</strong>
            <p>{episode.demoVideo.sceneHookPt}</p>
          </div>
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              pausePlaybackRef.current();
              setStageViewMode("demo");
            }}
          >
            <Film size={15} aria-hidden="true" />
            {t("Ver cena demonstrativa")}
          </button>
        </section>
      )}
    </div>
  );
}

export type EltisVideoPlayerProps = {
  watchedVideoIds?: string[];
  watchedIds?: string[];
  onMarkWatched: (episodeId: string) => void;
  onLaunchDrill?: (preset: DrillPreset) => void;
  onStartExam?: (mode: "sprint-24" | "full-50") => void;
  onStartPractice?: (cta: EltisVideoPracticeCta) => void;
  onAskProfessor: (prompt: string, contextOverride?: EltisAskProfessorOverride) => void;
  activeEpisodeId?: string | null;
  initialEpisodeId?: string | null;
  initialTrack?: EltisVideoTrack;
  onActiveStudyContextChange?: (ctx: EltisActiveStudyContext | null) => void;
  onOpenStudyTopic?: (topicId: string) => void;
  onOpenSparkyLesson?: (lesson: Lesson) => void;
};

function resolveInitialSelection(
  requestedEpisodeId?: string | null,
  requestedTrack?: EltisVideoTrack,
): { track: EltisVideoTrack; episodeId: string } {
  if (requestedEpisodeId) {
    const found = getEpisodeById(requestedEpisodeId);
    if (found) {
      return {
        track: found.track ?? "exam_strategy",
        episodeId: found.id,
      };
    }
  }
  const track: EltisVideoTrack = requestedTrack ?? "english_foundations";
  const trackEpisodes = getEpisodesByTrack(track);
  const first = trackEpisodes[0] ?? ELTIS_VIDEO_EPISODES[0];
  return { track, episodeId: first.id };
}

export function EltisVideoPlayer({
  watchedVideoIds,
  watchedIds,
  onMarkWatched,
  onLaunchDrill,
  onStartExam,
  onStartPractice,
  onAskProfessor,
  activeEpisodeId,
  initialEpisodeId,
  initialTrack,
  onActiveStudyContextChange,
  onOpenStudyTopic,
}: EltisVideoPlayerProps) {
  const requestedEpisodeId = activeEpisodeId ?? initialEpisodeId ?? null;
  const initialSelection = resolveInitialSelection(requestedEpisodeId, initialTrack);

  const [prevRequestedEpisodeId, setPrevRequestedEpisodeId] = useState<string | null>(
    requestedEpisodeId,
  );
  const [prevInitialTrack, setPrevInitialTrack] = useState<EltisVideoTrack | undefined>(
    initialTrack,
  );
  const [activeTrack, setActiveTrack] = useState<EltisVideoTrack>(initialSelection.track);
  const [activeId, setActiveId] = useState<string>(initialSelection.episodeId);
  const [autoPlayNext, setAutoPlayNext] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [muted, setMuted] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [brokenThumbs, setBrokenThumbs] = useState<Record<string, boolean>>({});

  // Sync external episode navigation (e.g. jump from Study Topic or Dashboard)
  if (requestedEpisodeId !== prevRequestedEpisodeId) {
    setPrevRequestedEpisodeId(requestedEpisodeId);
    if (requestedEpisodeId) {
      const found = getEpisodeById(requestedEpisodeId);
      if (found) {
        setActiveTrack(found.track ?? "exam_strategy");
        setActiveId(found.id);
        setAutoPlayNext(false);
      }
    }
  }

  // Sync external track switch when no specific episode overrides it
  if (initialTrack !== prevInitialTrack) {
    setPrevInitialTrack(initialTrack);
    if (initialTrack && !requestedEpisodeId) {
      setActiveTrack(initialTrack);
      const list = getEpisodesByTrack(initialTrack);
      if (list[0]) {
        setActiveId(list[0].id);
        setAutoPlayNext(false);
      }
    }
  }

  const trackEpisodes = useMemo(() => getEpisodesByTrack(activeTrack), [activeTrack]);
  const activeEpisode = useMemo(() => {
    const inAll = getEpisodeById(activeId);
    if (inAll && (inAll.track ?? "exam_strategy") === activeTrack) return inAll;
    return trackEpisodes[0] ?? ELTIS_VIDEO_EPISODES[0];
  }, [activeId, activeTrack, trackEpisodes]);

  const activeTrackIdx = Math.max(
    0,
    trackEpisodes.findIndex((ep) => ep.id === activeEpisode.id),
  );
  const nextEpisode = trackEpisodes[activeTrackIdx + 1] ?? null;

  const watchedSet = useMemo(
    () => new Set(watchedVideoIds ?? watchedIds ?? []),
    [watchedVideoIds, watchedIds],
  );
  const watchedInTrack = trackEpisodes.filter((ep) => watchedSet.has(ep.id)).length;

  const trackCounts = useMemo(
    () => ({
      english_foundations: getEpisodesByTrack("english_foundations").length,
      exam_strategy: getEpisodesByTrack("exam_strategy").length,
    }),
    [],
  );

  // Report live study context to Shell / Professora Pinky whenever active episode changes
  useEffect(() => {
    onActiveStudyContextChange?.({
      kind: "video",
      id: activeEpisode.id,
      title: activeEpisode.title,
      summaryPt: activeEpisode.summary,
      keyPoints: activeEpisode.scenes.map((s) => `${s.label}: ${s.subtitle}`),
      grammarTopicId: activeEpisode.grammarTopicId,
      studyTopicId: activeEpisode.studyTopicId,
    });
  }, [activeEpisode, onActiveStudyContextChange]);

  const handleSelectTrack = useCallback((nextTrack: EltisVideoTrack) => {
    setActiveTrack(nextTrack);
    setAutoPlayNext(false);
    const list = getEpisodesByTrack(nextTrack);
    if (list[0]) {
      setActiveId(list[0].id);
    }
  }, []);

  const handleSelectEpisode = useCallback((episodeId: string, autoplay = false) => {
    const found = getEpisodeById(episodeId);
    if (found) {
      setActiveTrack(found.track ?? "exam_strategy");
    }
    setAutoPlayNext(autoplay);
    setActiveId(episodeId);
  }, []);

  const handleLaunchCta = useCallback(
    (cta: EltisVideoPracticeCta) => {
      if (onStartPractice) {
        onStartPractice(cta);
        return;
      }
      if (cta.kind === "optimal") {
        onLaunchDrill?.({ kind: "optimal" });
      } else if (cta.kind === "axis") {
        onLaunchDrill?.({ kind: "axis", axis: cta.axis, levelMode: cta.levelMode });
      } else if (cta.kind === "topic") {
        onLaunchDrill?.({ kind: "topic", topicId: cta.topicId, levelMode: cta.levelMode });
      } else if (cta.kind === "launch") {
        onLaunchDrill?.({ kind: "launch", request: cta.request });
      } else if (cta.kind === "exam") {
        onStartExam?.(cta.examMode);
      }
    },
    [onLaunchDrill, onStartExam, onStartPractice],
  );

  const handleAskAboutEpisode = useCallback(
    (episode: EltisVideoEpisode) => {
      onAskProfessor(
        `Acabei de ver a aula "${episode.title}". Pode me dar um exemplo prático e dizer qual armadilha evitar?`,
        {
          source: "lesson",
          activityLabel: `Videoaula: ${episode.title}`,
        },
      );
    },
    [onAskProfessor],
  );

  return (
    <div
      className={styles.lessonsRoot}
      data-eltis-lessons-view="true"
      data-video-track={activeTrack}
    >
      <header className={styles.lessonsHeader}>
        <div>
          <p className="eyebrow">{t("VIDEOAULAS COM A PROFESSORA PINKY")}</p>
          <h2>
            {activeTrack === "english_foundations"
              ? t("Aulas de Inglês: aprenda antes de praticar")
              : t("Estratégia da Prova ELTiS 2.0")}
          </h2>
        </div>
      </header>

      {/* Top-Accessible Track Tabs: visible immediately above fold on mobile & desktop */}
      <div
        className={styles.trackTabs}
        role="tablist"
        aria-label={localizeAttribute("Trilhas de videoaulas")}
      >
        {VIDEO_TRACKS.map((track) => {
          const isSelected = activeTrack === track.id;
          return (
            <button
              key={track.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              data-video-track-tab={track.id}
              className={
                isSelected
                  ? `${styles.trackTabBtn} ${styles.trackTabBtnActive}`
                  : styles.trackTabBtn
              }
              onClick={() => handleSelectTrack(track.id)}
            >
              <div className={styles.trackTabTop}>
                <strong>{t(track.label)}</strong>
                <span className={styles.trackTabCount}>{trackCounts[track.id]}</span>
              </div>
              <span className={styles.trackTabSub}>{t(track.subtitle)}</span>
            </button>
          );
        })}
      </div>

      <div className={styles.playerLayout}>
        <EltisEpisodeStage
          key={activeEpisode.id}
          episode={activeEpisode}
          nextEpisode={nextEpisode}
          autoPlay={autoPlayNext}
          speed={speed}
          muted={muted}
          captionsOn={captionsOn}
          watched={watchedSet.has(activeEpisode.id)}
          onSelectSpeed={setSpeed}
          onToggleMuted={() => setMuted((m) => !m)}
          onToggleCaptions={() => setCaptionsOn((c) => !c)}
          onMarkWatched={onMarkWatched}
          onSelectEpisode={handleSelectEpisode}
          onLaunchCta={handleLaunchCta}
          onAskAboutEpisode={handleAskAboutEpisode}
          onOpenStudyTopic={onOpenStudyTopic}
        />

        <aside className={styles.playlistPanel} aria-label={localizeAttribute("Lista de aulas")}>
          <div className={styles.playlistTop}>
            <div className={styles.playlistTopRow}>
              <h2>
                {activeTrack === "english_foundations"
                  ? t("Aulas de Inglês")
                  : t("Estratégia da Prova ELTiS 2.0")}
              </h2>
              <span>
                {watchedInTrack}/{trackEpisodes.length} {t("assistidas")}
              </span>
            </div>
            <progress
              max={trackEpisodes.length}
              value={watchedInTrack}
              aria-label={localizeAttribute("Progresso nas aulas em vídeo")}
            />
          </div>

          <ul className={styles.playlistList} role="list">
            {trackEpisodes.map((ep) => {
              const isActive = ep.id === activeEpisode.id;
              const isWatched = watchedSet.has(ep.id);
              const isBroken = Boolean(brokenThumbs[ep.id]);
              return (
                <li key={ep.id}>
                  <button
                    type="button"
                    className={
                      isActive
                        ? `${styles.playlistItem} ${styles.playlistItemActive}`
                        : styles.playlistItem
                    }
                    aria-current={isActive ? "true" : undefined}
                    data-episode-id={ep.id}
                    onClick={() => handleSelectEpisode(ep.id, false)}
                  >
                    <div
                      className={styles.playlistThumbWrap}
                      style={{
                        background: `linear-gradient(135deg, ${ep.accent}55, #1e293b)`,
                      }}
                    >
                      {isBroken ? (
                        <div
                          className={styles.playlistThumbFallback}
                          style={{
                            background: `linear-gradient(135deg, ${ep.accent}d9, #1e1b4b)`,
                          }}
                          aria-hidden="true"
                        >
                          <Play size={13} fill="currentColor" aria-hidden="true" />
                          <span>{ep.number}</span>
                        </div>
                      ) : (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={ep.illustration}
                          alt=""
                          aria-hidden="true"
                          loading="eager"
                          decoding="async"
                          onError={() =>
                            setBrokenThumbs((prev) =>
                              prev[ep.id] ? prev : { ...prev, [ep.id]: true },
                            )
                          }
                        />
                      )}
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

          <p className={styles.shortcutHint}>
            {t("Atalhos: Espaço/K (play) · ←/→ (±10s) · C (legendas) · M (mudo) · F (tela cheia)")}
          </p>
        </aside>
      </div>
    </div>
  );
}
