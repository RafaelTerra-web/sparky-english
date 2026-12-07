"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Bot, Check, Clock3, MessageCircle, Sparkles, Target } from "lucide-react";
import { t, supportT, getSupportLocale, localizeAttribute } from "@/lib/interface-language";
import type { MascotId, PublicRewardState } from "@/lib/rewards-shared";
import { MascotFigure } from "@/components/mascot-studio";
import { getProfessorPersona } from "@/lib/eltis-professor-persona";
import { ELTIS_AXIS_META, type ProjectedEltisProfile } from "@/lib/eltis-coach-state";
import type { EltisCoachState } from "@/lib/eltis-coach-types";

export function EltisOnboarding({
  userName,
  mascot,
  equipped,
  state,
  projected,
  onFinish,
}: {
  userName: string;
  mascot: MascotId;
  equipped: PublicRewardState["equipped"];
  state: EltisCoachState;
  projected: ProjectedEltisProfile;
  onFinish: (action: "start-drill" | "dashboard", dailyGoal: number) => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [goal, setGoal] = useState<number>(state.dailyGoalQuestions || 15);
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
