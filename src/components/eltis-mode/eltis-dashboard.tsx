"use client";

import { useId, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, ChevronRight, MessageCircle, PlayCircle } from "lucide-react";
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
  type StudyPlanDuration,
} from "@/lib/eltis-study-plan";
import type { EltisCoachState, EltisDiagnosticAxis } from "@/lib/eltis-coach-types";
import { EltisSheet } from "./eltis-sheet";

const SKILL_VIEWS = [
  { id: "priority", label: "Prioridade" },
  { id: "all", label: "Todas" },
] as const;

type SkillView = (typeof SKILL_VIEWS)[number]["id"];

function scorePercent(score: number): number {
  return Math.max(0, Math.min(100, ((score - 500) / 300) * 100));
}

function scoreLabel(score: number, targetScore: number, targetLevel: 4 | 5) {
  return t(score >= targetScore ? `Nível ${targetLevel} ✓` : `Faltam +${targetScore - score} p/ N${targetLevel}`);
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
  const upcomingAxes = projected.priorityAxes.slice(0, 2);
  const gapToTarget = Math.max(0, state.baseline.targetScore - projected.projectedOverall);
  const scoreBasisLabel =
    projected.totalObservations === 0 && !state.baseline.hasOfficialReport
      ? "base inicial"
      : "estimativa interna";

  const donutRadius = 58;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutGap = 3;
  const donutSegments = dailyPlan.blocks.reduce<
    Array<{
      id: string;
      titlePt: string;
      minutes: number;
      colorToken: string;
      dashLength: number;
      offset: number;
    }>
  >((acc, block) => {
    const prevEnd = acc.length > 0 ? acc[acc.length - 1].offset + acc[acc.length - 1].dashLength + donutGap : 0;
    const rawLen = (block.minutes / dailyPlan.durationMinutes) * donutCircumference;
    const dashLength = Math.max(2, rawLen - donutGap);
    acc.push({
      id: block.id,
      titlePt: block.titlePt,
      minutes: block.minutes,
      colorToken: block.colorToken,
      dashLength,
      offset: prevEnd,
    });
    return acc;
  }, []);
  const donutAriaLabel = localizeAttribute(
    `Distribuição do plano de ${dailyPlan.durationLabelPt} (${dailyPlan.durationMinutes} min): ${dailyPlan.blocks
      .map((b) => `${b.titlePt} ${b.minutes} min`)
      .join(", ")}.`,
  );

  let nextAction = {
    title: "Faça o treino de hoje",
    reason: `8 questões focadas em ${ELTIS_AXIS_META[projected.recommendedNextAxis].labelPt}`,
    label: "Começar treino (8 questões)",
    run: onStartOptimal,
  };

  if (mistakes > 0) {
    nextAction = {
      title: mistakes === 1 ? "Revise 1 erro recente" : `Revise ${mistakes} erros recentes`,
      reason: "Pratique os pontos em que você teve dificuldade.",
      label: "Revisar agora",
      run: onStartMistakes,
    };
  } else if (goalMet) {
    nextAction = {
      title: "Meta de hoje concluída",
      reason: "Confira sua evolução em um simulado.",
      label: "Fazer simulado",
      run: onGoToExam,
    };
  } else if (dueReviews > 0) {
    nextAction = {
      title: dueReviews === 1 ? "Revise 1 questão do dia" : `Revise ${dueReviews} questões do dia`,
      reason: "Reforce o que você já aprendeu.",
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

  return (
    <div className="eltis-dashboard eltis-home">
      <section className="eltis-hero-card eltis-home-hero" aria-labelledby="eltis-hero-title">
        <div className="eltis-home-goal">
          <p>
            <span className="eltis-home-greeting">{t("Olá,")} {state.baseline.studentName || userName}</span>
            <span className="eltis-home-daily-pill">{t("Hoje")} {state.dailyAnswered}/{state.dailyGoalQuestions}</span>
          </p>
          <progress
            max={state.dailyGoalQuestions}
            value={Math.min(state.dailyAnswered, state.dailyGoalQuestions)}
            aria-label={localizeAttribute("Progresso diário de questões ELTiS")}
          />
        </div>
        <div className="eltis-home-hero-copy">
          <h1 id="eltis-hero-title">{t(nextAction.title)}</h1>
          <p className="eltis-home-reason">{t(nextAction.reason)}</p>
        </div>
        <div className="eltis-hero-actions">
          <button type="button" className="cream-button" onClick={nextAction.run}>
            {t(nextAction.label)} <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
        <button type="button" className="eltis-hero-score" aria-haspopup="dialog" onClick={(event) => openSheet("score", event.currentTarget)}>
          <span className="eltis-hero-score-inline">
            <strong className="eltis-hero-score-pill">{projected.projectedOverall}</strong>
            <span>{t(scoreBasisLabel)} · {t("meta")} {state.baseline.targetScore}</span>
          </span>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </section>

      <section className="eltis-home-section eltis-today-plan eltis-plan-card" aria-labelledby="eltis-daily-plan-title">
        <div className="eltis-plan-card-header">
          <div className="eltis-plan-card-title-group">
            <span className="eltis-plan-eyebrow">{t("Plano diário")}</span>
            <h2 id="eltis-daily-plan-title">
              {t(`Plano intensivo · ${dailyPlan.durationLabelPt}`)}
            </h2>
          </div>
          {dailyPlan.daysUntilExam !== null ? (
            <span className="eltis-plan-countdown">
              {dailyPlan.daysUntilExam}d {t("p/ prova")}
            </span>
          ) : (
            <span className="eltis-plan-duration-badge">{dailyPlan.durationMinutes} min</span>
          )}
        </div>

        <div className="eltis-duration-segmented" role="group" aria-label={localizeAttribute("Duração do plano diário")}>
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

        <div className="eltis-plan-overview">
          <div className="eltis-plan-donut-wrap">
            <svg
              className="eltis-plan-donut"
              viewBox="0 0 160 160"
              role="img"
              aria-label={donutAriaLabel}
            >
              <title>{donutAriaLabel}</title>
              <circle
                cx="80"
                cy="80"
                r={donutRadius}
                fill="none"
                stroke="var(--line)"
                strokeWidth="18"
                opacity="0.25"
              />
              {donutSegments.map((seg) => (
                <circle
                  key={seg.id}
                  cx="80"
                  cy="80"
                  r={donutRadius}
                  fill="none"
                  stroke={seg.colorToken}
                  strokeWidth="18"
                  strokeDasharray={`${seg.dashLength} ${donutCircumference}`}
                  strokeDashoffset={-seg.offset}
                  transform="rotate(-90 80 80)"
                >
                  <title>{`${seg.titlePt}: ${seg.minutes} min`}</title>
                </circle>
              ))}
              <text x="80" y="77" textAnchor="middle" className="eltis-plan-donut-value">
                {dailyPlan.durationLabelPt}
              </text>
              <text x="80" y="95" textAnchor="middle" className="eltis-plan-donut-sub">
                {`~${dailyPlan.totalRecommendedQuestions} q`}
              </text>
            </svg>
          </div>

          <div className="eltis-kpi-grid" aria-label={localizeAttribute("Indicadores reais de desempenho")}>
            <div className="eltis-kpi-tile">
              <strong>{realPerf.unseenAccuracyPct !== null ? `${realPerf.unseenAccuracyPct}%` : "—"}</strong>
              <span>{t("Inéditas")}</span>
            </div>
            <div className="eltis-kpi-tile">
              <strong>{realPerf.retentionRatePct !== null ? `${realPerf.retentionRatePct}%` : "—"}</strong>
              <span>{t("Retenção")}</span>
            </div>
            <div className={realPerf.dueReviewsCount > 0 ? "eltis-kpi-tile is-accent" : "eltis-kpi-tile"}>
              <strong>{realPerf.dueReviewsCount}</strong>
              <span>{t("Revisões")}</span>
            </div>
            <div className={realPerf.mistakesCount > 0 ? "eltis-kpi-tile is-alert" : "eltis-kpi-tile"}>
              <strong>{realPerf.mistakesCount}</strong>
              <span>{t("Erros ativos")}</span>
            </div>
          </div>
        </div>

        <p className="eltis-plan-summary" lang={getSupportLocale()}>
          {supportT(dailyPlan.focusSummaryPt)}
        </p>

        <ol className="eltis-home-list eltis-plan-blocks" role="list">
          {dailyPlan.blocks.map((block) => {
            const isFoundationLesson = block.actionKind === "lesson";
            const blockDone =
              completedPlanBlocks.has(block.id) ||
              (isFoundationLesson &&
                Boolean(block.recommendedTopicId && state.completedTopics?.includes(block.recommendedTopicId)) &&
                Boolean(!block.recommendedVideoEpisodeId || state.watchedVideos.includes(block.recommendedVideoEpisodeId)));
            return (
              <li key={block.id} data-plan-block={block.id}>
                <button
                  type="button"
                  className={blockDone ? "eltis-home-row is-done" : "eltis-home-row"}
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
                    className="eltis-plan-swatch"
                    style={{ backgroundColor: block.colorToken }}
                    aria-hidden="true"
                  />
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
                  {blockDone ? <Check size={17} aria-hidden="true" /> : <ChevronRight size={17} aria-hidden="true" />}
                </button>
                {block.breakAfterPt && (
                  <p className="eltis-plan-break-cue" lang={getSupportLocale()}>
                    {supportT(block.breakAfterPt)}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="eltis-home-section eltis-home-group" aria-labelledby="eltis-today-plan-title">
        <div className="eltis-home-section-heading">
          <h2 id="eltis-today-plan-title">{t("Próximos passos")}</h2>
        </div>
        <ol className="eltis-home-list eltis-home-card-list" role="list">
          {upcomingAxes.map((axis, index) => {
            const score = projected.axes[axis].projected;
            const done = index === 0 ? state.dailyAnswered >= Math.ceil(state.dailyGoalQuestions * 0.5) : goalMet;
            return (
              <li key={axis}>
                <button
                  type="button"
                  className={done ? "eltis-home-row is-done" : "eltis-home-row"}
                  onClick={() => onStartDrill(axis)}
                >
                  <span className="eltis-home-row-copy">
                    <strong>{t(`Treinar ${ELTIS_AXIS_META[axis].shortPt}`)}</strong>
                    <small>
                      {done
                        ? t("Feito")
                        : score < state.baseline.targetScore
                          ? `${score} pts · ${t(`faltam +${state.baseline.targetScore - score}`).trim()}`
                          : t(`Nível ${state.baseline.targetLevel} ✓`)}
                    </small>
                  </span>
                  {done ? <Check size={18} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
                </button>
              </li>
            );
          })}
          {onGoToLessons && (
            <li>
              <button type="button" className="eltis-home-row" onClick={onGoToLessons}>
                <span className="eltis-home-row-copy">
                  <strong>{t("Aulas de inglês")}</strong>
                  <small>Reading · Listening</small>
                </span>
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </li>
          )}
          <li>
            <button type="button" className="eltis-home-row" onClick={onGoToExam}>
              <span className="eltis-home-row-copy">
                <strong>{t("Simulado rápido")}</strong>
                <small>{t("Valide sua evolução")}</small>
              </span>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </li>
        </ol>
      </section>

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
                  <button type="button" className="eltis-home-row eltis-home-axis" aria-haspopup="dialog" onClick={(event) => openSheet(axis, event.currentTarget)}>
                    <span className="eltis-home-row-copy">
                      <strong>{t(ELTIS_AXIS_META[axis].labelPt)}</strong>
                      <small>{scoreLabel(score, state.baseline.targetScore, state.baseline.targetLevel)}</small>
                      <span className="eltis-axis-bar-track" aria-hidden="true">
                        <span className="eltis-axis-bar-fill" style={{ width: `${scorePercent(score)}%` }} />
                      </span>
                    </span>
                    <strong className="eltis-home-axis-score">{score}</strong>
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <button type="button" className="eltis-home-row is-professor" onClick={onOpenProfessor}>
        <span className="eltis-prof-card-icon" aria-hidden="true">
          <MessageCircle size={18} />
        </span>
        <span className="eltis-home-row-copy">
          <strong>{t(`Tirar dúvida com ${persona.name}`)}</strong>
          <small>{t("Texto ou voz, quando quiser")}</small>
        </span>
        <ChevronRight size={18} aria-hidden="true" />
      </button>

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
                  {t(state.baseline.hasOfficialReport ? "Último resultado:" : "Base inicial:")}{" "}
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
