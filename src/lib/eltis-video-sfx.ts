export type EltisVideoCueSound =
  | "sceneWhoosh"
  | "challengeChime"
  | "resolve"
  | "seekTick";

interface ToneSpec {
  from: number;
  to: number;
  length: number;
  level: number;
  delay?: number;
  type?: OscillatorType;
}

interface NoiseSpec {
  length: number;
  freqStart: number;
  freqEnd: number;
  q: number;
  level: number;
}

const TONES: Record<EltisVideoCueSound, ToneSpec[]> = {
  sceneWhoosh: [
    { from: 260, to: 420, length: 0.14, level: 0.026, type: "triangle" },
  ],
  challengeChime: [
    { from: 523.25, to: 523.25, length: 0.15, level: 0.036, type: "sine" },
    { from: 783.99, to: 783.99, length: 0.18, level: 0.032, delay: 0.055, type: "triangle" },
  ],
  resolve: [
    { from: 392, to: 392, length: 0.18, level: 0.04, type: "sine" },
    { from: 493.88, to: 493.88, length: 0.18, level: 0.036, delay: 0.048, type: "sine" },
    { from: 587.33, to: 587.33, length: 0.22, level: 0.038, delay: 0.096, type: "sine" },
  ],
  seekTick: [
    { from: 620, to: 360, length: 0.032, level: 0.032, type: "triangle" },
  ],
};

const NOISES: Partial<Record<EltisVideoCueSound, NoiseSpec>> = {
  sceneWhoosh: {
    length: 0.15,
    freqStart: 540,
    freqEnd: 1320,
    q: 0.85,
    level: 0.045,
  },
};

export function getSceneTransitionSound(sceneId: string): EltisVideoCueSound {
  if (sceneId.includes("desafio")) return "challengeChime";
  if (sceneId.includes("resumo")) return "resolve";
  return "sceneWhoosh";
}

/**
 * Plays a subtle zero-asset Web Audio cue routed through the player's shared
 * GainNode so it automatically respects mute state and never leaks nodes.
 */
export function playEltisVideoCue(
  ctx: AudioContext,
  output: AudioNode,
  sound: EltisVideoCueSound,
): void {
  if (ctx.state !== "running") return;
  try {
    const now = ctx.currentTime;

    for (const tone of TONES[sound]) {
      const start = now + (tone.delay ?? 0);
      const oscillator = ctx.createOscillator();
      const envelope = ctx.createGain();

      oscillator.type = tone.type ?? "sine";
      oscillator.frequency.setValueAtTime(tone.from, start);
      oscillator.frequency.exponentialRampToValueAtTime(
        Math.max(40, tone.to),
        start + tone.length,
      );

      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(tone.level, start + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + tone.length);

      oscillator.connect(envelope).connect(output);
      oscillator.start(start);
      oscillator.stop(start + tone.length + 0.015);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
      };
    }

    const noise = NOISES[sound];
    if (noise) {
      const lengthSamples = Math.max(1, Math.ceil(ctx.sampleRate * noise.length));
      const buffer = ctx.createBuffer(1, lengthSamples, ctx.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i += 1) {
        const fraction = i / samples.length;
        samples[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * fraction), 2);
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(noise.freqStart, now);
      filter.frequency.exponentialRampToValueAtTime(noise.freqEnd, now + noise.length);
      filter.Q.value = noise.q;

      const gain = ctx.createGain();
      gain.gain.value = noise.level;

      source.connect(filter).connect(gain).connect(output);
      source.start(now);
      source.onended = () => {
        source.disconnect();
        filter.disconnect();
        gain.disconnect();
      };
    }
  } catch {
    // Non-critical synthesized cue — ignore in restricted audio contexts.
  }
}
