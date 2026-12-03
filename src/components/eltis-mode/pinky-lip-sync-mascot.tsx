"use client";

import React, { useEffect, useState } from "react";
import styles from "./eltis-video-player.module.css";

export type MouthFrame = "closed" | "small" | "mid" | "open";
type SpriteKey = MouthFrame | "blink";

const SPRITES: { key: SpriteKey; src: string }[] = [
  { key: "closed", src: "/avatars/pinky-video/closed.png" },
  { key: "small", src: "/avatars/pinky-video/small.png" },
  { key: "mid", src: "/avatars/pinky-video/mid.png" },
  { key: "open", src: "/avatars/pinky-video/open.png" },
  { key: "blink", src: "/avatars/pinky-video/blink.png" },
];

const BAR_WEIGHTS = [0.46, 0.8, 1, 0.78, 0.48];

export interface PinkyLipSyncMascotProps {
  mouth: MouthFrame;
  energy: number;
  isPlaying: boolean;
  accent?: string;
  className?: string;
}

export const PinkyLipSyncMascot = React.memo(function PinkyLipSyncMascot({
  mouth,
  energy,
  isPlaying,
  accent = "#f472b6",
  className,
}: PinkyLipSyncMascotProps) {
  const [blinking, setBlinking] = useState(false);

  // Natural periodic eye blink ONLY while video is actively playing
  useEffect(() => {
    if (!isPlaying) return;
    let closeTimer: number | undefined;
    const interval = window.setInterval(() => {
      setBlinking(true);
      closeTimer = window.setTimeout(() => setBlinking(false), 145);
    }, 3500);
    return () => {
      window.clearInterval(interval);
      if (closeTimer) window.clearTimeout(closeTimer);
    };
  }, [isPlaying]);

  const activeSprite: SpriteKey = isPlaying && blinking && mouth === "closed" ? "blink" : mouth;
  const normalizedEnergy = isPlaying ? Math.max(0.06, Math.min(1, energy)) : 0.05;
  const isSpeaking = isPlaying && energy > 0.08;

  return (
    <div
      className={[styles.mascotPip, className].filter(Boolean).join(" ")}
      style={{ "--mascot-accent": accent } as React.CSSProperties}
      data-pinky-mouth={activeSprite}
      data-pinky-playing={isPlaying ? "true" : "false"}
    >
      <div
        className={
          isSpeaking
            ? `${styles.mascotFrame} ${styles.mascotFrameSpeaking}`
            : styles.mascotFrame
        }
      >
        {SPRITES.map((sprite) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={sprite.key}
            src={sprite.src}
            alt={sprite.key === "closed" ? "Professora Pinky" : ""}
            aria-hidden={sprite.key !== "closed"}
            loading="eager"
            decoding="sync"
            draggable={false}
            data-sprite={sprite.key}
            className={
              activeSprite === sprite.key
                ? `${styles.mascotSprite} ${styles.mascotSpriteVisible}`
                : styles.mascotSprite
            }
          />
        ))}
        <div className={styles.mascotMeter} aria-hidden="true">
          {BAR_WEIGHTS.map((weight, idx) => {
            const pct = isPlaying ? Math.round(18 + normalizedEnergy * weight * 82) : 16;
            return (
              <span
                key={idx}
                className={styles.mascotBar}
                style={{ height: `${Math.min(100, pct)}%` }}
              />
            );
          })}
        </div>
      </div>
      <span className={styles.mascotBadge}>Profª Pinky</span>
    </div>
  );
});
