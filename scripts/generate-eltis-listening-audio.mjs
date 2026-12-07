import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { getAudioReportIssues } from "./eltis-audio-qa.mjs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { ELTIS_LISTENING_SCRIPTS } from "../src/lib/eltis-listening-scripts.ts";
import {
  extractPcm16FromGeminiAudio,
  masterStudioPcm16,
  pcm16ToWav,
  redactGeminiSecrets,
} from "../src/lib/eltis-gemini-shared.ts";
import {
  ELTIS_AUDIO_SAMPLE_RATE,
  ELTIS_AUDIO_STYLE_VERSION,
  ELTIS_TTS_STUDIO_MODEL,
} from "../src/lib/eltis-voice-policy.ts";

const ROOT = process.cwd();
const V3_DIR = join(ROOT, "public", "audio", "exams", "v3");
const MANIFEST_PATH = join(ROOT, "src", "lib", "eltis-audio-manifest.json");

const TTS_URL = `https://generativelanguage.googleapis.com/v1beta/models/${ELTIS_TTS_STUDIO_MODEL}:generateContent`;
const VERIFY_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent";

function sha256Hex(bufOrStr) {
  return createHash("sha256").update(bufOrStr).digest("hex");
}

function scriptDigest(script) {
  return sha256Hex(
    JSON.stringify({
      id: script.id,
      styleVersion: ELTIS_AUDIO_STYLE_VERSION,
      model: ELTIS_TTS_STUDIO_MODEL,
      speakers: script.speakers,
      turns: script.turns.map((t) => ({
        speaker: t.speaker,
        voiceName: t.voiceName,
        language: t.language,
        text: t.text,
        style: t.style,
      })),
    }),
  );
}

function normalizeWords(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

function wordOverlapRatio(expected, actual) {
  const exp = normalizeWords(expected);
  const act = new Set(normalizeWords(actual));
  if (exp.length === 0) return 0;
  let hits = 0;
  for (const w of exp) {
    if (act.has(w)) hits++;
  }
  return Number((hits / exp.length).toFixed(3));
}

function probeAudio(filePath) {
  const probe = spawnSync(
    "ffprobe",
    ["-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", filePath],
    { encoding: "utf8" },
  );
  if (probe.status !== 0) throw new Error(`ffprobe failed for ${filePath}`);
  const parsed = JSON.parse(probe.stdout);
  const stream = parsed.streams?.[0] || {};
  const vol = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-i", filePath, "-af", "volumedetect", "-f", "null", process.platform === "win32" ? "NUL" : "/dev/null"],
    { encoding: "utf8" },
  );
  const stderr = vol.stderr || "";
  const meanMatch = stderr.match(/mean_volume:\s*([-\d.]+)\s*dB/);
  const maxMatch = stderr.match(/max_volume:\s*([-\d.]+)\s*dB/);
  return {
    durationSec: Number(Number(parsed.format?.duration || 0).toFixed(2)),
    sampleRate: Number(stream.sample_rate || 0),
    channels: Number(stream.channels || 0),
    codec: String(stream.codec_name || "unknown"),
    bitrateKbps: Math.round(Number(parsed.format?.bit_rate || 0) / 1000),
    meanVolumeDb: meanMatch ? Number(meanMatch[1]) : null,
    maxVolumeDb: maxMatch ? Number(maxMatch[1]) : null,
  };
}

function encodeMasteredMp3(wavBuffer, outMp3Path) {
  const tmpWav = `${outMp3Path}.tmp.wav`;
  const tmpMp3 = `${outMp3Path}.tmp.mp3`;
  writeFileSync(tmpWav, wavBuffer);
  try {
    const res = spawnSync(
      "ffmpeg",
      [
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-i",
        tmpWav,
        "-af",
        "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-ar",
        String(ELTIS_AUDIO_SAMPLE_RATE),
        "-ac",
        "1",
        "-c:a",
        "libmp3lame",
        "-b:a",
        "128k",
        tmpMp3,
      ],
      { encoding: "utf8" },
    );
    if (res.status !== 0) {
      throw new Error(`ffmpeg encode failed: ${res.stderr}`);
    }
    renameSync(tmpMp3, outMp3Path);
  } finally {
    if (existsSync(tmpWav)) unlinkSync(tmpWav);
    if (existsSync(tmpMp3)) unlinkSync(tmpMp3);
  }
}

