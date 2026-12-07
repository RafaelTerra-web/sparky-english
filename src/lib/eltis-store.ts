import "server-only";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import {
  blankEltisCoachState,
  mergeEltisCoachStates,
  normalizeEltisCoachState,
} from "./eltis-coach-state";
import type { EltisCoachState, EltisExamMode } from "./eltis-coach-types";
import { blankVerbReview, normalizeVerbReview, type VerbReview } from "./verb-practice";

function database() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (process.env.SPARKY_DURABLE_PROGRESS !== "true") return null;
  if (!url || !key) throw new Error("eltis-progress-unavailable");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export const eltisAccountKey = (sub: string) =>
  createHash("sha256").update(`google:${sub}`).digest("hex");

export async function loadEltisProgress(userId: string): Promise<{
  state: EltisCoachState;
  revision: number | null;
  storage: "account" | "browser";
  isNew: boolean;
}> {
  const db = database();
  if (!db) {
    return { state: blankEltisCoachState(), revision: null, storage: "browser", isNew: false };
  }
  const key = eltisAccountKey(userId);
  const query = () =>
    db
      .from("sparky_eltis_progress")
      .select("state, revision")
      .eq("account_key", key)
      .maybeSingle();

  let result = await query();
  if (result.error) throw new Error("eltis-progress-unavailable");

  let isNew = false;
  if (!result.data) {
    const initial = blankEltisCoachState();
    const inserted = await db
      .from("sparky_eltis_progress")
      .insert({ account_key: key, state: initial, revision: 0 });
    if (inserted.error && inserted.error.code !== "23505") {
      throw new Error("eltis-progress-unavailable");
    }
    if (!inserted.error) isNew = true;
    result = await query();
  }
  if (result.error || !result.data) throw new Error("eltis-progress-unavailable");

  return {
    state: normalizeEltisCoachState(result.data.state),
    revision: Number(result.data.revision),
    storage: "account",
    isNew,
  };
}

export async function saveEltisProgress(
  userId: string,
  incomingState: unknown,
  expectedRevision: number | null,
): Promise<{
  state: EltisCoachState;
  revision: number | null;
  storage: "account" | "browser";
  merged: boolean;
}> {
  const normalized = normalizeEltisCoachState(incomingState);
  const db = database();
  if (!db) {
    return { state: normalized, revision: null, storage: "browser", merged: false };
  }

  const key = eltisAccountKey(userId);
  if (typeof expectedRevision === "number" && Number.isInteger(expectedRevision) && expectedRevision >= 0) {
    const updated = await db
      .from("sparky_eltis_progress")
      .update({
        state: normalized,
        revision: expectedRevision + 1,
        updated_at: new Date().toISOString(),
      })
      .eq("account_key", key)
      .eq("revision", expectedRevision)
      .select("revision")
      .maybeSingle();

    if (updated.error) throw new Error("eltis-progress-unavailable");
    if (updated.data) {
      return {
        state: normalized,
        revision: Number(updated.data.revision),
        storage: "account",
        merged: false,
      };
    }
  }

  // Conflict or missing revision: reload latest, smart-merge, and retry CAS up to 2 times.
  for (let attempt = 0; attempt < 2; attempt++) {
    const latest = await loadEltisProgress(userId);
    const mergedState = mergeEltisCoachStates(latest.state, normalized);
    const rev = latest.revision ?? 0;
    const retried = await db
      .from("sparky_eltis_progress")
      .update({
        state: mergedState,
        revision: rev + 1,
        updated_at: new Date().toISOString(),
      })
      .eq("account_key", key)
      .eq("revision", rev)
      .select("revision")
      .maybeSingle();

    if (retried.error) throw new Error("eltis-progress-unavailable");
    if (retried.data) {
      return {
        state: mergedState,
        revision: Number(retried.data.revision),
        storage: "account",
        merged: true,
      };
    }
  }

  throw new Error("eltis-progress-conflict");
}

export async function loadVerbProgress(userId: string): Promise<{
  review: VerbReview;
  revision: number | null;
  storage: "account" | "browser";
  isNew: boolean;
}> {
  const db = database();
  if (!db) {
    return { review: blankVerbReview(), revision: null, storage: "browser", isNew: false };
  }
  const key = eltisAccountKey(userId);
  const query = () =>
    db.from("sparky_verb_progress").select("state, revision").eq("account_key", key).maybeSingle();
  let result = await query();
  if (result.error) throw new Error("verb-progress-unavailable");

  let isNew = false;
  if (!result.data) {
    const initial = blankVerbReview();
    const inserted = await db
      .from("sparky_verb_progress")
      .insert({ account_key: key, state: initial, revision: 0 });
    if (inserted.error && inserted.error.code !== "23505") {
      throw new Error("verb-progress-unavailable");
    }
    if (!inserted.error) isNew = true;
    result = await query();
  }
  if (result.error || !result.data) throw new Error("verb-progress-unavailable");

  return {
    review: normalizeVerbReview(result.data.state),
    revision: Number(result.data.revision),
    storage: "account",
    isNew,
  };
}

