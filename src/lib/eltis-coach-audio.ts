"use client";

import { claimAudioPlayback, claimAudioSession, releaseAudioPlayback, releaseAudioSession } from "./audio-playback";
import eltisAudioManifest from "./eltis-audio-manifest.json";
import type { EltisCoachItem } from "./eltis-coach-types";
import { getEltisStimulusRate } from "./eltis-voice-policy";

export type EltisAudioStatus = "idle" | "playing" | "paused" | "unavailable";

export type EltisAudioController = {
  stop: () => void;
  pause: () => void;
  resume: () => void;
};

type ManifestAsset = {
  id: string;
  url: string;
  fileSha256?: string;
};

const manifestAssets = (
  (eltisAudioManifest as { assets?: Record<string, ManifestAsset> }).assets ?? {}
) as Record<string, ManifestAsset>;

const prefetchedUrls = new Set<string>();

export function resolveEltisAudioUrl(audioId?: string, cacheBust?: string): string | null {
  if (!audioId) return null;
  const entry = manifestAssets[audioId];
  if (!entry?.url) return null;
  return cacheBust ? `${entry.url}?retry=${encodeURIComponent(cacheBust)}` : entry.url;
}

/**
 * Controlled single-item metadata preload for the upcoming Listening question.
 * Avoids downloading the full audio bank over mobile connections.
 */
export function prefetchEltisStimulus(audioId?: string): void {
  if (typeof window === "undefined" || typeof Audio === "undefined") return;
  const url = resolveEltisAudioUrl(audioId);
  if (!url || prefetchedUrls.has(url)) return;
  // Respect Data Saver when browser exposes Network Information API
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return;
  prefetchedUrls.add(url);
  try {
    const preloadAudio = new Audio();
    preloadAudio.preload = "metadata";
    preloadAudio.src = url;
  } catch {
    // Non-critical prefetch failure
  }
}

/**
 * Plays a pre-generated neural studio ELTiS Listening stimulus.
 * Policy: NEVER silently falls back to browser SpeechSynthesisUtterance.
 * Technical failures are surfaced explicitly so the exam pauses timing,
 * does not consume a play attempt, and never scores a technical failure as a linguistic error.
 */
