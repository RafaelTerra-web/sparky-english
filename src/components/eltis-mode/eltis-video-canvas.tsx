"use client";

import React, { useState } from "react";
import type { EltisVideoEpisode } from "@/lib/eltis-video-episodes";
import {
  AnimatedCard,
  AudioWaveCard,
  BroadcastDefs,
  CalloutPill,
  ChallengeReveal,
  ConnectorArc,
  FONT_FAMILY,
  GrammarStrike,
  ReadingSpotlight,
  TakeawayChecklist,
  TimelineTrack,
  WordTile,
  clamp01,
  lerp,
  popTransform,
  seg,
  segBack,
} from "./eltis-motion-primitives";
import styles from "./eltis-video-player.module.css";

/* ============================================================================
 * TRACK 2: ESTRATÉGIA ELTiS 2.0 (EP01 .. EP06 — 24 KINETIC SCENES)
 * Strict Safe Zone: x 36..924 (top y <= 336), x 36..782 (lower y 340..468)
 * Strict Mobile Typography: min 16px everywhere, hero 26..36px
 * ========================================================================== */

function SceneEp01({
  sceneId,
  p,
  accent,
  isPlaying,
}: {
  sceneId: string;
  p: number;
  accent: string;
  isPlaying: boolean;
}) {
  if (sceneId === "s1-estrutura") {
    const a2 = seg(p, 0.24, 0.3);
    const a3 = seg(p, 0.5, 0.3);
    const n24 = Math.round(24 * a2);
    const n26 = Math.round(26 * a3);
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={78}
          w={888}
          h={94}
          accent={accent}
          title="EXAME OFICIAL ELTiS 2.0"
          badge="50 QUESTÕES"
          progress={p}
          enterAt={0.02}
        >
          <text x={58} y={152} fill="#ffffff" fontSize="24" fontWeight="900">
            Dois blocos sequenciais de inglês escolar de ensino médio
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={36}
          y={192}
          w={362}
          h={262}
          accent="#38bdf8"
          title="BLOCO 1 · LISTENING"
          progress={p}
          enterAt={0.22}
          active={p >= 0.22 && p < 0.55}
        >
          <text x={58} y={292} fill="#ffffff" fontSize="48" fontWeight="900">
            {n24}
          </text>
          <text x={130} y={286} fill="#bae6fd" fontSize="20" fontWeight="800">
            questões em áudio
          </text>
          <rect x={58} y={310} width={316} height={12} rx={6} fill="rgba(56,189,248,0.18)" />
          <rect x={58} y={310} width={316 * a2} height={12} rx={6} fill="#38bdf8" />
          <text x={58} y={358} fill="#e2e8f0" fontSize="18" fontWeight="700">
            • Instruções &amp; Matemática
          </text>
          <text x={58} y={392} fill="#e2e8f0" fontSize="18" fontWeight="700">
            • Diálogos &amp; Palestras
          </text>
          <text x={58} y={430} fill="#7dd3fc" fontSize="16.5" fontWeight="800">
            Partes 1–2 (2×) · Partes 3–4 (1×)
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={418}
          y={192}
          w={364}
          h={262}
          accent={accent}
          title="BLOCO 2 · READING"
          progress={p}
          enterAt={0.48}
          active={p >= 0.52}
        >
          <text x={440} y={292} fill="#ffffff" fontSize="48" fontWeight="900">
            {n26}
          </text>
          <text x={512} y={286} fill="#fbcfe8" fontSize="20" fontWeight="800">
            questões escritas
          </text>
          <rect x={440} y={310} width={318} height={12} rx={6} fill="rgba(244,114,182,0.18)" />
          <rect x={440} y={310} width={318 * a3} height={12} rx={6} fill={accent} />
          <text x={440} y={358} fill="#e2e8f0" fontSize="18" fontWeight="700">
            • Gramática &amp; Vocabulário
          </text>
          <text x={440} y={392} fill="#e2e8f0" fontSize="18" fontWeight="700">
            • Ciências, História &amp; Tabelas
          </text>
          <text x={440} y={430} fill="#f9a8d4" fontSize="16.5" fontWeight="800">
            Leitura literal + Entrelinhas
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "s2-regras-audio") {
    const pulse2x = isPlaying ? 1 + 0.08 * Math.sin(p * Math.PI * 10) : 1;
    const pulse1x = isPlaying && p > 0.44 ? 1 + 0.09 * Math.sin(p * Math.PI * 12) : 1;
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={84}
          w={362}
          h={374}
          accent="#38bdf8"
          title="PARTES 1 & 2 · ÁUDIO DUPLO"
          progress={p}
          enterAt={0.04}
          active={p < 0.48}
        >
          <g transform={popTransform(106, 174, pulse2x)}>
            <circle cx={106} cy={174} r={40} fill="rgba(56,189,248,0.22)" stroke="#38bdf8" strokeWidth={3} />
            <text x={106} y={185} textAnchor="middle" fill="#38bdf8" fontSize="32" fontWeight="900">
              2×
            </text>
          </g>
          <text x={164} y={166} fill="#ffffff" fontSize="22" fontWeight="900">
            Instruções +
          </text>
          <text x={164} y={196} fill="#bae6fd" fontSize="21" fontWeight="800">
            Matemática
          </text>
          <text x={58} y={260} fill="#f8fafc" fontSize="19" fontWeight="800">
            1ª vez: capte a estrutura
          </text>
          <text x={58} y={300} fill="#f8fafc" fontSize="19" fontWeight="800">
            2ª vez: confirme números
          </text>
          <rect x={58} y={340} width={318} height={84} rx={14} fill="rgba(56,189,248,0.16)" stroke="#38bdf8" />
          <text x={78} y={376} fill="#bae6fd" fontSize="18" fontWeight="800">
            Nunca desperdice a 1ª
          </text>
          <text x={78} y={404} fill="#ffffff" fontSize="18" fontWeight="800">
            audição sem anotar!
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={418}
          y={84}
          w={364}
          h={374}
          accent="#fbbf24"
          title="PARTES 3 & 4 · DOSE ÚNICA"
          progress={p}
          enterAt={0.4}
          active={p >= 0.48}
        >
          <g transform={popTransform(488, 174, pulse1x)}>
            <circle cx={488} cy={174} r={40} fill="rgba(251,191,36,0.22)" stroke="#fbbf24" strokeWidth={3} />
            <text x={488} y={185} textAnchor="middle" fill="#fbbf24" fontSize="32" fontWeight="900">
              1×
            </text>
          </g>
          <text x={546} y={166} fill="#ffffff" fontSize="22" fontWeight="900">
            Diálogos +
          </text>
          <text x={546} y={196} fill="#fde68a" fontSize="21" fontWeight="800">
            Palestras
          </text>
          <text x={440} y={260} fill="#f8fafc" fontSize="19" fontWeight="800">
            Toca apenas UMA vez!
          </text>
          <text x={440} y={300} fill="#f8fafc" fontSize="19" fontWeight="800">
            Radar em &quot;but / however&quot;
          </text>
          <rect x={440} y={340} width={320} height={84} rx={14} fill="rgba(251,191,36,0.16)" stroke="#fbbf24" />
          <text x={460} y={376} fill="#fde68a" fontSize="18" fontWeight="800">
            Ouça quem decide e o
          </text>
          <text x={460} y={404} fill="#ffffff" fontSize="18" fontWeight="800">
            motivo real da virada!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "s3-escala") {
    const beam = seg(p, 0.12, 0.64);
    const barX = 66;
    const barW = 682;
    const targetRatio = (704 - 500) / 300;
    const beaconX = barX + barW * targetRatio * beam;
    const scoreLive = Math.round(500 + 204 * beam);
    const bands = [
      { label: "N3 · 606+", x: barX + barW * ((606 - 500) / 300), color: "#94a3b8", at: 0.22 },
      { label: "N4 · 670+", x: barX + barW * ((670 - 500) / 300), color: "#38bdf8", at: 0.42 },
      { label: "N5 · 704+", x: barX + barW * targetRatio, color: "#34d399", at: 0.62 },
    ];
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={84}
          w={746}
          h={376}
          accent={accent}
          title="ESCALA OFICIAL ELTiS 2.0 (500 A 800)"
          badge={`${scoreLive} PTS`}
          progress={p}
          enterAt={0.02}
        >
          <text x={66} y={160} fill="#e2e8f0" fontSize="19" fontWeight="700">
            6 eixos avaliados juntos: Gramática, Leitura, Áudio, Vocab e Entrelinhas
          </text>

          <rect x={barX} y={248} width={barW} height={22} rx={11} fill="rgba(255,255,255,0.14)" />
          <rect
            x={barX}
            y={248}
            width={Math.max(16, beaconX - barX)}
            height={22}
            rx={11}
            fill={accent}
          />

          {bands.map((b) => {
            const bt = segBack(p, b.at, 0.2);
            const op = seg(p, b.at, 0.14);
            return (
              <g key={b.label} opacity={op} transform={popTransform(b.x, 224, 0.8 + 0.2 * bt)}>
                <line x1={b.x} y1={222} x2={b.x} y2={288} stroke={b.color} strokeWidth={3} />
                <text x={b.x} y={210} textAnchor="middle" fill={b.color} fontSize="17" fontWeight="900">
                  {b.label}
                </text>
              </g>
            );
          })}

          <circle cx={beaconX} cy={259} r={16} fill="#34d399" stroke="#ffffff" strokeWidth={3.5} />

          <rect
            x={66}
            y={324}
            width={682}
            height={106}
            rx={14}
            fill="url(#eltis-card-emerald)"
            stroke="#34d399"
            opacity={seg(p, 0.5, 0.25)}
          />
          <text x={88} y={366} fill="#ffffff" fontSize="21" fontWeight="900" opacity={seg(p, 0.52, 0.25)}>
            Nível 4 (670) = Aprovação  ·  Nível 5 (704+) = Domínio
          </text>
          <text x={88} y={404} fill="#a7f3d0" fontSize="18" fontWeight="700" opacity={seg(p, 0.6, 0.25)}>
            Cada micro-habilidade dominada puxa sua nota estimada para cima!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  return (
    <TakeawayChecklist
      title="ROTEIRO EM 3 PASSOS · TODA QUESTÃO DO ELTiS"
      items={[
        { head: "01 · IDENTIFICAR", detail: "Que estrutura ou pista a questão realmente pede?", color: "#38bdf8" },
        { head: "02 · ELIMINAR (×)", detail: "Risque 2 armadilhas e extremos antes de decidir.", color: "#fb7185" },
        { head: "03 · CONFIRMAR", detail: "Valide na evidência exata do áudio ou texto.", color: "#34d399" },
      ]}
      ctaText="Avance para o Ep. 02 ou pratique nos treinos abaixo!"
      progress={p}
      accent={accent}
      isPlaying={isPlaying}
    />
  );
}

function SceneEp02({
  sceneId,
  p,
  accent,
  isPlaying,
}: {
  sceneId: string;
  p: number;
  accent: string;
  isPlaying: boolean;
}) {
  if (sceneId === "s1-duas-audicoes") {
    return (
      <g fontFamily={FONT_FAMILY}>
        <AudioWaveCard
          x={36}
          y={84}
          w={888}
          h={174}
          speaker="1ª AUDIÇÃO · MAPA RÁPIDO"
          quote="Anote apenas QUEM age + NÚMEROS principais"
          quote2="Não tente escrever frases inteiras — monte colunas mentais."
          color={accent}
          progress={p}
          isPlaying={isPlaying}
          enterAt={0.04}
          active={p < 0.48}
        />

        <AnimatedCard
          x={36}
          y={280}
          w={746}
          h={178}
          accent="#34d399"
          fill="url(#eltis-card-emerald)"
          title="2ª AUDIÇÃO · CONFIRMAÇÃO CIRÚRGICA"
          badge="DECISIVA ✓"
          progress={p}
          enterAt={0.42}
          active={p >= 0.48}
        >
          <text x={60} y={358} fill="#ffffff" fontSize="24" fontWeight="900">
            Trave UNIDADES, EXCEÇÕES e a PERGUNTA FINAL
          </text>
          <text x={60} y={404} fill="#a7f3d0" fontSize="19" fontWeight="700">
            Cheque se pedem total, diferença ou valor por hora/item!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "s2-sequencia") {
    const strikeT = seg(p, 0.58, 0.24);
    return (
      <g fontFamily={FONT_FAMILY}>
        <AudioWaveCard
          x={36}
          y={78}
          w={888}
          h={148}
          speaker="INSTRUÇÃO DE LABORATÓRIO · ORDEM TEMPORAL"
          quote="&quot;Power down the meter BEFORE filling out the pink form.&quot;"
          pivotWord="BEFORE = 1º ANTES DE 2º"
          pivotAt={0.22}
          color={accent}
          progress={p}
          isPlaying={isPlaying}
          enterAt={0.02}
        />

        <WordTile
          text="1º Desligar o aparelho"
          x={36}
          y={246}
          w={352}
          h={68}
          color="#34d399"
          bg="#064e3b"
          fontSize={22}
          progress={p}
          enterAt={0.26}
          active={p >= 0.26 && p < 0.54}
        />
        <ConnectorArc
          d="M 396 280 L 456 280"
          color="#38bdf8"
          progress={p}
          startAt={0.34}
          span={0.16}
          strokeWidth={4}
          markerEnd="arrow-sky"
        />
        <WordTile
          text="2º Preencher ficha rosa"
          x={468}
          y={246}
          w={352}
          h={68}
          color={accent}
          bg="#0c2d48"
          fontSize={22}
          progress={p}
          enterAt={0.38}
        />

        <AnimatedCard
          x={36}
          y={336}
          w={746}
          h={124}
          accent="#fb7185"
          fill="url(#eltis-card-rose)"
          title="× DISTRATOR CLÁSSICO (ORDEM INVERTIDA)"
          progress={p}
          enterAt={0.5}
        >
          <text x={58} y={404} fill="#ffe4e6" fontSize="21" fontWeight="800" opacity={1 - strikeT * 0.35}>
            &quot;Complete the form first, then turn off the meter.&quot;
          </text>
          {strikeT > 0.01 && (
            <line
              x1={56}
              y1={398}
              x2={640}
              y2={394}
              stroke="#fb7185"
              strokeWidth={4.5}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - strikeT}
            />
          )}
          <text x={58} y={440} fill="#fda4af" fontSize="17" fontWeight="700">
            Trocou before/after ou ignorou &quot;unless / do not&quot;? Risque!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "s3-taxa-fixa") {
    const step2 = seg(p, 0.32, 0.24);
    const solve = seg(p, 0.62, 0.26);
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={78}
          w={888}
          h={228}
          accent={accent}
          title="EQUAÇÃO DE ÁUDIO AO VIVO · FIXO vs VARIÁVEL"
          progress={p}
          enterAt={0.02}
        >
          <WordTile
            text="$45"
            badge="FLAT FEE (FIXO)"
            x={72}
            y={178}
            w={196}
            h={88}
            color="#38bdf8"
            bg="#0c2d48"
            fontSize={34}
            progress={p}
            enterAt={0.08}
            active={p < 0.34}
          />
          <text x={302} y={234} textAnchor="middle" fill="#ffffff" fontSize="34" fontWeight="900" opacity={step2}>
            +
          </text>
          <WordTile
            text="18 · h"
            badge="PER HOUR (VARIÁVEL)"
            x={338}
            y={178}
            w={226}
            h={88}
            color="#fbbf24"
            bg="#451a03"
            fontSize={34}
            progress={p}
            enterAt={0.28}
            active={p >= 0.28 && p < 0.62}
          />
          <text x={600} y={234} textAnchor="middle" fill="#ffffff" fontSize="34" fontWeight="900" opacity={step2}>
            =
          </text>
          <WordTile
            text="$153"
            badge="TOTAL"
            x={636}
            y={178}
            w={210}
            h={88}
            color="#34d399"
            bg="#064e3b"
            fontSize={34}
            progress={p}
            enterAt={0.44}
          />
        </AnimatedCard>

        <AnimatedCard
          x={36}
          y={330}
          w={746}
          h={132}
          accent="#34d399"
          fill="url(#eltis-card-emerald)"
          title="RESOLUÇÃO EM 2 PASSOS"
          badge="h = 6 HORAS ✓"
          progress={p}
          enterAt={0.6}
          active={solve > 0.4}
        >
          <text x={60} y={406} fill="#ffffff" fontSize="26" fontWeight="900">
            45 + 18h = 153   →   18h = 108   →   h = 6
          </text>
          <text x={60} y={442} fill="#a7f3d0" fontSize="18" fontWeight="700">
            Separou fixo de variável? A conta fecha na 2ª audição!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  // s4-pegadinhas-math — kinetic inversion of "4 less than 2w" -> "2w - 4"
  const invT = seg(p, 0.42, 0.26);
  return (
    <g fontFamily={FONT_FAMILY}>
      <AnimatedCard
        x={36}
        y={80}
        w={888}
        h={104}
        accent="#34d399"
        title="1. DESCONTO · CALCULE O QUE FICA"
        progress={p}
        enterAt={0.04}
      >
        <text x={60} y={156} fill="#ffffff" fontSize="26" fontWeight="900">
          20% off  →  multiplique por 0.80 (sobram 80%!)
        </text>
      </AnimatedCard>

      <AnimatedCard
        x={36}
        y={200}
        w={888}
        h={136}
        accent="#fbbf24"
        title="2. INVERSÃO COM 'LESS THAN' · VEJA O 4 MUDAR DE LUGAR!"
        progress={p}
        enterAt={0.28}
        active={p >= 0.32 && p < 0.7}
      >
        <WordTile
          text="4"
          x={64}
          toX={412}
          y={254}
          toY={254}
          moveT={invT}
          w={88}
          h={58}
          color="#fbbf24"
          bg="#451a03"
          fontSize={28}
          progress={p}
          enterAt={0.3}
          active={invT > 0.05 && invT < 0.95}
        />
        <WordTile
          text={invT > 0.5 ? "−" : "less than"}
          x={172}
          toX={304}
          y={254}
          toY={254}
          moveT={invT}
          w={invT > 0.5 ? 88 : 158}
          h={58}
          color="#fb7185"
          bg="#4c0519"
          fontSize={invT > 0.5 ? 30 : 22}
          progress={p}
          enterAt={0.32}
        />
        <WordTile
          text="2w"
          x={350}
          toX={186}
          y={254}
          toY={254}
          moveT={invT}
          w={100}
          h={58}
          color="#38bdf8"
          bg="#0c2d48"
          fontSize={28}
          progress={p}
          enterAt={0.34}
        />
        <CalloutPill
          x={534}
          y={260}
          w={356}
          h={46}
          text="Resultado: 2w − 4 ✓"
          color="#34d399"
          solid
          progress={p}
          enterAt={0.58}
          fontSize={21}
        />
      </AnimatedCard>

      <AnimatedCard
        x={36}
        y={354}
        w={746}
        h={108}
        accent="#f472b6"
        title="3. AGRUPAMENTO · 'REMAINING / LEFT OVER'"
        progress={p}
        enterAt={0.62}
      >
        <text x={60} y={432} fill="#ffffff" fontSize="24" fontWeight="900">
          Use parênteses (total − gasto) ANTES de dividir!
        </text>
      </AnimatedCard>
    </g>
  );
}

function SceneEp03({
  sceneId,
  p,
  accent,
  isPlaying,
}: {
  sceneId: string;
  p: number;
  accent: string;
  isPlaying: boolean;
}) {
  if (sceneId === "s1-uma-chance") {
    const slots = [
      { k: "1. QUEM CONVERSA", v: "Aluna × Orientadora ou Colega de laboratório", at: 0.14, col: "#38bdf8" },
      { k: "2. IMPASSE REAL", v: "Conflito de horário, regra ou dúvida de projeto", at: 0.38, col: accent },
      { k: "3. DECISÃO PRÁTICA", v: "O que combinam fazer logo após a conversa", at: 0.62, col: "#34d399" },
    ];
    return (
      <g fontFamily={FONT_FAMILY}>
        <AudioWaveCard
          x={36}
          y={78}
          w={888}
          h={86}
          speaker="ESCUTA ÚNICA (1×) · 3 ALVOS IMEDIATOS"
          quote="Não traduza palavra por palavra — capture estes 3 blocos:"
          color="#fb7185"
          progress={p}
          isPlaying={isPlaying}
          enterAt={0.02}
        />
        {slots.map((s, idx) => {
          const y = 182 + idx * 96;
          const w = idx === 0 ? 888 : 746;
          return (
            <AnimatedCard
              key={s.k}
              x={36}
              y={y}
              w={w}
              h={82}
              accent={s.col}
              title={s.k}
              progress={p}
              enterAt={s.at}
            >
              <text x={58} y={y + 66} fill="#ffffff" fontSize="21" fontWeight="800">
                {s.v}
              </text>
            </AnimatedCard>
          );
        })}
      </g>
    );
  }

  if (sceneId === "s2-virada") {
    const turn = seg(p, 0.38, 0.28);
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={80}
          w={888}
          h={126}
          accent="#94a3b8"
          title="ABERTURA EDUCADA (GERALMENTE DISTRAÇÃO)"
          progress={p}
          enterAt={0.04}
          opacityScale={1 - turn * 0.45}
        >
          <text x={60} y={166} fill="#cbd5e1" fontSize="24" fontWeight="800">
            &quot;Joining the robotics fair sounds exciting...&quot;
          </text>
        </AnimatedCard>

        <CalloutPill
          x={244}
          y={224}
          w={472}
          h={50}
          text="BUT  /  ACTUALLY  /  THE CATCH IS..."
          color={accent}
          solid
          progress={p}
          enterAt={0.34}
          fontSize={20}
        />

        <AnimatedCard
          x={36}
          y={294}
          w={746}
          h={164}
          accent="#34d399"
          fill="url(#eltis-card-emerald)"
          title="ONDE MORA A RESPOSTA DO ELTiS ✓"
          progress={p}
          enterAt={0.44}
          active={turn > 0.3}
        >
          <text x={60} y={374} fill="#ffffff" fontSize="24" fontWeight="900">
            &quot;...my chemistry shift runs until 4 PM
          </text>
          <text x={60} y={408} fill="#ffffff" fontSize="24" fontWeight="900">
            on Thursdays.&quot;
          </text>
          <text x={60} y={442} fill="#a7f3d0" fontSize="17.5" fontWeight="700">
            O obstáculo real aparece sempre DEPOIS da virada!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "s3-intencao") {
    const needle = seg(p, 0.16, 0.56);
    const angle = -68 + needle * 68;
    const cutT = seg(p, 0.58, 0.24);
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={80}
          w={746}
          h={382}
          accent={accent}
          title="TOM & INTENÇÃO IMPLÍCITA NO DIÁLOGO"
          progress={p}
          enterAt={0.02}
        >
          <path
            d="M 224 318 A 185 185 0 0 1 594 318"
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth={26}
            strokeLinecap="round"
          />
          <path
            d="M 326 154 A 185 185 0 0 1 492 154"
            fill="none"
            stroke="#34d399"
            strokeWidth={26}
            strokeLinecap="round"
          />
          <g transform={`translate(409, 318) rotate(${angle.toFixed(2)})`}>
            <line x1={0} y1={0} x2={0} y2={-152} stroke="#fbbf24" strokeWidth={6} strokeLinecap="round" />
            <circle cx={0} cy={0} r={12} fill="#fbbf24" stroke="#ffffff" strokeWidth={2.5} />
          </g>

          <WordTile
            text="× Raiva extrema"
            x={58}
            y={356}
            w={202}
            h={52}
            color="#fb7185"
            bg="#4c0519"
            fontSize={18}
            strikeT={cutT}
            progress={p}
            enterAt={0.22}
          />
          <WordTile
            text="Cautela prática ✓"
            x={280}
            y={350}
            w={256}
            h={64}
            color="#34d399"
            bg="#064e3b"
            fontSize={21}
            active={p > 0.55}
            progress={p}
            enterAt={0.34}
          />
          <WordTile
            text="× Euforia cega"
            x={556}
            y={356}
            w={202}
            h={52}
            color="#fb7185"
            bg="#4c0519"
            fontSize={18}
            strikeT={cutT}
            progress={p}
            enterAt={0.28}
          />
        </AnimatedCard>
      </g>
    );
  }

  // s4-palestra
  return (
    <g fontFamily={FONT_FAMILY}>
      <AnimatedCard
        x={36}
        y={84}
        w={236}
        h={370}
        accent="#38bdf8"
        title="1. TÓPICO"
        progress={p}
        enterAt={0.04}
        active={p < 0.34}
      >
        <text x={58} y={176} fill="#ffffff" fontSize="22" fontWeight="900">
          Conceito
        </text>
        <text x={58} y={208} fill="#ffffff" fontSize="22" fontWeight="900">
          central
        </text>
        <text x={58} y={266} fill="#cbd5e1" fontSize="18" fontWeight="600">
          Ex.: Plantas
        </text>
        <text x={58} y={296} fill="#cbd5e1" fontSize="18" fontWeight="600">
          conservam água
        </text>
        <text x={58} y={326} fill="#cbd5e1" fontSize="18" fontWeight="600">
          no solo árido.
        </text>
      </AnimatedCard>

      <ConnectorArc
        d="M 276 266 L 308 266"
        color={accent}
        progress={p}
        startAt={0.28}
        span={0.14}
        strokeWidth={4}
        markerEnd="arrow-gold"
      />

      <AnimatedCard
        x={312}
        y={84}
        w={236}
        h={370}
        accent={accent}
        title="2. MECANISMO"
        progress={p}
        enterAt={0.32}
        active={p >= 0.34 && p < 0.64}
      >
        <text x={334} y={176} fill="#ffffff" fontSize="22" fontWeight="900">
          because /
        </text>
        <text x={334} y={208} fill="#ffffff" fontSize="22" fontWeight="900">
          as a result
        </text>
        <text x={334} y={266} fill="#fde68a" fontSize="18" fontWeight="700">
          Separe CAUSA
        </text>
        <text x={334} y={296} fill="#fde68a" fontSize="18" fontWeight="700">
          de EFEITO sem
        </text>
        <text x={334} y={326} fill="#fde68a" fontSize="18" fontWeight="700">
          inverter!
        </text>
      </AnimatedCard>

      <ConnectorArc
        d="M 552 266 L 584 266"
        color="#34d399"
        progress={p}
        startAt={0.56}
        span={0.14}
        strokeWidth={4}
        markerEnd="arrow-green"
      />

      <AnimatedCard
        x={588}
        y={84}
        w={194}
        h={370}
        accent="#34d399"
        title="3. EXEMPLO"
        progress={p}
        enterAt={0.6}
        active={p >= 0.64}
      >
        <text x={610} y={176} fill="#ffffff" fontSize="21" fontWeight="900">
          for instance
        </text>
        <text x={610} y={248} fill="#a7f3d0" fontSize="18" fontWeight="700">
          Prova concreta
        </text>
        <text x={610} y={278} fill="#a7f3d0" fontSize="18" fontWeight="700">
          da pergunta
        </text>
        <text x={610} y={308} fill="#a7f3d0" fontSize="18" fontWeight="700">
          final! ✓
        </text>
      </AnimatedCard>
    </g>
  );
}

function SceneEp04({ sceneId, p, accent }: { sceneId: string; p: number; accent: string }) {
  if (sceneId === "s1-corte-sujeito") {
    const cut = seg(p, 0.24, 0.26);
    const arc = seg(p, 0.52, 0.28);
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={80}
          w={888}
          h={254}
          accent={accent}
          title="CIRURGIA DE PREPOSIÇÃO · ACHE O SUJEITO REAL"
          progress={p}
          enterAt={0.02}
        >
          <WordTile
            text="The collection"
            badge="SUJEITO SINGULAR"
            x={60}
            y={170}
            w={242}
            h={66}
            color="#34d399"
            bg="#064e3b"
            fontSize={24}
            active={arc > 0.2}
            progress={p}
            enterAt={0.06}
          />
          <WordTile
            text="[of handwritten letters]"
            badge="CORTE (OF...)"
            x={316}
            y={170}
            w={316}
            h={66}
            color="#fb7185"
            bg="#4c0519"
            fontSize={21}
            dashed
            strikeT={cut}
            progress={p}
            enterAt={0.12}
          />
          <WordTile
            text="WAS donated ✓"
            badge="VERBO SINGULAR"
            x={646}
            y={170}
            w={250}
            h={66}
            color="#34d399"
            bg="#064e3b"
            fontSize={24}
            active={arc > 0.4}
            progress={p}
            enterAt={0.44}
          />

          <ConnectorArc
            d="M 181 240 Q 470 318 756 240"
            color="#34d399"
            progress={p}
            startAt={0.5}
            span={0.28}
            strokeWidth={4.2}
            markerEnd="arrow-green"
          />
        </AnimatedCard>

        <AnimatedCard
          x={36}
          y={354}
          w={746}
          h={106}
          accent="#34d399"
          fill="url(#eltis-card-emerald)"
          title="REGRA DE OURO"
          progress={p}
          enterAt={0.6}
        >
          <text x={58} y={432} fill="#ffffff" fontSize="22" fontWeight="900">
            Corte of / from / with → collection (singular) = WAS!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "s2-neither-nor") {
    const link = seg(p, 0.36, 0.32);
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={80}
          w={888}
          h={254}
          accent={accent}
          title="REGRA DE PROXIMIDADE · NEITHER A NOR B"
          progress={p}
          enterAt={0.02}
        >
          <WordTile
            text="Neither the coach nor"
            x={58}
            y={170}
            w={316}
            h={66}
            color="#94a3b8"
            bg="#0f172a"
            textColor="#cbd5e1"
            fontSize={22}
            opacityScale={1 - link * 0.32}
            progress={p}
            enterAt={0.06}
          />
          <WordTile
            text="the players"
            badge="MAIS PRÓXIMO!"
            x={392}
            y={170}
            w={222}
            h={66}
            color="#34d399"
            bg="#064e3b"
            fontSize={25}
            active={link > 0.2}
            progress={p}
            enterAt={0.18}
          />
          <WordTile
            text="WERE ready ✓"
            badge="PLURAL"
            x={632}
            y={170}
            w={252}
            h={66}
            color="#34d399"
            bg="#064e3b"
            fontSize={25}
            active={link > 0.45}
            progress={p}
            enterAt={0.4}
          />

          <ConnectorArc
            d="M 503 242 Q 626 308 742 242"
            color="#34d399"
            progress={p}
            startAt={0.42}
            span={0.28}
            strokeWidth={4.2}
            markerEnd="arrow-green"
          />
        </AnimatedCard>

        <AnimatedCard
          x={36}
          y={354}
          w={746}
          h={106}
          accent="#38bdf8"
          title="MEMORIZE EM 1 SEGUNDO"
          progress={p}
          enterAt={0.56}
        >
          <text x={58} y={432} fill="#ffffff" fontSize="22" fontWeight="900">
            O verbo concorda sempre com quem vem DEPOIS de nor / or!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "s3-despite-although") {
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={80}
          w={888}
          h={176}
          accent="#38bdf8"
          title="DESPITE / IN SPITE OF  +  SUBSTANTIVO ou -ING"
          badge="SEM VERBO"
          progress={p}
          enterAt={0.04}
          active={p < 0.48}
        >
          <WordTile
            text="Despite"
            x={60}
            y={138}
            w={150}
            h={56}
            color="#38bdf8"
            bg="#0c2d48"
            fontSize={24}
            progress={p}
            enterAt={0.1}
          />
          <WordTile
            text="the heavy rain"
            x={224}
            y={138}
            w={248}
            h={56}
            color="#fbbf24"
            bg="#451a03"
            fontSize={23}
            progress={p}
            enterAt={0.16}
          />
          <text x={488} y={174} fill="#e2e8f0" fontSize="22" fontWeight="800">
            , the bus arrived on time.
          </text>
          <text x={60} y={232} fill="#bae6fd" fontSize="18" fontWeight="700">
            Olhou depois da lacuna e só tem substantivo/-ing? Marque Despite!
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={36}
          y={278}
          w={746}
          h={182}
          accent="#34d399"
          fill="url(#eltis-card-emerald)"
          title="ALTHOUGH / EVEN THOUGH  +  SUJEITO + VERBO"
          badge="FRASE INTEIRA"
          progress={p}
          enterAt={0.44}
          active={p >= 0.48}
        >
          <WordTile
            text="Although"
            x={60}
            y={336}
            w={164}
            h={56}
            color="#34d399"
            bg="#064e3b"
            fontSize={24}
            progress={p}
            enterAt={0.48}
          />
          <WordTile
            text="it rained heavily"
            x={238}
            y={336}
            w={256}
            h={56}
            color="#38bdf8"
            bg="#0c2d48"
            fontSize={22}
            progress={p}
            enterAt={0.54}
          />
          <text x={508} y={372} fill="#ffffff" fontSize="20" fontWeight="800">
            , the bus arrived.
          </text>
          <text x={60} y={432} fill="#a7f3d0" fontSize="18" fontWeight="700">
            Tem sujeito + verbo conjugado logo depois? Use Although!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  // s4-past-perfect — kinetic "If" removal + "Had" jumping to front!
  const swapT = seg(p, 0.36, 0.3);
  const strikeIf = seg(p, 0.24, 0.2);
  return (
    <g fontFamily={FONT_FAMILY}>
      <AnimatedCard
        x={36}
        y={80}
        w={888}
        h={250}
        accent={accent}
        title="PAST PERFECT & INVERSÃO FORMAL (SEM 'IF')"
        badge="NÍVEL 5"
        progress={p}
        enterAt={0.02}
      >
        {/* "If" gets struck out and fades */}
        <WordTile
          text="If"
          x={60}
          y={168}
          w={80}
          h={64}
          color="#fb7185"
          bg="#4c0519"
          fontSize={26}
          strikeT={strikeIf}
          opacityScale={1 - swapT * 0.78}
          progress={p}
          enterAt={0.06}
        />
        {/* "the team" shifts slightly right as "Had" leaps into slot 1 */}
        <WordTile
          text="the team"
          x={156}
          toX={192}
          y={168}
          toY={168}
          moveT={swapT}
          w={178}
          h={64}
          color="#38bdf8"
          bg="#0c2d48"
          fontSize={25}
          progress={p}
          enterAt={0.1}
        />
        {/* "had" leaps over "the team" to slot 1 and capitalizes to "Had"! */}
        <WordTile
          text={swapT > 0.5 ? "Had" : "had"}
          x={350}
          toX={60}
          y={168}
          toY={168}
          moveT={swapT}
          w={116}
          h={64}
          color={accent}
          bg="#3b0764"
          fontSize={28}
          active={swapT > 0.08}
          progress={p}
          enterAt={0.14}
        />
        <WordTile
          text="calibrated the sensor,"
          x={482}
          toX={386}
          y={168}
          toY={168}
          moveT={swapT}
          w={356}
          h={64}
          color="#34d399"
          bg="#064e3b"
          fontSize={23}
          progress={p}
          enterAt={0.18}
        />
        <text x={60} y={292} fill="#ddd6fe" fontSize="20" fontWeight="800" opacity={swapT}>
          ↑ &quot;Had&quot; pula para a frente e substitui o &quot;If&quot; com o MESMO sentido!
        </text>
      </AnimatedCard>

      <AnimatedCard
        x={36}
        y={352}
        w={746}
        h={108}
        accent="#34d399"
        fill="url(#eltis-card-emerald)"
        title="RESULTADO COMPLETO"
        progress={p}
        enterAt={0.62}
      >
        <text x={58} y={430} fill="#ffffff" fontSize="22" fontWeight="900">
          Had the team calibrated the sensor, errors would drop.
        </text>
      </AnimatedCard>
    </g>
  );
}

function SceneEp05({ sceneId, p, accent }: { sceneId: string; p: number; accent: string }) {
  if (sceneId === "s1-pergunta-primeiro") {
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={78}
          w={888}
          h={86}
          accent="#34d399"
          title="PASSO 1 · LEIA A PERGUNTA ANTES DE MERGULHAR NO TEXTO"
          progress={p}
          enterAt={0.02}
        >
          <text x={58} y={146} fill="#ffffff" fontSize="21" fontWeight="900">
            Radar ligado: &quot;Why did coastal kelp decline in summer?&quot;
          </text>
        </AnimatedCard>

        <ReadingSpotlight
          x={36}
          y={180}
          w={746}
          h={220}
          title="PASSO 2 · ESCANEIE ATÉ A EVIDÊNCIA EXATA"
          accent={accent}
          scanBar
          progress={p}
          lines={[
            { text: "Marine teams surveyed two bays from May to August.", dimAfter: 0.42 },
            {
              text: "Warm surface layers slowed nutrient flow to kelp.",
              bold: true,
              highlight: { startFrac: 0.0, endFrac: 0.86, color: "#34d399", at: 0.46 },
            },
            { text: "Boats recorded water depth every Thursday morning.", dimAfter: 0.42 },
          ]}
          callout={{ text: "Evidência travada sem reler o texto 2×! ✓", color: "#34d399", at: 0.64, y: 414 }}
        />
      </g>
    );
  }

  if (sceneId === "s2-texto-tabela") {
    const link = seg(p, 0.4, 0.3);
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={84}
          w={372}
          h={372}
          accent={accent}
          title="TABELA · KELP SURVEY"
          progress={p}
          enterAt={0.04}
        >
          <text x={58} y={156} fill="#94a3b8" fontSize="17" fontWeight="900">
            COVE        ·  CHANGE  ·  TEMP
          </text>
          <rect x={54} y={176} width={334} height={64} rx={12} fill="rgba(255,255,255,0.06)" />
          <text x={72} y={216} fill="#cbd5e1" fontSize="19" fontWeight="700">
            North Cove   +18%     12°C
          </text>
          <rect
            x={54}
            y={258}
            width={334}
            height={74}
            rx={12}
            fill="url(#eltis-card-emerald)"
            stroke="#34d399"
            strokeWidth={2.5}
          />
          <text x={72} y={302} fill="#ffffff" fontSize="20" fontWeight="900">
            South Cove   −24%     18°C
          </text>
          <text x={58} y={386} fill="#a7f3d0" fontSize="17.5" fontWeight="800">
            1º Ache a linha certa na tabela
          </text>
          <text x={58} y={416} fill="#cbd5e1" fontSize="17" fontWeight="700">
            (queda de −24% aos 18°C)
          </text>
        </AnimatedCard>

        <ConnectorArc
          d="M 392 296 Q 436 296 456 238"
          color="#34d399"
          progress={p}
          startAt={0.36}
          span={0.26}
          strokeWidth={4.2}
          markerEnd="arrow-green"
        />

        <AnimatedCard
          x={460}
          y={84}
          w={322}
          h={372}
          accent="#38bdf8"
          title="PARÁGRAFO CAUSAL"
          progress={p}
          enterAt={0.36}
          active={link > 0.35}
        >
          <text x={482} y={174} fill="#ffffff" fontSize="22" fontWeight="900">
            &quot;Above 17°C,
          </text>
          <text x={482} y={208} fill="#ffffff" fontSize="22" fontWeight="900">
            nutrient uptake
          </text>
          <text x={482} y={242} fill="#ffffff" fontSize="22" fontWeight="900">
            slows sharply.&quot;
          </text>

          <rect
            x={480}
            y={286}
            width={280}
            height={136}
            rx={14}
            fill="url(#eltis-card-emerald)"
            stroke="#34d399"
            opacity={seg(p, 0.58, 0.24)}
          />
          <text x={498} y={332} fill="#6ee7b7" fontSize="18" fontWeight="900" opacity={seg(p, 0.6, 0.22)}>
            TABELA + TEXTO ✓
          </text>
          <text x={498} y={366} fill="#ffffff" fontSize="18" fontWeight="700" opacity={seg(p, 0.62, 0.22)}>
            18°C passa de 17°C →
          </text>
          <text x={498} y={396} fill="#ffffff" fontSize="18" fontWeight="700" opacity={seg(p, 0.62, 0.22)}>
            explica a queda!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "s3-vocab-contexto") {
    return (
      <g fontFamily={FONT_FAMILY}>
        <ReadingSpotlight
          x={36}
          y={84}
          w={888}
          h={180}
          title="VOCABULÁRIO PELO CONTEXTO · SEM TRADUÇÃO LITERAL"
          accent={accent}
          progress={p}
          lines={[
            {
              text: "Although the early data looked promising,",
              highlight: { startFrac: 0.0, endFrac: 0.22, color: "#fbbf24", at: 0.24 },
            },
            {
              text: "the researchers remained tentative.",
              bold: true,
              highlight: { startFrac: 0.64, endFrac: 0.96, color: "#34d399", at: 0.44 },
            },
          ]}
        />

        <AnimatedCard
          x={36}
          y={288}
          w={362}
          h={168}
          accent="#fbbf24"
          fill="url(#eltis-card-amber)"
          title="1. PISTA DE CONTRASTE"
          progress={p}
          enterAt={0.32}
        >
          <text x={58} y={366} fill="#ffffff" fontSize="22" fontWeight="900">
            &quot;Although&quot; vira o sentido
          </text>
          <text x={58} y={404} fill="#fde68a" fontSize="18" fontWeight="700">
            Promissor ↔ Cautela!
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={418}
          y={288}
          w={364}
          h={168}
          accent="#34d399"
          fill="url(#eltis-card-emerald)"
          title="2. SIGNIFICADO EXATO ✓"
          progress={p}
          enterAt={0.56}
          active={p > 0.62}
        >
          <text x={440} y={366} fill="#ffffff" fontSize="23" fontWeight="900">
            tentative = cauteloso
          </text>
          <text x={440} y={404} fill="#a7f3d0" fontSize="18" fontWeight="700">
            Teste a opção direto na frase!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  // s4-entrelinhas
  return (
    <g fontFamily={FONT_FAMILY}>
      <AnimatedCard
        x={36}
        y={84}
        w={888}
        h={148}
        accent="#38bdf8"
        title="GESTO CONCRETO NO TEXTO"
        progress={p}
        enterAt={0.06}
      >
        <text x={60} y={168} fill="#ffffff" fontSize="25" fontWeight="900">
          &quot;Maya folded her lab sheet twice before knocking.&quot;
        </text>
        <text x={60} y={206} fill="#bae6fd" fontSize="18" fontWeight="700">
          O texto mostra o gesto físico em vez de dizer o adjetivo direto.
        </text>
      </AnimatedCard>

      <ConnectorArc
        d="M 409 236 L 409 286"
        color="#34d399"
        progress={p}
        startAt={0.36}
        span={0.18}
        strokeWidth={4.5}
        markerEnd="arrow-green"
      />

      <AnimatedCard
        x={36}
        y={296}
        w={746}
        h={164}
        accent="#34d399"
        fill="url(#eltis-card-emerald)"
        title="INFERÊNCIA SEGURA (SEM INVENTAR HISTÓRIA) ✓"
        progress={p}
        enterAt={0.48}
        active={p > 0.56}
      >
        <text x={60} y={376} fill="#ffffff" fontSize="24" fontWeight="900">
          Ela estava hesitante / insegura ao entrar.
        </text>
        <text x={60} y={418} fill="#a7f3d0" fontSize="18.5" fontWeight="700">
          Ancore sempre numa pista real do trecho — corte exageros!
        </text>
      </AnimatedCard>
    </g>
  );
}

function SceneEp06({
  sceneId,
  p,
  accent,
  isPlaying,
}: {
  sceneId: string;
  p: number;
  accent: string;
  isPlaying: boolean;
}) {
  if (sceneId === "s1-extremos") {
    const cut1 = seg(p, 0.22, 0.22);
    const cut2 = seg(p, 0.44, 0.22);
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={78}
          w={888}
          h={76}
          accent={accent}
          progress={p}
          enterAt={0.02}
        >
          <text x={60} y={125} fill="#ffffff" fontSize="23" fontWeight="900">
            FILTRO ANTI-PEGADINHA · CORTE PALAVRAS ABSOLUTAS
          </text>
        </AnimatedCard>

        <WordTile
          text='× Extremo suspeito: "always / never"'
          x={36}
          y={174}
          w={888}
          h={74}
          color="#fb7185"
          bg="#4c0519"
          fontSize={23}
          strikeT={cut1}
          progress={p}
          enterAt={0.08}
        />
        <WordTile
          text='× Extremo suspeito: "completely / everyone"'
          x={36}
          y={266}
          w={888}
          h={74}
          color="#fb7185"
          bg="#4c0519"
          fontSize={23}
          strikeT={cut2}
          progress={p}
          enterAt={0.28}
        />
        <WordTile
          text='✓ Nuance acadêmica: "often / suggests that"'
          x={36}
          y={360}
          w={746}
          h={86}
          color="#34d399"
          bg="#064e3b"
          fontSize={24}
          active={p > 0.62}
          progress={p}
          enterAt={0.56}
        />
      </g>
    );
  }

  if (sceneId === "s2-eliminacao") {
    const cutA = seg(p, 0.18, 0.22);
    const cutC = seg(p, 0.44, 0.22);
    const pickD = seg(p, 0.68, 0.22);
    const opts = [
      { id: "A", label: "States students never need written labs", cut: cutA, win: 0 },
      { id: "B", label: "Mentions only the morning bell rule", cut: 0, win: 0 },
      { id: "C", label: "Reverses who sets up the microscope", cut: cutC, win: 0 },
      { id: "D", label: "Explains why warm coves lost kelp", cut: 0, win: pickD },
    ];
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={78}
          w={746}
          h={384}
          accent={accent}
          title="FERRAMENTA DE RISCAR (×) ANTES DE MARCAR"
          progress={p}
          enterAt={0.02}
        >
          {opts.map((opt, idx) => {
            const y = 138 + idx * 78;
            const isCut = opt.cut > 0.08;
            const isWin = opt.win > 0.08;
            return (
              <g key={opt.id}>
                <rect
                  x={58}
                  y={y}
                  width={702}
                  height={62}
                  rx={14}
                  fill={
                    isWin
                      ? "url(#eltis-card-emerald)"
                      : isCut
                        ? "url(#eltis-card-rose)"
                        : "rgba(255,255,255,0.06)"
                  }
                  stroke={isWin ? "#34d399" : isCut ? "#fb7185" : "rgba(255,255,255,0.18)"}
                  strokeWidth={isWin ? 2.6 : 1.8}
                />
                <text
                  x={80}
                  y={y + 39}
                  fill={isWin ? "#ffffff" : isCut ? "#fda4af" : "#f8fafc"}
                  fontSize="20"
                  fontWeight={isWin ? "900" : "700"}
                  opacity={isCut ? 0.6 : 1}
                >
                  {opt.id}) {opt.label}
                </text>
                {isCut && (
                  <>
                    <line
                      x1={76}
                      y1={y + 32}
                      x2={680}
                      y2={y + 32}
                      stroke="#fb7185"
                      strokeWidth={3.8}
                      strokeLinecap="round"
                      pathLength={1}
                      strokeDasharray={1}
                      strokeDashoffset={1 - opt.cut}
                    />
                    <text x={730} y={y + 40} textAnchor="middle" fill="#fb7185" fontSize="24" fontWeight="900">
                      ×
                    </text>
                  </>
                )}
                {isWin && (
                  <text x={730} y={y + 40} textAnchor="middle" fill="#34d399" fontSize="24" fontWeight="900">
                    ✓
                  </text>
                )}
              </g>
            );
          })}
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "s3-ritmo") {
    const fast = seg(p, 0.08, 0.36);
    const deep = seg(p, 0.42, 0.36);
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={84}
          w={362}
          h={374}
          accent="#38bdf8"
          title="RITMO RÁPIDO"
          progress={p}
          enterAt={0.04}
          active={p < 0.48}
        >
          <text x={60} y={214} fill="#ffffff" fontSize="58" fontWeight="900">
            ~{Math.round(35 * fast)}s
          </text>
          <rect x={60} y={240} width={312} height={14} rx={7} fill="rgba(56,189,248,0.18)" />
          <rect x={60} y={240} width={170 * fast} height={14} rx={7} fill="#38bdf8" />
          <text x={60} y={302} fill="#bae6fd" fontSize="21" fontWeight="900">
            Gramática &amp; Vocab
          </text>
          <text x={60} y={346} fill="#e2e8f0" fontSize="18" fontWeight="600">
            Corte preposições e olhe
          </text>
          <text x={60} y={376} fill="#e2e8f0" fontSize="18" fontWeight="600">
            logo após a lacuna!
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={418}
          y={84}
          w={364}
          h={374}
          accent="#34d399"
          fill="url(#eltis-card-emerald)"
          title="FOLGA INTELIGENTE"
          progress={p}
          enterAt={0.38}
          active={p >= 0.48}
        >
          <text x={442} y={214} fill="#ffffff" fontSize="58" fontWeight="900">
            ~{Math.round(65 * deep)}s
          </text>
          <rect x={442} y={240} width={314} height={14} rx={7} fill="rgba(52,211,153,0.18)" />
          <rect x={442} y={240} width={314 * deep} height={14} rx={7} fill="#34d399" />
          <text x={442} y={302} fill="#a7f3d0" fontSize="21" fontWeight="900">
            Textos &amp; Tabelas
          </text>
          <text x={442} y={346} fill="#ecfdf5" fontSize="18" fontWeight="600">
            O tempo salvo garante
          </text>
          <text x={442} y={376} fill="#ecfdf5" fontSize="18" fontWeight="600">
            leitura calma e segura!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  return (
    <TakeawayChecklist
      title="CICLO COMPLETO PARA BATER NÍVEL 5 (704+)"
      items={[
        { head: "1. Aulas dominadas", detail: "Você já conhece as regras e armadilhas do ELTiS.", color: "#34d399" },
        { head: "2. Treino por micro-habilidade", detail: "Pratique seu eixo prioritário no botão abaixo.", color: "#38bdf8" },
        { head: "3. Simulado Cronometrado (24q)", detail: "Valide ritmo real e confira sua nota estimada!", color: accent },
      ]}
      ctaText="Pronta para o Simulado? Clique nos botões abaixo!"
      progress={p}
      accent={accent}
      isPlaying={isPlaying}
    />
  );
}

/* ============================================================================
 * TRACK 1: AULAS DE INGLÊS — FN01 .. FN08 (8 × 7 = 56 KINETIC SCENES)
 * Synced 1-to-1 with src/lib/eltis-video-episodes.ts
 * ========================================================================== */

type FnSceneProps = {
  sceneId: string;
  sceneIndex: number;
  p: number;
  accent: string;
  isPlaying: boolean;
};

/* ---------------- FN01: SIMPLE PAST NA PRÁTICA (7 SCENES) ---------------- */

function SceneFn01({ sceneId, sceneIndex, p, accent, isPlaying }: FnSceneProps) {
  if (sceneId === "fn01-s1-gancho" || (sceneId.startsWith("fn01") && sceneIndex === 0)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={78}
          w={888}
          h={92}
          accent={accent}
          title="SIMPLE PAST · FOTO CONGELADA NO ÁLBUM"
          badge="TEMPO FECHADO"
          progress={p}
          enterAt={0.02}
        >
          <text x={58} y={150} fill="#ffffff" fontSize="24" fontWeight="900">
            Começou e terminou lá atrás — porta fechada antes do AGORA!
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={36}
          y={186}
          w={746}
          h={278}
          accent={accent}
          progress={p}
          enterAt={0.08}
        >
          <TimelineTrack
            x={72}
            y={308}
            w={674}
            progress={p}
            startAt={0.12}
            accent={accent}
            nowRatio={0.78}
            showFuture={false}
            isPlaying={isPlaying}
            events={[
              {
                ratio: 0.34,
                label: "AÇÃO CONCLUÍDA ✓",
                sublabel: "PASSADO FECHADO",
                color: accent,
                at: 0.28,
              },
            ]}
          />
          {/* Closed barrier wall between past action and NOW */}
          <line
            x1={476}
            y1={262}
            x2={476}
            y2={352}
            stroke="#fb7185"
            strokeWidth={3.5}
            strokeDasharray="6 4"
            opacity={seg(p, 0.44, 0.2)}
          />

          <WordTile text="yesterday" x={66} y={390} w={172} h={50} color={accent} bg="#0c2d48" fontSize={20} progress={p} enterAt={0.54} />
          <WordTile text="last week" x={256} y={390} w={172} h={50} color="#34d399" bg="#064e3b" fontSize={20} progress={p} enterAt={0.64} />
          <WordTile text="in 2022" x={446} y={390} w={156} h={50} color="#fbbf24" bg="#451a03" fontSize={20} progress={p} enterAt={0.74} />
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn01-s2-mecanica" || (sceneId.startsWith("fn01") && sceneIndex === 1)) {
    const snapEd = seg(p, 0.16, 0.22);
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={78}
          w={888}
          h={174}
          accent="#34d399"
          title="1. AFIRMATIVA (+) · REGULARES (-ED) & IRREGULARES"
          progress={p}
          enterAt={0.02}
          active={p < 0.42}
        >
          {/* Animated -ed snapping onto finish */}
          <WordTile text="finish" x={60} y={136} w={132} h={54} color="#34d399" bg="#064e3b" fontSize={24} progress={p} enterAt={0.06} />
          <WordTile
            text="-ed"
            x={256}
            toX={188}
            y={136}
            toY={136}
            moveT={snapEd}
            w={78}
            h={54}
            color="#fbbf24"
            bg="#451a03"
            fontSize={24}
            active={snapEd > 0.1 && snapEd < 0.95}
            progress={p}
            enterAt={0.1}
          />
          <text x={286} y={170} fill="#a7f3d0" fontSize="20" fontWeight="900" opacity={snapEd}>
            → finished / studied
          </text>

          <WordTile text="go → went" x={524} y={136} w={172} h={54} color={accent} bg="#0c2d48" fontSize={20} progress={p} enterAt={0.24} />
          <WordTile text="write → wrote" x={710} y={136} w={194} h={54} color="#c084fc" bg="#2e1065" fontSize={20} progress={p} enterAt={0.3} />
          <text x={60} y={228} fill="#cbd5e1" fontSize="18" fontWeight="700" opacity={seg(p, 0.28, 0.18)}>
            Irregulares essenciais: go → went  ·  write → wrote  ·  see → saw
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={36}
          y={272}
          w={386}
          h={190}
          accent="#fb7185"
          title="2. NEGATIVA (−) & PERGUNTA (?)"
          progress={p}
          enterAt={0.4}
          active={p >= 0.42 && p < 0.72}
        >
          <text x={58} y={350} fill="#ffffff" fontSize="22" fontWeight="900">
            didn&apos;t + VERBO BASE
          </text>
          <text x={58} y={388} fill="#ffffff" fontSize="22" fontWeight="900">
            Did + sujeito + BASE?
          </text>
          <text x={58} y={432} fill="#fda4af" fontSize="17.5" fontWeight="800">
            O &quot;did&quot; já carrega o passado!
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={438}
          y={272}
          w={344}
          h={190}
          accent={accent}
          title="3. TO BE (SEM 'DID'!)"
          progress={p}
          enterAt={0.68}
          active={p >= 0.72}
        >
          <text x={460} y={350} fill="#ffffff" fontSize="22" fontWeight="900">
            I / He / She / It → WAS
          </text>
          <text x={460} y={388} fill="#ffffff" fontSize="22" fontWeight="900">
            You / We / They → WERE
          </text>
          <text x={460} y={432} fill="#bae6fd" fontSize="17.5" fontWeight="800">
            Trabalha sozinho (wasn&apos;t / weren&apos;t)
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn01-s3-transformacao" || (sceneId.startsWith("fn01") && sceneIndex === 2)) {
    const negT = seg(p, 0.3, 0.16);
    const qT = seg(p, 0.6, 0.16);
    const isNeg = p >= 0.3 && p < 0.6;
    const isQ = p >= 0.6;
    const modeTitle = isQ
      ? "PASSO 3 · PERGUNTA (?): 'DID' PULA PARA A FRENTE!"
      : isNeg
        ? "PASSO 2 · NEGATIVA (−): ENTRA 'DIDN'T', VERBO VOLTA À BASE!"
        : "PASSO 1 · AFIRMATIVA (+): VERBO IRREGULAR NO PASSADO";
    const mayaX = lerp(56, 188, qT);
    const auxX = lerp(200, 56, qT);
    const auxY = lerp(116, 178, negT);
    const verbX = lerp(200, lerp(354, 332, qT), negT);
    const objX = lerp(356, lerp(508, 486, qT), negT);

    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={78}
          w={888}
          h={244}
          accent={isQ ? "#38bdf8" : isNeg ? "#fb7185" : "#34d399"}
          title={modeTitle}
          badge={isQ ? "PERGUNTA ?" : isNeg ? "NEGATIVA −" : "AFIRMATIVA +"}
          progress={p}
          enterAt={0.02}
        >
          {/* Maya tile */}
          <WordTile
            text="Maya"
            x={mayaX}
            y={178}
            w={128}
            h={66}
            color="#38bdf8"
            bg="#0c2d48"
            fontSize={26}
            progress={p}
            enterAt={0.04}
          />
          {/* Auxiliary tile: drops in as didn't, then leaps to slot 1 as Did! */}
          {negT > 0.02 && (
            <WordTile
              text={qT > 0.45 ? "Did" : "didn't"}
              badge={qT > 0.45 ? "AUXILIAR" : "CARREGA O PASSADO"}
              x={auxX}
              y={auxY}
              w={qT > 0.45 ? 116 : 138}
              h={66}
              color={qT > 0.45 ? "#38bdf8" : "#fb7185"}
              bg={qT > 0.45 ? "#0c2d48" : "#4c0519"}
              fontSize={26}
              active
              progress={1}
            />
          )}
          {/* Verb tile: wrote -> write! */}
          <WordTile
            text={negT > 0.45 ? "write" : "wrote"}
            badge={negT > 0.45 ? "FORMA BASE ✓" : "PASSADO"}
            x={verbX}
            y={178}
            w={138}
            h={66}
            color={negT > 0.45 ? "#34d399" : "#fbbf24"}
            bg={negT > 0.45 ? "#064e3b" : "#451a03"}
            fontSize={26}
            active={negT > 0.35 && negT < 0.95}
            progress={p}
            enterAt={0.08}
          />
          {/* Object tile */}
          <WordTile
            text={isQ ? "the report?" : "the report."}
            x={objX}
            y={178}
            w={248}
            h={66}
            color="#94a3b8"
            bg="#0f172a"
            fontSize={25}
            progress={p}
            enterAt={0.12}
          />

          <text x={56} y={294} fill="#e2e8f0" fontSize="19" fontWeight="800">
            {isQ
              ? "Did + Maya + write (base) → mesma regra na pergunta!"
              : isNeg
                ? "Entrou didn't → wrote volta imediatamente para write!"
                : "Afirmativa usa o passado direto: Maya wrote the report yesterday."}
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={36}
          y={342}
          w={746}
          h={120}
          accent="#fbbf24"
          title="E COM O VERBO TO BE (SEM 'DID'):"
          progress={p}
          enterAt={0.78}
        >
          <text x={58} y={414} fill="#ffffff" fontSize="23" fontWeight="900">
            The notes WERE clear.  →  The notes WEREN&apos;T clear.
          </text>
          <text x={58} y={446} fill="#fde68a" fontSize="17" fontWeight="700">
            Verbo to be faz negativa e pergunta sozinho!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn01-s4-contexto" || (sceneId.startsWith("fn01") && sceneIndex === 3)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <ReadingSpotlight
          x={36}
          y={80}
          w={888}
          h={242}
          title="RELATÓRIO DE CIÊNCIAS · SIMPLE PAST NO ELTiS"
          accent={accent}
          scanBar
          progress={p}
          lines={[
            {
              text: "Last Friday, our class tested two water samples.",
              bold: true,
              highlight: { startFrac: 0.0, endFrac: 0.26, color: "#fbbf24", at: 0.16 },
            },
            {
              text: "The first sample stayed clear, so we recorded the data",
              highlight: { startFrac: 0.3, endFrac: 0.94, color: "#38bdf8", at: 0.4 },
            },
            {
              text: "and didn't repeat the trial.",
              bold: true,
              highlight: { startFrac: 0.14, endFrac: 0.72, color: "#34d399", at: 0.62 },
            },
          ]}
        />

        <AnimatedCard
          x={36}
          y={342}
          w={746}
          h={120}
          accent="#34d399"
          fill="url(#eltis-card-emerald)"
          title="MAPA DOS VERBOS NO TEXTO"
          progress={p}
          enterAt={0.5}
        >
          <text x={58} y={412} fill="#ffffff" fontSize="21" fontWeight="900">
            Last Friday (pista) → tested · stayed · recorded · didn&apos;t repeat
          </text>
          <text x={58} y={444} fill="#a7f3d0" fontSize="17.5" fontWeight="700">
            Todos em linha reta no passado — e &quot;repeat&quot; na base após didn&apos;t! ✓
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn01-s5-armadilha" || (sceneId.startsWith("fn01") && sceneIndex === 4)) {
    return (
      <g>
        <GrammarStrike
          x={36}
          y={78}
          w={746}
          compact
          wrongTag="ARMADILHA 1 · DOBRAR O PASSADO"
          wrong="She didn't went.  /  Did you studied?"
          rightTag="FORMA CERTA ✓"
          right="She didn't go.  /  Did you study?"
          tip="O 'did' já carrega o passado → verbo principal volta à forma base!"
          progress={p}
          enterAt={0.02}
          strikeAt={0.18}
          fixAt={0.32}
        />
        <GrammarStrike
          x={36}
          y={274}
          w={746}
          compact
          wrongTag="ARMADILHA 2 · MISTURAR DID + WAS/WERE"
          wrong="Did you was late?"
          rightTag="FORMA CERTA ✓"
          right="Were you late?"
          tip="O verbo TO BE faz a própria pergunta sem usar 'did'!"
          progress={p}
          enterAt={0.5}
          strikeAt={0.64}
          fixAt={0.76}
        />
      </g>
    );
  }

  if (sceneId === "fn01-s6-desafio" || (sceneId.startsWith("fn01") && sceneIndex === 5)) {
    return (
      <ChallengeReveal
        promptLine1="Yesterday, the biology club ___ (not / bring)"
        promptLine2="the microscope."
        options={[
          { label: "didn't brought", isCorrect: false },
          { label: "didn't bring", isCorrect: true },
        ]}
        clueText="'yesterday' (passado fechado) + 'didn't' já carrega o passado!"
        answer="didn't bring"
        explanation="Depois de didn't, o verbo principal fica SEMPRE na forma base (bring)!"
        progress={p}
        isPlaying={isPlaying}
        accent={accent}
      />
    );
  }

  return (
    <TakeawayChecklist
      title="RESUMO DE BOLSO · SIMPLE PAST"
      items={[
        { head: "1. Tempo fechado = Simple Past", detail: "yesterday, last week, in 2022 → foto fechada no passado.", color: accent },
        { head: "2. Did / didn't devolve o verbo à base", detail: "didn't go, Did you study? — nunca dobre o passado!", color: "#34d399" },
        { head: "3. Was / were trabalha sem did", detail: "Were you late? The notes weren't clear.", color: "#fbbf24" },
      ]}
      ctaText="Clique abaixo: Praticar Fácil (1–2) e Modelo ELTiS (3–5)!"
      progress={p}
      accent={accent}
      isPlaying={isPlaying}
    />
  );
}

/* -------- FN02: SIMPLE PRESENT VS. PRESENT CONTINUOUS (7 SCENES) --------- */

function SceneFn02({ sceneId, sceneIndex, p, accent, isPlaying }: FnSceneProps) {
  if (sceneId === "fn02-s1-gancho" || (sceneId.startsWith("fn02") && sceneIndex === 0)) {
    const livePulse = isPlaying ? 1 + 0.16 * Math.sin(p * Math.PI * 14) : 1;
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={80}
          w={362}
          h={380}
          accent={accent}
          title="SIMPLE PRESENT"
          badge="MURAL FIXO"
          progress={p}
          enterAt={0.04}
          active={p < 0.48}
        >
          <text x={58} y={164} fill="#ffffff" fontSize="24" fontWeight="900">
            Rotinas, Horários
          </text>
          <text x={58} y={196} fill="#ffffff" fontSize="24" fontWeight="900">
            &amp; Fatos Científicos
          </text>
          <text x={58} y={248} fill="#a7f3d0" fontSize="18" fontWeight="700">
            • Sempre verdade / hábito
          </text>
          <text x={58} y={282} fill="#a7f3d0" fontSize="18" fontWeight="700">
            • Leis da natureza
          </text>
          <rect x={58} y={322} width={318} height={110} rx={14} fill="rgba(52,211,153,0.16)" stroke={accent} />
          <text x={76} y={358} fill="#6ee7b7" fontSize="16.5" fontWeight="900">
            every day · usually · normally
          </text>
          <text x={76} y={402} fill="#ffffff" fontSize="21" fontWeight="900">
            &quot;Water boils at 100°C.&quot;
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={418}
          y={80}
          w={364}
          h={380}
          accent="#38bdf8"
          title="PRESENT CONTINUOUS"
          progress={p}
          enterAt={0.42}
          active={p >= 0.48}
        >
          {/* Pulsing LIVE indicator */}
          <g transform={popTransform(724, 108, livePulse)}>
            <rect x={682} y={92} width={82} height={30} rx={15} fill="#ef4444" />
            <circle cx={698} cy={107} r={5} fill="#ffffff" />
            <text x={732} y={113} textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="900">
              LIVE
            </text>
          </g>
          <text x={440} y={164} fill="#ffffff" fontSize="24" fontWeight="900">
            Câmera Ao Vivo
          </text>
          <text x={440} y={196} fill="#ffffff" fontSize="24" fontWeight="900">
            ou Temporário
          </text>
          <text x={440} y={248} fill="#bae6fd" fontSize="18" fontWeight="700">
            • Acontecendo AGORA
          </text>
          <text x={440} y={282} fill="#bae6fd" fontSize="18" fontWeight="700">
            • Projeto desta semana
          </text>
          <rect x={440} y={322} width={320} height={110} rx={14} fill="rgba(56,189,248,0.16)" stroke="#38bdf8" />
          <text x={458} y={358} fill="#7dd3fc" fontSize="16.5" fontWeight="900">
            right now · today · this week
          </text>
          <text x={458} y={402} fill="#ffffff" fontSize="20" fontWeight="900">
            &quot;They are testing it now.&quot;
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn02-s2-mecanica" || (sceneId.startsWith("fn02") && sceneIndex === 1)) {
    const snapS = seg(p, 0.2, 0.24);
    const lockT = seg(p, 0.62, 0.24);
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={78}
          w={888}
          h={178}
          accent={accent}
          title="FÓRMULA 1 · SIMPLE PRESENT (REGRA DO -S EM HE / SHE / IT)"
          progress={p}
          enterAt={0.02}
          active={p < 0.5}
        >
          <WordTile text="He / She / It" x={58} y={136} w={196} h={54} color={accent} bg="#064e3b" fontSize={22} progress={p} enterAt={0.06} />
          <WordTile text="arrive" x={274} y={136} w={132} h={54} color="#38bdf8" bg="#0c2d48" fontSize={24} progress={p} enterAt={0.12} />
          <WordTile
            text="-s"
            x={470}
            toX={402}
            y={136}
            toY={136}
            moveT={snapS}
            w={62}
            h={54}
            color="#fbbf24"
            bg="#451a03"
            fontSize={24}
            active={snapS > 0.1}
            progress={p}
            enterAt={0.16}
          />
          <text x={488} y={170} fill="#ffffff" fontSize="21" fontWeight="900" opacity={snapS}>
            → the bus arrives · she studies
          </text>
          <text x={58} y={232} fill="#a7f3d0" fontSize="18" fontWeight="700" opacity={seg(p, 0.34, 0.18)}>
            Negativa/Pergunta: do / don&apos;t  ·  does / doesn&apos;t (verbo perde o -s!)
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={36}
          y={274}
          w={746}
          h={188}
          accent="#38bdf8"
          title="FÓRMULA 2 · PRESENT CONTINUOUS (2 PEÇAS INSEPARÁVEIS!)"
          progress={p}
          enterAt={0.46}
          active={p >= 0.5}
        >
          <WordTile text="am / is / are" x={58} y={338} w={218} h={62} color="#38bdf8" bg="#0c2d48" fontSize={24} active={lockT > 0.2} progress={p} enterAt={0.5} />
          <text x={304} y={378} textAnchor="middle" fill="#fbbf24" fontSize="30" fontWeight="900" opacity={lockT}>
            +
          </text>
          <WordTile text="verbo-ING" x={336} y={338} w={210} h={62} color="#fbbf24" bg="#451a03" fontSize={24} active={lockT > 0.2} progress={p} enterAt={0.56} />
          <ConnectorArc d="M 167 404 Q 304 446 441 404" color="#34d399" progress={p} startAt={0.64} span={0.22} strokeWidth={3.8} />
          <text x={568} y={368} fill="#ffffff" fontSize="19" fontWeight="900" opacity={lockT}>
            She IS reading ✓
          </text>
          <text x={568} y={398} fill="#fda4af" fontSize="18" fontWeight="800" opacity={lockT}>
            She reading ×
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn02-s3-transformacao" || (sceneId.startsWith("fn02") && sceneIndex === 2)) {
    const negRot = seg(p, 0.28, 0.16);
    const livePhase = seg(p, 0.5, 0.18);
    const negLive = seg(p, 0.78, 0.16);
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={78}
          w={888}
          h={176}
          accent={accent}
          title="ROTINA · TODA TERÇA-FEIRA (SIMPLE PRESENT)"
          badge={negRot > 0.5 ? "NEGATIVA (−)" : "AFIRMATIVA (+)"}
          progress={p}
          enterAt={0.02}
          active={p < 0.5}
        >
          <WordTile text="Every Tuesday," x={56} y={134} w={216} h={56} color={accent} bg="#064e3b" fontSize={21} progress={p} enterAt={0.05} />
          <WordTile text="Leo" x={284} y={134} w={88} h={56} color="#38bdf8" bg="#0c2d48" fontSize={23} progress={p} enterAt={0.08} />
          <WordTile
            text={negRot > 0.5 ? "doesn't read" : "reads"}
            x={384}
            y={134}
            w={negRot > 0.5 ? 204 : 124}
            h={56}
            color={negRot > 0.5 ? "#fb7185" : "#fbbf24"}
            bg={negRot > 0.5 ? "#4c0519" : "#451a03"}
            fontSize={23}
            active
            progress={p}
            enterAt={0.12}
          />
          <text x={negRot > 0.5 ? 602 : 524} y={170} fill="#e2e8f0" fontSize="22" fontWeight="800">
            in the library.
          </text>
          <text x={56} y={230} fill="#a7f3d0" fontSize="18" fontWeight="700">
            {negRot > 0.5 ? "Com doesn't, 'reads' perde o -s e volta para 'read'!" : "Leo = he + rotina (Every Tuesday) → 'reads' com -s!"}
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={36}
          y={274}
          w={746}
          h={188}
          accent="#38bdf8"
          title="CÂMERA AO VIVO AGORA (PRESENT CONTINUOUS)"
          badge={negLive > 0.5 ? "NEGATIVA (−)" : "AO VIVO ●"}
          progress={p}
          enterAt={0.48}
          active={livePhase > 0.2}
        >
          <WordTile text="Right now," x={56} y={334} w={162} h={56} color="#fb7185" bg="#4c0519" fontSize={21} progress={p} enterAt={0.5} />
          <WordTile text="Leo" x={230} y={334} w={82} h={56} color="#38bdf8" bg="#0c2d48" fontSize={22} progress={p} enterAt={0.54} />
          <WordTile
            text={negLive > 0.5 ? "isn't reading" : "is reading"}
            x={324}
            y={334}
            w={206}
            h={56}
            color={negLive > 0.5 ? "#fb7185" : "#34d399"}
            bg={negLive > 0.5 ? "#4c0519" : "#064e3b"}
            fontSize={22}
            active
            progress={p}
            enterAt={0.58}
          />
          <text x={544} y={370} fill="#ffffff" fontSize="21" fontWeight="800">
            a physics guide.
          </text>
          <text x={56} y={432} fill="#bae6fd" fontSize="18" fontWeight="700">
            Entrou &quot;Right now&quot; → trocamos direto para is / isn&apos;t + reading!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn02-s4-contexto" || (sceneId.startsWith("fn02") && sceneIndex === 3)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <ReadingSpotlight
          x={36}
          y={80}
          w={888}
          h={226}
          title="AULA DE CIÊNCIAS · OS DOIS PRESENTES LADO A LADO"
          accent={accent}
          scanBar
          progress={p}
          lines={[
            {
              text: "Plants normally absorb sunlight through their leaves.",
              bold: true,
              highlight: { startFrac: 0.14, endFrac: 0.48, color: "#34d399", at: 0.2 },
            },
            {
              text: "This week, our class is measuring how shade slows",
              bold: true,
              highlight: { startFrac: 0.0, endFrac: 0.68, color: "#38bdf8", at: 0.52 },
            },
            { text: "that process." },
          ]}
        />

        <AnimatedCard x={36} y={326} w={362} h={136} accent="#34d399" title="LEI GERAL DA BIOLOGIA" progress={p} enterAt={0.3}>
          <text x={58} y={396} fill="#ffffff" fontSize="21" fontWeight="900">
            normally → absorb
          </text>
          <text x={58} y={432} fill="#a7f3d0" fontSize="17" fontWeight="700">
            Fato sempre verdadeiro!
          </text>
        </AnimatedCard>

        <AnimatedCard x={418} y={326} w={364} h={136} accent="#38bdf8" title="EXPERIMENTO TEMPORÁRIO" progress={p} enterAt={0.58}>
          <text x={440} y={396} fill="#ffffff" fontSize="21" fontWeight="900">
            This week → is measuring
          </text>
          <text x={440} y={432} fill="#bae6fd" fontSize="17" fontWeight="700">
            Em andamento só esta semana!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn02-s5-armadilha" || (sceneId.startsWith("fn02") && sceneIndex === 4)) {
    return (
      <g>
        <GrammarStrike
          x={36}
          y={78}
          w={746}
          compact
          wrongTag="ARMADILHA 1 · ESQUECER O -S EM OBJETOS (IT)"
          wrong="The sensor measure heat."
          rightTag="FORMA CERTA ✓"
          right="The sensor measures heat."
          tip="Sujeito singular (sensor / school / bus) = it → sempre leva -s!"
          progress={p}
          enterAt={0.02}
          strikeAt={0.18}
          fixAt={0.32}
        />
        <GrammarStrike
          x={36}
          y={274}
          w={746}
          compact
          wrongTag="ARMADILHA 2 · COLOCAR -ING EM VERBO DE ESTADO"
          wrong="I am knowing the answer."
          rightTag="FORMA CERTA ✓"
          right="I know the answer."
          tip="Verbos mentais (know, believe, understand, prefer) evitam -ing!"
          progress={p}
          enterAt={0.5}
          strikeAt={0.64}
          fixAt={0.76}
        />
      </g>
    );
  }

  if (sceneId === "fn02-s6-desafio" || (sceneId.startsWith("fn02") && sceneIndex === 5)) {
    return (
      <ChallengeReveal
        promptLine1="Usually Anna walks to school,"
        promptLine2="but today she ___ (take) the bus."
        options={[
          { label: "takes", isCorrect: false },
          { label: "is taking", isCorrect: true },
        ]}
        clueText="'Usually' marca rotina, mas 'but today' muda para ação temporária HOJE!"
        answer="is taking"
        explanation="Ação temporária acontecendo hoje pede am / is / are + verbo-ing!"
        progress={p}
        isPlaying={isPlaying}
        accent={accent}
      />
    );
  }

  return (
    <TakeawayChecklist
      title="RESUMO DE BOLSO · SIMPLE PRESENT vs CONTINUOUS"
      items={[
        { head: "1. Rotina e fatos = Simple Present", detail: "Sempre cheque o -s / -es com he, she e it!", color: accent },
        { head: "2. Agora ou esta semana = Continuous", detail: "Use sempre as 2 peças juntas: am / is / are + -ing.", color: "#38bdf8" },
        { head: "3. Verbos de estado sem -ing", detail: "know, believe, understand e prefer ficam no Simple Present.", color: "#fbbf24" },
      ]}
      ctaText="Clique abaixo: Praticar Fácil (1–2) e Modelo ELTiS (3–5)!"
      progress={p}
      accent={accent}
      isPlaying={isPlaying}
    />
  );
}

/* --------- FN03: PRESENT PERFECT VS. SIMPLE PAST (7 SCENES) -------------- */

function SceneFn03({ sceneId, sceneIndex, p, accent, isPlaying }: FnSceneProps) {
  if (sceneId === "fn03-s1-gancho" || (sceneId.startsWith("fn03") && sceneIndex === 0)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={78}
          w={888}
          h={174}
          accent="#94a3b8"
          title="SIMPLE PAST · PORTA FECHADA NO PASSADO"
          badge="ACABOU LÁ ATRÁS"
          progress={p}
          enterAt={0.04}
        >
          <text x={58} y={150} fill="#e2e8f0" fontSize="21" fontWeight="800">
            Foco em QUANDO aconteceu (in 2022, yesterday, last week)
          </text>
          <line x1={60} y1={206} x2={490} y2={206} stroke="#94a3b8" strokeWidth={4.5} strokeLinecap="round" />
          <circle cx={240} cy={206} r={13} fill="#38bdf8" stroke="#ffffff" strokeWidth={2.5} />
          <line x1={520} y1={174} x2={520} y2={236} stroke="#fb7185" strokeWidth={4} />
          <text x={544} y={214} fill="#fda4af" fontSize="18" fontWeight="900">
            PORTA FECHADA (sem ligação com hoje)
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={36}
          y={270}
          w={746}
          h={192}
          accent={accent}
          title="PRESENT PERFECT · PONTE DO PASSADO ATÉ O AGORA"
          badge="VALE HOJE ✓"
          progress={p}
          enterAt={0.4}
          active={p > 0.45}
        >
          <TimelineTrack
            x={64}
            y={378}
            w={684}
            progress={p}
            startAt={0.44}
            accent={accent}
            nowRatio={0.82}
            showFuture={false}
            isPlaying={isPlaying}
            bridges={[
              {
                fromRatio: 0.22,
                toRatio: 0.82,
                label: "CONTINUA ATIVO ATÉ HOJE!",
                color: accent,
                at: 0.52,
                span: 0.3,
              },
            ]}
            events={[{ ratio: 0.22, label: "Começou", color: accent, at: 0.48 }]}
          />
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn03-s2-mecanica" || (sceneId.startsWith("fn03") && sceneIndex === 1)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={78}
          w={888}
          h={154}
          accent={accent}
          title="FÓRMULA DO PRESENT PERFECT"
          progress={p}
          enterAt={0.02}
        >
          <WordTile text="have / has" x={58} y={132} w={196} h={58} color={accent} bg="#500724" fontSize={26} progress={p} enterAt={0.06} />
          <text x={282} y={170} textAnchor="middle" fill="#ffffff" fontSize="30" fontWeight="900">
            +
          </text>
          <WordTile text="Particípio (3ª col.)" x={312} y={132} w={296} h={58} color="#34d399" bg="#064e3b" fontSize={24} progress={p} enterAt={0.14} />
          <text x={630} y={156} fill="#fbcfe8" fontSize="18" fontWeight="800">
            have finished
          </text>
          <text x={630} y={184} fill="#fbcfe8" fontSize="18" fontWeight="800">
            has studied / written
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={36}
          y={252}
          w={362}
          h={210}
          accent="#34d399"
          title="PISTAS DA PONTE (PERFECT)"
          progress={p}
          enterAt={0.36}
          active={p >= 0.36 && p < 0.7}
        >
          <text x={58} y={334} fill="#ffffff" fontSize="22" fontWeight="900">
            since · for · already
          </text>
          <text x={58} y={374} fill="#a7f3d0" fontSize="21" fontWeight="800">
            yet · ever · recently
          </text>
          <text x={58} y={424} fill="#cbd5e1" fontSize="17" fontWeight="700">
            since = início  ·  for = duração
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={418}
          y={252}
          w={364}
          h={210}
          accent="#38bdf8"
          title="PISTAS FECHADAS (PAST)"
          progress={p}
          enterAt={0.62}
          active={p >= 0.7}
        >
          <text x={440} y={334} fill="#ffffff" fontSize="22" fontWeight="900">
            yesterday · last month
          </text>
          <text x={440} y={374} fill="#bae6fd" fontSize="21" fontWeight="800">
            ago · in 2021 · on Monday
          </text>
          <text x={440} y={424} fill="#cbd5e1" fontSize="17" fontWeight="700">
            Data marcada = Simple Past!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn03-s3-transformacao" || (sceneId.startsWith("fn03") && sceneIndex === 2)) {
    const showBridge = p >= 0.36;
    const showFor = p >= 0.68;
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={78}
          w={888}
          h={106}
          accent={showBridge ? accent : "#38bdf8"}
          title={showFor ? "3. DURAÇÃO ATÉ HOJE (FOR)" : showBridge ? "2. PONTE ATÉ HOJE (SINCE)" : "1. PONTO FECHADO NO PASSADO"}
          progress={p}
          enterAt={0.02}
        >
          <text x={58} y={156} fill="#ffffff" fontSize="23" fontWeight="900">
            {showFor
              ? "The school HAS USED solar panels FOR FOUR YEARS."
              : showBridge
                ? "The school HAS USED solar panels SINCE 2022."
                : "The school INSTALLED solar panels IN 2022."}
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={36}
          y={202}
          w={746}
          h={260}
          accent={accent}
          progress={p}
          enterAt={0.08}
        >
          <TimelineTrack
            x={72}
            y={316}
            w={674}
            progress={p}
            startAt={0.08}
            accent={accent}
            nowRatio={0.8}
            showFuture={false}
            isPlaying={isPlaying}
            events={[
              {
                ratio: 0.24,
                label: "2022",
                sublabel: "installed (in 2022)",
                color: "#38bdf8",
                at: 0.14,
              },
            ]}
            bridges={[
              {
                fromRatio: 0.24,
                toRatio: 0.8,
                label: "has used (since 2022)",
                color: accent,
                at: 0.38,
                span: 0.26,
              },
            ]}
            brackets={[
              {
                fromRatio: 0.24,
                toRatio: 0.8,
                label: "for 4 years (duração até hoje!)",
                color: "#fbbf24",
                at: 0.68,
              },
            ]}
          />
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn03-s4-contexto" || (sceneId.startsWith("fn03") && sceneIndex === 3)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <ReadingSpotlight
          x={36}
          y={80}
          w={888}
          h={226}
          title="JORNAL ESCOLAR · SIMPLE PAST + PRESENT PERFECT JUNTOS"
          accent={accent}
          scanBar
          progress={p}
          lines={[
            {
              text: "In 2023, the robotics club won its first regional prize.",
              bold: true,
              highlight: { startFrac: 0.0, endFrac: 0.56, color: "#38bdf8", at: 0.2 },
            },
            {
              text: "Since then, twelve new students have joined the team.",
              bold: true,
              highlight: { startFrac: 0.0, endFrac: 0.84, color: "#f472b6", at: 0.52 },
            },
          ]}
        />

        <AnimatedCard x={36} y={326} w={362} h={136} accent="#38bdf8" title="1ª FRASE · DATA FECHADA" progress={p} enterAt={0.3}>
          <text x={58} y={396} fill="#ffffff" fontSize="22" fontWeight="900">
            In 2023 → won
          </text>
          <text x={58} y={432} fill="#bae6fd" fontSize="17" fontWeight="700">
            Ano específico = Simple Past
          </text>
        </AnimatedCard>

        <AnimatedCard x={418} y={326} w={364} h={136} accent={accent} title="2ª FRASE · PONTE ATÉ HOJE" progress={p} enterAt={0.58}>
          <text x={440} y={396} fill="#ffffff" fontSize="21" fontWeight="900">
            Since then → have joined
          </text>
          <text x={440} y={432} fill="#fbcfe8" fontSize="17" fontWeight="700">
            Equipe cresceu e continua! ✓
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn03-s5-armadilha" || (sceneId.startsWith("fn03") && sceneIndex === 4)) {
    return (
      <g>
        <GrammarStrike
          x={36}
          y={78}
          w={746}
          compact
          wrongTag="ARMADILHA 1 · HAVE COM DATA FECHADA"
          wrong="I have finished the essay yesterday."
          rightTag="FORMA CERTA ✓"
          right="I finished the essay yesterday."
          tip="Apareceu yesterday, last night ou ago? A porta fechou → Simple Past!"
          progress={p}
          enterAt={0.02}
          strikeAt={0.18}
          fixAt={0.32}
        />
        <GrammarStrike
          x={36}
          y={274}
          w={746}
          compact
          wrongTag="ARMADILHA 2 · PRESENTE SIMPLES PARA 'HÁ 3 ANOS'"
          wrong="I study here for 3 years."
          rightTag="FORMA CERTA ✓"
          right="I have studied here for 3 years."
          tip="Começou no passado e segue até hoje → obrigatório Present Perfect!"
          progress={p}
          enterAt={0.5}
          strikeAt={0.64}
          fixAt={0.76}
        />
      </g>
    );
  }

  if (sceneId === "fn03-s6-desafio" || (sceneId.startsWith("fn03") && sceneIndex === 5)) {
    return (
      <ChallengeReveal
        promptLine1="Our club ___ (collect) 200 books since March."
        options={[
          { label: "collected", isCorrect: false },
          { label: "has collected", isCorrect: true },
        ]}
        clueText="'since March' abre ponte até o presente + 'Our club' é singular (it)!"
        answer="has collected"
        explanation="since + ação ligada ao agora exige Present Perfect: has + particípio!"
        progress={p}
        isPlaying={isPlaying}
        accent={accent}
      />
    );
  }

  return (
    <TakeawayChecklist
      title="RESUMO DE BOLSO · PRESENT PERFECT vs SIMPLE PAST"
      items={[
        { head: "1. Data fechada = Simple Past", detail: "yesterday, ago, last month, in 2021 → porta fechada.", color: "#38bdf8" },
        { head: "2. Ponte até hoje = have/has + particípio", detail: "since, for, already, yet, ever, recently.", color: accent },
        { head: "3. Corte misturas proibidas!", detail: "Nunca junte have + yesterday nem presente simples + for 3 years.", color: "#34d399" },
      ]}
      ctaText="Clique abaixo: Praticar Fácil (1–2) e Modelo ELTiS (3–5)!"
      progress={p}
      accent={accent}
      isPlaying={isPlaying}
    />
  );
}

/* ----------- FN04: CONECTIVOS E RELAÇÕES ENTRE IDEIAS (7 SCENES) --------- */

function SceneFn04({ sceneId, sceneIndex, p, accent, isPlaying }: FnSceneProps) {
  if (sceneId === "fn04-s1-gancho" || (sceneId.startsWith("fn04") && sceneIndex === 0)) {
    const cards = [
      { label: "⇄ CONTRASTE", desc: "Virada de sentido", ex: "although · despite · however", color: "#f472b6", x: 36, y: 80, w: 434, at: 0.06 },
      { label: "← CAUSA", desc: "Motivo / porquê", ex: "because · since", color: "#38bdf8", x: 490, y: 80, w: 434, at: 0.26 },
      { label: "→ EFEITO", desc: "Consequência lógica", ex: "so · therefore", color: "#34d399", x: 36, y: 274, w: 362, at: 0.48 },
      { label: "◇ CONDIÇÃO", desc: "Regra / exceção", ex: "if · unless (= se não)", color: "#fbbf24", x: 418, y: 274, w: 364, at: 0.68 },
    ];
    return (
      <g fontFamily={FONT_FAMILY}>
        {cards.map((c) => (
          <AnimatedCard
            key={c.label}
            x={c.x}
            y={c.y}
            w={c.w}
            h={178}
            accent={c.color}
            title={c.label}
            progress={p}
            enterAt={c.at}
          >
            <text x={c.x + 22} y={c.y + 88} fill="#ffffff" fontSize="24" fontWeight="900">
              {c.desc}
            </text>
            <text x={c.x + 22} y={c.y + 138} fill={c.color} fontSize="19" fontWeight="800">
              {c.ex}
            </text>
          </AnimatedCard>
        ))}
      </g>
    );
  }

  if (sceneId === "fn04-s2-mecanica" || (sceneId.startsWith("fn04") && sceneIndex === 1)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard x={36} y={78} w={888} h={114} accent="#34d399" title="1. ALTHOUGH / EVEN THOUGH / BECAUSE / UNLESS" progress={p} enterAt={0.04}>
          <text x={58} y={162} fill="#ffffff" fontSize="23" fontWeight="900">
            + SUJEITO + VERBO CONJUGADO (frase completa!)
          </text>
        </AnimatedCard>

        <AnimatedCard x={36} y={208} w={888} h={114} accent="#38bdf8" title="2. DESPITE / IN SPITE OF" progress={p} enterAt={0.34}>
          <text x={58} y={292} fill="#ffffff" fontSize="23" fontWeight="900">
            + SUBSTANTIVO ou VERBO -ING (sem verbo conjugado!)
          </text>
        </AnimatedCard>

        <AnimatedCard x={36} y={338} w={746} h={124} accent={accent} title="3. HOWEVER / THEREFORE (INICIAM NOVA FRASE)" progress={p} enterAt={0.62}>
          <text x={58} y={416} fill="#ffffff" fontSize="22" fontWeight="900">
            &quot;...; however, ...&quot;   ·   &quot;...; therefore, ...&quot;
          </text>
          <text x={58} y={448} fill="#ddd6fe" fontSize="17" fontWeight="700">
            Ligam duas frases após ponto (.) ou ponto e vírgula (;)!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn04-s3-transformacao" || (sceneId.startsWith("fn04") && sceneIndex === 2)) {
    const swapT = seg(p, 0.36, 0.2);
    const showHowever = p >= 0.66;
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={78}
          w={888}
          h={214}
          accent={swapT > 0.5 ? "#38bdf8" : "#34d399"}
          title={swapT > 0.5 ? "VERSÃO 2 · SÓ SUBSTANTIVO → ENTRA 'DESPITE'!" : "VERSÃO 1 · SUJEITO + VERBO → USA 'ALTHOUGH'!"}
          badge={swapT > 0.5 ? "SEM VERBO" : "FRASE INTEIRA"}
          progress={p}
          enterAt={0.02}
          active={!showHowever}
        >
          <WordTile
            text={swapT > 0.5 ? "Despite" : "Although"}
            badge="PLACA"
            x={58}
            y={162}
            w={196}
            h={64}
            color={swapT > 0.5 ? "#38bdf8" : "#34d399"}
            bg={swapT > 0.5 ? "#0c2d48" : "#064e3b"}
            fontSize={26}
            active
            progress={p}
            enterAt={0.06}
          />
          <WordTile
            text={swapT > 0.5 ? "the rain" : "it rained"}
            badge={swapT > 0.5 ? "SUBSTANTIVO" : "SUJ. + VERBO"}
            x={274}
            y={162}
            w={206}
            h={64}
            color="#fbbf24"
            bg="#451a03"
            fontSize={25}
            progress={p}
            enterAt={0.12}
          />
          <WordTile
            text=", we played. ✓"
            x={498}
            y={162}
            w={246}
            h={64}
            color="#94a3b8"
            bg="#0f172a"
            fontSize={24}
            progress={p}
            enterAt={0.18}
          />
          <text x={58} y={266} fill="#cbd5e1" fontSize="18.5" fontWeight="700">
            Mesma ideia de contraste — só muda a estrutura logo depois da placa!
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={36}
          y={312}
          w={746}
          h={150}
          accent={accent}
          title="VERSÃO 3 · DUAS FRASES SEPARADAS POR '; HOWEVER,'"
          progress={p}
          enterAt={0.64}
          active={showHowever}
        >
          <WordTile text="It rained" x={58} y={376} w={162} h={58} color="#94a3b8" bg="#0f172a" fontSize={23} progress={p} enterAt={0.66} />
          <WordTile text="; however," x={234} y={376} w={184} h={58} color={accent} bg="#2e1065" fontSize={23} active progress={p} enterAt={0.72} />
          <WordTile text="we played. ✓" x={432} y={376} w={218} h={58} color="#34d399" bg="#064e3b" fontSize={23} progress={p} enterAt={0.76} />
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn04-s4-contexto" || (sceneId.startsWith("fn04") && sceneIndex === 3)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <ReadingSpotlight
          x={36}
          y={80}
          w={888}
          h={236}
          title="COMUNICADO DE HIGH SCHOOL · 3 PLACAS JUNTAS"
          accent={accent}
          scanBar
          progress={p}
          lines={[
            {
              text: "Because heavy wind damaged the gym roof,",
              bold: true,
              highlight: { startFrac: 0.0, endFrac: 0.22, color: "#38bdf8", at: 0.16 },
            },
            {
              text: "practice was canceled; therefore, players must meet",
              bold: true,
              highlight: { startFrac: 0.44, endFrac: 0.66, color: "#34d399", at: 0.42 },
            },
            {
              text: "in Room 12 unless the coach emails an update.",
              bold: true,
              highlight: { startFrac: 0.24, endFrac: 0.4, color: "#fbbf24", at: 0.66 },
            },
          ]}
        />

        <WordTile text="Because = causa" x={36} y={346} w={236} h={64} color="#38bdf8" bg="#0c2d48" fontSize={20} progress={p} enterAt={0.22} />
        <WordTile text="therefore = efeito" x={288} y={346} w={244} h={64} color="#34d399" bg="#064e3b" fontSize={20} progress={p} enterAt={0.48} />
        <WordTile text="unless = exceção" x={548} y={346} w={234} h={64} color="#fbbf24" bg="#451a03" fontSize={20} progress={p} enterAt={0.7} />
        <text x={36} y={448} fill="#ddd6fe" fontSize="18" fontWeight="800" opacity={seg(p, 0.76, 0.18)}>
          Lendo as 3 placas, você entende o comunicado inteiro sem se perder! ✓
        </text>
      </g>
    );
  }

  if (sceneId === "fn04-s5-armadilha" || (sceneId.startsWith("fn04") && sceneIndex === 4)) {
    return (
      <g>
        <GrammarStrike
          x={36}
          y={78}
          w={746}
          compact
          wrongTag="ARMADILHA 1 · DUPLICAR CONTRASTE (ALTHOUGH + BUT)"
          wrong="Although it was late, but we stayed."
          rightTag="FORMA CERTA ✓"
          right="Although it was late, we stayed."
          tip="Escolha APENAS UM conectivo de contraste — nunca use os dois juntos!"
          progress={p}
          enterAt={0.02}
          strikeAt={0.18}
          fixAt={0.32}
        />
        <GrammarStrike
          x={36}
          y={274}
          w={746}
          compact
          wrongTag="ARMADILHA 2 · ESCREVER 'DESPITE OF'"
          wrong="Despite of the rain, we went."
          rightTag="FORMA CERTA ✓"
          right="Despite the rain (ou In spite of the rain)"
          tip="Despite nunca leva 'of' — ele já carrega o sentido sozinho!"
          progress={p}
          enterAt={0.5}
          strikeAt={0.64}
          fixAt={0.76}
        />
      </g>
    );
  }

  if (sceneId === "fn04-s6-desafio" || (sceneId.startsWith("fn04") && sceneIndex === 5)) {
    return (
      <ChallengeReveal
        promptLine1="___ the tight budget, the club built two robots."
        options={[
          { label: "Although", isCorrect: false },
          { label: "Despite", isCorrect: true },
        ]}
        clueText="Contraste + depois da lacuna vem SÓ substantivo ('the tight budget', sem verbo!)"
        answer="Despite"
        explanation="Substantivo sem verbo conjugado pede Despite (se tivesse verbo, seria Although)!"
        progress={p}
        isPlaying={isPlaying}
        accent={accent}
      />
    );
  }

  return (
    <TakeawayChecklist
      title="RESUMO DE BOLSO · CONECTIVOS"
      items={[
        { head: "1. Decida a relação lógica", detail: "Contraste, causa, consequência ou condição?", color: accent },
        { head: "2. Olhe logo depois da lacuna", detail: "Sujeito + verbo = Although · Só substantivo = Despite.", color: "#34d399" },
        { head: "3. Corte armadilhas proibidas", detail: "Jamais marque although + but ou despite of!", color: "#fbbf24" },
      ]}
      ctaText="Clique abaixo: Praticar Fácil (1–2) e Modelo ELTiS (3–5)!"
      progress={p}
      accent={accent}
      isPlaying={isPlaying}
    />
  );
}

/* --------- FN05: INTERPRETAÇÃO DE TEXTO DO ZERO (7 SCENES) --------------- */

function SceneFn05({ sceneId, sceneIndex, p, accent, isPlaying }: FnSceneProps) {
  if (sceneId === "fn05-s1-gancho" || (sceneId.startsWith("fn05") && sceneIndex === 0)) {
    const strikeT = seg(p, 0.24, 0.24);
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={80}
          w={888}
          h={148}
          accent="#fb7185"
          fill="url(#eltis-card-rose)"
          title="× MITO QUE TRAVA NA PROVA"
          progress={p}
          enterAt={0.04}
        >
          <text x={58} y={162} fill="#ffe4e6" fontSize="25" fontWeight="900" opacity={1 - strikeT * 0.35}>
            &quot;Preciso traduzir 100% das palavras antes de responder.&quot;
          </text>
          {strikeT > 0.01 && (
            <line
              x1={56}
              y1={156}
              x2={740}
              y2={150}
              stroke="#fb7185"
              strokeWidth={5}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - strikeT}
            />
          )}
          <text x={58} y={204} fill="#fda4af" fontSize="18" fontWeight="700">
            Traduzir tudo gasta tempo e gera pânico com 1 palavra nova!
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={36}
          y={252}
          w={746}
          h={210}
          accent="#34d399"
          fill="url(#eltis-card-emerald)"
          title="✓ RADAR INTELIGENTE DE LEITURA"
          progress={p}
          enterAt={0.42}
          active={p > 0.5}
        >
          <WordTile text="1. Tema Geral" x={58} y={326} w={204} h={62} color={accent} bg="#451a03" fontSize={21} progress={p} enterAt={0.48} />
          <ConnectorArc d="M 268 357 L 298 357" color="#34d399" progress={p} startAt={0.56} span={0.1} strokeWidth={3.5} markerEnd="arrow-green" />
          <WordTile text="2. Pergunta" x={304} y={326} w={196} h={62} color="#38bdf8" bg="#0c2d48" fontSize={21} progress={p} enterAt={0.6} />
          <ConnectorArc d="M 506 357 L 536 357" color="#34d399" progress={p} startAt={0.68} span={0.1} strokeWidth={3.5} markerEnd="arrow-green" />
          <WordTile text="3. Âncora ✓" x={542} y={326} w={214} h={62} color="#34d399" bg="#064e3b" fontSize={21} active progress={p} enterAt={0.72} />
          <text x={58} y={432} fill="#a7f3d0" fontSize="18" fontWeight="800" opacity={seg(p, 0.76, 0.18)}>
            Use a pergunta como bússola e pouse direto na frase certa!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn05-s2-mecanica" || (sceneId.startsWith("fn05") && sceneIndex === 1)) {
    const steps = [
      { n: "01", t: "TÍTULO + 1ª FRASE", d: "Capture a ideia principal (sobre o que é o texto?)", c: accent, at: 0.04, w: 888 },
      { n: "02", t: "PERGUNTA + 2 PALAVRAS-CHAVE", d: "Circule Quem, Onde, Quando, Objeto ou Por quê!", c: "#38bdf8", at: 0.34, w: 888 },
      { n: "03", t: "VARREDURA → FRASE-ÂNCORA", d: "Localize o trecho exato (atenção a sinônimos!).", c: "#34d399", at: 0.64, w: 746 },
    ];
    return (
      <g fontFamily={FONT_FAMILY}>
        {steps.map((s, idx) => {
          const y = 80 + idx * 130;
          return (
            <AnimatedCard
              key={s.n}
              x={36}
              y={y}
              w={s.w}
              h={112}
              accent={s.c}
              progress={p}
              enterAt={s.at}
              active={p >= s.at && p < s.at + 0.32}
            >
              <circle cx={88} cy={y + 56} r={26} fill={s.c} fillOpacity={0.22} stroke={s.c} strokeWidth={2.4} />
              <text x={88} y={y + 64} textAnchor="middle" fill={s.c} fontSize="22" fontWeight="900">
                {s.n}
              </text>
              <text x={134} y={y + 46} fill="#ffffff" fontSize="22" fontWeight="900">
                {s.t}
              </text>
              <text x={134} y={y + 82} fill="#cbd5e1" fontSize="18.5" fontWeight="700">
                {s.d}
              </text>
            </AnimatedCard>
          );
        })}
      </g>
    );
  }

  if (sceneId === "fn05-s3-transformacao" || (sceneId.startsWith("fn05") && sceneIndex === 2)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <ReadingSpotlight
          x={36}
          y={80}
          w={888}
          h={244}
          title="AO VIVO · AVISO DA BIBLIOTECA ESCOLAR"
          accent={accent}
          scanBar
          progress={p}
          lines={[
            {
              text: "Library Robotics Fair · Friday at 3:00 PM",
              bold: true,
              highlight: { startFrac: 0.0, endFrac: 0.56, color: "#fbbf24", at: 0.14 },
            },
            {
              text: "Students must show a valid ID at the front desk",
              bold: true,
              highlight: { startFrac: 0.18, endFrac: 0.62, color: "#34d399", at: 0.58 },
            },
            {
              text: "to borrow kits.",
              bold: true,
              highlight: { startFrac: 0.0, endFrac: 0.96, color: "#38bdf8", at: 0.36 },
            },
          ]}
        />

        <AnimatedCard
          x={36}
          y={344}
          w={746}
          h={118}
          accent="#34d399"
          fill="url(#eltis-card-emerald)"
          title="PERGUNTA: O QUE É OBRIGATÓRIO PARA 'BORROW KITS'?"
          progress={p}
          enterAt={0.44}
          active={p > 0.6}
        >
          <text x={58} y={416} fill="#ffffff" fontSize="22" fontWeight="900">
            Palavra-chave: borrow kits → Âncora: &quot;valid ID&quot; ✓
          </text>
          <text x={58} y={446} fill="#a7f3d0" fontSize="17" fontWeight="700">
            Tema (feira) + Chave (borrow kits) + Prova (carteirinha válida)!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn05-s4-contexto" || (sceneId.startsWith("fn05") && sceneIndex === 3)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <ReadingSpotlight
          x={36}
          y={80}
          w={888}
          h={244}
          title="AVISO ESCOLAR · 2 SALAS E 2 HORÁRIOS (ESTILO ELTiS)"
          accent={accent}
          scanBar
          progress={p}
          lines={[
            {
              text: "The science room closes at 3:30 PM on Friday",
              dimAfter: 0.44,
            },
            {
              text: "for floor waxing.",
              dimAfter: 0.44,
            },
            {
              text: "Please drop off lab posters in Room 104 before noon.",
              bold: true,
              highlight: { startFrac: 0.28, endFrac: 0.96, color: "#34d399", at: 0.5 },
            },
          ]}
        />

        <AnimatedCard
          x={36}
          y={344}
          w={746}
          h={118}
          accent="#38bdf8"
          title="PERGUNTA: ONDE ENTREGAR OS 'LAB POSTERS' NA SEXTA?"
          progress={p}
          enterAt={0.48}
          active={p > 0.58}
        >
          <text x={58} y={416} fill="#ffffff" fontSize="23" fontWeight="900">
            Ignora &quot;floor waxing / 3:30&quot; → Room 104 before noon! ✓
          </text>
          <text x={58} y={446} fill="#bae6fd" fontSize="17" fontWeight="700">
            Não travou em palavra desconhecida e achou o detalhe exato!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn05-s5-armadilha" || (sceneId.startsWith("fn05") && sceneIndex === 4)) {
    return (
      <g>
        <GrammarStrike
          x={36}
          y={78}
          w={746}
          compact
          wrongTag="ARMADILHA 1 · EFEITO ESPELHO (MISTURAR DETALHES)"
          wrong="Escolher opção só porque copiou '3:30 PM' e 'science room'"
          rightTag="FORMA CERTA ✓"
          right="Conferir QUEM faz O QUÊ e QUAL horário bate na âncora"
          tip="Distratores reciclam palavras do texto trocando sala ou horário!"
          progress={p}
          enterAt={0.02}
          strikeAt={0.18}
          fixAt={0.32}
        />
        <GrammarStrike
          x={36}
          y={274}
          w={746}
          compact
          wrongTag="ARMADILHA 2 · INVENTAR FATOS FORA DO TEXTO"
          wrong="Marcar o que 'parece lógico' sem estar escrito"
          rightTag="FORMA CERTA ✓"
          right="Validar prova explícita escrita na frase-âncora"
          tip="No ELTiS, a resposta certa sempre tem evidência direta no trecho!"
          progress={p}
          enterAt={0.5}
          strikeAt={0.64}
          fixAt={0.76}
        />
      </g>
    );
  }

  if (sceneId === "fn05-s6-desafio" || (sceneId.startsWith("fn05") && sceneIndex === 5)) {
    return (
      <ChallengeReveal
        promptLine1="Por que a sala de ciências fecha às 15h30 na sexta?"
        promptLine2='Trecho: "...closes at 3:30 PM on Friday for floor waxing."'
        options={[
          { label: "Reunião de professores", isCorrect: false },
          { label: "Limpeza / enceramento do piso", isCorrect: true },
        ]}
        clueText="Logo após 3:30 PM vem 'for floor waxing' → 'floor' = piso!"
        answer="Opção B (enceramento do piso)"
        explanation="Mesmo sem saber 'waxing', ligar 'floor' ao contexto garante 100%!"
        progress={p}
        isPlaying={isPlaying}
        accent={accent}
      />
    );
  }

  return (
    <TakeawayChecklist
      title="RESUMO DE BOLSO · LEITURA DO ZERO"
      items={[
        { head: "1. Título + 1ª frase revelam o tema", detail: "Capture o assunto geral sem traduzir palavra por palavra.", color: accent },
        { head: "2. Pergunta primeiro = radar ligado", detail: "Caçe 2 palavras-chave e pouse direto na frase-âncora.", color: "#38bdf8" },
        { head: "3. Corte o efeito espelho", detail: "Desconfie de opções que misturam horários ou inventam fatos.", color: "#34d399" },
      ]}
      ctaText="Clique abaixo: Praticar Fácil (1–2) e Modelo ELTiS (3–5)!"
      progress={p}
      accent={accent}
      isPlaying={isPlaying}
    />
  );
}

/* ----------- FN06: TEMPOS NO PASSADO E CONDICIONAIS (7 SCENES) ----------- */

function SceneFn06({ sceneId, sceneIndex, p, accent, isPlaying }: FnSceneProps) {
  if (sceneId === "fn06-s1-gancho" || (sceneId.startsWith("fn06") && sceneIndex === 0)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={78}
          w={888}
          h={92}
          accent={accent}
          title="LINHA DO TEMPO DUPLA + HIPÓTESES COM 'IF'"
          progress={p}
          enterAt={0.02}
        >
          <text x={58} y={150} fill="#ffffff" fontSize="23" fontWeight="900">
            Organize a ordem de 2 passados e o degrau certo de cada condição!
          </text>
        </AnimatedCard>

        <AnimatedCard x={36} y={186} w={746} h={276} accent={accent} progress={p} enterAt={0.08}>
          <TimelineTrack
            x={64}
            y={322}
            w={684}
            progress={p}
            startAt={0.1}
            accent={accent}
            nowRatio={0.74}
            showFuture
            isPlaying={isPlaying}
            bridges={[
              {
                fromRatio: 0.34,
                toRatio: 0.56,
                label: "was -ing",
                color: "#38bdf8",
                at: 0.32,
                span: 0.22,
                wavy: true,
              },
            ]}
            events={[
              {
                ratio: 0.16,
                label: "Past Perfect",
                sublabel: "1º PASSADO (had)",
                color: "#c084fc",
                at: 0.16,
              },
              {
                ratio: 0.52,
                label: "Corte (Past)",
                sublabel: "WHEN...",
                color: "#fb7185",
                at: 0.48,
                style: "cut",
              },
              {
                ratio: 0.9,
                label: "If ... will/would",
                sublabel: "HIPÓTESE",
                color: "#34d399",
                at: 0.68,
                style: "ring",
              },
            ]}
          />
          <text x={64} y={432} fill="#e9d5ff" fontSize="18" fontWeight="800" opacity={seg(p, 0.72, 0.2)}>
            Com essa linha visual na cabeça, passado avançado vira lógica pura! ✓
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn06-s2-mecanica" || (sceneId.startsWith("fn06") && sceneIndex === 1)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard x={36} y={78} w={888} h={114} accent="#38bdf8" title="1. PAST CONTINUOUS (AÇÃO LONGA + INTERRUPÇÃO)" progress={p} enterAt={0.04} active={p < 0.34}>
          <text x={58} y={162} fill="#ffffff" fontSize="23" fontWeight="900">
            was / were + verbo-ING   +   when + Simple Past
          </text>
        </AnimatedCard>

        <AnimatedCard x={36} y={208} w={888} h={114} accent={accent} title="2. PAST PERFECT (PASSADO ANTES DO PASSADO)" progress={p} enterAt={0.34} active={p >= 0.34 && p < 0.66}>
          <text x={58} y={292} fill="#ffffff" fontSize="23" fontWeight="900">
            had + particípio (3ª col.) → marca o evento MAIS ANTIGO!
          </text>
        </AnimatedCard>

        <AnimatedCard x={36} y={338} w={746} h={124} accent="#34d399" title="3. ESCADA DAS CONDICIONAIS (PARES DO 'IF')" progress={p} enterAt={0.64} active={p >= 0.66}>
          <text x={58} y={412} fill="#ffffff" fontSize="20.5" fontWeight="900">
            If + Pres → will   ·   If + Past → would
          </text>
          <text x={58} y={446} fill="#a7f3d0" fontSize="19.5" fontWeight="800">
            If + had + particípio → would have + particípio
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn06-s3-transformacao" || (sceneId.startsWith("fn06") && sceneIndex === 2)) {
    const stepCond = seg(p, 0.72, 0.18);
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard x={36} y={78} w={888} h={108} accent="#38bdf8" title="1. INTERRUPÇÃO EM CURSO" progress={p} enterAt={0.04} active={p < 0.34}>
          <text x={58} y={156} fill="#ffffff" fontSize="22" fontWeight="900">
            We <tspan fill="#38bdf8">were heating</tspan> the beaker <tspan fill="#fb7185">when the bell rang.</tspan>
          </text>
        </AnimatedCard>

        <AnimatedCard x={36} y={202} w={888} h={108} accent={accent} title="2. PASSADO ANTES DO PASSADO" progress={p} enterAt={0.34} active={p >= 0.34 && p < 0.62}>
          <text x={58} y={280} fill="#ffffff" fontSize="22" fontWeight="900">
            <tspan fill="#fbbf24">Before class began,</tspan> Leo <tspan fill="#c084fc">had labeled</tspan> the tubes.
          </text>
        </AnimatedCard>

        <AnimatedCard
          x={36}
          y={326}
          w={746}
          h={136}
          accent="#34d399"
          title={stepCond > 0.5 ? "3. CONDICIONAL IMAGINÁRIA (2º DEGRAU)" : "3. CONDICIONAL REAL (1º DEGRAU)"}
          badge={stepCond > 0.5 ? "PAST → WOULD" : "PRES → WILL"}
          progress={p}
          enterAt={0.58}
          active={p >= 0.62}
        >
          <WordTile text="If the ice" x={58} y={386} w={150} h={54} color="#94a3b8" bg="#0f172a" fontSize={21} progress={p} enterAt={0.6} />
          <WordTile
            text={stepCond > 0.5 ? "melted," : "melts,"}
            x={220}
            y={386}
            w={136}
            h={54}
            color={stepCond > 0.5 ? "#c084fc" : "#34d399"}
            bg={stepCond > 0.5 ? "#2e1065" : "#064e3b"}
            fontSize={22}
            active
            progress={p}
            enterAt={0.62}
          />
          <WordTile text="water" x={368} y={386} w={106} h={54} color="#94a3b8" bg="#0f172a" fontSize={21} progress={p} enterAt={0.64} />
          <WordTile
            text={stepCond > 0.5 ? "would rise." : "will rise."}
            x={486}
            y={386}
            w={206}
            h={54}
            color={stepCond > 0.5 ? "#fbbf24" : "#34d399"}
            bg={stepCond > 0.5 ? "#451a03" : "#064e3b"}
            fontSize={22}
            active
            progress={p}
            enterAt={0.66}
          />
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn06-s4-contexto" || (sceneId.startsWith("fn06") && sceneIndex === 3)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <ReadingSpotlight
          x={36}
          y={80}
          w={888}
          h={236}
          title="LABORATÓRIO DE CIRCUITOS · 3 ESTRUTURAS NO MESMO TRECHO"
          accent={accent}
          scanBar
          progress={p}
          lines={[
            {
              text: "By 9 AM, the team had checked the wires.",
              bold: true,
              highlight: { startFrac: 0.0, endFrac: 0.74, color: "#c084fc", at: 0.16 },
            },
            {
              text: "They were testing the battery when a spark appeared.",
              bold: true,
              highlight: { startFrac: 0.1, endFrac: 0.94, color: "#38bdf8", at: 0.42 },
            },
            {
              text: "If a wire breaks, the circuit will stop.",
              bold: true,
              highlight: { startFrac: 0.0, endFrac: 0.94, color: "#34d399", at: 0.68 },
            },
          ]}
        />

        <WordTile text="By 9 AM → had checked" x={36} y={346} w={252} h={62} color="#c084fc" bg="#2e1065" fontSize={18} progress={p} enterAt={0.22} />
        <WordTile text="were testing / appeared" x={302} y={346} w={248} h={62} color="#38bdf8" bg="#0c2d48" fontSize={18} progress={p} enterAt={0.48} />
        <WordTile text="breaks → will stop" x={564} y={346} w={218} h={62} color="#34d399" bg="#064e3b" fontSize={18} progress={p} enterAt={0.72} />
        <text x={36} y={446} fill="#e9d5ff" fontSize="18" fontWeight="800" opacity={seg(p, 0.76, 0.18)}>
          Cada pista do texto entrega o tempo verbal exato! ✓
        </text>
      </g>
    );
  }

  if (sceneId === "fn06-s5-armadilha" || (sceneId.startsWith("fn06") && sceneIndex === 4)) {
    return (
      <g>
        <GrammarStrike
          x={36}
          y={78}
          w={746}
          compact
          wrongTag="ARMADILHA 1 · 'WILL' OU 'WOULD' DEPOIS DO 'IF'"
          wrong="If it will rain, we stay inside."
          rightTag="FORMA CERTA ✓"
          right="If it rains, we will stay inside."
          tip="Will e would ficam SEMPRE na parte do resultado — nunca no lado do If!"
          progress={p}
          enterAt={0.02}
          strikeAt={0.18}
          fixAt={0.32}
        />
        <GrammarStrike
          x={36}
          y={274}
          w={746}
          compact
          wrongTag="ARMADILHA 2 · ESQUECER 'HAD' COM 'BEFORE / BY 9 AM'"
          wrong="By 9 AM, the team checked the wires (1º evento)."
          rightTag="FORMA CERTA ✓"
          right="By 9 AM, the team had checked the wires."
          tip="Pistas 'before / by 9 AM' marcando ação anterior pedem had + particípio!"
          progress={p}
          enterAt={0.5}
          strikeAt={0.64}
          fixAt={0.76}
        />
      </g>
    );
  }

  if (sceneId === "fn06-s6-desafio" || (sceneId.startsWith("fn06") && sceneIndex === 5)) {
    return (
      <ChallengeReveal
        promptLine1="Before the teacher arrived, the students"
        promptLine2="___ (already / open) their notebooks."
        options={[
          { label: "already opened", isCorrect: false },
          { label: "had already opened", isCorrect: true },
        ]}
        clueText="'Before the teacher arrived' → abriram ANTES de outro evento no passado!"
        answer="had already opened"
        explanation="Passado anterior a outro passado exige Past Perfect (had + particípio)!"
        progress={p}
        isPlaying={isPlaying}
        accent={accent}
      />
    );
  }

  return (
    <TakeawayChecklist
      title="RESUMO DE BOLSO · PASSADO & CONDICIONAIS"
      items={[
        { head: "1. Cena interrompida = was/were -ing + Past", detail: "We were heating the beaker when the bell rang.", color: "#38bdf8" },
        { head: "2. Passado anterior = had + particípio", detail: "Procure pistas como before ou by 9 AM!", color: accent },
        { head: "3. Nunca coloque will/would no lado do If", detail: "Combine sempre o par: Pres→will · Past→would · had→would have.", color: "#34d399" },
      ]}
      ctaText="Clique abaixo: Praticar Fácil (1–2) e Modelo ELTiS (3–5)!"
      progress={p}
      accent={accent}
      isPlaying={isPlaying}
    />
  );
}

