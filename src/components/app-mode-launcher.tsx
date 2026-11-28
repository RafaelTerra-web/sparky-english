"use client";

import Image from "next/image";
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
  const level5Pos = scorePct(704);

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
          <p className="eyebrow">{t("ESCOLHA SUA EXPERIÊNCIA INICIAL")}</p>
          <h1 id="mode-launcher-title">{t("Qual versão você quer abrir agora?")}</h1>
          <p>
            {t(
              "Seu acesso libera o Sparky padrão completo e o Intensivo ELTiS 2.0 focado em levar sua nota de 652 (Nível 3) para o Nível 5 (704–800), com Professor IA por voz.",
            )}
          </p>
        </section>

        <section className="mode-launcher-grid" aria-label={localizeAttribute("Modos disponíveis")}>
          {/* CARD 1: SPARKY TRADICIONAL */}
          <article className="mode-showcase-card mode-showcase-card--classic" data-mode-card="traditional">
            <div className="mode-showcase-header">
              <div>
                <span className="mode-pill mode-pill--classic">
                  <BookOpen size={13} aria-hidden="true" />
                  {t("APP PADRÃO")}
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
                <span className="mode-mini-url">sparky.app · Hoje</span>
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
                  <Mic size={12} /> Prática de voz
                </span>
                <span>
                  <Music size={12} /> Músicas & Loja
                </span>
              </div>
            </div>

            <div className="mode-showcase-body">
              <p>
                {t("Todas as")} {totalLessons}{" "}
                {t(
                  "lições guiadas do A1 ao C2, revisões espaçadas, músicas sincronizadas, aulas em inglês e personalização do mascote.",
                )}
              </p>
              <ul className="mode-showcase-bullets">
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>{t("Trilha completa com explicações em português e voz")}</span>
                </li>
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>{t("Moedas, loja de acessórios e ofensiva diária")}</span>
                </li>
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>{t("Músicas interativas e treino de verbos")}</span>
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
                  {t("RECOMENDADO · META NÍVEL 5")}
                </span>
                <h2>{t("Intensivo ELTiS 2.0")}</h2>
              </div>
              <span className="mode-score-badge">
                {projected.projectedOverall} → <strong>704+</strong>
              </span>
            </div>

            <div className="mode-preview-stage mode-preview-stage--eltis" aria-hidden="true">
              <div className="mode-mini-chrome">
                <span className="mode-mini-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="mode-mini-url">ELTiS 2.0 · AFS Intercultura</span>
                <span className="mode-mini-status-chip">Level {projected.projectedLevel}</span>
              </div>

              <div className="mode-mini-eltis-scale">
                <div className="mode-mini-scale-head">
                  <span>Projeção atual: <strong>{projected.projectedOverall}</strong></span>
                  <span>Meta Nível 5: <strong>704–800</strong></span>
                </div>
                <div className="mode-mini-scale-track">
                  <div className="mode-mini-scale-fill" style={{ width: `${currentScalePos}%` }} />
                  <span className="mode-mini-scale-target" style={{ left: `${level5Pos}%` }} title="Nível 5 (704)" />
                </div>
                <div className="mode-mini-scale-levels">
                  <span>N1</span>
                  <span>N2</span>
                  <span>N3 · 652</span>
                  <span>N4 · 670</span>
                  <span className="is-goal">N5 · 704★</span>
                </div>
              </div>

              <div className="mode-mini-axis-grid">
                {MINI_AXIS_ORDER.map((axis) => {
                  const val = projected.axes[axis].projected;
                  const isPriority = axis === "grammar" || axis === "inferential";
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
                  <Bot size={12} /> Professor IA (Voz)
                </span>
                <span>
                  <Headphones size={12} /> Listening 2x / 1x
                </span>
                <span>
                  <GraduationCap size={12} /> Simulado 50q
                </span>
                <span>
                  <Award size={12} /> Sessões Máx. ROI
                </span>
              </div>
            </div>

            <div className="mode-showcase-body">
              <p>
                {t(
                  "Treino cirúrgico de máximo rendimento para levar a Ana de 652 (Nível 3) ao Nível 5 (704–800), com Professor IA por voz e repetição espaçada.",
                )}
              </p>
              <ul className="mode-showcase-bullets">
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>{t("Sessões Otimizadas (ROI) + mapa de micro-habilidades e ritmo")}</span>
                </li>
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>{t("Professor ELTiS IA interativo com voz neural Gemini e microfone")}</span>
                </li>
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>{t("Simulado fiel (24 ou 50q), áudios 2x/1x e Caderno de Erros")}</span>
                </li>
              </ul>
              <button
                type="button"
                className="primary-button mode-enter-button"
                onClick={() => onChoose("eltis")}
              >
                {t("Entrar no Intensivo ELTiS Nível 5")}
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </article>
        </section>

        <footer className="mode-launcher-footer">
          <span className="mode-launcher-once-pill">
            <Sparkles size={15} aria-hidden="true" />
            {t("Escolha inicial única — alterável depois em Configurações")}
          </span>
          <p>
            {t(
              "Depois de escolher, o app abrirá direto no modo selecionado. Você poderá alternar entre o Intensivo ELTiS e o App Padrão a qualquer momento nas Configurações.",
            )}
          </p>
        </footer>
      </div>
    </main>
  );
}