export function playEltisStimulus(
  item: Pick<EltisCoachItem, "audioId" | "transcript">,
  options: {
    mascot?: "sparky" | "pinky";
    rate?: number;
    cacheBust?: string;
    onStatus: (status: EltisAudioStatus) => void;
    onStarted?: () => void;
    onEnded?: () => void;
    onError?: (message: string, meta?: { technicalFailure: boolean }) => void;
  },
): EltisAudioController {
  const { rate = 1, cacheBust, onStatus, onStarted, onEnded, onError } = options;
  const url = resolveEltisAudioUrl(item.audioId, cacheBust);

  if (!url || typeof Audio === "undefined") {
    onStatus("unavailable");
    onError?.(
      "Áudio de estúdio indisponível para esta questão. O tempo foi pausado e esta falha técnica não prejudica sua nota.",
      { technicalFailure: true },
    );
    return { stop: () => {}, pause: () => {}, resume: () => {} };
  }

  const audio = new Audio(url);
  audio.preload = "auto";
  const effectiveRate = Math.max(
    0.65,
    Math.min(1.25, Number((rate * getEltisStimulusRate(item.audioId)).toFixed(3))),
  );
  if (effectiveRate !== 1) {
    audio.preservesPitch = true;
    audio.playbackRate = effectiveRate;
  }
  let startedNotified = false;
  let stopped = false;
  let stallTimer: ReturnType<typeof setTimeout> | null = null;
  const STALL_TIMEOUT_MS = 8000;

  const clearStallTimer = () => {
    if (stallTimer !== null) {
      clearTimeout(stallTimer);
      stallTimer = null;
    }
  };

  const armStallTimer = () => {
    if (stopped || audio.paused || audio.ended || stallTimer !== null) return;
    stallTimer = setTimeout(() => {
      stallTimer = null;
      if (stopped || audio.paused || audio.ended) return;
      stopped = true;
      audio.onended = null;
      audio.onpause = null;
      audio.onerror = null;
      audio.onstalled = null;
      audio.onwaiting = null;
      audio.onplaying = null;
      audio.ontimeupdate = null;
      audio.pause();
      releaseAudioPlayback(audio);
      onStatus("unavailable");
      onError?.(
        "A reprodução do áudio travou na conexão. Tente novamente — você pode retomar sem perder esta questão.",
        { technicalFailure: true },
      );
    }, STALL_TIMEOUT_MS);
  };

  claimAudioPlayback(audio);

  audio.onplaying = () => clearStallTimer();
  audio.ontimeupdate = () => clearStallTimer();
  audio.onstalled = () => armStallTimer();
  audio.onwaiting = () => armStallTimer();

  audio.onended = () => {
    clearStallTimer();
    releaseAudioPlayback(audio);
    if (!stopped) {
      onStatus("idle");
      onEnded?.();
    }
  };
  audio.onpause = () => {
    clearStallTimer();
    if (!stopped && !audio.ended && audio.currentTime > 0) {
      onStatus("paused");
    }
  };
  audio.onerror = () => {
    clearStallTimer();
    releaseAudioPlayback(audio);
    if (!stopped) {
      onStatus("unavailable");
      onError?.(
        "Não foi possível carregar ou decodificar o áudio de estúdio. Verifique sua conexão e tente novamente — nenhuma tentativa foi consumida.",
        { technicalFailure: true },
      );
    }
  };

  void audio
    .play()
    .then(() => {
      if (stopped) {
        clearStallTimer();
        audio.pause();
        releaseAudioPlayback(audio);
        return;
      }
      if (!startedNotified) {
        startedNotified = true;
        onStarted?.();
      }
      onStatus("playing");
    })
    .catch((err) => {
      clearStallTimer();
      releaseAudioPlayback(audio);
      if (stopped) return;
      const errName = (err as { name?: string })?.name;
      onStatus("unavailable");
      if (errName === "NotAllowedError") {
        onError?.(
          "O navegador bloqueou a reprodução automática. Toque em Ouvir novamente — nenhuma tentativa foi consumida.",
          { technicalFailure: false },
        );
      } else {
        onError?.(
          "Falha técnica ao reproduzir o áudio de estúdio. O tempo foi pausado e nenhuma tentativa foi consumida.",
          { technicalFailure: true },
        );
      }
    });

  return {
    stop: () => {
      stopped = true;
      clearStallTimer();
      audio.onended = null;
      audio.onpause = null;
      audio.onerror = null;
      audio.onstalled = null;
      audio.onwaiting = null;
      audio.onplaying = null;
      audio.ontimeupdate = null;
      audio.pause();
      audio.currentTime = 0;
      releaseAudioPlayback(audio);
      onStatus("idle");
    },
    pause: () => {
      clearStallTimer();
      audio.pause();
      releaseAudioPlayback(audio);
      onStatus("paused");
    },
    resume: () => {
      clearStallTimer();
      claimAudioPlayback(audio);
      void audio
        .play()
        .then(() => onStatus("playing"))
        .catch(() => {
          clearStallTimer();
          releaseAudioPlayback(audio);
          onStatus("unavailable");
          onError?.("Não foi possível retomar o áudio. Tente novamente.", { technicalFailure: true });
        });
    },
  };
}

const MAX_TTS_LRU = 24;
const ttsAudioCache = new Map<string, string>();

async function fetchNeuralTtsUrl(
  text: string,
  mascot: "sparky" | "pinky",
  preset: "question" | "example",
  signal: AbortSignal,
): Promise<string | null> {
  const key = `${preset}:${mascot}:${text}`;
  const cached = ttsAudioCache.get(key);
  if (cached) {
    ttsAudioCache.delete(key);
    ttsAudioCache.set(key, cached);
    return cached;
  }

  const res = await fetch("/api/eltis-tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, lang: "en-US", mascot, modelTier: "fast", preset }),
    signal,
  });

  const contentType = res.headers.get("content-type") ?? "";
  let url: string | null = null;
  if (res.ok && contentType.startsWith("audio/")) {
    const blob = await res.blob();
    if (blob.size > 0) {
      url = URL.createObjectURL(blob);
    }
  } else if (res.ok) {
    const data = (await res.json().catch(() => null)) as {
      fallback?: boolean;
      audioBase64?: string;
      mimeType?: string;
    } | null;
    if (data && !data.fallback && data.audioBase64) {
      url = `data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`;
    }
  }

  if (!url) return null;

  if (ttsAudioCache.size >= MAX_TTS_LRU) {
    const oldestKey = ttsAudioCache.keys().next().value;
    if (oldestKey !== undefined) {
      const evicted = ttsAudioCache.get(oldestKey);
      ttsAudioCache.delete(oldestKey);
      if (evicted && evicted.startsWith("blob:")) {
        try {
          URL.revokeObjectURL(evicted);
        } catch {
          // Ignore revoke errors
        }
      }
    }
  }
  ttsAudioCache.set(key, url);
  return url;
}

