"use client";

import React, { useState } from "react";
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
  const [readySprites, setReadySprites] = useState<Partial<Record<SpriteKey, boolean>>>({});
  const activeMouth = isPlaying && readySprites.closed && readySprites[mouth] ? mouth : "closed";
  const normalizedEnergy = isPlaying ? Math.max(0.06, Math.min(1, energy)) : 0.05;

  return (
    <div
      className={[styles.mascotPip, className].filter(Boolean).join(" ")}
      style={{ "--mascot-accent": accent } as React.CSSProperties}
      data-pinky-mouth={activeMouth}
      data-pinky-playing={isPlaying ? "true" : "false"}
    >
      <div className={styles.mascotFrame}>
        {SPRITES.map((sprite) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={sprite.key}
            src={sprite.src}
            alt={sprite.key === "closed" ? "Professora Pinky" : ""}
            aria-hidden={sprite.key !== "closed"}
            loading="eager"
            decoding="async"
            onLoad={(event) => {
              void event.currentTarget.decode().then(() => {
                setReadySprites((ready) => ({ ...ready, [sprite.key]: true }));
              }, () => {});
            }}
            draggable={false}
            data-sprite={sprite.key}
            data-active={sprite.key === "blink"
              ? Boolean(isPlaying && readySprites.closed && readySprites.blink)
              : sprite.key === activeMouth}
            className={[
              styles.mascotSprite,
              sprite.key === "blink" ? styles.mascotEyelids : sprite.key !== "closed" ? styles.mascotMouth : "",
            ].filter(Boolean).join(" ")}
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
