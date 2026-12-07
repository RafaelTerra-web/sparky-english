"use client";

import React, { useEffect, useRef, useState } from "react";
import type { EltisVideoEpisode } from "@/lib/eltis-video-episodes";
import { BroadcastDefs, FONT_FAMILY, clamp01 } from "./eltis-motion-primitives";
import styles from "./eltis-video-player.module.css";
import {
  SceneEp01,
  SceneEp02,
  SceneEp03,
  SceneEp04,
  SceneEp05,
  SceneEp06,
} from "./video-scenes/strategy-scenes";
import {
  SceneFn01,
  SceneFn02,
  SceneFn03,
  SceneFn04,
  SceneFn05,
  SceneFn06,
  SceneFn07,
  SceneFn08,
} from "./video-scenes/foundations-scenes";

export type EltisVideoCanvasProps = {
  episode: EltisVideoEpisode;
  sceneIndex: number;
  sceneProgress: number;
  sceneSeconds?: number;
  isPlaying: boolean;
  speed?: number;
  audioEnergy?: number;
};

function resolveSceneMoodTag(sceneId: string, label: string): string {
  const key = `${sceneId} ${label}`.toLowerCase();
  if (key.includes("armadilha") || key.includes("erro")) return "ARMADILHA";
  if (key.includes("desafio") || key.includes("simulado") || key.includes("ritmo")) return "DESAFIO";
  if (key.includes("fechamento") || key.includes("resumo") || key.includes("pronto")) return "FECHAMENTO";
  if (key.includes("contexto") || key.includes("exemplo") || key.includes("prática")) return "NA PRÁTICA";
  if (key.includes("mecanica") || key.includes("funciona") || key.includes("passo")) return "ENGRENAGEM";
  return "CENÁRIO";
}

