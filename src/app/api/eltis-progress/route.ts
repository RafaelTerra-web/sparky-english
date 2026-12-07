import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { readSession, sameOrigin, SESSION_COOKIE } from "@/lib/auth-session";
import { readBoundedJson } from "@/lib/bounded-json";
import { isEltisFocusEligible } from "@/lib/eltis-focus-access";
import { loadEltisProgress, saveEltisProgress } from "@/lib/eltis-store";

const headers = { "Cache-Control": "private, no-store" };

export async function GET() {
  const user = await readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers });
  if (!isEltisFocusEligible(user)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403, headers });
  }
  try {
    const loaded = await loadEltisProgress(user.id);
    return NextResponse.json(loaded, { headers });
  } catch {
    return NextResponse.json({ error: "eltis-progress-unavailable" }, { status: 503, headers });
  }
}

async function handleSave(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "origin" }, { status: 403, headers });
  }
  const user = await readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers });
  if (!isEltisFocusEligible(user)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403, headers });
  }

  let body: { state?: unknown; revision?: number | null };
  try {
    body = (await readBoundedJson(request, 250000)) as { state?: unknown; revision?: number | null };
  } catch {
    return NextResponse.json({ error: "invalid-json" }, { status: 400, headers });
  }

  if (!body || typeof body.state !== "object" || body.state === null) {
    return NextResponse.json({ error: "invalid-state" }, { status: 400, headers });
  }

  const revision =
    typeof body.revision === "number" && Number.isInteger(body.revision) ? body.revision : null;

  try {
    const saved = await saveEltisProgress(user.id, body.state, revision);
    return NextResponse.json(saved, { headers });
  } catch (err) {
    const code = err instanceof Error ? err.message : "eltis-progress-unavailable";
    return NextResponse.json(
      { error: code },
      { status: code === "eltis-progress-conflict" ? 409 : 503, headers },
    );
  }
}

export async function PUT(request: Request) {
  return handleSave(request);
}

export async function POST(request: Request) {
  return handleSave(request);
}
