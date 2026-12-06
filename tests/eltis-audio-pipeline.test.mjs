import test from "node:test";
import { hasCleanAudioReport } from "../scripts/eltis-audio-qa.mjs";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { eltisCoachBank } from "../src/lib/eltis-coach-bank.ts";
import { ELTIS_LISTENING_SCRIPTS } from "../src/lib/eltis-listening-scripts.ts";
import { ELTIS_STUDY_TOPICS } from "../src/lib/eltis-study-topics.ts";
import { splitTextForTts } from "../src/lib/eltis-gemini-shared.ts";
import { checkEltisRateLimit, resetEltisRateLimitsForTests } from "../src/lib/eltis-rate-limit.ts";
import {
  ELTIS_TTS_CHAT_MODEL,
  ELTIS_TTS_STUDIO_MODEL,
  getChatTtsModels,
} from "../src/lib/eltis-voice-policy.ts";

const ROOT = process.cwd();

test("ELTiS voice policy enforces Gemini 3.8 Flash TTS for studio and Flash-Lite for chat", () => {
  assert.equal(ELTIS_TTS_STUDIO_MODEL, "gemini-3.8-flash-tts");
  assert.equal(ELTIS_TTS_CHAT_MODEL, "gemini-3.8-flash-lite-tts");
  assert.equal(getChatTtsModels("fast")[0], "gemini-3.8-flash-lite-tts");
  assert.equal(getChatTtsModels("expressive")[0], "gemini-3.8-flash-tts");
});

test("eltis-coach-audio and eltis-lessons never use browser SpeechSynthesisUtterance fallback", () => {
  for (const rel of [
    "src/lib/eltis-coach-audio.ts",
    "src/components/eltis-mode/eltis-lessons.tsx",
  ]) {
    const src = readFileSync(join(ROOT, rel), "utf8");
    assert.doesNotMatch(src, /new\s+SpeechSynthesisUtterance|window\.speechSynthesis/i, `${rel} must not use browser speechSynthesis`);
  }
});

test("ELTiS API routes never accept client-supplied API keys and enforce rate limiting", () => {
  for (const rel of ["src/app/api/eltis-tts/route.ts", "src/app/api/eltis-tutor/route.ts"]) {
    const src = readFileSync(join(ROOT, rel), "utf8");
    assert.doesNotMatch(src, /customApiKey|customGeminiKey/);
    assert.match(src, /checkEltisRateLimit/);
  }
});

test("splitTextForTts segments long tutor explanations (>1400 chars) without silent truncation", () => {
  const longText = Array.from(
    { length: 28 },
    (_, i) => `Esta é a explicação pedagógica número ${i + 1} sobre concordância verbal no ELTiS 2.0.`,
  ).join(" ");
  assert.ok(longText.length > 2000);
  const chunks = splitTextForTts(longText, 1000, 4);
  assert.ok(chunks.length >= 2 && chunks.length <= 4);
  for (const c of chunks) {
    assert.ok(c.length <= 1000);
  }
  assert.equal(chunks.join(" ").length, longText.replace(/ELTiS/g, "Eltis").length);
});

test("checkEltisRateLimit enforces per-user rate and concurrency caps cleanly", () => {
  resetEltisRateLimitsForTests();
  const r1 = checkEltisRateLimit("u1", "tts", { maxRequests: 2, windowMs: 60_000, maxConcurrent: 1 }, 1000);
  assert.equal(r1.ok, true);
  // Concurrent request blocked
  const r2 = checkEltisRateLimit("u1", "tts", { maxRequests: 2, windowMs: 60_000, maxConcurrent: 1 }, 1001);
  assert.equal(r2.ok, false);
  if (r1.ok) r1.release();

  const r3 = checkEltisRateLimit("u1", "tts", { maxRequests: 2, windowMs: 60_000, maxConcurrent: 1 }, 1002);
  assert.equal(r3.ok, true);
  if (r3.ok) r3.release();

  // 3rd request within window hits rate limit
  const r4 = checkEltisRateLimit("u1", "tts", { maxRequests: 2, windowMs: 60_000, maxConcurrent: 1 }, 1003);
  assert.equal(r4.ok, false);
  resetEltisRateLimitsForTests();
});

