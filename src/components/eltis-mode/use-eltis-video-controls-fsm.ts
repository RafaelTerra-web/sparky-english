"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type EltisControlsState = "hidden" | "visible_auto" | "visible_pinned";

export interface EltisSeekFeedback {
  side: "left" | "right";
  deltaSec: number;
  seq: number;
}

interface UseEltisVideoControlsFsmParams {
  isPlaying: boolean;
  isFullscreen: boolean;
  isScrubbing: boolean;
  menuOpen: boolean;
  upNextVisible: boolean;
  onTogglePlay: () => void;
  onSeekRelative: (deltaSec: number) => void;
  onToggleFullscreen?: () => void;
}

const AUTO_HIDE_MS = 2800;
const DOUBLE_TAP_WINDOW_MS = 250;
const SEEK_FEEDBACK_MS = 750;

export function useEltisVideoControlsFsm({
  isPlaying,
  isFullscreen,
  isScrubbing,
  menuOpen,
  upNextVisible,
  onTogglePlay,
  onSeekRelative,
  onToggleFullscreen,
}: UseEltisVideoControlsFsmParams) {
  const [hiddenByIdle, setHiddenByIdle] = useState(false);
  const [activityTick, setActivityTick] = useState(0);
  const [hoveringControls, setHoveringControls] = useState(false);
  const [seekFeedback, setSeekFeedback] = useState<EltisSeekFeedback | null>(null);
  const [prevFullscreen, setPrevFullscreen] = useState(isFullscreen);

  const singleTapTimerRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const lastTapRef = useRef<{ time: number; zone: "left" | "center" | "right" } | null>(null);
  const accumSeekRef = useRef<{ side: "left" | "right"; total: number } | null>(null);
  const seqRef = useRef(0);

  // Reset hover lock and re-show controls when toggling fullscreen
  let effectiveHovering = hoveringControls;
  if (isFullscreen !== prevFullscreen) {
    setPrevFullscreen(isFullscreen);
    setHoveringControls(false);
    setHiddenByIdle(false);
    effectiveHovering = false;
  }

  const pinned =
    !isPlaying || isScrubbing || menuOpen || upNextVisible || effectiveHovering;

  const [prevPinned, setPrevPinned] = useState(pinned);
  let effectiveHidden = hiddenByIdle;
  if (pinned !== prevPinned) {
    setPrevPinned(pinned);
    if (!pinned && hiddenByIdle) {
      setHiddenByIdle(false);
      effectiveHidden = false;
    }
  }

  const controlsState: EltisControlsState = pinned
    ? "visible_pinned"
    : effectiveHidden
      ? "hidden"
      : "visible_auto";

  // Auto-hide controls after 2.8s when playing and unpinned
  useEffect(() => {
    if (pinned || effectiveHidden) return;
    const timer = window.setTimeout(() => {
      setHiddenByIdle(true);
    }, AUTO_HIDE_MS);
    return () => window.clearTimeout(timer);
  }, [pinned, effectiveHidden, activityTick]);

  // Cleanup tap & feedback timers on unmount
  useEffect(() => {
    return () => {
      if (singleTapTimerRef.current !== null) {
        window.clearTimeout(singleTapTimerRef.current);
      }
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const revealControls = useCallback(() => {
    setHiddenByIdle(false);
    setActivityTick((n) => n + 1);
  }, []);

  const hideControls = useCallback(() => {
    if (pinned) return;
    setHiddenByIdle(true);
  }, [pinned]);

  const triggerSeekFeedback = useCallback(
    (side: "left" | "right", stepSec: number) => {
      const prev = accumSeekRef.current;
      const nextTotal = prev && prev.side === side ? prev.total + stepSec : stepSec;
      accumSeekRef.current = { side, total: nextTotal };
      seqRef.current += 1;
      setSeekFeedback({ side, deltaSec: nextTotal, seq: seqRef.current });

      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      feedbackTimerRef.current = window.setTimeout(() => {
        accumSeekRef.current = null;
        setSeekFeedback(null);
      }, SEEK_FEEDBACK_MS);
    },
    [],
  );

  const handleStagePointerMove = useCallback(
    (event: React.PointerEvent) => {
      if (event.pointerType === "mouse") {
        revealControls();
      }
    },
    [revealControls],
  );

  /**
   * Unified YouTube-grade gesture handler for the 16:9 stage surface:
   * - Touch / coarse pointer:
   *   1) Double-tap left (<35%) -> -10s (accumulates rapid taps)
   *   2) Double-tap right (>65%) -> +10s (accumulates rapid taps)
   *   3) Single tap while controls hidden -> reveals controls ONLY (never pauses)
   *   4) Single tap while controls visible -> hides controls (when playing)
   * - Desktop mouse:
   *   1) Single click -> toggles play/pause (after brief dblclick window)
   *   2) Double-click center -> toggles fullscreen; side double-click -> ±10s
   */
  const handleStagePointerUp = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (upNextVisible) return;
      if (event.button !== 0 && event.pointerType === "mouse") return;

      const target = event.target as HTMLElement | null;
      if (target?.closest("button, input, a, [data-no-stage-tap]")) return;

      const rect = event.currentTarget.getBoundingClientRect();
      const relX = rect.width > 0 ? (event.clientX - rect.left) / rect.width : 0.5;
      const zone: "left" | "center" | "right" =
        relX < 0.35 ? "left" : relX > 0.65 ? "right" : "center";

      const isTouch =
        event.pointerType === "touch" ||
        event.pointerType === "pen" ||
        (typeof window !== "undefined" &&
          window.matchMedia("(pointer: coarse)").matches);

      const now = performance.now();
      const prev = lastTapRef.current;

      if (prev && prev.zone === zone && now - prev.time <= DOUBLE_TAP_WINDOW_MS) {
        if (singleTapTimerRef.current !== null) {
          window.clearTimeout(singleTapTimerRef.current);
          singleTapTimerRef.current = null;
        }
        lastTapRef.current = { time: now, zone };

        if (zone === "left") {
          onSeekRelative(-10);
          triggerSeekFeedback("left", -10);
          return;
        }
        if (zone === "right") {
          onSeekRelative(10);
          triggerSeekFeedback("right", 10);
          return;
        }
        if (!isTouch && onToggleFullscreen) {
          onToggleFullscreen();
          return;
        }
      }

      lastTapRef.current = { time: now, zone };

      if (singleTapTimerRef.current !== null) {
        window.clearTimeout(singleTapTimerRef.current);
      }

      if (isTouch) {
        if (controlsState === "hidden") {
          if (zone === "center") {
            revealControls();
          } else {
            singleTapTimerRef.current = window.setTimeout(() => {
              singleTapTimerRef.current = null;
              revealControls();
            }, DOUBLE_TAP_WINDOW_MS);
          }
          return;
        }

        singleTapTimerRef.current = window.setTimeout(() => {
          singleTapTimerRef.current = null;
          if (!pinned) {
            hideControls();
          }
        }, DOUBLE_TAP_WINDOW_MS);
        return;
      }

      singleTapTimerRef.current = window.setTimeout(() => {
        singleTapTimerRef.current = null;
        onTogglePlay();
        revealControls();
      }, DOUBLE_TAP_WINDOW_MS);
    },
    [
      controlsState,
      hideControls,
      onSeekRelative,
      onToggleFullscreen,
      onTogglePlay,
      pinned,
      revealControls,
      triggerSeekFeedback,
      upNextVisible,
    ],
  );

  const controlsVisible = controlsState !== "hidden";
  const idleCursor = isFullscreen && isPlaying && !controlsVisible;

  return {
    controlsState,
    controlsVisible,
    idleCursor,
    seekFeedback,
    revealControls,
    hideControls,
    setHoveringControls,
    handleStagePointerMove,
    handleStagePointerUp,
    triggerSeekFeedback,
  };
}
