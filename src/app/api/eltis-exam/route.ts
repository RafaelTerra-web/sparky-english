import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { readSession, sameOrigin, seal, SESSION_COOKIE, unseal } from "@/lib/auth-session";
import { readBoundedJson } from "@/lib/bounded-json";
import { eltisCoachBank } from "@/lib/eltis-coach-bank";
import { applyCompletedExamToState } from "@/lib/eltis-coach-state";
import type { EltisExamMode } from "@/lib/eltis-coach-types";
import {
  applyExamAnswer,
  applyExamPlay,
  applyExamTechnicalFailure,
  createServerExamSession,
  gradeServerExam,
  startReadingSection,
  toPublicExamSession,
  type ServerEltisExamSession,
} from "@/lib/eltis-exam-engine";
import {
  finishExamSession,
  loadActiveExamSession,
  loadEltisProgress,
  saveEltisProgress,
  saveExamSession,
} from "@/lib/eltis-store";

const headers = { "Cache-Control": "private, no-store" };
const bankById = new Map(eltisCoachBank.map((item) => [item.id, item]));

async function sealExamToken(userId: string, session: ServerEltisExamSession): Promise<string> {
  return seal({ exam: session }, `eltis-exam:${userId}`, 7 * 86400);
}

async function resolveExamSession(
  userId: string,
  token: unknown,
): Promise<{ session: ServerEltisExamSession; dbRevision: number | null } | null> {
  const fromDb = await loadActiveExamSession<ServerEltisExamSession>(userId).catch(() => null);
  if (fromDb?.session) {
    return { session: fromDb.session, dbRevision: fromDb.revision };
  }
  if (typeof token === "string" && token) {
    const payload = await unseal(token, `eltis-exam:${userId}`);
    const exam = payload?.exam as ServerEltisExamSession | undefined;
    if (exam && Array.isArray(exam.itemIds) && exam.itemIds.length > 0) {
      return { session: exam, dbRevision: null };
    }
  }
  return null;
}

