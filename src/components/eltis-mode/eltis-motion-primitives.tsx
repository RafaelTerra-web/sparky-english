"use client";

import React from "react";

/* ============================================================================
 * MATH & KINETIC EASING HELPERS (60fps deterministic from sceneProgress 0..1)
 * ========================================================================== */

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - (1 - c) ** 3;
}

export function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - (-2 * c + 2) ** 3 / 2;
}

export function easeOutBack(t: number): number {
  const c = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * (c - 1) ** 3 + c1 * (c - 1) ** 2;
}

export function smoothStep(edge0: number, edge1: number, x: number): number {
  const span = Math.max(1e-4, edge1 - edge0);
  const t = clamp01((x - edge0) / span);
  return t * t * (3 - 2 * t);
}

export function seg(progress: number, start: number, span: number): number {
  return easeOutCubic((progress - start) / Math.max(1e-4, span));
}

export function segBack(progress: number, start: number, span: number): number {
  const raw = clamp01((progress - start) / Math.max(1e-4, span));
  return raw <= 0 ? 0 : easeOutBack(raw);
}

export function beatPulse(progress: number, center: number, width = 0.14): number {
  const dist = Math.abs(progress - center);
  if (dist >= width) return 0;
  return Math.cos((dist / width) * (Math.PI / 2)) ** 2;
}

export function popTransform(
  cx: number,
  cy: number,
  scale: number,
  rotateDeg = 0,
  dx = 0,
  dy = 0,
): string | undefined {
  if (
    Math.abs(scale - 1) < 0.001 &&
    Math.abs(rotateDeg) < 0.05 &&
    Math.abs(dx) < 0.05 &&
    Math.abs(dy) < 0.05
  ) {
    return undefined;
  }
  return `translate(${(cx + dx).toFixed(2)} ${(cy + dy).toFixed(2)}) rotate(${rotateDeg.toFixed(2)}) scale(${scale.toFixed(4)}) translate(${(-cx).toFixed(2)} ${(-cy).toFixed(2)})`;
}

/* ============================================================================
 * SAFE POCKET CONSTANTS (viewBox 960 x 540)
 * Content safe zone: x 36..924, y 74..468
 * Pinky PiP Mascot safe pocket (strictly clear): x 790..960, y 345..540
 * ========================================================================== */

export const STAGE_SAFE = {
  left: 36,
  rightFull: 924, // safe above y = 340
  widthFull: 888, // 36..924
  rightSafe: 782, // safe across full height (clear of mascot pocket)
  widthSafe: 746, // 36..782
  top: 76,
  bottom: 468,
} as const;

export const FONT_FAMILY =
  "var(--font-sans), system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
export const MONO_FAMILY =
  "var(--font-mono), ui-monospace, SFMono-Regular, Menlo, monospace";

/* ============================================================================
 * BROADCAST DEFS (Gradients, Filters, Arrow Markers, Whiteboard Grid)
 * ========================================================================== */

export function BroadcastDefs({ accent }: { accent: string }) {
  return (
    <defs>
      <linearGradient id="eltis-card-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#121a32" stopOpacity="0.86" />
        <stop offset="100%" stopColor="#080d1c" stopOpacity="0.91" />
      </linearGradient>

      <linearGradient id="eltis-glass-rim" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.24" />
        <stop offset="50%" stopColor={accent} stopOpacity="0.16" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0.04" />
      </linearGradient>

      <radialGradient id="eltis-ambient-orb" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={accent} stopOpacity="0.24" />
        <stop offset="65%" stopColor={accent} stopOpacity="0.06" />
        <stop offset="100%" stopColor={accent} stopOpacity="0" />
      </radialGradient>

      <filter id="eltis-rail-glow" x="-10%" y="-80%" width="120%" height="260%">
        <feGaussianBlur stdDeviation="2.5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>

      <linearGradient id="eltis-card-emerald" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#064e3b" stopOpacity="0.72" />
        <stop offset="100%" stopColor="#042f2e" stopOpacity="0.86" />
      </linearGradient>

      <linearGradient id="eltis-card-rose" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#4c0519" stopOpacity="0.80" />
        <stop offset="100%" stopColor="#2a0a14" stopOpacity="0.90" />
      </linearGradient>

      <linearGradient id="eltis-card-amber" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#451a03" stopOpacity="0.78" />
        <stop offset="100%" stopColor="#1c1108" stopOpacity="0.90" />
      </linearGradient>

      <linearGradient id="eltis-card-sky" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0c2d48" stopOpacity="0.82" />
        <stop offset="100%" stopColor="#08182b" stopOpacity="0.92" />
      </linearGradient>

      <linearGradient id="eltis-accent-beam" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor={accent} stopOpacity="0.95" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0.45" />
      </linearGradient>

      <linearGradient id="eltis-gold-beam" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.34" />
        <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.22" />
      </linearGradient>

      <pattern id="eltis-dot-grid" width="24" height="24" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.15" fill="rgba(148,163,184,0.16)" />
      </pattern>

      <filter id="eltis-shadow" x="-8%" y="-8%" width="116%" height="122%">
        <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#020617" floodOpacity="0.46" />
      </filter>

      <filter id="eltis-glow" x="-18%" y="-18%" width="136%" height="136%">
        <feGaussianBlur stdDeviation="4.5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>

      <marker
        id="arrow-accent"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6.5"
        markerHeight="6.5"
        orient="auto-start-reverse"
      >
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill={accent} />
      </marker>

      <marker
        id="arrow-green"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6.5"
        markerHeight="6.5"
        orient="auto-start-reverse"
      >
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#34d399" />
      </marker>

      <marker
        id="arrow-red"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6.5"
        markerHeight="6.5"
        orient="auto-start-reverse"
      >
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#fb7185" />
      </marker>

      <marker
        id="arrow-gold"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6.5"
        markerHeight="6.5"
        orient="auto-start-reverse"
      >
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#fbbf24" />
      </marker>

      <marker
        id="arrow-sky"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6.5"
        markerHeight="6.5"
        orient="auto-start-reverse"
      >
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#38bdf8" />
      </marker>
    </defs>
  );
}

