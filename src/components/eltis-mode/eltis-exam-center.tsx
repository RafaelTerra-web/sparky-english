"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpenCheck,
  Bot,
  CheckCircle2,
  Clock3,
  Compass,
  FileCheck2,
  FileText,
  Headphones,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Volume2,
  X,
  XCircle,
} from "lucide-react";
import { t, supportT, targetText, getSupportLocale, localizeAttribute } from "@/lib/interface-language";
import type { Lesson, Level } from "@/lib/curriculum";
import type { MascotId } from "@/lib/rewards-shared";
import { getProfessorPersona } from "@/lib/eltis-professor-persona";
import { eltisCoachBank } from "@/lib/eltis-coach-bank";
import {
  bandForScore,
  buildExamReport,
  ELTIS_AXES,
  ELTIS_AXIS_META,
  ELTIS_BANK_VERSION,
  extractEvidenceHighlight,
  getStrategyNudgePt,
  orderEltisOptions,
  selectExamBlueprint,
} from "@/lib/eltis-coach-state";
import type {
  EltisActiveExam,
  EltisCoachItem,
  EltisCoachState,
  EltisDiagnosticAxis,
  EltisExamMode,
  EltisExamRecord,
} from "@/lib/eltis-coach-types";
import {
  playEltisStimulus,
  prefetchEltisStimulus,
  speakQuestionReadAloud,
  type EltisAudioController,
  type EltisAudioStatus,
} from "@/lib/eltis-coach-audio";
import { EltisVocabGlossaryCard, renderInteractiveBlankPrompt } from "@/components/eltis-mode/eltis-vocab-helpers";
import { EltisSimulator } from "@/components/eltis-simulator";
import { EnglishSignalText, PedagogicalText } from "@/components/eltis-mode/pedagogical-text";

const itemById = new Map(eltisCoachBank.map((item) => [item.id, item]));

type ExamAskProfessorContextOverride = {
  item?: EltisCoachItem;
  selectedAnswer?: string;
  wasCorrect?: boolean;
  explanationMode?: "quick" | "full" | "word_by_word" | "grammar" | "why_missed" | "similar_question";
  source?: "drill" | "exam-review" | "lesson";
  activityLabel?: string;
};

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function buildExamWrongChoiceAnalysisPt(item: EltisCoachItem, selected: string): string {
  const specific = selected ? item.distractorNotesPt?.[selected]?.trim() : "";
  if (specific) return specific;
  if (!selected) {
    return `Nenhuma alternativa foi registrada para esta questão de ${item.microSkill}. A pista-chave "${item.evidenceCue}" aponta diretamente para "${item.answer}".`;
  }
  return `A opção "${selected}" é um distrator típico de ${item.microSkill} e não se sustenta diante da pista "${item.evidenceCue}". Compare com "${item.answer}", que corresponde exatamente ao que a questão pede sem contrariar o texto ou a regra.`;
}

function renderExamTextWithEvidence(text: string, cue: string) {
  const hit = cue ? extractEvidenceHighlight(text, cue) : null;
  if (!hit) {
    return <EnglishSignalText text={targetText(text)} showSignals />;
  }
  return (
    <>
      <EnglishSignalText text={targetText(hit.before)} showSignals />
      <mark className="eltis-evidence-mark is-animated">{targetText(hit.match)}</mark>
      <EnglishSignalText text={targetText(hit.after)} showSignals />
    </>
  );
}

function renderExamPassageExcerpt(passage: string, cue: string) {
  const hit = cue ? extractEvidenceHighlight(passage, cue) : null;
  if (!hit) {
    const snippet = passage.length > 320 ? `${passage.slice(0, 320).replace(/\s+\S*$/, "")}…` : passage;
    return <EnglishSignalText text={targetText(snippet)} showSignals />;
  }
  const trimBefore =
    hit.before.length > 170
      ? `…${hit.before.slice(hit.before.length - 170).replace(/^\S*\s+/, "")}`
      : hit.before;
  const trimAfter =
    hit.after.length > 170
      ? `${hit.after.slice(0, 170).replace(/\s+\S*$/, "")}…`
      : hit.after;
  return (
    <>
      <EnglishSignalText text={targetText(trimBefore)} showSignals />
      <mark className="eltis-evidence-mark is-animated">{targetText(hit.match)}</mark>
      <EnglishSignalText text={targetText(trimAfter)} showSignals />
    </>
  );
}

function renderExamCompletedPrompt(prompt: string, answer: string) {
  const match = /_{2,}/.exec(prompt);
  if (!match) return null;
  return (
    <>
      {targetText(prompt.slice(0, match.index))}
      <mark className="eltis-evidence-mark is-animated">{targetText(answer)}</mark>
      {targetText(prompt.slice(match.index + match[0].length))}
    </>
  );
}