export const EltisVideoCanvas = React.memo(function EltisVideoCanvas({
  episode,
  sceneIndex,
  sceneProgress,
  isPlaying,
  speed = 1,
  audioEnergy = 0,
}: EltisVideoCanvasProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [failedVideoSrc, setFailedVideoSrc] = useState<string | null>(null);
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);

  const imgFailed = failedSrc === episode.illustration;
  const demoAvailable = Boolean(
    episode.demoVideo?.available && failedVideoSrc !== episode.demoVideo.videoSrc,
  );
  const scene = episode.scenes[sceneIndex] ?? episode.scenes[0];
  const p = clamp01(sceneProgress);
  const sceneEntry = Math.min(1, p / 0.065);
  const entryOpacity = 0.28 + 0.72 * sceneEntry;
  const entryOffsetY = (1 - sceneEntry) * 7;

  const moodTag = resolveSceneMoodTag(scene.id, scene.label);
  const chapterBadgeText = `${episode.tag} · ${scene.label}`;
  const badgeWidth = Math.min(620, Math.max(360, Math.round(chapterBadgeText.length * 10 + 56)));
  const counterText = `${sceneIndex + 1} / ${episode.scenes.length}`;
  const railGlowOpacity = 0.25 + Math.min(0.65, audioEnergy * 0.75);

  useEffect(() => {
    const video = bgVideoRef.current;
    if (!video || !demoAvailable) return;
    video.playbackRate = speed;
    if (isPlaying) {
      if (video.paused) {
        void video.play().catch(() => undefined);
      }
    } else if (!video.paused) {
      video.pause();
    }
  }, [demoAvailable, isPlaying, speed]);

  return (
    <div
      className={styles.stageBackdrop}
      style={{
        background: `radial-gradient(circle at 24% 24%, ${episode.accent}33, #0b1020 72%)`,
      }}
    >
      {!imgFailed && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={episode.illustration}
          alt=""
          aria-hidden="true"
          onError={() => setFailedSrc(episode.illustration)}
          className={
            isPlaying
              ? `${styles.illustrationImg} ${styles.illustrationPlaying}`
              : styles.illustrationImg
          }
        />
      )}

      {demoAvailable && episode.demoVideo && (
        <video
          ref={bgVideoRef}
          className={styles.flowVideoBackdrop}
          src={episode.demoVideo.videoSrc}
          poster={episode.illustration}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onError={() => setFailedVideoSrc(episode.demoVideo!.videoSrc)}
        />
      )}

      {/* Subtle studio ambient light orbs */}
      <div
        className={isPlaying ? `${styles.cinemaOrbA} ${styles.cinemaOrbPlaying}` : styles.cinemaOrbA}
        style={{ background: `radial-gradient(circle, ${episode.accent}42, transparent 70%)` }}
        aria-hidden="true"
      />
      <div
        className={isPlaying ? `${styles.cinemaOrbB} ${styles.cinemaOrbPlaying}` : styles.cinemaOrbB}
        style={{ background: `radial-gradient(circle, ${episode.accent}2e, transparent 72%)` }}
        aria-hidden="true"
      />

      <div
        className={styles.stageScrim}
        data-mood={moodTag}
        aria-hidden="true"
      />

      <svg
        className={styles.motionSvg}
        viewBox="0 0 960 540"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`${episode.title}: ${scene.label}`}
      >
        <BroadcastDefs accent={episode.accent} />

        {/* Ambient radial highlight + subtle broadcast whiteboard dot-grid texture */}
        <circle cx={780} cy={120} r={240} fill="url(#eltis-ambient-orb)" opacity={0.65} />
        <rect x={0} y={0} width={960} height={540} fill="url(#eltis-dot-grid)" opacity={0.5} />

        {/* Top chapter badge + mood tag + scene counter outside content safe zone */}
        <g fontFamily={FONT_FAMILY}>
          <rect
            x={36}
            y={18}
            width={badgeWidth}
            height={42}
            rx={21}
            fill="rgba(10,14,28,0.86)"
            stroke={episode.accent}
            strokeWidth={1.6}
          />
          <rect
            x={37}
            y={19}
            width={badgeWidth - 2}
            height={40}
            rx={20}
            fill="none"
            stroke="url(#eltis-glass-rim)"
            strokeWidth={1}
          />
          <circle cx={58} cy={39} r={6} fill={episode.accent} />
          <text x={74} y={45} fill="#f8fafc" fontSize="16.5" fontWeight="900">
            {chapterBadgeText}
          </text>

          <rect
            x={674}
            y={21}
            width={140}
            height={36}
            rx={18}
            fill="rgba(15,23,42,0.84)"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth={1.2}
          />
          <text
            x={744}
            y={44}
            textAnchor="middle"
            fill={episode.accent}
            fontSize="13"
            fontWeight="800"
            letterSpacing="0.8"
          >
            {moodTag}
          </text>

          <rect
            x={826}
            y={18}
            width={98}
            height={42}
            rx={21}
            fill="rgba(10,14,28,0.88)"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth={1.4}
          />
          <text x={875} y={45} textAnchor="middle" fill="#e2e8f0" fontSize="16.5" fontWeight="900">
            {counterText}
          </text>
        </g>

        <g
          opacity={entryOpacity}
          transform={`translate(0 ${entryOffsetY.toFixed(2)})`}
        >
          {episode.id === "fn01-simple-past" && (
            <SceneFn01 sceneId={scene.id} sceneIndex={sceneIndex} p={p} accent={episode.accent} isPlaying={isPlaying} />
          )}
          {episode.id === "fn02-simple-present-continuous" && (
            <SceneFn02 sceneId={scene.id} sceneIndex={sceneIndex} p={p} accent={episode.accent} isPlaying={isPlaying} />
          )}
          {episode.id === "fn03-present-perfect-vs-past" && (
            <SceneFn03 sceneId={scene.id} sceneIndex={sceneIndex} p={p} accent={episode.accent} isPlaying={isPlaying} />
          )}
          {episode.id === "fn04-conectivos-ideias" && (
            <SceneFn04 sceneId={scene.id} sceneIndex={sceneIndex} p={p} accent={episode.accent} isPlaying={isPlaying} />
          )}
          {episode.id === "fn05-interpretacao-texto-zero" && (
            <SceneFn05 sceneId={scene.id} sceneIndex={sceneIndex} p={p} accent={episode.accent} isPlaying={isPlaying} />
          )}
          {episode.id === "fn06-passado-condicionais" && (
            <SceneFn06 sceneId={scene.id} sceneIndex={sceneIndex} p={p} accent={episode.accent} isPlaying={isPlaying} />
          )}
          {episode.id === "fn07-vocabulario-contexto" && (
            <SceneFn07 sceneId={scene.id} sceneIndex={sceneIndex} p={p} accent={episode.accent} isPlaying={isPlaying} />
          )}
          {episode.id === "fn08-listening-basico-eltis" && (
            <SceneFn08 sceneId={scene.id} sceneIndex={sceneIndex} p={p} accent={episode.accent} isPlaying={isPlaying} />
          )}

          {episode.id === "ep01-mapa-eltis" && (
            <SceneEp01 sceneId={scene.id} p={p} accent={episode.accent} isPlaying={isPlaying} />
          )}
          {episode.id === "ep02-listening-instrucoes-math" && (
            <SceneEp02 sceneId={scene.id} p={p} accent={episode.accent} isPlaying={isPlaying} />
          )}
          {episode.id === "ep03-listening-dialogos-palestras" && (
            <SceneEp03 sceneId={scene.id} p={p} accent={episode.accent} isPlaying={isPlaying} />
          )}
          {episode.id === "ep04-gramatica-nivel5" && (
            <SceneEp04 sceneId={scene.id} p={p} accent={episode.accent} />
          )}
          {episode.id === "ep05-leitura-tabelas-entrelinhas" && (
            <SceneEp05 sceneId={scene.id} p={p} accent={episode.accent} />
          )}
          {episode.id === "ep06-tatica-prova-real" && (
            <SceneEp06 sceneId={scene.id} p={p} accent={episode.accent} isPlaying={isPlaying} />
          )}
        </g>

        {/* Subtle luminous scene progress rail at bottom-left (strictly clear of Pinky PiP!) */}
        <rect x={36} y={488} width={746} height={5} rx={2.5} fill="rgba(255,255,255,0.14)" />
        <rect
          x={36}
          y={488}
          width={746 * p}
          height={5}
          rx={2.5}
          fill={episode.accent}
          filter={isPlaying ? "url(#eltis-rail-glow)" : undefined}
          opacity={0.7 + railGlowOpacity * 0.3}
        />
      </svg>
    </div>
  );
});
