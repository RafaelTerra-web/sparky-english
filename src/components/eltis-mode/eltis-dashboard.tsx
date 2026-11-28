"use client";

import {
  ArrowRight,
  Award,
  BookOpenCheck,
  Bot,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Flame,
  Sparkles,
  Zap,
} from "lucide-react";
import { t, supportT, getSupportLocale, localizeAttribute } from "@/lib/interface-language";
import { eltisCoachBank } from "@/lib/eltis-coach-bank";
import {
  bandForScore,
  computeMicroSkillHeatmap,
  countDueReviews,
  ELTIS_AXIS_META,
  ELTIS_LEVEL_BANDS,
  type ProjectedEltisProfile,
} from "@/lib/eltis-coach-state";
import type { EltisCoachState, EltisDiagnosticAxis } from "@/lib/eltis-coach-types";

function scorePercent(score: number): number {
  return Math.max(2, Math.min(100, Math.round(((score - 500) / 300) * 100)));
}

export function EltisDashboard({
  userName,
  state,
  projected,
  onStartOptimal,
  onStartDrill,
  onStartMicroSkill,
  onStartMistakes,
  onGoToExam,
  onGoToStrategy,
  onOpenProfessor,
  onUpdateDailyGoal,
}: {
  userName: string;
  state: EltisCoachState;
  projected: ProjectedEltisProfile;
  onStartOptimal: () => void;
  onStartDrill: (axis: EltisDiagnosticAxis) => void;
  onStartMicroSkill?: (microSkill: string, axis: EltisDiagnosticAxis) => void;
  onStartMistakes: () => void;
  onGoToExam: () => void;
  onGoToStrategy: () => void;
  onOpenProfessor: () => void;
  onUpdateDailyGoal: (goal: number) => void;
}) {
  const levelBand = bandForScore(projected.projectedOverall);
  const level4Pos = scorePercent(670);
  const level5Pos = scorePercent(704);
  const currentPos = scorePercent(projected.projectedOverall);
  const baselinePos = scorePercent(state.baseline.overall);
  const latestExam = state.examHistory[state.examHistory.length - 1];
  const dailyRatio = Math.min(100, Math.round((state.dailyAnswered / state.dailyGoalQuestions) * 100));
  const dueReviews = countDueReviews(state);
  const heatmap = computeMicroSkillHeatmap(state, eltisCoachBank).slice(0, 8);
  const topAxis1 = projected.priorityAxes[0];
  const topAxis2 = projected.priorityAxes[1];
  const step1Done =
    state.dailyAnswered >= 8 || (state.dailyAnswered >= 4 && state.mistakeQueue.length === 0 && dueReviews === 0);
  const step2Done = state.dailyAnswered >= 12;
  const step3Done = state.dailyAnswered >= state.dailyGoalQuestions;

  return (
    <div className="eltis-dashboard">
      {/* HERO SCORE & LEVEL 5 TARGET */}
      <section className="eltis-hero-card" aria-labelledby="eltis-hero-title">
        <div className="eltis-hero-top">
          <div>
            <p className="eltis-hero-eyebrow">
              {state.baseline.organization} · {t("Meta Nível 5 (704–800)")}
            </p>
            <h1 id="eltis-hero-title">
              {t("Missão de")} {state.baseline.studentName || userName}
            </h1>
          </div>
          <div className="eltis-hero-score-box">
            <span>{t("Projeção de treino")}</span>
            <strong>{projected.projectedOverall}</strong>
            <small>
              Level {projected.projectedLevel} ·{" "}
              {projected.deltaFromBaseline >= 0
                ? `+${projected.deltaFromBaseline} pts vs ${state.baseline.overall}`
                : `${projected.deltaFromBaseline} pts vs ${state.baseline.overall}`}
            </small>
          </div>
        </div>

        {/* 500–800 Interactive Scale */}
        <div className="eltis-scale-card">
          <div className="eltis-scale-labels">
            <span>
              {t("Boletim oficial (27/11):")} <strong>{state.baseline.overall} (Level 3)</strong>
            </span>
            <span>
              {projected.gapToLevel5 > 0
                ? `${t("Faltam")} ${projected.gapToLevel5} ${t("pts para Nível 5 (704)")}`
                : t("Você atingiu faixa estimada de Nível 5!")}
            </span>
          </div>

          <div
            className="eltis-scale-track"
            role="img"
            aria-label={localizeAttribute(
              `Escala ELTiS de 500 a 800. Atual ${projected.projectedOverall}, meta 704.`,
            )}
          >
            <div className="eltis-scale-fill" style={{ width: `${currentPos}%` }} />
            <span
              className="eltis-scale-marker is-baseline"
              style={{ left: `${baselinePos}%` }}
              title={`Boletim oficial: ${state.baseline.overall}`}
            />
            <span
              className="eltis-scale-marker is-l4"
              style={{ left: `${level4Pos}%` }}
              title="Nível 4 (670)"
            />
            <span
              className="eltis-scale-marker is-l5"
              style={{ left: `${level5Pos}%` }}
              title="Nível 5 (704)"
            />
          </div>

          <div className="eltis-scale-ticks">
            <span>500 · N1</span>
            <span>570 · N2</span>
            <span>606 · N3</span>
            <span>670 · N4</span>
            <span className="is-target">704–800 · N5 ★</span>
          </div>
        </div>

        <p lang={getSupportLocale()} className="eltis-hero-summary">
          {supportT(levelBand.summaryPt)}
        </p>

        <div className="eltis-hero-actions">
          <button type="button" className="cream-button" onClick={onStartOptimal}>
            <Zap size={18} aria-hidden="true" />
            {t("Iniciar Sessão Otimizada (8q · Máx. ROI)")}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
          <button type="button" className="eltis-hero-ghost-btn" onClick={onOpenProfessor}>
            <Bot size={17} aria-hidden="true" /> {t("Professor IA (Voz)")}
          </button>
          <button type="button" className="eltis-hero-ghost-btn" onClick={onGoToExam}>
            {state.activeExam ? t("Retomar simulado") : t("Simulado 50q")}
          </button>
        </div>

        <div className="eltis-daily-goal-strip">
          <div className="eltis-daily-goal-copy">
            <span>
              <Flame size={15} aria-hidden="true" />
              {t("Meta diária:")} <strong>{state.dailyAnswered}/{state.dailyGoalQuestions}</strong>{" "}
              {t("questões hoje")}
              {dueReviews > 0 ? ` · ${dueReviews} ${t("revisões vencidas")}` : ""}
            </span>
            <div className="eltis-goal-pills" role="group" aria-label={localizeAttribute("Ajustar meta diária de questões")}>
              {[10, 15, 25].map((goal) => (
                <button
                  key={goal}
                  type="button"
                  aria-pressed={state.dailyGoalQuestions === goal}
                  onClick={() => onUpdateDailyGoal(goal)}
                >
                  {goal}q
                </button>
              ))}
            </div>
          </div>
          <progress
            value={dailyRatio}
            max={100}
            aria-label={localizeAttribute("Progresso diário de questões ELTiS")}
          />
        </div>
      </section>

      {/* GUIDED 3-STEP STUDY PLAN */}
      <section className="eltis-card eltis-today-plan" aria-labelledby="eltis-today-plan-title">
        <div className="eltis-card-header">
          <div>
            <p className="eyebrow">{t("ROTEIRO GUIADO DE HOJE (3 PASSOS · ~15 MIN)")}</p>
            <h2 id="eltis-today-plan-title">{t("O caminho mais rápido para ganhar pontos agora")}</h2>
          </div>
        </div>
        <div className="eltis-today-steps">
          <article className={step1Done ? "eltis-today-step is-done" : "eltis-today-step is-next"}>
            <div className="eltis-today-step-top">
              <span className="eltis-step-num">1</span>
              <span className="eltis-step-status">
                {step1Done ? t("Concluído ✓") : t("Próximo")}
              </span>
            </div>
            <strong>
              {state.mistakeQueue.length > 0
                ? t("Zerar Caderno de Erros")
                : dueReviews > 0
                  ? t("Revisões espaçadas")
                  : t("Sessão Máx. ROI")}
            </strong>
            <p lang={getSupportLocale()}>
              {state.mistakeQueue.length > 0
                ? supportT(`${state.mistakeQueue.length} erro(s) aguardando fixação imediata.`)
                : dueReviews > 0
                  ? supportT(`${dueReviews} revisão(ões) no ponto ideal de memória.`)
                  : supportT("8 questões selecionadas pelo maior retorno por minuto.")}
            </p>
            <button
              type="button"
              className="secondary-button"
              onClick={state.mistakeQueue.length > 0 ? onStartMistakes : onStartOptimal}
            >
              {state.mistakeQueue.length > 0 ? t("Revisar agora") : t("Fazer 8q ROI")} <ArrowRight size={14} aria-hidden="true" />
            </button>
          </article>

          <article className={step2Done ? "eltis-today-step is-done" : "eltis-today-step"}>
            <div className="eltis-today-step-top">
              <span className="eltis-step-num">2</span>
              <span className="eltis-step-status">
                {step2Done ? t("Concluído ✓") : `Base ${projected.axes[topAxis1].projected}`}
              </span>
            </div>
            <strong>{t(ELTIS_AXIS_META[topAxis1].labelPt)}</strong>
            <p lang={getSupportLocale()}>
              {projected.axes[topAxis1].projected < 704
                ? supportT(`Faltam +${704 - projected.axes[topAxis1].projected} pts para o Nível 5 neste eixo.`)
                : supportT("Eixo já na faixa de Nível 5 — mantenha consistência!")}
            </p>
            <button type="button" className="secondary-button" onClick={() => onStartDrill(topAxis1)}>
              {t("Treinar Prioridade #1")} <ArrowRight size={14} aria-hidden="true" />
            </button>
          </article>

          <article className={step3Done ? "eltis-today-step is-done" : "eltis-today-step"}>
            <div className="eltis-today-step-top">
              <span className="eltis-step-num">3</span>
              <span className="eltis-step-status">
                {step3Done ? t("Meta batida ★") : t("Consolidação")}
              </span>
            </div>
            <strong>
              {step3Done ? t("Validar no Simulado") : t(ELTIS_AXIS_META[topAxis2].labelPt)}
            </strong>
            <p lang={getSupportLocale()}>
              {step3Done
                ? supportT("Meta diária batida! Teste seu ganho no simulado de 24 ou 50 questões.")
                : supportT(`Prioridade #2 (${projected.axes[topAxis2].projected} pts): feche sua meta de ${state.dailyGoalQuestions}q.`)}
            </p>
            <button
              type="button"
              className="secondary-button"
              onClick={step3Done ? onGoToExam : () => onStartDrill(topAxis2)}
            >
              {step3Done ? t("Abrir Simulado") : t("Treinar Prioridade #2")} <ArrowRight size={14} aria-hidden="true" />
            </button>
          </article>
        </div>
      </section>

      {/* OFFICIAL 6-AXIS DIAGNOSTIC PROFILE */}
      <section className="eltis-card" aria-labelledby="eltis-diagnostic-title">
        <div className="eltis-card-header">
          <div>
            <p className="eyebrow">{t("PERFIL DIAGNÓSTICO (6 EIXOS)")}</p>
            <h2 id="eltis-diagnostic-title">{t("Onde ganhar pontos mais rápido")}</h2>
          </div>
          <div className="eltis-bar-legend" aria-hidden="true">
            <span>
              <i className="is-l4" /> 670 N4
            </span>
            <span>
              <i className="is-l5" /> 704 N5 ★
            </span>
          </div>
        </div>

        <p lang={getSupportLocale()} className="eltis-muted-note">
          {supportT(
            "Os números começam no seu boletim oficial (652 geral) e evoluem conforme você conclui treinos e simulados. A Sessão Otimizada prioriza automaticamente erros pendentes, revisões espaçadas e os eixos com maior ganho potencial.",
          )}
        </p>

        <div className="eltis-axis-list">
          {projected.priorityAxes.map((axis, idx) => {
            const info = projected.axes[axis];
            const meta = ELTIS_AXIS_META[axis];
            const gapToN5 = Math.max(0, 704 - info.projected);
            const priorityTag =
              idx === 0
                ? "Prioridade #1"
                : idx === 1
                  ? "Prioridade #2"
                  : info.level >= 4
                    ? `Nível ${info.level}`
                    : `Foco #${idx + 1}`;
            return (
              <article key={axis} className={idx < 2 ? "eltis-axis-row is-critical" : "eltis-axis-row"}>
                <div className="eltis-axis-meta">
                  <div className="eltis-axis-titles">
                    <span className="eltis-priority-chip">{t(priorityTag)}</span>
                    <strong>{t(meta.labelPt)}</strong>
                    <small lang="en">{meta.labelEn}</small>
                  </div>
                  <div className="eltis-axis-scores">
                    <span className="eltis-axis-score-now">{info.projected}</span>
                    <small>
                      {info.delta > 0 ? `+${info.delta} ` : ""}
                      (base {info.baseline})
                    </small>
                    <span className={gapToN5 === 0 ? "eltis-gap-pill is-reached" : "eltis-gap-pill"}>
                      {gapToN5 === 0 ? t("Nível 5 ✓") : `+${gapToN5} p/ N5`}
                    </span>
                  </div>
                </div>

                <div className="eltis-axis-bar-track">
                  <div className="eltis-axis-bar-fill" style={{ width: `${scorePercent(info.projected)}%` }} />
                  <span className="eltis-axis-ref is-l4" style={{ left: `${level4Pos}%` }} title="670 (Nível 4)" />
                  <span className="eltis-axis-ref is-l5" style={{ left: `${level5Pos}%` }} title="704 (Nível 5)" />
                </div>

                <div className="eltis-axis-foot">
                  <p lang={getSupportLocale()}>{supportT(meta.targetTipPt)}</p>
                  <button
                    type="button"
                    className="secondary-button eltis-axis-train-btn"
                    onClick={() => onStartDrill(axis)}
                  >
                    {t("Treinar")} <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* MICRO-SKILL HEATMAP */}
      <section className="eltis-card" aria-labelledby="eltis-heatmap-title">
        <div className="eltis-card-header">
          <div>
            <p className="eyebrow">{t("RADAR DE MICRO-HABILIDADES (CLIQUE PARA TREINAR)")}</p>
            <h2 id="eltis-heatmap-title">{t("Precisão e ritmo por regra")}</h2>
          </div>
          <Clock3 size={20} className="eltis-accent-icon" aria-hidden="true" />
        </div>
        <div className="eltis-heatmap-grid">
          {heatmap.map((stat) => {
            const statusText =
              stat.accuracy === null
                ? "Novo"
                : stat.needsWork
                  ? stat.avgTimeSec !== null && stat.avgTimeSec > stat.targetSec * 1.25
                    ? "Ritmo lento"
                    : "Atenção"
                  : "Dominada";
            return (
              <button
                key={stat.microSkill}
                type="button"
                className={stat.needsWork ? "eltis-heatmap-cell is-alert" : "eltis-heatmap-cell"}
                onClick={() =>
                  onStartMicroSkill
                    ? onStartMicroSkill(stat.microSkill, stat.primaryAxis)
                    : onStartDrill(stat.primaryAxis)
                }
              >
                <div className="eltis-heatmap-top">
                  <span className="eltis-heatmap-status">{t(statusText)}</span>
                  <small>{stat.avgTimeSec !== null ? `${stat.avgTimeSec}s` : `Meta ${stat.targetSec}s`}</small>
                </div>
                <strong>{t(stat.microSkill)}</strong>
                <div className="eltis-heatmap-bar">
                  <span style={{ width: `${stat.accuracy ?? 12}%` }} />
                </div>
                <div className="eltis-heatmap-metrics">
                  <span>
                    {stat.accuracy !== null ? `${stat.accuracy}%` : t("Sem histórico")} · {stat.attempted}/{stat.totalItems}
                  </span>
                  <span className="eltis-heatmap-go">
                    {t("Treinar")} →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ACTION TILES */}
      <div className="eltis-quick-grid">
        <article className="eltis-action-card">
          <div className="eltis-action-icon">
            <ClipboardList size={22} aria-hidden="true" />
          </div>
          <h3>{t("Caderno de Erros")}</h3>
          <p lang={getSupportLocale()}>
            {state.mistakeQueue.length > 0
              ? supportT(`Você tem ${state.mistakeQueue.length} questão(ões) errada(s) pronta(s) para revisão imediata.`)
              : supportT("Nenhum erro pendente no momento! Questões erradas nos treinos aparecem aqui automaticamente.")}
          </p>
          <button
            type="button"
            className="secondary-button"
            disabled={state.mistakeQueue.length === 0}
            onClick={onStartMistakes}
          >
            {t("Revisar erros")} ({state.mistakeQueue.length})
          </button>
        </article>

        <article className="eltis-action-card">
          <div className="eltis-action-icon">
            <Award size={22} aria-hidden="true" />
          </div>
          <h3>{t("Simulado ELTiS 2.0")}</h3>
          <p lang={getSupportLocale()}>
            {latestExam
              ? supportT(`Último simulado: ${latestExam.correct}/${latestExam.total} (${latestExam.estimatedScore} pts · Nível ${latestExam.estimatedLevel}).`)
              : supportT("Faça o simulado de 24 ou 50 questões com regras fiéis de áudio (2x/1x) e boletim completo.")}
          </p>
          <button type="button" className="primary-button" onClick={onGoToExam}>
            {state.activeExam ? t("Retomar simulado") : t("Ir para simulados")}
          </button>
        </article>

        <article className="eltis-action-card">
          <div className="eltis-action-icon">
            <BookOpenCheck size={22} aria-hidden="true" />
          </div>
          <h3>{t("Estratégias & Lições B2–C2")}</h3>
          <p lang={getSupportLocale()}>
            {supportT("Playbook contra armadilhas do ELTiS + 14 lições cirúrgicas do Sparky selecionadas para o Nível 5.")}
          </p>
          <button type="button" className="secondary-button" onClick={onGoToStrategy}>
            {t("Abrir guia Nível 5")}
          </button>
        </article>
      </div>

      {/* LEVEL 5 CHECKLIST */}
      <section className="eltis-card eltis-bands-card" aria-labelledby="eltis-bands-title">
        <div className="eltis-card-header">
          <div>
            <p className="eyebrow">{t("RÉGUA OFICIAL BALLARD & TIGHE")}</p>
            <h2 id="eltis-bands-title">{t("O que muda do Nível 3 (652) para o Nível 5 (704–800)")}</h2>
          </div>
          <Sparkles size={20} className="eltis-accent-icon" aria-hidden="true" />
        </div>
        <div className="eltis-bands-grid">
          {ELTIS_LEVEL_BANDS.filter((b) => b.level >= 3).map((band) => {
            const isCurrent = projected.projectedLevel === band.level;
            return (
              <article key={band.level} className={isCurrent ? "eltis-band-pill is-current" : "eltis-band-pill"}>
                <div className="eltis-band-top">
                  <strong>{t(band.labelPt)}</strong>
                  <span>{band.min}–{band.max}</span>
                </div>
                <p lang={getSupportLocale()}>{supportT(band.summaryPt)}</p>
                {band.level === 5 && (
                  <small className="eltis-band-goal">
                    <CheckCircle2 size={14} aria-hidden="true" /> {t("Objetivo final da Ana")}
                  </small>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