export function EltisExamCenter({
  userId,
  mascot,
  level,
  completed,
  state,
  onSaveActiveExam,
  onCompleteExam,
  onExamActiveChange,
  onTrainAxis,
  onAskProfessor,
  onOpenSparkyLesson,
}: {
  userId: string;
  mascot: MascotId;
  level: Level;
  completed: Record<string, string>;
  state: EltisCoachState;
  onSaveActiveExam: (exam: EltisActiveExam | null) => void;
  onCompleteExam: (record: EltisExamRecord) => void;
  onExamActiveChange: (active: boolean) => void;
  onTrainAxis: (axis: EltisDiagnosticAxis) => void;
  onAskProfessor: (prompt: string, contextOverride?: ExamAskProfessorContextOverride) => void;
  onOpenSparkyLesson: (lesson: Lesson) => void;
}) {
  const persona = getProfessorPersona(mascot);
  const askPinkyLabel =
    mascot === "pinky" ? "Perguntar à Pinky" : `Perguntar ${persona.toArticle} ${persona.name}`;
  const [sealedMode, setSealedMode] = useState(false);
  const [viewReport, setViewReport] = useState<EltisExamRecord | null>(null);
  const [reviewFilter, setReviewFilter] = useState<"all" | "wrong" | "listening" | "reading">("all");
  const [reviewPlayingId, setReviewPlayingId] = useState<string | null>(null);
  const [confirmAbandon, setConfirmAbandon] = useState(false);
  const [selected, setSelected] = useState<string>(() => {
    if (!state.activeExam) return "";
    const curId = state.activeExam.itemIds[state.activeExam.index];
    return curId ? state.activeExam.answers[curId] ?? "" : "";
  });
  const [elapsed, setElapsed] = useState<number>(() => state.activeExam?.elapsedSec ?? 0);
  const [audioStatus, setAudioStatus] = useState<EltisAudioStatus>("idle");
  const [audioError, setAudioError] = useState("");
  const [audioTechnicalFailure, setAudioTechnicalFailure] = useState(false);
  const [readAloudPlaying, setReadAloudPlaying] = useState(false);

  const audioCtrl = useRef<EltisAudioController | null>(null);
  const reviewAudioCtrl = useRef<EltisAudioController | null>(null);
  const stopReadAloud = useRef<(() => void) | null>(null);

  const active = state.activeExam;
  const activeItem = active ? itemById.get(active.itemIds[active.index]) : undefined;
  const timerPausedForAudio = audioStatus === "unavailable" || audioTechnicalFailure;

  useEffect(() => {
    onExamActiveChange(Boolean(active));
    return () => onExamActiveChange(false);
  }, [active, onExamActiveChange]);

  useEffect(() => {
    if (!active || timerPausedForAudio) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [active, timerPausedForAudio]);

  // Controlled single-next-item prefetch for upcoming Listening question
  useEffect(() => {
    if (!active) return;
    const nextId = active.itemIds[active.index + 1];
    const nextItem = nextId ? itemById.get(nextId) : undefined;
    if (nextItem?.section === "Listening" && nextItem.audioId) {
      prefetchEltisStimulus(nextItem.audioId);
    }
  }, [active]);

  useEffect(() => {
    if (!active || viewReport || sealedMode) return;
    if (!activeItem) return;
    const options = orderEltisOptions(activeItem, active.index, active.id);
    const elim = active.eliminated[activeItem.id] ?? [];
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (event.key === "Enter" && selected) {
        if (target?.closest("button, summary, a")) return;
        event.preventDefault();
        stopAllAudio();
        const nextAnswers = { ...active.answers, [activeItem.id]: selected };
        const updated: EltisActiveExam = { ...active, answers: nextAnswers, elapsedSec: elapsed };
        if (active.index + 1 >= active.itemIds.length) {
          const record = buildExamReport(eltisCoachBank, updated, elapsed);
          onCompleteExam(record);
          setViewReport(record);
          setSelected("");
        } else {
          onSaveActiveExam({ ...updated, index: active.index + 1 });
          setSelected("");
          setConfirmAbandon(false);
          setAudioError("");
        }
        return;
      }
      const idxMap: Record<string, number> = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
      const pos = idxMap[event.key.toLowerCase()];
      if (pos !== undefined) {
        const opt = options[pos];
        if (opt && !elim.includes(opt)) {
          event.preventDefault();
          setSelected(opt);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, activeItem, viewReport, sealedMode, selected, elapsed]);

  useEffect(() => {
    return () => {
      audioCtrl.current?.stop();
      reviewAudioCtrl.current?.stop();
      stopReadAloud.current?.();
    };
  }, []);

  function stopAllAudio() {
    audioCtrl.current?.stop();
    audioCtrl.current = null;
    reviewAudioCtrl.current?.stop();
    reviewAudioCtrl.current = null;
    stopReadAloud.current?.();
    stopReadAloud.current = null;
    setAudioStatus("idle");
    setReviewPlayingId(null);
    setReadAloudPlaying(false);
  }

  function handleReviewReplayAudio(item: EltisCoachItem) {
    if (reviewPlayingId === item.id) {
      reviewAudioCtrl.current?.stop();
      reviewAudioCtrl.current = null;
      setReviewPlayingId(null);
      return;
    }
    reviewAudioCtrl.current?.stop();
    stopReadAloud.current?.();
    setReadAloudPlaying(false);
    setReviewPlayingId(item.id);
    reviewAudioCtrl.current = playEltisStimulus(item, {
      mascot,
      rate: 1,
      onStatus: (status) => {
        if (status === "idle" || status === "unavailable") {
          setReviewPlayingId((cur) => (cur === item.id ? null : cur));
        }
      },
    });
  }

  function startNewExam(mode: EltisExamMode) {
    stopAllAudio();
    setViewReport(null);
    setConfirmAbandon(false);
    const seed = `exam-${Date.now()}-${state.examHistory.length + 1}`;
    const recentExamItemIds = state.examHistory
      .slice(-2)
      .flatMap((rec) => rec.answers.map((a) => a.itemId));
    const items = selectExamBlueprint(eltisCoachBank, mode, {
      seed,
      seenItemIds: Object.keys(state.drillMastery),
      recentExamItemIds,
    });
    const fresh: EltisActiveExam = {
      id: `exam-${Date.now()}`,
      mode,
      seed,
      bankVersion: ELTIS_BANK_VERSION,
      itemIds: items.map((item) => item.id),
      index: 0,
      answers: {},
      eliminated: {},
      playCounts: {},
      technicalFailures: [],
      startedAt: Date.now(),
      elapsedSec: 0,
    };
    setElapsed(0);
    setSelected("");
    setAudioError("");
    setAudioTechnicalFailure(false);
    onSaveActiveExam(fresh);
  }

  function abandonExam() {
    stopAllAudio();
    onSaveActiveExam(null);
    setSelected("");
    setAudioError("");
  }

  if (sealedMode) {
    return (
      <div className="eltis-sealed-wrapper">
        <button type="button" className="text-button" onClick={() => setSealedMode(false)}>
          ← {t("Voltar à Central de Simulados ELTiS 2.0")}
        </button>
        <EltisSimulator
          userId={userId}
          mascot={mascot}
          level={level}
          completed={completed}
          onOpen={onOpenSparkyLesson}
        />
      </div>
    );
  }

  if (viewReport) {
    const band = bandForScore(viewReport.estimatedScore);
    const techFailures = viewReport.technicalFailures ?? [];
    const techFailureSet = new Set(techFailures);
    const evaluatedTotal = viewReport.evaluatedTotal ?? viewReport.total - techFailures.length;
    const confidenceLabel =
      viewReport.confidence === "high"
        ? "Alta"
        : viewReport.confidence === "low"
          ? "Baixa"
          : "Média";
    const evaluatedAxes = ELTIS_AXES.filter((axis) => {
      const b = viewReport.axisBreakdown?.[axis];
      return b ? b.status === "evaluated" : true;
    });
    const weakest =
      [...evaluatedAxes].sort((a, b) => {
        const pctA = viewReport.axisBreakdown?.[a]?.percent ?? viewReport.axisScores[a];
        const pctB = viewReport.axisBreakdown?.[b]?.percent ?? viewReport.axisScores[b];
        return pctA - pctB;
      })[0] ?? "grammar";
    const missedAnswers = viewReport.answers.filter((a) => !a.correct && !techFailureSet.has(a.itemId));
    const topMissedItems = missedAnswers
      .slice(0, 3)
      .map((a) => ({ ans: a, item: itemById.get(a.itemId) }))
      .filter((entry): entry is { ans: EltisExamRecord["answers"][number]; item: NonNullable<ReturnType<typeof itemById.get>> } => Boolean(entry.item));
    const needsRecovery = viewReport.percent < 60 && evaluatedTotal > 0;

    return (
      <section className="eltis-report-card" aria-labelledby="eltis-report-heading">
        <header className="eltis-report-header">
          <div>
            <p className="eyebrow">{t("RELATÓRIO INTERNO DE DESEMPENHO")}</p>
            <h1 id="eltis-report-heading">
              {viewReport.correct}/{evaluatedTotal} {t("acertos")} ({viewReport.percent}%)
            </h1>
            <small>
              {viewReport.mode === "full-50"
                ? t("Simulado Completo Interno (50q)")
                : t("Simulado Abreviado Interno (24q)")}{" "}
              · {formatDuration(viewReport.durationSec)} · {t("Confiança:")} {t(confidenceLabel)}
            </small>
          </div>
          <div className="eltis-report-overall">
            <span>{t("Estimativa experimental")}</span>
            <strong>{viewReport.estimatedScore}</strong>
            <small>
              {t(band.labelPt)}
              {state.baseline.hasOfficialReport
                ? ` · ${t("Boletim oficial registrado:")} ${state.baseline.overall}`
                : ""}
            </small>
          </div>
        </header>

        {techFailures.length > 0 && (
          <p role="status" lang={getSupportLocale()} className="eltis-inline-alert">
            {supportT(
              `${techFailures.length} questão(ões) teve falha técnica de áudio e foi excluída do cálculo de desempenho linguístico para não distorcer seu resultado.`,
            )}
          </p>
        )}

        <p lang={getSupportLocale()} className="eltis-disclaimer-box">
          {supportT(
            "Transparência: a métrica principal acima é sua porcentagem de acertos neste simulado interno. A estimativa na escala 500–800 é experimental e não substitui nem prevê uma nota oficial da Ballard & Tighe.",
          )}
        </p>

        {needsRecovery && (
          <section className="eltis-card eltis-recovery-card" aria-labelledby="eltis-recovery-heading">
            <p className="eyebrow">{t("RECUPERAÇÃO PEDAGÓGICA GUIADA")}</p>
            <h2 id="eltis-recovery-heading">
              {t("Vamos transformar estes erros em aprendizado antes de fazer outro simulado")}
            </h2>
            <p lang={getSupportLocale()}>
              {supportT(
                `Este resultado (${viewReport.correct}/${evaluatedTotal}) mostra exatamente onde concentrar sua energia agora — sem precisar repetir simulados longos antes de consolidar a base. Seu foco prioritário agora é ${ELTIS_AXIS_META[weakest].labelPt}.`,
              )}
            </p>
            {topMissedItems.length > 0 && (
              <ul className="eltis-recovery-list">
                {topMissedItems.map(({ item }) => (
                  <li key={item.id}>
                    <strong>{item.microSkill}</strong> ({item.partLabel}): {item.explanationPt}
                  </li>
                ))}
              </ul>
            )}
            <div className="eltis-report-actions">
              <button type="button" className="primary-button" onClick={() => onTrainAxis(weakest)}>
                {t(`Fazer treino curto guiado de ${ELTIS_AXIS_META[weakest].shortPt}`)}{" "}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() =>
                  onAskProfessor(
                    `Fiz ${viewReport.correct}/${evaluatedTotal} (${viewReport.percent}%) no simulado interno. Minha maior dificuldade foi ${ELTIS_AXIS_META[weakest].labelPt}. Vamos revisar passo a passo as questões que mais pesaram?`,
                    {
                      source: "exam-review",
                      activityLabel: `Revisão do Simulado (${viewReport.mode === "full-50" ? "50q" : "24q"})`,
                    },
                  )
                }
              >
                <Bot size={16} aria-hidden="true" /> {t(`Revisar erros com ${persona.name}`)}
              </button>
            </div>
          </section>
        )}

        <div className="eltis-report-axes">
          <h2>{t("Desempenho por Competência")}</h2>
          <div className="eltis-report-axis-grid">
            {ELTIS_AXES.map((axis) => {
              const breakdown = viewReport.axisBreakdown?.[axis];
              const isInsufficient = breakdown?.status === "insufficient_data";
              const pct = isInsufficient
                ? 0
                : breakdown?.percent ?? Math.max(0, Math.min(100, Math.round(((viewReport.axisScores[axis] - 500) / 300) * 100)));
              return (
                <article key={axis} className="eltis-report-axis-item">
                  <div className="eltis-report-axis-top">
                    <span>{t(ELTIS_AXIS_META[axis].labelPt)}</span>
                    <strong>
                      {isInsufficient
                        ? t("Dados insuficientes")
                        : breakdown
                          ? `${breakdown.correct}/${breakdown.total} (${breakdown.percent}%)`
                          : `${viewReport.axisScores[axis]}`}
                    </strong>
                  </div>
                  <div className="eltis-axis-bar-track">
                    <div className="eltis-axis-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="eltis-report-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              stopAllAudio();
              setViewReport(null);
            }}
          >
            {t("Voltar aos simulados")}
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() =>
              onAskProfessor(
                `Terminei o simulado interno com ${viewReport.correct}/${evaluatedTotal} (${viewReport.percent}%). Meu menor desempenho foi em ${ELTIS_AXIS_META[weakest].labelPt}. O que devo estudar primeiro?`,
                {
                  source: "exam-review",
                  activityLabel: `Revisão do Simulado (${viewReport.mode === "full-50" ? "50q" : "24q"})`,
                },
              )
            }
          >
            <Bot size={16} aria-hidden="true" /> {t(`Analisar boletim com ${persona.name}`)}
          </button>
          <button type="button" className="primary-button" onClick={() => onTrainAxis(weakest)}>
            {t("Treinar ponto mais fraco:")} {t(ELTIS_AXIS_META[weakest].shortPt)}{" "}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>

        <details className="eltis-review-details" open>
          <summary>
            {t("Revisão questão a questão")} ({viewReport.correct}/{viewReport.total})
          </summary>
          <div className="eltis-filter-pills" role="group" aria-label={localizeAttribute("Filtrar revisão do simulado")}>
            {(
              [
                ["all", `Todas (${viewReport.answers.length})`],
                ["wrong", `Só erradas (${viewReport.answers.filter((a) => !a.correct).length})`],
                ["listening", "Listening"],
                ["reading", "Reading"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={reviewFilter === key}
                onClick={() => setReviewFilter(key)}
              >
                {t(label)}
              </button>
            ))}
          </div>
          <div className="eltis-review-list">
            {(() => {
              const examActivityLabel = `Revisão do Simulado (${viewReport.mode === "full-50" ? "50q" : "24q"})`;
              const firstWrongIdx = viewReport.answers.findIndex((a) => !a.correct);
              return viewReport.answers.map((ans, idx) => {
                const item = itemById.get(ans.itemId);
                if (!item) return null;
                if (reviewFilter === "wrong" && ans.correct) return null;
                if (reviewFilter === "listening" && item.section !== "Listening") return null;
                if (reviewFilter === "reading" && item.section !== "Reading") return null;
                const strategyNudge = getStrategyNudgePt(item);
                const otherNotes = item.distractorNotesPt
                  ? Object.entries(item.distractorNotesPt).filter(
                      ([opt, note]) => opt !== item.answer && opt !== ans.selected && Boolean(note?.trim()),
                    )
                  : [];
                const defaultOpen = !ans.correct && (reviewFilter === "wrong" || idx === firstWrongIdx);
                const isReplaying = reviewPlayingId === item.id;
                return (
                  <article key={item.id} className={ans.correct ? "eltis-review-item is-correct" : "eltis-review-item is-wrong"}>
                    <header>
                      <span>
                        #{idx + 1} · {item.partLabel} · {item.microSkill}
                      </span>
                      {ans.correct ? (
                        <strong className="is-right">
                          <CheckCircle2 size={16} aria-hidden="true" /> {t("Acertou")}
                        </strong>
                      ) : (
                        <strong className="is-bad">
                          <XCircle size={16} aria-hidden="true" /> {t("Errou")}
                        </strong>
                      )}
                    </header>
                    <p lang="en" className="eltis-review-prompt">
                      {targetText(item.prompt)}
                    </p>
                    <div className="eltis-review-choices">
                      <span>
                        {t("Sua resposta:")} <strong lang="en">{targetText(ans.selected || "—")}</strong>
                      </span>
                      {!ans.correct && (
                        <span>
                          {t("Correta:")} <strong lang="en">{targetText(item.answer)}</strong>
                        </span>
                      )}
                    </div>

                    <details
                      className={ans.correct ? "eltis-more-info is-correct" : "eltis-more-info is-wrong"}
                      open={defaultOpen}
                    >
                      <summary className="eltis-more-info-summary">
                        <span className="eltis-more-info-summary-main">
                          <BookOpenCheck size={16} aria-hidden="true" />
                          <span>{t("Mais informações")}</span>
                        </span>
                        <span className="eltis-more-info-summary-hint">
                          {t(ans.correct ? "Ver passo a passo, regra e contexto" : "Explicação completa do erro")}
                        </span>
                      </summary>

                      <div className="eltis-more-info-grid">
                        {!ans.correct && (
                          <section
                            className="eltis-more-info-card is-wrong-analysis"
                            aria-label={localizeAttribute("Por que sua resposta não funciona")}
                          >
                            <h3 className="eltis-more-info-heading">
                              <AlertTriangle size={15} aria-hidden="true" />
                              <span>{t("Por que sua resposta não funciona")}</span>
                            </h3>
                            <div className="eltis-choice-compare">
                              <div className="eltis-choice-pill is-picked">
                                <span>{t("Você marcou")}</span>
                                <strong lang="en">{targetText(ans.selected || "—")}</strong>
                              </div>
                              <div className="eltis-choice-pill is-answer">
                                <span>{t("Resposta certa")}</span>
                                <strong lang="en">{targetText(item.answer)}</strong>
                              </div>
                            </div>
                            <p lang={getSupportLocale()}>
                              <PedagogicalText
                                text={supportT(buildExamWrongChoiceAnalysisPt(item, ans.selected))}
                                animated={false}
                                defaultTone="trap"
                              />
                            </p>
                            <div className="eltis-more-info-trap-callout" lang={getSupportLocale()}>
                              <strong>{t("Armadilha frequente no ELTiS:")}</strong>{" "}
                              <PedagogicalText text={supportT(item.trapPt)} animated={false} defaultTone="trap" />
                            </div>
                          </section>
                        )}

                        <section
                          className="eltis-more-info-card is-solution"
                          aria-label={localizeAttribute("Passo a passo da resolução")}
                        >
                          <h3 className="eltis-more-info-heading">
                            <Compass size={15} aria-hidden="true" />
                            <span>{t("Passo a passo da resolução")}</span>
                          </h3>
                          <p lang={getSupportLocale()}>
                            <PedagogicalText text={supportT(item.explanationPt)} animated={false} />
                          </p>
                          <div className="eltis-feedback-evidence">
                            <span>{t("Pista-chave:")}</span>
                            <code lang="en" className="eltis-evidence-code">{targetText(item.evidenceCue)}</code>
                          </div>
                          <div className="eltis-more-info-strategy" lang={getSupportLocale()}>
                            <strong>
                              <Lightbulb size={14} aria-hidden="true" /> {t(strategyNudge.title)}
                            </strong>
                            <ol className="eltis-step-list">
                              <li>
                                <PedagogicalText text={supportT(strategyNudge.steps[0])} animated={false} maxHighlights={5} />
                              </li>
                              <li>
                                <PedagogicalText text={supportT(strategyNudge.steps[1])} animated={false} maxHighlights={5} />
                              </li>
                            </ol>
                          </div>
                          {ans.correct && (
                            <div className="eltis-more-info-trap-callout" lang={getSupportLocale()}>
                              <strong>{t("Pegadinha que você evitou:")}</strong>{" "}
                              <PedagogicalText text={supportT(item.trapPt)} animated={false} defaultTone="trap" />
                            </div>
                          )}
                          {otherNotes.length > 0 && (
                            <div className="eltis-other-distractors" lang={getSupportLocale()}>
                              <strong>{t("Por que as outras alternativas também não servem:")}</strong>
                              <ul>
                                {otherNotes.map(([opt, note]) => (
                                  <li key={opt}>
                                    <strong lang="en">{targetText(opt)}:</strong> {supportT(note)}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </section>

                        <EltisVocabGlossaryCard item={item} selected={ans.selected} />

                        <section
                          className="eltis-more-info-card is-context"
                          aria-label={localizeAttribute("Contexto completo")}
                        >
                          <div className="eltis-more-info-context-head">
                            <h3 className="eltis-more-info-heading">
                              {item.transcript ? (
                                <Headphones size={15} aria-hidden="true" />
                              ) : (
                                <FileText size={15} aria-hidden="true" />
                              )}
                              <span>
                                {item.transcript
                                  ? t("Contexto completo · Transcrição do áudio")
                                  : item.passage
                                    ? t("Contexto completo · Evidência no texto")
                                    : t("Contexto completo · Frase correta")}
                              </span>
                            </h3>
                            {item.section === "Listening" && (
                              <button
                                type="button"
                                className="secondary-button eltis-inline-replay-btn"
                                onClick={() => handleReviewReplayAudio(item)}
                              >
                                {isReplaying ? (
                                  <>
                                    <Pause size={14} aria-hidden="true" /> {t("Pausar áudio")}
                                  </>
                                ) : (
                                  <>
                                    <Play size={14} aria-hidden="true" /> {t("Ouvir novamente")}
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                          {item.transcript ? (
                            <p className="eltis-context-excerpt" lang="en">
                              {renderExamTextWithEvidence(item.transcript, item.evidenceCue)}
                            </p>
                          ) : item.passage ? (
                            <p className="eltis-context-excerpt" lang="en">
                              {renderExamPassageExcerpt(item.passage, item.evidenceCue)}
                            </p>
                          ) : (
                            <p className="eltis-context-excerpt" lang="en">
                              {renderExamCompletedPrompt(item.prompt, item.answer) ?? (
                                <>
                                  {targetText(item.prompt)}{" "}
                                  <mark className="eltis-evidence-mark is-animated">{targetText(item.answer)}</mark>
                                </>
                              )}
                            </p>
                          )}
                        </section>

                        <div className="eltis-more-info-ask">
                          <div className="eltis-more-info-ask-copy" lang={getSupportLocale()}>
                            <strong>{t("Quer tirar uma dúvida sobre esta questão?")}</strong>
                            <small>
                              {supportT(
                                ans.correct
                                  ? `Peça para ${persona.article} ${persona.name} aprofundar a regra ou sugerir outra questão parecida.`
                                  : `Peça para ${persona.article} ${persona.name} explicar o erro de outro jeito e mostrar a armadilha.`,
                              )}
                            </small>
                          </div>
                          <button
                            type="button"
                            className="eltis-pinky-cta"
                            onClick={() =>
                              onAskProfessor(
                                ans.correct
                                  ? `Na revisão do simulado eu acertei a questão "${item.prompt}" (${item.microSkill}) marcando "${ans.selected}". Pode reforçar a regra e dar outro exemplo parecido?`
                                  : `No simulado eu errei a questão "${item.prompt}" (${item.microSkill}). Marquei "${ans.selected}" e a correta era "${item.answer}". Me explica passo a passo por que minha resposta não funciona?`,
                                {
                                  item,
                                  selectedAnswer: ans.selected,
                                  wasCorrect: ans.correct,
                                  explanationMode: ans.correct ? "full" : "why_missed",
                                  source: "exam-review",
                                  activityLabel: examActivityLabel,
                                },
                              )
                            }
                          >
                            <Bot size={17} aria-hidden="true" />
                            <span>{t(askPinkyLabel)}</span>
                          </button>
                        </div>
                      </div>
                    </details>
                  </article>
                );
              });
            })()}
          </div>
        </details>
      </section>
    );
  }

  if (active) {
    const item = activeItem;
    if (!item) {
      return (
        <section className="eltis-card">
          <p>{t("Não foi possível carregar esta questão.")}</p>
          <button type="button" className="primary-button" onClick={abandonExam}>
            {t("Reiniciar simulado")}
          </button>
        </section>
      );
    }
    const options = orderEltisOptions(item, active.index, active.id);

    const maxPlays = item.maxPlays ?? (item.part === "directions" || item.part === "math" ? 2 : 1);
    const playsUsed = active.playCounts[item.id] ?? 0;
    const itemEliminated = active.eliminated[item.id] ?? [];
    const hasPassage = Boolean(item.passage || item.dataTable);

    function handleExamPlay(retryCacheBust?: string) {
      setAudioError("");
      setAudioTechnicalFailure(false);
      if (!retryCacheBust && audioStatus === "paused" && audioCtrl.current) {
        audioCtrl.current.resume();
        return;
      }
      if (!retryCacheBust && audioStatus === "playing") {
        audioCtrl.current?.pause();
        return;
      }
      if (playsUsed >= maxPlays) return;

      stopReadAloud.current?.();
      setReadAloudPlaying(false);

      audioCtrl.current = playEltisStimulus(item!, {
        mascot,
        rate: 1,
        cacheBust: retryCacheBust,
        onStatus: setAudioStatus,
        onStarted: () => {
          const nextCounts = { ...active!.playCounts, [item!.id]: playsUsed + 1 };
          onSaveActiveExam({ ...active!, playCounts: nextCounts, elapsedSec: elapsed });
        },
        onError: (msg, meta) => {
          setAudioError(msg);
          if (meta?.technicalFailure) {
            setAudioTechnicalFailure(true);
          }
        },
      });
    }

    function markTechnicalFailureAndSkip() {
      stopAllAudio();
      const nextFailures = Array.from(new Set([...(active!.technicalFailures ?? []), item!.id]));
      const updated: EltisActiveExam = {
        ...active!,
        technicalFailures: nextFailures,
        elapsedSec: elapsed,
      };
      setAudioError("");
      setAudioTechnicalFailure(false);
      setSelected("");
      if (active!.index + 1 >= active!.itemIds.length) {
        const record = buildExamReport(eltisCoachBank, updated, elapsed);
        onCompleteExam(record);
        setViewReport(record);
        return;
      }
      onSaveActiveExam({
        ...updated,
        index: active!.index + 1,
      });
    }

    function handleExamReadAloud() {
      if (readAloudPlaying) {
        stopReadAloud.current?.();
        setReadAloudPlaying(false);
        return;
      }
      audioCtrl.current?.stop();
      setAudioStatus("idle");
      stopReadAloud.current = speakQuestionReadAloud(item!.prompt, options, setReadAloudPlaying);
    }

    function toggleEliminate(option: string) {
      const next = itemEliminated.includes(option)
        ? itemEliminated.filter((o) => o !== option)
        : [...itemEliminated, option];
      onSaveActiveExam({
        ...active!,
        eliminated: { ...active!.eliminated, [item!.id]: next },
        elapsedSec: elapsed,
      });
      if (selected === option) setSelected("");
    }

    function confirmAndNext() {
      if (!selected) return;
      stopAllAudio();
      const nextAnswers = { ...active!.answers, [item!.id]: selected };
      const updated: EltisActiveExam = {
        ...active!,
        answers: nextAnswers,
        elapsedSec: elapsed,
      };

      if (active!.index + 1 >= active!.itemIds.length) {
        const record = buildExamReport(eltisCoachBank, updated, elapsed);
        onCompleteExam(record);
        setViewReport(record);
        setSelected("");
        return;
      }

      onSaveActiveExam({
        ...updated,
        index: active!.index + 1,
      });
      setSelected("");
      setAudioError("");
    }

    return (
      <section className="eltis-exam-runner" aria-labelledby="exam-question-heading">
        <header className="eltis-exam-topbar">
          <div>
            <span className="eltis-part-badge">{item.partLabel}</span>
            <small>{t("Modo Prova Real · sem dicionário ou dicas")}</small>
          </div>
          <div className="eltis-exam-status">
            <span className="eltis-timer-pill" title={localizeAttribute("Tempo decorrido")}>
              <Clock3 size={14} aria-hidden="true" /> {formatDuration(elapsed)}
            </span>
            <span className="eltis-counter">
              {t("Questão")} {active.index + 1} {t("de")} {active.itemIds.length}
            </span>
          </div>
        </header>

        <progress
          value={active.index + 1}
          max={active.itemIds.length}
          aria-label={localizeAttribute("Progresso do simulado")}
        />

        <div
          key={item.id}
          className={hasPassage ? "eltis-split-layout eltis-question-stage" : "eltis-single-layout eltis-question-stage"}
        >
          {hasPassage && (
            <article className="eltis-passage-pane">
              {item.passageSubject && <span className="eyebrow">{item.passageSubject}</span>}
              {item.passageTitle && <h2 lang="en">{targetText(item.passageTitle)}</h2>}
              {item.passage && (
                <div className="eltis-passage-text" lang="en">
                  {targetText(item.passage)}
                </div>
              )}
              {item.dataTable && (
                <div className="eltis-table-wrap">
                  <table className="eltis-data-table" lang="en">
                    <caption>{targetText(item.dataTable.caption)}</caption>
                    <thead>
                      <tr>
                        {item.dataTable.headers.map((h) => (
                          <th key={h} scope="col">
                            {targetText(h)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {item.dataTable.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx}>{targetText(cell)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </article>
          )}

          <div className="eltis-question-pane">
            {item.section === "Listening" && (
              <div className="eltis-audio-box">
                <div className="eltis-audio-main">
                  <Headphones size={22} aria-hidden="true" />
                  <div>
                    <strong>{item.speakerLabel || "Classroom Audio"}</strong>
                    <small>
                      {playsUsed}/{maxPlays} {t("reproduções usadas")} ·{" "}
                      {maxPlays === 2 ? t("Parte curta: até 2x") : t("Áudio longo: 1x")}
                      <span className="eltis-audio-pips" aria-hidden="true">
                        {Array.from({ length: maxPlays }).map((_, pIdx) => (
                          <i key={pIdx} className={pIdx < maxPlays - playsUsed ? "is-left" : "is-used"} />
                        ))}
                      </span>
                    </small>
                  </div>
                  <button
                    type="button"
                    className="primary-button"
                    disabled={audioStatus !== "playing" && audioStatus !== "paused" && playsUsed >= maxPlays}
                    onClick={() => handleExamPlay()}
                  >
                    {audioStatus === "playing" ? (
                      <>
                        <Pause size={16} aria-hidden="true" /> {t("Pausar")}
                      </>
                    ) : audioStatus === "paused" ? (
                      <>
                        <Play size={16} aria-hidden="true" /> {t("Retomar")}
                      </>
                    ) : (
                      <>
                        <Play size={16} aria-hidden="true" /> {playsUsed > 0 ? t("Ouvir 2ª vez") : t("Ouvir")}
                      </>
                    )}
                  </button>
                </div>
                {audioError && (
                  <div role="alert" className="eltis-inline-alert">
                    <p>{supportT(audioError)}</p>
                    {audioTechnicalFailure && (
                      <div className="eltis-report-actions">
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => handleExamPlay(String(Date.now()))}
                        >
                          <RotateCcw size={14} aria-hidden="true" /> {t("Tentar carregar novamente")}
                        </button>
                        <button
                          type="button"
                          className="text-button"
                          onClick={markTechnicalFailureAndSkip}
                        >
                          {t("Registrar falha técnica e pular questão")}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="eltis-prompt-row">
              <h2 id="exam-question-heading" lang="en">
                {renderInteractiveBlankPrompt(item.prompt, {
                  selected,
                  checked: false,
                })}
              </h2>
              <button
                type="button"
                className="secondary-button eltis-read-aloud-btn"
                onClick={handleExamReadAloud}
                title={localizeAttribute("Recurso oficial do ELTiS: ouvir pergunta e alternativas")}
              >
                <Volume2 size={16} aria-hidden="true" />
                <span>{t(readAloudPlaying ? "Parar leitura" : "Ouvir pergunta")}</span>
              </button>
            </div>

            <div className="eltis-options-list" role="radiogroup" aria-labelledby="exam-question-heading">
              {options.map((option, oIdx) => {
                const letter = String.fromCharCode(65 + oIdx);
                const isElim = itemEliminated.includes(option);
                const isSelected = selected === option;
                return (
                  <div
                    key={option}
                    className={[
                      "eltis-option-row",
                      isSelected ? "is-selected" : "",
                      isElim ? "is-eliminated" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <label className="eltis-option-label">
                      <input
                        type="radio"
                        name="eltis-exam-option"
                        value={option}
                        checked={isSelected}
                        disabled={isElim}
                        onChange={() => setSelected(option)}
                      />
                      <span className="eltis-option-letter">{letter}</span>
                      <span className="eltis-option-text" lang="en">
                        {targetText(option)}
                      </span>
                    </label>
                    <button
                      type="button"
                      className="eltis-eliminate-btn"
                      aria-pressed={isElim}
                      aria-label={localizeAttribute(`Riscar alternativa ${letter}`)}
                      onClick={() => toggleEliminate(option)}
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>

            <footer className="eltis-runner-footer">
              {confirmAbandon ? (
                <div className="eltis-confirm-abandon">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => {
                      setConfirmAbandon(false);
                      abandonExam();
                    }}
                  >
                    {t("Confirmar encerramento")}
                  </button>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => setConfirmAbandon(false)}
                  >
                    {t("Continuar prova")}
                  </button>
                </div>
              ) : (
                <button type="button" className="text-button" onClick={() => setConfirmAbandon(true)}>
                  <RotateCcw size={15} aria-hidden="true" /> {t("Encerrar tentativa")}
                </button>
              )}
              <button
                type="button"
                className="primary-button"
                disabled={!selected}
                onClick={() => {
                  setConfirmAbandon(false);
                  confirmAndNext();
                }}
              >
                {active.index + 1 >= active.itemIds.length
                  ? t("Finalizar e ver boletim")
                  : t("Confirmar e continuar")}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </footer>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="eltis-exam-hub">
      <header className="page-heading">
        <div>
          <p className="eyebrow">{t("SIMULADO FIEL AO ELTiS 2.0")}</p>
          <h1>{t("Central de Simulados")}</h1>
        </div>
      </header>
      <p lang={getSupportLocale()} className="eltis-muted-note">
        {supportT(
          "Regras autênticas da prova: instruções curtas e matemática tocam até 2x; diálogos e palestras tocam apenas 1x. Você pode ouvir a pergunta/alternativas em voz alta e riscar distratores.",
        )}
      </p>

      <div className="eltis-exam-options">
        <article className="eltis-exam-option-card is-recommended">
          <span className="eltis-priority-chip">{t("AVALIAÇÃO COMPLETA INTERNA")}</span>
          <h2>{t("Simulado Completo Interno (50q)")}</h2>
          <p lang={getSupportLocale()}>
            {supportT("24 Listening + 26 Reading com seleção estratificada, áudios neurais de estúdio e relatório por competência. (A prova oficial ELTiS 2.0 é aplicada por organizações autorizadas: ~30–35 min Listening + ~45 min Reading.)")}
          </p>
          <div className="eltis-exam-facts">
            <span><strong>50</strong> {t("questões")}</span>
            <span><strong>2x / 1x</strong> {t("áudio")}</span>
            <span><strong>~55 min</strong></span>
          </div>
          <button type="button" className="primary-button" onClick={() => startNewExam("full-50")}>
            <FileCheck2 size={17} aria-hidden="true" /> {t("Iniciar simulado de 50 questões")}
          </button>
        </article>

        <article className="eltis-exam-option-card">
          <span className="eltis-priority-chip">{t("AVALIAÇÃO ABREVIADA INTERNA")}</span>
          <h2>{t("Simulado Abreviado Interno (24q)")}</h2>
          <p lang={getSupportLocale()}>
            {supportT("12 Listening + 12 Reading cobrindo todos os eixos e partes da prova com formulários variados a cada tentativa.")}
          </p>
          <div className="eltis-exam-facts">
            <span><strong>24</strong> {t("questões")}</span>
            <span><strong>6</strong> {t("eixos")}</span>
            <span><strong>~25 min</strong></span>
          </div>
          <button type="button" className="secondary-button" onClick={() => startNewExam("sprint-24")}>
            {t("Iniciar simulado de 24 questões")}
          </button>
        </article>

        <article className="eltis-exam-option-card">
          <span className="eltis-priority-chip">
            <ShieldCheck size={13} aria-hidden="true" /> {t("SERVIDOR SPARKY")}
          </span>
          <h2>{t("Simulado Selado com Áudio de Estúdio")}</h2>
          <p lang={getSupportLocale()}>
            {supportT("O simulado original do Sparky com 24 questões e gravações dedicadas de estúdio.")}
          </p>
          <div className="eltis-exam-facts">
            <span><strong>24</strong> {t("questões")}</span>
            <span><strong>MP3</strong> {t("estúdio")}</span>
            <span><strong>~30 min</strong></span>
          </div>
          <button type="button" className="secondary-button" onClick={() => setSealedMode(true)}>
            {t("Abrir simulado selado")}
          </button>
        </article>
      </div>

      {state.examHistory.length > 0 && (
        <section className="eltis-card eltis-history-card" aria-labelledby="eltis-history-title">
          <h2 id="eltis-history-title">{t("Histórico de Simulados")}</h2>
          <div className="eltis-history-list">
            {[...state.examHistory].reverse().map((rec) => (
              <article key={rec.id} className="eltis-history-row">
                <div>
                  <strong>
                    {rec.estimatedScore} pts · Level {rec.estimatedLevel}
                  </strong>
                  <small>
                    {rec.correct}/{rec.total} ({rec.percent}%) · {formatDuration(rec.durationSec)} ·{" "}
                    {new Date(rec.completedAt).toLocaleDateString("pt-BR")}
                  </small>
                </div>
                <button type="button" className="secondary-button" onClick={() => setViewReport(rec)}>
                  <Award size={15} aria-hidden="true" /> {t("Ver boletim")}
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