export async function GET() {
  const user = await readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers });
  try {
    const loaded = await loadActiveExamSession<ServerEltisExamSession>(user.id);
    if (!loaded?.session) {
      return NextResponse.json({ active: null }, { headers });
    }
    const examToken = await sealExamToken(user.id, loaded.session);
    return NextResponse.json(
      { active: toPublicExamSession(loaded.session, bankById), examToken },
      { headers },
    );
  } catch {
    return NextResponse.json({ active: null }, { headers });
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "origin" }, { status: 403, headers });
  }
  const user = await readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers });

  let body: Record<string, unknown>;
  try {
    body = (await readBoundedJson(request, 64000)) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "invalid-json" }, { status: 400, headers });
  }

  const action = typeof body.action === "string" ? body.action : "";
  const now = Date.now();

  try {
    if (action === "start") {
      const mode: EltisExamMode = body.mode === "full-50" ? "full-50" : "sprint-24";
      const progress = await loadEltisProgress(user.id).catch(() => null);
      const seenItemIds = progress ? Object.keys(progress.state.drillMastery) : [];
      const recentExamItemIds = progress
        ? progress.state.examHistory.slice(-2).flatMap((rec) => rec.answers.map((a) => a.itemId))
        : [];
      const session = createServerExamSession(eltisCoachBank, mode, {
        seed: `exam-${now}-${(progress?.state.examHistory.length ?? 0) + 1}`,
        seenItemIds,
        recentExamItemIds,
        now,
      });
      await saveExamSession(user.id, session, null);
      const examToken = await sealExamToken(user.id, session);
      return NextResponse.json(
        { active: toPublicExamSession(session, bankById), examToken },
        { headers },
      );
    }

    const resolved = await resolveExamSession(user.id, body.examToken);
    if (!resolved) {
      return NextResponse.json(
        { error: "Nenhuma tentativa de simulado ativa encontrada." },
        { status: 409, headers },
      );
    }
    const { session, dbRevision } = resolved;

    if (action === "resume") {
      const examToken = await sealExamToken(user.id, session);
      return NextResponse.json(
        { active: toPublicExamSession(session, bankById), examToken },
        { headers },
      );
    }

    if (action === "abandon") {
      await finishExamSession(user.id, session.id, "abandoned", session);
      return NextResponse.json({ abandoned: true, active: null }, { headers });
    }

    if (action === "play") {
      const audioKey = typeof body.audioKey === "string" ? body.audioKey : "";
      const playRes = applyExamPlay(session, audioKey, bankById);
      if (!playRes.ok) {
        return NextResponse.json({ error: playRes.error }, { status: 400, headers });
      }
      await saveExamSession(user.id, playRes.session, dbRevision);
      const examToken = await sealExamToken(user.id, playRes.session);
      return NextResponse.json(
        { active: toPublicExamSession(playRes.session, bankById), examToken },
        { headers },
      );
    }

    if (action === "start-reading") {
      const updated = startReadingSection(session, now);
      await saveExamSession(user.id, updated, dbRevision);
      const examToken = await sealExamToken(user.id, updated);
      return NextResponse.json(
        { active: toPublicExamSession(updated, bankById), examToken },
        { headers },
      );
    }

    if (action === "technical-failure") {
      const itemId = typeof body.itemId === "string" ? body.itemId : session.itemIds[session.index];
      const updated = applyExamTechnicalFailure(session, itemId);
      if (updated.index >= updated.itemIds.length - 1 && session.index >= session.itemIds.length - 1) {
        const { report, reviewItems } = gradeServerExam(updated, eltisCoachBank, now);
        await finishExamSession(user.id, updated.id, "completed", updated);
        const prog = await loadEltisProgress(user.id).catch(() => null);
        let syncedState = null;
        if (prog && prog.storage === "account") {
          const nextState = applyCompletedExamToState(prog.state, report, eltisCoachBank, new Date(now));
          const saved = await saveEltisProgress(user.id, nextState, prog.revision).catch(() => null);
          syncedState = saved?.state ?? nextState;
        }
        return NextResponse.json(
          { finished: true, report, reviewItems, syncedState },
          { headers },
        );
      }
      await saveExamSession(user.id, updated, dbRevision);
      const examToken = await sealExamToken(user.id, updated);
      return NextResponse.json(
        { active: toPublicExamSession(updated, bankById), examToken },
        { headers },
      );
    }

    if (action === "answer" || action === "navigate") {
      const ansRes = applyExamAnswer(
        session,
        {
          itemId: typeof body.itemId === "string" ? body.itemId : undefined,
          selected: typeof body.selected === "string" ? body.selected : undefined,
          elapsedSec: typeof body.elapsedSec === "number" ? body.elapsedSec : undefined,
          targetIndex: typeof body.targetIndex === "number" ? body.targetIndex : undefined,
          eliminated: Array.isArray(body.eliminated) ? (body.eliminated as string[]) : undefined,
          flagged: typeof body.flagged === "boolean" ? body.flagged : undefined,
        },
        bankById,
        now,
      );
      if (!ansRes.ok) {
        return NextResponse.json({ error: ansRes.error }, { status: 400, headers });
      }
      if (ansRes.finished) {
        const { report, reviewItems } = gradeServerExam(ansRes.session, eltisCoachBank, now);
        await finishExamSession(user.id, ansRes.session.id, "completed", ansRes.session);
        const prog = await loadEltisProgress(user.id).catch(() => null);
        let syncedState = null;
        if (prog && prog.storage === "account") {
          const nextState = applyCompletedExamToState(
            prog.state,
            report,
            eltisCoachBank,
            new Date(now),
          );
          const saved = await saveEltisProgress(user.id, nextState, prog.revision).catch(() => null);
          syncedState = saved?.state ?? nextState;
        }
        return NextResponse.json(
          { finished: true, report, reviewItems, syncedState },
          { headers },
        );
      }
      await saveExamSession(user.id, ansRes.session, dbRevision);
      const examToken = await sealExamToken(user.id, ansRes.session);
      return NextResponse.json(
        { active: toPublicExamSession(ansRes.session, bankById), examToken },
        { headers },
      );
    }

    if (action === "finish") {
      let finalSession = session;
      if ((typeof body.selected === "string" && body.selected) || Array.isArray(body.eliminated)) {
        const ansRes = applyExamAnswer(
          session,
          {
            itemId: typeof body.itemId === "string" ? body.itemId : undefined,
            selected: typeof body.selected === "string" ? body.selected : undefined,
            elapsedSec: typeof body.elapsedSec === "number" ? body.elapsedSec : undefined,
            eliminated: Array.isArray(body.eliminated) ? (body.eliminated as string[]) : undefined,
            targetIndex: session.index,
          },
          bankById,
          now,
        );
        if (!ansRes.ok) {
          return NextResponse.json({ error: ansRes.error }, { status: 400, headers });
        }
        finalSession = ansRes.session;
      }
      const { report, reviewItems } = gradeServerExam(finalSession, eltisCoachBank, now);
      await finishExamSession(user.id, finalSession.id, "completed", finalSession);
      const prog = await loadEltisProgress(user.id).catch(() => null);
      let syncedState = null;
      if (prog && prog.storage === "account") {
        const nextState = applyCompletedExamToState(prog.state, report, eltisCoachBank, new Date(now));
        const saved = await saveEltisProgress(user.id, nextState, prog.revision).catch(() => null);
        syncedState = saved?.state ?? nextState;
      }
      return NextResponse.json(
        { finished: true, report, reviewItems, syncedState },
        { headers },
      );
    }

    return NextResponse.json({ error: "invalid-action" }, { status: 400, headers });
  } catch (err) {
    const code = err instanceof Error ? err.message : "eltis-exam-unavailable";
    return NextResponse.json(
      { error: code },
      { status: code === "eltis-exam-conflict" ? 409 : 503, headers },
    );
  }
}
