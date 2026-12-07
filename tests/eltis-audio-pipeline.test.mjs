import test from "node:test";
import { getAudioReportIssues } from "../scripts/eltis-audio-qa.mjs";
import assert from "node:assert/strict";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { eltisCoachBank } from "../src/lib/eltis-coach-bank.ts";
import { ELTIS_LISTENING_SCRIPTS } from "../src/lib/eltis-listening-scripts.ts";
import { ELTIS_STUDY_TOPICS } from "../src/lib/eltis-study-topics.ts";
import { splitTextForTts } from "../src/lib/eltis-gemini-shared.ts";
import {
  checkDistributedEltisRateLimit,
  checkEltisRateLimit,
  resetEltisRateLimitsForTests,
} from "../src/lib/eltis-rate-limit.ts";
import {
  ELTIS_TTS_CHAT_MODEL,
  ELTIS_TTS_STUDIO_MODEL,
  getChatTtsModels,
  getEltisStimulusRate,
} from "../src/lib/eltis-voice-policy.ts";

const ROOT = process.cwd();

test("ELTiS voice policy enforces Gemini 3.8 Flash TTS for studio and Flash-Lite for chat", () => {
  assert.equal(ELTIS_TTS_STUDIO_MODEL, "gemini-3.8-flash-tts");
  assert.equal(ELTIS_TTS_CHAT_MODEL, "gemini-3.8-flash-lite-tts");
  assert.equal(getChatTtsModels("fast")[0], "gemini-3.8-flash-lite-tts");
  assert.equal(getChatTtsModels("expressive")[0], "gemini-3.8-flash-tts");
});

