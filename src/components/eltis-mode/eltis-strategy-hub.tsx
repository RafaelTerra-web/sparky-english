"use client";

import { useState } from "react";
import { ArrowRight, BookOpenCheck, Check, CheckCircle2, ClipboardList, GraduationCap, Sparkles, XCircle } from "lucide-react";
import { t, supportT, getSupportLocale, localizeAttribute } from "@/lib/interface-language";
import type { Lesson } from "@/lib/curriculum";
import { lessonById } from "@/lib/course-guide";
import {
  ELTIS_CURATED_SPARKY_LESSONS,
  ELTIS_LEVEL5_STRATEGIES,
  eltisCoachBank,
} from "@/lib/eltis-coach-bank";
import { ELTIS_AXIS_META } from "@/lib/eltis-coach-state";
import type { EltisCoachItem, EltisCoachState, EltisDiagnosticAxis } from "@/lib/eltis-coach-types";
import { PedagogicalText } from "@/components/eltis-mode/pedagogical-text";
import { ScrollReveal } from "@/components/scroll-reveal";

const itemById = new Map(eltisCoachBank.map((item) => [item.id, item]));

export function EltisStrategyHub({
  state,
  completedLessons,
  onStartMistakes,
  onOpenSparkyLesson,
  onTrainAxis,
}: {
  state: EltisCoachState;
  completedLessons: Record<string, string>;
  onStartMistakes: () => void;
  onOpenSparkyLesson: (lesson: Lesson) => void;
  onTrainAxis?: (axis: EltisDiagnosticAxis) => void;
}) {
  const [lessonFilter, setLessonFilter] = useState<"all" | "grammar" | "inferential" | "reading">("all");
  const targetLevel = state.baseline.targetLevel;
  const mistakes = state.mistakeQueue
    .map((id) => itemById.get(id))
    .filter((item): item is EltisCoachItem => Boolean(item));
  const curatedDoneCount = ELTIS_CURATED_SPARKY_LESSONS.filter((link) => Boolean(completedLessons[link.lessonId])).length;
  const visibleCurated =
    lessonFilter === "all"
      ? ELTIS_CURATED_SPARKY_LESSONS
      : ELTIS_CURATED_SPARKY_LESSONS.filter((link) => link.axis === lessonFilter);

  return (
    <div className="eltis-strategy-hub">
      <header className="page-heading">
        <div>
          <p className="eyebrow">{t("ESTRATÉGIA & REVISÃO")}</p>
          <h1>{t(`Guia Tático Rumo ao Nível ${targetLevel}`)}</h1>
        </div>
      </header>

      {/* MISTAKE NOTEBOOK */}
      <section className="eltis-card" aria-labelledby="eltis-mistakes-title">
        <div className="eltis-card-header">
          <div>
            <p className="eyebrow">{t("CADERNO DE ERROS")}</p>
            <h2 id="eltis-mistakes-title">
              {t("Pontos para zerar antes da prova")} ({mistakes.length})
            </h2>
          </div>
          <button
            type="button"
            className="primary-button"
            disabled={mistakes.length === 0}
            onClick={onStartMistakes}
          >
            <ClipboardList size={16} aria-hidden="true" /> {t("Revisar erros agora")}
          </button>
        </div>

        {mistakes.length === 0 ? (
          <p lang={getSupportLocale()} className="eltis-muted-note">
            {supportT(
              "Seu Caderno de Erros está limpo! Toda questão errada nos treinos cirúrgicos aparece aqui com a explicação da armadilha até você acertá-la.",
            )}
          </p>
        ) : (
          <ul className="eltis-mistake-list">
            {mistakes.map((item) => (
              <li key={item.id}>
                <span className="eltis-priority-chip">{item.partLabel}</span>
                <strong lang="en">{item.prompt}</strong>
                <p lang={getSupportLocale()}>
                  <PedagogicalText text={supportT(item.trapPt)} animated={false} maxHighlights={5} defaultTone="trap" />
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* LEVEL 5 PLAYBOOKS */}
      <ScrollReveal>
        <section className="eltis-card" aria-labelledby="eltis-playbooks-title">
        <div className="eltis-card-header">
          <div>
            <p className="eyebrow">{t(`PLAYBOOKS RUMO AO NÍVEL ${targetLevel}`)}</p>
            <h2 id="eltis-playbooks-title">{t("Regras de ouro para cada seção")}</h2>
          </div>
          <Sparkles size={20} className="eltis-accent-icon" aria-hidden="true" />
        </div>
        <div className="eltis-playbook-grid">
          {ELTIS_LEVEL5_STRATEGIES.map((book) => (
            <details key={book.id} className="eltis-playbook-item" open={book.id === "grammar-core"}>
              <summary>
                <span>{t(book.axisLabel)}</span>
                <strong>{t(book.title)}</strong>
              </summary>
              <p lang={getSupportLocale()} className="eltis-playbook-gap">
                <PedagogicalText text={supportT(book.gapSummary)} animated={false} maxHighlights={5} />
              </p>
              <div className="eltis-playbook-contrast">
                <div className="eltis-contrast-card is-avoid">
                  <span>
                    <XCircle size={14} aria-hidden="true" /> {t("Armadilha comum")}
                  </span>
                  <p lang={getSupportLocale()}>
                    <PedagogicalText text={supportT(book.avoidPt)} animated={false} maxHighlights={5} defaultTone="trap" />
                  </p>
                </div>
                <div className="eltis-contrast-card is-apply">
                  <span>
                    <CheckCircle2 size={14} aria-hidden="true" /> {t(`Pensamento Nível ${targetLevel}`)}
                  </span>
                  <p lang={getSupportLocale()}>
                    <PedagogicalText text={supportT(book.applyPt)} animated={false} maxHighlights={5} />
                  </p>
                </div>
              </div>
              <ul className="eltis-playbook-rules">
                {book.rules.map((rule) => (
                  <li key={rule} lang={getSupportLocale()}>
                    <PedagogicalText text={supportT(rule)} animated={false} maxHighlights={5} />
                  </li>
                ))}
              </ul>
              {onTrainAxis && (
                <div className="eltis-playbook-footer">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => onTrainAxis(book.axis)}
                  >
                    {t("Treinar")} {t(ELTIS_AXIS_META[book.axis].shortPt)} <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              )}
            </details>
          ))}
        </div>
      </section>
      </ScrollReveal>

      {/* CURATED SPARKY B1-C2 LESSONS */}
      <ScrollReveal>
        <section className="eltis-card" aria-labelledby="eltis-curated-title">
        <div className="eltis-card-header">
          <div>
            <p className="eyebrow">{t("AULAS DO SPARKY SELECIONADAS PARA VOCÊ")}</p>
            <h2 id="eltis-curated-title">
              {ELTIS_CURATED_SPARKY_LESSONS.length} {t("lições cirúrgicas do curso (B1–C2)")}
            </h2>
          </div>
          <GraduationCap size={20} className="eltis-accent-icon" aria-hidden="true" />
        </div>
        <p lang={getSupportLocale()} className="eltis-muted-note">
          {supportT(
            `Estas lições já existem na trilha do Sparky e atacam exatamente os tópicos gramaticais e inferenciais exigidos pelo ELTiS 2.0 Nível ${targetLevel}. Ao abrir uma, você continua dentro do Modo ELTiS.`,
          )}
        </p>

        <div className="eltis-curated-progress">
          <div className="eltis-curated-progress-top">
            <span>
              {t("Concluídas:")} <strong>{curatedDoneCount}/{ELTIS_CURATED_SPARKY_LESSONS.length}</strong>
            </span>
            <div className="eltis-filter-pills" role="group" aria-label={localizeAttribute("Filtrar lições por eixo")}>
              {(
                [
                  ["all", "Todas"],
                  ["grammar", "Gramática"],
                  ["inferential", "Inferencial"],
                  ["reading", "Leitura"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={lessonFilter === key}
                  onClick={() => setLessonFilter(key)}
                >
                  {t(label)}
                </button>
              ))}
            </div>
          </div>
          <progress
            value={curatedDoneCount}
            max={ELTIS_CURATED_SPARKY_LESSONS.length}
            aria-label={localizeAttribute("Progresso nas lições cirúrgicas")}
          />
        </div>

        <div className="eltis-curated-grid">
          {visibleCurated.map((link) => {
            const lesson = lessonById.get(link.lessonId);
            if (!lesson) return null;
            const done = Boolean(completedLessons[lesson.id]);
            return (
              <button
                key={lesson.id}
                type="button"
                className={done ? "eltis-curated-card is-done" : "eltis-curated-card"}
                onClick={() => onOpenSparkyLesson(lesson)}
              >
                <div className="eltis-curated-top">
                  <span className="eltis-priority-chip">
                    {lesson.level} · {t(ELTIS_AXIS_META[link.axis].shortPt)}
                  </span>
                  {done && (
                    <span className="eltis-done-pill">
                      <Check size={13} aria-hidden="true" /> {t("Concluída")}
                    </span>
                  )}
                </div>
                <strong>{t(lesson.title)}</strong>
                <p lang={getSupportLocale()}>{supportT(link.focusPt)}</p>
                <span className="eltis-curated-cta">
                  <BookOpenCheck size={15} aria-hidden="true" /> {t("Praticar lição")} <ArrowRight size={14} aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>
      </ScrollReveal>
    </div>
  );
}
