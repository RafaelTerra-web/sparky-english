"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Bot, Check, Clock3, MessageCircle, Sparkles, Target } from "lucide-react";
import { t, supportT, getSupportLocale, localizeAttribute } from "@/lib/interface-language";
import type { MascotId, PublicRewardState } from "@/lib/rewards-shared";
import { MascotFigure } from "@/components/mascot-studio";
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

  const top1 = projected.priorityAxes[0];
  const top2 = projected.priorityAxes[1];
  const baselinePos = Math.max(8, Math.min(92, Math.round(((projected.projectedOverall - 500) / 300) * 100)));
  const level5Pos = Math.round(((704 - 500) / 300) * 100);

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
                className={
                  n === step
                    ? "is-active"
                    : n < step
                      ? "is-done"
                      : ""
                }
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
            <p className="eyebrow">{t("SEU PLANO CLARO PARA O NÍVEL 5")}</p>
            <h1 id="eltis-onboard-title">
              {t("Oi,")} {userName}! {t("Veja onde estão os pontos mais fáceis")}
            </h1>
            <p lang={getSupportLocale()} className="eltis-onboard-lead">
              {supportT(
                "A escala da prova vai de 500 a 800. Você já manda muito bem em detalhes diretos (679), então não precisa estudar tudo do zero: basta destravar dois pontos-chave para cruzar os 704 pontos.",
              )}
            </p>

            <div className="eltis-onboard-scale-box">
              <div className="eltis-onboard-scale-labels">
                <span>
                  {t("Hoje:")} <strong>{projected.projectedOverall} (Nível {projected.projectedLevel})</strong>
                </span>
                <span>
                  {t("Meta Nível 5:")} <strong>704–800</strong>
                </span>
              </div>
              <div className="eltis-scale-track">
                <div className="eltis-scale-fill" style={{ width: `${baselinePos}%` }} />
                <span className="eltis-scale-marker is-l5" style={{ left: `${level5Pos}%` }} />
              </div>
              <div className="eltis-onboard-focus-row">
                <article className="eltis-onboard-focus-chip">
                  <Target size={16} aria-hidden="true" />
                  <div>
                    <span>{t("Foco principal")}</span>
                    <strong>
                      {t(ELTIS_AXIS_META[top1].labelPt)} ({projected.axes[top1].projected} → 704+)
                    </strong>
                  </div>
                </article>
                <article className="eltis-onboard-focus-chip">
                  <Target size={16} aria-hidden="true" />
                  <div>
                    <span>{t("Segundo foco")}</span>
                    <strong>
                      {t(ELTIS_AXIS_META[top2].labelPt)} ({projected.axes[top2].projected} → 704+)
                    </strong>
                  </div>
                </article>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="eltis-onboard-body">
            <p className="eyebrow">{t("ROTINA SEM PESO")}</p>
            <h1 id="eltis-onboard-title">{t("Quantas questões por dia combinam com você?")}</h1>
            <p lang={getSupportLocale()} className="eltis-onboard-lead">
              {supportT(
                "Consistência curta vence maratona cansativa. O app separa para você as questões certas todo dia e você pode mudar essa meta depois.",
              )}
            </p>

            <div className="eltis-onboard-goals" role="radiogroup" aria-label={localizeAttribute("Meta diária de estudo")}>
              {[
                {
                  q: 10,
                  title: "Leve · 10 questões/dia",
                  time: "~10 min por dia",
                  desc: "Ideal para dias corridos de escola sem quebrar o ritmo.",
                },
                {
                  q: 15,
                  title: "Recomendado · 15 questões/dia",
                  time: "~15 min por dia",
                  desc: "Equilíbrio ideal para evoluir rápido até o Nível 5.",
                },
                {
                  q: 25,
                  title: "Intensivo · 25 questões/dia",
                  time: "~25 min por dia",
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
                  <div className="eltis-onboard-goal-head">
                    <strong>{t(opt.title)}</strong>
                    <span>
                      <Clock3 size={13} aria-hidden="true" /> {t(opt.time)}
                    </span>
                  </div>
                  <p lang={getSupportLocale()}>{supportT(opt.desc)}</p>
                  {goal === opt.q && (
                    <small className="eltis-onboard-goal-check">
                      <Check size={14} aria-hidden="true" /> {t("Selecionado")}
                    </small>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="eltis-onboard-body">
            <p className="eyebrow">{t("SEU PROFESSOR PARTICULAR")}</p>
            <h1 id="eltis-onboard-title">{t("Nunca estude travada em uma dúvida")}</h1>
            <p lang={getSupportLocale()} className="eltis-onboard-lead">
              {supportT(
                "A qualquer hora, abra o Professor no topo da tela. Você pode digitar ou falar no microfone em português ou inglês — ele explica o porquê da regra e te leva direto para a prática certa.",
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
                      "\"Quer entender Despite vs Although, fazer um simulado rápido ou abrir uma aula prática? É só pedir que eu explico e abro para você!\"",
                    )}
                  </p>
                </div>
                <ul className="eltis-onboard-checklist">
                  <li>
                    <Check size={15} aria-hidden="true" />
                    <span>{t("Roteiro diário claro logo na tela inicial")}</span>
                  </li>
                  <li>
                    <Check size={15} aria-hidden="true" />
                    <span>{t("Dica de método opcional antes de responder")}</span>
                  </li>
                  <li>
                    <Check size={15} aria-hidden="true" />
                    <span>{t("Pista-chave marcada no texto e Caderno de Erros automático")}</span>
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
                <Bot size={17} aria-hidden="true" />
                {t("Começar meu primeiro treino")}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          )}
        </footer>
      </div>
    </section>
  );
}