test("100% of Listening items have verified Gemini 3.8 Flash TTS audio and distinct dialogue voices", () => {
  const manifestPath = join(ROOT, "src", "lib", "eltis-audio-manifest.json");
  assert.ok(existsSync(manifestPath), "eltis-audio-manifest.json must exist");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const listeningItems = eltisCoachBank.filter((i) => i.section === "Listening");
  assert.ok(listeningItems.length >= 44);

  for (const item of listeningItems) {
    assert.ok(item.audioId, `${item.id} missing audioId`);
    const script = ELTIS_LISTENING_SCRIPTS[item.audioId];
    assert.ok(script, `Missing structured script for ${item.audioId}`);
    const asset = manifest.assets?.[item.audioId];
    assert.ok(asset, `Missing manifest asset for ${item.audioId}`);
    assert.equal(asset.model, ELTIS_TTS_STUDIO_MODEL, `${item.audioId} must use ${ELTIS_TTS_STUDIO_MODEL}`);
    assert.ok(existsSync(join(ROOT, asset.file)), `Missing file ${asset.file}`);
    if (script.mode === "dialogue") {
      const voices = new Set(script.speakers.map((s) => s.voiceName));
      assert.ok(voices.size >= 2, `Dialogue ${item.audioId} must use >=2 distinct voices`);
    }
  }

  for (const topic of ELTIS_STUDY_TOPICS) {
    for (const pt of topic.points ?? []) {
      assert.ok(pt.audioId, `Topic ${topic.id} point missing audioId`);
      const asset = manifest.assets?.[pt.audioId];
      assert.ok(asset, `Missing manifest asset for topic example ${pt.audioId}`);
      assert.equal(asset.model, ELTIS_TTS_STUDIO_MODEL);
      const assetPath = join(ROOT, asset.file);
      assert.ok(existsSync(assetPath), `Missing file ${asset.file}`);
      assert.ok(statSync(assetPath).size > 1000, `Audio file unexpectedly small: ${asset.file}`);
    }
  }
});

test("Pedagogy UX, Pinky live-context awareness, anti-spoiler guard, and 2h30 plan wiring stay intact", () => {
  for (const rel of [
    "src/components/eltis-mode/eltis-drill-studio.tsx",
    "src/components/eltis-mode/eltis-exam-center.tsx",
    "src/components/lesson-player.tsx",
  ]) {
    const src = readFileSync(join(ROOT, rel), "utf8");
    assert.match(src, /Mais informações/, `${rel} must render 'Mais informações' disclosure`);
    assert.match(src, /Perguntar à Pinky/, `${rel} must include 'Perguntar à Pinky' CTA`);
    assert.match(src, /eltis-pinky-cta/, `${rel} must style Pinky CTA with .eltis-pinky-cta`);
  }

  const sidebarSrc = readFileSync(
    join(ROOT, "src/components/eltis-mode/eltis-professor-sidebar.tsx"),
    "utf8",
  );
  assert.match(sidebarSrc, /eltis-context-pill/);
  assert.match(sidebarSrc, /Vendo agora:/);
  assert.match(sidebarSrc, /Não entendi, explica de outro jeito/);

  const routeSrc = readFileSync(join(ROOT, "src/app/api/eltis-tutor/route.ts"), "utf8");
  assert.match(routeSrc, /isUncheckedItem/);
  assert.match(routeSrc, /textContainsAnswerLeak/);
  assert.match(routeSrc, /examActive/);
  assert.match(routeSrc, /activeStudyContext/);
  assert.match(routeSrc, /buildTutorSystemContext/);

  const dashSrc = readFileSync(
    join(ROOT, "src/components/eltis-mode/eltis-dashboard.tsx"),
    "utf8",
  );
  assert.match(dashSrc, /useState<StudyPlanDuration>\(150\)/);
  assert.match(dashSrc, /eltis-plan-donut/);

  const strategySrc = readFileSync(
    join(ROOT, "src/components/eltis-mode/eltis-strategy-hub.tsx"),
    "utf8",
  );
  assert.doesNotMatch(strategySrc, /grammar-621|704\+/);
  assert.match(strategySrc, /grammar-core/);
});

test("audio QA rejects omissions, abrupt endings, and missing verification evidence", () => {
  assert.equal(hasCleanAudioReport({ omissionsOrArtifacts: " None " }), true);
  for (const report of [
    { ok: true, wordOverlap: 1, omissionsOrArtifacts: "Audio ends abruptly mid-sentence" },
    { ok: true, wordOverlap: 0.987, omissionsOrArtifacts: "audio cuts off abruptly at the end" },
    { ok: true, wordOverlap: 0.93, omissionsOrArtifacts: "omits not before the final instruction" },
    { ok: true, omissionsOrArtifacts: "" },
    { ok: true },
    null,
  ]) {
    assert.equal(hasCleanAudioReport(report), false);
  }
});