/* ------ FN07: VOCABULÁRIO ACADÊMICO E PISTAS DE CONTEXTO (7 SCENES) ------ */

function SceneFn07({ sceneId, sceneIndex, p, accent, isPlaying }: FnSceneProps) {
  if (sceneId === "fn07-s1-gancho" || (sceneId.startsWith("fn07") && sceneIndex === 0)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard
          x={36}
          y={78}
          w={888}
          h={98}
          accent={accent}
          title="DETETIVE DE VOCABULÁRIO · SEM DICIONÁRIO MENTAL!"
          progress={p}
          enterAt={0.02}
        >
          <text x={58} y={154} fill="#ffffff" fontSize="24" fontWeight="900">
            A própria frase entrega o sentido e o grau de certeza do autor!
          </text>
        </AnimatedCard>

        <AnimatedCard x={36} y={196} w={362} h={264} accent={accent} title="1. PISTAS NA FRASE" progress={p} enterAt={0.22} active={p >= 0.22 && p < 0.56}>
          <text x={58} y={280} fill="#ffffff" fontSize="22" fontWeight="900">
            Definições, contrastes
          </text>
          <text x={58} y={314} fill="#ffffff" fontSize="22" fontWeight="900">
            e causa/efeito ao redor
          </text>
          <text x={58} y={368} fill="#99f6e4" fontSize="18" fontWeight="700">
            Você deduz palavras difíceis
          </text>
          <text x={58} y={398} fill="#99f6e4" fontSize="18" fontWeight="700">
            sem chutar no escuro!
          </text>
        </AnimatedCard>

        <AnimatedCard x={418} y={196} w={364} h={264} accent="#38bdf8" title="2. TERMÔMETRO DA CERTEZA" progress={p} enterAt={0.5} active={p >= 0.56}>
          <text x={440} y={280} fill="#ffffff" fontSize="22" fontWeight="900">
            Hipótese científica
          </text>
          <text x={440} y={314} fill="#ffffff" fontSize="22" fontWeight="900">
            ≠ Garantia absoluta
          </text>
          <text x={440} y={368} fill="#bae6fd" fontSize="18" fontWeight="700">
            suggests · might · likely
          </text>
          <text x={440} y={398} fill="#fda4af" fontSize="18" fontWeight="800">
            ≠ proves · always!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn07-s2-mecanica" || (sceneId.startsWith("fn07") && sceneIndex === 1)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard x={36} y={76} w={888} h={84} accent={accent} progress={p} enterAt={0.04}>
          <text x={58} y={110} fill={accent} fontSize="16.5" fontWeight="900">
            LENTE 1 · DEFINIÇÃO OU EXEMPLO
          </text>
          <text x={58} y={142} fill="#ffffff" fontSize="20" fontWeight="800">
            Vírgulas, travessões, &quot;or&quot;, &quot;such as&quot; explicam logo ao lado!
          </text>
        </AnimatedCard>

        <AnimatedCard x={36} y={172} w={888} h={84} accent="#fbbf24" progress={p} enterAt={0.26}>
          <text x={58} y={206} fill="#fbbf24" fontSize="16.5" fontWeight="900">
            LENTE 2 · CONTRASTE (OPOSTO)
          </text>
          <text x={58} y={238} fill="#ffffff" fontSize="20" fontWeight="800">
            &quot;Unlike&quot;, &quot;but&quot;, &quot;however&quot; entregam o sentido contrário!
          </text>
        </AnimatedCard>

        <AnimatedCard x={36} y={268} w={746} h={84} accent="#38bdf8" progress={p} enterAt={0.48}>
          <text x={58} y={302} fill="#38bdf8" fontSize="16.5" fontWeight="900">
            LENTE 3 · CAUSA &amp; EFEITO
          </text>
          <text x={58} y={334} fill="#ffffff" fontSize="20" fontWeight="800">
            &quot;Because&quot; e &quot;so&quot; revelam a consequência da palavra!
          </text>
        </AnimatedCard>

        <AnimatedCard x={36} y={366} w={746} h={96} accent="#c084fc" title="TERMÔMETRO DE CERTEZA (HEDGING)" progress={p} enterAt={0.7}>
          <text x={58} y={436} fill="#ffffff" fontSize="20" fontWeight="900">
            <tspan fill="#5eead4">suggests · might · likely</tspan>  (hipótese)  ≠  <tspan fill="#fda4af">proves · always</tspan>
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn07-s3-transformacao" || (sceneId.startsWith("fn07") && sceneIndex === 2)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard x={36} y={78} w={888} h={112} accent="#fbbf24" title="1. CONTRASTE COM 'UNLIKE'" progress={p} enterAt={0.04} active={p < 0.34}>
          <text x={58} y={156} fill="#ffffff" fontSize="21" fontWeight="800">
            &quot;Unlike abundant rain, water is <tspan fill="#fbbf24" fontWeight="900">scarce</tspan>.&quot;
          </text>
          <CalloutPill x={614} y={128} w={286} h={42} text="scarce = escasso ✓" color="#34d399" solid progress={p} enterAt={0.18} fontSize={19} />
        </AnimatedCard>

        <AnimatedCard x={36} y={206} w={888} h={112} accent={accent} title="2. DEFINIÇÃO APÓS 'OR'" progress={p} enterAt={0.34} active={p >= 0.34 && p < 0.66}>
          <text x={58} y={284} fill="#ffffff" fontSize="21" fontWeight="800">
            &quot;Owls are <tspan fill="#2dd4bf" fontWeight="900">nocturnal</tspan>, or active only at night.&quot;
          </text>
          <CalloutPill x={630} y={256} w={270} h={42} text="'or' = definição ✓" color={accent} solid progress={p} enterAt={0.48} fontSize={19} />
        </AnimatedCard>

        <AnimatedCard x={36} y={334} w={746} h={126} accent="#38bdf8" title="3. TERMÔMETRO DE CERTEZA EM CIÊNCIAS" progress={p} enterAt={0.64} active={p >= 0.66}>
          <text x={58} y={404} fill="#ffffff" fontSize="21" fontWeight="900">
            &quot;Early data <tspan fill="#38bdf8">suggest</tspan> the river <tspan fill="#38bdf8">may</tspan> recover.&quot;
          </text>
          <text x={58} y={440} fill="#bae6fd" fontSize="18" fontWeight="800">
            Hipótese provável — corte opções absolutas! ✓
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn07-s4-contexto" || (sceneId.startsWith("fn07") && sceneIndex === 3)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <ReadingSpotlight
          x={36}
          y={80}
          w={888}
          h={230}
          title="TEXTO DE CIÊNCIAS · CAUSA + HEDGING NO ELTiS"
          accent={accent}
          scanBar
          progress={p}
          lines={[
            {
              text: "Because desert soil is porous, rainwater",
              bold: true,
              highlight: { startFrac: 0.48, endFrac: 0.7, color: "#fbbf24", at: 0.2 },
            },
            {
              text: "drains rapidly underground.",
              bold: true,
              highlight: { startFrac: 0.0, endFrac: 0.56, color: "#34d399", at: 0.36 },
            },
            {
              text: "Scientists say this feature likely helps roots survive.",
              bold: true,
              highlight: { startFrac: 0.44, endFrac: 0.58, color: "#38bdf8", at: 0.64 },
            },
          ]}
        />

        <AnimatedCard x={36} y={330} w={362} h={132} accent="#34d399" title="CAUSA → EFEITO" progress={p} enterAt={0.34}>
          <text x={58} y={398} fill="#ffffff" fontSize="21" fontWeight="900">
            drains rapidly → porous
          </text>
          <text x={58} y={434} fill="#a7f3d0" fontSize="17" fontWeight="700">
            Deixa a água passar (poroso)! ✓
          </text>
        </AnimatedCard>

        <AnimatedCard x={418} y={330} w={364} h={132} accent="#38bdf8" title="GRAU DE CERTEZA" progress={p} enterAt={0.64}>
          <text x={440} y={398} fill="#ffffff" fontSize="21" fontWeight="900">
            likely = provável
          </text>
          <text x={440} y={434} fill="#bae6fd" fontSize="17" fontWeight="700">
            Cautela científica (não 100%)!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn07-s5-armadilha" || (sceneId.startsWith("fn07") && sceneIndex === 4)) {
    return (
      <g>
        <GrammarStrike
          x={36}
          y={78}
          w={746}
          compact
          wrongTag="ARMADILHA 1 · FALSOS COGNATOS"
          wrong="actually = atualmente · pretend = pretender"
          rightTag="SIGNIFICADO REAL ✓"
          right="actually = na verdade · pretend = fingir"
          tip="E 'eventually' = finalmente (com o tempo), nunca 'eventualmente'!"
          progress={p}
          enterAt={0.02}
          strikeAt={0.18}
          fixAt={0.32}
        />
        <GrammarStrike
          x={36}
          y={274}
          w={746}
          compact
          wrongTag="ARMADILHA 2 · TROCAR CAUTELA POR CERTEZA ABSOLUTA"
          wrong="Texto diz 'suggests / might' → marcar 'proves / guarantees'"
          rightTag="LEITURA FIEL ✓"
          right="Manter a nuance cautelosa ('may help / indicates')"
          tip="Cientistas no ELTiS raramente cravam garantia total — corte extremos!"
          progress={p}
          enterAt={0.5}
          strikeAt={0.64}
          fixAt={0.76}
        />
      </g>
    );
  }

  if (sceneId === "fn07-s6-desafio" || (sceneId.startsWith("fn07") && sceneIndex === 5)) {
    return (
      <ChallengeReveal
        promptLine1='"The fragile glass cracked easily,'
        promptLine2='so students handled it carefully." → "fragile" ='
        options={[
          { label: "Pesado e resistente", isCorrect: false },
          { label: "Delicado e fácil de quebrar", isCorrect: true },
        ]}
        clueText="Pista de efeito após 'so': 'cracked easily' (rachou fácil) + 'carefully'!"
        answer="Opção B (Delicado / quebrável)"
        explanation="O efeito na própria frase entregou o sentido exato sem precisar chutar!"
        progress={p}
        isPlaying={isPlaying}
        accent={accent}
      />
    );
  }

  return (
    <TakeawayChecklist
      title="RESUMO DE BOLSO · VOCABULÁRIO & CONTEXTO"
      items={[
        { head: "1. Use a frase como lupa", detail: "Definições (or), contrastes (unlike) e causa/efeito (so).", color: accent },
        { head: "2. Respeite o termômetro da certeza", detail: "suggests / might / likely = hipótese (≠ proves / guarantees).", color: "#38bdf8" },
        { head: "3. Atenção aos falsos cognatos", detail: "actually (na verdade), pretend (fingir), eventually (finalmente).", color: "#fbbf24" },
      ]}
      ctaText="Clique abaixo: Praticar Fácil (1–2) e Modelo ELTiS (3–5)!"
      progress={p}
      accent={accent}
      isPlaying={isPlaying}
    />
  );
}