/**
 * Optional neural read-aloud for question prompt & choices (uses /api/eltis-tts Flash-Lite neural voice).
 * Never uses robotic browser SpeechSynthesisUtterance.
 */
export function speakQuestionReadAloud(
  prompt: string,
  choices: string[],
  onStatus: (playing: boolean) => void,
  mascot: "sparky" | "pinky" = "pinky",
): () => void {
  if (typeof window === "undefined" || typeof Audio === "undefined") {
    onStatus(false);
    return () => {};
  }

  const owner = {};
  const controller = new AbortController();
  let audio: HTMLAudioElement | null = null;
  let cancelled = false;

  const stop = () => {
    cancelled = true;
    controller.abort();
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio = null;
    }
    releaseAudioSession(owner);
    onStatus(false);
  };

  claimAudioSession(owner, stop);
  onStatus(true);

  const spokenPrompt = prompt.replace(/_{2,}/g, " blank ");
  const spokenChoices = choices
    .map((choice, idx) => `Option ${String.fromCharCode(65 + idx)}: ${choice}`)
    .join(". ");
  const text = `${spokenPrompt}. ${spokenChoices}`;

  void fetchNeuralTtsUrl(text, mascot, "question", controller.signal)
    .then(async (url) => {
      if (cancelled || !url) {
        if (!cancelled) stop();
        return;
      }
      audio = new Audio(url);
      audio.playbackRate = 1;
      audio.onended = () => stop();
      audio.onerror = () => stop();
      await audio.play();
    })
    .catch(() => {
      if (!cancelled) stop();
    });

  return stop;
}

/**
 * Neural English example playback for study lessons without a pre-generated studio MP3.
 * Uses /api/eltis-tts (Gemini Flash-Lite neural voice) and NEVER falls back to browser speech synthesis.
 */
export function speakStudyExampleNeural(
  sentence: string,
  options: {
    mascot?: "sparky" | "pinky";
    onStatus: (status: EltisAudioStatus) => void;
    onError?: () => void;
  },
): EltisAudioController {
  const { mascot = "pinky", onStatus, onError } = options;
  if (typeof window === "undefined" || typeof Audio === "undefined") {
    onStatus("unavailable");
    onError?.();
    return { stop: () => {}, pause: () => {}, resume: () => {} };
  }

  const owner = {};
  const abortController = new AbortController();
  let audio: HTMLAudioElement | null = null;
  let stopped = false;

  const stop = () => {
    stopped = true;
    abortController.abort();
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio = null;
    }
    releaseAudioSession(owner);
    onStatus("idle");
  };

  claimAudioSession(owner, stop);
  onStatus("playing");

  const spokenText = sentence.replace(/_{2,}/g, " blank ");
  void fetchNeuralTtsUrl(spokenText, mascot, "example", abortController.signal)
    .then(async (url) => {
      if (stopped) return;
      if (!url) {
        releaseAudioSession(owner);
        onStatus("unavailable");
        onError?.();
        return;
      }
      audio = new Audio(url);
      audio.playbackRate = 1;
      audio.onended = () => stop();
      audio.onerror = () => {
        if (stopped) return;
        releaseAudioSession(owner);
        onStatus("unavailable");
        onError?.();
      };
      await audio.play();
    })
    .catch(() => {
      if (stopped) return;
      releaseAudioSession(owner);
      onStatus("unavailable");
      onError?.();
    });

  return {
    stop,
    pause: () => {
      audio?.pause();
      onStatus("paused");
    },
    resume: () => {
      void audio?.play().then(() => onStatus("playing")).catch(() => {
        onStatus("unavailable");
        onError?.();
      });
    },
  };
}
