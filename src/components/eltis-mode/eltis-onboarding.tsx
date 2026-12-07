"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Bot, Check, ClipboardCheck, Clock3, Compass, Headphones, MessageCircle, Play, Sparkles, Target } from "lucide-react";
import { t, supportT, targetText, getSupportLocale, localizeAttribute } from "@/lib/interface-language";
import type { MascotId, PublicRewardState } from "@/lib/rewards-shared";
import { MascotFigure } from "@/components/mascot-studio";
import { getProfessorPersona } from "@/lib/eltis-professor-persona";
import { ELTIS_AXIS_META, levelForScore, type ProjectedEltisProfile } from "@/lib/eltis-coach-state";
import { eltisCoachBank } from "@/lib/eltis-coach-bank";
import {
  answerEltisDiagnostic,
  ELTIS_DIAGNOSTIC_MAX_ITEMS,
  estimateEltisDiagnosticBaseline,
  startEltisDiagnostic,
  type EltisDiagnosticState,
} from "@/lib/adaptive-cat";
import { playEltisStimulus, type EltisAudioController, type EltisAudioStatus } from "@/lib/eltis-coach-audio";
import type { EltisCoachState, EltisOfficialBaseline } from "@/lib/eltis-coach-types";

export function EltisOnboarding({
  userName,
  mascot,
  equipped,
  state,
  projected,
  onUpdateBaseline,
  onFinish,
}: {
  userName: string;
  mascot: MascotId;
  equipped: PublicRewardState["equipped"];
  state: EltisCoachState;
  projected: ProjectedEltisProfile;
  onUpdateBaseline?: (baseline: EltisOfficialBaseline) => void;
  onFinish: (action: "start-drill" | "dashboard", dailyGoal: number) => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [goal, setGoal] = useState<number>(state.dailyGoalQuestions || 15);
  const [mode, setMode] = useState<"overview" | "report-form" | "diagnostic">("overview");
  const [overallInput, setOverallInput] = useState<number>(state.baseline.overall);
  const [diagState, setDiagState] = useState<EltisDiagnosticState | null>(null);
  const [diagSelected, setDiagSelected] = useState("");
  const [audioStatus, setAudioStatus] = useState<EltisAudioStatus>("idle");
  const audioCtrl = useRef<EltisAudioController | null>(null);
  const persona = getProfessorPersona(mascot);

  const top1 = projected.priorityAxes[0];
  const top2 = projected.priorityAxes[1];
  const targetLevel = state.baseline.targetLevel;
  const targetScore = state.baseline.targetScore;
  const baselinePos = Math.max(8, Math.min(92, Math.round(((projected.projectedOverall - 500) / 300) * 100)));
  const targetPos = Math.round(((targetScore - 500) / 300) * 100);

  return (
    <section className="eltis-onboarding" aria-labelledby="eltis-onboard-title">
      <div className="eltis-onboard-card">
        <header className="eltis-onboard-top">
          <span className="eltis-priority-chip">
            <Sparkles size={13} aria-hidden="true" />
            {t("Passo")} {step} {t("de")} 3
          </span>
          <div className="eltis-onboard-dots" aria-hidden="true">
            {[1, 2, 3].map((n) => (
              <span
                key={n}
                className={n === step ? "is-active" : n < step ? "is-done" : ""}
              />
            ))}
          </div>
          <button
            type="button"
            className="text-button eltis-onboard-skip"
            onClick={() => onFinish("dashboard", goal)}
          >
            {t("Pular")}
          </button>
        </header>

        {step === 1 && (
          <div className="eltis-onboard-body">
            <p className="eyebrow">{t(`SEU PLANO PARA O NÍVEL ${targetLevel}`)}</p>
            <h1 id="eltis-onboard-title">
              {t("Oi,")} {userName}! {t(`Seu caminho ao Nível ${targetLevel}`)}
            </h1>
            <p lang={getSupportLocale()} className="eltis-onboard-lead">
              {supportT(
                state.baseline.hasOfficialReport
                  ? `Com base no seu boletim (${projected.projectedOverall}), destravando os 2 focos abaixo sua nota avança rumo aos ${targetScore} pontos.`
                  : `Vamos construir sua base e destravar os 2 focos prioritários abaixo para alcançar os ${targetScore} pontos (Nível ${targetLevel}).`,
              )}
            </p>

            <div className="eltis-onboard-scale-box">
              <div className="eltis-onboard-scale-labels">
                <span>
                  {t("Hoje:")} <strong>{projected.projectedOverall} (Nível {projected.projectedLevel})</strong>
                </span>
                <span>
                  {t(`Meta Nível ${targetLevel}:`)} <strong>{targetScore}–800</strong>
                </span>
              </div>
              <div className="eltis-scale-track">
                <div className="eltis-scale-fill" style={{ width: `${baselinePos}%` }} />
                <span className="eltis-scale-marker is-l5" style={{ left: `${targetPos}%` }} />
              </div>
              <div className="eltis-onboard-focus-row">
                <article className="eltis-onboard-focus-chip">
                  <Target size={15} aria-hidden="true" />
                  <div>
                    <span>{t("Foco principal")}</span>
                    <strong>
                      {t(ELTIS_AXIS_META[top1].shortPt)} ({projected.axes[top1].projected} → {targetScore}+)
                    </strong>
                  </div>
                </article>
                <article className="eltis-onboard-focus-chip">
                  <Target size={15} aria-hidden="true" />
                  <div>
                    <span>{t("Segundo foco")}</span>
                    <strong>
                      {t(ELTIS_AXIS_META[top2].shortPt)} ({projected.axes[top2].projected} → {targetScore}+)
                    </strong>
                  </div>
                </article>
              </div>
            </div>

            {onUpdateBaseline && mode === "overview" && (
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "12px" }}>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setMode("report-form")}
                >
                  <ClipboardCheck size={16} aria-hidden="true" />
                  {t("Já tenho boletim oficial ELTiS")}
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    audioCtrl.current?.stop();
                    setDiagState(startEltisDiagnostic(eltisCoachBank));
                    setDiagSelected("");
                    setMode("diagnostic");
                  }}
                >
                  <Compass size={16} aria-hidden="true" />
                  {t("Fazer diagnóstico rápido (~12 min)")}
                </button>
              </div>
            )}

            {onUpdateBaseline && mode === "report-form" && (
              <div className="eltis-card" style={{ marginTop: "12px" }}>
                <label className="eltis-field-label" htmlFor="onboard-overall-score">
                  {t("Nota geral do seu boletim oficial (500–800)")}
                </label>
                <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap", marginTop: "8px" }}>
                  <input
                    id="onboard-overall-score"
                    type="number"
                    min={500}
                    max={800}
                    value={overallInput}
                    onChange={(e) => setOverallInput(Number(e.target.value) || 500)}
                  />
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => {
                      const clamped = Math.max(500, Math.min(800, Math.round(overallInput)));
                      onUpdateBaseline({
                        ...state.baseline,
                        hasOfficialReport: true,
                        overall: clamped,
                        skills: {
                          listening: clamped,
                          reading: clamped,
                          vocabulary: clamped,
                          grammar: clamped,
                          literal: clamped,
                          inferential: clamped,
                        },
                      });
                      setMode("overview");
                    }}
                  >
                    {t("Salvar boletim")} (Nível {levelForScore(Math.max(500, Math.min(800, Math.round(overallInput))))})
                  </button>
                  <button type="button" className="text-button" onClick={() => setMode("overview")}>
                    {t("Cancelar")}
                  </button>
                </div>
              </div>
            )}

            {onUpdateBaseline && mode === "diagnostic" && diagState && (() => {
              const diagItem = diagState.currentItemId
                ? eltisCoachBank.find((i) => i.id === diagState.currentItemId)
                : undefined;
              if (!diagItem) return null;
              return (
                <div className="eltis-card" style={{ marginTop: "12px", display: "grid", gap: "10px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                    <strong>
                      {t("Diagnóstico Adaptativo")} · {diagState.answers.length + 1}/{ELTIS_DIAGNOSTIC_MAX_ITEMS}
                    </strong>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => {
                        audioCtrl.current?.stop();
                        setMode("overview");
                      }}
                    >
                      {t("Voltar")}
                    </button>
                  </div>
                  {diagItem.section === "Listening" && diagItem.audioId && (
                    <button
                      type="button"
                      className="secondary-button"
                      disabled={audioStatus === "playing"}
                      onClick={() => {
                        audioCtrl.current?.stop();
                        audioCtrl.current = playEltisStimulus(diagItem, {
                          mascot,
                          onStatus: setAudioStatus,
                        });
                      }}
                    >
                      <Headphones size={16} aria-hidden="true" />
                      <Play size={14} aria-hidden="true" />
                      {audioStatus === "playing" ? t("Tocando áudio…") : t("Ouvir áudio")}
                    </button>
                  )}
                  {diagItem.passage && (
                    <p className="eltis-passage-text" lang="en" style={{ maxHeight: "140px", overflowY: "auto" }}>
                      {targetText(diagItem.passage)}
                    </p>
                  )}
                  <p lang="en"><strong>{targetText(diagItem.prompt)}</strong></p>
                  <div className="eltis-options-list">
                    {diagItem.options.map((opt) => (
                      <label key={opt} className={`eltis-option-row ${diagSelected === opt ? "is-selected" : ""}`}>
                        <input
                          type="radio"
                          name="eltis-diag-opt"
                          checked={diagSelected === opt}
                          onChange={() => setDiagSelected(opt)}
                        />
                        <span className="eltis-option-text" lang="en">{targetText(opt)}</span>
                      </label>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="primary-button"
                    disabled={!diagSelected}
                    onClick={() => {
                      audioCtrl.current?.stop();
                      const next = answerEltisDiagnostic(diagState, eltisCoachBank, diagItem.id, diagSelected);
                      setDiagSelected("");
                      if (next.complete) {
                        const calibrated = estimateEltisDiagnosticBaseline(next, state.baseline);
                        onUpdateBaseline(calibrated);
                        setMode("overview");
                        setStep(2);
                      } else {
                        setDiagState(next);
                      }
                    }}
                  >
                    {t("Confirmar resposta")} <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              );
            })()}
          </div>
        )}

        {step === 2 && (
          <div className="eltis-onboard-body">
            <p className="eyebrow">{t("ROTINA DIÁRIA")}</p>
            <h1 id="eltis-onboard-title">{t("Escolha seu ritmo por dia")}</h1>
            <p lang={getSupportLocale()} className="eltis-onboard-lead">
              {supportT(
                "Consistência curta vence maratona cansativa. Você pode mudar depois quando quiser.",
              )}
            </p>

            <div className="eltis-onboard-goals" role="radiogroup" aria-label={localizeAttribute("Meta diária de estudo")}>
              {[
                {
                  q: 10,
                  title: "Leve · 10 questões/dia",
                  time: "~10 min",
                  desc: "Ideal para dias corridos sem quebrar o ritmo.",
                },
                {
                  q: 15,
                  title: "Recomendado · 15 questões/dia",
                  time: "~15 min",
                  desc: `Equilíbrio ideal para chegar rápido ao Nível ${targetLevel}.`,
                },
                {
                  q: 25,
                  title: "Intensivo · 25 questões/dia",
                  time: "~25 min",
                  desc: "Aceleração máxima para semanas perto da prova.",
                },
              ].map((opt) => (
                <button
                  key={opt.q}
                  type="button"
                  role="radio"
                  aria-checked={goal === opt.q}
                  className={goal === opt.q ? "eltis-onboard-goal-card is-selected" : "eltis-onboard-goal-card"}
                  onClick={() => setGoal(opt.q)}
                >
                  <div className="eltis-onboard-goal-main">
                    <strong>{t(opt.title)}</strong>
                    <p lang={getSupportLocale()}>{supportT(opt.desc)}</p>
                  </div>
                  <div className="eltis-onboard-goal-side">
                    <span className="eltis-onboard-goal-time">
                      <Clock3 size={12} aria-hidden="true" /> {t(opt.time)}
                    </span>
                    {goal === opt.q && (
                      <small className="eltis-onboard-goal-check">
                        <Check size={13} aria-hidden="true" />
                      </small>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="eltis-onboard-body">
            <p className="eyebrow">{t(persona.name.toUpperCase())}</p>
            <h1 id="eltis-onboard-title">{t("Ajuda por texto e voz na hora")}</h1>
            <p lang={getSupportLocale()} className="eltis-onboard-lead">
              {supportT(
                `Chame ${persona.article} ${persona.name} quando travar: ${persona.pronoun} explica de forma simples e já te leva ao treino certo.`,
              )}
            </p>

            <div className="eltis-onboard-prof-demo">
              <div className="eltis-onboard-mascot">
                <MascotFigure mascot={mascot} equipped={equipped} size="small" decorative />
              </div>
              <div className="eltis-onboard-prof-copy">
                <div className="eltis-onboard-bubble">
                  <MessageCircle size={15} aria-hidden="true" />
                  <p lang={getSupportLocale()}>
                    {supportT(
                      "\"Quer entender uma regra, fazer simulado ou ir ao app padrão? Só pedir que eu abro para você!\"",
                    )}
                  </p>
                </div>
                <ul className="eltis-onboard-checklist">
                  <li>
                    <Check size={14} aria-hidden="true" />
                    <span>{t("Roteiro guiado diário sem enrolação")}</span>
                  </li>
                  <li>
                    <Check size={14} aria-hidden="true" />
                    <span>{t("Dica de método + pista marcada no texto")}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        <footer className="eltis-onboard-footer">
          {step > 1 ? (
            <button
              type="button"
              className="secondary-button"
              onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
            >
              <ArrowLeft size={16} aria-hidden="true" /> {t("Voltar")}
            </button>
          ) : (
            <span />
          )}

          {step < 3 ? (
            <button
              type="button"
              className="primary-button"
              onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
            >
              {t("Continuar")} <ArrowRight size={17} aria-hidden="true" />
            </button>
          ) : (
            <div className="eltis-onboard-finish-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => onFinish("dashboard", goal)}
              >
                {t("Ver meu Painel")}
              </button>
              <button
                type="button"
                className="primary-button"
                onClick={() => onFinish("start-drill", goal)}
              >
                <Bot size={16} aria-hidden="true" />
                {t("Começar meu primeiro treino")}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          )}
        </footer>
      </div>
    </section>
  );
}
