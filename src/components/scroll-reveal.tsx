"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Progressive scroll fade-in reveal for below-the-fold content.
 * - Elements already within the initial viewport stay visible immediately (zero LCP impact).
 * - Elements below the fold smoothly fade & rise into view as the user scrolls down.
 * - Handles both smooth scrolling (IntersectionObserver) and rapid jumps (passive scroll check).
 * - Mutates `data-reveal` directly on the DOM element to avoid extra React re-renders.
 * - Fully respects `prefers-reduced-motion: reduce` and degrades gracefully without IO.
 */
export function ScrollReveal({
  children,
  className = "",
  delayMs = 0,
}: {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      el.dataset.reveal = "visible";
      return;
    }

    const isReached = () => el.getBoundingClientRect().top < window.innerHeight * 0.96;

    // Keep anything already near or above the initial fold immediately visible
    if (isReached()) {
      el.dataset.reveal = "visible";
      return;
    }

    if (delayMs > 0) {
      el.style.transitionDelay = `${delayMs}ms`;
    }
    el.dataset.reveal = "pending";

    let done = false;
    let observer: IntersectionObserver | null = null;

    const cleanup = () => {
      observer?.disconnect();
      observer = null;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };

    const reveal = () => {
      if (done) return;
      done = true;
      el.dataset.reveal = "visible";
      cleanup();
      if (delayMs > 0) {
        window.setTimeout(() => {
          if (el.isConnected) el.style.transitionDelay = "";
        }, delayMs + 480);
      }
    };

    const onScroll = () => {
      if (isReached()) {
        reveal();
      }
    };

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.96) {
            reveal();
            break;
          }
        }
      },
      {
        threshold: 0.04,
        rootMargin: "0px 0px -12px 0px",
      },
    );

    observer.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return cleanup;
  }, [delayMs]);

  return (
    <div
      ref={ref}
      className={className ? `sparky-reveal ${className}` : "sparky-reveal"}
      data-reveal="visible"
    >
      {children}
    </div>
  );
}
