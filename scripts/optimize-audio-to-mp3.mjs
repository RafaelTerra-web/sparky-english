import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const TARGET_DIRS = [
  "public/audio/eltis-video",
  "public/audio/mascots",
  "public/audio/verbs",
  "public/audio/tips",
];

const MANIFEST_FILES = [
  "src/lib/content/voice-manifest.json",
  "src/lib/onboarding-audio-manifest.json",
  "src/lib/content/tip-audio-manifest.json",
  "src/lib/verb-audio-manifest.json",
  "public/audio/eltis-video/timings.json",
  "src/lib/eltis-video-timings.ts",
];

function hasFfmpeg() {
  const probe = spawnSync("ffmpeg", ["-version"], { stdio: "ignore" });
  return probe.status === 0;
}

function collectWavFiles(dirRel) {
  const fullDir = join(ROOT, dirRel);
  if (!existsSync(fullDir)) return [];
  return readdirSync(fullDir)
    .filter((name) => name.toLowerCase().endsWith(".wav"))
    .map((name) => {
      const fullPath = join(fullDir, name);
      return { name, fullPath, bytes: statSync(fullPath).size };
    });
}

function main() {
  const args = process.argv.slice(2);
  const apply = args.includes("--apply");
  const ffmpegAvailable = hasFfmpeg();

  let totalFiles = 0;
  let totalBytes = 0;
  const inventory = [];

  for (const dirRel of TARGET_DIRS) {
    const files = collectWavFiles(dirRel);
    const bytes = files.reduce((sum, f) => sum + f.bytes, 0);
    totalFiles += files.length;
    totalBytes += bytes;
    inventory.push({
      dir: dirRel,
      wavCount: files.length,
      wavMB: +(bytes / 1048576).toFixed(2),
      estimatedMp3MB: +((bytes * 0.18) / 1048576).toFixed(2),
      files,
    });
  }

  if (!apply) {
    console.log(
      JSON.stringify(
        {
          mode: "dry-run",
          ffmpegAvailable,
          totalWavFiles: totalFiles,
          totalWavMB: +(totalBytes / 1048576).toFixed(2),
          estimatedMp3MB: +((totalBytes * 0.18) / 1048576).toFixed(2),
          estimatedSavingsMB: +((totalBytes * 0.82) / 1048576).toFixed(2),
          directories: inventory.map((entry) => ({
            dir: entry.dir,
            wavCount: entry.wavCount,
            wavMB: entry.wavMB,
            estimatedMp3MB: entry.estimatedMp3MB,
          })),
        },
        null,
        2,
      ),
    );
    return;
  }

  if (!ffmpegAvailable) {
    console.error(
      "ffmpeg was not found on PATH. Install ffmpeg (e.g., `winget install Gyan.FFmpeg` or `brew install ffmpeg`) and re-run with --apply.",
    );
    process.exit(1);
  }

  let converted = 0;
  let bytesBefore = 0;
  let bytesAfter = 0;

  for (const entry of inventory) {
    for (const file of entry.files) {
      const mp3Path = file.fullPath.replace(/\.wav$/i, ".mp3");
      const res = spawnSync(
        "ffmpeg",
        ["-y", "-i", file.fullPath, "-codec:a", "libmp3lame", "-ac", "1", "-b:a", "96k", mp3Path],
        { stdio: "pipe" },
      );
      if (res.status !== 0 || !existsSync(mp3Path)) {
        throw new Error(`ffmpeg failed for ${file.fullPath}: ${res.stderr?.toString() ?? ""}`);
      }
      bytesBefore += file.bytes;
      bytesAfter += statSync(mp3Path).size;
      unlinkSync(file.fullPath);
      converted++;
    }
  }

  for (const rel of MANIFEST_FILES) {
    const full = join(ROOT, rel);
    if (!existsSync(full)) continue;
    const raw = readFileSync(full, "utf8");
    const updated = raw.replace(/\.wav(?=["'\s])/g, ".mp3");
    if (updated !== raw) {
      writeFileSync(full, updated, "utf8");
    }
  }

  console.log(
    JSON.stringify(
      {
        mode: "apply",
        converted,
        beforeMB: +(bytesBefore / 1048576).toFixed(2),
        afterMB: +(bytesAfter / 1048576).toFixed(2),
        savedMB: +((bytesBefore - bytesAfter) / 1048576).toFixed(2),
      },
      null,
      2,
    ),
  );
}

main();
