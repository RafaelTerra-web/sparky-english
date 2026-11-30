"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Award,
  Bot,
  CheckCircle2,
  Clock3,
  FileCheck2,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Volume2,
  X,
  XCircle,
} from "lucide-react";
import { t, supportT, targetText, getSupportLocale, localizeAttribute } from "@/lib/interface-language";
import type { Lesson, Level } from "@/lib/curriculum";
import type { MascotId } from "@/lib/rewards-shared";
import { getProfessorPersona } from "@/lib/eltis-professor-persona";
import { eltisCoachBank } from "@/lib/eltis-coach-bank";
import {
  bandForScore,
  buildExamReport,
  ELTIS_AXES,
  ELTIS_AXIS_META,
  orderEltisOptions,
  selectExamBlueprint,
} from "@/lib/eltis-coach-state";
import type {
  EltisActiveExam,
  EltisCoachState,
  EltisDiagnosticAxis,
  EltisExamMode,
  EltisExamRecord,
} from "@/lib/eltis-coach-types";
import {
  playEltisStimulus,
  speakQuestionReadAloud,
  type EltisAudioController,
  type EltisAudioStatus,
} from "@/lib/eltis-coach-audio";
import { EltisSimulator } from "@/components/eltis-simulator";
import { PedagogicalText } from "@/components/eltis-mode/pedagogical-text";