async function synthesizeWithGemini38(apiKey, script) {
  const isDialogue = script.speakers.length > 1;
  const parts = script.turns.map((t) => ({
    text: t.text,
    speechMetadata: isDialogue
      ? { speaker: t.speaker, style: t.style }
      : { style: t.style },
  }));

  const speechConfig = isDialogue
    ? {
        languageCode: "en-US",
        multiSpeakerVoiceConfig: {
          speakerVoiceConfigs: script.speakers.map((sp) => ({
            speaker: sp.speaker,
            voiceConfig: { prebuiltVoiceConfig: { voiceName: sp.voiceName } },
          })),
        },
      }
    : {
        languageCode: "en-US",
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: script.speakers[0].voiceName },
        },
      };

  let lastError = "unknown_error";
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(TTS_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        signal: AbortSignal.timeout(90_000),
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig,
          },
        }),
      });

      if (!res.ok) {
        const detail = redactGeminiSecrets((await res.text().catch(() => "")).slice(0, 220));
        lastError = `HTTP ${res.status}: ${detail}`;
        if (res.status === 401 || res.status === 402 || res.status === 403) {
          throw new Error(lastError);
        }
        await new Promise((r) => setTimeout(r, attempt * 2000));
        continue;
      }

      const json = await res.json();
      const inline = json.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data)?.inlineData;
      if (!inline?.data) {
        lastError = `Empty inlineData (${json.candidates?.[0]?.finishReason || "UNKNOWN"})`;
        await new Promise((r) => setTimeout(r, attempt * 1500));
        continue;
      }

      const raw = Buffer.from(inline.data, "base64");
      const extracted = extractPcm16FromGeminiAudio(raw, inline.mimeType || "audio/wav");
      if (!extracted) {
        lastError = `Unrecognized audio payload (${inline.mimeType || "unknown"})`;
        continue;
      }
      const masteredPcm = masterStudioPcm16(extracted.pcm, extracted.sampleRate);
      const wav = pcm16ToWav(masteredPcm, extracted.sampleRate, extracted.channels);
      return {
        wav,
        generationMethod: isDialogue ? "multi-speaker" : "single-speaker",
        usage: json.usageMetadata || {},
      };
    } catch (err) {
      lastError = redactGeminiSecrets(err instanceof Error ? err.message : String(err));
      if (/HTTP 401|HTTP 402|HTTP 403/.test(lastError)) throw err;
      if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 2000));
    }
  }
  throw new Error(`Studio TTS failed for ${script.id}: ${lastError}`);
}

