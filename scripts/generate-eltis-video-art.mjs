import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const ROOT = process.cwd();
const SPRITE_DIR = join(ROOT, "public", "avatars", "pinky-video");
const ILLUSTRATION_DIR = join(ROOT, "public", "illustrations", "eltis");
const PINKY_REF_PATH = join(ROOT, "public", "visuals", "wardrobe", "outfits", "pinky-presenter.png");

const MODELS = ["gemini-3.1-flash-image", "gemini-2.5-flash-image"];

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

function resolveEndpoint(model, provider) {
  if (provider === "vertex") {
    return `https://aiplatform.googleapis.com/v1beta1/publishers/google/models/${model}:generateContent`;
  }
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
}

function redact(text) {
  return String(text || "")
    .replace(/AIza[\w-]+/g, "[redacted]")
    .replace(/AQ\.[\w.-]+/g, "[redacted]");
}

async function generateImage({ apiKey, provider, prompt, refPath, aspectRatio, outPath }) {
  const parts = [];
  if (refPath) {
    const refBuf = readFileSync(refPath);
    parts.push({
      inlineData: {
        mimeType: "image/png",
        data: refBuf.toString("base64"),
      },
    });
  }
  parts.push({ text: prompt });

  let lastError = "unknown";
  for (const model of MODELS) {
    const url = resolveEndpoint(model, provider);
    for (const includeImageConfig of [true, false]) {
      const generationConfig = {
        responseModalities: ["IMAGE", "TEXT"],
      };
      if (includeImageConfig && aspectRatio) {
        generationConfig.imageConfig = { aspectRatio };
      }

      try {
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          signal: AbortSignal.timeout(90_000),
          body: JSON.stringify({
            contents: [{ role: "user", parts }],
            generationConfig,
          }),
        });

        if (!res.ok) {
          const errText = redact((await res.text().catch(() => "")).slice(0, 280));
          lastError = `${model} HTTP ${res.status}: ${errText}`;
          if (res.status === 400 && includeImageConfig && /imageConfig|aspectRatio/i.test(errText)) {
            console.warn(`  Retrying ${model} without imageConfig...`);
            continue;
          }
          if (res.status === 401 || res.status === 402 || res.status === 403) {
            throw new Error(lastError);
          }
          break;
        }

        const data = await res.json();
        const candidateParts = data?.candidates?.[0]?.content?.parts || [];
        const imgPart = candidateParts.find((p) => p?.inlineData?.data);
        if (!imgPart?.inlineData?.data) {
          lastError = `${model} returned no image payload`;
          break;
        }

        const buf = Buffer.from(imgPart.inlineData.data, "base64");
        const mime = imgPart.inlineData.mimeType || "image/png";
        const isPngMagic =
          buf.length >= 8 &&
          buf[0] === 0x89 &&
          buf[1] === 0x50 &&
          buf[2] === 0x4e &&
          buf[3] === 0x47;
        if (!isPngMagic || !/png/i.test(mime)) {
          console.warn(
            `  [warn] Output for ${outPath} has mimeType="${mime}" and pngMagic=${isPngMagic}`,
          );
        }

        mkdirSync(dirname(outPath), { recursive: true });
        writeFileSync(outPath, buf);
        return { model, bytes: buf.length, mime };
      } catch (err) {
        lastError = redact(err instanceof Error ? err.message : String(err));
        if (/HTTP 401|HTTP 402|HTTP 403/.test(lastError)) {
          throw err;
        }
      }
    }
  }
  throw new Error(`Failed to generate ${outPath}: ${lastError}`);
}

const LOCK_INSTRUCTION =
  "Edit this exact 2D portrait to produce a lip-sync animation frame. Keep the ENTIRE image pixel-locked in the exact same position, scale, camera framing, pink ears, head angle, blazer, coral shirt, lighting, and deep plum-indigo studio background. Change ONLY the specified facial feature, keeping every other pixel consistent. Zero text.";