/* ----------- FN08: LISTENING DO BÁSICO AO ELTiS (7 SCENES) --------------- */

function SceneFn08({ sceneId, sceneIndex, p, accent, isPlaying }: FnSceneProps) {
  if (sceneId === "fn08-s1-gancho" || (sceneId.startsWith("fn08") && sceneIndex === 0)) {
    const anchors = [
      { n: "1", t: "AÇÃO (IMPERATIVO)", d: "Verbo de comando: o que fazer ou NÃO fazer", c: accent, at: 0.14, w: 888 },
      { n: "2", t: "DADOS (NÚMEROS & HORAS)", d: "Salas, horários, quantidades e limites", c: "#38bdf8", at: 0.38, w: 746 },
      { n: "3", t: "VIRADA (MUDANÇA DE PLANO)", d: "Correções após but / actually / instead", c: "#fbbf24", at: 0.62, w: 746 },
    ];
    return (
      <g fontFamily={FONT_FAMILY}>
        <AudioWaveCard
          x={36}
          y={76}
          w={888}
          h={90}
          speaker="RADAR DE 3 ÂNCORAS SONORAS"
          quote="Não traduza cada sílaba — pesque estes 3 sinais no áudio:"
          color={accent}
          progress={p}
          isPlaying={isPlaying}
          enterAt={0.02}
        />
        {anchors.map((it, idx) => {
          const y = 182 + idx * 96;
          return (
            <AnimatedCard key={it.n} x={36} y={y} w={it.w} h={82} accent={it.c} progress={p} enterAt={it.at} active={p >= it.at && p < it.at + 0.28}>
              <circle cx={82} cy={y + 41} r={22} fill={it.c} fillOpacity={0.22} stroke={it.c} strokeWidth={2.2} />
              <text x={82} y={y + 49} textAnchor="middle" fill={it.c} fontSize="21" fontWeight="900">
                {it.n}
              </text>
              <text x={122} y={y + 34} fill="#ffffff" fontSize="20" fontWeight="900">
                {it.t}
              </text>
              <text x={122} y={y + 64} fill="#cbd5e1" fontSize="17.5" fontWeight="700">
                {it.d}
              </text>
            </AnimatedCard>
          );
        })}
      </g>
    );
  }

  if (sceneId === "fn08-s2-mecanica" || (sceneId.startsWith("fn08") && sceneIndex === 1)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <AnimatedCard x={36} y={78} w={888} h={114} accent={accent} title="1. COMANDOS DE SALA (IMPERATIVO)" progress={p} enterAt={0.04} active={p < 0.34}>
          <text x={58} y={162} fill="#ffffff" fontSize="22" fontWeight="900">
            Turn in (entregue) · Hand out · Do not open · Make sure to
          </text>
        </AnimatedCard>

        <AnimatedCard x={36} y={208} w={888} h={114} accent="#38bdf8" title="2. QUANTIDADES & PRAZOS" progress={p} enterAt={0.34} active={p >= 0.34 && p < 0.66}>
          <text x={58} y={292} fill="#ffffff" fontSize="22" fontWeight="900">
            half (metade) · twice (dobro) · at least · by 3 PM (até 15h)
          </text>
        </AnimatedCard>

        <AnimatedCard x={36} y={338} w={746} h={124} accent="#fbbf24" title="3. PALAVRAS DE VIRADA (ATENÇÃO TOTAL!)" progress={p} enterAt={0.64} active={p >= 0.66}>
          <text x={58} y={414} fill="#ffffff" fontSize="24" fontWeight="900">
            but  ·  actually  ·  instead  ·  unless
          </text>
          <text x={58} y={446} fill="#fde68a" fontSize="17.5" fontWeight="700">
            Ouviu uma dessas? O plano anterior costuma ser trocado!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn08-s3-transformacao" || (sceneId.startsWith("fn08") && sceneIndex === 2)) {
    const cutOld = seg(p, 0.48, 0.2);
    return (
      <g fontFamily={FONT_FAMILY}>
        <AudioWaveCard
          x={36}
          y={76}
          w={888}
          h={136}
          speaker="ALUNO 1 · PLANO INICIAL"
          quote='"Let&apos;s meet in Room 14 at 3:30."'
          color="#94a3b8"
          progress={p}
          isPlaying={isPlaying}
          enterAt={0.02}
        />
        {/* Old plan tiles inside/over top card right side */}
        <WordTile text="Room 14" x={510} y={134} w={172} h={56} color="#fb7185" bg="#4c0519" fontSize={23} strikeT={cutOld} progress={p} enterAt={0.14} />
        <WordTile text="3:30 PM" x={700} y={134} w={172} h={56} color="#fb7185" bg="#4c0519" fontSize={23} strikeT={cutOld} progress={p} enterAt={0.18} />

        <CalloutPill x={246} y={226} w={468} h={46} text="VIRADA: ACTUALLY ... INSTEAD!" color="#fbbf24" solid progress={p} enterAt={0.38} fontSize={20} />

        <AnimatedCard
          x={36}
          y={288}
          w={746}
          h={174}
          accent="#34d399"
          fill="url(#eltis-card-emerald)"
          title="COLEGA · RESPOSTA FINAL CORRETA ✓"
          progress={p}
          enterAt={0.44}
          active={p > 0.54}
        >
          <text x={58} y={362} fill="#ffffff" fontSize="20.5" fontWeight="800">
            &quot;Actually, choir booked Room 14, so let&apos;s move...&quot;
          </text>
          <WordTile text="Room 20 ✓" x={58} y={386} w={218} h={58} color="#34d399" bg="#064e3b" fontSize={24} active progress={p} enterAt={0.62} />
          <WordTile text="4:00 PM ✓" x={296} y={386} w={218} h={58} color="#34d399" bg="#064e3b" fontSize={24} active progress={p} enterAt={0.7} />
          <text x={534} y={422} fill="#a7f3d0" fontSize="18" fontWeight="900" opacity={seg(p, 0.74, 0.16)}>
            Vale o plano final!
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn08-s4-contexto" || (sceneId.startsWith("fn08") && sceneIndex === 3)) {
    return (
      <g fontFamily={FONT_FAMILY}>
        <AudioWaveCard
          x={36}
          y={76}
          w={888}
          h={132}
          speaker="PROFESSOR NO LABORATÓRIO · 3 PASSOS EM SEQUÊNCIA"
          quote='"Before entering the lab, leave your backpack by the door,'
          quote2='put on safety goggles, and do not touch the microscopes..."'
          color={accent}
          progress={p}
          isPlaying={isPlaying}
          enterAt={0.02}
        />

        <AnimatedCard x={36} y={226} w={236} h={124} accent="#38bdf8" title="1º ANTES" progress={p} enterAt={0.22}>
          <text x={56} y={298} fill="#ffffff" fontSize="21" fontWeight="900">
            Mochila na porta
          </text>
          <text x={56} y={330} fill="#bae6fd" fontSize="17" fontWeight="700">
            Before entering!
          </text>
        </AnimatedCard>

        <ConnectorArc d="M 276 288 L 294 288" color="#34d399" progress={p} startAt={0.4} span={0.1} strokeWidth={3.5} markerEnd="arrow-green" />

        <AnimatedCard x={296} y={226} w={236} h={124} accent="#34d399" title="2º PROTEÇÃO" progress={p} enterAt={0.44}>
          <text x={316} y={298} fill="#ffffff" fontSize="21" fontWeight="900">
            Óculos (goggles)
          </text>
          <text x={316} y={330} fill="#a7f3d0" fontSize="17" fontWeight="700">
            Put on goggles!
          </text>
        </AnimatedCard>

        <ConnectorArc d="M 536 288 L 554 288" color="#fb7185" progress={p} startAt={0.62} span={0.1} strokeWidth={3.5} markerEnd="arrow-red" />

        <AnimatedCard x={556} y={226} w={226} h={124} accent="#fb7185" fill="url(#eltis-card-rose)" title="3º PROIBIDO" progress={p} enterAt={0.66}>
          <text x={576} y={298} fill="#ffffff" fontSize="21" fontWeight="900">
            DO NOT touch!
          </text>
          <text x={576} y={330} fill="#fda4af" fontSize="17" fontWeight="700">
            Microscópios!
          </text>
        </AnimatedCard>

        <AnimatedCard x={36} y={368} w={746} h={92} accent="#fbbf24" progress={p} enterAt={0.76}>
          <text x={58} y={406} fill="#fde68a" fontSize="16.5" fontWeight="900">
            REGRA NEGATIVA FINAL:
          </text>
          <text x={58} y={438} fill="#ffffff" fontSize="20" fontWeight="900">
            &quot;...until I call your group.&quot; → Só toque quando o professor chamar! ✓
          </text>
        </AnimatedCard>
      </g>
    );
  }

  if (sceneId === "fn08-s5-armadilha" || (sceneId.startsWith("fn08") && sceneIndex === 4)) {
    return (
      <g>
        <GrammarStrike
          x={36}
          y={78}
          w={746}
          compact
          wrongTag="ARMADILHA 1 · CONGELAR NUMA PALAVRA PERDIDA"
          wrong="Parar de ouvir quando 1 palavra escapa no meio"
          rightTag="ESTRATÉGIA CERTA ✓"
          right="Solte a palavra perdida e siga pescando o resto!"
          tip="A resposta quase sempre aparece inteira logo à frente na frase!"
          progress={p}
          enterAt={0.02}
          strikeAt={0.18}
          fixAt={0.32}
        />
        <GrammarStrike
          x={36}
          y={274}
          w={746}
          compact
          wrongTag="ARMADILHA 2 · NÚMEROS PARECIDOS & NEGATIVOS RÁPIDOS"
          wrong="Confundir 15 / 50 ou ignorar 'don't / except / unless'"
          rightTag="RADAR AFINADO ✓"
          right="fifTEEN (15) vs FIFty (50)  ·  Negativo vira a ordem!"
          tip="Ouça a sílaba tônica e ligue alerta máximo em don't, except e unless!"
          progress={p}
          enterAt={0.5}
          strikeAt={0.64}
          fixAt={0.76}
        />
      </g>
    );
  }

  if (sceneId === "fn08-s6-desafio" || (sceneId.startsWith("fn08") && sceneIndex === 5)) {
    return (
      <ChallengeReveal
        promptLine1='"Submit the worksheet by noon, unless you have lab today."'
        promptLine2="Se você NÃO tem laboratório hoje, quando entrega?"
        options={[
          { label: "Até meio-dia (by noon)", isCorrect: true },
          { label: "Só amanhã", isCorrect: false },
        ]}
        clueText="'unless' = a menos que (exceção vale APENAS para quem tem lab hoje!)"
        answer="Opção A (Até meio-dia)"
        explanation="Como você não tem lab hoje, vale a regra principal: by noon!"
        progress={p}
        isPlaying={isPlaying}
        accent={accent}
      />
    );
  }

  return (
    <TakeawayChecklist
      title="RESUMO DE BOLSO · LISTENING ELTiS"
      items={[
        { head: "1. Pesque Ação + Dados + Virada", detail: "Esqueça traduzir sílaba por sílaba — use o radar!", color: accent },
        { head: "2. Risque o plano antigo na virada", detail: "Após actually, but ou instead, vale sempre o plano final.", color: "#fbbf24" },
        { head: "3. Nunca trave em 1 palavra perdida", detail: "Continue ouvindo e confirme negativos curtos (don't / unless).", color: "#34d399" },
      ]}
      ctaText="Clique abaixo: Áudios Fáceis (1–2) e Modelo ELTiS (3–5)!"
      progress={p}
      accent={accent}
      isPlaying={isPlaying}
    />
  );
}

export type EltisVideoCanvasProps = {
  episode: EltisVideoEpisode;
  sceneIndex: number;
  sceneProgress: number;
  sceneSeconds?: number;
  isPlaying: boolean;
};

export const EltisVideoCanvas = React.memo(function EltisVideoCanvas({
  episode,
  sceneIndex,
  sceneProgress,
  isPlaying,
}: EltisVideoCanvasProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgFailed = failedSrc === episode.illustration;
  const scene = episode.scenes[sceneIndex] ?? episode.scenes[0];
  const p = clamp01(sceneProgress);
  const chapterBadgeText = `${episode.tag} · ${scene.label}`;
  const badgeWidth = Math.min(736, Math.max(380, Math.round(chapterBadgeText.length * 10.2 + 56)));
  const counterText = `${sceneIndex + 1} / ${episode.scenes.length}`;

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
      <div className={styles.stageScrim} aria-hidden="true" />
      <svg
        className={styles.motionSvg}
        viewBox="0 0 960 540"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`${episode.title}: ${scene.label}`}
      >
        <BroadcastDefs accent={episode.accent} />

        {/* Subtle broadcast whiteboard dot-grid texture */}
        <rect x={0} y={0} width={960} height={540} fill="url(#eltis-dot-grid)" opacity={0.55} />

        {/* Top chapter badge + scene counter outside content safe zone */}
        <g fontFamily={FONT_FAMILY}>
          <rect
            x={36}
            y={18}
            width={badgeWidth}
            height={42}
            rx={21}
            fill="rgba(10,14,28,0.88)"
            stroke={episode.accent}
            strokeWidth={1.6}
          />
          <circle cx={58} cy={39} r={6} fill={episode.accent} />
          <text x={74} y={45} fill="#f8fafc" fontSize="16.5" fontWeight="900">
            {chapterBadgeText}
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

        {/* Subtle scene progress rail at bottom-left (strictly clear of Pinky PiP!) */}
        <rect x={36} y={488} width={746} height={5} rx={2.5} fill="rgba(255,255,255,0.14)" />
        <rect x={36} y={488} width={746 * p} height={5} rx={2.5} fill={episode.accent} />
      </svg>
    </div>
  );
});
