"use client";

import { useState } from "react";
import type { EltisVideoEpisode } from "@/lib/eltis-video-episodes";
import styles from "./eltis-video-player.module.css";

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function easeOut(value: number): number {
  const c = clamp01(value);
  return 1 - (1 - c) ** 3;
}

function seg(progress: number, start: number, span: number): number {
  return easeOut((progress - start) / span);
}

function Panel({
  x,
  y,
  w,
  h,
  rx = 16,
  stroke = "rgba(255,255,255,0.16)",
  fill = "rgba(11, 15, 30, 0.8)",
  opacity = 1,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  rx?: number;
  stroke?: string;
  fill?: string;
  opacity?: number;
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={rx}
      fill={fill}
      stroke={stroke}
      strokeWidth={1.6}
      opacity={opacity}
    />
  );
}

function SceneEp01({ sceneId, p, accent }: { sceneId: string; p: number; accent: string }) {
  if (sceneId === "s1-estrutura") {
    const a1 = seg(p, 0.05, 0.35);
    const a2 = seg(p, 0.3, 0.35);
    const a3 = seg(p, 0.55, 0.35);
    return (
      <g>
        <Panel x={48} y={84} w={688} h={82} stroke={accent} opacity={a1} />
        <text x={78} y={120} fill="#f8fafc" fontSize="22" fontWeight="800" opacity={a1}>
          EXAME OFICIAL ELTiS 2.0 · 50 QUESTÕES
        </text>
        <text x={78} y={147} fill="#cbd5e1" fontSize="14" opacity={a1}>
          Dois blocos sequenciais que avaliam inglês escolar de ensino médio
        </text>

        <Panel x={48} y={186} w={332} h={210} stroke="rgba(56,189,248,0.65)" opacity={a2} />
        <text x={72} y={222} fill="#38bdf8" fontSize="14" fontWeight="800" opacity={a2}>
          BLOCO 1 · LISTENING
        </text>
        <text x={72} y={266} fill="#ffffff" fontSize="42" fontWeight="800" opacity={a2}>
          24
        </text>
        <text x={132} y={262} fill="#e2e8f0" fontSize="16" fontWeight="600" opacity={a2}>
          questões em áudio
        </text>
        <rect x={72} y={286} width={280 * a2} height={10} rx={5} fill="#38bdf8" />
        <text x={72} y={326} fill="#cbd5e1" fontSize="13.5" opacity={a2}>
          • Instruções em sala &amp; Matemática falada
        </text>
        <text x={72} y={352} fill="#cbd5e1" fontSize="13.5" opacity={a2}>
          • Diálogos escolares &amp; Palestras curtas
        </text>

        <Panel x={404} y={186} w={332} h={210} stroke="rgba(244,114,182,0.65)" opacity={a3} />
        <text x={428} y={222} fill={accent} fontSize="14" fontWeight="800" opacity={a3}>
          BLOCO 2 · READING
        </text>
        <text x={428} y={266} fill="#ffffff" fontSize="42" fontWeight="800" opacity={a3}>
          26
        </text>
        <text x={488} y={262} fill="#e2e8f0" fontSize="16" fontWeight="600" opacity={a3}>
          questões escritas
        </text>
        <rect x={428} y={286} width={280 * a3} height={10} rx={5} fill={accent} />
        <text x={428} y={326} fill="#cbd5e1" fontSize="13.5" opacity={a3}>
          • Gramática em contexto &amp; Vocabulário
        </text>
        <text x={428} y={352} fill="#cbd5e1" fontSize="13.5" opacity={a3}>
          • Textos de Ciências, História &amp; Tabelas
        </text>
      </g>
    );
  }

  if (sceneId === "s2-regras-audio") {
    const a1 = seg(p, 0.08, 0.38);
    const a2 = seg(p, 0.42, 0.4);
    const pulse = 1 + 0.08 * Math.sin(p * Math.PI * 6);
    return (
      <g>
        <Panel x={48} y={96} w={330} h={295} stroke="#38bdf8" opacity={a1} />
        <circle cx={112} cy={170} r={34 * pulse} fill="rgba(56,189,248,0.18)" stroke="#38bdf8" strokeWidth={2} opacity={a1} />
        <text x={112} y={179} textAnchor="middle" fill="#38bdf8" fontSize="26" fontWeight="900" opacity={a1}>
          2×
        </text>
        <text x={165} y={162} fill="#ffffff" fontSize="20" fontWeight="800" opacity={a1}>
          Partes 1 &amp; 2
        </text>
        <text x={165} y={187} fill="#93c5fd" fontSize="14" opacity={a1}>
          Instruções + Matemática
        </text>
        <text x={74} y={244} fill="#e2e8f0" fontSize="15" fontWeight="700" opacity={a1}>
          1ª audição: capte a estrutura
        </text>
        <text x={74} y={278} fill="#e2e8f0" fontSize="15" fontWeight="700" opacity={a1}>
          2ª audição: confirme números e regras
        </text>
        <rect x={74} y={310} width={272} height={46} rx={12} fill="rgba(56,189,248,0.14)" opacity={a1} />
        <text x={92} y={338} fill="#bae6fd" fontSize="13.5" fontWeight="700" opacity={a1}>
          Nunca desperdice a 1ª tentativa!
        </text>

        <Panel x={402} y={96} w={334} h={295} stroke="#fbbf24" opacity={a2} />
        <circle cx={466} cy={170} r={34} fill="rgba(251,191,36,0.18)" stroke="#fbbf24" strokeWidth={2} opacity={a2} />
        <text x={466} y={179} textAnchor="middle" fill="#fbbf24" fontSize="26" fontWeight="900" opacity={a2}>
          1×
        </text>
        <text x={518} y={162} fill="#ffffff" fontSize="20" fontWeight="800" opacity={a2}>
          Partes 3 &amp; 4
        </text>
        <text x={518} y={187} fill="#fde68a" fontSize="14" opacity={a2}>
          Diálogos + Palestras
        </text>
        <text x={428} y={244} fill="#e2e8f0" fontSize="15" fontWeight="700" opacity={a2}>
          Toca apenas UMA vez
        </text>
        <text x={428} y={278} fill="#e2e8f0" fontSize="15" fontWeight="700" opacity={a2}>
          Radar ligado para &quot;but / however&quot;
        </text>
        <rect x={428} y={310} width={276} height={46} rx={12} fill="rgba(251,191,36,0.14)" opacity={a2} />
        <text x={446} y={338} fill="#fef08a" fontSize="13.5" fontWeight="700" opacity={a2}>
          Ouça quem decide e o motivo real
        </text>
      </g>
    );
  }

  if (sceneId === "s3-escala") {
    const beam = seg(p, 0.1, 0.72);
    const barW = 610;
    const beaconX = 82 + barW * ((704 - 500) / 300) * beam;
    const bands = [
      { label: "N3 · 606+", x: 82 + barW * ((606 - 500) / 300), color: "#94a3b8" },
      { label: "N4 · 670+", x: 82 + barW * ((670 - 500) / 300), color: "#38bdf8" },
      { label: "N5 · 704+", x: 82 + barW * ((704 - 500) / 300), color: "#34d399" },
    ];
    return (
      <g>
        <Panel x={48} y={94} w={688} h={298} stroke={accent} opacity={seg(p, 0.02, 0.25)} />
        <text x={82} y={140} fill="#ffffff" fontSize="21" fontWeight="800">
          ESCALA OFICIAL ELTiS 2.0 (500 A 800)
        </text>
        <text x={82} y={168} fill="#cbd5e1" fontSize="14">
          Pontuação combinada em 6 eixos: Gramática, Entrelinhas, Leitura, Vocab, Áudio e Detalhes
        </text>

        <rect x={82} y={232} width={barW} height={18} rx={9} fill="rgba(255,255,255,0.12)" />
        <rect
          x={82}
          y={232}
          width={Math.max(12, beaconX - 82)}
          height={18}
          rx={9}
          fill={accent}
        />

        {bands.map((b) => (
          <g key={b.label}>
            <line x1={b.x} y1={212} x2={b.x} y2={266} stroke={b.color} strokeWidth={2.5} />
            <text x={b.x} y={200} textAnchor="middle" fill={b.color} fontSize="13.5" fontWeight="800">
              {b.label}
            </text>
          </g>
        ))}

        <circle cx={beaconX} cy={241} r={14} fill="#34d399" stroke="#ffffff" strokeWidth={3} />
        <text x={82} y={322} fill="#a7f3d0" fontSize="16" fontWeight="800" opacity={seg(p, 0.45, 0.35)}>
          Nível 4 (670) = Aprovação acadêmica  ·  Nível 5 (704+) = Domínio pleno
        </text>
        <text x={82} y={352} fill="#cbd5e1" fontSize="13.5" opacity={seg(p, 0.55, 0.35)}>
          Cada micro-habilidade dominada puxa sua nota estimada para cima.
        </text>
      </g>
    );
  }

  const s1 = seg(p, 0.05, 0.3);
  const s2 = seg(p, 0.33, 0.3);
  const s3 = seg(p, 0.62, 0.3);
  const steps = [
    { num: "01", title: "IDENTIFICAR", desc: "Que estrutura ou pista a questão pede?", op: s1, color: "#38bdf8" },
    { num: "02", title: "ELIMINAR (×)", desc: "Risque 2 armadilhas e extremos primeiro.", op: s2, color: "#fb7185" },
    { num: "03", title: "CONFIRMAR", desc: "Valide na evidência exata antes de marcar.", op: s3, color: "#34d399" },
  ];
  return (
    <g>
      {steps.map((step, i) => {
        const y = 96 + i * 102;
        return (
          <g key={step.num} opacity={step.op}>
            <Panel x={56} y={y} w={672} h={84} stroke={step.color} />
            <circle cx={110} cy={y + 42} r={24} fill={step.color} opacity={0.22} stroke={step.color} strokeWidth={2} />
            <text x={110} y={y + 49} textAnchor="middle" fill={step.color} fontSize="18" fontWeight="900">
              {step.num}
            </text>
            <text x={156} y={y + 38} fill="#ffffff" fontSize="19" fontWeight="800">
              {step.title}
            </text>
            <text x={156} y={y + 62} fill="#cbd5e1" fontSize="14.5">
              {step.desc}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function SceneEp02({ sceneId, p, accent }: { sceneId: string; p: number; accent: string }) {
  if (sceneId === "s1-duas-audicoes") {
    const a1 = seg(p, 0.06, 0.35);
    const a2 = seg(p, 0.45, 0.4);
    return (
      <g>
        <Panel x={48} y={96} w={688} h={134} stroke={accent} opacity={a1} />
        <text x={76} y={134} fill={accent} fontSize="15" fontWeight="800" opacity={a1}>
          1ª AUDIÇÃO · MAPA RÁPIDO
        </text>
        <text x={76} y={168} fill="#ffffff" fontSize="22" fontWeight="800" opacity={a1}>
          Anote apenas QUEM age + NÚMEROS soltos
        </text>
        <text x={76} y={198} fill="#cbd5e1" fontSize="14.5" opacity={a1}>
          Não tente escrever frases inteiras — organize colunas mentais simples.
        </text>

        <Panel x={48} y={252} w={688} h={134} stroke="#34d399" opacity={a2} />
        <text x={76} y={290} fill="#34d399" fontSize="15" fontWeight="800" opacity={a2}>
          2ª AUDIÇÃO · CONFIRMAÇÃO CIRÚRGICA
        </text>
        <text x={76} y={324} fill="#ffffff" fontSize="22" fontWeight="800" opacity={a2}>
          Trave UNIDADES, EXCEÇÕES e a PERGUNTA FINAL
        </text>
        <text x={76} y={354} fill="#cbd5e1" fontSize="14.5" opacity={a2}>
          Cheque se pedem o total, a diferença ou o valor restante por hora/item.
        </text>
      </g>
    );
  }

  if (sceneId === "s2-sequencia") {
    const a1 = seg(p, 0.06, 0.35);
    const a2 = seg(p, 0.45, 0.4);
    return (
      <g>
        <Panel x={48} y={94} w={688} h={176} stroke={accent} opacity={a1} />
        <text x={76} y={130} fill={accent} fontSize="14" fontWeight="800" opacity={a1}>
          ORDEM TEMPORAL NAS INSTRUÇÕES
        </text>
        <text x={76} y={162} fill="#ffffff" fontSize="19" fontWeight="700" opacity={a1}>
          &quot;Power down the meter BEFORE filling out the pink form.&quot;
        </text>
        <rect x={76} y={188} width={226} height={54} rx={12} fill="rgba(52,211,153,0.18)" stroke="#34d399" opacity={a1} />
        <text x={189} y={221} textAnchor="middle" fill="#a7f3d0" fontSize="15" fontWeight="800" opacity={a1}>
          1º Desligar o aparelho
        </text>
        <text x={326} y={221} fill={accent} fontSize="22" fontWeight="900" opacity={a1}>
          →
        </text>
        <rect x={364} y={188} width={246} height={54} rx={12} fill="rgba(56,189,248,0.16)" stroke={accent} opacity={a1} />
        <text x={487} y={221} textAnchor="middle" fill="#bae6fd" fontSize="15" fontWeight="800" opacity={a1}>
          2º Preencher a ficha rosa
        </text>

        <Panel x={48} y={292} w={688} h={94} stroke="#fb7185" fill="rgba(69,10,20,0.68)" opacity={a2} />
        <text x={78} y={334} fill="#fda4af" fontSize="18" fontWeight="800" opacity={a2}>
          × DISTRATOR CLÁSSICO: &quot;Complete the form first, then turn off...&quot;
        </text>
        <text x={78} y={362} fill="#fecdd3" fontSize="14" opacity={a2}>
          Inverteu antes/depois ou trocou condição (&quot;unless&quot; / &quot;do not&quot;)? Corte na hora!
        </text>
      </g>
    );
  }

  if (sceneId === "s3-taxa-fixa") {
    const a1 = seg(p, 0.06, 0.3);
    const a2 = seg(p, 0.34, 0.32);
    const a3 = seg(p, 0.65, 0.3);
    return (
      <g>
        <Panel x={48} y={92} w={688} h={300} stroke={accent} />
        <text x={76} y={132} fill={accent} fontSize="15" fontWeight="800">
          EQUAÇÃO DE ÁUDIO AO VIVO · EXEMPLO REAL DO ELTiS
        </text>
        <g opacity={a1}>
          <rect x={76} y={160} width={174} height={82} rx={14} fill="rgba(56,189,248,0.16)" stroke="#38bdf8" />
          <text x={163} y={192} textAnchor="middle" fill="#bae6fd" fontSize="13" fontWeight="700">
            FLAT FEE (FIXO)
          </text>
          <text x={163} y={226} textAnchor="middle" fill="#ffffff" fontSize="28" fontWeight="900">
            $45
          </text>
        </g>

        <text x={274} y={214} fill="#ffffff" fontSize="30" fontWeight="900" opacity={a2}>
          +
        </text>

        <g opacity={a2}>
          <rect x={306} y={160} width={186} height={82} rx={14} fill="rgba(251,191,36,0.16)" stroke="#fbbf24" />
          <text x={399} y={192} textAnchor="middle" fill="#fde68a" fontSize="13" fontWeight="700">
            PER HOUR (VARIÁVEL)
          </text>
          <text x={399} y={226} textAnchor="middle" fill="#ffffff" fontSize="28" fontWeight="900">
            18 · h
          </text>
        </g>

        <text x={516} y={214} fill="#ffffff" fontSize="30" fontWeight="900" opacity={a2}>
          =
        </text>

        <g opacity={a2}>
          <rect x={548} y={160} width={156} height={82} rx={14} fill="rgba(52,211,153,0.16)" stroke="#34d399" />
          <text x={626} y={192} textAnchor="middle" fill="#a7f3d0" fontSize="13" fontWeight="700">
            ORÇAMENTO TOTAL
          </text>
          <text x={626} y={226} textAnchor="middle" fill="#ffffff" fontSize="28" fontWeight="900">
            $153
          </text>
        </g>

        <g opacity={a3}>
          <rect x={76} y={272} width={628} height={88} rx={14} fill="rgba(16,185,129,0.18)" stroke="#34d399" />
          <text x={104} y={310} fill="#a7f3d0" fontSize="19" fontWeight="800">
            45 + 18h = 153   →   18h = 108   →   h = 6 horas
          </text>
          <text x={104} y={338} fill="#e2e8f0" fontSize="14">
            Separou fixo de variável? A conta se resolve em segundos na 2ª audição.
          </text>
        </g>
      </g>
    );
  }

  const tiles = [
    { tag: "DESCONTO", rule: "20% off → × 0.80", sub: "Calcule o que FICA (80%), não só o corte", color: "#34d399", op: seg(p, 0.05, 0.3) },
    { tag: "ORDEM INVERTIDA", rule: "4 less than 2w → 2w − 4", sub: "'less than' manda o 4 para DEPOIS do 2w", color: "#fbbf24", op: seg(p, 0.34, 0.3) },
    { tag: "AGRUPAMENTO", rule: "remaining / left over → ( )", sub: "Use parênteses antes de dividir!", color: "#f472b6", op: seg(p, 0.63, 0.3) },
  ];
  return (
    <g>
      {tiles.map((t, idx) => {
        const y = 94 + idx * 102;
        return (
          <g key={t.tag} opacity={t.op}>
            <Panel x={52} y={y} w={680} h={84} stroke={t.color} />
            <rect x={74} y={y + 18} width={154} height={48} rx={10} fill={t.color} opacity={0.18} />
            <text x={151} y={y + 47} textAnchor="middle" fill={t.color} fontSize="13" fontWeight="900">
              {t.tag}
            </text>
            <text x={252} y={y + 39} fill="#ffffff" fontSize="21" fontWeight="800">
              {t.rule}
            </text>
            <text x={252} y={y + 64} fill="#cbd5e1" fontSize="14">
              {t.sub}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function SceneEp03({ sceneId, p, accent }: { sceneId: string; p: number; accent: string }) {
  if (sceneId === "s1-uma-chance") {
    const slots = [
      { k: "1. QUEM CONVERSA", v: "Aluna × Orientadora / Colega de laboratório", op: seg(p, 0.08, 0.28) },
      { k: "2. IMPASSE REAL", v: "Conflito de horário, regra ou dúvida de projeto", op: seg(p, 0.35, 0.28) },
      { k: "3. DECISÃO PRÁTICA", v: "O que combinam fazer logo após a conversa", op: seg(p, 0.62, 0.3) },
    ];
    return (
      <g>
        <Panel x={48} y={86} w={688} h={74} stroke={accent} />
        <circle cx={96} cy={123} r={10} fill="#ef4444" />
        <text x={120} y={130} fill="#ffffff" fontSize="19" fontWeight="800">
          ESCUTA ÚNICA (1×) · 3 ALVOS IMEDIATOS
        </text>
        {slots.map((s, idx) => (
          <g key={s.k} opacity={s.op}>
            <Panel x={48} y={176 + idx * 76} w={688} h={64} stroke="rgba(251,191,36,0.45)" />
            <text x={76} y={204 + idx * 76} fill={accent} fontSize="13" fontWeight="800">
              {s.k}
            </text>
            <text x={76} y={228 + idx * 76} fill="#f8fafc" fontSize="16.5" fontWeight="600">
              {s.v}
            </text>
          </g>
        ))}
      </g>
    );
  }

  if (sceneId === "s2-virada") {
    const turn = seg(p, 0.36, 0.34);
    return (
      <g>
        <Panel x={48} y={96} w={688} h={112} stroke="rgba(148,163,184,0.45)" opacity={1 - turn * 0.45} />
        <text x={78} y={132} fill="#94a3b8" fontSize="13.5" fontWeight="800">
          ABERTURA EDUCADA (GERALMENTE DISTRAÇÃO)
        </text>
        <text x={78} y={172} fill="#cbd5e1" fontSize="22" fontWeight="700">
          &quot;Joining the robotics fair sounds exciting...&quot;
        </text>

        <rect x={236} y={224} width={286} height={42} rx={21} fill={accent} opacity={0.95} />
        <text x={379} y={251} textAnchor="middle" fill="#111827" fontSize="15.5" fontWeight="900">
          BUT / STILL / THE CATCH IS...
        </text>

        <Panel x={48} y={282} w={688} h={116} stroke="#34d399" fill="rgba(6, 78, 59, 0.42)" opacity={0.3 + 0.7 * turn} />
        <text x={78} y={318} fill="#6ee7b7" fontSize="13.5" fontWeight="800">
          ONDE ESTÁ A RESPOSTA DO ELTiS ✓
        </text>
        <text x={78} y={356} fill="#ffffff" fontSize="22" fontWeight="800">
          &quot;...my chemistry shift runs until 4 PM on Thursdays.&quot;
        </text>
      </g>
    );
  }

  if (sceneId === "s3-intencao") {
    const needle = seg(p, 0.15, 0.65);
    const angle = -65 + needle * 65; // stops cleanly at center-right nuanced zone
    return (
      <g>
        <Panel x={48} y={96} w={688} h={296} stroke={accent} />
        <text x={78} y={136} fill="#ffffff" fontSize="20" fontWeight="800">
          TOM &amp; INTENÇÃO IMPLÍCITA NO DIÁLOGO
        </text>
        <path
          d="M 220 310 A 150 150 0 0 1 520 310"
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth={22}
          strokeLinecap="round"
        />
        <path
          d="M 300 182 A 150 150 0 0 1 440 182"
          fill="none"
          stroke="#34d399"
          strokeWidth={22}
          strokeLinecap="round"
        />
        <g transform={`translate(370, 310) rotate(${angle})`}>
          <line x1={0} y1={0} x2={0} y2={-122} stroke="#fbbf24" strokeWidth={5} strokeLinecap="round" />
          <circle cx={0} cy={0} r={10} fill="#fbbf24" />
        </g>
        <text x={112} y={346} fill="#fda4af" fontSize="14.5" fontWeight="800">
          × Raiva extrema
        </text>
        <text x={370} y={354} textAnchor="middle" fill="#6ee7b7" fontSize="16" fontWeight="900">
          Cautela / Hesitação prática ✓
        </text>
        <text x={556} y={346} fill="#fda4af" fontSize="14.5" fontWeight="800">
          × Euforia cega
        </text>
      </g>
    );
  }

  const c1 = seg(p, 0.05, 0.3);
  const c2 = seg(p, 0.34, 0.3);
  const c3 = seg(p, 0.62, 0.3);
  return (
    <g>
      <Panel x={48} y={96} w={212} h={292} stroke="#38bdf8" opacity={c1} />
      <text x={72} y={136} fill="#38bdf8" fontSize="14" fontWeight="800" opacity={c1}>
        1. TÓPICO CENTRAL
      </text>
      <text x={72} y={178} fill="#ffffff" fontSize="19" fontWeight="800" opacity={c1}>
        Fenômeno da aula
      </text>
      <text x={72} y={214} fill="#cbd5e1" fontSize="13.5" opacity={c1}>
        Ex.: Plantas conservam água no solo árido
      </text>

      <text x={270} y={248} fill={accent} fontSize="24" fontWeight="900" opacity={c2}>
        →
      </text>

      <Panel x={294} y={96} w={212} h={292} stroke={accent} opacity={c2} />
      <text x={318} y={136} fill={accent} fontSize="14" fontWeight="800" opacity={c2}>
        2. CAUSA / EFEITO
      </text>
      <text x={318} y={178} fill="#ffffff" fontSize="19" fontWeight="800" opacity={c2}>
        as a result / so
      </text>
      <text x={318} y={214} fill="#cbd5e1" fontSize="13.5" opacity={c2}>
        Mecanismo que explica o resultado
      </text>

      <text x={516} y={248} fill="#34d399" fontSize="24" fontWeight="900" opacity={c3}>
        →
      </text>

      <Panel x={540} y={96} w={200} h={292} stroke="#34d399" opacity={c3} />
      <text x={562} y={136} fill="#34d399" fontSize="14" fontWeight="800" opacity={c3}>
        3. EXEMPLO
      </text>
      <text x={562} y={178} fill="#ffffff" fontSize="19" fontWeight="800" opacity={c3}>
        for instance...
      </text>
      <text x={562} y={214} fill="#cbd5e1" fontSize="13.5" opacity={c3}>
        Prova o porquê da pergunta final
      </text>
    </g>
  );
}

function SceneEp04({ sceneId, p, accent }: { sceneId: string; p: number; accent: string }) {
  if (sceneId === "s1-corte-sujeito") {
    const cut = seg(p, 0.25, 0.35);
    const arc = seg(p, 0.56, 0.35);
    return (
      <g>
        <Panel x={48} y={96} w={688} h={296} stroke={accent} />
        <text x={78} y={136} fill={accent} fontSize="14.5" fontWeight="800">
          CIRURGIA DE PREPOSIÇÃO · ACHE O SUJEITO REAL
        </text>
        <text x={78} y={214} fill="#ffffff" fontSize="25" fontWeight="800">
          The collection
        </text>
        <rect
          x={252}
          y={178}
          width={246}
          height={52}
          rx={10}
          fill="rgba(251,113,133,0.14)"
          stroke="#fb7185"
          strokeDasharray="6 4"
          opacity={cut}
        />
        <text x={264} y={214} fill="#fda4af" fontSize="22" fontWeight="700" opacity={1 - cut * 0.45}>
          [of handwritten letters]
        </text>
        {cut > 0.2 && (
          <line
            x1={256}
            y1={206}
            x2={256 + 236 * cut}
            y2={206}
            stroke="#fb7185"
            strokeWidth={3.5}
          />
        )}
        <text x={514} y={214} fill="#34d399" fontSize="26" fontWeight="900" opacity={arc}>
          WAS donated. ✓
        </text>

        <path
          d="M 164 236 Q 360 318 548 236"
          fill="none"
          stroke="#34d399"
          strokeWidth={3.5}
          strokeDasharray={460}
          strokeDashoffset={460 * (1 - arc)}
        />
        <text x={78} y={348} fill="#a7f3d0" fontSize="16" fontWeight="800" opacity={arc}>
          collection = singular → verbo no singular (WAS)
        </text>
      </g>
    );
  }

  if (sceneId === "s2-neither-nor") {
    const link = seg(p, 0.34, 0.42);
    return (
      <g>
        <Panel x={48} y={96} w={688} h={296} stroke={accent} />
        <text x={78} y={136} fill={accent} fontSize="14.5" fontWeight="800">
          REGRA DE PROXIMIDADE · NEITHER A NOR B
        </text>
        <text x={78} y={218} fill="#94a3b8" fontSize="24" fontWeight="700">
          Neither the coach nor
        </text>
        <rect x={346} y={182} width={154} height={52} rx={12} fill="rgba(52,211,153,0.18)" stroke="#34d399" opacity={link} />
        <text x={358} y={218} fill="#ffffff" fontSize="24" fontWeight="900">
          the players
        </text>
        <text x={516} y={218} fill="#34d399" fontSize="25" fontWeight="900" opacity={link}>
          WERE ready.
        </text>

        <path
          d="M 424 242 Q 486 294 550 236"
          fill="none"
          stroke="#34d399"
          strokeWidth={3.5}
          strokeDasharray={180}
          strokeDashoffset={180 * (1 - link)}
        />
        <text x={78} y={334} fill="#e2e8f0" fontSize="16" fontWeight="700" opacity={link}>
          O verbo concorda sempre com o termo MAIS PRÓXIMO de nor / or!
        </text>
      </g>
    );
  }

  if (sceneId === "s3-despite-although") {
    const a1 = seg(p, 0.08, 0.36);
    const a2 = seg(p, 0.44, 0.38);
    return (
      <g>
        <Panel x={48} y={94} w={688} h={136} stroke="#38bdf8" opacity={a1} />
        <text x={78} y={134} fill="#38bdf8" fontSize="17" fontWeight="900">
          DESPITE / IN SPITE OF  +  SUBSTANTIVO ou VERBO -ING
        </text>
        <text x={78} y={176} fill="#ffffff" fontSize="22" fontWeight="800">
          Despite [the heavy rain], the bus arrived on time.
        </text>
        <text x={78} y={206} fill="#bae6fd" fontSize="14">
          Sem verbo conjugado logo após a lacuna? Use Despite!
        </text>

        <Panel x={48} y={252} w={688} h={136} stroke="#34d399" opacity={a2} />
        <text x={78} y={292} fill="#34d399" fontSize="17" fontWeight="900">
          ALTHOUGH / EVEN THOUGH  +  SUJEITO + VERBO
        </text>
        <text x={78} y={334} fill="#ffffff" fontSize="22" fontWeight="800">
          Although [it rained heavily], the bus arrived on time.
        </text>
        <text x={78} y={364} fill="#a7f3d0" fontSize="14">
          Tem sujeito + verbo conjugado depois? Use Although!
        </text>
      </g>
    );
  }

  const swap = seg(p, 0.32, 0.44);
  return (
    <g>
      <Panel x={48} y={96} w={688} h={296} stroke={accent} />
      <text x={78} y={136} fill={accent} fontSize="14.5" fontWeight="800">
        PAST PERFECT &amp; INVERSÃO FORMAL (SEM &quot;IF&quot;)
      </text>
      <text x={78} y={202} fill="#94a3b8" fontSize="23" fontWeight="700" opacity={1 - swap * 0.55}>
        If  the team  had calibrated  the sensor...
      </text>
      <text x={370} y={248} fill={accent} fontSize="24" fontWeight="900" opacity={swap}>
        ↓  (remove &quot;If&quot;, puxa &quot;Had&quot; para a frente)
      </text>
      <rect x={68} y={268} width={646} height={64} rx={14} fill="rgba(167,139,250,0.2)" stroke={accent} opacity={swap} />
      <text x={90} y={310} fill="#ffffff" fontSize="23" fontWeight="900" opacity={swap}>
        Had the team calibrated the sensor, errors would drop.
      </text>
      <text x={78} y={366} fill="#ddd6fe" fontSize="14" opacity={swap}>
        Mesmo sentido condicional de &quot;If + Past Perfect&quot;, muito comum no Nível 5.
      </text>
    </g>
  );
}

function SceneEp05({ sceneId, p, accent }: { sceneId: string; p: number; accent: string }) {
  if (sceneId === "s1-pergunta-primeiro") {
    const scanY = 200 + 130 * seg(p, 0.25, 0.55);
    return (
      <g>
        <Panel x={48} y={90} w={688} h={74} stroke={accent} />
        <text x={78} y={134} fill="#6ee7b7" fontSize="19" fontWeight="900">
          PASSO 1: LEIA A PERGUNTA ANTES → LIGUE O RADAR
        </text>
        <Panel x={48} y={180} w={688} h={210} stroke="rgba(255,255,255,0.2)" />
        <rect x={76} y={214} width={540} height={14} rx={7} fill="rgba(148,163,184,0.25)" />
        <rect x={76} y={252} width={608} height={24} rx={8} fill="rgba(52,211,153,0.28)" stroke="#34d399" />
        <text x={90} y={269} fill="#ecfdf5" fontSize="13.5" fontWeight="800">
          EVIDÊNCIA ENCONTRADA: &quot;warm surface layers slowed nutrient flow&quot;
        </text>
        <rect x={76} y={298} width={500} height={14} rx={7} fill="rgba(148,163,184,0.25)" />
        <rect x={76} y={332} width={440} height={14} rx={7} fill="rgba(148,163,184,0.25)" />
        <line x1={62} y1={scanY} x2={722} y2={scanY} stroke={accent} strokeWidth={3} opacity={0.75} />
      </g>
    );
  }

  if (sceneId === "s2-texto-tabela") {
    const link = seg(p, 0.35, 0.45);
    return (
      <g>
        <Panel x={48} y={94} w={336} h={292} stroke={accent} />
        <text x={72} y={130} fill={accent} fontSize="14" fontWeight="800">
          TABELA · KELP SURVEY
        </text>
        <text x={72} y={168} fill="#94a3b8" fontSize="13" fontWeight="700">
          COVE  ·  CHANGE  ·  TEMP
        </text>
        <rect x={68} y={186} width={296} height={54} rx={10} fill="rgba(255,255,255,0.06)" />
        <text x={84} y={218} fill="#cbd5e1" fontSize="15">
          North Cove   ·   +18%   ·   12°C
        </text>
        <rect x={68} y={256} width={296} height={60} rx={10} fill="rgba(52,211,153,0.24)" stroke="#34d399" strokeWidth={2} />
        <text x={84} y={292} fill="#ffffff" fontSize="16" fontWeight="900">
          South Cove   ·   −24%   ·   18°C
        </text>

        <path
          d="M 372 286 Q 410 286 426 244"
          fill="none"
          stroke={accent}
          strokeWidth={3.5}
          strokeDasharray={140}
          strokeDashoffset={140 * (1 - link)}
        />

        <Panel x={428} y={94} w={308} h={292} stroke="#38bdf8" opacity={0.45 + 0.55 * link} />
        <text x={452} y={130} fill="#38bdf8" fontSize="14" fontWeight="800">
          PARÁGRAFO CAUSAL
        </text>
        <text x={452} y={182} fill="#ffffff" fontSize="18" fontWeight="800">
          &quot;Above 17°C, nutrient
        </text>
        <text x={452} y={212} fill="#ffffff" fontSize="18" fontWeight="800">
          uptake slows sharply.&quot;
        </text>
        <text x={452} y={272} fill="#a7f3d0" fontSize="14.5" fontWeight="700" opacity={link}>
          Dado da tabela + porquê no texto = 100% de certeza.
        </text>
      </g>
    );
  }

  if (sceneId === "s3-vocab-contexto") {
    const reveal = seg(p, 0.32, 0.42);
    return (
      <g>
        <Panel x={48} y={96} w={688} h={296} stroke={accent} />
        <text x={78} y={138} fill={accent} fontSize="15" fontWeight="800">
          VOCABULÁRIO PELO CONTEXTO · SEM TRADUÇÃO LITERAL
        </text>
        <text x={78} y={208} fill="#ffffff" fontSize="22" fontWeight="700">
          &quot;Although the data looked promising, researchers remained{' '}
          <tspan fill="#fbbf24" fontWeight="900">
            tentative
          </tspan>
          .&quot;
        </text>
        <rect x={78} y={252} width={286} height={58} rx={12} fill="rgba(251,191,36,0.16)" stroke="#fbbf24" opacity={reveal} />
        <text x={96} y={287} fill="#fde68a" fontSize="15" fontWeight="800" opacity={reveal}>
          Contraste &quot;Although&quot; → cautela!
        </text>
        <rect x={392} y={252} width={310} height={58} rx={12} fill="rgba(52,211,153,0.18)" stroke="#34d399" opacity={reveal} />
        <text x={412} y={287} fill="#a7f3d0" fontSize="15.5" fontWeight="900" opacity={reveal}>
          Sentido: cauteloso / provisório ✓
        </text>
      </g>
    );
  }

  const clue = seg(p, 0.12, 0.36);
  const infer = seg(p, 0.48, 0.36);
  return (
    <g>
      <Panel x={48} y={96} w={688} h={296} stroke={accent} />
      <text x={78} y={138} fill={accent} fontSize="15" fontWeight="800">
        LEITURA NAS ENTRELINHAS · PISTA CONCRETA
      </text>
      <rect x={78} y={170} width={628} height={82} rx={14} fill="rgba(56,189,248,0.14)" stroke="#38bdf8" opacity={clue} />
      <text x={102} y={204} fill="#bae6fd" fontSize="13.5" fontWeight="800" opacity={clue}>
        GESTO NO TEXTO
      </text>
      <text x={102} y={232} fill="#ffffff" fontSize="20" fontWeight="800" opacity={clue}>
        &quot;Maya folded her lab sheet twice before knocking.&quot;
      </text>

      <rect x={78} y={278} width={628} height={84} rx={14} fill="rgba(52,211,153,0.18)" stroke="#34d399" opacity={infer} />
      <text x={102} y={312} fill="#6ee7b7" fontSize="13.5" fontWeight="800" opacity={infer}>
        INFERÊNCIA SEGURA
      </text>
      <text x={102} y={340} fill="#ffffff" fontSize="19" fontWeight="800" opacity={infer}>
        Ela estava hesitante / insegura ao entrar — sem inventar história! ✓
      </text>
    </g>
  );
}

function SceneEp06({ sceneId, p, accent }: { sceneId: string; p: number; accent: string }) {
  if (sceneId === "s1-extremos") {
    const words = [
      { txt: "always / never", ok: false, op: seg(p, 0.06, 0.28) },
      { txt: "completely / impossible", ok: false, op: seg(p, 0.28, 0.28) },
      { txt: "often / suggests that", ok: true, op: seg(p, 0.54, 0.34) },
    ];
    return (
      <g>
        <Panel x={48} y={88} w={688} h={74} stroke={accent} />
        <text x={78} y={132} fill="#ffffff" fontSize="20" fontWeight="800">
          FILTRO ANTI-PEGADINHA: CORTE PALAVRAS ABSOLUTAS
        </text>
        {words.map((w, i) => {
          const y = 178 + i * 74;
          const stroke = w.ok ? "#34d399" : "#fb7185";
          return (
            <g key={w.txt} opacity={w.op}>
              <Panel x={58} y={y} w={668} h={58} stroke={stroke} />
              <text x={88} y={y + 37} fill={w.ok ? "#a7f3d0" : "#fecdd3"} fontSize="20" fontWeight="800">
                {w.ok ? `✓  Nuance acadêmica: "${w.txt}"` : `×  Extremo suspeito: "${w.txt}"`}
              </text>
            </g>
          );
        })}
      </g>
    );
  }

  if (sceneId === "s2-eliminacao") {
    const cutA = seg(p, 0.14, 0.28);
    const cutC = seg(p, 0.4, 0.28);
    const pickD = seg(p, 0.68, 0.28);
    const opts = [
      { id: "A", label: "States students never need written labs", cut: cutA, win: 0 },
      { id: "B", label: "Mentions only the morning bell rule", cut: 0, win: 0 },
      { id: "C", label: "Reverses who sets up the microscope", cut: cutC, win: 0 },
      { id: "D", label: "Explains why warm coves lost kelp", cut: 0, win: pickD },
    ];
    return (
      <g>
        <Panel x={48} y={90} w={688} h={302} stroke={accent} />
        <text x={78} y={128} fill={accent} fontSize="14.5" fontWeight="800">
          FERRAMENTA DE RISCAR (×) ANTES DE MARCAR
        </text>
        {opts.map((opt, idx) => {
          const y = 148 + idx * 58;
          const isCut = opt.cut > 0.2;
          const isWin = opt.win > 0.2;
          return (
            <g key={opt.id}>
              <rect
                x={76}
                y={y}
                width={632}
                height={46}
                rx={12}
                fill={
                  isWin
                    ? "rgba(52,211,153,0.22)"
                    : isCut
                      ? "rgba(251,113,133,0.12)"
                      : "rgba(255,255,255,0.06)"
                }
                stroke={isWin ? "#34d399" : isCut ? "#fb7185" : "rgba(255,255,255,0.16)"}
              />
              <text
                x={98}
                y={y + 29}
                fill={isWin ? "#ecfdf5" : isCut ? "#94a3b8" : "#f8fafc"}
                fontSize="16"
                fontWeight="700"
              >
                {opt.id}) {opt.label}
              </text>
              {isCut && (
                <text x={670} y={y + 29} fill="#fb7185" fontSize="18" fontWeight="900">
                  ×
                </text>
              )}
              {isWin && (
                <text x={670} y={y + 29} fill="#34d399" fontSize="18" fontWeight="900">
                  ✓
                </text>
              )}
            </g>
          );
        })}
      </g>
    );
  }

  if (sceneId === "s3-ritmo") {
    const fast = seg(p, 0.08, 0.45);
    const deep = seg(p, 0.4, 0.45);
    return (
      <g>
        <Panel x={48} y={96} w={330} h={292} stroke="#38bdf8" opacity={fast} />
        <text x={78} y={138} fill="#38bdf8" fontSize="14.5" fontWeight="800">
          RITMO RÁPIDO
        </text>
        <text x={78} y={208} fill="#ffffff" fontSize="52" fontWeight="900">
          ~35s
        </text>
        <text x={78} y={248} fill="#e2e8f0" fontSize="17" fontWeight="700">
          Gramática &amp; Vocabulário
        </text>
        <text x={78} y={288} fill="#cbd5e1" fontSize="14">
          Corte preposições e olhe a palavra depois da lacuna.
        </text>

        <Panel x={404} y={96} w={332} h={292} stroke="#34d399" opacity={deep} />
        <text x={434} y={138} fill="#34d399" fontSize="14.5" fontWeight="800">
          FOLGA INTELIGENTE
        </text>
        <text x={434} y={208} fill="#ffffff" fontSize="52" fontWeight="900">
          ~65s
        </text>
        <text x={434} y={248} fill="#e2e8f0" fontSize="17" fontWeight="700">
          Textos Longos &amp; Tabelas
        </text>
        <text x={434} y={288} fill="#cbd5e1" fontSize="14">
          Tempo economizado garante leitura calma sem pressa.
        </text>
      </g>
    );
  }

  const step1 = seg(p, 0.08, 0.28);
  const step2 = seg(p, 0.35, 0.28);
  const step3 = seg(p, 0.62, 0.3);
  return (
    <g>
      <Panel x={48} y={96} w={688} h={296} stroke={accent} />
      <text x={78} y={138} fill={accent} fontSize="15" fontWeight="800">
        CICLO COMPLETO PARA BATER NÍVEL 5 (704+)
      </text>
      {[
        { y: 170, title: "1. Entendeu as regras nestas aulas", tag: "CONCLUÍDO ✓", op: step1, color: "#34d399" },
        { y: 238, title: "2. Pratique nos Treinos por micro-habilidade", tag: "PRÓXIMO PASSO ▶", op: step2, color: "#38bdf8" },
        { y: 306, title: "3. Valide no Simulado Cronometrado (24q)", tag: "PROVA REAL", op: step3, color: accent },
      ].map((row) => (
        <g key={row.title} opacity={row.op}>
          <rect x={76} y={row.y} width={632} height={54} rx={12} fill="rgba(255,255,255,0.07)" stroke={row.color} />
          <text x={98} y={row.y + 33} fill="#ffffff" fontSize="17" fontWeight="800">
            {row.title}
          </text>
          <text x={688} y={row.y + 33} textAnchor="end" fill={row.color} fontSize="13.5" fontWeight="900">
            {row.tag}
          </text>
        </g>
      ))}
    </g>
  );
}

function TrapBoard({
  title,
  wrong,
  right,
  tip,
  p,
  accent,
}: {
  title: string;
  wrong: string;
  right: string;
  tip: string;
  p: number;
  accent: string;
}) {
  const a1 = seg(p, 0.06, 0.3);
  const a2 = seg(p, 0.36, 0.32);
  const a3 = seg(p, 0.64, 0.3);
  return (
    <g>
      <Panel x={48} y={88} w={688} h={58} stroke={accent} opacity={a1} />
      <text x={76} y={124} fill={accent} fontSize="16" fontWeight="900" opacity={a1}>
        ⚠ ARMADILHA CLÁSSICA DE PT-BR · {title}
      </text>

      <Panel x={48} y={162} w={688} h={98} stroke="#fb7185" fill="rgba(69,10,20,0.72)" opacity={a1} />
      <text x={76} y={196} fill="#fda4af" fontSize="13.5" fontWeight="800" opacity={a1}>
        × EVITE DIZER ASSIM
      </text>
      <text x={76} y={232} fill="#fecdd3" fontSize="21" fontWeight="800" opacity={a1}>
        {wrong}
      </text>

      <Panel x={48} y={276} w={688} h={118} stroke="#34d399" fill="rgba(6,78,59,0.52)" opacity={a2} />
      <text x={76} y={310} fill="#6ee7b7" fontSize="13.5" fontWeight="800" opacity={a2}>
        ✓ FORMA CERTA EM INGLÊS
      </text>
      <text x={76} y={346} fill="#ffffff" fontSize="21" fontWeight="900" opacity={a2}>
        {right}
      </text>
      <text x={76} y={376} fill="#a7f3d0" fontSize="14" opacity={a3}>
        {tip}
      </text>
    </g>
  );
}

function MiniCheckBoard({
  prompt,
  hint,
  answer,
  cta,
  p,
  accent,
}: {
  prompt: string;
  hint: string;
  answer: string;
  cta: string;
  p: number;
  accent: string;
}) {
  const a1 = seg(p, 0.05, 0.3);
  const a2 = seg(p, 0.36, 0.3);
  const a3 = seg(p, 0.62, 0.32);
  return (
    <g>
      <Panel x={48} y={90} w={688} h={132} stroke={accent} opacity={a1} />
      <text x={76} y={126} fill={accent} fontSize="14" fontWeight="900" opacity={a1}>
        MINI-CHECAGEM RÁPIDA · TESTE ANTES DE PRATICAR
      </text>
      <text x={76} y={168} fill="#ffffff" fontSize="20.5" fontWeight="800" opacity={a1}>
        {prompt}
      </text>
      <text x={76} y={200} fill="#cbd5e1" fontSize="14.5" opacity={a2}>
        Pista: {hint}
      </text>

      <Panel x={48} y={240} w={688} h={84} stroke="#34d399" fill="rgba(6,78,59,0.52)" opacity={a2} />
      <text x={76} y={272} fill="#6ee7b7" fontSize="13" fontWeight="800" opacity={a2}>
        RESPOSTA CONFIRMADA ✓
      </text>
      <text x={76} y={306} fill="#ffffff" fontSize="22" fontWeight="900" opacity={a2}>
        {answer}
      </text>

      <rect x={48} y={342} width={688} height={54} rx={14} fill="rgba(56,189,248,0.16)" stroke={accent} opacity={a3} />
      <text x={76} y={375} fill="#f8fafc" fontSize="15.5" fontWeight="800" opacity={a3}>
        ▶ Próximo passo: {cta}
      </text>
    </g>
  );
}

function SceneFn01({ sceneId, p, accent }: { sceneId: string; p: number; accent: string }) {
  if (sceneId === "fn01-s1-conceito") {
    const a1 = seg(p, 0.05, 0.32);
    const a2 = seg(p, 0.36, 0.36);
    const markerX = 110 + 185 * a2;
    return (
      <g>
        <Panel x={48} y={88} w={688} h={304} stroke={accent} opacity={a1} />
        <text x={78} y={128} fill={accent} fontSize="15" fontWeight="900">
          SIMPLE PAST · AÇÃO FECHADA NO PASSADO
        </text>
        <text x={78} y={162} fill="#ffffff" fontSize="22" fontWeight="800">
          Começou e terminou num tempo definido lá atrás
        </text>

        <line x1={96} y1={242} x2={680} y2={242} stroke="rgba(255,255,255,0.28)" strokeWidth={4} strokeLinecap="round" />
        <circle cx={markerX} cy={242} r={16} fill={accent} stroke="#ffffff" strokeWidth={3} opacity={a2} />
        <text x={markerX} y={214} textAnchor="middle" fill={accent} fontSize="14" fontWeight="900" opacity={a2}>
          PASSADO ✓
        </text>
        <circle cx={596} cy={242} r={12} fill="#94a3b8" />
        <text x={596} y={214} textAnchor="middle" fill="#cbd5e1" fontSize="13.5" fontWeight="800">
          AGORA
        </text>

        <rect x={78} y={288} width={628} height={74} rx={14} fill="rgba(56,189,248,0.14)" stroke={accent} opacity={a2} />
        <text x={102} y={320} fill="#bae6fd" fontSize="14" fontWeight="800" opacity={a2}>
          PALAVRAS-CHAVE DO PASSADO FECHADO:
        </text>
        <text x={102} y={348} fill="#ffffff" fontSize="18" fontWeight="800" opacity={a2}>
          yesterday  ·  last week  ·  two days ago  ·  in 2022
        </text>
      </g>
    );
  }

  if (sceneId === "fn01-s2-formula") {
    const a1 = seg(p, 0.06, 0.28);
    const a2 = seg(p, 0.34, 0.28);
    const a3 = seg(p, 0.62, 0.3);
    return (
      <g>
        <Panel x={48} y={88} w={332} h={142} stroke="#34d399" opacity={a1} />
        <text x={72} y={122} fill="#34d399" fontSize="14" fontWeight="900">
          AFIRMATIVA (+)
        </text>
        <text x={72} y={158} fill="#ffffff" fontSize="18" fontWeight="800">
          Regular: verb + -ed
        </text>
        <text x={72} y={186} fill="#cbd5e1" fontSize="14.5">
          finished · studied · walked
        </text>
        <text x={72} y={212} fill="#fde68a" fontSize="14.5" fontWeight="700">
          Irregular: went · saw · wrote
        </text>

        <Panel x={402} y={88} w={334} h={142} stroke="#fb7185" opacity={a2} />
        <text x={426} y={122} fill="#fb7185" fontSize="14" fontWeight="900">
          NEGATIVA (−) &amp; PERGUNTA (?)
        </text>
        <text x={426} y={158} fill="#ffffff" fontSize="18" fontWeight="800">
          didn&apos;t + verbo BASE
        </text>
        <text x={426} y={188} fill="#ffffff" fontSize="18" fontWeight="800">
          Did + sujeito + verbo BASE?
        </text>
        <text x={426} y={214} fill="#fecdd3" fontSize="13.5">
          O &quot;did&quot; já carrega o passado!
        </text>

        <Panel x={48} y={252} w={688} h={140} stroke={accent} opacity={a3} />
        <text x={76} y={288} fill={accent} fontSize="14.5" fontWeight="900">
          EXCEÇÃO DO VERBO TO BE (SEM &quot;DID&quot;)
        </text>
        <text x={76} y={326} fill="#ffffff" fontSize="21" fontWeight="800">
          I / He / She / It → WAS (wasn&apos;t)   ·   You / We / They → WERE (weren&apos;t)
        </text>
        <text x={76} y={362} fill="#bae6fd" fontSize="14.5">
          Pergunta: &quot;Were the samples ready?&quot; / &quot;Was the lab open?&quot;
        </text>
      </g>
    );
  }

  if (sceneId === "fn01-s3-exemplos") {
    const rows = [
      { tag: "+", en: "Maya wrote the lab report yesterday.", pt: "Irregular (write → wrote)", color: "#34d399", op: seg(p, 0.06, 0.24) },
      { tag: "−", en: "She didn't forget the graph.", pt: "didn't + base (forget)", color: "#fb7185", op: seg(p, 0.3, 0.24) },
      { tag: "?", en: "Did you finish on time?", pt: "Did + sujeito + base (finish)", color: "#38bdf8", op: seg(p, 0.54, 0.24) },
      { tag: "BE", en: "The results were clear.", pt: "Plural no passado = were", color: "#fbbf24", op: seg(p, 0.74, 0.24) },
    ];
    return (
      <g>
        {rows.map((r, idx) => {
          const y = 88 + idx * 78;
          return (
            <g key={r.tag} opacity={r.op}>
              <Panel x={48} y={y} w={688} h={66} stroke={r.color} />
              <rect x={68} y={y + 14} width={50} height={38} rx={10} fill={r.color} opacity={0.22} />
              <text x={93} y={y + 39} textAnchor="middle" fill={r.color} fontSize="16" fontWeight="900">
                {r.tag}
              </text>
              <text x={136} y={y + 31} fill="#ffffff" fontSize="18.5" fontWeight="800">
                {r.en}
              </text>
              <text x={136} y={y + 53} fill="#cbd5e1" fontSize="13.5">
                {r.pt}
              </text>
            </g>
          );
        })}
      </g>
    );
  }

  if (sceneId === "fn01-s4-armadilha") {
    return (
      <TrapBoard
        title="DOBRAR O PASSADO COM DID"
        wrong="She didn't went to lab.  /  Did you studied?"
        right="She didn't go to lab.  /  Did you study?"
        tip="Depois de did ou didn't, o verbo principal SEMPRE fica na forma base."
        p={p}
        accent={accent}
      />
    );
  }

  return (
    <MiniCheckBoard
      prompt="Yesterday, the class ___ (not / visit) the museum."
      hint="Passado definido (yesterday) + frase negativa = didn't + verbo base"
      answer="didn't visit"
      cta="Clique em '1. Praticar no nível fácil' para fixar Simple Past!"
      p={p}
      accent={accent}
    />
  );
}

function SceneFn02({ sceneId, p, accent }: { sceneId: string; p: number; accent: string }) {
  if (sceneId === "fn02-s1-conceito") {
    const a1 = seg(p, 0.06, 0.34);
    const a2 = seg(p, 0.44, 0.36);
    return (
      <g>
        <Panel x={48} y={92} w={332} h={298} stroke={accent} opacity={a1} />
        <text x={74} y={132} fill={accent} fontSize="15" fontWeight="900">
          SIMPLE PRESENT
        </text>
        <text x={74} y={168} fill="#ffffff" fontSize="22" fontWeight="800">
          Rotina, Regras &amp; Fatos
        </text>
        <text x={74} y={214} fill="#e2e8f0" fontSize="15">
          • Acontece todo dia / sempre
        </text>
        <text x={74} y={248} fill="#e2e8f0" fontSize="15">
          • Fatos científicos e horários
        </text>
        <rect x={74} y={286} width={276} height={68} rx={12} fill="rgba(52,211,153,0.16)" />
        <text x={92} y={315} fill="#a7f3d0" fontSize="13.5" fontWeight="800">
          Pistas: every day · usually · always
        </text>
        <text x={92} y={339} fill="#ffffff" fontSize="14.5" fontWeight="700">
          &quot;Water boils at 100°C.&quot;
        </text>

        <Panel x={404} y={92} w={332} h={298} stroke="#38bdf8" opacity={a2} />
        <text x={430} y={132} fill="#38bdf8" fontSize="15" fontWeight="900">
          PRESENT CONTINUOUS
        </text>
        <text x={430} y={168} fill="#ffffff" fontSize="22" fontWeight="800">
          Agora ou Temporário
        </text>
        <text x={430} y={214} fill="#e2e8f0" fontSize="15">
          • Em andamento neste instante
        </text>
        <text x={430} y={248} fill="#e2e8f0" fontSize="15">
          • Projeto só desta semana
        </text>
        <rect x={430} y={286} width={276} height={68} rx={12} fill="rgba(56,189,248,0.16)" />
        <text x={448} y={315} fill="#bae6fd" fontSize="13.5" fontWeight="800">
          Pistas: right now · today · this week
        </text>
        <text x={448} y={339} fill="#ffffff" fontSize="14.5" fontWeight="700">
          &quot;They are testing it now.&quot;
        </text>
      </g>
    );
  }

  if (sceneId === "fn02-s2-formula") {
    const a1 = seg(p, 0.08, 0.34);
    const a2 = seg(p, 0.44, 0.36);
    return (
      <g>
        <Panel x={48} y={92} w={688} h={138} stroke={accent} opacity={a1} />
        <text x={76} y={128} fill={accent} fontSize="14.5" fontWeight="900">
          FÓRMULA 1 · SIMPLE PRESENT
        </text>
        <text x={76} y={168} fill="#ffffff" fontSize="21" fontWeight="800">
          I/You/We/They + verbo   |   He/She/It + verbo-S / -ES
        </text>
        <text x={76} y={202} fill="#a7f3d0" fontSize="14.5">
          Negativa/Pergunta: do / don&apos;t  ·  does / doesn&apos;t (+ verbo sem -s!)
        </text>

        <Panel x={48} y={252} w={688} h={138} stroke="#38bdf8" opacity={a2} />
        <text x={76} y={288} fill="#38bdf8" fontSize="14.5" fontWeight="900">
          FÓRMULA 2 · PRESENT CONTINUOUS
        </text>
        <text x={76} y={328} fill="#ffffff" fontSize="22" fontWeight="800">
          am / is / are  +  verbo-ING
        </text>
        <text x={76} y={362} fill="#bae6fd" fontSize="14.5">
          Os dois pedaços andam juntos: &quot;She is reading&quot;, nunca &quot;She reading&quot;.
        </text>
      </g>
    );
  }

  if (sceneId === "fn02-s3-exemplos") {
    const a1 = seg(p, 0.08, 0.34);
    const a2 = seg(p, 0.46, 0.36);
    return (
      <g>
        <Panel x={48} y={94} w={688} h={136} stroke={accent} opacity={a1} />
        <text x={76} y={130} fill={accent} fontSize="14" fontWeight="900">
          ROTINA / HORÁRIO FIXO (SIMPLE PRESENT)
        </text>
        <text x={76} y={172} fill="#ffffff" fontSize="22" fontWeight="800">
          &quot;The library opens at 8 AM every day.&quot;
        </text>
        <text x={76} y={204} fill="#cbd5e1" fontSize="14.5">
          Sujeito singular (the library) + rotina (every day) → opens com -s.
        </text>

        <Panel x={48} y={254} w={688} h={136} stroke="#38bdf8" opacity={a2} />
        <text x={76} y={290} fill="#38bdf8" fontSize="14" fontWeight="900">
          AÇÃO EM ANDAMENTO (PRESENT CONTINUOUS)
        </text>
        <text x={76} y={332} fill="#ffffff" fontSize="22" fontWeight="800">
          &quot;Right now, students are testing a solar car.&quot;
        </text>
        <text x={76} y={364} fill="#cbd5e1" fontSize="14.5">
          Sinal &quot;Right now&quot; + plural (students) → are testing.
        </text>
      </g>
    );
  }

  if (sceneId === "fn02-s4-armadilha") {
    return (
      <TrapBoard
        title="ESQUECER O -S OU USAR -ING EM VERBO DE ESTADO"
        wrong="The sensor measure heat.  /  I am knowing the answer."
        right="The sensor measures heat.  /  I know the answer."
        tip="Verbos de estado (know, believe, prefer, need, own) evitam -ing!"
        p={p}
        accent={accent}
      />
    );
  }

  return (
    <MiniCheckBoard
      prompt="Usually Anna walks to school, but today she ___ (take) the bus."
      hint="'Usually' = rotina (walks), 'but today' = ação temporária hoje!"
      answer="is taking"
      cta="Pratique no nível fácil para dominar o presente no ELTiS!"
      p={p}
      accent={accent}
    />
  );
}

function SceneFn03({ sceneId, p, accent }: { sceneId: string; p: number; accent: string }) {
  if (sceneId === "fn03-s1-conceito") {
    const a1 = seg(p, 0.06, 0.34);
    const a2 = seg(p, 0.42, 0.38);
    return (
      <g>
        <Panel x={48} y={90} w={688} h={140} stroke="#94a3b8" opacity={a1} />
        <text x={76} y={124} fill="#94a3b8" fontSize="14" fontWeight="900">
          SIMPLE PAST · PORTA FECHADA NO PASSADO
        </text>
        <text x={76} y={162} fill="#ffffff" fontSize="21" fontWeight="800">
          Tempo fechado (in 2022, yesterday, last week)
        </text>
        <line x1={76} y1={198} x2={340} y2={198} stroke="#94a3b8" strokeWidth={4} />
        <circle cx={210} cy={198} r={9} fill="#94a3b8" />
        <text x={360} y={204} fill="#cbd5e1" fontSize="14">
          Foco em QUANDO aconteceu lá atrás.
        </text>

        <Panel x={48} y={248} w={688} h={144} stroke={accent} fill="rgba(244,114,182,0.12)" opacity={a2} />
        <text x={76} y={282} fill={accent} fontSize="14" fontWeight="900">
          PRESENT PERFECT · PONTE DO PASSADO ATÉ O AGORA
        </text>
        <text x={76} y={320} fill="#ffffff" fontSize="21" fontWeight="800">
          Ainda continua ativo ou o resultado vale HOJE!
        </text>
        <line x1={76} y1={356} x2={76 + 520 * a2} y2={356} stroke={accent} strokeWidth={5} strokeLinecap="round" />
        <circle cx={76 + 520 * a2} cy={356} r={10} fill="#34d399" stroke="#ffffff" strokeWidth={2} />
        <text x={614} y={362} fill="#6ee7b7" fontSize="14" fontWeight="900">
          HOJE ✓
        </text>
      </g>
    );
  }

  if (sceneId === "fn03-s2-formula") {
    const a1 = seg(p, 0.08, 0.34);
    const a2 = seg(p, 0.44, 0.36);
    return (
      <g>
        <Panel x={48} y={92} w={688} h={134} stroke={accent} opacity={a1} />
        <text x={76} y={128} fill={accent} fontSize="14.5" fontWeight="900">
          FÓRMULA DO PRESENT PERFECT
        </text>
        <text x={76} y={172} fill="#ffffff" fontSize="24" fontWeight="900">
          have / has  +  Particípio (3ª coluna)
        </text>
        <text x={76} y={204} fill="#fbcfe8" fontSize="14.5">
          I/You/We/They have finished  ·  He/She/It has written / has been
        </text>

        <Panel x={48} y={246} w={334} h={144} stroke="#34d399" opacity={a2} />
        <text x={72} y={280} fill="#34d399" fontSize="14" fontWeight="900">
          PISTAS DE PRESENT PERFECT
        </text>
        <text x={72} y={316} fill="#ffffff" fontSize="18" fontWeight="800">
          since · for · already · yet
        </text>
        <text x={72} y={348} fill="#a7f3d0" fontSize="15.5">
          ever · never · recently · so far
        </text>

        <Panel x={402} y={246} w={334} h={144} stroke="#38bdf8" opacity={a2} />
        <text x={426} y={280} fill="#38bdf8" fontSize="14" fontWeight="900">
          PISTAS DE SIMPLE PAST
        </text>
        <text x={426} y={316} fill="#ffffff" fontSize="18" fontWeight="800">
          yesterday · last year · ago
        </text>
        <text x={426} y={348} fill="#bae6fd" fontSize="15.5">
          in 2021 · on Monday · when I was...
        </text>
      </g>
    );
  }

  if (sceneId === "fn03-s3-exemplos") {
    const a1 = seg(p, 0.08, 0.34);
    const a2 = seg(p, 0.46, 0.36);
    return (
      <g>
        <Panel x={48} y={94} w={688} h={138} stroke={accent} opacity={a1} />
        <text x={76} y={130} fill={accent} fontSize="14" fontWeight="900">
          PRESENT PERFECT (AINDA VALE HOJE!)
        </text>
        <text x={76} y={172} fill="#ffffff" fontSize="21" fontWeight="800">
          &quot;The school has used solar panels since 2022.&quot;
        </text>
        <text x={76} y={206} fill="#fbcfe8" fontSize="14.5">
          Começou em 2022 e a escola CONTINUA usando até hoje.
        </text>

        <Panel x={48} y={252} w={688} h={138} stroke="#38bdf8" opacity={a2} />
        <text x={76} y={288} fill="#38bdf8" fontSize="14" fontWeight="900">
          SIMPLE PAST (EVENTO PONTUAL CONCLUÍDO)
        </text>
        <text x={76} y={330} fill="#ffffff" fontSize="21" fontWeight="800">
          &quot;The school installed solar panels in 2022.&quot;
        </text>
        <text x={76} y={364} fill="#bae6fd" fontSize="14.5">
          &quot;in 2022&quot; marca uma data fechada no passado → installed.
        </text>
      </g>
    );
  }

  if (sceneId === "fn03-s4-armadilha") {
    return (
      <TrapBoard
        title="DATA FECHADA COM HAVE / PRESENTE COM 'HÁ 3 ANOS'"
        wrong="I have finished yesterday.  /  I study here for 3 years."
        right="I finished yesterday.  /  I have studied here for 3 years."
        tip="Nunca junte 'have/has' com yesterday/last week; use Present Perfect para ações que continuam."
        p={p}
        accent={accent}
      />
    );
  }

  return (
    <MiniCheckBoard
      prompt="Our club ___ (collect) 200 books since March."
      hint="'since March' liga março até hoje + 'Our club' é singular (it)"
      answer="has collected"
      cta="Treine esse contraste nos exercícios guiados de nível fácil!"
      p={p}
      accent={accent}
    />
  );
}

function SceneFn04({ sceneId, p, accent }: { sceneId: string; p: number; accent: string }) {
  if (sceneId === "fn04-s1-conceito") {
    const cards = [
      { label: "CONTRASTE", desc: "Virada de sentido", ex: "although / despite / however", color: "#f472b6", op: seg(p, 0.05, 0.25) },
      { label: "CAUSA", desc: "Motivo / porquê", ex: "because / since / as", color: "#38bdf8", op: seg(p, 0.26, 0.25) },
      { label: "EFEITO", desc: "Resultado lógico", ex: "so / therefore / as a result", color: "#34d399", op: seg(p, 0.47, 0.25) },
      { label: "CONDIÇÃO", desc: "Regra / exceção", ex: "if / unless (= if not)", color: "#fbbf24", op: seg(p, 0.68, 0.25) },
    ];
    return (
      <g>
        {cards.map((c, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const x = 48 + col * 354;
          const y = 92 + row * 156;
          return (
            <g key={c.label} opacity={c.op}>
              <Panel x={x} y={y} w={334} h={138} stroke={c.color} />
              <text x={x + 24} y={y + 38} fill={c.color} fontSize="15" fontWeight="900">
                {c.label}
              </text>
              <text x={x + 24} y={y + 72} fill="#ffffff" fontSize="19" fontWeight="800">
                {c.desc}
              </text>
              <text x={x + 24} y={y + 108} fill="#e2e8f0" fontSize="14.5" fontWeight="700">
                {c.ex}
              </text>
            </g>
          );
        })}
      </g>
    );
  }

  if (sceneId === "fn04-s2-formula") {
    const a1 = seg(p, 0.06, 0.3);
    const a2 = seg(p, 0.36, 0.3);
    const a3 = seg(p, 0.64, 0.3);
    return (
      <g>
        <Panel x={48} y={88} w={688} h={92} stroke="#34d399" opacity={a1} />
        <text x={74} y={122} fill="#34d399" fontSize="14" fontWeight="900">
          ALTHOUGH / EVEN THOUGH / BECAUSE / UNLESS
        </text>
        <text x={74} y={158} fill="#ffffff" fontSize="20" fontWeight="800">
          + SUJEITO + VERBO CONJUGADO (frase completa)
        </text>

        <Panel x={48} y={196} w={688} h={92} stroke="#38bdf8" opacity={a2} />
        <text x={74} y={230} fill="#38bdf8" fontSize="14" fontWeight="900">
          DESPITE / IN SPITE OF / BECAUSE OF
        </text>
        <text x={74} y={266} fill="#ffffff" fontSize="20" fontWeight="800">
          + SUBSTANTIVO ou VERBO -ING (sem verbo conjugado!)
        </text>

        <Panel x={48} y={304} w={688} h={88} stroke={accent} opacity={a3} />
        <text x={74} y={338} fill={accent} fontSize="14" fontWeight="900">
          HOWEVER / THEREFORE / MOREOVER
        </text>
        <text x={74} y={372} fill="#ffffff" fontSize="19" fontWeight="800">
          Ligam duas frases: &quot;...; however, ...&quot; ou &quot;. Therefore, ...&quot;
        </text>
      </g>
    );
  }

  if (sceneId === "fn04-s3-exemplos") {
    const a1 = seg(p, 0.08, 0.32);
    const a2 = seg(p, 0.42, 0.34);
    return (
      <g>
        <Panel x={48} y={92} w={688} h={142} stroke="#38bdf8" opacity={a1} />
        <text x={76} y={128} fill="#38bdf8" fontSize="14" fontWeight="900">
          CONTRASTE: FRASE COMPLETA vs SUBSTANTIVO
        </text>
        <text x={76} y={168} fill="#ffffff" fontSize="20.5" fontWeight="800">
          Although [it rained], we played. ✓
        </text>
        <text x={76} y={206} fill="#a7f3d0" fontSize="20.5" fontWeight="800">
          Despite [the rain], we played. ✓
        </text>

        <Panel x={48} y={252} w={688} h={138} stroke={accent} opacity={a2} />
        <text x={76} y={288} fill={accent} fontSize="14" fontWeight="900">
          CAUSA → CONSEQUÊNCIA (THEREFORE)
        </text>
        <text x={76} y={328} fill="#ffffff" fontSize="20.5" fontWeight="800">
          &quot;The trail flooded; therefore, the hike was canceled.&quot;
        </text>
        <text x={76} y={362} fill="#ddd6fe" fontSize="14.5">
          Causa (alagou) → Consequência (cancelada) marcada por &quot;therefore&quot;.
        </text>
      </g>
    );
  }

  if (sceneId === "fn04-s4-armadilha") {
    return (
      <TrapBoard
        title="ALTHOUGH + BUT NA MESMA FRASE / 'DESPITE OF'"
        wrong="Although it was late, but we stayed.  /  Despite of the rain..."
        right="Although it was late, we stayed.  /  Despite the rain..."
        tip="Nunca repita contraste com Although + but; e nunca use 'of' depois de Despite."
        p={p}
        accent={accent}
      />
    );
  }

  return (
    <MiniCheckBoard
      prompt="___ the tight budget, the club built two robots."
      hint="Contraste + logo após a lacuna vem só o substantivo 'the tight budget'"
      answer="Despite"
      cta="Clique em '1. Praticar no nível fácil' para treinar conectivos!"
      p={p}
      accent={accent}
    />
  );
}

function SceneFn05({ sceneId, p, accent }: { sceneId: string; p: number; accent: string }) {
  if (sceneId === "fn05-s1-conceito") {
    const a1 = seg(p, 0.08, 0.34);
    const a2 = seg(p, 0.44, 0.36);
    return (
      <g>
        <Panel x={48} y={92} w={688} h={136} stroke="#fb7185" fill="rgba(69,10,20,0.58)" opacity={a1} />
        <text x={76} y={130} fill="#fda4af" fontSize="14.5" fontWeight="900">
          × MITO QUE TRAVA NA LEITURA
        </text>
        <text x={76} y={172} fill="#fecdd3" fontSize="21" fontWeight="800">
          &quot;Preciso traduzir 100% das palavras para responder.&quot;
        </text>
        <text x={76} y={204} fill="#cbd5e1" fontSize="14">
          Isso gasta tempo e gera pânico diante de 1 palavra desconhecida.
        </text>

        <Panel x={48} y={248} w={688} h={144} stroke="#34d399" fill="rgba(6,78,59,0.48)" opacity={a2} />
        <text x={76} y={286} fill="#6ee7b7" fontSize="14.5" fontWeight="900">
          ✓ LEITURA ESTRATÉGICA DO ZERO
        </text>
        <text x={76} y={326} fill="#ffffff" fontSize="21" fontWeight="800">
          Assunto geral + Palavra-chave da pergunta + Frase-âncora!
        </text>
        <text x={76} y={362} fill="#a7f3d0" fontSize="14.5">
          Você acerta a questão mesmo pulando palavras difíceis que não foram perguntadas.
        </text>
      </g>
    );
  }

  if (sceneId === "fn05-s2-formula") {
    const steps = [
      { n: "1", t: "TÍTULO + 1ª FRASE", d: "Descubra o tema geral (sobre o que é o texto).", c: accent, op: seg(p, 0.06, 0.28) },
      { n: "2", t: "PERGUNTA + 2 PALAVRAS-CHAVE", d: "Procure quem, onde, quando ou por quê na pergunta.", c: "#38bdf8", op: seg(p, 0.34, 0.28) },
      { n: "3", t: "FRASE-ÂNCORA NO TEXTO", d: "Ache o trecho exato e confirme (atenção a sinônimos!).", c: "#34d399", op: seg(p, 0.62, 0.3) },
    ];
    return (
      <g>
        {steps.map((s, idx) => {
          const y = 92 + idx * 102;
          return (
            <g key={s.n} opacity={s.op}>
              <Panel x={48} y={y} w={688} h={84} stroke={s.c} />
              <circle cx={98} cy={y + 42} r={22} fill={s.c} opacity={0.22} stroke={s.c} strokeWidth={2} />
              <text x={98} y={y + 49} textAnchor="middle" fill={s.c} fontSize="19" fontWeight="900">
                {s.n}
              </text>
              <text x={140} y={y + 38} fill="#ffffff" fontSize="18.5" fontWeight="800">
                {s.t}
              </text>
              <text x={140} y={y + 64} fill="#cbd5e1" fontSize="14.5">
                {s.d}
              </text>
            </g>
          );
        })}
      </g>
    );
  }

  if (sceneId === "fn05-s3-exemplos") {
    const a1 = seg(p, 0.08, 0.34);
    const a2 = seg(p, 0.44, 0.36);
    return (
      <g>
        <Panel x={48} y={90} w={688} h={170} stroke={accent} opacity={a1} />
        <text x={76} y={124} fill={accent} fontSize="14" fontWeight="900">
          AVISO ESCOLAR CURTO (LEIA SEM TRAVAR!)
        </text>
        <text x={76} y={166} fill="#ffffff" fontSize="19.5" fontWeight="700">
          &quot;The science room closes at 3:30 PM on Friday for floor waxing.&quot;
        </text>
        <rect x={72} y={186} width={540} height={48} rx={10} fill="rgba(52,211,153,0.22)" stroke="#34d399" opacity={a2} />
        <text x={88} y={217} fill="#ecfdf5" fontSize="20" fontWeight="900" opacity={a2}>
          &quot;Bring projects to Room 104.&quot;  ← FRASE-ÂNCORA ✓
        </text>

        <Panel x={48} y={280} w={688} h={112} stroke="#38bdf8" opacity={a2} />
        <text x={76} y={316} fill="#38bdf8" fontSize="14" fontWeight="900">
          PERGUNTA: Where should students bring projects on Friday?
        </text>
        <text x={76} y={356} fill="#ffffff" fontSize="22" fontWeight="900">
          Palavra-chave: &quot;projects&quot; → Resposta: Room 104! ✓
        </text>
      </g>
    );
  }

  if (sceneId === "fn05-s4-armadilha") {
    return (
      <TrapBoard
        title="EFEITO ESPELHO (PALAVRAS REPETIDAS COM SENTIDO TROCADO)"
        wrong="Escolher a opção só porque copiou '3:30 PM' e 'science room'"
        right="Conferir se a alternativa confirma o FATO EXATO pedido pela pergunta"
        tip="Distratores reciclam palavras do texto trocando local, horário ou pessoa."
        p={p}
        accent={accent}
      />
    );
  }

  return (
    <MiniCheckBoard
      prompt="Por que a sala de ciências fecha às 15h30 na sexta?"
      hint="Olhe logo depois de '3:30 PM on Friday': 'for floor waxing'"
      answer="Para manutenção / enceramento do piso (floor waxing)"
      cta="Comece agora seus exercícios fáceis de leitura literal!"
      p={p}
      accent={accent}
    />
  );
}

function SceneFn06({ sceneId, p, accent }: { sceneId: string; p: number; accent: string }) {
  if (sceneId === "fn06-s1-conceito") {
    const a1 = seg(p, 0.06, 0.28);
    const a2 = seg(p, 0.34, 0.28);
    const a3 = seg(p, 0.62, 0.3);
    return (
      <g>
        <Panel x={48} y={90} w={688} h={300} stroke={accent} />
        <text x={76} y={130} fill={accent} fontSize="15" fontWeight="900">
          LINHA DO TEMPO NO PASSADO + HIPÓTESES
        </text>
        <line x1={88} y1={242} x2={690} y2={242} stroke="rgba(255,255,255,0.28)" strokeWidth={4} />

        <g opacity={a1}>
          <circle cx={166} cy={242} r={14} fill="#c084fc" />
          <text x={166} y={202} textAnchor="middle" fill="#e9d5ff" fontSize="14.5" fontWeight="900">
            1º PASSADO
          </text>
          <text x={166} y={282} textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="800">
            Past Perfect
          </text>
          <text x={166} y={304} textAnchor="middle" fill="#cbd5e1" fontSize="13">
            had + particípio
          </text>
        </g>

        <g opacity={a2}>
          <circle cx={390} cy={242} r={14} fill="#38bdf8" />
          <text x={390} y={202} textAnchor="middle" fill="#bae6fd" fontSize="14.5" fontWeight="900">
            EM CURSO + CORTE
          </text>
          <text x={390} y={282} textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="800">
            Past Cont. + Simple Past
          </text>
          <text x={390} y={304} textAnchor="middle" fill="#cbd5e1" fontSize="13">
            was -ing WHEN rang
          </text>
        </g>

        <g opacity={a3}>
          <circle cx={614} cy={242} r={14} fill="#34d399" />
          <text x={614} y={202} textAnchor="middle" fill="#a7f3d0" fontSize="14.5" fontWeight="900">
            HIPÓTESE (SE...)
          </text>
          <text x={614} y={282} textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="800">
            Condicionais
          </text>
          <text x={614} y={304} textAnchor="middle" fill="#cbd5e1" fontSize="13">
            If ... → will / would
          </text>
        </g>
      </g>
    );
  }

  if (sceneId === "fn06-s2-formula") {
    const rows = [
      { tag: "PAST CONT.", f: "was / were + -ing   +   when + Simple Past", c: "#38bdf8", op: seg(p, 0.06, 0.28) },
      { tag: "PAST PERFECT", f: "had + particípio (ação que veio ANTES no passado)", c: accent, op: seg(p, 0.34, 0.28) },
      { tag: "CONDICIONAIS", f: "If+Pres → will  |  If+Past → would  |  If+had → would have", c: "#34d399", op: seg(p, 0.62, 0.3) },
    ];
    return (
      <g>
        {rows.map((r, idx) => {
          const y = 92 + idx * 102;
          return (
            <g key={r.tag} opacity={r.op}>
              <Panel x={48} y={y} w={688} h={84} stroke={r.c} />
              <text x={76} y={y + 32} fill={r.c} fontSize="13.5" fontWeight="900">
                {r.tag}
              </text>
              <text x={76} y={y + 62} fill="#ffffff" fontSize="18.5" fontWeight="800">
                {r.f}
              </text>
            </g>
          );
        })}
      </g>
    );
  }

  if (sceneId === "fn06-s3-exemplos") {
    const items = [
      { tag: "INTERRUPÇÃO", en: "We were measuring the liquid when the bell rang.", c: "#38bdf8", op: seg(p, 0.06, 0.28) },
      { tag: "ANTERIORIDADE", en: "By 9 AM, the team had already finished the setup.", c: accent, op: seg(p, 0.34, 0.28) },
      { tag: "CONDICIONAL", en: "If it rains, the lab will move indoors.", c: "#34d399", op: seg(p, 0.62, 0.3) },
    ];
    return (
      <g>
        {items.map((it, idx) => {
          const y = 92 + idx * 102;
          return (
            <g key={it.tag} opacity={it.op}>
              <Panel x={48} y={y} w={688} h={84} stroke={it.c} />
              <text x={76} y={y + 32} fill={it.c} fontSize="13.5" fontWeight="900">
                {it.tag}
              </text>
              <text x={76} y={y + 62} fill="#ffffff" fontSize="19.5" fontWeight="800">
                &quot;{it.en}&quot;
              </text>
            </g>
          );
        })}
      </g>
    );
  }

  if (sceneId === "fn06-s4-armadilha") {
    return (
      <TrapBoard
        title="COLOCAR 'WILL' OU 'WOULD' LOGO DEPOIS DO 'IF'"
        wrong="If it will rain tomorrow...  /  If I would have time..."
        right="If it rains tomorrow, we will...  /  If I had time, I would..."
        tip="O 'will' e o 'would' ficam na parte do RESULTADO, nunca grudados no 'If'."
        p={p}
        accent={accent}
      />
    );
  }

  return (
    <MiniCheckBoard
      prompt="Before the teacher arrived, the students ___ (already / open) their books."
      hint="Ação concluída ANTES de outro momento no passado (arrived) = Past Perfect!"
      answer="had already opened"
      cta="Pratique no nível fácil para consolidar passado e condicionais!"
      p={p}
      accent={accent}
    />
  );
}

function SceneFn07({ sceneId, p, accent }: { sceneId: string; p: number; accent: string }) {
  if (sceneId === "fn07-s1-conceito") {
    const a1 = seg(p, 0.08, 0.34);
    const a2 = seg(p, 0.44, 0.36);
    return (
      <g>
        <Panel x={48} y={92} w={688} h={298} stroke={accent} />
        <text x={76} y={134} fill={accent} fontSize="15" fontWeight="900">
          VOCABULÁRIO ACADÊMICO · DETETIVE DE CONTEXTO
        </text>
        <text x={76} y={176} fill="#ffffff" fontSize="22" fontWeight="800" opacity={a1}>
          Você não precisa de dicionário mental para acertar!
        </text>
        <rect x={76} y={208} width={296} height={144} rx={14} fill="rgba(45,212,191,0.14)" stroke={accent} opacity={a1} />
        <text x={98} y={244} fill="#5eead4" fontSize="14.5" fontWeight="900">
          1. PISTAS DA FRASE
        </text>
        <text x={98} y={278} fill="#ffffff" fontSize="16" fontWeight="700">
          Definições, exemplos e
        </text>
        <text x={98} y={306} fill="#ffffff" fontSize="16" fontWeight="700">
          contrastes revelam o sentido.
        </text>

        <rect x={402} y={208} width={306} height={144} rx={14} fill="rgba(56,189,248,0.14)" stroke="#38bdf8" opacity={a2} />
        <text x={424} y={244} fill="#bae6fd" fontSize="14.5" fontWeight="900">
          2. GRAU DE CERTEZA
        </text>
        <text x={424} y={278} fill="#ffffff" fontSize="16" fontWeight="700">
          Separe hipótese cautelosa
        </text>
        <text x={424} y={306} fill="#ffffff" fontSize="16" fontWeight="700">
          (suggests / might) de prova.
        </text>
      </g>
    );
  }

  if (sceneId === "fn07-s2-formula") {
    const a1 = seg(p, 0.06, 0.3);
    const a2 = seg(p, 0.36, 0.3);
    const a3 = seg(p, 0.64, 0.3);
    return (
      <g>
        <Panel x={48} y={88} w={688} h={90} stroke={accent} opacity={a1} />
        <text x={74} y={120} fill={accent} fontSize="13.5" fontWeight="900">
          PISTA 1 · DEFINIÇÃO OU EXEMPLO
        </text>
        <text x={74} y={154} fill="#ffffff" fontSize="19" fontWeight="800">
          Vírgula, &quot;or&quot;, &quot;such as&quot;, &quot;means&quot; explicam a palavra difícil.
        </text>

        <Panel x={48} y={194} w={688} h={90} stroke="#fbbf24" opacity={a2} />
        <text x={74} y={226} fill="#fbbf24" fontSize="13.5" fontWeight="900">
          PISTA 2 · CONTRASTE (OPOSTO)
        </text>
        <text x={74} y={260} fill="#ffffff" fontSize="19" fontWeight="800">
          &quot;Unlike&quot;, &quot;but&quot;, &quot;however&quot; entregam o sentido contrário!
        </text>

        <Panel x={48} y={300} w={688} h={92} stroke="#38bdf8" opacity={a3} />
        <text x={74} y={332} fill="#38bdf8" fontSize="13.5" fontWeight="900">
          PISTA 3 · ESCALA DE CERTEZA (HEDGING)
        </text>
        <text x={74} y={366} fill="#ffffff" fontSize="19" fontWeight="800">
          might · suggests · likely (cautela)  ≠  proves · always (absoluto)
        </text>
      </g>
    );
  }

  if (sceneId === "fn07-s3-exemplos") {
    const a1 = seg(p, 0.08, 0.34);
    const a2 = seg(p, 0.44, 0.36);
    return (
      <g>
        <Panel x={48} y={92} w={688} h={138} stroke={accent} opacity={a1} />
        <text x={76} y={128} fill={accent} fontSize="14" fontWeight="900">
          PISTA DE CONTRASTE (UNLIKE)
        </text>
        <text x={76} y={168} fill="#ffffff" fontSize="20.5" fontWeight="800">
          &quot;Unlike <tspan fill="#fbbf24">arid</tspan> deserts, coastal valleys stay damp.&quot;
        </text>
        <text x={76} y={204} fill="#5eead4" fontSize="15" fontWeight="700">
          Oposto de &quot;damp&quot; (úmido) → &quot;arid&quot; = seco! ✓
        </text>

        <Panel x={48} y={252} w={688} h={138} stroke="#38bdf8" opacity={a2} />
        <text x={76} y={288} fill="#38bdf8" fontSize="14" fontWeight="900">
          GRAU DE CERTEZA EM CIÊNCIAS
        </text>
        <text x={76} y={328} fill="#ffffff" fontSize="20.5" fontWeight="800">
          &quot;Early data <tspan fill="#38bdf8">suggest</tspan> the river <tspan fill="#38bdf8">may</tspan> recover.&quot;
        </text>
        <text x={76} y={364} fill="#bae6fd" fontSize="15" fontWeight="700">
          Tendência provável — corte opções que dizem &quot;guaranteed&quot;!
        </text>
      </g>
    );
  }

  if (sceneId === "fn07-s4-armadilha") {
    return (
      <TrapBoard
        title="FALSOS COGNATOS (PARECEM PORTUGUÊS, MAS NÃO SÃO!)"
        wrong="actually = atualmente  |  pretend = pretender  |  eventually = às vezes"
        right="actually = na verdade  |  pretend = fingir  |  eventually = finalmente"
        tip="Sempre teste o significado dentro da frase inteira para validar a lógica."
        p={p}
        accent={accent}
      />
    );
  }

  return (
    <MiniCheckBoard
      prompt="'The fragile glass cracked easily, so students handled it carefully.'"
      hint="Pista causal: 'cracked easily' (rachou facilmente) + 'handled carefully'"
      answer="fragile = delicado / fácil de quebrar"
      cta="Pratique pistas de contexto e hedging no nível fácil!"
      p={p}
      accent={accent}
    />
  );
}

function SceneFn08({ sceneId, p, accent }: { sceneId: string; p: number; accent: string }) {
  if (sceneId === "fn08-s1-conceito") {
    const items = [
      { n: "1", t: "AÇÃO (IMPERATIVO)", d: "O que o professor manda fazer ou NÃO fazer.", c: accent, op: seg(p, 0.06, 0.28) },
      { n: "2", t: "DADOS (NÚMEROS & HORAS)", d: "Salas, horários, quantidades e limites.", c: "#38bdf8", op: seg(p, 0.34, 0.28) },
      { n: "3", t: "VIRADA (CORREÇÃO)", d: "Quando mudam o plano após 'but / actually / instead'.", c: "#fbbf24", op: seg(p, 0.62, 0.3) },
    ];
    return (
      <g>
        {items.map((it, idx) => {
          const y = 92 + idx * 102;
          return (
            <g key={it.n} opacity={it.op}>
              <Panel x={48} y={y} w={688} h={84} stroke={it.c} />
              <circle cx={98} cy={y + 42} r={22} fill={it.c} opacity={0.22} stroke={it.c} strokeWidth={2} />
              <text x={98} y={y + 49} textAnchor="middle" fill={it.c} fontSize="19" fontWeight="900">
                {it.n}
              </text>
              <text x={140} y={y + 38} fill="#ffffff" fontSize="18.5" fontWeight="800">
                {it.t}
              </text>
              <text x={140} y={y + 64} fill="#cbd5e1" fontSize="14.5">
                {it.d}
              </text>
            </g>
          );
        })}
      </g>
    );
  }

  if (sceneId === "fn08-s2-formula") {
    const a1 = seg(p, 0.06, 0.28);
    const a2 = seg(p, 0.34, 0.28);
    const a3 = seg(p, 0.62, 0.3);
    return (
      <g>
        <Panel x={48} y={88} w={688} h={90} stroke={accent} opacity={a1} />
        <text x={74} y={120} fill={accent} fontSize="13.5" fontWeight="900">
          COMANDOS DE SALA (IMPERATIVO)
        </text>
        <text x={74} y={154} fill="#ffffff" fontSize="19" fontWeight="800">
          Turn in (entregue) · Do not open (não abra) · Make sure to...
        </text>

        <Panel x={48} y={194} w={688} h={90} stroke="#38bdf8" opacity={a2} />
        <text x={74} y={226} fill="#38bdf8" fontSize="13.5" fontWeight="900">
          QUANTIDADES &amp; PRAZOS
        </text>
        <text x={74} y={260} fill="#ffffff" fontSize="19" fontWeight="800">
          half (metade) · twice (dobro) · by 3 PM (até 15h) · at least (no mínimo)
        </text>

        <Panel x={48} y={300} w={688} h={92} stroke="#fbbf24" opacity={a3} />
        <text x={74} y={332} fill="#fbbf24" fontSize="13.5" fontWeight="900">
          SINAIS DE VIRADA NO DIÁLOGO
        </text>
        <text x={74} y={366} fill="#ffffff" fontSize="19" fontWeight="800">
          but · actually · instead · except · unless
        </text>
      </g>
    );
  }

  if (sceneId === "fn08-s3-exemplos") {
    const a1 = seg(p, 0.08, 0.34);
    const a2 = seg(p, 0.44, 0.36);
    return (
      <g>
        <Panel x={48} y={92} w={688} h={136} stroke="#38bdf8" opacity={a1} />
        <text x={76} y={128} fill="#38bdf8" fontSize="14" fontWeight="900">
          INSTRUÇÃO DE LABORATÓRIO (ORDEM DOS PASSOS)
        </text>
        <text x={76} y={168} fill="#ffffff" fontSize="19.5" fontWeight="800">
          &quot;Leave your backpack by the door BEFORE entering the lab.&quot;
        </text>
        <text x={76} y={202} fill="#bae6fd" fontSize="14.5">
          1º Deixar a mochila na porta  →  2º Entrar no laboratório.
        </text>

        <Panel x={48} y={250} w={688} h={142} stroke="#fbbf24" opacity={a2} />
        <text x={76} y={286} fill="#fbbf24" fontSize="14" fontWeight="900">
          VIRADA DE PLANO COM &quot;BUT ... INSTEAD&quot;
        </text>
        <text x={76} y={326} fill="#ffffff" fontSize="19.5" fontWeight="800">
          &quot;We planned at 2, BUT Room 12 is booked, so let&apos;s meet at 3 instead.&quot;
        </text>
        <text x={76} y={362} fill="#6ee7b7" fontSize="15.5" fontWeight="800">
          Plano antigo (2 PM) ×  →  Decisão final: 3 PM ✓
        </text>
      </g>
    );
  }

  if (sceneId === "fn08-s4-armadilha") {
    return (
      <TrapBoard
        title="TRAVAR EM 1 PALAVRA + SONS PARECIDOS"
        wrong="Parar de ouvir quando não entende 1 palavra / confundir 15 e 50"
        right="Seguir ouvindo o resto da frase · fifTEEN (15) vs FIFty (50)"
        tip="Fique atento a negativos curtos ('don't', 'except', 'unless') que invertem a ordem!"
        p={p}
        accent={accent}
      />
    );
  }

  return (
    <MiniCheckBoard
      prompt="'Submit the worksheet by noon, unless you have lab today.'"
      hint="'by noon' = até meio-dia; 'unless' = a menos que (exceção)"
      answer="Quem NÃO tem lab hoje entrega até meio-dia (noon)!"
      cta="Comece agora pelos áudios guiados de nível fácil!"
      p={p}
      accent={accent}
    />
  );
}

export function EltisVideoCanvas({
  episode,
  sceneIndex,
  sceneProgress,
  isPlaying,
}: {
  episode: EltisVideoEpisode;
  sceneIndex: number;
  sceneProgress: number;
  isPlaying: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const scene = episode.scenes[sceneIndex] ?? episode.scenes[0];
  const chapterBadgeText = `${episode.tag} · ${scene.label}`;
  const badgeWidth = Math.min(640, Math.max(356, chapterBadgeText.length * 8.6 + 52));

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
          onError={() => setImgFailed(true)}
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
        {/* Top chapter badge outside content safe zone */}
        <g>
          <rect
            x={48}
            y={24}
            width={badgeWidth}
            height={38}
            rx={19}
            fill="rgba(10,14,28,0.84)"
            stroke={episode.accent}
            strokeWidth={1.4}
          />
          <circle cx={70} cy={43} r={5} fill={episode.accent} />
          <text x={86} y={48} fill="#f8fafc" fontSize="14.5" fontWeight="800">
            {chapterBadgeText}
          </text>
        </g>

        {episode.id === "fn01-simple-past" && (
          <SceneFn01 sceneId={scene.id} p={sceneProgress} accent={episode.accent} />
        )}
        {episode.id === "fn02-simple-present-continuous" && (
          <SceneFn02 sceneId={scene.id} p={sceneProgress} accent={episode.accent} />
        )}
        {episode.id === "fn03-present-perfect-vs-past" && (
          <SceneFn03 sceneId={scene.id} p={sceneProgress} accent={episode.accent} />
        )}
        {episode.id === "fn04-conectivos-ideias" && (
          <SceneFn04 sceneId={scene.id} p={sceneProgress} accent={episode.accent} />
        )}
        {episode.id === "fn05-interpretacao-texto-zero" && (
          <SceneFn05 sceneId={scene.id} p={sceneProgress} accent={episode.accent} />
        )}
        {episode.id === "fn06-passado-condicionais" && (
          <SceneFn06 sceneId={scene.id} p={sceneProgress} accent={episode.accent} />
        )}
        {episode.id === "fn07-vocabulario-contexto" && (
          <SceneFn07 sceneId={scene.id} p={sceneProgress} accent={episode.accent} />
        )}
        {episode.id === "fn08-listening-basico-eltis" && (
          <SceneFn08 sceneId={scene.id} p={sceneProgress} accent={episode.accent} />
        )}

        {episode.id === "ep01-mapa-eltis" && (
          <SceneEp01 sceneId={scene.id} p={sceneProgress} accent={episode.accent} />
        )}
        {episode.id === "ep02-listening-instrucoes-math" && (
          <SceneEp02 sceneId={scene.id} p={sceneProgress} accent={episode.accent} />
        )}
        {episode.id === "ep03-listening-dialogos-palestras" && (
          <SceneEp03 sceneId={scene.id} p={sceneProgress} accent={episode.accent} />
        )}
        {episode.id === "ep04-gramatica-nivel5" && (
          <SceneEp04 sceneId={scene.id} p={sceneProgress} accent={episode.accent} />
        )}
        {episode.id === "ep05-leitura-tabelas-entrelinhas" && (
          <SceneEp05 sceneId={scene.id} p={sceneProgress} accent={episode.accent} />
        )}
        {episode.id === "ep06-tatica-prova-real" && (
          <SceneEp06 sceneId={scene.id} p={sceneProgress} accent={episode.accent} />
        )}
      </svg>
    </div>
  );
}
