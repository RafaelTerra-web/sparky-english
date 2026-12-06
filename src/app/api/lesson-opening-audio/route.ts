import { NextRequest } from "next/server";
import { readSession, SESSION_COOKIE } from "@/lib/auth-session";
import { lessonById } from "@/lib/course-guide";
import { checkEltisRateLimit } from "@/lib/eltis-rate-limit";
import { generateOpeningAudio } from "@/lib/lesson-opening-audio";

export const maxDuration = 30;
const clips = new Map<string, Buffer>();
const pending = new Map<string, Promise<Buffer>>();
const maxClips = 24;
const noStore = { "Cache-Control": "no-store" };

function audioResponse(clip: Buffer, range: string | null) {
  const headers = {
    "Content-Type": "audio/wav",
    "Cache-Control": "private, max-age=300",
    "Accept-Ranges": "bytes",
  };
  // Mobile media players may probe the first bytes before fetching the clip.
  const match = range?.match(/^bytes=(\d*)-(\d*)$/);
  if (!match) return new Response(new Uint8Array(clip), { headers: { ...headers, "Content-Length": String(clip.length) } });
  const [, first, last] = match;
  const start = first ? Number(first) : Math.max(0, clip.length - Number(last));
  const end = first && last ? Math.min(Number(last), clip.length - 1) : clip.length - 1;
  if (start > end || !Number.isSafeInteger(start)) {
    return new Response(null, { status: 416, headers: { ...noStore, "Content-Range": `bytes */${clip.length}` } });
  }
  return new Response(new Uint8Array(clip.subarray(start, end + 1)), {
    status: 206,
    headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${clip.length}`, "Content-Length": String(end - start + 1) },
  });
}

export async function GET(request: NextRequest) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403, headers: noStore });
  const user = await readSession(request.cookies.get(SESSION_COOKIE)?.value);
  if (!user) return new Response(null, { status: 401, headers: noStore });
  const params = request.nextUrl.searchParams;
  const lessonId = params.get("lesson") ?? "";
  const mascot = params.get("mascot");
  const locale = params.get("locale");
  const opening = lessonById.get(lessonId)?.opening;
  if (!opening || (mascot !== "pinky" && mascot !== "sparky") || (locale !== "pt-BR" && locale !== "en")) {
    return new Response(null, { status: 404, headers: noStore });
  }
  const key = `${lessonId}:${mascot}:${locale}`;
  const range = request.headers.get("range");
  const cached = clips.get(key);
  if (cached) return audioResponse(cached, range);

  let clip = pending.get(key);
  if (!clip) {
    const limit = checkEltisRateLimit(user.id, "lesson-opening-audio", { maxRequests: 12, windowMs: 60_000, maxConcurrent: 2 });
    if (!limit.ok) return new Response(null, { status: 429, headers: { ...noStore, "Retry-After": String(limit.retryAfterSec) } });
    clip = generateOpeningAudio(opening, locale, mascot).then(audio => {
      clips.set(key, audio);
      if (clips.size > maxClips) clips.delete(clips.keys().next().value!);
      return audio;
    }).finally(() => {
      pending.delete(key);
      limit.release();
    });
    pending.set(key, clip);
  }
  try {
    return audioResponse(await clip, range);
  } catch {
    return new Response(null, { status: 503, headers: noStore });
  }
}
