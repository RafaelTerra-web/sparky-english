"use client";

import { useState } from "react";
import { Lightbulb, ChevronDown, ChevronUp } from "lucide-react";
import { getSupportLocale, supportT, targetText, t } from "@/lib/interface-language";
import type { EltisCoachItem } from "@/lib/eltis-coach-types";
import { getRemediationCardForItem } from "@/lib/eltis-remediation";

export function EltisMicroRemediationCard({ item }: { item: EltisCoachItem }) {
  const [showCheck, setShowCheck] = useState(false);
  const card = getRemediationCardForItem(item);

  return (
    <aside className="eltis-remediation-card" aria-label={card.titlePt}>
      <div className="eltis-remediation-head">
        <Lightbulb size={16} aria-hidden="true" />
        <strong>{t(card.titlePt)}</strong>
      </div>
      <p lang={getSupportLocale()} className="eltis-remediation-body">
        {supportT(card.ruleSummaryPt)}
      </p>
      {card.exampleEn && (
        <div className="eltis-remediation-example">
          <span lang="en"><strong>{targetText(card.exampleEn)}</strong></span>
          {card.examplePt && <small lang={getSupportLocale()}>{supportT(card.examplePt)}</small>}
        </div>
      )}
      {card.quickCheckPt && (
        <div className="eltis-remediation-check">
          <button
            type="button"
            className="text-button"
            onClick={() => setShowCheck((v) => !v)}
          >
            {showCheck ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
            {t(showCheck ? "Ocultar dica prática" : "Ver dica prática de 60s")}
          </button>
          {showCheck && (
            <p lang={getSupportLocale()} className="eltis-remediation-answer">
              {supportT(card.quickCheckPt)}
            </p>
          )}
        </div>
      )}
    </aside>
  );
}
