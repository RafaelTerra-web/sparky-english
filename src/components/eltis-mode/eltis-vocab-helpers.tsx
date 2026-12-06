"use client";

import type { ReactNode } from "react";
import { AlertTriangle, BookOpen, CheckCircle2, Languages } from "lucide-react";
import { getSupportLocale, localizeAttribute, supportT, t, targetText } from "@/lib/interface-language";
import type { EltisCoachItem } from "@/lib/eltis-coach-types";

const BLANK_PATTERN = /_{2,}/g;

function splitOptionForBlanks(value: string | undefined, blankCount: number): string[] {
  if (!value) return [];
  if (blankCount <= 1) return [value];
  const parts = value.split(/\s*\/\s*/).map((p) => p.trim());
  return parts.length === blankCount ? parts : [value];
}

/**
 * Renders a question prompt containing `_____` with interactive blank-slot pills.
 * - Before checking: previews the selected choice live inside the sentence.
 * - After checking: highlights the correct word in green (and shows a wrong pick crossed out beside it).
 * - If the prompt has no `_____` blanks, returns plain `targetText(prompt)`.
 */
export function renderInteractiveBlankPrompt(
  prompt: string,
  options: {
    selected?: string;
    answer?: string;
    checked?: boolean;
  } = {},
): ReactNode {
  const matches = Array.from(prompt.matchAll(BLANK_PATTERN));
  if (matches.length === 0) {
    return targetText(prompt);
  }

  const { selected, answer, checked = false } = options;
  const blankCount = matches.length;
  const selectedParts = splitOptionForBlanks(selected, blankCount);
  const answerParts = splitOptionForBlanks(answer, blankCount);
  const isCorrect = checked && Boolean(selected) && selected === answer;

  const nodes: ReactNode[] = [];
  let cursor = 0;

  matches.forEach((match, idx) => {
    const start = match.index ?? 0;
    if (start > cursor) {
      nodes.push(<span key={`txt-${idx}`}>{targetText(prompt.slice(cursor, start))}</span>);
    }

    const pickedPart = selectedParts[idx] ?? (idx === 0 ? selectedParts[0] : undefined);
    const answerPart = answerParts[idx] ?? (idx === 0 ? answerParts[0] : undefined);

    if (checked && answerPart) {
      if (isCorrect) {
        nodes.push(
          <span key={`blank-${idx}`} className="eltis-blank-slot is-correct">
            {targetText(answerPart)}
          </span>,
        );
      } else {
        nodes.push(
          <span key={`blank-${idx}`} className="eltis-blank-slot-pair">
            {pickedPart && (
              <span className="eltis-blank-slot is-wrong" aria-label={localizeAttribute("Sua escolha")}>
                {targetText(pickedPart)}
              </span>
            )}
            <span className="eltis-blank-slot is-correct" aria-label={localizeAttribute("Resposta correta")}>
              {targetText(answerPart)}
            </span>
          </span>,
        );
      }
    } else if (pickedPart) {
      nodes.push(
        <span key={`blank-${idx}`} className="eltis-blank-slot is-filled">
          {targetText(pickedPart)}
        </span>,
      );
    } else {
      nodes.push(
        <span
          key={`blank-${idx}`}
          className="eltis-blank-slot is-empty"
          aria-label={localizeAttribute("Espaço para completar")}
        >
          ________
        </span>,
      );
    }

    cursor = start + match[0].length;
  });

  if (cursor < prompt.length) {
    nodes.push(<span key="txt-end">{targetText(prompt.slice(cursor))}</span>);
  }

  return nodes;
}

/**
 * Displays Portuguese word-by-word translations for options & key sentence words,
 * plus highlighted confusing-pair contrasts (e.g. `lend = emprestar × borrow = pedir emprestado`).
 */
