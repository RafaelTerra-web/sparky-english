"use client";

import { useEffect } from "react";

/**
 * Prevents browser-style pinch-zoom and multi-touch magnification gestures
 * on mobile browsers/PWAs while preserving single-finger scrolling and swipes.
 */
export function AppViewportGuard() {
  useEffect(() => {
    const onMultiTouch = (event: TouchEvent) => {
      if (event.touches.length > 1 && event.cancelable) {
        event.preventDefault();
      }
    };

    const onGesture = (event: Event) => {
      if (event.cancelable) {
        event.preventDefault();
      }
    };

    document.addEventListener("touchstart", onMultiTouch, { passive: false });
    document.addEventListener("touchmove", onMultiTouch, { passive: false });
    document.addEventListener("gesturestart", onGesture, { passive: false });
    document.addEventListener("gesturechange", onGesture, { passive: false });
    document.addEventListener("gestureend", onGesture, { passive: false });

    return () => {
      document.removeEventListener("touchstart", onMultiTouch);
      document.removeEventListener("touchmove", onMultiTouch);
      document.removeEventListener("gesturestart", onGesture);
      document.removeEventListener("gesturechange", onGesture);
      document.removeEventListener("gestureend", onGesture);
    };
  }, []);

  return null;
}
