"use client";

import type { CSSProperties } from "react";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Flame,
  MessageCircle,
  Sparkles,
  Zap,
} from "lucide-react";
import { t, supportT, getSupportLocale, localizeAttribute } from "@/lib/interface-language";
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
import type { EltisCoachState, EltisDiagnosticAxis } from "@/lib/eltis-coach-types";

function scorePercent(score: number): number {
  return Math.max(2, Math.min(100, Math.round(((score - 500) / 300) * 100)));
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
  onGoToExam,
  onOpenProfessor,
  onAskProfessor,
}: {
  userName: string;
  mascot: MascotId;
  state: EltisCoachState;
  projected: ProjectedEltisProfile;
  onStartOptimal: () => void;
  onStartDrill: (axis: EltisDiagnosticAxis) => void;
  onStartMicroSkill?: (microSkill: string, axis: EltisDiagnosticAxis) => void;
  onStartMistakes: () => void;
  onGoToExam: () => void;
  onOpenProfessor: () => void;
  onAskProfessor: (prompt: string) => void;
}) {
  const persona = getProfessorPersona(mascot);
  const levelBand = bandForScore(projected.projectedOverall);
  const level4Pos = scorePercent(670);
  const level5Pos = scorePercent(704);
  const currentPos = scorePercent(projected.projectedOverall);
  const baselinePos = scorePercent(state.baseline.overall);
  const dailyRatio = Math.min(100, Math.round((state.dailyAnswered / state.dailyGoalQuestions) * 100));
  const dueReviews = countDueReviews(state);
  const heatmap = computeMicroSkillHeatmap(state, eltisCoachBank).slice(0, 8);
  const topAxis1 = projected.priorityAxes[0];
  const topAxis2 = projected.priorityAxes[1];
  const step1Done =
    state.dailyAnswered >= 8 || (state.dailyAnswered >= 4 && state.mistakeQueue.length === 0 && dueReviews === 0);
  const step2Done = state.dailyAnswered >= 12;
  const step3Done = state.dailyAnswered >= state.dailyGoalQuestions;
  const hasMistakes = state.mistakeQueue.length > 0;

  return (
    <div className="eltis-dashboard">
      {/* 1. HERO SCORE & CLEAR PRIMARY ACTION */}
      <section className="eltis-hero-card" aria-labelledby="eltis-hero-title">
        <div className="eltis-hero-top">
          <div>
            <p className="eltis-hero-eyebrow">
              {state.baseline.organization} · {t("Meta: Nível 5 (704+)")}
            </p>
            <h1 id="eltis-hero-title">
              {t("Olá,")} {state.baseline.studentName || userName}
            </h1>
          </div>
          <div className="eltis-hero-score-box">
            <span>{t("Nota estimada")}</span>
            <strong>{projected.projectedOverall}</strong>
            <small>
              Nível {projected.projectedLevel} ·{" "}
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
              {t("Último resultado:")} <strong>{state.baseline.overall} (Nível 3)</strong>
            </span>
            <span>
              {projected.gapToLevel5 > 0
                ? `${t("Faltam")} ${projected.gapToLevel5} ${t("pts para o Nível 5 (704)")}`
                : t("Você atingiu a faixa do Nível 5!")}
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
              title={`Último resultado: ${state.baseline.overall}`}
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
          <button
            type="button"
            className="cream-button"
            onClick={hasMistakes ? onStartMistakes : onStartOptimal}
          >
            <Zap size={18} aria-hidden="true" />
            {hasMistakes
              ? `${t("Revisar")} ${state.mistakeQueue.length} ${state.mistakeQueue.length === 1 ? t("erro agora") : t("erros agora")}`
              : t("Começar treino de hoje (8 questões)")}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
          <button type="button" className="eltis-hero-ghost-btn" onClick={onOpenProfessor}>
            <Bot size={17} aria-hidden="true" /> {t(`Conversar com ${persona.name}`)}
          </button>
        </div>

        <div className="eltis-daily-goal-strip">
          <div className="eltis-daily-goal-copy">
            <span>
              <Flame size={15} aria-hidden="true" />
              {t("Meta de hoje:")} <strong>{state.dailyAnswered}/{state.dailyGoalQuestions}</strong>{" "}
              {t("questões")}
              {dueReviews > 0 ? ` · ${dueReviews} ${t("para revisar")}` : ""}
            </span>
          </div>
          <progress
            value={dailyRatio}
            max={100}
            aria-label={localizeAttribute("Progresso diário de questões ELTiS")}
          />
        </div>
      </section>

      {/* 2. GUIDED 3-STEP STUDY PLAN */}
      <section className="eltis-card eltis-today-plan" aria-labelledby="eltis-today-plan-title">
        <div className="eltis-card-header">
          <div>
            <p className="eyebrow">{t("PLANO DE HOJE (3 PASSOS · ~15 MIN)")}</p>
            <h2 id="eltis-today-plan-title">{t("O que fazer agora para subir mais rápido")}</h2>
          </div>
        </div>
        <div className="eltis-today-steps">
          <article
            className={step1Done ? "eltis-today-step is-done" : "eltis-today-step is-next"}
            style={{ "--row-idx": 0 } as CSSProperties}
          >
            <div className="eltis-today-step-top">
              <span className="eltis-step-num">1</span>
              <span className="eltis-step-status">
                {step1Done ? t("Feito ✓") : t("Comece aqui")}
              </span>
            </div>
            <strong>
              {hasMistakes
                ? t("Revisar erros recentes")
                : dueReviews > 0
                  ? t("Revisão rápida")
                  : t("Bloco misto guiado")}
            </strong>
            <p lang={getSupportLocale()}>
              {hasMistakes
                ? supportT(`${state.mistakeQueue.length} questão(ões) para tirar dúvida e nunca mais errar.`)
                : dueReviews > 0
                  ? supportT(`${dueReviews} questão(ões) na hora certa de fixar na memória.`)
                  : supportT("8 questões escolhidas nos pontos que mais aumentam sua nota.")}
            </p>
            <button
              type="button"
              className="secondary-button"
              onClick={hasMistakes ? onStartMistakes : onStartOptimal}
            >
              {hasMistakes ? t("Revisar agora") : t("Fazer 8 questões")} <ArrowRight size={14} aria-hidden="true" />
            </button>
          </article>

          <article
            className={step2Done ? "eltis-today-step is-done" : "eltis-today-step"}
            style={{ "--row-idx": 1 } as CSSProperties}
          >
            <div className="eltis-today-step-top">
              <span className="eltis-step-num">2</span>
              <span className="eltis-step-status">
                {step2Done ? t("Feito ✓") : `${projected.axes[topAxis1].projected} pts`}
              </span>
            </div>
            <strong>{t(ELTIS_AXIS_META[topAxis1].labelPt)}</strong>
            <p lang={getSupportLocale()}>
              {projected.axes[topAxis1].projected < 704
                ? supportT(`Faltam +${704 - projected.axes[topAxis1].projected} pts para o Nível 5 nesta habilidade.`)
                : supportT("Habilidade na faixa Nível 5 — mantenha o ritmo!")}
            </p>
            <button type="button" className="secondary-button" onClick={() => onStartDrill(topAxis1)}>
              {t("Treinar")} {t(ELTIS_AXIS_META[topAxis1].shortPt)} <ArrowRight size={14} aria-hidden="true" />
            </button>
          </article>

          <article
            className={step3Done ? "eltis-today-step is-done" : "eltis-today-step"}
            style={{ "--row-idx": 2 } as CSSProperties}
          >
            <div className="eltis-today-step-top">
              <span className="eltis-step-num">3</span>
              <span className="eltis-step-status">
                {step3Done ? t("Meta batida ★") : t("Fechamento")}
              </span>
            </div>
            <strong>
              {step3Done ? t("Testar no Simulado") : t(ELTIS_AXIS_META[topAxis2].labelPt)}
            </strong>
            <p lang={getSupportLocale()}>
              {step3Done
                ? supportT("Meta do dia completa! Veja quanto sua nota sobe em um simulado.")
                : supportT(`Foco seguinte (${projected.axes[topAxis2].projected} pts): complete ${state.dailyGoalQuestions} questões hoje.`)}
            </p>
            <button
              type="button"
              className="secondary-button"
              onClick={step3Done ? onGoToExam : () => onStartDrill(topAxis2)}
            >
              {step3Done ? t("Abrir Simulado") : `${t("Treinar")} ${t(ELTIS_AXIS_META[topAxis2].shortPt)}`}{" "}
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </article>
        </div>

        {/* Inline Direct Professor Launchpad */}
        <div className="eltis-prof-quickbar">
          <div className="eltis-prof-quickbar-label">
            <MessageCircle size={16} aria-hidden="true" />
            <span>{t(`Quer pedir algo direto ${persona.toArticle} ${persona.name}?`)}</span>
          </div>
          <div className="eltis-prof-quickbar-pills">
            {[
              { label: "Por onde eu começo?", q: "Por onde devo começar hoje para ir de 652 ao Nível 5?" },
              { label: "Despite vs Although", q: "Qual a diferença entre despite e although?" },
              { label: "Abrir simulado", q: "Quero fazer um simulado rápido agora." },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onAskProfessor(item.q)}
              >
                {t(item.label)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. DIAGNOSTIC SKILLS (6 SKILLS) */}
      <section className="eltis-card" aria-labelledby="eltis-diagnostic-title">
        <div className="eltis-card-header">
          <div>
            <p className="eyebrow">{t("SEU MAPA DE HABILIDADES")}</p>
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
            "Suas notas começam no resultado de 27/11 (652 geral) e sobem conforme você acerta treinos e simulados.",
          )}
        </p>

        <div className="eltis-axis-list">
          {projected.priorityAxes.map((axis, idx) => {
            const info = projected.axes[axis];
            const meta = ELTIS_AXIS_META[axis];
            const gapToN5 = Math.max(0, 704 - info.projected);
            const priorityTag =
              idx === 0
                ? "Foco #1"
                : idx === 1
                  ? "Foco #2"
                  : info.level >= 4
                    ? `Nível ${info.level}`
                    : `Treino #${idx + 1}`;
            return (
              <article
                key={axis}
                className={idx < 2 ? "eltis-axis-row is-critical" : "eltis-axis-row"}
                style={{ "--row-idx": idx } as CSSProperties}
              >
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

      {/* 4. PROGRESSIVE DISCLOSURE: SPECIFIC TOPIC RADAR */}
      <details className="eltis-card eltis-disclosure" open>
        <summary className="eltis-disclosure-summary">
          <div>
            <p className="eyebrow">{t("TEMAS ESPECÍFICOS (CLIQUE PARA PRATICAR)")}</p>
            <h2 id="eltis-heatmap-title">{t("Precisão e tempo por assunto")}</h2>
          </div>
          <span className="eltis-disclosure-icon" aria-hidden="true">
            <Clock3 size={18} />
            <ChevronDown size={18} />
          </span>
        </summary>
        <div className="eltis-heatmap-grid">
          {heatmap.map((stat) => {
            const statusText =
              stat.accuracy === null
                ? "Novo"
                : stat.needsWork
                  ? stat.avgTimeSec !== null && stat.avgTimeSec > stat.targetSec * 1.25
                    ? "Melhorar tempo"
                    : "Praticar mais"
                  : "Dominado";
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
                  <span className="eltis-heatmap-go">{t("Treinar")} →</span>
                </div>
              </button>
            );
          })}
        </div>
      </details>

      {/* 5. PROGRESSIVE DISCLOSURE: LEVEL EXPLANATION */}
      <details className="eltis-card eltis-disclosure eltis-bands-card">
        <summary className="eltis-disclosure-summary">
          <div>
            <p className="eyebrow">{t("ENTENDA A PONTUAÇÃO")}</p>
            <h2 id="eltis-bands-title">{t("O que muda do Nível 3 (652) para o Nível 5 (704+)")}</h2>
          </div>
          <span className="eltis-disclosure-icon" aria-hidden="true">
            <Sparkles size={18} />
            <ChevronDown size={18} />
          </span>
        </summary>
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
                    <CheckCircle2 size={14} aria-hidden="true" /> {t("Objetivo final")}
                  </small>
                )}
              </article>
            );
          })}
        </div>
      </details>
    </div>
  );
}