export function EltisVocabGlossaryCard({
  item,
  selected,
  compact = false,
}: {
  item: EltisCoachItem;
  selected?: string;
  compact?: boolean;
}) {
  const gloss = item.wordGlossPt;
  const pairs = item.confusingPairsPt;
  const hasGloss = Boolean(gloss && Object.keys(gloss).length > 0);
  const hasPairs = Boolean(pairs && pairs.length > 0);

  if (!hasGloss && !hasPairs) return null;

  const optionSet = new Set(item.options);
  const optionEntries = hasGloss
    ? item.options
        .filter((opt) => Boolean(gloss?.[opt]?.trim()))
        .map((opt) => ({ word: opt, meaning: gloss![opt]! }))
    : [];
  const contextEntries = hasGloss
    ? Object.entries(gloss!).filter(([word, meaning]) => !optionSet.has(word) && Boolean(meaning?.trim()))
    : [];

  return (
    <section
      className={
        compact
          ? "eltis-vocab-glossary-card is-compact"
          : "eltis-more-info-card eltis-vocab-glossary-card"
      }
      aria-label={localizeAttribute("Vocabulário e tradução das palavras")}
    >
      <h3 className="eltis-more-info-heading">
        <Languages size={15} aria-hidden="true" />
        <span>{t("Vocabulário & Tradução da Questão")}</span>
      </h3>

      {optionEntries.length > 0 && (
        <div className="eltis-vocab-gloss-group">
          <strong className="eltis-vocab-gloss-label" lang={getSupportLocale()}>
            <BookOpen size={13} aria-hidden="true" /> {supportT("Significado das opções:")}
          </strong>
          <ul className="eltis-vocab-gloss-list">
            {optionEntries.map(({ word, meaning }) => {
              const isAnswer = word === item.answer;
              const isPickedWrong = Boolean(selected) && word === selected && !isAnswer;
              return (
                <li
                  key={word}
                  className={[
                    "eltis-vocab-gloss-chip",
                    isAnswer ? "is-answer" : "",
                    isPickedWrong ? "is-picked-wrong" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <strong lang="en">
                    {isAnswer && <CheckCircle2 size={13} aria-hidden="true" />}
                    {targetText(word)}
                  </strong>
                  <span className="eltis-vocab-gloss-eq" aria-hidden="true">=</span>
                  <span lang={getSupportLocale()}>{supportT(meaning)}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {contextEntries.length > 0 && (
        <div className="eltis-vocab-gloss-group">
          <strong className="eltis-vocab-gloss-label" lang={getSupportLocale()}>
            {supportT("Palavras-chave da frase / texto:")}
          </strong>
          <ul className="eltis-vocab-gloss-list">
            {contextEntries.map(([word, meaning]) => (
              <li key={word} className="eltis-vocab-gloss-chip">
                <strong lang="en">{targetText(word)}</strong>
                <span className="eltis-vocab-gloss-eq" aria-hidden="true">=</span>
                <span lang={getSupportLocale()}>{supportT(meaning)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {hasPairs && (
        <div className="eltis-confusing-pairs-wrap">
          {pairs!.map((pair) => (
            <div key={`${pair.leftEn}-${pair.rightEn}`} className="eltis-confusing-pair-box">
              <div className="eltis-confusing-pair-head">
                <AlertTriangle size={14} aria-hidden="true" />
                <span lang={getSupportLocale()}>{supportT("Par confundível (atenção!)")}</span>
              </div>
              <div className="eltis-confusing-pair-formula">
                <span>
                  <strong lang="en">{targetText(pair.leftEn)}</strong> ={" "}
                  <span lang={getSupportLocale()}>{supportT(pair.leftPt)}</span>
                </span>
                <span className="eltis-confusing-pair-vs" aria-hidden="true">×</span>
                <span>
                  <strong lang="en">{targetText(pair.rightEn)}</strong> ={" "}
                  <span lang={getSupportLocale()}>{supportT(pair.rightPt)}</span>
                </span>
              </div>
              <p className="eltis-confusing-pair-tip" lang={getSupportLocale()}>
                {supportT(pair.tipPt)}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
