"use client";

import "@/app/eltis-mode.css";
import Image from "next/image";
import { useRef, useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  Check,
  Flame,
  GraduationCap,
  Headphones,
  LogOut,
  Mic,
  Music,
  Sparkles,
  Target,
} from "lucide-react";
import { t, localizeAttribute } from "@/lib/interface-language";
import type { Level } from "@/lib/curriculum";
import type { MascotId, PublicRewardState } from "@/lib/rewards-shared";
import { MascotFigure } from "./mascot-studio";
import { CoinIcon } from "./coin-icon";
import { eltisCoachBank } from "@/lib/eltis-coach-bank";
import { getProfessorPersona } from "@/lib/eltis-professor-persona";
import {
  computeProjectedProfile,
  ELTIS_AXIS_META,
  type ProjectedEltisProfile,
} from "@/lib/eltis-coach-state";
import type { EltisCoachState, EltisDiagnosticAxis } from "@/lib/eltis-coach-types";

export type AppModeLauncherProps = {
  userName: string;
  mascot: MascotId;
  equipped: PublicRewardState["equipped"];
  completedCount: number;
  totalLessons: number;
  level: Level;
  coins: number;
  streakCount: number;
  nextLessonTitle: string;
  eltisState: EltisCoachState;
  onChoose: (mode: "traditional" | "eltis") => void;
  onLogout: () => void;
  signingOut?: boolean;
};

const MINI_AXIS_ORDER: EltisDiagnosticAxis[] = [
  "grammar",
  "inferential",
  "reading",
  "vocabulary",
  "listening",
  "literal",
];

function scorePct(score: number) {
  return Math.max(8, Math.min(100, Math.round(((score - 500) / 300) * 100)));
}