async function verifyAudioMultimodal(apiKey, mp3Path, script) {
  const bytes = readFileSync(mp3Path);
  const expectedSpeakers = script.speakers.length;
  const res = await fetch(VERIFY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    signal: AbortSignal.timeout(60_000),
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            { inlineData: { mimeType: "audio/mpeg", data: bytes.toString("base64") } },
            {
              text: `Transcribe this English classroom audio verbatim (spell out numbers and percentages as English words, e.g. forty percent, forty-five dollars) and evaluate voice quality. Check the final words and all speaker turns for cutoffs, omissions, or artifacts even if the rest is clear. For omissionsOrArtifacts, use "none" only if no issue was detected. Return ONLY JSON:
{
  "transcript": "verbatim transcription",
  "speakerCount": <integer number of distinct voices>,
  "voiceNaturalness": "natural" | "slightly_synthetic" | "robotic",
  "voicesEqualQuality": true | false,
  "spokenLabelsOrInstructions": true | false,
  "omissionsOrArtifacts": "none or brief description"
}`,
            },
          ],
        },
      ],
      generationConfig: { responseMimeType: "application/json", temperature: 0 },
    }),
  });
  if (!res.ok) {
    return { ok: false, reason: `verify_http_${res.status}` };
  }
  const json = await res.json();
  const raw = json.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  try {
    const parsed = JSON.parse(raw);
    const overlap = wordOverlapRatio(script.transcript, parsed.transcript);
    const qaIssues = getAudioReportIssues(parsed, expectedSpeakers);
    const ok =
      overlap >= 0.85 &&
      qaIssues.length === 0 &&
      parsed.spokenLabelsOrInstructions === false &&
      parsed.voiceNaturalness !== "robotic" &&
      (expectedSpeakers === 1 || parsed.voicesEqualQuality !== false);
    return {
      ok,
      ...(!ok && { reason: qaIssues.length ? qaIssues.join("; ") : "transcript or voice quality check did not pass" }),
      wordOverlap: overlap,
      speakerCount: Number(parsed.speakerCount || 0),
      expectedSpeakers,
      voiceNaturalness: String(parsed.voiceNaturalness || "unknown"),
      voicesEqualQuality: Boolean(parsed.voicesEqualQuality),
      spokenLabelsOrInstructions: Boolean(parsed.spokenLabelsOrInstructions),
      omissionsOrArtifacts: String(parsed.omissionsOrArtifacts || "missing audio quality report"),
    };
  } catch {
    return { ok: false, reason: "verify_parse_error" };
  }
}

function loadManifest() {
  if (!existsSync(MANIFEST_PATH)) {
    return { version: 3, model: ELTIS_TTS_STUDIO_MODEL, stylePromptVersion: ELTIS_AUDIO_STYLE_VERSION, assets: {} };
  }
  try {
    const parsed = JSON.parse(readFileSync(MANIFEST_PATH, "utf8"));
    return {
      version: 3,
      model: ELTIS_TTS_STUDIO_MODEL,
      stylePromptVersion: ELTIS_AUDIO_STYLE_VERSION,
      assets: parsed.assets && typeof parsed.assets === "object" ? parsed.assets : {},
    };
  } catch {
    return { version: 3, model: ELTIS_TTS_STUDIO_MODEL, stylePromptVersion: ELTIS_AUDIO_STYLE_VERSION, assets: {} };
  }
}