/* ============================================================================
 * ANIMATED CARD — Glass board card with spring slide-in & top accent bar
 * ========================================================================== */

export function AnimatedCard({
  x,
  y,
  w,
  h,
  rx = 18,
  accent = "#38bdf8",
  fill = "url(#eltis-card-bg)",
  title,
  badge,
  progress = 1,
  enterAt = 0,
  enterSpan = 0.22,
  active = false,
  slideY = 16,
  opacityScale = 1,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  rx?: number;
  accent?: string;
  fill?: string;
  title?: string;
  badge?: string;
  progress?: number;
  enterAt?: number;
  enterSpan?: number;
  active?: boolean;
  slideY?: number;
  opacityScale?: number;
  children?: React.ReactNode;
}) {
  const t = seg(progress, enterAt, enterSpan);
  const dy = (1 - t) * slideY;
  const opacity = t * opacityScale;
  if (opacity <= 0.01) return null;

  return (
    <g
      opacity={opacity}
      transform={dy > 0.1 ? `translate(0 ${dy.toFixed(2)})` : undefined}
      fontFamily={FONT_FAMILY}
    >
      {active && (
        <rect
          x={x - 3}
          y={y - 3}
          width={w + 6}
          height={h + 6}
          rx={rx + 3}
          fill="none"
          stroke={accent}
          strokeOpacity={0.42}
          strokeWidth={4}
          filter="url(#eltis-glow)"
        />
      )}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={rx}
        fill={fill}
        stroke={active ? accent : `${accent}88`}
        strokeWidth={active ? 2.4 : 1.75}
        filter="url(#eltis-shadow)"
      />
      {/* Animated top accent highlight bar */}
      <rect
        x={x + 18}
        y={y}
        width={Math.max(0, (w - 36) * t)}
        height={4}
        rx={2}
        fill={accent}
        opacity={0.92}
      />
      {title && (
        <text
          x={x + 22}
          y={y + 34}
          fill={accent}
          fontSize="16.5"
          fontWeight="900"
          letterSpacing="0.04em"
        >
          {title}
        </text>
      )}
      {badge && (
        <g>
          <rect
            x={x + w - Math.max(96, badge.length * 10 + 26) - 18}
            y={y + 12}
            width={Math.max(96, badge.length * 10 + 26)}
            height={30}
            rx={15}
            fill={accent}
            fillOpacity={0.2}
            stroke={accent}
            strokeWidth={1.3}
          />
          <text
            x={x + w - Math.max(96, badge.length * 10 + 26) / 2 - 18}
            y={y + 32}
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="16"
            fontWeight="900"
          >
            {badge}
          </text>
        </g>
      )}
      {children}
    </g>
  );
}

/* ============================================================================
 * CALLOUT PILL — High-contrast badge (>=16px) with spring pop
 * ========================================================================== */

export function CalloutPill({
  x,
  y,
  w,
  h = 38,
  text,
  color = "#38bdf8",
  textColor = "#ffffff",
  solid = false,
  progress = 1,
  enterAt = 0,
  enterSpan = 0.2,
  fontSize = 17,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  text: string;
  color?: string;
  textColor?: string;
  solid?: boolean;
  progress?: number;
  enterAt?: number;
  enterSpan?: number;
  fontSize?: number;
}) {
  const t = segBack(progress, enterAt, enterSpan);
  const op = seg(progress, enterAt, enterSpan * 0.7);
  if (op <= 0.01) return null;
  const width = w ?? Math.max(108, text.length * (fontSize * 0.62) + 34);
  const cx = x + width / 2;
  const cy = y + h / 2;
  const sc = 0.78 + 0.22 * t;
  return (
    <g opacity={op} transform={popTransform(cx, cy, sc)} fontFamily={FONT_FAMILY}>
      <rect
        x={x}
        y={y}
        width={width}
        height={h}
        rx={h / 2}
        fill={solid ? color : "#0b1328"}
        fillOpacity={solid ? 0.96 : 0.92}
        stroke={color}
        strokeWidth={solid ? 1.4 : 2}
      />
      <text
        x={cx}
        y={cy + fontSize * 0.35}
        textAnchor="middle"
        fill={solid ? "#090d1a" : textColor}
        fontSize={Math.max(16, fontSize)}
        fontWeight="900"
      >
        {text}
      </text>
    </g>
  );
}

/* ============================================================================
 * WORD TILE — Movable / transformable grammar block
 * Slides smoothly from (x,y) -> (toX,toY), pops, glows, or strikes through!
 * ========================================================================== */

