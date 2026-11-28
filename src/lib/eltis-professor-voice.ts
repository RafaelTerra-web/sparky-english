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
  customApiKey?: string;
};

export type PreparedProfessorSpeech = {
  id: string;
  engine: "gemini" | "browser";
  play: () => Promise<void>;
  cancel: () => void;
};

export type ProfessorVoiceState = {
  speakingId: string | null;
  loadingId: string | null;
  engine: "gemini" | "browser" | null;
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

export function useEltisProfessorVoice(): ProfessorVoiceState {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [engine, setEngine] = useState<"gemini" | "browser" | null>(null);
  const [modelUsed, setModelUsed] = useState<string | null>(null);
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sharedAudioRef = useRef<HTMLAudioElement | null>(null);
  const unlockedRef = useRef(false);
  const speechOwnerRef = useRef<object | null>(null);
  const cacheRef = useRef<Map<string, { dataUri: string; model: string }>>(new Map());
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
    const speechOwner = speechOwnerRef.current;
    if (speechOwner) {
      speechOwnerRef.current = null;
      releaseAudioSession(speechOwner);
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
    setLoadingId(null);
  }, []);

  useEffect(() => {
    return () => stop();
  }, [stop]);

  const speakWithBrowser = useCallback(
    (id: string, text: string, lang: "pt-BR" | "en-US", rate: number) => {
      const cleanText = sanitizeEltisSpeechText(text);
      if (!cleanText || typeof window === "undefined" || !("speechSynthesis" in window)) {
        setSpeakingId(null);
        return;
      }
      const owner = {};
      const finish = () => {
        if (speechOwnerRef.current !== owner) return;
        speechOwnerRef.current = null;
        releaseAudioSession(owner);
        setSpeakingId(null);
      };
      claimAudioSession(owner, () => {
        if (speechOwnerRef.current !== owner) return;
        finish();
        window.speechSynthesis.cancel();
      });
      speechOwnerRef.current = owner;

      const voices = window.speechSynthesis.getVoices();
      const prefix = lang === "en-US" ? "en" : "pt";
      const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
      const voice =
        matching.find((v) => /google|microsoft|daniel|antonio|aria|jenny/i.test(v.name)) ??
        matching[0];

      setEngine("browser");
      setModelUsed(lang === "en-US" ? "Web Speech (en-US)" : "Web Speech (pt-BR)");
      setSpeakingId(id);

      const u = new SpeechSynthesisUtterance(cleanText);
      u.lang = lang;
      u.rate = Math.max(0.75, Math.min(1.4, rate));
      if (voice) u.voice = voice;
      u.onend = finish;
      u.onerror = finish;
      try {
        window.speechSynthesis.speak(u);
      } catch {
        finish();
      }
    },
    [],
  );

  const fetchAudioAsset = useCallback(
    async (
      text: string,
      options: Required<Pick<ProfessorSpeakOptions, "lang" | "rate" | "mascot" | "modelTier">> & {
        customApiKey?: string;
      },
      signal: AbortSignal,
    ): Promise<{ dataUri: string; model: string } | null> => {
      const { lang, mascot, modelTier, customApiKey } = options;
      const cacheKey = `${modelTier}:${mascot}:${lang}:${text.slice(0, 120)}:${text.length}`;
      const cached = cacheRef.current.get(cacheKey);
      if (cached) return cached;

      try {
        const res = await fetch("/api/eltis-tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, lang, mascot, modelTier, customApiKey }),
          signal,
        });
        const data = (await res.json()) as {
          fallback?: boolean;
          reason?: string;
          audioBase64?: string;
          mimeType?: string;
          modelUsed?: string;
        };
        if (!data.fallback && data.audioBase64) {
          const asset = {
            dataUri: `data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`,
            model: data.modelUsed || "gemini-tts",
          };
          cacheRef.current.set(cacheKey, asset);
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
    [],
  );

  const playReadyAudio = useCallback(
    async (
      id: string,
      audio: HTMLAudioElement,
      usedModel: string,
      fallbackArgs: { text: string; lang: "pt-BR" | "en-US"; rate: number },
    ) => {
      audioRef.current = audio;
      const finish = (allowFallback = false) => {
        if (audioRef.current !== audio) return;
        const shouldFallback = allowFallback && audio.currentTime < 0.25 && audio.played.length === 0;
        audioRef.current = null;
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
        if (audio !== sharedAudioRef.current) {
          audio.removeAttribute("src");
        }
        releaseAudioSession(audio);
        if (shouldFallback) {
          speakWithBrowser(id, fallbackArgs.text, fallbackArgs.lang, fallbackArgs.rate);
        } else {
          setSpeakingId(null);
        }
      };
      claimAudioSession(audio, () => finish());
      audio.onended = () => finish();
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
        const allowBrowserFallback = errName !== "AbortError" && errName !== "NotAllowedError";
        finish(allowBrowserFallback);
      }
    },
    [speakWithBrowser],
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
      const modelTier = options?.modelTier ?? "expressive";
      const customApiKey = options?.customApiKey;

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
        { lang, rate, mascot, modelTier, customApiKey },
        controller.signal,
      );
      window.clearTimeout(timeoutId);
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }

      if (asset && canPlay()) {
        const audio = getSharedAudio() ?? new Audio();
        audio.muted = false;
        audio.src = asset.dataUri;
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
            audio.src = asset.dataUri;
            audio.playbackRate = Math.max(0.75, Math.min(1.4, rate));
            await playReadyAudio(id, audio, asset.model, { text, lang, rate });
          },
          cancel: () => {
            cancelPrepared();
            if (audioRef.current === audio || audio.src === asset.dataUri) {
              audio.pause();
            }
          },
        };
      }

      return {
        id,
        engine: "browser",
        play: async () => {
          if (!canPlay()) return;
          stop();
          speakWithBrowser(id, text, lang, rate);
        },
        cancel: cancelPrepared,
      };
    },
    [fetchAudioAsset, getSharedAudio, playReadyAudio, speakWithBrowser, stop],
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
