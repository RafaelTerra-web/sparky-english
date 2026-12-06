"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type WebkitDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

type WebkitElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

type LockableOrientation = ScreenOrientation & {
  lock?: (orientation: string) => Promise<void>;
  unlock?: () => void;
};

const ROTATE_HINT_MS = 4000;

export function useEltisFullscreen(
  containerRef: React.RefObject<HTMLDivElement | null>,
) {
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isCssFullscreen, setIsCssFullscreen] = useState(false);
  const [orientationLocked, setOrientationLocked] = useState(false);
  const [showRotateHint, setShowRotateHint] = useState(false);

  const savedScrollRef = useRef<{ x: number; y: number } | null>(null);
  const orientationLockedRef = useRef(false);
  const hintTimerRef = useRef<number | null>(null);

  const isFullscreen = isNativeFullscreen || isCssFullscreen;

  const clearHintTimer = useCallback(() => {
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
  }, []);

  const dismissRotateHint = useCallback(() => {
    clearHintTimer();
    setShowRotateHint(false);
  }, [clearHintTimer]);

  const unlockOrientationSafe = useCallback(() => {
    if (!orientationLockedRef.current) return;
    orientationLockedRef.current = false;
    setOrientationLocked(false);
    try {
      const so = screen?.orientation as LockableOrientation | undefined;
      so?.unlock?.();
    } catch {
      // Ignore browsers that do not support unlock()
    }
  }, []);

  const restoreScrollSafe = useCallback(() => {
    const saved = savedScrollRef.current;
    if (!saved) return;
    savedScrollRef.current = null;
    window.requestAnimationFrame(() => {
      window.scrollTo(saved.x, saved.y);
    });
  }, []);

  const tryLockLandscape = useCallback(async () => {
    const isMobileLike =
      typeof window !== "undefined" &&
      (window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 1024);
    if (!isMobileLike) return;

    try {
      const so = screen?.orientation as LockableOrientation | undefined;
      if (so && typeof so.lock === "function") {
        await so.lock("landscape");
        orientationLockedRef.current = true;
        setOrientationLocked(true);
        dismissRotateHint();
        return;
      }
    } catch {
      // iOS Safari & unsupported browsers reject orientation.lock()
    }

    if (window.innerHeight > window.innerWidth) {
      setShowRotateHint(true);
      clearHintTimer();
      hintTimerRef.current = window.setTimeout(() => {
        hintTimerRef.current = null;
        setShowRotateHint(false);
      }, ROTATE_HINT_MS);
    }
  }, [clearHintTimer, dismissRotateHint]);

  // Sync native fullscreen changes (standard + webkit)
  useEffect(() => {
    const onFsChange = () => {
      const doc = document as WebkitDocument;
      const el = containerRef.current;
      const active = Boolean(
        el && (document.fullscreenElement === el || doc.webkitFullscreenElement === el),
      );
      setIsNativeFullscreen(active);
      if (active) {
        setIsCssFullscreen(false);
      } else {
        unlockOrientationSafe();
        dismissRotateHint();
        restoreScrollSafe();
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
    };
  }, [containerRef, dismissRotateHint, restoreScrollSafe, unlockOrientationSafe]);

  // Auto-dismiss rotate toast when user rotates device to landscape
  useEffect(() => {
    if (!isFullscreen) return;
    const onOrient = () => {
      if (window.innerWidth > window.innerHeight) {
        dismissRotateHint();
      }
    };
    window.addEventListener("orientationchange", onOrient);
    window.addEventListener("resize", onOrient);
    return () => {
      window.removeEventListener("orientationchange", onOrient);
      window.removeEventListener("resize", onOrient);
    };
  }, [dismissRotateHint, isFullscreen]);

  // Lock background page scroll cleanly during CSS expanded fullscreen fallback
  useEffect(() => {
    if (!isCssFullscreen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevDocOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevDocOverflow;
    };
  }, [isCssFullscreen]);

  // Cleanup timers and orientation lock on unmount
  useEffect(() => {
    return () => {
      clearHintTimer();
      unlockOrientationSafe();
    };
  }, [clearHintTimer, unlockOrientationSafe]);

  const enterFullscreen = useCallback(async () => {
    const el = containerRef.current as WebkitElement | null;
    if (!el) return;
    savedScrollRef.current = { x: window.scrollX, y: window.scrollY };

    try {
      if (typeof el.requestFullscreen === "function") {
        await el.requestFullscreen();
        await tryLockLandscape();
        return;
      }
      if (typeof el.webkitRequestFullscreen === "function") {
        await Promise.resolve(el.webkitRequestFullscreen());
        const doc = document as WebkitDocument;
        if (doc.webkitFullscreenElement !== el) {
          await new Promise<void>((resolve) => {
            const finish = () => {
              window.clearTimeout(timeout);
              document.removeEventListener("webkitfullscreenchange", finish);
              resolve();
            };
            const timeout = window.setTimeout(finish, 250);
            document.addEventListener("webkitfullscreenchange", finish, { once: true });
          });
        }
        if (doc.webkitFullscreenElement === el) {
          await tryLockLandscape();
          return;
        }
      }
    } catch {
      // Fall through to CSS fixed expanded fullscreen fallback (iPhone Safari)
    }

    setIsCssFullscreen(true);
    await tryLockLandscape();
  }, [containerRef, tryLockLandscape]);

  const exitFullscreen = useCallback(async () => {
    const doc = document as WebkitDocument;
    const el = containerRef.current;

    unlockOrientationSafe();
    dismissRotateHint();

    if (isCssFullscreen) {
      setIsCssFullscreen(false);
      restoreScrollSafe();
      return;
    }

    try {
      if (document.fullscreenElement === el && typeof document.exitFullscreen === "function") {
        await document.exitFullscreen();
      } else if (
        doc.webkitFullscreenElement === el &&
        typeof doc.webkitExitFullscreen === "function"
      ) {
        await Promise.resolve(doc.webkitExitFullscreen());
      }
    } catch {
      // Ignore exit errors
    }
    restoreScrollSafe();
  }, [
    containerRef,
    dismissRotateHint,
    isCssFullscreen,
    restoreScrollSafe,
    unlockOrientationSafe,
  ]);

  const toggleFullscreen = useCallback(async () => {
    if (isFullscreen) {
      await exitFullscreen();
    } else {
      await enterFullscreen();
    }
  }, [enterFullscreen, exitFullscreen, isFullscreen]);

  return {
    isNativeFullscreen,
    isCssFullscreen,
    isFullscreen,
    orientationLocked,
    showRotateHint,
    dismissRotateHint,
    enterFullscreen,
    exitFullscreen,
    toggleFullscreen,
  };
}
