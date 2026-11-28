"use client";

import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Bot,
  Check,
  KeyRound,
  RotateCcw,
  Sparkles,
  Target,
  Volume2,
} from "lucide-react";
import { t, supportT, getSupportLocale, localizeAttribute } from "@/lib/interface-language";
import { ThemePreferenceControl } from "@/components/theme-preference";
import { lessons } from "@/lib/curriculum";
import {
  ANA_OFFICIAL_BASELINE,
  ELTIS_AXES,
  ELTIS_AXIS_META,
} from "@/lib/eltis-coach-state";
import type {
  EltisCoachState,
  EltisOfficialBaseline,
  EltisProfessorPrefs,
} from "@/lib/eltis-coach-types";
import type { ProfessorVoiceState } from "@/lib/eltis-professor-voice";

export function EltisSettingsView({
  userId,
  state,
  voice,
  onUpdateProfessorPrefs,
  onUpdateBaseline,
  onUpdateDailyGoal,
  onSwitchToTraditional,
  onOpenLauncherPreview,
}: {
  userId: string;
  state: EltisCoachState;
  voice: ProfessorVoiceState;
  onUpdateProfessorPrefs: (patch: Partial<EltisProfessorPrefs>) => void;
  onUpdateBaseline: (baseline: EltisOfficialBaseline) => void;
  onUpdateDailyGoal: (goal: number) => void;
  onSwitchToTraditional: () => void;
  onOpenLauncherPreview: () => void;
}) {
  const [draft, setDraft] = useState<EltisOfficialBaseline>(state.baseline);
  const [savedMsg, setSavedMsg] = useState("");

  function saveBaseline() {
    const clean = (n: number) => Math.max(500, Math.min(800, Math.round(Number(n) || 650)));
    onUpdateBaseline({
      ...draft,
      overall: clean(draft.overall),
      skills: {
        listening: clean(draft.skills.listening),
        reading: clean(draft.skills.reading),
        vocabulary: clean(draft.skills.vocabulary),
        grammar: clean(draft.skills.grammar),
        literal: clean(draft.skills.literal),
        inferential: clean(draft.skills.inferential),
      },
    });
    setSavedMsg("Boletim atualizado!");
    window.setTimeout(() => setSavedMsg(""), 2500);
  }

  return (
    <div className="eltis-settings-view">
      <header className="page-heading">
        <div>
          <p className="eyebrow">{t("PREFERÊNCIAS DO MODO")}</p>
          <h1>{t("Configurações do Intensivo ELTiS")}</h1>
        </div>
      </header>

      {/* 1. MODE SWITCHER */}
      <section className="eltis-card" aria-labelledby="eltis-mode-switch-heading">
        <div className="eltis-card-header">
          <div>
            <p className="eyebrow">{t("VERSÃO DO APLICATIVO")}</p>
            <h2 id="eltis-mode-switch-heading">{t("Alternar entre Intensivo ELTiS e App Padrão")}</h2>
          </div>
          <Target size={20} className="eltis-accent-icon" aria-hidden="true" />
        </div>
        <p lang={getSupportLocale()} className="eltis-muted-note">
          {supportT(
            `Sua escolha inicial fica salva automaticamente. Você pode trocar para o Sparky tradicional (${lessons.length} lições, músicas e loja) quando quiser sem perder nenhum avanço.`,
          )}
        </p>

        <div className="eltis-mode-switch-grid">
          <div className="eltis-mode-option is-active">
            <div>
              <span className="eltis-priority-chip">
                <Check size={13} aria-hidden="true" /> {t("ATIVO AGORA")}
              </span>
              <h3>{t("Intensivo ELTiS 2.0 (Nível 5)")}</h3>
              <p lang={getSupportLocale()}>
                {supportT("Treino de máximo rendimento (652 → 704+), simulados 24/50q e Professor IA.")}
              </p>
            </div>
          </div>

          <div className="eltis-mode-option">
            <div>
              <span className="eltis-diff-badge">{t("APP PADRÃO")}</span>
              <h3>
                {t("Sparky Tradicional")} ({lessons.length} {t("lições")})
              </h3>
              <p lang={getSupportLocale()}>
                {supportT("Curso completo A1–C2, prática de voz, músicas sincronizadas e mascotes.")}
              </p>
            </div>
            <button
              type="button"
              className="primary-button"
              onClick={onSwitchToTraditional}
            >
              <BookOpen size={17} aria-hidden="true" />
              {t("Mudar para o App Padrão")}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div>
          <button type="button" className="text-button" onClick={onOpenLauncherPreview}>
            <Sparkles size={15} aria-hidden="true" />
            {t("Rever os dois cards de apresentação")}
          </button>
        </div>
      </section>

      {/* 2. GEMINI AI PROFESSOR & VOICE */}
      <section className="eltis-card" aria-labelledby="eltis-prof-settings-heading">
        <div className="eltis-card-header">
          <div>
            <p className="eyebrow">{t("PROFESSOR INTERATIVO & VOZ NEURAL")}</p>
            <h2 id="eltis-prof-settings-heading">{t("Gemini API & Áudio do Professor")}</h2>
          </div>
          <span className="eltis-priority-chip">
            <Bot size={14} aria-hidden="true" />
            {voice.engine === "gemini"
              ? "Gemini Neural ativo"
              : voice.engine === "browser"
                ? "Fallback Web Speech"
                : "Gemini pronto"}
          </span>
        </div>

        <div className="eltis-prof-settings-grid">
          <div className="eltis-tier-group">
            <span>{t("Modelo de voz Gemini")}</span>
            <div className="eltis-tier-buttons">
              <button
                type="button"
                aria-pressed={state.professorPrefs.ttsTier === "expressive"}
                onClick={() => onUpdateProfessorPrefs({ ttsTier: "expressive" })}
              >
                <strong>Expressivo (Flash TTS)</strong>
                <small>{t("Entonação natural de tutor")}</small>
              </button>
              <button
                type="button"
                aria-pressed={state.professorPrefs.ttsTier === "fast"}
                onClick={() => onUpdateProfessorPrefs({ ttsTier: "fast" })}
              >
                <strong>Rápido (Flash-Lite)</strong>
                <small>{t("Menor latência nas respostas")}</small>
              </button>
            </div>
          </div>

          <label className="eltis-range-field">
            <span>
              <Volume2 size={15} aria-hidden="true" /> {t("Velocidade da voz do Professor")}:{" "}
              <strong>{state.professorPrefs.voiceRate.toFixed(2)}x</strong>
            </span>
            <input
              type="range"
              min={0.8}
              max={1.35}
              step={0.05}
              value={state.professorPrefs.voiceRate}
              onChange={(e) => onUpdateProfessorPrefs({ voiceRate: Number(e.target.value) })}
            />
          </label>

          <label className="settings-switch">
            <span>
              <strong>{t("Auto-Voz nas respostas")}</strong>
              <small>{t("O Professor lê automaticamente a explicação assim que responde")}</small>
            </span>
            <input
              type="checkbox"
              role="switch"
              checked={state.professorPrefs.autoSpeak}
              onChange={(e) => onUpdateProfessorPrefs({ autoSpeak: e.target.checked })}
            />
            <span className="settings-switch-track" aria-hidden="true" />
          </label>

          <label className="eltis-key-field">
            <span>
              <KeyRound size={15} aria-hidden="true" /> {t("Gemini API Key personalizada (opcional)")}
            </span>
            <input
              type="password"
              value={state.professorPrefs.customGeminiKey}
              onChange={(e) => onUpdateProfessorPrefs({ customGeminiKey: e.target.value })}
              placeholder={localizeAttribute("Deixe em branco para usar a chave do servidor")}
              autoComplete="off"
            />
            <small lang={getSupportLocale()}>
              {supportT(
                "A chave do ambiente já está conectada ao servidor. Preencha aqui apenas se quiser testar outra chave do AI Studio / Vertex.",
              )}
            </small>
          </label>
        </div>
      </section>

      {/* 3. APPEARANCE / PALETTE */}
      <section className="eltis-card">
        <ThemePreferenceControl userId={userId} />
      </section>

      {/* 4. DAILY GOAL & OFFICIAL BASELINE */}
      <section className="eltis-card" aria-labelledby="eltis-baseline-settings-title">
        <div className="eltis-card-header">
          <div>
            <p className="eyebrow">{t("META & BOLETIM OFICIAL")}</p>
            <h2 id="eltis-baseline-settings-title">{t("Meta diária e notas de referência")}</h2>
          </div>
          {savedMsg && <span className="eltis-done-pill">{t(savedMsg)}</span>}
        </div>

        <div className="eltis-daily-settings-row">
          <span>{t("Meta diária de questões:")}</span>
          <div className="eltis-goal-pills">
            {[10, 15, 25].map((goal) => (
              <button
                key={goal}
                type="button"
                aria-pressed={state.dailyGoalQuestions === goal}
                onClick={() => onUpdateDailyGoal(goal)}
              >
                {goal} {t("questões")}
              </button>
            ))}
          </div>
        </div>

        <div className="eltis-baseline-grid">
          <label>
            <span>Overall (500–800)</span>
            <input
              type="number"
              min={500}
              max={800}
              value={draft.overall}
              onChange={(e) => setDraft({ ...draft, overall: Number(e.target.value) })}
            />
          </label>
          {ELTIS_AXES.map((axis) => (
            <label key={axis}>
              <span>{ELTIS_AXIS_META[axis].labelEn}</span>
              <input
                type="number"
                min={500}
                max={800}
                value={draft.skills[axis]}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    skills: { ...draft.skills, [axis]: Number(e.target.value) },
                  })
                }
              />
            </label>
          ))}
        </div>

        <div className="eltis-baseline-actions">
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setDraft(ANA_OFFICIAL_BASELINE);
              onUpdateBaseline(ANA_OFFICIAL_BASELINE);
              setSavedMsg("Boletim restaurado!");
            }}
          >
            <RotateCcw size={15} aria-hidden="true" />
            {t("Restaurar boletim de 27/11/2026")}
          </button>
          <button type="button" className="primary-button" onClick={saveBaseline}>
            {t("Salvar boletim")}
          </button>
        </div>
      </section>
    </div>
  );
}