function saveManifest(manifest) {
  const tmp = `${MANIFEST_PATH}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  renameSync(tmp, MANIFEST_PATH);
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const onlyArg = args.find((a) => a.startsWith("--only="))?.slice(7);
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) throw new Error("GEMINI_API_KEY is required in environment (.env.local).");

  mkdirSync(V3_DIR, { recursive: true });

  const manifest = loadManifest();
  const scripts = Object.values(ELTIS_LISTENING_SCRIPTS).filter((s) => !onlyArg || s.id === onlyArg);
  if (scripts.length === 0) throw new Error(`No script found for --only=${onlyArg}`);

  let generated = 0;
  let skipped = 0;
  let regeneratedAfterQa = 0;
  const rejected = [];
  let totalInputTokens = 0;
  let totalAudioOutputTokens = 0;

  for (const script of scripts) {
    const sHash = scriptDigest(script);
    const shortHash = sHash.slice(0, 8);
    const existing = manifest.assets[script.id];
    const assetPrefix = `${script.id}-${shortHash}`;
    const currentName = `${assetPrefix}-${existing?.fileSha256?.slice(0, 8)}.mp3`;
    const legacyName = `${assetPrefix}.mp3`;
    const matchesKnownPath = [currentName, legacyName].some(
      (name) => existing?.file === `public/audio/exams/v3/${name}`,
    );
    const currentPath = matchesKnownPath ? join(ROOT, existing.file) : null;

    if (
      !force &&
      existing &&
      existing.scriptSha256 === sHash &&
      existing.model === ELTIS_TTS_STUDIO_MODEL &&
      existing.validationStatus === "verified" &&
      getAudioReportIssues(existing.transcriptVerification, script.speakers.length, { requirePassed: true }).length === 0 &&
      currentPath &&
      existsSync(currentPath) &&
      sha256Hex(readFileSync(currentPath)) === existing.fileSha256
    ) {
      skipped++;
      console.log(`[skip] ${script.id} (${existing.durationSec}s, verified)`);
      continue;
    }

    // Stage candidates on the same filesystem. Do not replace an existing
    // recording or its manifest entry if both verification attempts fail.
    const tempDir = mkdtempSync(join(V3_DIR, ".qa-"));
    const candidatePath = join(tempDir, "candidate.mp3");
    try {
      let accepted = false;
      for (let qaAttempt = 1; qaAttempt <= 2; qaAttempt++) {
        console.log(`[gen ${qaAttempt}/2] ${script.id} (${script.mode}, speakers=${script.speakers.map((s) => `${s.speaker}:${s.voiceName}`).join(",")})...`);
        const { wav, generationMethod, usage } = await synthesizeWithGemini38(apiKey, script);
        totalInputTokens += Number(usage.promptTokenCount || 0);
        totalAudioOutputTokens += Number(usage.candidatesTokenCount || 0);

        encodeMasteredMp3(wav, candidatePath);
        const probed = probeAudio(candidatePath);
        const qa = await verifyAudioMultimodal(apiKey, candidatePath, script);

        console.log(
          `  -> dur=${probed.durationSec}s | mean=${probed.meanVolumeDb}dB | max=${probed.maxVolumeDb}dB | qa.ok=${qa.ok} | overlap=${qa.wordOverlap} | speakers=${qa.speakerCount}/${script.speakers.length} | nat=${qa.voiceNaturalness}`,
        );

        if (!qa.ok) {
          const reason = qa.reason || qa.omissionsOrArtifacts || "unknown QA failure";
          console.warn(`  [QA rejected] ${script.id}: ${reason}`);
          if (qaAttempt === 1) regeneratedAfterQa++;
          continue;
        }

        // A different byte stream gets a different URL so clients cannot replay
        // a cached copy of the old recording after regeneration.
        const fileSha256 = sha256Hex(readFileSync(candidatePath));
        const fileName = `${assetPrefix}-${fileSha256.slice(0, 8)}.mp3`;
        renameSync(candidatePath, join(V3_DIR, fileName));
        manifest.assets[script.id] = {
          id: script.id,
          part: script.part,
          mode: script.mode,
          file: `public/audio/exams/v3/${fileName}`,
          url: `/audio/exams/v3/${fileName}`,
          model: ELTIS_TTS_STUDIO_MODEL,
          generationMethod,
          speakers: script.speakers,
          language: "en-US",
          scriptSha256: sHash,
          fileSha256,
          version: 3,
          stylePromptVersion: ELTIS_AUDIO_STYLE_VERSION,
          ...probed,
          generatedAt: new Date().toISOString(),
          validationStatus: "verified",
          transcriptVerification: qa,
        };
        saveManifest(manifest);
        generated++;
        accepted = true;
        break;
      }
      if (!accepted) rejected.push(script.id);
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  }

  const estCostUsd = (totalInputTokens / 1e6) * 1.0 + (totalAudioOutputTokens / 1e6) * 9.0;
  console.log(
    JSON.stringify(
      {
        totalScripts: scripts.length,
        generated,
        skipped,
        rejected,
        regeneratedAfterQa,
        totalInputTokens,
        totalAudioOutputTokens,
        estimatedTtsCostUsd: Number(estCostUsd.toFixed(4)),
      },
      null,
      2,
    ),
  );
  if (rejected.length > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error(redactGeminiSecrets(err instanceof Error ? err.message : String(err)));
  process.exit(1);
});