export function AppModeLauncher({
  userName,
  mascot,
  equipped,
  completedCount,
  totalLessons,
  level,
  coins,
  streakCount,
  nextLessonTitle,
  eltisState,
  onChoose,
  onLogout,
  signingOut = false,
}: AppModeLauncherProps) {
  const projected: ProjectedEltisProfile = computeProjectedProfile(eltisState, eltisCoachBank);
  const currentScalePos = scorePct(projected.projectedOverall);
  const targetLevel = eltisState.baseline.targetLevel;
  const targetScore = eltisState.baseline.targetScore;
  const targetPos = scorePct(targetScore);
  const carouselRef = useRef<HTMLElement | null>(null);
  const [activeSlide, setActiveSlide] = useState<"eltis" | "traditional">("eltis");

  function selectSlide(mode: "eltis" | "traditional") {
    setActiveSlide(mode);
    const track = carouselRef.current;
    if (!track) return;
    const targetCard = track.querySelector<HTMLElement>(`[data-mode-card="${mode}"]`);
    if (targetCard) {
      targetCard.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }

  function handleCarouselScroll() {
    const track = carouselRef.current;
    if (!track || track.clientWidth === 0) return;
    const eltisCard = track.querySelector<HTMLElement>('[data-mode-card="eltis"]');
    const classicCard = track.querySelector<HTMLElement>('[data-mode-card="traditional"]');
    if (!eltisCard || !classicCard) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    const distEltis = Math.abs(eltisCard.offsetLeft + eltisCard.offsetWidth / 2 - center);
    const distClassic = Math.abs(classicCard.offsetLeft + classicCard.offsetWidth / 2 - center);
    setActiveSlide(distEltis <= distClassic ? "eltis" : "traditional");
  }

  return (
    <main className="mode-launcher" aria-labelledby="mode-launcher-title">
      <div className="mode-launcher-shell">
        <header className="mode-launcher-topbar">
          <div className="brand">
            <span className="brand-mark" style={{ overflow: "hidden" }}>
              <Image src="/icons/sparky-192-v2.png" alt="" width={44} height={44} unoptimized priority />
            </span>
            <span>
              {t("Sparky")}
              <span className="brand-english">{t("English")}</span>
            </span>
          </div>

          <div className="mode-launcher-user-bar">
            <span className="mode-launcher-greeting">
              <Sparkles size={15} aria-hidden="true" />
              {t("Olá,")} <strong>{userName}</strong>
            </span>
            <button
              type="button"
              className="text-button mode-launcher-logout"
              onClick={onLogout}
              disabled={signingOut}
            >
              <LogOut size={15} aria-hidden="true" />
              {t(signingOut ? "Saindo…" : "Sair da conta")}
            </button>
          </div>
        </header>

        <section className="mode-launcher-intro">
          <h1 id="mode-launcher-title">{t("Como você quer estudar agora?")}</h1>
        </section>

        {/* Smart Mobile Carousel Switcher (hidden on desktop) */}
        <div className="mode-carousel-controls">
          <div className="mode-carousel-tabs" role="tablist" aria-label={localizeAttribute("Alternar visualização dos modos")}>
            <button
              type="button"
              role="tab"
              aria-selected={activeSlide === "eltis"}
              className={activeSlide === "eltis" ? "is-active" : ""}
              onClick={() => selectSlide("eltis")}
            >
              <Target size={14} aria-hidden="true" />
              <span>{t("Intensivo ELTiS")}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSlide === "traditional"}
              className={activeSlide === "traditional" ? "is-active" : ""}
              onClick={() => selectSlide("traditional")}
            >
              <BookOpen size={14} aria-hidden="true" />
              <span>{t("App Padrão")}</span>
            </button>
          </div>
          <span className="mode-carousel-hint">{t("Deslize para comparar →")}</span>
        </div>

        <section
          ref={carouselRef}
          onScroll={handleCarouselScroll}
          className="mode-launcher-grid"
          aria-label={localizeAttribute("Modos disponíveis")}
        >
          {/* CARD 1: SPARKY TRADICIONAL */}
          <article className="mode-showcase-card mode-showcase-card--classic" data-mode-card="traditional">
            <div className="mode-showcase-header">
              <div>
                <span className="mode-pill mode-pill--classic">
                  <BookOpen size={13} aria-hidden="true" />
                  {t("CURSO COMPLETO")}
                </span>
                <h2>{t("Sparky Tradicional")}</h2>
              </div>
              <span className="mode-level-tag">{level}</span>
            </div>

            <div className="mode-preview-stage mode-preview-stage--classic" aria-hidden="true">
              <div className="mode-mini-chrome">
                <span className="mode-mini-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="mode-mini-url">Hoje · Trilha A1–C2</span>
                <span className="mode-mini-badges">
                  <span>
                    <CoinIcon size={13} />
                    {coins}
                  </span>
                  <span>
                    <Flame size={12} />
                    {streakCount}
                  </span>
                </span>
              </div>

              <div className="mode-mini-classic-hero">
                <div className="mode-mini-classic-copy">
                  <span className="mode-mini-kicker">PRÓXIMA LIÇÃO · {level}</span>
                  <strong>{nextLessonTitle}</strong>
                  <div className="mode-mini-meta-row">
                    <span>6 questões</span>
                    <span>2–4 min</span>
                  </div>
                  <span className="mode-mini-cta-pill">
                    Começar lição <ArrowRight size={12} />
                  </span>
                </div>
                <div className="mode-mini-mascot-wrap">
                  <MascotFigure mascot={mascot} equipped={equipped} size="small" decorative />
                </div>
              </div>

              <div className="mode-mini-feature-row">
                <span>
                  <BookOpen size={12} /> {completedCount}/{totalLessons} lições
                </span>
                <span>
                  <Mic size={12} /> Fala guiada
                </span>
                <span>
                  <Music size={12} /> Músicas & Loja
                </span>
              </div>
            </div>

            <div className="mode-showcase-body">
              <p>
                {t("Todas as")} {totalLessons}{" "}
                {t("lições do A1 ao C2 com explicações em português, músicas e mascote.")}
              </p>
              <ul className="mode-showcase-bullets">
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>{t("Curso completo com prática de fala e revisão")}</span>
                </li>
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>{t("Músicas com letra, moedas, loja e sequência diária")}</span>
                </li>
              </ul>
              <button
                type="button"
                className="secondary-button mode-enter-button"
                onClick={() => onChoose("traditional")}
              >
                {t("Entrar no App Padrão")}
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* CARD 2: INTENSIVO ELTiS 2.0 NÍVEL 5 */}
          <article className="mode-showcase-card mode-showcase-card--eltis" data-mode-card="eltis">
            <div className="mode-showcase-header">
              <div>
                <span className="mode-pill mode-pill--eltis">
                  <Target size={13} aria-hidden="true" />
                  {t(`PREPARAÇÃO · META NÍVEL ${eltisState.baseline.targetLevel}`)}
                </span>
                <h2>{t("Intensivo ELTiS 2.0")}</h2>
              </div>
              <span className="mode-score-badge">
                {projected.projectedOverall} → <strong>{eltisState.baseline.targetScore}+</strong>
              </span>
            </div>

            <div className="mode-preview-stage mode-preview-stage--eltis" aria-hidden="true">
              <div className="mode-mini-chrome">
                <span className="mode-mini-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="mode-mini-url">ELTiS 2.0 · Inglês Acadêmico</span>
                <span className="mode-mini-status-chip">Nível {projected.projectedLevel}</span>
              </div>

              <div className="mode-mini-eltis-scale">
                <div className="mode-mini-scale-head">
                  <span>Referência: <strong>{projected.projectedOverall}</strong></span>
                  <span>Meta Nível {eltisState.baseline.targetLevel}: <strong>{eltisState.baseline.targetScore}–800</strong></span>
                </div>
                <div className="mode-mini-scale-track">
                  <div className="mode-mini-scale-fill" style={{ width: `${currentScalePos}%` }} />
                  <span className="mode-mini-scale-target" style={{ left: `${targetPos}%` }} title={`Nível ${targetLevel} (${targetScore})`} />
                </div>
                <div className="mode-mini-scale-levels">
                  <span>N1</span>
                  <span>N2</span>
                  <span>N3 · 606</span>
                  <span className={targetLevel === 4 ? "is-goal" : undefined}>N4 · 670{targetLevel === 4 ? "★" : ""}</span>
                  <span className={targetLevel === 5 ? "is-goal" : undefined}>N5 · 704{targetLevel === 5 ? "★" : ""}</span>
                </div>
              </div>

              <div className="mode-mini-axis-grid">
                {MINI_AXIS_ORDER.map((axis) => {
                  const val = projected.axes[axis].projected;
                  const isPriority = projected.priorityAxes.slice(0, 2).includes(axis);
                  return (
                    <div key={axis} className={isPriority ? "mode-mini-axis is-priority" : "mode-mini-axis"}>
                      <div className="mode-mini-axis-top">
                        <span>{ELTIS_AXIS_META[axis].shortPt}</span>
                        <strong>{val}</strong>
                      </div>
                      <div className="mode-mini-axis-bar">
                        <span style={{ width: `${scorePct(val)}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mode-mini-feature-row">
                <span>
                  <Bot size={12} /> {getProfessorPersona(mascot).name}
                </span>
                <span>
                  <Headphones size={12} /> Áudios da prova
                </span>
                <span>
                  <GraduationCap size={12} /> Simulados fiéis
                </span>
                <span>
                  <Award size={12} /> Roteiro diário
                </span>
              </div>
            </div>

            <div className="mode-showcase-body">
              <p>
                {t(
                  "Preparação focada nas competências reais do ELTiS 2.0, com plano adaptativo e diagnóstico por habilidade.",
                )}
              </p>
              <ul className="mode-showcase-bullets">
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>
                    {t(
                      `Plano adaptativo priorizando ${ELTIS_AXIS_META[projected.priorityAxes[0]].shortPt} e ${ELTIS_AXIS_META[projected.priorityAxes[1]].shortPt}`,
                    )}
                  </span>
                </li>
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>{t(`${getProfessorPersona(mascot).name} por texto e voz que explica e abre o treino certo`)}</span>
                </li>
              </ul>
              <button
                type="button"
                className="primary-button mode-enter-button"
                onClick={() => onChoose("eltis")}
              >
                {t(`Entrar no Intensivo ELTiS Nível ${targetLevel}`)}
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </article>
        </section>

        <div className="mode-carousel-dots" aria-hidden="true">
          <span className={activeSlide === "eltis" ? "is-active" : ""} />
          <span className={activeSlide === "traditional" ? "is-active" : ""} />
        </div>
      </div>
    </main>
  );
}
