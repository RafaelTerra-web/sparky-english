"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { claimAudioPlayback, claimAudioSession, releaseAudioPlayback, releaseAudioSession } from "./audio-playback";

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
  const speechOwnerRef = useRef<object>({});
  const cacheRef = useRef<Map<string, { dataUri: string; model: string }>>(new Map());
  const cancelledRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    cancelledRef.current = true;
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
      a.src = "";
      releaseAudioPlayback(a);
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    releaseAudioSession(speechOwnerRef.current);
    setSpeakingId(null);
    setLoadingId(null);
  }, []);

  useEffect(() => {
    return () => stop();
  }, [stop]);

  const speakWithBrowser = useCallback(
    (id: string, text: string, lang: "pt-BR" | "en-US", rate: number) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setSpeakingId(null);
        return;
      }
      const owner = {};
      speechOwnerRef.current = owner;
      claimAudioSession(owner, () => {
        window.speechSynthesis.cancel();
        setSpeakingId(null);
      });
      window.speechSynthesis.cancel();
      cancelledRef.current = false;

      const voices = window.speechSynthesis.getVoices();
      const prefix = lang === "en-US" ? "en" : "pt";
      const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
      const voice =
        matching.find((v) => /google|microsoft|daniel|antonio|aria|jenny/i.test(v.name)) ??
        matching[0];

      setEngine("browser");
      setModelUsed(lang === "en-US" ? "Web Speech (en-US)" : "Web Speech (pt-BR)");
      setSpeakingId(id);

      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = Math.max(0.75, Math.min(1.4, rate));
      if (voice) u.voice = voice;
      u.onend = () => {
        releaseAudioSession(owner);
        setSpeakingId(null);
      };
      u.onerror = () => {
        releaseAudioSession(owner);
        setSpeakingId(null);
      };
      try {
        window.speechSynthesis.speak(u);
      } catch {
        releaseAudioSession(owner);
        setSpeakingId(null);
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
        if (data.reason) setFallbackReason(data.reason);
      } catch (err) {
        if ((err as { name?: string })?.name !== "AbortError") {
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
      if (cancelledRef.current) return;
      audioRef.current = audio;
      claimAudioPlayback(audio);

      audio.onended = () => {
        releaseAudioPlayback(audio);
        setSpeakingId(null);
        if (audioRef.current === audio) audioRef.current = null;
      };
      audio.onerror = () => {
        releaseAudioPlayback(audio);
        if (audioRef.current === audio) audioRef.current = null;
        setLoadingId(null);
        speakWithBrowser(id, fallbackArgs.text, fallbackArgs.lang, fallbackArgs.rate);
      };

      setLoadingId(null);
      setEngine("gemini");
      setModelUsed(usedModel);
      setFallbackReason(null);
      setSpeakingId(id);

      try {
        await audio.play();
      } catch {
        releaseAudioPlayback(audio);
        if (audioRef.current === audio) audioRef.current = null;
        speakWithBrowser(id, fallbackArgs.text, fallbackArgs.lang, fallbackArgs.rate);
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

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 22000);
      abortControllerRef.current = controller;

      let localCancelled = false;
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

      if (asset && !localCancelled) {
        const audio = new Audio(asset.dataUri);
        audio.preload = "auto";
        audio.playbackRate = Math.max(0.75, Math.min(1.4, rate));
        await waitForAudioReady(audio);

        return {
          id,
          engine: "gemini",
          play: async () => {
            if (localCancelled) return;
            stop();
            cancelledRef.current = false;
            await playReadyAudio(id, audio, asset.model, { text, lang, rate });
          },
          cancel: () => {
            cancelPrepared();
            audio.pause();
            audio.src = "";
          },
        };
      }

      return {
        id,
        engine: "browser",
        play: async () => {
          if (localCancelled) return;
          stop();
          cancelledRef.current = false;
          setLoadingId(null);
          speakWithBrowser(id, text, lang, rate);
        },
        cancel: cancelPrepared,
      };
    },
    [fetchAudioAsset, playReadyAudio, speakWithBrowser, stop],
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
      stop();
      cancelledRef.current = false;
      setLoadingId(id);

      const prepared = await prepare(id, text, options);
      if (cancelledRef.current) {
        prepared.cancel();
        setLoadingId(null);
        return;
      }
      await prepared.play();
    },
    [loadingId, prepare, speakingId, stop],
  );

  return {
    speakingId,
    loadingId,
    engine,
    modelUsed,
    fallbackReason,
    prepare,
    speak,
    stop,
  };
}