test("rejected CLI synthesis preserves published audio; accepted synthesis gets a new URL", (t) => {
  if (["ffmpeg", "ffprobe"].some((cmd) => spawnSync(cmd, ["-version"]).status !== 0)) {
    t.skip("FFmpeg and ffprobe are needed for the audio generation integration test");
    return;
  }

  const id = "exchange-orientation";
  const tmp = mkdtempSync(join(tmpdir(), "eltis-audio-test-"));
  t.after(() => rmSync(tmp, { force: true, recursive: true }));
  const audioDir = join(tmp, "public/audio/exams/v3");
  const manifestPath = join(tmp, "src/lib/eltis-audio-manifest.json");
  mkdirSync(audioDir, { recursive: true });
  mkdirSync(join(tmp, "src/lib"), { recursive: true });
  const sourceManifest = JSON.parse(readFileSync(join(ROOT, "src/lib/eltis-audio-manifest.json"), "utf8"));
  const sourceEntry = sourceManifest.assets[id];
  const originalEntry = {
    ...sourceEntry,
    transcriptVerification: {
      ...sourceEntry.transcriptVerification,
      ok: true,
      omissionsOrArtifacts: "Audio ends abruptly mid-sentence",
    },
  };
  const originalBytes = readFileSync(join(ROOT, originalEntry.file));
  const originalManifest = JSON.stringify({ ...sourceManifest, assets: { [id]: originalEntry } });
  writeFileSync(join(tmp, originalEntry.file), originalBytes);
  writeFileSync(manifestPath, originalManifest);

  // Exercise the real CLI and MP3 encoder with deterministic local responses.
  // No request leaves the test process; the waveform stands in for synthesized speech.
  const mockPath = join(tmp, "mock-gemini.mjs");
  writeFileSync(mockPath, `
    const pcm = Buffer.alloc(24000 * 4 * 2);
    for (let i = 0; i < pcm.length / 2; i++) {
      pcm.writeInt16LE(Math.round(Math.sin(2 * Math.PI * 440 * i / 24000) * 4000), i * 2);
    }
    globalThis.fetch = async (url) => {
      if (String(url).includes("flash-tts:generateContent")) {
        return Response.json({ candidates: [{ content: { parts: [{
          inlineData: { mimeType: "audio/L16;rate=24000", data: pcm.toString("base64") },
        }] } }] });
      }
      if (!String(url).includes("flash:generateContent")) throw new Error("Unexpected request");
      return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify({
        transcript: ${JSON.stringify(ELTIS_LISTENING_SCRIPTS[id].transcript)},
        speakerCount: 1, voiceNaturalness: "natural", voicesEqualQuality: true,
        spokenLabelsOrInstructions: false,
        omissionsOrArtifacts: process.env.TEST_ELTIS_QA_REPORT,
      }) }] } }] });
    };
  `);

  const run = (report, options = []) => spawnSync(process.execPath, [
    "--import", mockPath, join(ROOT, "scripts/generate-eltis-listening-audio.mjs"), `--only=${id}`, ...options,
  ], {
    cwd: tmp,
    encoding: "utf8",
    env: { ...process.env, GEMINI_API_KEY: "fixture-not-a-key", TEST_ELTIS_QA_REPORT: report },
    timeout: 30_000,
  });

  const refused = run("Audio ends abruptly mid-sentence");
  assert.equal(refused.status, 1, refused.stderr);
  assert.match(refused.stdout, /overlap=1/);
  assert.equal(refused.stderr.match(/\[QA rejected\]/g)?.length, 2, refused.stderr);
  assert.equal(readFileSync(manifestPath, "utf8"), originalManifest);
  assert.deepEqual(readFileSync(join(tmp, originalEntry.file)), originalBytes);
  assert.equal(readdirSync(audioDir).length, 1);

  const passed = run("None", ["--force"]);
  assert.equal(passed.status, 0, passed.stderr);
  const revised = JSON.parse(readFileSync(manifestPath, "utf8")).assets[id];
  assert.equal(revised.validationStatus, "verified");
  assert.notEqual(revised.url, originalEntry.url);
  assert.ok(existsSync(join(tmp, revised.file)));
  assert.deepEqual(readFileSync(join(tmp, originalEntry.file)), originalBytes);
  const skipped = run("None");
  assert.equal(skipped.status, 0, skipped.stderr);
  assert.match(skipped.stdout, /\[skip\]/);
});
