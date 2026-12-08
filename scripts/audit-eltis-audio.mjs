import { createHash } from "node:crypto";
import { getAudioReportIssues } from "./eltis-audio-qa.mjs";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { eltisCoachBank } from "../src/lib/eltis-coach-bank.ts";
import { ELTIS_LISTENING_SCRIPTS } from "../src/lib/eltis-listening-scripts.ts";
import { ELTIS_STUDY_TOPICS } from "../src/lib/eltis-study-topics.ts";
import { ELTIS_AUDIO_STYLE_VERSION, ELTIS_TTS_STUDIO_MODEL } from "../src/lib/eltis-voice-policy.ts";

const ROOT = process.cwd();
const MANIFEST_PATH = join(ROOT, "src", "lib", "eltis-audio-manifest.json");
const LEGACY_BANK_PATH = join(ROOT, "src", "lib", "eltis-bank.ts");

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

const errors = [];

if (!existsSync(MANIFEST_PATH)) {
  console.error("FAIL: src/lib/eltis-audio-manifest.json does not exist.");
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(MANIFEST_PATH, "utf8"));
const assets = manifest.assets || {};

// 1. Check 100% of eltisCoachBank Listening items
const listeningItems = eltisCoachBank.filter((item) => item.section === "Listening");
for (const item of listeningItems) {
  if (!item.audioId) {
    errors.push(`Listening item ${item.id} is missing audioId`);
    continue;
  }
  if (!ELTIS_LISTENING_SCRIPTS[item.audioId]) {
    errors.push(`Listening item ${item.id} references unknown script ${item.audioId}`);
  }
  if (!assets[item.audioId]) {
    errors.push(`Listening item ${item.id} references ungenerated manifest asset ${item.audioId}`);
  }
}

// 2. Check legacy eltis-bank.ts audioIds
const legacySrc = readFileSync(LEGACY_BANK_PATH, "utf8");
for (const match of legacySrc.matchAll(/listen\("el-l\d+",\s*"([a-z0-9-]+)"/g)) {
  const audioId = match[1];
  if (!assets[audioId]) {
    errors.push(`Legacy eltis-bank item references missing manifest asset ${audioId}`);
  }
}

// 2b. Check 100% of ELTIS_STUDY_TOPICS example audioIds
for (const topic of ELTIS_STUDY_TOPICS) {
  for (const pt of topic.points ?? []) {
    if (!pt.audioId || !assets[pt.audioId]) {
      errors.push(`Study topic ${topic.id} example missing manifest asset ${pt.audioId || "NONE"}`);
    }
  }
  if (Array.isArray(topic.examples)) {
    for (const ex of topic.examples) {
      if (ex.audioId && !assets[ex.audioId]) {
        errors.push(`Study topic ${topic.id} extra example missing manifest asset ${ex.audioId}`);
      }
    }
  }
}

// 3. Validate every asset in manifest
let verifiedCount = 0;
let dialogueCount = 0;
let totalDurationSec = 0;

const strictQa = process.argv.some((arg) => arg === "--strict-qa" || arg === "--strict");
const qaPendingRegen = [];

for (const [id, script] of Object.entries(ELTIS_LISTENING_SCRIPTS)) {
  const entry = assets[id];
  if (!entry) {
    errors.push(`Script ${id} missing from eltis-audio-manifest.json`);
    continue;
  }
  if (entry.model !== ELTIS_TTS_STUDIO_MODEL) {
    errors.push(`Asset ${id} uses disallowed model ${entry.model} (expected ${ELTIS_TTS_STUDIO_MODEL})`);
  }
  const expectedScriptHash = scriptDigest(script);
  if (entry.scriptSha256 !== expectedScriptHash) {
    errors.push(`Asset ${id} scriptSha256 mismatch (audio stale vs script)`);
  }
  const diskPath = join(ROOT, entry.file);
  if (!existsSync(diskPath)) {
    errors.push(`Asset ${id} file missing on disk: ${entry.file}`);
    continue;
  }
  const actualFileHash = sha256Hex(readFileSync(diskPath));
  if (entry.fileSha256 !== actualFileHash) {
    errors.push(`Asset ${id} fileSha256 mismatch on disk`);
  }
  const minDur = id.startsWith("topic-ex-") ? 1.5 : 3;
  if (typeof entry.durationSec !== "number" || entry.durationSec < minDur || entry.durationSec > 120) {
    errors.push(`Asset ${id} implausible duration: ${entry.durationSec}s`);
  }
  if (typeof entry.maxVolumeDb === "number" && entry.maxVolumeDb > -0.5) {
    errors.push(`Asset ${id} possible clipping: maxVolumeDb=${entry.maxVolumeDb}`);
  }
  if (entry.validationStatus !== "verified") {
    errors.push(`Asset ${id} validationStatus is "${entry.validationStatus}" (expected "verified")`);
  }
  const qaIssues = getAudioReportIssues(entry.transcriptVerification, script.speakers.length, { requirePassed: true });
  if (qaIssues.length > 0) {
    qaPendingRegen.push(`Asset ${id} requires audio review: ${qaIssues.join("; ")}`);
  }
  if (script.mode === "dialogue") {
    dialogueCount++;
    const distinctVoices = new Set(script.speakers.map((s) => s.voiceName));
    if (distinctVoices.size < 2) {
      errors.push(`Dialogue ${id} does not use 2 distinct voices`);
    }
  }
  // Decode verification via ffprobe if available
  const probe = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", diskPath], { encoding: "utf8" });
  if (probe.status === 0) {
    const dur = Number(probe.stdout.trim());
    if (!Number.isFinite(dur) || dur < minDur) {
      errors.push(`Asset ${id} failed ffprobe decode check (dur=${dur})`);
    }
  }
  if (entry.validationStatus === "verified" && qaIssues.length === 0) {
    verifiedCount++;
  }
  totalDurationSec += entry.durationSec || 0;
}

const summary = {
  listeningItemsChecked: listeningItems.length,
  uniqueScripts: Object.keys(ELTIS_LISTENING_SCRIPTS).length,
  verifiedAssets: verifiedCount,
  dialogueAssets: dialogueCount,
  totalDurationMinutes: Number((totalDurationSec / 60).toFixed(2)),
  modelPolicy: ELTIS_TTS_STUDIO_MODEL,
  reviewCount: qaPendingRegen.length,
  qaPendingRegenCount: qaPendingRegen.length,
  qaPendingRegen,
  errorCount: errors.length + (strictQa ? qaPendingRegen.length : 0),
};

console.log(JSON.stringify(summary, null, 2));
for (const flag of qaPendingRegen) console.error(strictQa ? "ERROR:" : "REVIEW:", flag);
for (const err of errors) console.error("ERROR:", err);
if (summary.errorCount > 0) process.exitCode = 1;