export function WordTile({
  text,
  x,
  y,
  toX,
  toY,
  moveT = 0,
  w,
  h = 56,
  color = "#38bdf8",
  bg,
  textColor = "#ffffff",
  progress = 1,
  enterAt = 0,
  enterSpan = 0.18,
  active = false,
  strikeT = 0,
  badge,
  fontSize = 24,
  dashed = false,
  opacityScale = 1,
}: {
  text: string;
  x: number;
  y: number;
  toX?: number;
  toY?: number;
  moveT?: number;
  w?: number;
  h?: number;
  color?: string;
  bg?: string;
  textColor?: string;
  progress?: number;
  enterAt?: number;
  enterSpan?: number;
  active?: boolean;
  strikeT?: number;
  badge?: string;
  fontSize?: number;
  dashed?: boolean;
  opacityScale?: number;
}) {
  const enter = seg(progress, enterAt, enterSpan);
  const pop = segBack(progress, enterAt, enterSpan);
  const opacity = enter * opacityScale;
  if (opacity <= 0.01) return null;

  const mt = easeInOutCubic(moveT);
  const curX = toX !== undefined ? lerp(x, toX, mt) : x;
  const curY = toY !== undefined ? lerp(y, toY, mt) : y;
  const safeFont = Math.max(16, fontSize);
  const width = w ?? Math.max(76, Math.round(text.length * (safeFont * 0.62) + 34));
  const cx = curX + width / 2;
  const cy = curY + h / 2;
  const scale = (0.86 + 0.14 * pop) * (active ? 1.04 : 1);
  const st = clamp01(strikeT);

  return (
    <g opacity={opacity} transform={popTransform(cx, cy, scale)} fontFamily={FONT_FAMILY}>
      {active && (
        <rect
          x={curX - 3}
          y={curY - 3}
          width={width + 6}
          height={h + 6}
          rx={15}
          fill="none"
          stroke={color}
          strokeOpacity={0.5}
          strokeWidth={3.5}
          filter="url(#eltis-glow)"
        />
      )}
      <rect
        x={curX}
        y={curY}
        width={width}
        height={h}
        rx={13}
        fill={bg ?? "#0e172f"}
        fillOpacity={bg ? 0.92 : 0.94}
        stroke={st > 0.15 ? "#fb7185" : color}
        strokeWidth={active ? 2.8 : 2}
        strokeDasharray={dashed ? "7 5" : undefined}
      />
      <text
        x={cx}
        y={cy + safeFont * 0.35}
        textAnchor="middle"
        fill={st > 0.35 ? "#fda4af" : textColor}
        fontSize={safeFont}
        fontWeight="900"
        opacity={1 - st * 0.35}
      >
        {text}
      </text>
      {badge && (
        <text
          x={cx}
          y={curY - 8}
          textAnchor="middle"
          fill={color}
          fontSize="16"
          fontWeight="800"
        >
          {badge}
        </text>
      )}
      {st > 0.02 && (
        <line
          x1={curX + 10}
          y1={curY + h - 10}
          x2={curX + width - 10}
          y2={curY + 10}
          stroke="#fb7185"
          strokeWidth={4.2}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - st}
        />
      )}
    </g>
  );
}

/* ============================================================================
 * CONNECTOR ARC — Animated pathLength stroke drawing with arrow marker
 * ========================================================================== */

export function ConnectorArc({
  d,
  color = "#34d399",
  progress = 1,
  startAt = 0,
  span = 0.25,
  strokeWidth = 3.5,
  dashed = false,
  markerEnd,
}: {
  d: string;
  color?: string;
  progress?: number;
  startAt?: number;
  span?: number;
  strokeWidth?: number;
  dashed?: boolean;
  markerEnd?: "arrow-accent" | "arrow-green" | "arrow-red" | "arrow-gold" | "arrow-sky";
}) {
  const t = seg(progress, startAt, span);
  if (t <= 0.01) return null;
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeDasharray={dashed ? "8 6" : "1"}
      strokeDashoffset={dashed ? undefined : 1 - t}
      pathLength={dashed ? undefined : 1}
      opacity={dashed ? t : 1}
      markerEnd={markerEnd && t > 0.82 ? `url(#${markerEnd})` : undefined}
    />
  );
}

/* ============================================================================
 * GRAMMAR STRIKE — Animated Brazilian trap strikethrough + green repair pop
 * ========================================================================== */

