"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { claimAudioSession, releaseAudioSession } from "./audio-playback";
import { sanitizeEltisSpeechText } from "./eltis-gemini-shared";

export type EltisTtsTier = "expressive" | "fast";

export type ProfessorSpeakOptions = {
  lang?: "pt-BR" | "en-US";
  rate?: number;
  mascot?: "sparky" | "pinky";
  modelTier?: EltisTtsTier;
};

export type PreparedProfessorSpeech = {
  id: string;
  engine: "gemini" | "unavailable";
  play: () => Promise<void>;
  cancel: () => void;
};

export type ProfessorVoiceState = {
  speakingId: string | null;
  loadingId: string | null;
  engine: "gemini" | null;
  modelUsed: string | null;
  fallbackReason: string | null;
  unlock?: () => void;
  prepare: (
    id: string,
    text: string,
    options?: ProfessorSpeakOptions,
  ) => Promise<PreparedProfessorSpeech>;
  speak: (
    id: string,
    text: string,
    options?: ProfessorSpeakOptions,
  ) => Promise<void>;
  stop: () => void;
};

const MAX_PROFESSOR_AUDIO_CACHE = 24;

const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

function waitForAudioReady(audio: HTMLAudioElement, timeoutMs = 450): Promise<void> {
  if (audio.readyState >= 2) return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      audio.removeEventListener("canplaythrough", finish);
      audio.removeEventListener("loadeddata", finish);
      audio.removeEventListener("error", finish);
      resolve();
    };
    const timer = window.setTimeout(finish, timeoutMs);
    audio.addEventListener("canplaythrough", finish, { once: true });
    audio.addEventListener("loadeddata", finish, { once: true });
    audio.addEventListener("error", finish, { once: true });
    try {
      audio.load();
    } catch {
      finish();
    }
  });
}

function revokeAssetUrl(url: string) {
  if (url.startsWith("blob:")) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // Ignore revoke errors on teardown
    }
  }
}