const itemById = new Map(eltisCoachBank.map((item) => [item.id, item]));

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function EltisExamCenter({
  userId,
  mascot,
  level,
  completed,
  state,
  onSaveActiveExam,
  onCompleteExam,
  onExamActiveChange,
  onTrainAxis,
  onAskProfessor,
  onOpenSparkyLesson,
}: {
  userId: string;
  mascot: MascotId;
  level: Level;
  completed: Record<string, string>;
  state: EltisCoachState;
  onSaveActiveExam: (exam: EltisActiveExam | null) => void;
  onCompleteExam: (record: EltisExamRecord) => void;
  onExamActiveChange: (active: boolean) => void;
  onTrainAxis: (axis: EltisDiagnosticAxis) => void;
  onAskProfessor: (prompt: string) => void;
  onOpenSparkyLesson: (lesson: Lesson) => void;
}) {
  const persona = getProfessorPersona(mascot);
  const [sealedMode, setSealedMode] = useState(false);
  const [viewReport, setViewReport] = useState<EltisExamRecord | null>(null);
  const [reviewFilter, setReviewFilter] = useState<"all" | "wrong" | "listening" | "reading">("all");
  const [confirmAbandon, setConfirmAbandon] = useState(false);
  const [selected, setSelected] = useState<string>(() => {
    if (!state.activeExam) return "";
    const curId = state.activeExam.itemIds[state.activeExam.index];
    return curId ? state.activeExam.answers[curId] ?? "" : "";
  });
  const [elapsed, setElapsed] = useState<number>(() => state.activeExam?.elapsedSec ?? 0);
  const [audioStatus, setAudioStatus] = useState<EltisAudioStatus>("idle");
  const [audioError, setAudioError] = useState("");
  const [readAloudPlaying, setReadAloudPlaying] = useState(false);

  const audioCtrl = useRef<EltisAudioController | null>(null);
  const stopReadAloud = useRef<(() => void) | null>(null);

  const active = state.activeExam;
  const activeItem = active ? itemById.get(active.itemIds[active.index]) : undefined;

  useEffect(() => {
    onExamActiveChange(Boolean(active));
    return () => onExamActiveChange(false);
  }, [active, onExamActiveChange]);

  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [active]);

  useEffect(() => {
    if (!active || viewReport || sealedMode) return;
    if (!activeItem) return;
    const options = orderEltisOptions(activeItem, active.index, active.id);
    const elim = active.eliminated[activeItem.id] ?? [];
    const onKeyDown = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (event.key === "Enter" && selected) {
        event.preventDefault();
        stopAllAudio();
        const nextAnswers = { ...active.answers, [activeItem.id]: selected };
        const updated: EltisActiveExam = { ...active, answers: nextAnswers, elapsedSec: elapsed };
        if (active.index + 1 >= active.itemIds.length) {
          const record = buildExamReport(eltisCoachBank, updated, elapsed);
          onCompleteExam(record);
          setViewReport(record);
          setSelected("");
        } else {
          onSaveActiveExam({ ...updated, index: active.index + 1 });
          setSelected("");
          setConfirmAbandon(false);
          setAudioError("");
        }
        return;
      }
      const idxMap: Record<string, number> = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
      const pos = idxMap[event.key.toLowerCase()];
      if (pos !== undefined) {
        const opt = options[pos];
        if (opt && !elim.includes(opt)) {
          event.preventDefault();
          setSelected(opt);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, activeItem, viewReport, sealedMode, selected, elapsed]);

  useEffect(() => {
    return () => {
      audioCtrl.current?.stop();
      stopReadAloud.current?.();
    };
  }, []);

  function stopAllAudio() {
    audioCtrl.current?.stop();
    audioCtrl.current = null;
    stopReadAloud.current?.();
    stopReadAloud.current = null;
    setAudioStatus("idle");
    setReadAloudPlaying(false);
  }

  function startNewExam(mode: EltisExamMode) {
    stopAllAudio();
    setViewReport(null);
    setConfirmAbandon(false);
    const items = selectExamBlueprint(eltisCoachBank, mode);
    const fresh: EltisActiveExam = {
      id: `exam-${Date.now()}`,
      mode,
      itemIds: items.map((item) => item.id),
      index: 0,
      answers: {},
      eliminated: {},
      playCounts: {},
      startedAt: Date.now(),
      elapsedSec: 0,
    };
    setElapsed(0);
    setSelected("");
    setAudioError("");
    onSaveActiveExam(fresh);
  }

  function abandonExam() {
    stopAllAudio();
    onSaveActiveExam(null);
    setSelected("");
    setAudioError("");
  }

  if (sealedMode) {
    return (
      <div className="eltis-sealed-wrapper">
        <button type="button" className="text-button" onClick={() => setSealedMode(false)}>
          ← {t("Voltar à Central de Simulados ELTiS 2.0")}
        </button>
        <EltisSimulator
          userId={userId}
          mascot={mascot}
          level={level}
          completed={completed}
          onOpen={onOpenSparkyLesson}
        />
      </div>
    );
  }

  if (viewReport) {
    const band = bandForScore(viewReport.estimatedScore);
    const delta = viewReport.estimatedScore - state.baseline.overall;
    const weakest = [...ELTIS_AXES].sort((a, b) => viewReport.axisScores[a] - viewReport.axisScores[b])[0];

    return (
      <section className="eltis-report-card" aria-labelledby="eltis-report-heading">
        <header className="eltis-report-header">
          <div>
            <p className="eyebrow">{t("BOLETIM SIMULADO ELTiS 2.0")}</p>
            <h1 id="eltis-report-heading">{t(band.labelPt)}</h1>
            <small>
              {viewReport.mode === "full-50" ? t("Simulado Completo (50q)") : t("Simulado Rápido (24q)")} ·{" "}
              {formatDuration(viewReport.durationSec)}
            </small>
          </div>
          <div className="eltis-report-overall">
            <span>{t("Pontuação Estimada")}</span>
            <strong>{viewReport.estimatedScore}</strong>
            <small>
              {viewReport.correct}/{viewReport.total} ({viewReport.percent}%) ·{" "}
              {delta >= 0 ? `+${delta} pts vs 652` : `${delta} pts vs 652`}
            </small>
          </div>
        </header>

        <div className="eltis-report-scale">
          <div className="eltis-report-scale-row">
            <span>500</span>
            <span>570 (N2)</span>
            <span>606 (N3)</span>
            <span>670 (N4)</span>
            <strong>704–800 (N5)</strong>
          </div>
          <div className="eltis-scale-track">
            <div
              className="eltis-scale-fill"
              style={{
                width: `${Math.max(4, Math.min(100, Math.round(((viewReport.estimatedScore - 500) / 300) * 100)))}%`,
              }}
            />
            <span className="eltis-scale-marker is-l4" style={{ left: `${Math.round((170 / 300) * 100)}%` }} />
            <span className="eltis-scale-marker is-l5" style={{ left: `${Math.round((204 / 300) * 100)}%` }} />
          </div>
        </div>

        <p lang={getSupportLocale()} className="eltis-disclaimer-box">
          {supportT(
            "Nota transparente: esta pontuação (500–800) é uma estimativa interna de treino do Sparky baseada na dificuldade e precisão deste simulado, não uma nota oficial da Ballard & Tighe.",
          )}
        </p>

        <div className="eltis-report-axes">
          <h2>{t("Perfil Diagnóstico por Habilidade")}</h2>
          <div className="eltis-report-axis-grid">
            {ELTIS_AXES.map((axis) => {
              const score = viewReport.axisScores[axis];
              const pct = Math.max(4, Math.min(100, Math.round(((score - 500) / 300) * 100)));
              return (
                <article key={axis} className="eltis-report-axis-item">
                  <div className="eltis-report-axis-top">
                    <span>{t(ELTIS_AXIS_META[axis].labelPt)}</span>
                    <strong>{score}</strong>
                  </div>
                  <div className="eltis-axis-bar-track">
                    <div className="eltis-axis-bar-fill" style={{ width: `${pct}%` }} />
                    <span className="eltis-axis-ref is-l5" style={{ left: `${Math.round((204 / 300) * 100)}%` }} />
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="eltis-report-actions">
          <button type="button" className="secondary-button" onClick={() => setViewReport(null)}>
            {t("Voltar aos simulados")}
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() =>
              onAskProfessor(
                `Terminei o simulado com ${viewReport.estimatedScore} pontos (Nível ${viewReport.estimatedLevel}, ${viewReport.correct}/${viewReport.total}). Meu menor eixo foi ${ELTIS_AXIS_META[weakest].labelPt} (${viewReport.axisScores[weakest]}). Como chego ao Nível 5?`,
              )
            }
          >
            <Bot size={16} aria-hidden="true" /> {t(`Analisar boletim com ${persona.name}`)}
          </button>
          <button type="button" className="primary-button" onClick={() => onTrainAxis(weakest)}>
            {t("Treinar ponto mais fraco:")} {t(ELTIS_AXIS_META[weakest].shortPt)}{" "}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>

        <details className="eltis-review-details" open>
          <summary>
            {t("Revisão questão a questão")} ({viewReport.correct}/{viewReport.total})
          </summary>
          <div className="eltis-filter-pills" role="group" aria-label={localizeAttribute("Filtrar revisão do simulado")}>
            {(
              [
                ["all", `Todas (${viewReport.answers.length})`],
                ["wrong", `Só erradas (${viewReport.answers.filter((a) => !a.correct).length})`],
                ["listening", "Listening"],
                ["reading", "Reading"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={reviewFilter === key}
                onClick={() => setReviewFilter(key)}
              >
                {t(label)}
              </button>
            ))}
          </div>
          <div className="eltis-review-list">
            {viewReport.answers.map((ans, idx) => {
              const item = itemById.get(ans.itemId);
              if (!item) return null;
              if (reviewFilter === "wrong" && ans.correct) return null;
              if (reviewFilter === "listening" && item.section !== "Listening") return null;
              if (reviewFilter === "reading" && item.section !== "Reading") return null;
              return (
                <article key={item.id} className={ans.correct ? "eltis-review-item is-correct" : "eltis-review-item is-wrong"}>
                  <header>
                    <span>
                      #{idx + 1} · {item.partLabel} · {item.microSkill}
                    </span>
                    {ans.correct ? (
                      <strong className="is-right">
                        <CheckCircle2 size={16} aria-hidden="true" /> {t("Acertou")}
                      </strong>
                    ) : (
                      <strong className="is-bad">
                        <XCircle size={16} aria-hidden="true" /> {t("Errou")}
                      </strong>
                    )}
                  </header>
                  <p lang="en" className="eltis-review-prompt">
                    {targetText(item.prompt)}
                  </p>
                  <div className="eltis-review-choices">
                    <span>
                      {t("Sua resposta:")} <strong lang="en">{targetText(ans.selected || "—")}</strong>
                    </span>
                    {!ans.correct && (
                      <span>
                        {t("Correta:")} <strong lang="en">{targetText(item.answer)}</strong>
                      </span>
                    )}
                  </div>
                  <p lang={getSupportLocale()} className="eltis-review-exp">
                    <PedagogicalText text={supportT(item.explanationPt)} animated={false} />
                  </p>
                  {!ans.correct && (
                    <>
                      <p lang={getSupportLocale()} className="eltis-review-trap">
                        <strong>{t("Armadilha:")}</strong>{" "}
                        <PedagogicalText text={supportT(item.trapPt)} animated={false} defaultTone="trap" />
                      </p>
                      <div className="eltis-feedback-evidence">
                        <span>{t("Pista-chave:")}</span>
                        <code lang="en">{targetText(item.evidenceCue)}</code>
                      </div>
                      <div>
                        <button
                          type="button"
                          className="text-button"
                          onClick={() =>
                            onAskProfessor(
                              `No simulado eu errei a questão "${item.prompt}" (${item.microSkill}). Marquei "${ans.selected}" e a correta era "${item.answer}". Me explica a armadilha?`,
                            )
                          }
                        >
                          <Bot size={14} aria-hidden="true" /> {t(`Discutir erro com ${persona.name}`)}
                        </button>
                      </div>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        </details>
      </section>
    );
  }

  if (active) {
    const item = activeItem;
    if (!item) {
      return (
        <section className="eltis-card">
          <p>{t("Não foi possível carregar esta questão.")}</p>
          <button type="button" className="primary-button" onClick={abandonExam}>
            {t("Reiniciar simulado")}
          </button>
        </section>
      );
    }
    const options = orderEltisOptions(item, active.index, active.id);

    const maxPlays = item.maxPlays ?? (item.part === "directions" || item.part === "math" ? 2 : 1);
    const playsUsed = active.playCounts[item.id] ?? 0;
    const itemEliminated = active.eliminated[item.id] ?? [];
    const hasPassage = Boolean(item.passage || item.dataTable);

    function handleExamPlay() {
      setAudioError("");
      if (audioStatus === "paused" && audioCtrl.current) {
        audioCtrl.current.resume();
        return;
      }
      if (audioStatus === "playing") {
        audioCtrl.current?.pause();
        return;
      }
      if (playsUsed >= maxPlays) return;

      stopReadAloud.current?.();
      setReadAloudPlaying(false);

      const nextCounts = { ...active!.playCounts, [item!.id]: playsUsed + 1 };
      onSaveActiveExam({ ...active!, playCounts: nextCounts, elapsedSec: elapsed });

      audioCtrl.current = playEltisStimulus(item!, {
        mascot,
        rate: 1,
        onStatus: setAudioStatus,
        onError: setAudioError,
      });
    }

    function handleExamReadAloud() {
      if (readAloudPlaying) {
        stopReadAloud.current?.();
        setReadAloudPlaying(false);
        return;
      }
      audioCtrl.current?.stop();
      setAudioStatus("idle");
      stopReadAloud.current = speakQuestionReadAloud(item!.prompt, options, setReadAloudPlaying);
    }

    function toggleEliminate(option: string) {
      const next = itemEliminated.includes(option)
        ? itemEliminated.filter((o) => o !== option)
        : [...itemEliminated, option];
      onSaveActiveExam({
        ...active!,
        eliminated: { ...active!.eliminated, [item!.id]: next },
        elapsedSec: elapsed,
      });
      if (selected === option) setSelected("");
    }

    function confirmAndNext() {
      if (!selected) return;
      stopAllAudio();
      const nextAnswers = { ...active!.answers, [item!.id]: selected };
      const updated: EltisActiveExam = {
        ...active!,
        answers: nextAnswers,
        elapsedSec: elapsed,
      };

      if (active!.index + 1 >= active!.itemIds.length) {
        const record = buildExamReport(eltisCoachBank, updated, elapsed);
        onCompleteExam(record);
        setViewReport(record);
        setSelected("");
        return;
      }

      onSaveActiveExam({
        ...updated,
        index: active!.index + 1,
      });
      setSelected("");
      setAudioError("");
    }

    return (
      <section className="eltis-exam-runner" aria-labelledby="exam-question-heading">
        <header className="eltis-exam-topbar">
          <div>
            <span className="eltis-part-badge">{item.partLabel}</span>
            <small>{t("Modo Prova Real · sem dicionário ou dicas")}</small>
          </div>
          <div className="eltis-exam-status">
            <span className="eltis-timer-pill" title={localizeAttribute("Tempo decorrido")}>
              <Clock3 size={14} aria-hidden="true" /> {formatDuration(elapsed)}
            </span>
            <span className="eltis-counter">
              {t("Questão")} {active.index + 1} {t("de")} {active.itemIds.length}
            </span>
          </div>
        </header>

        <progress
          value={active.index + 1}
          max={active.itemIds.length}
          aria-label={localizeAttribute("Progresso do simulado")}
        />

        <div
          key={item.id}
          className={hasPassage ? "eltis-split-layout eltis-question-stage" : "eltis-single-layout eltis-question-stage"}
        >
          {hasPassage && (
            <article className="eltis-passage-pane">
              {item.passageSubject && <span className="eyebrow">{item.passageSubject}</span>}
              {item.passageTitle && <h2 lang="en">{targetText(item.passageTitle)}</h2>}
              {item.passage && (
                <div className="eltis-passage-text" lang="en">
                  {targetText(item.passage)}
                </div>
              )}
              {item.dataTable && (
                <div className="eltis-table-wrap">
                  <table className="eltis-data-table" lang="en">
                    <caption>{targetText(item.dataTable.caption)}</caption>
                    <thead>
                      <tr>
                        {item.dataTable.headers.map((h) => (
                          <th key={h} scope="col">
                            {targetText(h)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {item.dataTable.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx}>{targetText(cell)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </article>
          )}

          <div className="eltis-question-pane">
            {item.section === "Listening" && (
              <div className="eltis-audio-box">
                <div className="eltis-audio-main">
                  <Headphones size={22} aria-hidden="true" />
                  <div>
                    <strong>{item.speakerLabel || "Classroom Audio"}</strong>
                    <small>
                      {playsUsed}/{maxPlays} {t("reproduções usadas")} ·{" "}
                      {maxPlays === 2 ? t("Parte curta: até 2x") : t("Áudio longo: 1x")}
                      <span className="eltis-audio-pips" aria-hidden="true">
                        {Array.from({ length: maxPlays }).map((_, pIdx) => (
                          <i key={pIdx} className={pIdx < maxPlays - playsUsed ? "is-left" : "is-used"} />
                        ))}
                      </span>
                    </small>
                  </div>
                  <button
                    type="button"
                    className="primary-button"
                    disabled={audioStatus !== "playing" && audioStatus !== "paused" && playsUsed >= maxPlays}
                    onClick={handleExamPlay}
                  >
                    {audioStatus === "playing" ? (
                      <>
                        <Pause size={16} aria-hidden="true" /> {t("Pausar")}
                      </>
                    ) : audioStatus === "paused" ? (
                      <>
                        <Play size={16} aria-hidden="true" /> {t("Retomar")}
                      </>
                    ) : (
                      <>
                        <Play size={16} aria-hidden="true" /> {playsUsed > 0 ? t("Ouvir 2ª vez") : t("Ouvir")}
                      </>
                    )}
                  </button>
                </div>
                {audioError && (
                  <p role="alert" className="eltis-inline-alert">
                    {supportT(audioError)}
                  </p>
                )}
              </div>
            )}

            <div className="eltis-prompt-row">
              <h2 id="exam-question-heading" lang="en">
                {targetText(item.prompt)}
              </h2>
              <button
                type="button"
                className="secondary-button eltis-read-aloud-btn"
                onClick={handleExamReadAloud}
                title={localizeAttribute("Recurso oficial do ELTiS: ouvir pergunta e alternativas")}
              >
                <Volume2 size={16} aria-hidden="true" />
                <span>{t(readAloudPlaying ? "Parar leitura" : "Ouvir pergunta")}</span>
              </button>
            </div>

            <div className="eltis-options-list" role="radiogroup" aria-labelledby="exam-question-heading">
              {options.map((option, oIdx) => {
                const letter = String.fromCharCode(65 + oIdx);
                const isElim = itemEliminated.includes(option);
                const isSelected = selected === option;
                return (
                  <div
                    key={option}
                    className={[
                      "eltis-option-row",
                      isSelected ? "is-selected" : "",
                      isElim ? "is-eliminated" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <label className="eltis-option-label">
                      <input
                        type="radio"
                        name="eltis-exam-option"
                        value={option}
                        checked={isSelected}
                        disabled={isElim}
                        onChange={() => setSelected(option)}
                      />
                      <span className="eltis-option-letter">{letter}</span>
                      <span className="eltis-option-text" lang="en">
                        {targetText(option)}
                      </span>
                    </label>
                    <button
                      type="button"
                      className="eltis-eliminate-btn"
                      aria-pressed={isElim}
                      aria-label={localizeAttribute(`Riscar alternativa ${letter}`)}
                      onClick={() => toggleEliminate(option)}
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>

            <footer className="eltis-runner-footer">
              {confirmAbandon ? (
                <div className="eltis-confirm-abandon">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => {
                      setConfirmAbandon(false);
                      abandonExam();
                    }}
                  >
                    {t("Confirmar encerramento")}
                  </button>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => setConfirmAbandon(false)}
                  >
                    {t("Continuar prova")}
                  </button>
                </div>
              ) : (
                <button type="button" className="text-button" onClick={() => setConfirmAbandon(true)}>
                  <RotateCcw size={15} aria-hidden="true" /> {t("Encerrar tentativa")}
                </button>
              )}
              <button
                type="button"
                className="primary-button"
                disabled={!selected}
                onClick={() => {
                  setConfirmAbandon(false);
                  confirmAndNext();
                }}
              >
                {active.index + 1 >= active.itemIds.length
                  ? t("Finalizar e ver boletim")
                  : t("Confirmar e continuar")}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </footer>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="eltis-exam-hub">
      <header className="page-heading">
        <div>
          <p className="eyebrow">{t("SIMULADO FIEL AO ELTiS 2.0")}</p>
          <h1>{t("Central de Simulados")}</h1>
        </div>
      </header>
      <p lang={getSupportLocale()} className="eltis-muted-note">
        {supportT(
          "Regras autênticas da prova: instruções curtas e matemática tocam até 2x; diálogos e palestras tocam apenas 1x. Você pode ouvir a pergunta/alternativas em voz alta e riscar distratores.",
        )}
      </p>

      <div className="eltis-exam-options">
        <article className="eltis-exam-option-card is-recommended">
          <span className="eltis-priority-chip">{t("ESTRUTURA COMPLETA")}</span>
          <h2>{t("Simulado Completo ELTiS 2.0")}</h2>
          <p lang={getSupportLocale()}>
            {supportT("50 questões operacionais (24 Listening + 26 Reading) com tabela de Ciências, textos acadêmicos e boletim completo.")}
          </p>
          <div className="eltis-exam-facts">
            <span><strong>50</strong> {t("questões")}</span>
            <span><strong>2x / 1x</strong> {t("áudio")}</span>
            <span><strong>~55 min</strong></span>
          </div>
          <button type="button" className="primary-button" onClick={() => startNewExam("full-50")}>
            <FileCheck2 size={17} aria-hidden="true" /> {t("Iniciar simulado de 50 questões")}
          </button>
        </article>

        <article className="eltis-exam-option-card">
          <span className="eltis-priority-chip">{t("CHECK-UP RÁPIDO")}</span>
          <h2>{t("Simulado Diagnóstico (24q)")}</h2>
          <p lang={getSupportLocale()}>
            {supportT("12 Listening + 12 Reading cobrindo todos os 6 eixos e partes da prova em metade do tempo.")}
          </p>
          <div className="eltis-exam-facts">
            <span><strong>24</strong> {t("questões")}</span>
            <span><strong>6</strong> {t("eixos")}</span>
            <span><strong>~25 min</strong></span>
          </div>
          <button type="button" className="secondary-button" onClick={() => startNewExam("sprint-24")}>
            {t("Iniciar simulado de 24 questões")}
          </button>
        </article>

        <article className="eltis-exam-option-card">
          <span className="eltis-priority-chip">
            <ShieldCheck size={13} aria-hidden="true" /> {t("SERVIDOR SPARKY")}
          </span>
          <h2>{t("Simulado Selado com Áudio de Estúdio")}</h2>
          <p lang={getSupportLocale()}>
            {supportT("O simulado original do Sparky com 24 questões e gravações dedicadas de estúdio.")}
          </p>
          <div className="eltis-exam-facts">
            <span><strong>24</strong> {t("questões")}</span>
            <span><strong>MP3</strong> {t("estúdio")}</span>
            <span><strong>~30 min</strong></span>
          </div>
          <button type="button" className="secondary-button" onClick={() => setSealedMode(true)}>
            {t("Abrir simulado selado")}
          </button>
        </article>
      </div>

      {state.examHistory.length > 0 && (
        <section className="eltis-card eltis-history-card" aria-labelledby="eltis-history-title">
          <h2 id="eltis-history-title">{t("Histórico de Simulados")}</h2>
          <div className="eltis-history-list">
            {[...state.examHistory].reverse().map((rec) => (
              <article key={rec.id} className="eltis-history-row">
                <div>
                  <strong>
                    {rec.estimatedScore} pts · Level {rec.estimatedLevel}
                  </strong>
                  <small>
                    {rec.correct}/{rec.total} ({rec.percent}%) · {formatDuration(rec.durationSec)} ·{" "}
                    {new Date(rec.completedAt).toLocaleDateString("pt-BR")}
                  </small>
                </div>
                <button type="button" className="secondary-button" onClick={() => setViewReport(rec)}>
                  <Award size={15} aria-hidden="true" /> {t("Ver boletim")}
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