export function GrammarStrike({
  x = 36,
  y = 84,
  w = 746,
  wrong,
  right,
  tip,
  wrongTag = "ARMADILHA BR",
  rightTag = "FORMA CERTA",
  progress,
  enterAt = 0.04,
  strikeAt = 0.26,
  fixAt = 0.44,
  compact = false,
}: {
  x?: number;
  y?: number;
  w?: number;
  wrong: string;
  right: string;
  tip?: string;
  wrongTag?: string;
  rightTag?: string;
  progress: number;
  enterAt?: number;
  strikeAt?: number;
  fixAt?: number;
  compact?: boolean;
}) {
  const enterT = seg(progress, enterAt, 0.18);
  const strikeT = seg(progress, strikeAt, 0.2);
  const fixT = seg(progress, fixAt, 0.22);
  const fixPop = segBack(progress, fixAt, 0.24);
  const checkT = seg(progress, fixAt + 0.08, 0.2);

  if (compact) {
    // Compact single-row pair (height ~166px) so two traps can stack cleanly!
    const topH = 74;
    const botY = y + topH + 12;
    const botH = tip ? 96 : 74;
    return (
      <g fontFamily={FONT_FAMILY}>
        <g opacity={enterT}>
          <rect
            x={x}
            y={y}
            width={w}
            height={topH}
            rx={14}
            fill="url(#eltis-card-rose)"
            stroke="#fb7185"
            strokeWidth={2}
          />
          <circle cx={x + 32} cy={y + 37} r={16} fill="#fb7185" fillOpacity={0.24} stroke="#fb7185" strokeWidth={2} />
          <text x={x + 32} y={y + 44} textAnchor="middle" fill="#fda4af" fontSize="22" fontWeight="900">
            ×
          </text>
          <text x={x + 62} y={y + 27} fill="#fda4af" fontSize="16" fontWeight="800">
            {wrongTag}
          </text>
          <text
            x={x + 62}
            y={y + 56}
            fill="#ffe4e6"
            fontSize="22"
            fontWeight="800"
            opacity={1 - strikeT * 0.35}
          >
            {wrong}
          </text>
          {strikeT > 0.01 && (
            <line
              x1={x + 58}
              y1={y + 51}
              x2={x + Math.min(w - 24, 62 + wrong.length * 12.6)}
              y2={y + 47}
              stroke="#fb7185"
              strokeWidth={4}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - strikeT}
            />
          )}
        </g>

        <g
          opacity={fixT}
          transform={popTransform(x + w / 2, botY + botH / 2, 0.92 + 0.08 * fixPop)}
        >
          <rect
            x={x}
            y={botY}
            width={w}
            height={botH}
            rx={14}
            fill="url(#eltis-card-emerald)"
            stroke="#34d399"
            strokeWidth={2.2}
          />
          <circle cx={x + 32} cy={botY + 37} r={16} fill="#34d399" fillOpacity={0.24} stroke="#34d399" strokeWidth={2} />
          <path
            d={`M ${x + 24} ${botY + 37} L ${x + 30} ${botY + 43} L ${x + 41} ${botY + 30}`}
            fill="none"
            stroke="#6ee7b7"
            strokeWidth={3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - checkT}
          />
          <text x={x + 62} y={botY + 27} fill="#6ee7b7" fontSize="16" fontWeight="800">
            {rightTag}
          </text>
          <text x={x + 62} y={botY + 56} fill="#ffffff" fontSize="22" fontWeight="900">
            {right}
          </text>
          {tip && (
            <text x={x + 62} y={botY + 83} fill="#a7f3d0" fontSize="16.5" fontWeight="600">
              {tip}
            </text>
          )}
        </g>
      </g>
    );
  }

  // Full hero GrammarStrike (~340px tall)
  const wrongH = 128;
  const rightY = y + wrongH + 22;
  const rightH = tip ? 176 : 138;
  return (
    <g fontFamily={FONT_FAMILY}>
      <g opacity={enterT}>
        <rect
          x={x}
          y={y}
          width={w}
          height={wrongH}
          rx={18}
          fill="url(#eltis-card-rose)"
          stroke="#fb7185"
          strokeWidth={2.2}
          filter="url(#eltis-shadow)"
        />
        <circle cx={x + 42} cy={y + 64} r={22} fill="#fb7185" fillOpacity={0.22} stroke="#fb7185" strokeWidth={2.4} />
        <text x={x + 42} y={y + 73} textAnchor="middle" fill="#fda4af" fontSize="28" fontWeight="900">
          ×
        </text>
        <text x={x + 82} y={y + 40} fill="#fda4af" fontSize="17" fontWeight="900">
          {wrongTag}
        </text>
        <text
          x={x + 82}
          y={y + 88}
          fill="#ffe4e6"
          fontSize="27"
          fontWeight="800"
          opacity={1 - strikeT * 0.38}
        >
          {wrong}
        </text>
        {strikeT > 0.01 && (
          <line
            x1={x + 76}
            y1={y + 84}
            x2={x + Math.min(w - 28, 86 + wrong.length * 15.2)}
            y2={y + 76}
            stroke="#fb7185"
            strokeWidth={5}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - strikeT}
          />
        )}
      </g>

      <g
        opacity={fixT}
        transform={popTransform(x + w / 2, rightY + rightH / 2, 0.9 + 0.1 * fixPop)}
      >
        <rect
          x={x}
          y={rightY}
          width={w}
          height={rightH}
          rx={18}
          fill="url(#eltis-card-emerald)"
          stroke="#34d399"
          strokeWidth={2.6}
          filter="url(#eltis-shadow)"
        />
        <circle cx={x + 42} cy={rightY + 66} r={22} fill="#34d399" fillOpacity={0.24} stroke="#34d399" strokeWidth={2.4} />
        <path
          d={`M ${x + 31} ${rightY + 66} L ${x + 39} ${rightY + 75} L ${x + 54} ${rightY + 56}`}
          fill="none"
          stroke="#6ee7b7"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - checkT}
        />
        <text x={x + 82} y={rightY + 42} fill="#6ee7b7" fontSize="17" fontWeight="900">
          {rightTag}
        </text>
        <text x={x + 82} y={rightY + 90} fill="#ffffff" fontSize="28" fontWeight="900">
          {right}
        </text>
        {tip && (
          <text x={x + 82} y={rightY + 138} fill="#a7f3d0" fontSize="18.5" fontWeight="700">
            {tip}
          </text>
        )}
      </g>
    </g>
  );
}

/* ============================================================================
 * TIMELINE TRACK — Animated horizontal time axis (PAST -> NOW -> FUTURE)
 * ========================================================================== */

export type TimelineEvent = {
  ratio: number; // 0..1 along axis
  label: string;
  sublabel?: string;
  color?: string;
  at?: number;
  style?: "dot" | "cut" | "ring";
};

export type TimelineBridge = {
  fromRatio: number;
  toRatio: number;
  label?: string;
  color?: string;
  at?: number;
  span?: number;
  wavy?: boolean;
};

export type TimelineBracket = {
  fromRatio: number;
  toRatio: number;
  label: string;
  color?: string;
  at?: number;
};

