"use client";

import { claimAudioPlayback, claimAudioSession, releaseAudioPlayback, releaseAudioSession } from "./audio-playback";
import type { EltisCoachItem } from "./eltis-coach-types";

export type EltisAudioStatus = "idle" | "playing" | "paused" | "unavailable";

export type EltisAudioController = {
  stop: () => void;
  pause: () => void;
  resume: () => void;
};

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const preferred = [
    "Google US English",
    "Microsoft Aria Online (Natural)",
    "Microsoft Jenny Online (Natural)",
    "Microsoft Guy Online (Natural)",
    "Samantha",
    "Alex",
  ];
  for (const name of preferred) {
    const match = voices.find((voice) => voice.name.includes(name));
    if (match) return match;
  }
  return (
    voices.find((voice) => voice.lang.toLowerCase() === "en-us") ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith("en")) ??
    voices[0]
  );
}

export function playEltisStimulus(
  item: Pick<EltisCoachItem, "audioId" | "transcript">,
  options: {
    mascot?: "sparky" | "pinky";
    rate?: number;
    onStatus: (status: EltisAudioStatus) => void;
    onEnded?: () => void;
    onError?: (message: string) => void;
  },
): EltisAudioController {
  const { mascot = "sparky", rate = 1, onStatus, onEnded, onError } = options;

  if (item.audioId) {
    const audio = new Audio(`/audio/exams/v2/${item.audioId}-${mascot}.mp3`);
    audio.playbackRate = rate;
    claimAudioPlayback(audio);

    audio.onended = () => {
      releaseAudioPlayback(audio);
      onStatus("idle");
      onEnded?.();
    };
    audio.onpause = () => {
      if (!audio.ended && audio.currentTime > 0) onStatus("paused");
    };
    audio.onerror = () => {
      releaseAudioPlayback(audio);
      onStatus("unavailable");
      onError?.("Não foi possível carregar o áudio de estúdio. Verifique sua conexão.");
    };

    void audio
      .play()
      .then(() => onStatus("playing"))
      .catch(() => {
        releaseAudioPlayback(audio);
        onStatus("unavailable");
        onError?.("O navegador bloqueou a reprodução automática. Toque em Ouvir novamente.");
      });

    return {
      stop: () => {
        audio.onended = null;
        audio.onpause = null;
        audio.onerror = null;
        audio.pause();
        audio.currentTime = 0;
        releaseAudioPlayback(audio);
        onStatus("idle");
      },
      pause: () => {
        audio.pause();
        releaseAudioPlayback(audio);
        onStatus("paused");
      },
      resume: () => {
        claimAudioPlayback(audio);
        void audio
          .play()
          .then(() => onStatus("playing"))
          .catch(() => {
            releaseAudioPlayback(audio);
            onError?.("Não foi possível retomar o áudio.");
          });
      },
    };
  }

  if (typeof window === "undefined" || !("speechSynthesis" in window) || !item.transcript) {
    onStatus("unavailable");
    onError?.("Áudio por voz não disponível neste navegador.");
    return { stop: () => {}, pause: () => {}, resume: () => {} };
  }

  const owner = {};
  const synth = window.speechSynthesis;
  let cancelled = false;

  const stop = () => {
    cancelled = true;
    synth.cancel();
    releaseAudioSession(owner);
    onStatus("idle");
  };

  claimAudioSession(owner, stop);
  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(item.transcript);
  utterance.lang = "en-US";
  utterance.rate = Math.max(0.75, Math.min(1.25, rate));
  const voice = pickEnglishVoice();
  if (voice) utterance.voice = voice;

  utterance.onstart = () => {
    if (!cancelled) onStatus("playing");
  };
  utterance.onend = () => {
    releaseAudioSession(owner);
    if (!cancelled) {
      onStatus("idle");
      onEnded?.();
    }
  };
  utterance.onerror = () => {
    releaseAudioSession(owner);
    if (!cancelled) {
      onStatus("unavailable");
      onError?.("A síntese de voz não pôde reproduzir este trecho agora.");
    }
  };

  try {
    synth.speak(utterance);
    onStatus("playing");
  } catch {
    releaseAudioSession(owner);
    onStatus("unavailable");
  }

  return {
    stop,
    pause: () => {
      if (synth.speaking && !synth.paused) {
        synth.pause();
        onStatus("paused");
      }
    },
    resume: () => {
      if (synth.paused) {
        synth.resume();
        onStatus("playing");
      }
    },
  };
}

export function speakQuestionReadAloud(
  prompt: string,
  choices: string[],
  onStatus: (playing: boolean) => void,
): () => void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onStatus(false);
    return () => {};
  }
  const owner = {};
  const synth = window.speechSynthesis;
  let cancelled = false;
  const stop = () => {
    cancelled = true;
    synth.cancel();
    releaseAudioSession(owner);
    onStatus(false);
  };
  claimAudioSession(owner, stop);
  synth.cancel();

  const spokenChoices = choices
    .map((choice, idx) => `Option ${String.fromCharCode(65 + idx)}: ${choice}`)
    .join(". ");
  const utterance = new SpeechSynthesisUtterance(`${prompt}. ${spokenChoices}`);
  utterance.lang = "en-US";
  utterance.rate = 0.98;
  const voice = pickEnglishVoice();
  if (voice) utterance.voice = voice;

  utterance.onend = () => {
    releaseAudioSession(owner);
    if (!cancelled) onStatus(false);
  };
  utterance.onerror = () => {
    releaseAudioSession(owner);
    if (!cancelled) onStatus(false);
  };

  try {
    synth.speak(utterance);
    onStatus(true);
  } catch {
    releaseAudioSession(owner);
    onStatus(false);
  }
  return stop;
}
