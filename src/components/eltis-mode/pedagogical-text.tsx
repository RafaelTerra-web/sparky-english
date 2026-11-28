"use client";

import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  tokenizeEnglishSignals,
  tokenizePedagogicalText,
  type PedagogicalHighlightCue,
  type PedagogicalHighlightTone,
} from "@/lib/eltis-pedagogical-highlighter";

export function PedagogicalText({
  text,
  highlights,
  animated = true,
  baseDelayMs = 120,
  stepDelayMs = 155,
  maxHighlights = 8,
  defaultTone,
  excludeTones,
  visibleCharacters,
  replayKey = 0,
  activeHighlightIndex,
  onSelectHighlight,
}: {
  text: string;
  highlights?: PedagogicalHighlightCue[];
  animated?: boolean;
  baseDelayMs?: number;
  stepDelayMs?: number;
  maxHighlights?: number;
  defaultTone?: PedagogicalHighlightTone;
  excludeTones?: readonly PedagogicalHighlightTone[];
  visibleCharacters?: number;
  replayKey?: number;
  activeHighlightIndex?: number | null;
  onSelectHighlight?: (index: number) => void;
}) {
  const [pulsedIndex, setPulsedIndex] = useState<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current) {
        window.clearTimeout(pulseTimerRef.current);
      }
    };
  }, []);

  const segments = useMemo(
    () => tokenizePedagogicalText(text, highlights, { maxHighlights, defaultTone, excludeTones }),
    [text, highlights, maxHighlights, defaultTone, excludeTones],
  );
  const visibleSegments = useMemo(() => {
    if (visibleCharacters === undefined) return segments;
    const visible = [];
    let remaining = visibleCharacters;
    for (const segment of segments) {
      if (remaining <= 0) break;
      const text = segment.text.slice(0, remaining);
      visible.push({ ...segment, text });
      remaining -= text.length;
    }
    return visible;
  }, [segments, visibleCharacters]);

  return (
    <span className="eltis-ped-text" data-replay={replayKey}>
      {visibleSegments.map((seg, idx) => {
        if (!seg.tone || seg.highlightIndex === undefined) {
          return <Fragment key={`p-${idx}`}>{seg.text}</Fragment>;
        }
        const hlIdx = seg.highlightIndex;
        const delay = baseDelayMs + hlIdx * stepDelayMs;
        const isPulsed = activeHighlightIndex === hlIdx || pulsedIndex === hlIdx;
        const style = {
          "--hl-delay": `${delay}ms`,
        } as CSSProperties;
        return (
          <mark
            key={`h-${replayKey}-${idx}`}
            className={[
              "eltis-hl",
              `is-${seg.tone}`,
              animated ? "is-animated" : "",
              isPulsed ? "is-pulsed" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            style={style}
            data-hl-tone={seg.tone}
            data-hl-index={hlIdx}
            onClick={() => {
              if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
              setPulsedIndex(hlIdx);
              onSelectHighlight?.(hlIdx);
              pulseTimerRef.current = window.setTimeout(() => {
                setPulsedIndex((prev) => (prev === hlIdx ? null : prev));
              }, 750);
            }}
          >
            {seg.text}
          </mark>
        );
      })}
    </span>
  );
}

export function EnglishSignalText({
  text,
  showSignals = true,
}: {
  text: string;
  showSignals?: boolean;
}) {
  const segments = useMemo(
    () => (showSignals ? tokenizeEnglishSignals(text) : [{ text }]),
    [text, showSignals],
  );

  if (!showSignals) {
    return <>{text}</>;
  }

  return (
    <>
      {segments.map((seg, idx) =>
        seg.tone ? (
          <mark
            key={`sig-${idx}`}
            className="eltis-signal-mark"
            style={{ "--hl-delay": `${80 + (seg.highlightIndex ?? 0) * 90}ms` } as CSSProperties}
            title="Conectivo ou palavra-sinal importante no ELTiS"
          >
            {seg.text}
          </mark>
        ) : (
          <Fragment key={`txt-${idx}`}>{seg.text}</Fragment>
        ),
      )}
    </>
  );
}