export function TimelineTrack({
  x = 64,
  y = 264,
  w = 700,
  progress,
  startAt = 0.04,
  accent = "#38bdf8",
  nowRatio = 0.72,
  showFuture = true,
  pastLabel = "PASSADO",
  nowLabel = "AGORA",
  futureLabel = "FUTURO",
  events = [],
  bridges = [],
  brackets = [],
  isPlaying = true,
}: {
  x?: number;
  y?: number;
  w?: number;
  progress: number;
  startAt?: number;
  accent?: string;
  nowRatio?: number;
  showFuture?: boolean;
  pastLabel?: string;
  nowLabel?: string;
  futureLabel?: string;
  events?: TimelineEvent[];
  bridges?: TimelineBridge[];
  brackets?: TimelineBracket[];
  isPlaying?: boolean;
}) {
  const axisT = seg(progress, startAt, 0.22);
  const nowX = x + w * nowRatio;
  const pulse = isPlaying ? 1 + 0.14 * Math.sin(progress * Math.PI * 10) : 1;

  return (
    <g fontFamily={FONT_FAMILY}>
      {/* Main time axis */}
      <line
        x1={x}
        y1={y}
        x2={x + w * axisT}
        y2={y}
        stroke="rgba(226,232,240,0.42)"
        strokeWidth={4.5}
        strokeLinecap="round"
        markerEnd={axisT > 0.9 ? "url(#arrow-sky)" : undefined}
      />

      {/* Zone labels */}
      <text x={x} y={y + 38} fill="#94a3b8" fontSize="16" fontWeight="800" opacity={axisT}>
        {pastLabel}
      </text>
      {showFuture && (
        <text x={x + w - 4} y={y + 38} textAnchor="end" fill="#94a3b8" fontSize="16" fontWeight="800" opacity={axisT}>
          {futureLabel}
        </text>
      )}

      {/* Animated bridges (e.g. Present Perfect bridge or Past Continuous bar) */}
      {bridges.map((b, idx) => {
        const bt = seg(progress, b.at ?? 0.35, b.span ?? 0.28);
        if (bt <= 0.01) return null;
        const x1 = x + w * b.fromRatio;
        const x2 = x + w * lerp(b.fromRatio, b.toRatio, bt);
        const col = b.color ?? accent;
        return (
          <g key={`bridge-${idx}`}>
            {b.wavy ? (
              <line
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                stroke={col}
                strokeWidth={11}
                strokeLinecap="round"
                strokeDasharray="12 8"
                opacity={0.85}
              />
            ) : (
              <line
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                stroke={col}
                strokeWidth={8}
                strokeLinecap="round"
              />
            )}
            {b.label && bt > 0.35 && (
              <text
                x={(x1 + x + w * b.toRatio) / 2}
                y={y - 26}
                textAnchor="middle"
                fill={col}
                fontSize="18"
                fontWeight="900"
                opacity={seg(progress, (b.at ?? 0.35) + 0.08, 0.16)}
              >
                {b.label}
              </text>
            )}
          </g>
        );
      })}

      {/* NOW beacon */}
      <g opacity={axisT}>
        <line x1={nowX} y1={y - 18} x2={nowX} y2={y + 18} stroke="#f8fafc" strokeWidth={2.5} strokeDasharray="4 3" />
        <circle cx={nowX} cy={y} r={11 * pulse} fill="#34d399" fillOpacity={0.24} />
        <circle cx={nowX} cy={y} r={8} fill="#34d399" stroke="#ffffff" strokeWidth={2.5} />
        <text x={nowX} y={y + 38} textAnchor="middle" fill="#6ee7b7" fontSize="16.5" fontWeight="900">
          {nowLabel}
        </text>
      </g>

      {/* Duration brackets below axis */}
      {brackets.map((br, idx) => {
        const bt = seg(progress, br.at ?? 0.5, 0.22);
        if (bt <= 0.01) return null;
        const bx1 = x + w * br.fromRatio;
        const bx2 = x + w * br.toRatio;
        const midX = (bx1 + bx2) / 2;
        const col = br.color ?? "#fbbf24";
        const by = y + 54;
        return (
          <g key={`bracket-${idx}`} opacity={bt}>
            <path
              d={`M ${bx1} ${by - 8} V ${by + 6} H ${bx2} V ${by - 8}`}
              fill="none"
              stroke={col}
              strokeWidth={2.8}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - bt}
            />
            <text x={midX} y={by + 28} textAnchor="middle" fill={col} fontSize="17.5" fontWeight="900">
              {br.label}
            </text>
          </g>
        );
      })}

      {/* Event pins */}
      {events.map((ev, idx) => {
        const et = segBack(progress, ev.at ?? 0.22, 0.2);
        const op = seg(progress, ev.at ?? 0.22, 0.14);
        if (op <= 0.01) return null;
        const ex = x + w * ev.ratio;
        const col = ev.color ?? accent;
        return (
          <g key={`ev-${idx}`} opacity={op} transform={popTransform(ex, y, 0.7 + 0.3 * et)}>
            {ev.style === "cut" ? (
              <>
                <line x1={ex} y1={y - 36} x2={ex} y2={y + 22} stroke={col} strokeWidth={4.5} strokeLinecap="round" />
                <polygon points={`${ex},${y - 44} ${ex - 9},${y - 28} ${ex + 9},${y - 28}`} fill={col} />
              </>
            ) : ev.style === "ring" ? (
              <>
                <circle cx={ex} cy={y} r={16} fill="#0b1328" stroke={col} strokeWidth={3.5} />
                <circle cx={ex} cy={y} r={6} fill={col} />
              </>
            ) : (
              <>
                <circle cx={ex} cy={y} r={14} fill={col} stroke="#ffffff" strokeWidth={3} />
                <line x1={ex} y1={y - 16} x2={ex} y2={y - 42} stroke={col} strokeWidth={2.4} />
              </>
            )}
            <text x={ex} y={y - 54} textAnchor="middle" fill="#ffffff" fontSize="18" fontWeight="900">
              {ev.label}
            </text>
            {ev.sublabel && (
              <text x={ex} y={y - 76} textAnchor="middle" fill={col} fontSize="16" fontWeight="800">
                {ev.sublabel}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

/* ============================================================================
 * READING SPOTLIGHT — Mini school passage with animated highlighter sweeps
 * ========================================================================== */

export type ReadingLine = {
  text: string;
  highlight?: {
    startFrac: number; // 0..1 of text width estimate
    endFrac: number;
    color?: string;
    at?: number;
  };
  dimAfter?: number;
  bold?: boolean;
};

export function ReadingSpotlight({
  x = 36,
  y = 84,
  w = 746,
  h = 260,
  title,
  lines,
  progress,
  accent = "#34d399",
  scanBar = false,
  callout,
}: {
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  title: string;
  lines: ReadingLine[];
  progress: number;
  accent?: string;
  scanBar?: boolean;
  callout?: { text: string; color?: string; at?: number; y?: number };
}) {
  const enter = seg(progress, 0.03, 0.18);
  const lineSpacing = Math.min(46, Math.floor((h - 72) / Math.max(1, lines.length)));
  const scanY = y + 54 + (h - 76) * seg(progress, 0.14, 0.52);

  return (
    <g fontFamily={FONT_FAMILY} opacity={enter}>
      <AnimatedCard x={x} y={y} w={w} h={h} accent={accent} title={title} progress={1}>
        {/* Document accent bar on left */}
        <rect x={x + 22} y={y + 52} width={4} height={h - 74} rx={2} fill={accent} opacity={0.55} />

        {lines.map((line, idx) => {
          const ly = y + 78 + idx * lineSpacing;
          const dimT = line.dimAfter !== undefined ? seg(progress, line.dimAfter, 0.18) : 0;
          const estW = Math.min(w - 72, line.text.length * 10.6);
          const hl = line.highlight;
          const hlT = hl ? seg(progress, hl.at ?? 0.34, 0.22) : 0;

          return (
            <g key={`rl-${idx}`}>
              {hl && hlT > 0.01 && (
                <rect
                  x={x + 36 + estW * hl.startFrac}
                  y={ly - 22}
                  width={Math.max(8, estW * (hl.endFrac - hl.startFrac) * hlT)}
                  height={30}
                  rx={6}
                  fill={hl.color ?? "#fbbf24"}
                  fillOpacity={0.34}
                  stroke={hl.color ?? "#fbbf24"}
                  strokeOpacity={0.65}
                  strokeWidth={1.4}
                />
              )}
              <text
                x={x + 38}
                y={ly}
                fill="#f8fafc"
                fontSize="19"
                fontWeight={line.bold ? "800" : "600"}
                opacity={1 - dimT * 0.55}
              >
                {line.text}
              </text>
            </g>
          );
        })}

        {scanBar && progress > 0.12 && progress < 0.76 && (
          <line
            x1={x + 18}
            y1={scanY}
            x2={x + w - 18}
            y2={scanY}
            stroke={accent}
            strokeWidth={3}
            strokeOpacity={0.78}
            filter="url(#eltis-glow)"
          />
        )}
      </AnimatedCard>

      {callout && (
        <CalloutPill
          x={x + 22}
          y={callout.y ?? y + h + 16}
          w={Math.min(w - 44, Math.max(300, callout.text.length * 10.8 + 44))}
          h={44}
          text={callout.text}
          color={callout.color ?? "#34d399"}
          progress={progress}
          enterAt={callout.at ?? 0.56}
          fontSize={18}
        />
      )}
    </g>
  );
}

/* ============================================================================
 * AUDIO WAVE CARD — Dialogue / announcement bubble with live animated bars
 * ========================================================================== */

export function AudioWaveCard({
  x = 36,
  y = 84,
  w = 746,
  h = 166,
  speaker,
  quote,
  quote2,
  pivotWord,
  pivotAt = 0.44,
  color = "#38bdf8",
  progress,
  isPlaying,
  enterAt = 0.04,
  active = false,
}: {
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  speaker: string;
  quote: string;
  quote2?: string;
  pivotWord?: string;
  pivotAt?: number;
  color?: string;
  progress: number;
  isPlaying: boolean;
  enterAt?: number;
  active?: boolean;
}) {
  const enter = seg(progress, enterAt, 0.2);
  const pivotPop = pivotWord ? segBack(progress, pivotAt, 0.18) : 0;
  const pivotOp = pivotWord ? seg(progress, pivotAt, 0.12) : 0;
  if (enter <= 0.01) return null;

  const barCount = 12;
  const barStartX = x + w - 16 - barCount * 9;

  return (
    <AnimatedCard
      x={x}
      y={y}
      w={w}
      h={h}
      accent={color}
      title={speaker}
      progress={progress}
      enterAt={enterAt}
      active={active}
    >
      {/* Live waveform bars in top-right of card */}
      <g>
        {Array.from({ length: barCount }).map((_, idx) => {
          const base = 6 + ((idx * 7) % 13);
          const wave = isPlaying
            ? Math.abs(Math.sin(progress * Math.PI * 16 + idx * 0.9))
            : 0.35;
          const bh = 6 + base * wave;
          return (
            <rect
              key={`bar-${idx}`}
              x={barStartX + idx * 9}
              y={y + 28 - bh / 2}
              width={5}
              height={bh}
              rx={2.5}
              fill={color}
              opacity={0.85}
            />
          );
        })}
      </g>

      <text x={x + 24} y={y + 80} fill="#ffffff" fontSize="22" fontWeight="800">
        {quote}
      </text>
      {quote2 && (
        <text x={x + 24} y={y + 114} fill="#e2e8f0" fontSize="20" fontWeight="700">
          {quote2}
        </text>
      )}

      {pivotWord && pivotOp > 0.01 && (
        <g
          opacity={pivotOp}
          transform={popTransform(x + 120, y + h - 26, 0.8 + 0.2 * pivotPop)}
        >
          <rect
            x={x + 24}
            y={y + h - 46}
            width={Math.max(144, pivotWord.length * 12.2 + 34)}
            height={34}
            rx={17}
            fill="#fbbf24"
          />
          <text
            x={x + 24 + Math.max(144, pivotWord.length * 12.2 + 34) / 2}
            y={y + h - 23}
            textAnchor="middle"
            fill="#090d1a"
            fontSize="17"
            fontWeight="900"
          >
            {pivotWord}
          </text>
        </g>
      )}
    </AnimatedCard>
  );
}

/* ============================================================================
 * CHALLENGE REVEAL — 3-beat synchronized interactive demo (s6-desafio)
 *   0.00–0.44: Prompt + options + pulsing "?" thinking beacon
 *   0.45–0.65: Golden clue highlight & callout
 *   0.66–1.00: Emerald answer reveal + red strike on trap option
 * ========================================================================== */

export type ChallengeOption = {
  label: string;
  isCorrect: boolean;
};

export function ChallengeReveal({
  promptLine1,
  promptLine2,
  clueText,
  options,
  answer,
  explanation,
  progress,
  isPlaying,
  accent = "#38bdf8",
}: {
  promptLine1: string;
  promptLine2?: string;
  clueText: string;
  options: [ChallengeOption, ChallengeOption];
  answer: string;
  explanation: string;
  progress: number;
  isPlaying: boolean;
  accent?: string;
}) {
  const promptT = seg(progress, 0.02, 0.16);
  const clueT = seg(progress, 0.44, 0.14);
  const revealT = seg(progress, 0.65, 0.16);
  const revealPop = segBack(progress, 0.65, 0.2);
  const thinkPulse = isPlaying && progress < 0.65 ? 1 + 0.09 * Math.sin(progress * Math.PI * 14) : 1;

  return (
    <g fontFamily={FONT_FAMILY}>
      {/* Top Question Card (full width, above mascot pocket y <= 212) */}
      <AnimatedCard
        x={36}
        y={78}
        w={888}
        h={promptLine2 ? 132 : 108}
        accent={revealT > 0.2 ? "#34d399" : accent}
        title="DESAFIO GUIADO · TESTE AO VIVO"
        badge={revealT > 0.2 ? "RESPOSTA ✓" : clueT > 0.2 ? "PISTA ATIVA" : "SUA VEZ ?"}
        progress={progress}
        enterAt={0.01}
        active={progress < 0.44}
      >
        {/* Pulsing ? beacon */}
        {revealT < 0.3 && (
          <g transform={popTransform(888, 134, thinkPulse)} opacity={promptT * (1 - revealT)}>
            <circle cx={888} cy={134} r={20} fill={accent} fillOpacity={0.22} stroke={accent} strokeWidth={2.2} />
            <text x={888} y={142} textAnchor="middle" fill={accent} fontSize="24" fontWeight="900">
              ?
            </text>
          </g>
        )}
        <text x={60} y={150} fill="#ffffff" fontSize="24" fontWeight="900">
          {promptLine1}
        </text>
        {promptLine2 && (
          <text x={60} y={186} fill="#e2e8f0" fontSize="22" fontWeight="700">
            {promptLine2}
          </text>
        )}
      </AnimatedCard>

      {/* Two side-by-side Option Tiles (y: 224..294, full width safe above y=340) */}
      {options.map((opt, idx) => {
        const ox = 36 + idx * 454;
        const oy = promptLine2 ? 224 : 204;
        const ow = 434;
        const oh = 68;
        const isWin = opt.isCorrect && revealT > 0.05;
        const isTrap = !opt.isCorrect && revealT > 0.05;
        const stroke = isWin ? "#34d399" : isTrap ? "#fb7185" : `${accent}99`;
        const fill = isWin
          ? "url(#eltis-card-emerald)"
          : isTrap
            ? "url(#eltis-card-rose)"
            : "url(#eltis-card-bg)";
        const letter = idx === 0 ? "A" : "B";
        return (
          <g
            key={`opt-${idx}`}
            opacity={seg(progress, 0.08 + idx * 0.08, 0.16)}
            transform={
              isWin ? popTransform(ox + ow / 2, oy + oh / 2, 1 + 0.03 * revealPop) : undefined
            }
          >
            <rect
              x={ox}
              y={oy}
              width={ow}
              height={oh}
              rx={15}
              fill={fill}
              stroke={stroke}
              strokeWidth={isWin ? 3 : 2}
            />
            <circle
              cx={ox + 34}
              cy={oy + oh / 2}
              r={18}
              fill={isWin ? "#34d399" : isTrap ? "#fb7185" : accent}
              fillOpacity={0.22}
              stroke={stroke}
              strokeWidth={1.8}
            />
            <text
              x={ox + 34}
              y={oy + oh / 2 + 7}
              textAnchor="middle"
              fill={isWin ? "#6ee7b7" : isTrap ? "#fda4af" : "#f8fafc"}
              fontSize="19"
              fontWeight="900"
            >
              {isWin ? "✓" : isTrap ? "×" : letter}
            </text>
            <text
              x={ox + 68}
              y={oy + oh / 2 + 8}
              fill={isTrap ? "#fda4af" : "#ffffff"}
              fontSize="22"
              fontWeight="900"
              opacity={isTrap ? 0.65 : 1}
            >
              {opt.label}
            </text>
            {isTrap && (
              <line
                x1={ox + 64}
                y1={oy + oh / 2 + 1}
                x2={ox + ow - 26}
                y2={oy + oh / 2 + 1}
                stroke="#fb7185"
                strokeWidth={4}
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - revealT}
              />
            )}
          </g>
        );
      })}

      {/* Beat 2 (0.45–0.65): Golden Evidence Clue Card (strictly x <= 782 to protect mascot pocket!) */}
      {clueT > 0.01 && (
        <g opacity={clueT}>
          <rect
            x={36}
            y={308}
            width={746}
            height={66}
            rx={14}
            fill="url(#eltis-card-amber)"
            stroke="#fbbf24"
            strokeWidth={2.2}
          />
          <rect
            x={50}
            y={366}
            width={718 * clueT}
            height={4}
            rx={2}
            fill="#fbbf24"
          />
          <text x={58} y={335} fill="#fde68a" fontSize="16" fontWeight="900">
            PISTA-CHAVE NA FRASE:
          </text>
          <text x={58} y={360} fill="#ffffff" fontSize="19" fontWeight="800">
            {clueText}
          </text>
        </g>
      )}

      {/* Beat 3 (0.66–1.00): Emerald Answer Stamp Card (strictly x <= 782!) */}
      {revealT > 0.01 && (
        <g
          opacity={revealT}
          transform={popTransform(409, 424, 0.92 + 0.08 * revealPop)}
        >
          <rect
            x={36}
            y={386}
            width={746}
            height={78}
            rx={16}
            fill="url(#eltis-card-emerald)"
            stroke="#34d399"
            strokeWidth={2.6}
            filter="url(#eltis-shadow)"
          />
          <text x={58} y={417} fill="#6ee7b7" fontSize="18" fontWeight="900">
            ✓ RESPOSTA: {answer}
          </text>
          <text x={58} y={448} fill="#ecfdf5" fontSize="18" fontWeight="700">
            {explanation}
          </text>
        </g>
      )}
    </g>
  );
}

/* ============================================================================
 * TAKEAWAY CHECKLIST — 3-step animated summary + practice CTA (s7-resumo)
 * ========================================================================== */

export type TakeawayItem = {
  head: string;
  detail: string;
  color?: string;
};

export function TakeawayChecklist({
  title = "RESUMO DE BOLSO · 3 REGRAS DE OURO",
  items,
  ctaText,
  progress,
  accent = "#38bdf8",
  isPlaying = true,
}: {
  title?: string;
  items: [TakeawayItem, TakeawayItem, TakeawayItem];
  ctaText: string;
  progress: number;
  accent?: string;
  isPlaying?: boolean;
}) {
  const ctaT = seg(progress, 0.7, 0.22);
  const arrowNudge = isPlaying ? 6 * Math.sin(progress * Math.PI * 10) : 0;

  return (
    <g fontFamily={FONT_FAMILY}>
      <text
        x={40}
        y={104}
        fill={accent}
        fontSize="18"
        fontWeight="900"
        letterSpacing="0.04em"
        opacity={seg(progress, 0.02, 0.16)}
      >
        {title}
      </text>

      {items.map((item, idx) => {
        const start = 0.06 + idx * 0.22;
        const t = seg(progress, start, 0.2);
        const pop = segBack(progress, start, 0.22);
        const checkT = seg(progress, start + 0.08, 0.16);
        const y = 120 + idx * 92;
        // Row 0 & 1 are above mascot pocket; Row 2 ends at y=384, so keep Row 2 <= 746px!
        const w = idx < 2 ? 888 : 746;
        const col = item.color ?? (idx === 0 ? accent : idx === 1 ? "#34d399" : "#fbbf24");

        return (
          <g
            key={`tk-${idx}`}
            opacity={t}
            transform={popTransform(36 + w / 2, y + 40, 0.94 + 0.06 * pop)}
          >
            <rect
              x={36}
              y={y}
              width={w}
              height={80}
              rx={16}
              fill="url(#eltis-card-bg)"
              stroke={col}
              strokeWidth={2}
              filter="url(#eltis-shadow)"
            />
            <circle cx={78} cy={y + 40} r={20} fill={col} fillOpacity={0.22} stroke={col} strokeWidth={2.2} />
            <path
              d={`M ${68} ${y + 40} L ${75} ${y + 47} L ${89} ${y + 32}`}
              fill="none"
              stroke={col}
              strokeWidth={3.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - checkT}
            />
            <text x={114} y={y + 35} fill="#ffffff" fontSize="21" fontWeight="900">
              {item.head}
            </text>
            <text x={114} y={y + 63} fill="#cbd5e1" fontSize="17.5" fontWeight="600">
              {item.detail}
            </text>
          </g>
        );
      })}

      {/* Animated CTA banner (strictly x: 36..782 clear of Pinky PiP!) */}
      <g opacity={ctaT}>
        <rect
          x={36}
          y={402}
          width={746}
          height={60}
          rx={16}
          fill="url(#eltis-card-emerald)"
          stroke="#34d399"
          strokeWidth={2.4}
        />
        <text x={62} y={439} fill="#ecfdf5" fontSize="19" fontWeight="900">
          {ctaText}
        </text>
        <text
          x={746 + arrowNudge}
          y={441}
          textAnchor="end"
          fill="#6ee7b7"
          fontSize="24"
          fontWeight="900"
        >
          ↓
        </text>
      </g>
    </g>
  );
}
