"use client";

import React from "react";
import {
  AnimatedCard,
  AudioWaveCard,
  CalloutPill,
  ChallengeReveal,
  ConnectorArc,
  FONT_FAMILY,
  GrammarStrike,
  ReadingSpotlight,
  TakeawayChecklist,
  TimelineTrack,
  WordTile,
  lerp,
  popTransform,
  seg,
} from "../eltis-motion-primitives";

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

export function SceneFn01({ sceneId, sceneIndex, p, accent, isPlaying }: FnSceneProps) {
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

export function SceneFn02({ sceneId, sceneIndex, p, accent, isPlaying }: FnSceneProps) {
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

export function SceneFn03({ sceneId, sceneIndex, p, accent, isPlaying }: FnSceneProps) {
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

export function SceneFn04({ sceneId, sceneIndex, p, accent, isPlaying }: FnSceneProps) {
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

export function SceneFn05({ sceneId, sceneIndex, p, accent, isPlaying }: FnSceneProps) {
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

export function SceneFn06({ sceneId, sceneIndex, p, accent, isPlaying }: FnSceneProps) {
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

export function SceneFn07({ sceneId, sceneIndex, p, accent, isPlaying }: FnSceneProps) {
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

export function SceneFn08({ sceneId, sceneIndex, p, accent, isPlaying }: FnSceneProps) {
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