export function useEltisProfessorVoice(): ProfessorVoiceState {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [engine, setEngine] = useState<"gemini" | null>(null);
  const [modelUsed, setModelUsed] = useState<string | null>(null);
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sharedAudioRef = useRef<HTMLAudioElement | null>(null);
  const unlockedRef = useRef(false);
  const cacheRef = useRef<Map<string, { url: string; model: string }>>(new Map());
  const preparationRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const getSharedAudio = useCallback(() => {
    if (typeof Audio === "undefined") return null;
    if (!sharedAudioRef.current) {
      sharedAudioRef.current = new Audio();
      sharedAudioRef.current.preload = "auto";
    }
    return sharedAudioRef.current;
  }, []);

  const unlock = useCallback(() => {
    const audio = getSharedAudio();
    if (!audio || unlockedRef.current) return;
    audio.muted = true;
    audio.src = SILENT_WAV_DATA_URI;
    try {
      const p = audio.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          if (audio.src === SILENT_WAV_DATA_URI) {
            audio.pause();
          }
          audio.muted = false;
          unlockedRef.current = true;
        }).catch(() => {
          audio.muted = false;
        });
      } else {
        audio.muted = false;
      }
    } catch {
      audio.muted = false;
    }
  }, [getSharedAudio]);

  const stop = useCallback(() => {
    preparationRef.current += 1;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (audioRef.current) {
      const a = audioRef.current;
      audioRef.current = null;
      a.onended = null;
      a.onerror = null;
      a.pause();
      if (a !== sharedAudioRef.current) {
        a.removeAttribute("src");
      }
      releaseAudioSession(a);
    }
    setSpeakingId(null);
    setLoadingId(null);
  }, []);

  useEffect(() => {
    const cache = cacheRef.current;
    return () => {
      stop();
      for (const entry of cache.values()) {
        revokeAssetUrl(entry.url);
      }
      cache.clear();
    };
  }, [stop]);

  const setCachedAsset = useCallback((cacheKey: string, asset: { url: string; model: string }) => {
    const cache = cacheRef.current;
    if (cache.has(cacheKey)) {
      cache.delete(cacheKey);
    } else if (cache.size >= MAX_PROFESSOR_AUDIO_CACHE) {
      const oldestKey = cache.keys().next().value;
      if (oldestKey !== undefined) {
        const evicted = cache.get(oldestKey);
        cache.delete(oldestKey);
        if (evicted) revokeAssetUrl(evicted.url);
      }
    }
    cache.set(cacheKey, asset);
  }, []);

  const fetchAudioAsset = useCallback(
    async (
      text: string,
      options: Required<Pick<ProfessorSpeakOptions, "lang" | "rate" | "mascot" | "modelTier">>,
      signal: AbortSignal,
    ): Promise<{ url: string; model: string } | null> => {
      const { lang, mascot, modelTier } = options;
      const cleanText = sanitizeEltisSpeechText(text);
      if (!cleanText) return null;
      const cacheKey = `${modelTier}:${mascot}:${lang}:${cleanText.slice(0, 120)}:${cleanText.length}`;
      const cached = cacheRef.current.get(cacheKey);
      if (cached) {
        cacheRef.current.delete(cacheKey);
        cacheRef.current.set(cacheKey, cached);
        return cached;
      }

      try {
        const res = await fetch("/api/eltis-tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: cleanText, lang, mascot, modelTier, preset: "tutor" }),
          signal,
        });
        const contentType = res.headers.get("content-type") ?? "";
        if (res.ok && contentType.startsWith("audio/")) {
          const blob = await res.blob();
          if (blob.size > 0) {
            const url = URL.createObjectURL(blob);
            const asset = {
              url,
              model: res.headers.get("x-eltis-model") || "gemini-tts",
            };
            setCachedAsset(cacheKey, asset);
            return asset;
          }
        }
        const data = (await res.json().catch(() => ({}))) as {
          fallback?: boolean;
          reason?: string;
          audioBase64?: string;
          mimeType?: string;
          modelUsed?: string;
        };
        if (!data.fallback && data.audioBase64) {
          const asset = {
            url: `data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`,
            model: data.modelUsed || "gemini-tts",
          };
          setCachedAsset(cacheKey, asset);
          return asset;
        }
        if (data.reason && !signal.aborted) setFallbackReason(data.reason);
      } catch (err) {
        if (!signal.aborted && (err as { name?: string })?.name !== "AbortError") {
          setFallbackReason("network_error");
        }
      }
      return null;
    },
    [setCachedAsset],
  );

  const playReadyAudio = useCallback(
    async (
      id: string,
      audio: HTMLAudioElement,
      usedModel: string,
    ) => {
      audioRef.current = audio;
      const finish = (unavailable = false) => {
        if (audioRef.current !== audio) return;
        audioRef.current = null;
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
        if (audio !== sharedAudioRef.current) {
          audio.removeAttribute("src");
        }
        releaseAudioSession(audio);
        if (unavailable) {
          setFallbackReason("playback_failed");
        }
        setSpeakingId(null);
      };
      claimAudioSession(audio, () => finish(false));
      audio.onended = () => finish(false);
      audio.onerror = () => finish(true);

      setLoadingId(null);
      setEngine("gemini");
      setModelUsed(usedModel);
      setFallbackReason(null);
      setSpeakingId(id);

      try {
        await audio.play();
      } catch (err) {
        const errName = (err as { name?: string })?.name;
        finish(errName !== "AbortError" && errName !== "NotAllowedError");
      }
    },
    [],
  );

  const prepare = useCallback(
    async (
      id: string,
      text: string,
      options?: ProfessorSpeakOptions,
    ): Promise<PreparedProfessorSpeech> => {
      const lang = options?.lang ?? "pt-BR";
      const rate = options?.rate ?? 1.0;
      const mascot = options?.mascot ?? "sparky";
      const modelTier = options?.modelTier ?? "fast";

      const preparation = ++preparationRef.current;
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 35000);
      abortControllerRef.current = controller;

      let localCancelled = false;
      const canPlay = () => !localCancelled && preparationRef.current === preparation;
      const cancelPrepared = () => {
        localCancelled = true;
        window.clearTimeout(timeoutId);
        controller.abort();
      };

      const asset = await fetchAudioAsset(
        text,
        { lang, rate, mascot, modelTier },
        controller.signal,
      );
      window.clearTimeout(timeoutId);
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }

      if (asset && canPlay()) {
        const audio = getSharedAudio() ?? new Audio();
        audio.muted = false;
        audio.src = asset.url;
        audio.preload = "auto";
        audio.playbackRate = Math.max(0.75, Math.min(1.4, rate));
        await waitForAudioReady(audio);

        return {
          id,
          engine: "gemini",
          play: async () => {
            if (!canPlay()) return;
            stop();
            audio.muted = false;
            audio.src = asset.url;
            audio.playbackRate = Math.max(0.75, Math.min(1.4, rate));
            await playReadyAudio(id, audio, asset.model);
          },
          cancel: () => {
            cancelPrepared();
            if (audioRef.current === audio || audio.src === asset.url) {
              audio.pause();
            }
          },
        };
      }

      return {
        id,
        engine: "unavailable",
        play: async () => {
          setLoadingId(null);
          setSpeakingId(null);
        },
        cancel: cancelPrepared,
      };
    },
    [fetchAudioAsset, getSharedAudio, playReadyAudio, stop],
  );

  const speak = useCallback(
    async (
      id: string,
      text: string,
      options?: ProfessorSpeakOptions,
    ) => {
      if (speakingId === id || loadingId === id) {
        stop();
        return;
      }
      unlock();
      stop();
      setLoadingId(id);

      const prepared = await prepare(id, text, options);
      await prepared.play();
    },
    [loadingId, prepare, speakingId, stop, unlock],
  );

  return {
    speakingId,
    loadingId,
    engine,
    modelUsed,
    fallbackReason,
    unlock,
    prepare,
    speak,
    stop,
  };
}
