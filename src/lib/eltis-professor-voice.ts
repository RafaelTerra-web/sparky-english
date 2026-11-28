"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { claimAudioPlayback, claimAudioSession, releaseAudioPlayback, releaseAudioSession } from "./audio-playback";

export type EltisTtsTier = "expressive" | "fast";

export type ProfessorVoiceState = {
  speakingId: string | null;
  loadingId: string | null;
  engine: "gemini" | "browser" | null;
  modelUsed: string | null;
  fallbackReason: string | null;
  speak: (
    id: string,
    text: string,
    options?: {
      lang?: "pt-BR" | "en-US";
      rate?: number;
      mascot?: "sparky" | "pinky";
      modelTier?: EltisTtsTier;
      customApiKey?: string;
    },
  ) => Promise<void>;
  stop: () => void;
};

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

  const stop = useCallback(() => {
    cancelledRef.current = true;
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

  const speak = useCallback(
    async (
      id: string,
      text: string,
      options?: {
        lang?: "pt-BR" | "en-US";
        rate?: number;
        mascot?: "sparky" | "pinky";
        modelTier?: EltisTtsTier;
        customApiKey?: string;
      },
    ) => {
      if (speakingId === id || loadingId === id) {
        stop();
        return;
      }
      stop();
      cancelledRef.current = false;
      setLoadingId(id);

      const lang = options?.lang ?? "pt-BR";
      const rate = options?.rate ?? 1.0;
      const mascot = options?.mascot ?? "sparky";
      const modelTier = options?.modelTier ?? "expressive";
      const customApiKey = options?.customApiKey;

      const cacheKey = `${modelTier}:${mascot}:${lang}:${text.slice(0, 120)}:${text.length}`;
      const cached = cacheRef.current.get(cacheKey);

      const playDataUri = async (dataUri: string, usedModel: string) => {
        if (cancelledRef.current) return;
        const audio = new Audio(dataUri);
        audio.playbackRate = Math.max(0.75, Math.min(1.4, rate));
        audioRef.current = audio;
        claimAudioPlayback(audio);

        audio.onended = () => {
          releaseAudioPlayback(audio);
          setSpeakingId(null);
          audioRef.current = null;
        };
        audio.onerror = () => {
          releaseAudioPlayback(audio);
          setLoadingId(null);
          speakWithBrowser(id, text, lang, rate);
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
          speakWithBrowser(id, text, lang, rate);
        }
      };

      if (cached) {
        await playDataUri(cached.dataUri, cached.model);
        return;
      }

      try {
        const res = await fetch("/api/eltis-tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, lang, mascot, modelTier, customApiKey }),
        });
        const data = (await res.json()) as {
          fallback?: boolean;
          reason?: string;
          audioBase64?: string;
          mimeType?: string;
          modelUsed?: string;
        };
        if (!data.fallback && data.audioBase64) {
          const dataUri = `data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`;
          const used = data.modelUsed || "gemini-tts";
          cacheRef.current.set(cacheKey, { dataUri, model: used });
          await playDataUri(dataUri, used);
          return;
        }
        if (data.reason) setFallbackReason(data.reason);
      } catch {
        setFallbackReason("network_error");
      }

      if (cancelledRef.current) return;
      setLoadingId(null);
      speakWithBrowser(id, text, lang, rate);
    },
    [loadingId, speakingId, speakWithBrowser, stop],
  );

  return {
    speakingId,
    loadingId,
    engine,
    modelUsed,
    fallbackReason,
    speak,
    stop,
  };
}