const SPRITE_SPECS = [
  {
    name: "closed",
    outPath: join(SPRITE_DIR, "closed.png"),
    refPath: PINKY_REF_PATH,
    aspectRatio: "1:1",
    prompt:
      "Square 1:1 close-up bust portrait (head, full large pink mouse ears with generous top margin so ears are never cropped, shoulders, upper blazer collar) of this exact pink chibi mouse character ('Professora Pinky') from the reference image, centered and facing forward warmly, wearing her exact dark plum blazer and coral-pink collared shirt. Soft clean cel-shaded 2D studio illustration on a solid deep plum-indigo studio background (#191326) with subtle soft rose rim glow. Warm friendly closed-mouth smile (lips neatly closed), bright glossy dark eyes looking straight at the camera. Strictly zero text, zero watermark, zero microphone blocking the mouth.",
  },
  {
    name: "small",
    outPath: join(SPRITE_DIR, "small.png"),
    refPath: join(SPRITE_DIR, "closed.png"),
    aspectRatio: "1:1",
    prompt: `${LOCK_INSTRUCTION} ONLY open her mouth slightly into a small cute gentle oval 'o/eh' talking shape showing a tiny hint of pink tongue inside. Keep eyes, eyebrows, head, ears, blazer, and background identical.`,
  },
  {
    name: "mid",
    outPath: join(SPRITE_DIR, "mid.png"),
    refPath: join(SPRITE_DIR, "closed.png"),
    aspectRatio: "1:1",
    prompt: `${LOCK_INSTRUCTION} ONLY open her mouth moderately into a cheerful talking mid-open smile showing a neat warm pink interior mouth. Keep eyes, eyebrows, head, ears, blazer, and background identical.`,
  },
  {
    name: "open",
    outPath: join(SPRITE_DIR, "open.png"),
    refPath: join(SPRITE_DIR, "closed.png"),
    aspectRatio: "1:1",
    prompt: `${LOCK_INSTRUCTION} ONLY open her mouth wide in an expressive cheerful speaking 'ah' shape showing her cute pink mouth and tiny tongue. Keep eyes, eyebrows, head, ears, blazer, and background identical.`,
  },
  {
    name: "blink",
    outPath: join(SPRITE_DIR, "blink.png"),
    refPath: join(SPRITE_DIR, "closed.png"),
    aspectRatio: "1:1",
    prompt: `${LOCK_INSTRUCTION} ONLY close both eyes into cute gentle curved happy eyelids (natural blink) while keeping her closed-mouth smile, head, ears, blazer, and background identical.`,
  },
];

