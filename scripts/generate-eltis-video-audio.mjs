import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { ELTIS_VIDEO_EPISODES } from "../src/lib/eltis-video-episodes.ts";
import {
  ELTIS_TTS_STUDIO_MODEL,
  ELTIS_VOICE_CAST,
} from "../src/lib/eltis-voice-policy.ts";
import {
  extractPcm16FromGeminiAudio,
  masterStudioPcm16,
  pcm16ToWav,
  redactGeminiSecrets,
  resolveGeminiEndpoint,
} from "../src/lib/eltis-gemini-shared.ts";

const ROOT = process.cwd();
const OUT_DIR = join(ROOT, "public", "audio", "eltis-video");
const TIMINGS_JSON_PATH = join(OUT_DIR, "timings.json");
const TIMINGS_TS_PATH = join(ROOT, "src", "lib", "eltis-video-timings.ts");
const TARGET_RATE = 24000;
const INTER_SCENE_GAP_SEC = 0.38;
const VOICE_NAME = ELTIS_VOICE_CAST.pinky.voiceName;
const LANGUAGE_CODE = "pt-BR";
// Studio policy: video lessons ALWAYS use gemini-3.8-flash-tts (never silently downgrade).
const TTS_MODELS = [ELTIS_TTS_STUDIO_MODEL];

function loadEnvLocal() {
  const envPath = join(ROOT, ".env.local");
  const vars = {};
  if (!existsSync(envPath)) return vars;
  const raw = readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    vars[key] = val;
  }
  return vars;
}

function getConfig() {
  const localEnv = loadEnvLocal();
  const apiKey = (process.env.GEMINI_API_KEY || localEnv.GEMINI_API_KEY || "").trim();
  const provider = (process.env.GEMINI_TTS_PROVIDER || localEnv.GEMINI_TTS_PROVIDER || "studio").trim();
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY in environment or .env.local");
  }
  return { apiKey, provider };
}

const SCENE_TIMEOUT_MS = 90_000;
const SCENE_MAX_ATTEMPTS = 2;
const RETRY_DELAY_MS = 2_500;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function synthesizeScene({ apiKey, provider, text }) {
  // CRITICAL: Send ONLY the clean spoken script with zero stage/tone preambles!
  const cleanScript = text.replace(/\s+/g, " ").trim();
  let lastError = "empty_audio_payload";

  for (const model of TTS_MODELS) {
    const providers = provider === "vertex" ? ["vertex", "studio"] : ["studio"];
    for (const providerChoice of providers) {
      for (let attempt = 1; attempt <= SCENE_MAX_ATTEMPTS; attempt++) {
        try {
          const { isVertex, url } = resolveGeminiEndpoint(model, apiKey, providerChoice);
          const generationConfig = {
            speechConfig: {
              languageCode: LANGUAGE_CODE,
              voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE_NAME } },
            },
          };
          if (!(isVertex && model === "gemini-3.1-flash-tts-preview")) {
            generationConfig.responseModalities = ["AUDIO"];
          }

          const res = await fetch(url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
            },
            signal: AbortSignal.timeout(SCENE_TIMEOUT_MS),
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: cleanScript }] }],
              generationConfig,
            }),
          });

          if (!res.ok) {
            const errText = redactGeminiSecrets((await res.text().catch(() => "")).slice(0, 240));
            lastError = `${model} (${providerChoice}) HTTP ${res.status}: ${errText}`;
            if (isVertex && res.status === 403) {
              break;
            }
            if (res.status === 401 || res.status === 402 || res.status === 403) {
              throw new Error(lastError);
            }
            const isTransient = res.status >= 500 || res.status === 429 || res.status === 408;
            if (isTransient && attempt < SCENE_MAX_ATTEMPTS) {
              console.warn(`    [retry ${attempt}/${SCENE_MAX_ATTEMPTS - 1}] ${lastError}`);
              await sleep(RETRY_DELAY_MS);
              continue;
            }
            break;
          }

          const data = await res.json();
          const inline = data?.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data)?.inlineData;
          if (!inline?.data) {
            lastError = `${model} returned empty inlineData`;
            if (attempt < SCENE_MAX_ATTEMPTS) {
              console.warn(`    [retry ${attempt}/${SCENE_MAX_ATTEMPTS - 1}] ${lastError}`);
              await sleep(RETRY_DELAY_MS);
              continue;
            }
            break;
          }

          const rawBytes = Buffer.from(inline.data, "base64");
          const mime = inline.mimeType || "audio/L16;rate=24000";
          const extracted = extractPcm16FromGeminiAudio(rawBytes, mime);
          if (!extracted) {
            lastError = `${model} returned unrecognized audio payload (${mime})`;
            break;
          }
          if (extracted.sampleRate !== TARGET_RATE) {
            throw new Error(
              `Expected ${TARGET_RATE}Hz wideband PCM from ${model}, got ${extracted.sampleRate}Hz`,
            );
          }

          const mastered = masterStudioPcm16(extracted.pcm, extracted.sampleRate);
          const durationSec = Number((mastered.length / 2 / TARGET_RATE).toFixed(3));
          return { pcm24k: mastered, durationSec, model };
        } catch (err) {
          lastError = redactGeminiSecrets(err instanceof Error ? err.message : String(err));
          if (/HTTP 401|HTTP 402|HTTP 403/.test(lastError)) throw err;
          if (attempt < SCENE_MAX_ATTEMPTS) {
            console.warn(`    [retry ${attempt}/${SCENE_MAX_ATTEMPTS - 1}] ${lastError}`);
            await sleep(RETRY_DELAY_MS);
            continue;
          }
        }
      }
    }
  }

  throw new Error(`Failed to synthesize scene audio: ${lastError}`);
}

