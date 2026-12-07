import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { ELTIS_DEMO_VIDEOS } from "../src/lib/eltis-demo-videos.ts";
import { redactGeminiSecrets } from "../src/lib/eltis-gemini-shared.ts";

const ROOT = process.cwd();
const OUT_DIR = join(ROOT, "public", "videos", "eltis");
const MANIFEST_PATH = join(ROOT, "src", "lib", "eltis-demo-video-manifest.json");
const INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const MODEL = "gemini-omni-1.2-flash";
const REQUEST_TIMEOUT_MS = 600_000;
const MAX_ATTEMPTS = 2;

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

function getApiKey() {
  const localEnv = loadEnvLocal();
  const apiKey = (process.env.GEMINI_API_KEY || localEnv.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY in environment or .env.local");
  }
  return apiKey;
}

function parseArg(args, flag, fallback) {
  const idx = args.indexOf(flag);
  if (idx >= 0 && args[idx + 1]) return args[idx + 1];
  const eq = args.find((a) => a.startsWith(`${flag}=`));
  return eq ? eq.slice(flag.length + 1) : fallback;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractVideoBase64(payload) {
  if (payload?.output_video?.data && typeof payload.output_video.data === "string") {
    return payload.output_video.data;
  }
  const steps = Array.isArray(payload?.steps) ? payload.steps : [];
  for (const step of steps) {
    if (step?.type !== "model_output") continue;
    const content = Array.isArray(step?.content) ? step.content : [];
    for (const part of content) {
      if (part?.type === "video" && typeof part?.data === "string" && part.data.length > 0) {
        return part.data;
      }
    }
  }
  return null;
}

async function generateDemoClip({ apiKey, brief, resolution, durationSec }) {
  const refPath = join(ROOT, "public", brief.referenceImage.replace(/^\//, ""));
  if (!existsSync(refPath)) {
    throw new Error(`Reference image not found for ${brief.episodeId}: ${refPath}`);
  }
  const imageBase64 = readFileSync(refPath).toString("base64");

  let lastError = "empty_video_output";
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(INTERACTIONS_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        body: JSON.stringify({
          model: MODEL,
          input: [
            { type: "image", data: imageBase64, mime_type: "image/png" },
            { type: "text", text: brief.omniPrompt },
          ],
          response_format: {
            type: "video",
            aspect_ratio: "16:9",
            resolution,
            duration: `${durationSec}s`,
          },
        }),
      });

      if (!res.ok) {
        const errBody = redactGeminiSecrets((await res.text().catch(() => "")).slice(0, 300));
        lastError = `${MODEL} HTTP ${res.status}: ${errBody}`;
        if (res.status === 401 || res.status === 402 || res.status === 403) {
          throw new Error(lastError);
        }
        if ((res.status >= 500 || res.status === 429 || res.status === 408) && attempt < MAX_ATTEMPTS) {
          console.warn(`  [retry ${attempt}/${MAX_ATTEMPTS - 1}] ${brief.episodeId}: ${lastError}`);
          await sleep(4_000 * attempt);
          continue;
        }
        throw new Error(lastError);
      }

      const data = await res.json();
      const b64 = extractVideoBase64(data);
      if (!b64) {
        throw new Error(`No video data returned for ${brief.episodeId} (status=${data?.status ?? "unknown"})`);
      }

      return {
        mp4Buffer: Buffer.from(b64, "base64"),
        interactionId: typeof data?.id === "string" ? data.id : null,
      };
    } catch (err) {
      lastError = redactGeminiSecrets(err instanceof Error ? err.message : String(err));
      if (attempt < MAX_ATTEMPTS && !/HTTP 40[123]/.test(lastError)) {
        await sleep(3_000 * attempt);
        continue;
      }
      throw new Error(lastError);
    }
  }
  throw new Error(lastError);
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const force = args.includes("--force");
  const onlyId = parseArg(args, "--only", null);
  const resolution = parseArg(args, "--resolution", "720p");
  const durationSec = Math.max(3, Math.min(15, Number(parseArg(args, "--duration", "10")) || 10));
  const concurrency = Math.max(1, Math.min(4, Number(parseArg(args, "--concurrency", "2")) || 2));

  if (!["360p", "720p", "1080p"].includes(resolution)) {
    throw new Error(`Unsupported --resolution "${resolution}". Use 360p, 720p, or 1080p.`);
  }

  const targets = onlyId
    ? ELTIS_DEMO_VIDEOS.filter((b) => b.episodeId === onlyId)
    : ELTIS_DEMO_VIDEOS;

  if (targets.length === 0) {
    throw new Error(
      `No episode matching --only "${onlyId}". Available: ${ELTIS_DEMO_VIDEOS.map((b) => b.episodeId).join(", ")}`,
    );
  }

  const manifest = existsSync(MANIFEST_PATH)
    ? JSON.parse(readFileSync(MANIFEST_PATH, "utf8"))
    : {};

  if (dryRun) {
    console.log(
      JSON.stringify(
        {
          mode: "dry-run",
          model: MODEL,
          resolution,
          durationSec,
          concurrency,
          episodes: targets.map((b) => {
            const refPath = join(ROOT, "public", b.referenceImage.replace(/^\//, ""));
            const outPath = join(OUT_DIR, `${b.episodeId}.mp4`);
            return {
              episodeId: b.episodeId,
              titlePt: b.titlePt,
              referenceExists: existsSync(refPath),
              outputExists: existsSync(outPath),
              videoSrc: b.videoSrc,
              promptChars: b.omniPrompt.length,
            };
          }),
        },
        null,
        2,
      ),
    );
    return;
  }

  const apiKey = getApiKey();
  mkdirSync(OUT_DIR, { recursive: true });

  let cursor = 0;
  let generatedCount = 0;
  let skippedCount = 0;

  async function worker() {
    while (cursor < targets.length) {
      const idx = cursor++;
      const brief = targets[idx];
      const outPath = join(OUT_DIR, `${brief.episodeId}.mp4`);
      if (!force && existsSync(outPath) && statSync(outPath).size > 10_000) {
        skippedCount++;
        console.log(`[skip] ${brief.episodeId} (${outPath} already exists)`);
        continue;
      }

      console.log(`[omni] Generating ${brief.episodeId} (${resolution}, ${durationSec}s)...`);
      const { mp4Buffer, interactionId } = await generateDemoClip({
        apiKey,
        brief,
        resolution,
        durationSec,
      });

      writeFileSync(outPath, mp4Buffer);
      manifest[brief.episodeId] = {
        available: true,
        videoSrc: `/videos/eltis/${brief.episodeId}.mp4`,
        model: MODEL,
        resolution,
        durationSec,
        aspectRatio: "16:9",
        bytes: mp4Buffer.length,
        interactionId,
        generatedAt: new Date().toISOString(),
      };
      mkdirSync(dirname(MANIFEST_PATH), { recursive: true });
      writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
      generatedCount++;
      console.log(`  [saved] ${outPath} (${(mp4Buffer.length / 1048576).toFixed(2)} MB)`);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  console.log(JSON.stringify({ model: MODEL, generatedCount, skippedCount, manifestPath: MANIFEST_PATH }));
}

main().catch((err) => {
  console.error(redactGeminiSecrets(err instanceof Error ? err.message : String(err)));
  process.exit(1);
});
