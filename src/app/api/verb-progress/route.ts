import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { readSession, sameOrigin, SESSION_COOKIE } from "@/lib/auth-session";
import { readBoundedJson } from "@/lib/bounded-json";
import { loadVerbProgress, saveVerbProgress } from "@/lib/eltis-store";

const headers = { "Cache-Control": "private, no-store" };

export async function GET() {
  const user = await readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers });
  try {
    const loaded = await loadVerbProgress(user.id);
    return NextResponse.json(loaded, { headers });
  } catch {
    return NextResponse.json({ error: "verb-progress-unavailable" }, { status: 503, headers });
  }
}

async function handleSave(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "origin" }, { status: 403, headers });
  }
  const user = await readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers });

  let body: { review?: unknown; revision?: number | null };
  try {
    body = (await readBoundedJson(request, 120000)) as {
      review?: unknown;
      revision?: number | null;
    };
  } catch {
    return NextResponse.json({ error: "invalid-json" }, { status: 400, headers });
  }

  if (!body || typeof body.review !== "object" || body.review === null) {
    return NextResponse.json({ error: "invalid-review" }, { status: 400, headers });
  }

  const revision =
    typeof body.revision === "number" && Number.isInteger(body.revision) ? body.revision : null;

  try {
    const saved = await saveVerbProgress(user.id, body.review, revision);
    return NextResponse.json(saved, { headers });
  } catch (err) {
    const code = err instanceof Error ? err.message : "verb-progress-unavailable";
    return NextResponse.json(
      { error: code },
      { status: code === "verb-progress-conflict" ? 409 : 503, headers },
    );
  }
}

export async function PUT(request: Request) {
  return handleSave(request);
}

export async function POST(request: Request) {
  return handleSave(request);
}