function writeTimingsArtifacts(timingsPayload) {
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(TIMINGS_JSON_PATH, `${JSON.stringify(timingsPayload, null, 2)}\n`, "utf8");

  const tsContent = `export type EltisSceneTiming = {
  id: string;
  startSec: number;
  endSec: number;
  durationSec: number;
};

export type EltisEpisodeTiming = {
  durationSec: number;
  audioSrc: string;
  scenes: EltisSceneTiming[];
};

export const ELTIS_VIDEO_TIMINGS: Record<string, EltisEpisodeTiming> = ${JSON.stringify(
    timingsPayload.episodes,
    null,
    2,
  )};
`;
  mkdirSync(dirname(TIMINGS_TS_PATH), { recursive: true });
  writeFileSync(TIMINGS_TS_PATH, tsContent, "utf8");
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const formatArg = args.find((a) => a.startsWith("--format="))?.split("=")[1];
  const ffmpegAvailable = spawnSync("ffmpeg", ["-version"], { stdio: "ignore" }).status === 0;
  const preferMp3 = formatArg === "mp3" || (formatArg !== "wav" && ffmpegAvailable);
  const onlyIdx = args.indexOf("--only");
  const onlyEp = onlyIdx >= 0 ? args[onlyIdx + 1] : null;

  const { apiKey, provider } = getConfig();
  mkdirSync(OUT_DIR, { recursive: true });

  let existingEpisodes = {};
  if (existsSync(TIMINGS_JSON_PATH)) {
    try {
      const parsed = JSON.parse(readFileSync(TIMINGS_JSON_PATH, "utf8"));
      if (parsed && typeof parsed.episodes === "object" && parsed.episodes) {
        existingEpisodes = parsed.episodes;
      }
    } catch {
      existingEpisodes = {};
    }
  }

  const targetEpisodes = onlyEp
    ? ELTIS_VIDEO_EPISODES.filter((ep) => ep.id === onlyEp)
    : ELTIS_VIDEO_EPISODES;

  if (targetEpisodes.length === 0) {
    throw new Error(
      `No episode matching --only "${onlyEp}". Available: ${ELTIS_VIDEO_EPISODES.map((e) => e.id).join(", ")}`,
    );
  }

  const gapSamples = Math.round(TARGET_RATE * INTER_SCENE_GAP_SEC);
  const gapBuffer = Buffer.alloc(gapSamples * 2);

  for (const ep of targetEpisodes) {
    const wavPath = join(OUT_DIR, `${ep.id}.wav`);
    const mp3Path = join(OUT_DIR, `${ep.id}.mp3`);
    const cachedTiming = existingEpisodes[ep.id];
    const cachedExists = existsSync(mp3Path) || existsSync(wavPath);
    if (
      !force &&
      cachedExists &&
      cachedTiming &&
      Array.isArray(cachedTiming.scenes) &&
      cachedTiming.scenes.length === ep.scenes.length &&
      cachedTiming.durationSec > 5
    ) {
      console.log(`[skip] ${ep.id} already synthesized (${cachedTiming.durationSec}s)`);
      continue;
    }

    console.log(`[ep] Synthesizing ${ep.id} (${ep.scenes.length} scenes, voice=${VOICE_NAME})...`);
    const chunks = [];
    const sceneTimings = [];
    let cursorSec = 0;

    for (let idx = 0; idx < ep.scenes.length; idx++) {
      const scene = ep.scenes[idx];
      console.log(`  [scene ${idx + 1}/${ep.scenes.length}] ${scene.id}...`);
      const { pcm24k, durationSec, model } = await synthesizeScene({
        apiKey,
        provider,
        text: scene.narrationPt,
      });

      const startSec = Number(cursorSec.toFixed(3));
      const endSec = Number((cursorSec + durationSec).toFixed(3));
      sceneTimings.push({ id: scene.id, startSec, endSec, durationSec });
      chunks.push(pcm24k);
      cursorSec = endSec;

      if (idx < ep.scenes.length - 1) {
        chunks.push(gapBuffer);
        cursorSec = Number((cursorSec + INTER_SCENE_GAP_SEC).toFixed(3));
      }
      console.log(`    -> ${model}: ${durationSec.toFixed(2)}s (${startSec.toFixed(2)}s..${endSec.toFixed(2)}s)`);
    }

    const totalPcm = Buffer.concat(chunks);
    const wav = pcm16ToWav(totalPcm, TARGET_RATE, 1);
    writeFileSync(wavPath, wav);
    let finalPath = wavPath;
    let audioExt = "wav";
    if (preferMp3 && ffmpegAvailable) {
      const conv = spawnSync(
        "ffmpeg",
        ["-y", "-i", wavPath, "-codec:a", "libmp3lame", "-ac", "1", "-b:a", "96k", mp3Path],
        { stdio: "pipe" },
      );
      if (conv.status === 0 && existsSync(mp3Path)) {
        unlinkSync(wavPath);
        finalPath = mp3Path;
        audioExt = "mp3";
      }
    }
    const totalSec = Number((totalPcm.length / 2 / TARGET_RATE).toFixed(3));
    existingEpisodes[ep.id] = {
      durationSec: totalSec,
      audioSrc: `/audio/eltis-video/${ep.id}.${audioExt}`,
      scenes: sceneTimings,
    };
    console.log(`  [saved] ${finalPath} (${totalSec}s)`);
    writeTimingsArtifacts({
      generatedAt: new Date().toISOString(),
      sampleRate: TARGET_RATE,
      episodes: existingEpisodes,
    });
  }

  writeTimingsArtifacts({
    generatedAt: new Date().toISOString(),
    sampleRate: TARGET_RATE,
    episodes: existingEpisodes,
  });
  console.log(`Updated ${TIMINGS_JSON_PATH} and ${TIMINGS_TS_PATH}.`);
}

main().catch((err) => {
  console.error(redactGeminiSecrets(err instanceof Error ? err.message : String(err)));
  process.exit(1);
});
