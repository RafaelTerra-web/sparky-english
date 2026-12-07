"use client";

import React from "react";
import {
  AnimatedCard,
  AudioWaveCard,
  CalloutPill,
  ConnectorArc,
  FONT_FAMILY,
  ReadingSpotlight,
  TakeawayChecklist,
  WordTile,
  popTransform,
  seg,
  segBack,
} from "../eltis-motion-primitives";

/* ============================================================================
 * TRACK 2: ESTRATÉGIA ELTiS 2.0 (EP01 .. EP06 — 24 KINETIC SCENES)
 * Strict Safe Zone: x 36..924 (top y <= 336), x 36..782 (lower y 340..468)
 * Strict Mobile Typography: min 16px everywhere, hero 26..36px
 * ========================================================================== */

export function SceneEp01({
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

export function SceneEp02({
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

export function SceneEp03({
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

export function SceneEp04({ sceneId, p, accent }: { sceneId: string; p: number; accent: string }) {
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

export function SceneEp05({ sceneId, p, accent }: { sceneId: string; p: number; accent: string }) {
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

export function SceneEp06({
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