export async function saveVerbProgress(
  userId: string,
  incomingReview: unknown,
  expectedRevision: number | null,
): Promise<{ review: VerbReview; revision: number | null; storage: "account" | "browser" }> {
  const normalized = normalizeVerbReview(incomingReview);
  const db = database();
  if (!db) {
    return { review: normalized, revision: null, storage: "browser" };
  }
  const key = eltisAccountKey(userId);
  const rev =
    typeof expectedRevision === "number" && Number.isInteger(expectedRevision) && expectedRevision >= 0
      ? expectedRevision
      : (await loadVerbProgress(userId)).revision ?? 0;

  const updated = await db
    .from("sparky_verb_progress")
    .update({
      state: normalized,
      revision: rev + 1,
      updated_at: new Date().toISOString(),
    })
    .eq("account_key", key)
    .eq("revision", rev)
    .select("revision")
    .maybeSingle();

  if (updated.error) throw new Error("verb-progress-unavailable");
  if (!updated.data) throw new Error("verb-progress-conflict");

  return { review: normalized, revision: Number(updated.data.revision), storage: "account" };
}

export async function loadActiveExamSession<T extends { id: string }>(
  userId: string,
): Promise<{ session: T; revision: number } | null> {
  const db = database();
  if (!db) return null;
  const key = eltisAccountKey(userId);
  const res = await db
    .from("sparky_eltis_exam_sessions")
    .select("state, revision")
    .eq("account_key", key)
    .eq("status", "active")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (res.error) throw new Error("eltis-exam-unavailable");
  if (!res.data?.state) return null;
  return { session: res.data.state as T, revision: Number(res.data.revision) };
}

export async function hasActiveExamSession(userId: string): Promise<boolean> {
  const db = database();
  if (!db) return false;
  const key = eltisAccountKey(userId);
  const res = await db
    .from("sparky_eltis_exam_sessions")
    .select("id")
    .eq("account_key", key)
    .eq("status", "active")
    .limit(1)
    .maybeSingle();
  return Boolean(!res.error && res.data?.id);
}

export async function saveExamSession<T extends { id: string; mode: EltisExamMode }>(
  userId: string,
  session: T,
  expectedRevision?: number | null,
): Promise<number | null> {
  const db = database();
  if (!db) return null;
  const key = eltisAccountKey(userId);
  const nowIso = new Date().toISOString();

  if (expectedRevision === undefined || expectedRevision === null) {
    // Supersede any stale active sessions before inserting a new one
    await db
      .from("sparky_eltis_exam_sessions")
      .update({ status: "abandoned", updated_at: nowIso })
      .eq("account_key", key)
      .eq("status", "active");

    const inserted = await db
      .from("sparky_eltis_exam_sessions")
      .insert({
        id: session.id,
        account_key: key,
        mode: session.mode,
        status: "active",
        state: session,
        revision: 0,
        created_at: nowIso,
        updated_at: nowIso,
      })
      .select("revision")
      .single();
    if (inserted.error) throw new Error("eltis-exam-unavailable");
    return Number(inserted.data.revision);
  }

  const updated = await db
    .from("sparky_eltis_exam_sessions")
    .update({
      state: session,
      revision: expectedRevision + 1,
      updated_at: nowIso,
    })
    .eq("id", session.id)
    .eq("account_key", key)
    .eq("status", "active")
    .eq("revision", expectedRevision)
    .select("revision")
    .maybeSingle();

  if (updated.error) throw new Error("eltis-exam-unavailable");
  if (!updated.data) throw new Error("eltis-exam-conflict");
  return Number(updated.data.revision);
}

export async function finishExamSession(
  userId: string,
  sessionId: string,
  status: "completed" | "abandoned",
  finalState?: unknown,
): Promise<void> {
  const db = database();
  if (!db) return;
  const key = eltisAccountKey(userId);
  const patch: Record<string, unknown> = {
    status,
    updated_at: new Date().toISOString(),
  };
  if (finalState !== undefined) {
    patch.state = finalState;
  }
  const res = await db
    .from("sparky_eltis_exam_sessions")
    .update(patch)
    .eq("id", sessionId)
    .eq("account_key", key);
  if (res.error) throw new Error("eltis-exam-unavailable");
}
