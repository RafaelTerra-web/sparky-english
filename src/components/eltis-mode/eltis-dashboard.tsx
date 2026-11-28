"use client";

import { useId, useRef, useState } from "react";
import { ArrowRight, Check, ChevronRight, MessageCircle } from "lucide-react";
import { getSupportLocale, localizeAttribute, supportT, t } from "@/lib/interface-language";
import type { MascotId } from "@/lib/rewards-shared";
import { getProfessorPersona } from "@/lib/eltis-professor-persona";
import { eltisCoachBank } from "@/lib/eltis-coach-bank";
import { ELTIS_VIDEO_EPISODES } from "@/lib/eltis-video-episodes";
import {
  bandForScore,
  computeMicroSkillHeatmap,
  countDueReviews,
  ELTIS_AXIS_META,
  ELTIS_LEVEL_BANDS,
  type ProjectedEltisProfile,
} from "@/lib/eltis-coach-state";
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

function scoreLabel(score: number) {
  return t(score >= 704 ? "Nível 5 ✓" : `Faltam +${704 - score} p/ N5`);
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
  onGoToExam: () => void;
  onOpenProfessor: () => void;
  onAskProfessor: (prompt: string) => void;
}) {
  const [sheet, setSheet] = useState<"score" | EltisDiagnosticAxis | null>(null);
  const sheetTrigger = useRef<HTMLButtonElement>(null);
  const [skillView, setSkillView] = useState<SkillView>("priority");
  const skillsId = useId();
  const persona = getProfessorPersona(mascot);
  const dueReviews = countDueReviews(state);
  const mistakes = state.mistakeQueue.length;
  const goalMet = state.dailyAnswered >= state.dailyGoalQuestions;
  const visibleAxes = skillView === "priority" ? projected.priorityAxes.slice(0, 3) : projected.priorityAxes;
  const sheetAxis = sheet !== "score" ? sheet : null;
  const axisInfo = sheetAxis ? projected.axes[sheetAxis] : null;
  const axisMeta = sheetAxis ? ELTIS_AXIS_META[sheetAxis] : null;
  const topics = sheetAxis
    ? computeMicroSkillHeatmap(state, eltisCoachBank).filter((stat) => stat.primaryAxis === sheetAxis)
    : [];
  const currentBand = bandForScore(projected.projectedOverall);
  const baselineBand = bandForScore(state.baseline.overall);
  const upcomingAxes = projected.priorityAxes.slice(0, 2);
  const watchedVideosCount = ELTIS_VIDEO_EPISODES.filter((ep) => state.watchedVideos.includes(ep.id)).length;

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
            <span>{t("Olá,")} {state.baseline.studentName || userName}</span>
            <span>{t("Hoje")} {state.dailyAnswered}/{state.dailyGoalQuestions}</span>
          </p>
          <progress
            max={state.dailyGoalQuestions}
            value={Math.min(state.dailyAnswered, state.dailyGoalQuestions)}
            aria-label={localizeAttribute("Progresso diário de questões ELTiS")}
          />
        </div>
        <div>
          <h1 id="eltis-hero-title">{t(nextAction.title)}</h1>
          <p className="eltis-home-reason">{t(nextAction.reason)}</p>
        </div>
        <div className="eltis-hero-actions">
          <button type="button" className="cream-button" onClick={nextAction.run}>
            {t(nextAction.label)} <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
        <button type="button" className="eltis-hero-score" aria-haspopup="dialog" onClick={(event) => openSheet("score", event.currentTarget)}>
          <span>
            <strong>{projected.projectedOverall}</strong> {t("nota estimada")} · {t("meta")} 704
          </span>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </section>

      <section className="eltis-home-section eltis-today-plan" aria-labelledby="eltis-today-plan-title">
        <h2 id="eltis-today-plan-title">{t("Próximos passos")}</h2>
        <ol className="eltis-home-list" role="list">
          {upcomingAxes.map((axis, index) => {
            const score = projected.axes[axis].projected;
            const done = index === 0 ? state.dailyAnswered >= 12 : goalMet;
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
                      {done ? t("Feito") : score < 704 ? `${score} pts · ${t(`faltam +${704 - score}`).trim()}` : t("Nível 5 ✓")}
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
                  <strong>{t("Aulas da Pinky")}</strong>
                  <small>
                    {watchedVideosCount === ELTIS_VIDEO_EPISODES.length
                      ? t("Todas concluídas ✓")
                      : `${watchedVideosCount}/${ELTIS_VIDEO_EPISODES.length} · ${t("Como resolver o ELTiS")}`}
                  </small>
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
          <ul className="eltis-axis-list eltis-home-list" role="list">
            {visibleAxes.map((axis) => {
              const score = projected.axes[axis].projected;
              return (
                <li key={axis}>
                  <button type="button" className="eltis-home-row eltis-home-axis" aria-haspopup="dialog" onClick={(event) => openSheet(axis, event.currentTarget)}>
                    <span className="eltis-home-row-copy">
                      <strong>{t(ELTIS_AXIS_META[axis].labelPt)}</strong>
                      <small>{scoreLabel(score)}</small>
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
        <MessageCircle size={18} aria-hidden="true" />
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
                <span>{t("Último resultado:")} <strong>{state.baseline.overall} (N{baselineBand.level})</strong></span>
                <span>{projected.gapToLevel5 > 0
                  ? t(`Faltam ${projected.gapToLevel5} pts para o Nível 5 (704)`)
                  : t("Você atingiu a faixa do Nível 5!")}</span>
              </div>
              <div
                className="eltis-scale-track"
                role="img"
                aria-label={localizeAttribute(`Escala ELTiS de 500 a 800. Atual ${projected.projectedOverall}, meta 704.`)}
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
                <span>670 · N4</span>
                <span className="is-target">704–800 · N5</span>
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
