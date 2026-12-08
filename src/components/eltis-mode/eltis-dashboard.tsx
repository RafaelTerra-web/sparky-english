"use client";

import { useId, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  ClipboardCheck,
  Coffee,
  MessageCircle,
  PlayCircle,
  TrendingUp,
} from "lucide-react";
import { getSupportLocale, localizeAttribute, supportT, t } from "@/lib/interface-language";
import type { MascotId } from "@/lib/rewards-shared";
import { getProfessorPersona } from "@/lib/eltis-professor-persona";
import { eltisCoachBank } from "@/lib/eltis-coach-bank";
import {
  bandForScore,
  computeMicroSkillHeatmap,
  countDueReviews,
  ELTIS_AXIS_META,
  ELTIS_LEVEL_BANDS,
  type ProjectedEltisProfile,
} from "@/lib/eltis-coach-state";
import {
  buildDailyStudyPlan,
  computeRealPerformanceSummary,
  FEATURED_STUDY_PLAN_DURATIONS,
  formatStudyDurationPt,
  type StudyPlanBlock,
  type StudyPlanBlockId,
  type StudyPlanDuration,
} from "@/lib/eltis-study-plan";
import type { EltisCoachState, EltisDiagnosticAxis } from "@/lib/eltis-coach-types";
import { ScrollReveal } from "@/components/scroll-reveal";
import { EltisSheet } from "./eltis-sheet";

const SKILL_VIEWS = [
  { id: "priority", label: "Prioridade" },
  { id: "all", label: "Todas" },
] as const;

type SkillView = (typeof SKILL_VIEWS)[number]["id"];

const BLOCK_SHORT_LABELS: Record<StudyPlanBlockId, string> = {
  foundation_lesson: "Base",
  spaced_review: "Revisão",
  grammar: "Gramática",
  reading_inference: "Leitura",
  listening: "Áudio",
  error_review: "Erros",
};

function scorePercent(score: number): number {
  return Math.max(0, Math.min(100, ((score - 500) / 300) * 100));
}

function scoreLabel(score: number, targetScore: number, targetLevel: 4 | 5) {
  return t(score >= targetScore ? `Nível ${targetLevel} ✓` : `Faltam +${targetScore - score} pts`);
}