const ILLUSTRATION_SPECS = [
  {
    name: "ep01-structure",
    outPath: join(ILLUSTRATION_DIR, "ep01-structure.png"),
    aspectRatio: "16:9",
    prompt:
      "Widescreen 16:9 dark-studio editorial illustration on deep indigo-plum background (#0d1222 to #191326): a stylized American high-school study desk and classroom at twilight with softly glowing coral-rose headphones, an open leather notebook, and a soft luminous pathway ascending through 5 subtle translucent glowing arches in atmospheric depth. Rich cel-shaded editorial lighting with soft rose-pink and violet highlights. Strictly zero text, zero letters, zero numbers, zero labels.",
  },
  {
    name: "ep02-listening-math",
    outPath: join(ILLUSTRATION_DIR, "ep02-listening-math.png"),
    aspectRatio: "16:9",
    prompt:
      "Widescreen 16:9 dark-studio editorial illustration on deep indigo background (#0d1222): a cozy modern classroom studio with glowing sky-cyan acoustic sound waves radiating smoothly from a warm lectern toward floating minimalist geometric instruments (transparent ruler, brass compass, glass prism, studio headphones) bathed in atmospheric cyan and soft slate studio lighting. Clean atmospheric depth on the left side for UI readability. Strictly zero text, zero letters, zero numbers, zero digits.",
  },
  {
    name: "ep03-dialogues",
    outPath: join(ILLUSTRATION_DIR, "ep03-dialogues.png"),
    aspectRatio: "16:9",
    prompt:
      "Widescreen 16:9 vibrant warm-lit editorial illustration of a sunny late-afternoon American high-school hallway with warm honey-amber sunlight streaming through tall windows: two cheerful, expressive high-school students talking near bright sky-blue lockers and a science display table, with glowing golden-amber acoustic wave ribbons curving between them. Rich bright daylight palette, crisp cel-shaded editorial art, clearly readable even as a small thumbnail. Strictly zero text, zero letters, zero numbers.",
  },
  {
    name: "ep04-grammar",
    outPath: join(ILLUSTRATION_DIR, "ep04-grammar.png"),
    aspectRatio: "16:9",
    prompt:
      "Widescreen 16:9 vibrant luminous editorial illustration in a bright twilight-violet studio bathed in glowing lavender, coral-pink, and sky-blue light: gleaming translucent crystal puzzle bridges snapping smoothly into alignment over a brightly lit cream open notebook and brass fountain pen on a warm walnut desk. Rich high-contrast luminous colors, clearly visible even at small thumbnail scale. Strictly zero text, zero letters, zero numbers.",
  },
  {
    name: "ep05-reading-tables",
    outPath: join(ILLUSTRATION_DIR, "ep05-reading-tables.png"),
    aspectRatio: "16:9",
    prompt:
      "Widescreen 16:9 dark-studio editorial illustration on deep navy-indigo background (#091521): coastal ocean kelp forest research desk blending an open scientific field journal, an emerald-glowing magnifying lens hovering over abstract translucent glowing chart bars, and graceful underwater Pacific kelp silhouettes softly illuminated in the deep background. Strictly zero text, zero letters, zero numbers, zero digits.",
  },
  {
    name: "ep06-exam-tactics",
    outPath: join(ILLUSTRATION_DIR, "ep06-exam-tactics.png"),
    aspectRatio: "16:9",
    prompt:
      "Widescreen 16:9 dark-studio editorial illustration on deep twilight indigo background (#121024): a serene high-school exam desk viewed at a gentle isometric angle with a glowing minimalist glass hourglass timer, a crisp wooden pencil, smooth translucent glowing checkmark tokens, and warm coral-rose dawn light entering through a tall arched classroom window. Strictly zero text, zero letters, zero numbers.",
  },
  {
    name: "fn01-simple-past",
    outPath: join(ILLUSTRATION_DIR, "fn01-simple-past.png"),
    aspectRatio: "16:9",
    prompt:
      "Widescreen 16:9 bright sunlit editorial illustration in clean modern cel-shaded style: a warm wooden high-school study desk by a sunny blue-sky window featuring a vintage brass pocket clock, a glowing sky-blue ribbon timeline connecting polaroid-style blank memory cards, an open cream journal, and a bright ceramic mug. Vibrant azure, warm cream, and golden sunlight palette, clearly legible at small thumbnail scale. Strictly zero text, zero letters, zero numbers.",
  },
  {
    name: "fn02-present",
    outPath: join(ILLUSTRATION_DIR, "fn02-present.png"),
    aspectRatio: "16:9",
    prompt:
      "Widescreen 16:9 bright sunlit editorial illustration in crisp cel-shaded style: a lively modern high-school science and library window view showing an emerald-green split scene of daily school routine (a sunlit library arch, neat stack of colorful books, glowing desk lamp) alongside a sparkling motion scene of students building a miniature solar-powered car on a bright workbench. Vibrant emerald, sky-blue, and warm sunlight tones. Strictly zero text, zero letters, zero numbers.",
  },
  {
    name: "fn03-present-perfect",
    outPath: join(ILLUSTRATION_DIR, "fn03-present-perfect.png"),
    aspectRatio: "16:9",
    prompt:
      "Widescreen 16:9 bright luminous editorial illustration in crisp cel-shaded style: a glowing coral-rose and magenta crystal bridge gracefully arching from a warm amber sunset horizon on the left into a bright sunlit modern high-school campus with shimmering solar panels on the right, symbolizing past actions connected to today. High-brightness vibrant colors, clearly visible as a small thumbnail. Strictly zero text, zero letters, zero numbers.",
  },
  {
    name: "fn04-connectors",
    outPath: join(ILLUSTRATION_DIR, "fn04-connectors.png"),
    aspectRatio: "16:9",
    prompt:
      "Widescreen 16:9 bright vibrant editorial illustration in crisp cel-shaded style: colorful glowing translucent violet, cyan, coral, and gold modular geometric railway switches and glowing interlocking ribbons smoothly connecting floating notebook pages in a bright airy modern design studio. Luminous vivid colors with bright backdrop clarity at thumbnail size. Strictly zero text, zero letters, zero numbers.",
  },
  {
    name: "fn05-reading-basics",
    outPath: join(ILLUSTRATION_DIR, "fn05-reading-basics.png"),
    aspectRatio: "16:9",
    prompt:
      "Widescreen 16:9 bright sunlit editorial illustration in crisp cel-shaded style: an inviting cozy high-school library table illuminated by golden morning sunlight, featuring a large open illustrated book, a gleaming golden-amber magnifying glass casting a warm spotlight beam onto colorful blank highlighter ribbons, pastel sticky notes, and a small potted plant. Warm amber, cream, and sky-blue palette. Strictly zero text, zero letters, zero numbers.",
  },
  {
    name: "fn06-past-conditionals",
    outPath: join(ILLUSTRATION_DIR, "fn06-past-conditionals.png"),
    aspectRatio: "16:9",
    prompt:
      "Widescreen 16:9 bright luminous editorial illustration in crisp cel-shaded style: a vibrant futuristic classroom observatory showing a glowing purple and cyan glass hourglass alongside two luminous branching stepping-stone paths curving through warm golden clouds toward a bright science dome, representing past timelines and possibilities. Bright vivid lavender, cyan, and warm cream lighting. Strictly zero text, zero letters, zero numbers.",
  },
  {
    name: "fn07-vocab-context",
    outPath: join(ILLUSTRATION_DIR, "fn07-vocab-context.png"),
    aspectRatio: "16:9",
    prompt:
      "Widescreen 16:9 bright sunlit editorial illustration in crisp cel-shaded style: a bright coastal biology and history field desk with an open botanical sketch notebook, a glowing teal-turquoise crystal prism refracting colorful light beams across miniature glass terrariums, a brass compass, and watercolor swatches in warm studio daylight. Vivid teal, turquoise, and sunny cream palette. Strictly zero text, zero letters, zero numbers.",
  },
  {
    name: "fn08-listening-basics",
    outPath: join(ILLUSTRATION_DIR, "fn08-listening-basics.png"),
    aspectRatio: "16:9",
    prompt:
      "Widescreen 16:9 bright vibrant editorial illustration in crisp cel-shaded style: sleek coral-rose over-ear studio headphones resting on a bright modern classroom desk bathed in warm sunrise light, with crisp glowing rose, sky-blue, and golden soundwave rings radiating gently across a sunny chalkboard and colorful lab glassware. High-brightness inviting editorial art. Strictly zero text, zero letters, zero numbers.",
  },
];

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const onlyIdx = args.indexOf("--only");
  const onlyTarget = onlyIdx >= 0 ? args[onlyIdx + 1] : null;
  const onlySet = onlyTarget
    ? new Set(
        onlyTarget
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      )
    : null;

  const { apiKey, provider } = getConfig();
  if (!existsSync(PINKY_REF_PATH)) {
    throw new Error(`Missing Pinky reference image at ${PINKY_REF_PATH}`);
  }

  const allJobs = [...SPRITE_SPECS, ...ILLUSTRATION_SPECS];
  const jobs = onlySet
    ? allJobs.filter((job) => onlySet.has(job.name))
    : allJobs;

  if (jobs.length === 0) {
    throw new Error(
      `No job matching --only "${onlyTarget}". Available: ${allJobs.map((j) => j.name).join(", ")}`,
    );
  }

  console.log(`Generating ${jobs.length} ELTiS video art asset(s) (provider=${provider}, force=${force})...`);

  for (const job of jobs) {
    if (!force && existsSync(job.outPath)) {
      console.log(`[skip] ${job.name} already exists at ${job.outPath}`);
      continue;
    }
    if (job.refPath && !existsSync(job.refPath)) {
      throw new Error(`Reference missing for ${job.name}: ${job.refPath}`);
    }
    console.log(`[gen] ${job.name} (${job.aspectRatio})...`);
    const result = await generateImage({
      apiKey,
      provider,
      prompt: job.prompt,
      refPath: job.refPath,
      aspectRatio: job.aspectRatio,
      outPath: job.outPath,
    });
    console.log(`  -> saved ${job.outPath} (${result.model}, ${result.bytes} bytes, ${result.mime})`);
  }

  console.log("Art generation complete.");
}

main().catch((err) => {
  console.error(redact(err instanceof Error ? err.message : String(err)));
  process.exit(1);
});