function collectFiles(dir, matcher) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectFiles(full, matcher));
    } else if (matcher(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

test("ALL src/components/eltis-mode/ and src/lib/eltis-*.ts files never use browser SpeechSynthesisUtterance fallback", () => {
  const eltisComponentFiles = collectFiles(
    join(ROOT, "src", "components", "eltis-mode"),
    (name) => name.endsWith(".ts") || name.endsWith(".tsx"),
  );
  const eltisLibFiles = collectFiles(
    join(ROOT, "src", "lib"),
    (name) => name.startsWith("eltis-") && name.endsWith(".ts"),
  );
  const targets = [...eltisComponentFiles, ...eltisLibFiles];
  assert.ok(targets.length >= 20);
  for (const fullPath of targets) {
    const src = readFileSync(fullPath, "utf8");
    assert.doesNotMatch(
      src,
      /new\s+SpeechSynthesisUtterance|window\.speechSynthesis/i,
      `${fullPath} must not use browser speechSynthesis`,
    );
  }
});

test("ELTiS API routes never accept client-supplied API keys, enforce eligibility and distributed rate limiting", () => {
  for (const rel of ["src/app/api/eltis-tts/route.ts", "src/app/api/eltis-tutor/route.ts"]) {
    const src = readFileSync(join(ROOT, rel), "utf8");
    assert.doesNotMatch(src, /customApiKey|customGeminiKey/);
    assert.match(src, /checkDistributedEltisRateLimit/);
    assert.match(src, /isEltisFocusEligible/);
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

test("checkDistributedEltisRateLimit uses sparky_rate_windows CAS updates when DB client is available", async () => {
  resetEltisRateLimitsForTests();
  const rows = new Map();
  const mockDb = {
    from() {
      const filters = {};
      const chain = {
        select() {
          return chain;
        },
        eq(col, val) {
          filters[col] = val;
          return chain;
        },
        async maybeSingle() {
          const key = `${filters.account_key}:${filters.action}:${filters.window_start}`;
          const used = rows.get(key);
          if (used === undefined) return { data: null, error: null };
          if (filters.used !== undefined && filters.used !== used) return { data: null, error: null };
          return { data: { used }, error: null };
        },
        async insert(row) {
          const key = `${row.account_key}:${row.action}:${row.window_start}`;
          if (rows.has(key)) return { error: { code: "23505" } };
          rows.set(key, row.used);
          return { error: null };
        },
        update(patch) {
          return {
            eq(col, val) {
              filters[col] = val;
              return this;
            },
            select() {
              return {
                async maybeSingle() {
                  const key = `${filters.account_key}:${filters.action}:${filters.window_start}`;
                  const cur = rows.get(key);
                  if (cur !== filters.used) return { data: null, error: null };
                  rows.set(key, patch.used);
                  return { data: { used: patch.used }, error: null };
                },
              };
            },
          };
        },
      };
      return chain;
    },
  };

  const cfg = { maxRequests: 2, windowMs: 60_000, maxConcurrent: 1 };
  const a1 = await checkDistributedEltisRateLimit("u-dist", "eltis-tutor", cfg, { now: 60_000, db: mockDb });
  assert.equal(a1.ok, true);
  if (a1.ok) a1.release();

  const a2 = await checkDistributedEltisRateLimit("u-dist", "eltis-tutor", cfg, { now: 60_100, db: mockDb });
  assert.equal(a2.ok, true);
  if (a2.ok) a2.release();

  const a3 = await checkDistributedEltisRateLimit("u-dist", "eltis-tutor", cfg, { now: 60_200, db: mockDb });
  assert.equal(a3.ok, false);
  if (!a3.ok) assert.equal(a3.reason, "rate_limit");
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
    assert.match(src, /Mais informações|Entender melhor/, `${rel} must render 'Mais informações' or 'Entender melhor' disclosure`);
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
  assert.match(dashSrc, /state\.planDuration \?\? 150/);
  assert.match(dashSrc, /StudyPlanDuration/);
  assert.match(dashSrc, /eltis-plan-donut/);

  const strategySrc = readFileSync(
    join(ROOT, "src/components/eltis-mode/eltis-strategy-hub.tsx"),
    "utf8",
  );
  assert.doesNotMatch(strategySrc, /grammar-621|704\+/);
  assert.match(strategySrc, /grammar-core/);
});

test("getEltisStimulusRate slows down overly fast studio audios while keeping normal ones at 1x", () => {
  assert.equal(getEltisStimulusRate("bell-work"), 1);
  assert.equal(getEltisStimulusRate("math-ratio"), 1);
  assert.equal(getEltisStimulusRate(undefined), 1);

  for (const fastId of [
    "ec-l17-debate-schedule",
    "ec-l05-sub-english",
    "ec-x-deadline-ext",
    "lab-safety",
    "ec-x-science-slides",
    "ec-l03-bio-report",
  ]) {
    const rate = getEltisStimulusRate(fastId);
    assert.ok(rate >= 0.72 && rate < 1, `${fastId} should be normalized within [0.72, 1), got ${rate}`);
  }
});

test("audio QA rejects incomplete or failed reports, cutoffs, and incorrect speaker counts", () => {
  const clean = { ok: true, speakerCount: 2, omissionsOrArtifacts: " None " };
  const check = (report) => getAudioReportIssues(report, 2, { requirePassed: true });
  assert.deepEqual(check(clean), []);
  assert.match(check(null).join(), /missing transcript verification/);
  assert.match(check({ ...clean, ok: false }).join(), /did not pass/);
  assert.match(check({ ...clean, ok: undefined }).join(), /did not pass/);
  assert.match(check({ ...clean, wordOverlap: 1, omissionsOrArtifacts: "Audio ends abruptly mid-sentence" }).join(), /abruptly/);
  assert.match(check({ ...clean, omissionsOrArtifacts: "" }).join(), /missing omissions/);
  assert.match(check({ ...clean, omissionsOrArtifacts: undefined }).join(), /missing omissions/);
  assert.match(check({ ...clean, speakerCount: 3 }).join(), /speaker count 3\/2/);
  assert.match(check({ ...clean, speakerCount: "2" }).join(), /speaker count missing or invalid/);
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
        speakerCount: Number(process.env.TEST_ELTIS_SPEAKERS), voiceNaturalness: "natural", voicesEqualQuality: true,
        spokenLabelsOrInstructions: false,
        omissionsOrArtifacts: process.env.TEST_ELTIS_QA_REPORT,
      }) }] } }] });
    };
  `);

  const run = (report, options = [], speakers = 1) => spawnSync(process.execPath, [
    "--import", mockPath, join(ROOT, "scripts/generate-eltis-listening-audio.mjs"), `--only=${id}`, ...options,
  ], {
    cwd: tmp,
    encoding: "utf8",
    env: { ...process.env, GEMINI_API_KEY: "fixture-not-a-key", TEST_ELTIS_QA_REPORT: report, TEST_ELTIS_SPEAKERS: String(speakers) },
    timeout: 30_000,
  });

  const refused = run("Audio ends abruptly mid-sentence");
  assert.equal(refused.status, 1, refused.stderr);
  assert.match(refused.stdout, /overlap=1/);
  assert.equal(refused.stderr.match(/\[QA rejected\]/g)?.length, 2, refused.stderr);
  assert.equal(readFileSync(manifestPath, "utf8"), originalManifest);
  assert.deepEqual(readFileSync(join(tmp, originalEntry.file)), originalBytes);
  assert.equal(readdirSync(audioDir).length, 1);

  const wrongSpeakers = run("None", [], 2);
  assert.equal(wrongSpeakers.status, 1, wrongSpeakers.stderr);
  assert.match(wrongSpeakers.stderr, /speaker count 2\/1/);
  assert.equal(readFileSync(manifestPath, "utf8"), originalManifest);
  assert.deepEqual(readFileSync(join(tmp, originalEntry.file)), originalBytes);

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

test("audit --strict-qa reads transcriptVerification rather than a stale qa field", (t) => {
  const tmp = mkdtempSync(join(tmpdir(), "eltis-audit-test-"));
  t.after(() => rmSync(tmp, { force: true, recursive: true }));
  mkdirSync(join(tmp, "src/lib"), { recursive: true });
  copyFileSync(join(ROOT, "src/lib/eltis-bank.ts"), join(tmp, "src/lib/eltis-bank.ts"));
  symlinkSync(join(ROOT, "public"), join(tmp, "public"), "junction");

  const manifest = JSON.parse(readFileSync(join(ROOT, "src/lib/eltis-audio-manifest.json"), "utf8"));
  const ids = ["bell-work", "lab-safety", "ec-l03-bio-report"];
  const reports = ids.map((id) => manifest.assets[id].transcriptVerification);
  for (const [index, id] of ids.entries()) manifest.assets[id].qa = reports[index];
  delete manifest.assets[ids[0]].transcriptVerification;
  manifest.assets[ids[1]].transcriptVerification = { ...reports[1], ok: false };
  manifest.assets[ids[2]].transcriptVerification = { ...reports[2], speakerCount: 99 };
  writeFileSync(join(tmp, "src/lib/eltis-audio-manifest.json"), JSON.stringify(manifest));

  const args = [join(ROOT, "scripts/audit-eltis-audio.mjs")];
  const options = { cwd: tmp, encoding: "utf8", timeout: 30_000 };
  const standard = spawnSync(process.execPath, args, options);
  const strict = spawnSync(process.execPath, [...args, "--strict-qa"], options);
  assert.equal(standard.status, 0, standard.stderr);
  assert.equal(strict.status, 1, strict.stderr);
  const summary = JSON.parse(strict.stdout);
  assert.equal(summary.errorCount, summary.qaPendingRegenCount);
  for (const [index, issue] of ["missing transcript verification report", "verification did not pass", "speaker count 99/"].entries()) {
    assert.ok(summary.qaPendingRegen.some((warning) => warning.includes(ids[index]) && warning.includes(issue)));
  }
});