export function EltisDashboard({
  userName,
  mascot,
  state,
  projected,
  onStartOptimal,
  onStartDrill,
  onStartMicroSkill,
  onStartMistakes,
  onGoToLessons,
  onOpenFoundationLesson,
  onLaunchPlanBlock,
  onUpdatePlanDuration,
  onGoToExam,
  onOpenProfessor,
}: {
  userName: string;
  mascot: MascotId;
  state: EltisCoachState;
  projected: ProjectedEltisProfile;
  onStartOptimal: () => void;
  onStartDrill: (axis: EltisDiagnosticAxis) => void;
  onStartMicroSkill?: (microSkill: string, axis: EltisDiagnosticAxis) => void;
  onStartMistakes: () => void;
  onGoToLessons?: () => void;
  onOpenFoundationLesson?: (target: { topicId?: string; videoEpisodeId?: string }) => void;
  onLaunchPlanBlock?: (block: StudyPlanBlock) => void;
  onUpdatePlanDuration?: (duration: StudyPlanDuration) => void;
  onGoToExam: () => void;
  onOpenProfessor: () => void;
  onAskProfessor?: (prompt: string) => void;
}) {
  const [sheet, setSheet] = useState<"score" | EltisDiagnosticAxis | null>(null);
  const sheetTrigger = useRef<HTMLButtonElement>(null);
  const [skillView, setSkillView] = useState<SkillView>("priority");
  const [localPlanDuration, setLocalPlanDuration] = useState<StudyPlanDuration>(state.planDuration ?? 150);
  const planDuration: StudyPlanDuration = onUpdatePlanDuration ? (state.planDuration ?? 150) : localPlanDuration;

  const completedPlanBlocks = useMemo(
    () => new Set(state.completedPlanBlocks ?? []),
    [state.completedPlanBlocks],
  );
  const skillsId = useId();
  const persona = getProfessorPersona(mascot);

  const dailyPlan = useMemo(
    () => buildDailyStudyPlan(state, eltisCoachBank, planDuration),
    [state, planDuration],
  );
  const realPerf = useMemo(
    () => computeRealPerformanceSummary(state, eltisCoachBank),
    [state],
  );
  const dueReviews = useMemo(() => countDueReviews(state), [state]);
  const mistakes = state.mistakeQueue.length;
  const goalMet = state.dailyAnswered >= state.dailyGoalQuestions;

  const visibleAxes = skillView === "priority" ? projected.priorityAxes.slice(0, 3) : projected.priorityAxes;
  const sheetAxis = sheet !== "score" ? sheet : null;
  const axisInfo = sheetAxis ? projected.axes[sheetAxis] : null;
  const axisMeta = sheetAxis ? ELTIS_AXIS_META[sheetAxis] : null;
  const topics = useMemo(
    () =>
      sheetAxis
        ? computeMicroSkillHeatmap(state, eltisCoachBank).filter((stat) => stat.primaryAxis === sheetAxis)
        : [],
    [sheetAxis, state],
  );

  const currentBand = bandForScore(projected.projectedOverall);
  const baselineBand = bandForScore(state.baseline.overall);
  const gapToTarget = Math.max(0, state.baseline.targetScore - projected.projectedOverall);
  const deltaFromBaseline = projected.projectedOverall - state.baseline.overall;

  const scoreOriginLabel = state.baseline.hasOfficialReport
    ? projected.totalObservations > 0
      ? "Estimativa interna (após boletim)"
      : "Nota oficial registrada"
    : projected.totalObservations === 0
      ? "Base inicial (sem simulado)"
      : "Estimativa interna";

  const completedBlocksCount = dailyPlan.blocks.filter((block) => {
    const isLesson = block.actionKind === "lesson";
    return (
      completedPlanBlocks.has(block.id) ||
      (isLesson &&
        Boolean(block.recommendedTopicId && state.completedTopics?.includes(block.recommendedTopicId)) &&
        Boolean(!block.recommendedVideoEpisodeId || state.watchedVideos.includes(block.recommendedVideoEpisodeId)))
    );
  }).length;

  const sessionCyclesCount = dailyPlan.suggestedBreaksCount > 0 ? dailyPlan.suggestedBreaksCount + 1 : 1;

  const planBarAriaLabel = localizeAttribute(
    `Distribuição do plano de ${dailyPlan.durationLabelPt}: ${dailyPlan.blocks
      .map((b) => `${BLOCK_SHORT_LABELS[b.id]} ${b.minutes} min`)
      .join(", ")}.`,
  );

  let nextAction = {
    eyebrow: "O que estudar agora",
    title: "Faça o treino de hoje",
    reason: `8 questões focadas em ${ELTIS_AXIS_META[projected.recommendedNextAxis].labelPt}.`,
    label: "Começar treino (8 questões)",
    run: onStartOptimal,
  };

  if (mistakes > 0) {
    nextAction = {
      eyebrow: "Prioridade · Corrigir erros",
      title: mistakes === 1 ? "Revise 1 erro recente" : `Revise ${mistakes} erros recentes`,
      reason: "Resolver seus erros recentes é o caminho mais rápido para ganhar pontos.",
      label: "Revisar agora",
      run: onStartMistakes,
    };
  } else if (goalMet) {
    nextAction = {
      eyebrow: "Meta mínima concluída",
      title: "Pronto para um simulado",
      reason: "Você já cumpriu o mínimo de hoje. Valide sua evolução em modo prova.",
      label: "Fazer simulado",
      run: onGoToExam,
    };
  } else if (dueReviews > 0) {
    nextAction = {
      eyebrow: "O que estudar agora",
      title: dueReviews === 1 ? "Revise 1 questão do dia" : `Revise ${dueReviews} questões do dia`,
      reason: "Reforce o que você já aprendeu antes de avançar para blocos novos.",
      label: "Começar revisão",
      run: onStartOptimal,
    };
  }

  function openSheet(nextSheet: NonNullable<typeof sheet>, trigger: HTMLButtonElement) {
    sheetTrigger.current = trigger;
    setSheet(nextSheet);
  }

  function startAxis(axis: EltisDiagnosticAxis) {
    setSheet(null);
    onStartDrill(axis);
  }

  const unseenDisplay =
    realPerf.unseenStatus === "ready" && realPerf.unseenAccuracyPct !== null
      ? {
          value: `${realPerf.unseenAccuracyPct}%`,
          detail: `${realPerf.unseenCount} ${t("inéditas feitas")}`,
          muted: false,
        }
      : realPerf.unseenStatus === "evaluating"
        ? {
            value: t("Em avaliação"),
            detail: `${realPerf.unseenCount}/${realPerf.minUnseenSample} ${t("questões")}`,
            muted: true,
          }
        : {
            value: t("Sem dados"),
            detail: t("Faça seu 1º treino"),
            muted: true,
          };

  const retentionDisplay =
    realPerf.retentionStatus === "ready" && realPerf.retentionRatePct !== null
      ? {
          value: `${realPerf.retentionRatePct}%`,
          detail: `${realPerf.reviewedCount} ${t("revisadas")}`,
          muted: false,
        }
      : realPerf.retentionStatus === "evaluating"
        ? {
            value: t("Em avaliação"),
            detail: `${realPerf.reviewedCount}/${realPerf.minRetentionSample} ${t("revisões")}`,
            muted: true,
          }
        : {
            value: t("Sem dados"),
            detail: t("Após revisões"),
            muted: true,
          };

  return (
    <div className="eltis-dashboard eltis-home">
      <div className="eltis-home-grid">
        {/* PRIMARY COLUMN: Next recommended activity + Daily plan timeline */}
        <div className="eltis-home-primary">
          <section className="eltis-hero-card eltis-home-hero" aria-labelledby="eltis-hero-title">
            <div className="eltis-home-goal">
              <p className="eltis-home-goal-row">
                <span className="eltis-home-greeting">
                  {t("Olá,")} {state.baseline.studentName || userName}
                </span>
                <span className="eltis-home-daily-pill" title={localizeAttribute("Meta mínima diária de questões para manter consistência")}>
                  {t("Meta mínima")} {state.dailyAnswered}/{state.dailyGoalQuestions}
                </span>
              </p>
              <progress
                max={state.dailyGoalQuestions}
                value={Math.min(state.dailyAnswered, state.dailyGoalQuestions)}
                aria-label={localizeAttribute("Progresso diário de questões ELTiS")}
              />
            </div>

            <div className="eltis-home-hero-copy">
              <span className="eltis-home-hero-kicker">{t(nextAction.eyebrow)}</span>
              <h1 id="eltis-hero-title">{t(nextAction.title)}</h1>
              <p className="eltis-home-reason">{t(nextAction.reason)}</p>
            </div>

            <div className="eltis-hero-actions">
              <button type="button" className="cream-button" onClick={nextAction.run}>
                {t(nextAction.label)} <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          </section>

          <section className="eltis-home-section eltis-today-plan eltis-plan-card" aria-labelledby="eltis-daily-plan-title">
            <div className="eltis-plan-card-header">
              <div className="eltis-plan-card-title-group">
                <h2 id="eltis-daily-plan-title">{t("Plano do dia")}</h2>
                <p className="eltis-plan-summary" lang={getSupportLocale()}>
                  {supportT(dailyPlan.focusSummaryPt)}
                </p>
              </div>
              <div className="eltis-plan-header-badges">
                {dailyPlan.daysUntilExam !== null && (
                  <span className="eltis-plan-countdown">
                    {dailyPlan.daysUntilExam}d {t("p/ prova")}
                  </span>
                )}
                <span className="eltis-plan-progress-tag">
                  {completedBlocksCount}/{dailyPlan.blocks.length} {t("feitos")}
                </span>
              </div>
            </div>

            <div className="eltis-duration-segmented" role="group" aria-label={localizeAttribute("Tempo disponível hoje")}>
              {FEATURED_STUDY_PLAN_DURATIONS.map((dur) => (
                <button
                  key={dur}
                  type="button"
                  aria-pressed={planDuration === dur}
                  onClick={() => {
                    setLocalPlanDuration(dur);
                    onUpdatePlanDuration?.(dur);
                  }}
                >
                  {dur === 30 ? "30m" : formatStudyDurationPt(dur)}
                </button>
              ))}
            </div>

            <div className="eltis-plan-facts" aria-label={localizeAttribute("Resumo do plano escolhido")}>
              <span>
                <strong>~{dailyPlan.totalRecommendedQuestions}</strong> {t("questões")}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong>{sessionCyclesCount}</strong> {t(sessionCyclesCount === 1 ? "sessão" : "sessões")}
              </span>
              {dailyPlan.suggestedBreaksCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    <strong>{dailyPlan.suggestedBreaksCount}</strong> {t("pausas")}
                  </span>
                </>
              )}
            </div>

            {/* Accessible Proportional Bar + Explicit Legend (replaces legendless circular chart) */}
            <div className="eltis-plan-distribution">
              <div
                className="eltis-plan-bar"
                role="img"
                aria-label={planBarAriaLabel}
              >
                {dailyPlan.blocks.map((block) => (
                  <span
                    key={block.id}
                    className="eltis-plan-bar-segment"
                    style={{
                      flexGrow: block.minutes,
                      backgroundColor: block.colorToken,
                    }}
                    title={`${block.titlePt}: ${block.minutes} min`}
                  />
                ))}
              </div>
              <ul className="eltis-plan-legend" aria-label={localizeAttribute("Legenda dos blocos do plano")}>
                {dailyPlan.blocks.map((block, index) => (
                  <li key={block.id} className="eltis-plan-legend-item">
                    <span
                      className="eltis-plan-legend-dot"
                      style={{ backgroundColor: block.colorToken }}
                      aria-hidden="true"
                    />
                    <span className="eltis-plan-legend-name">
                      {index + 1}. {t(BLOCK_SHORT_LABELS[block.id])}
                    </span>
                    <span className="eltis-plan-legend-min">{block.minutes}m</span>
                  </li>
                ))}
              </ul>
            </div>

            <ol className="eltis-home-list eltis-plan-blocks eltis-plan-timeline" role="list">
              {dailyPlan.blocks.map((block, index) => {
                const isFoundationLesson = block.actionKind === "lesson";
                const blockDone =
                  completedPlanBlocks.has(block.id) ||
                  (isFoundationLesson &&
                    Boolean(block.recommendedTopicId && state.completedTopics?.includes(block.recommendedTopicId)) &&
                    Boolean(!block.recommendedVideoEpisodeId || state.watchedVideos.includes(block.recommendedVideoEpisodeId)));
                return (
                  <li key={block.id} data-plan-block={block.id} className="eltis-timeline-item">
                    <button
                      type="button"
                      className={blockDone ? "eltis-home-row eltis-timeline-row is-done" : "eltis-home-row eltis-timeline-row"}
                      onClick={() => {
                        if (isFoundationLesson) {
                          if (onOpenFoundationLesson) {
                            onOpenFoundationLesson({
                              topicId: block.recommendedTopicId,
                              videoEpisodeId: block.recommendedVideoEpisodeId,
                            });
                          } else {
                            onGoToLessons?.();
                          }
                        } else if (onLaunchPlanBlock) {
                          onLaunchPlanBlock(block);
                        } else if (block.actionKind === "mistakes") {
                          onStartMistakes();
                        } else if (block.actionKind === "axis" && block.actionAxis) {
                          onStartDrill(block.actionAxis);
                        } else {
                          onStartOptimal();
                        }
                      }}
                    >
                      <span
                        className={blockDone ? "eltis-timeline-node is-done" : "eltis-timeline-node"}
                        style={{ ["--node-color" as string]: block.colorToken }}
                        aria-hidden="true"
                      >
                        {blockDone ? <Check size={12} /> : index + 1}
                      </span>
                      <span className="eltis-home-row-copy">
                        <span className="eltis-plan-block-top">
                          <strong>{t(block.titlePt)}</strong>
                          <span className="eltis-plan-block-min">{block.minutes} min</span>
                        </span>
                        <span className="eltis-plan-block-meta">
                          {isFoundationLesson ? (
                            <span className="eltis-plan-block-meta-inline">
                              <PlayCircle size={12} aria-hidden="true" />
                              <span>
                                {supportT(block.cycleLabelPt)} ·{" "}
                                {block.recommendedQuestions > 0
                                  ? t(`Videoaula + ${block.recommendedQuestions} exercícios`)
                                  : t("Videoaula + conceito")}
                              </span>
                            </span>
                          ) : (
                            <>
                              {supportT(block.cycleLabelPt)} · ~{block.recommendedQuestions} {t("questões")}
                            </>
                          )}
                        </span>
                        <small>{supportT(block.descriptionPt)}</small>
                      </span>
                      <ChevronRight size={17} className="eltis-row-chevron" aria-hidden="true" />
                    </button>
                    {block.breakAfterPt && (
                      <p className="eltis-plan-break-cue" lang={getSupportLocale()}>
                        <Coffee size={13} aria-hidden="true" />
                        <span>{supportT(block.breakAfterPt)}</span>
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        {/* SECONDARY COLUMN: ELTiS Evolution + Honest Pedagogical Metrics + Skills + Quick Actions */}
        <div className="eltis-home-secondary">
          <ScrollReveal>
            <section className="eltis-home-section eltis-evolution-section" aria-labelledby="eltis-evolution-title">
              <h2 id="eltis-evolution-title" className="sr-only">{t("Evolução no ELTiS")}</h2>
              <button
                type="button"
                className="eltis-hero-score eltis-evolution-card"
                aria-haspopup="dialog"
                onClick={(event) => openSheet("score", event.currentTarget)}
              >
                <div className="eltis-evolution-top">
                  <span className="eltis-evolution-badge">
                    <TrendingUp size={13} aria-hidden="true" />
                    {t(scoreOriginLabel)}
                  </span>
                  <span className="eltis-evolution-cta">
                    {t("Detalhes")} <ChevronRight size={15} aria-hidden="true" />
                  </span>
                </div>

                <div className="eltis-evolution-scores">
                  <div className="eltis-evolution-current">
                    <strong>{projected.projectedOverall}</strong>
                    <span>{t(`Nível ${currentBand.level}`)}</span>
                  </div>
                  <div className="eltis-evolution-target">
                    <span>
                      {t("Meta")} <strong>{state.baseline.targetScore}</strong> (N{state.baseline.targetLevel})
                    </span>
                    <small>
                      {gapToTarget > 0
                        ? t(`Faltam +${gapToTarget} pts`)
                        : t(`Meta do Nível ${state.baseline.targetLevel} atingida`)}
                    </small>
                  </div>
                </div>

                <div className="eltis-evolution-bar" aria-hidden="true">
                  <div
                    className="eltis-evolution-bar-fill"
                    style={{ width: `${scorePercent(projected.projectedOverall)}%` }}
                  />
                  <span
                    className="eltis-evolution-target-mark"
                    style={{ left: `${scorePercent(state.baseline.targetScore)}%` }}
                  />
                </div>

                <div className="eltis-evolution-foot">
                  <span>
                    {state.baseline.hasOfficialReport
                      ? `${t("Boletim oficial")}: ${state.baseline.overall}`
                      : `${t("Escala ELTiS")}: 500–800`}
                  </span>
                  {deltaFromBaseline !== 0 ? (
                    <span className="eltis-evolution-delta">
                      {deltaFromBaseline > 0 ? `+${deltaFromBaseline}` : deltaFromBaseline} pts
                    </span>
                  ) : state.examHistory.length > 0 ? (
                    <span>
                      {state.examHistory.length} {t(state.examHistory.length === 1 ? "simulado" : "simulados")}
                    </span>
                  ) : (
                    <span>{t("Sem simulado ainda")}</span>
                  )}
                </div>
              </button>
            </section>
          </ScrollReveal>

          <ScrollReveal delayMs={40}>
            <section className="eltis-home-section eltis-metrics-section" aria-labelledby="eltis-metrics-title">
              <div className="eltis-home-section-heading">
                <h2 id="eltis-metrics-title">{t("Indicadores de estudo")}</h2>
                <span className="eltis-section-meta">
                  {realPerf.availableUnseenItems} {t("inéditas no banco")}
                </span>
              </div>

              <div className="eltis-kpi-grid" aria-label={localizeAttribute("Indicadores reais de desempenho")}>
                <article className={unseenDisplay.muted ? "eltis-kpi-tile is-muted" : "eltis-kpi-tile"}>
                  <span className="eltis-kpi-label">{t("Acertos em inéditas")}</span>
                  <strong className={unseenDisplay.muted ? "is-status" : undefined}>{unseenDisplay.value}</strong>
                  <small className="eltis-kpi-sub">{unseenDisplay.detail}</small>
                </article>

                <article className={retentionDisplay.muted ? "eltis-kpi-tile is-muted" : "eltis-kpi-tile"}>
                  <span className="eltis-kpi-label">{t("Retenção")}</span>
                  <strong className={retentionDisplay.muted ? "is-status" : undefined}>{retentionDisplay.value}</strong>
                  <small className="eltis-kpi-sub">{retentionDisplay.detail}</small>
                </article>

                <article className={realPerf.dueReviewsCount > 0 ? "eltis-kpi-tile is-accent" : "eltis-kpi-tile"}>
                  <span className="eltis-kpi-label">{t("Revisões pendentes")}</span>
                  <strong>{realPerf.dueReviewsCount}</strong>
                  <small className="eltis-kpi-sub">
                    {realPerf.dueReviewsCount > 0 ? t("Prontas hoje") : t("Tudo em dia")}
                  </small>
                </article>

                <article className={realPerf.mistakesCount > 0 ? "eltis-kpi-tile is-alert" : "eltis-kpi-tile"}>
                  <span className="eltis-kpi-label">{t("Erros ativos")}</span>
                  <strong>{realPerf.mistakesCount}</strong>
                  <small className="eltis-kpi-sub">
                    {realPerf.mistakesCount > 0 ? t("No caderno de erros") : t("Caderno limpo")}
                  </small>
                </article>
              </div>
            </section>
          </ScrollReveal>

          <ScrollReveal delayMs={60}>
            <section className="eltis-home-section" aria-labelledby={`${skillsId}-title`}>
              <div className="eltis-home-section-heading">
                <h2 id={`${skillsId}-title`}>{t("Suas habilidades")}</h2>
                <div className="eltis-home-tabs" role="tablist" aria-labelledby={`${skillsId}-title`}>
                  {SKILL_VIEWS.map(({ id, label }) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      id={`${skillsId}-${id}`}
                      aria-selected={skillView === id}
                      aria-controls={`${skillsId}-panel`}
                      tabIndex={skillView === id ? 0 : -1}
                      onClick={() => setSkillView(id)}
                      onKeyDown={(event) => {
                        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                        event.preventDefault();
                        const next = event.key === "Home" ? "priority" : event.key === "End" ? "all" : id === "all" ? "priority" : "all";
                        setSkillView(next);
                        document.getElementById(`${skillsId}-${next}`)?.focus();
                      }}
                    >
                      <span>{t(label)}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div role="tabpanel" id={`${skillsId}-panel`} aria-labelledby={`${skillsId}-${skillView}`}>
                <ul className="eltis-axis-list eltis-home-list eltis-home-card-list" role="list">
                  {visibleAxes.map((axis) => {
                    const score = projected.axes[axis].projected;
                    return (
                      <li key={axis}>
                        <button
                          type="button"
                          className="eltis-home-row eltis-home-axis"
                          aria-haspopup="dialog"
                          onClick={(event) => openSheet(axis, event.currentTarget)}
                        >
                          <span className="eltis-home-row-copy">
                            <strong>{t(ELTIS_AXIS_META[axis].labelPt)}</strong>
                            <small>{scoreLabel(score, state.baseline.targetScore, state.baseline.targetLevel)}</small>
                            <span className="eltis-axis-bar-track" aria-hidden="true">
                              <span className="eltis-axis-bar-fill" style={{ width: `${scorePercent(score)}%` }} />
                            </span>
                          </span>
                          <strong className="eltis-home-axis-score">{score}</strong>
                          <ChevronRight size={18} className="eltis-row-chevron" aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          </ScrollReveal>

          <ScrollReveal delayMs={80}>
            <section className="eltis-home-section eltis-home-shortcuts" aria-labelledby="eltis-shortcuts-title">
              <h2 id="eltis-shortcuts-title">{t("Acesso rápido")}</h2>
              <ul className="eltis-home-list eltis-home-card-list" role="list">
                {onGoToLessons && (
                  <li>
                    <button type="button" className="eltis-home-row" onClick={onGoToLessons}>
                      <span className="eltis-shortcut-icon" aria-hidden="true">
                        <BookOpen size={17} />
                      </span>
                      <span className="eltis-home-row-copy">
                        <strong>{t("Aulas de inglês")}</strong>
                        <small>{t("Reading, Listening e vídeos de apoio")}</small>
                      </span>
                      <ChevronRight size={18} className="eltis-row-chevron" aria-hidden="true" />
                    </button>
                  </li>
                )}
                <li>
                  <button type="button" className="eltis-home-row" onClick={onGoToExam}>
                    <span className="eltis-shortcut-icon" aria-hidden="true">
                      <ClipboardCheck size={17} />
                    </span>
                    <span className="eltis-home-row-copy">
                      <strong>{t("Simulado ELTiS")}</strong>
                      <small>{t("Valide seu nível em formato de prova")}</small>
                    </span>
                    <ChevronRight size={18} className="eltis-row-chevron" aria-hidden="true" />
                  </button>
                </li>
                <li>
                  <button type="button" className="eltis-home-row is-professor-inline" onClick={onOpenProfessor}>
                    <span className="eltis-prof-card-icon" aria-hidden="true">
                      <MessageCircle size={17} />
                    </span>
                    <span className="eltis-home-row-copy">
                      <strong>{t(`Tirar dúvida com ${persona.name}`)}</strong>
                      <small>{t("Explicações por texto ou voz")}</small>
                    </span>
                    <ChevronRight size={18} className="eltis-row-chevron" aria-hidden="true" />
                  </button>
                </li>
              </ul>
            </section>
          </ScrollReveal>
        </div>
      </div>

      <EltisSheet
        open={sheet !== null}
        onClose={() => setSheet(null)}
        title={t(axisMeta?.labelPt ?? "Detalhes da pontuação")}
        triggerRef={sheetTrigger}
      >
        {sheet === "score" && (
          <>
            <div className="eltis-sheet-score-heading">
              <strong>{projected.projectedOverall}</strong>
              <span>{t(currentBand.labelPt)}</span>
            </div>
            <div className="eltis-scale-card">
              <div className="eltis-scale-labels">
                <span>
                  {t(state.baseline.hasOfficialReport ? "Boletim oficial:" : "Base inicial:")}{" "}
                  <strong>{state.baseline.overall} (N{baselineBand.level})</strong>
                </span>
                <span>
                  {gapToTarget > 0
                    ? t(`Faltam ${gapToTarget} pts para o Nível ${state.baseline.targetLevel} (${state.baseline.targetScore})`)
                    : t(`Você atingiu a faixa do Nível ${state.baseline.targetLevel}!`)}
                </span>
              </div>
              <div
                className="eltis-scale-track"
                role="img"
                aria-label={localizeAttribute(`Escala ELTiS de 500 a 800. Atual ${projected.projectedOverall}, meta ${state.baseline.targetScore}.`)}
              >
                <div className="eltis-scale-fill" style={{ width: `${scorePercent(projected.projectedOverall)}%` }} />
                <span className="eltis-scale-marker is-baseline" style={{ left: `${scorePercent(state.baseline.overall)}%` }} />
                <span className="eltis-scale-marker is-l4" style={{ left: `${scorePercent(670)}%` }} />
                <span className="eltis-scale-marker is-l5" style={{ left: `${scorePercent(704)}%` }} />
              </div>
              <div className="eltis-scale-ticks">
                <span>500 · N1</span>
                <span>570 · N2</span>
                <span>606 · N3</span>
                <span className={state.baseline.targetLevel === 4 ? "is-target" : undefined}>670 · N4</span>
                <span className={state.baseline.targetLevel === 5 ? "is-target" : undefined}>704–800 · N5</span>
              </div>
            </div>
            <p lang={getSupportLocale()} className="eltis-sheet-note">{supportT(currentBand.summaryPt)}</p>
            <ul className="eltis-home-list eltis-sheet-levels" role="list">
              {ELTIS_LEVEL_BANDS.filter((band) => band.level >= 3).map((band) => (
                <li key={band.level}>
                  <div className="eltis-band-top">
                    <strong>{t(band.labelPt)}</strong>
                    <span>{band.min}–{band.max}</span>
                  </div>
                  {currentBand.level !== band.level && (
                    <p lang={getSupportLocale()} className="eltis-sheet-note">{supportT(band.summaryPt)}</p>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
        {sheetAxis && axisInfo && axisMeta && (
          <>
            <div className="eltis-sheet-score-heading">
              <strong>{axisInfo.projected}</strong>
              <span>{t(`Base ${axisInfo.baseline} · ${axisInfo.delta >= 0 ? "+" : ""}${axisInfo.delta} pts`)}</span>
            </div>
            <p lang={getSupportLocale()} className="eltis-sheet-note">{supportT(axisMeta.targetTipPt)}</p>
            {topics.length > 0 && (
              <div>
                <h3>{t("Temas para praticar")}</h3>
                <ul className="eltis-home-list eltis-sheet-skill-list" role="list">
                  {topics.map((stat) => (
                    <li key={stat.microSkill}>
                      <button
                        type="button"
                        className="eltis-home-row"
                        onClick={() => {
                          if (onStartMicroSkill) {
                            setSheet(null);
                            onStartMicroSkill(stat.microSkill, stat.primaryAxis);
                          } else {
                            startAxis(stat.primaryAxis);
                          }
                        }}
                      >
                        <span className="eltis-home-row-copy">
                          <strong>{t(stat.microSkill)}</strong>
                          <small>{stat.accuracy === null ? t("Sem histórico") : t(`${stat.accuracy}% de acertos`)}</small>
                        </span>
                        <ChevronRight size={18} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <button type="button" className="primary-button eltis-sheet-train" onClick={() => startAxis(sheetAxis)}>
              {t(`Treinar ${axisMeta.shortPt}`)} <ArrowRight size={17} aria-hidden="true" />
            </button>
          </>
        )}
      </EltisSheet>
    </div>
  );
}
