import { useRef, useEffect, useState } from 'react';
import type { MyPokemon, OpponentPokemon, SpeedRange } from '../lib/types';
import { OPP_COLORS, MINE_COLOR } from '../lib/colors';
import { calcMySpeed, megaModifiers } from '../lib/speedCalc';

interface Props {
  myTeam: MyPokemon[];
  opponentTeam: OpponentPokemon[];
}

const YAXIS_W  = 46;
const PAD_T    = 60;   // room for column headers
const PAD_B    = 28;
const CHART_H  = 500;
const SVG_H    = CHART_H + PAD_T + PAD_B;
const SLOT_GAP = 18;   // gap between different opponent Pokemon
const FORM_GAP =  6;   // gap between base and mega within a slot

// ── column plan ──────────────────────────────────────────────────────────────

interface ColPlan {
  label: string;
  range: SpeedRange;
  color: { main: string; tint: string };
  isMega: boolean;
  groupId: string;  // group adjacent same-pokemon columns
}

function buildColumns(opponentTeam: OpponentPokemon[]): ColPlan[] {
  const cols: ColPlan[] = [];
  opponentTeam.forEach((p, i) => {
    const color = OPP_COLORS[i % OPP_COLORS.length];
    if (p.enabled) {
      cols.push({ label: p.name, range: p.effectiveRange, color, isMega: false, groupId: p.id });
    }
    for (const m of p.megaForms) {
      if (m.enabled) {
        cols.push({ label: m.name, range: m.effectiveRange, color, isMega: true, groupId: p.id });
      }
    }
  });
  return cols;
}

// ── column geometry ───────────────────────────────────────────────────────────

function colPositions(cols: ColPlan[], chartX: number, chartW: number): { x: number; w: number }[] {
  if (cols.length === 0) return [];
  let totalGap = 0;
  for (let i = 1; i < cols.length; i++) {
    totalGap += cols[i].groupId === cols[i - 1].groupId ? FORM_GAP : SLOT_GAP;
  }
  const colW = (chartW - totalGap) / cols.length;
  const result: { x: number; w: number }[] = [];
  let x = chartX;
  for (let i = 0; i < cols.length; i++) {
    result.push({ x, w: colW });
    if (i < cols.length - 1) {
      x += colW + (cols[i + 1].groupId === cols[i].groupId ? FORM_GAP : SLOT_GAP);
    }
  }
  return result;
}

// ── column SVG ────────────────────────────────────────────────────────────────

function RangeColumn({
  x, w, range, color, label, isMega, toY,
}: {
  x: number; w: number; range: SpeedRange;
  color: { main: string; tint: string };
  label: string; isMega: boolean;
  toY: (s: number) => number;
}) {
  const { main, tint } = color;
  const { minMinus, minNeutral, minPlus, maxNeutral, maxPlus } = range;

  const yBot   = toY(minMinus);
  const yLow   = toY(minNeutral);
  const yMark  = toY(minPlus);
  const yHigh  = toY(maxNeutral);
  const yTop   = toY(maxPlus);

  const topTintH = Math.max(0, yHigh - yTop);   // maxPlus → maxNeutral
  const coreH    = Math.max(2, yLow  - yHigh);  // maxNeutral → minNeutral
  const botTintH = Math.max(0, yBot  - yLow);   // minNeutral → minMinus

  // header fits in PAD_T space above the chart
  const headerY = PAD_T - 22;
  const subY    = PAD_T - 10;

  return (
    <g>
      {/* Top tint: extreme + nature region */}
      {topTintH > 0 && (
        <rect x={x} y={yTop} width={w} height={topTintH} fill={tint} fillOpacity={0.75} />
      )}

      {/* Solid core: neutral nature range */}
      <rect x={x} y={yHigh} width={w} height={coreH} fill={main} fillOpacity={0.28} />
      {/* Core left/right borders */}
      <line x1={x}     y1={yHigh} x2={x}     y2={yLow} stroke={main} strokeWidth={2} />
      <line x1={x + w} y1={yHigh} x2={x + w} y2={yLow} stroke={main} strokeWidth={2} />

      {/* Bottom tint: extreme − nature region */}
      {botTintH > 0 && (
        <rect x={x} y={yLow} width={w} height={botTintH} fill={tint} fillOpacity={0.75} />
      )}

      {/* Top cap */}
      <line x1={x} y1={yTop} x2={x + w} y2={yTop} stroke={main} strokeWidth={1.5} />
      {/* Bottom cap */}
      <line x1={x} y1={yBot} x2={x + w} y2={yBot} stroke={main} strokeWidth={1.5} />

      {/* minPlus dashed marker (min speed with positive nature) */}
      <line x1={x} y1={yMark} x2={x + w} y2={yMark}
        stroke={main} strokeWidth={1.5} strokeDasharray="4 3" strokeOpacity={0.8} />

      {/* Column header */}
      <text x={x + w / 2} y={headerY}
        textAnchor="middle" fill={main} fontSize={11} fontWeight={600}>
        {isMega ? label.replace(/.*-/, '') || label : label.split('-')[0]}
      </text>
      {isMega && (
        <text x={x + w / 2} y={subY}
          textAnchor="middle" fill={main} fontSize={8} fontWeight={600} fillOpacity={0.7}>
          MEGA
        </text>
      )}
      {!isMega && (
        <text x={x + w / 2} y={subY}
          textAnchor="middle" fill={main} fontSize={8} fillOpacity={0.55}>
          {range.minMinus}–{range.maxPlus}
        </text>
      )}
    </g>
  );
}

// ── main component ────────────────────────────────────────────────────────────

export function SpeedChart({ myTeam, opponentTeam }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgW, setSvgW] = useState(700);

  useEffect(() => {
    if (!containerRef.current) return;
    const obs = new ResizeObserver(e => setSvgW(e[0].contentRect.width));
    obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  const chartX = YAXIS_W;
  const chartW = Math.max(0, svgW - YAXIS_W);

  const cols = buildColumns(opponentTeam);
  const positions = colPositions(cols, chartX, chartW);

  // Speed range
  const allSpeeds: number[] = [
    ...myTeam.filter(p => p.enabled).map(p => p.speed),
    // mega dotted lines for my team
    ...myTeam.filter(p => p.enabled && p.megaEnabled).flatMap(p =>
      p.megaForms.map(m => calcMySpeed(m.baseStats.speed, p.statPoints, p.alignment, megaModifiers(p.modifiers)))
    ),
    ...cols.flatMap(c => [c.range.minMinus, c.range.maxPlus]),
  ];
  const rawMin = allSpeeds.length ? Math.min(...allSpeeds) : 80;
  const rawMax = allSpeeds.length ? Math.max(...allSpeeds) : 220;
  const span0  = rawMax - rawMin;
  const pad    = Math.max(15, Math.ceil(span0 * 0.12));
  const minS   = Math.max(0, rawMin - pad);
  const maxS   = rawMax + pad;
  const span   = maxS - minS;

  const toY = (s: number) => PAD_T + ((maxS - s) / span) * CHART_H;

  // Grid
  const gridStep  = span > 200 ? 25 : span > 100 ? 20 : 10;
  const gridStart = Math.ceil(minS / gridStep) * gridStep;
  const gridLines: number[] = [];
  for (let s = gridStart; s <= maxS; s += gridStep) gridLines.push(s);

  const isEmpty = myTeam.every(p => !p.enabled) && cols.length === 0;

  return (
    <div ref={containerRef} className="w-full">
      <svg width={svgW} height={SVG_H}
        style={{ display: 'block', fontFamily: 'system-ui, sans-serif', overflow: 'visible' }}>

        {/* Chart background */}
        <rect x={chartX} y={PAD_T} width={chartW} height={CHART_H} fill="white" />

        {/* Grid */}
        {gridLines.map(s => {
          const y = toY(s);
          return (
            <g key={s}>
              <line x1={chartX} y1={y} x2={chartX + chartW} y2={y} stroke="#e2e8f0" strokeWidth={1} />
              <text x={chartX - 6} y={y + 4} textAnchor="end" fill="#94a3b8" fontSize={10}>{s}</text>
            </g>
          );
        })}

        {/* Slot separators (between different opponent Pokemon) */}
        {cols.map((col, i) => {
          if (i === 0 || col.groupId === cols[i - 1].groupId) return null;
          const { x } = positions[i];
          const sepX = x - SLOT_GAP / 2;
          return (
            <line key={`sep-${i}`}
              x1={sepX} y1={PAD_T} x2={sepX} y2={PAD_T + CHART_H}
              stroke="#e2e8f0" strokeWidth={1} strokeDasharray="3 3" />
          );
        })}

        {/* Opponent columns */}
        {cols.map((col, i) => (
          <RangeColumn
            key={`${col.groupId}-${col.isMega ? 'mega' : 'base'}-${i}`}
            x={positions[i].x}
            w={positions[i].w}
            range={col.range}
            color={col.color}
            label={col.label}
            isMega={col.isMega}
            toY={toY}
          />
        ))}

        {/* My team — drawn on top */}
        {myTeam.filter(p => p.enabled).map(p => {
          const y = toY(p.speed);
          return (
            <g key={p.id}>
              <line x1={chartX} y1={y} x2={chartX + chartW} y2={y}
                stroke={MINE_COLOR} strokeWidth={2} />
              <circle cx={chartX} cy={y} r={3} fill={MINE_COLOR} />
              <circle cx={chartX + chartW} cy={y} r={3} fill={MINE_COLOR} />
              <text x={chartX + 7} y={y - 4}
                fill={MINE_COLOR} fontSize={11} fontWeight={700}
                stroke="white" strokeWidth={3}
                style={{ paintOrder: 'stroke fill' }}>
                {p.name}
              </text>
              <text x={chartX + 7} y={y + 11}
                fill={MINE_COLOR} fontSize={10} fillOpacity={0.75}
                stroke="white" strokeWidth={3}
                style={{ paintOrder: 'stroke fill' }}>
                {p.speed}
              </text>

              {/* Mega dotted lines */}
              {p.megaEnabled && p.megaForms.map(m => {
                const ms = calcMySpeed(m.baseStats.speed, p.statPoints, p.alignment, megaModifiers(p.modifiers));
                const my = toY(ms);
                return (
                  <g key={m.slug}>
                    <line x1={chartX} y1={my} x2={chartX + chartW} y2={my}
                      stroke={MINE_COLOR} strokeWidth={1.5} strokeDasharray="6 4" strokeOpacity={0.6} />
                    <text x={chartX + chartW - 6} y={my - 4}
                      textAnchor="end" fill={MINE_COLOR} fontSize={10} fillOpacity={0.7}
                      stroke="white" strokeWidth={2.5}
                      style={{ paintOrder: 'stroke fill' }}>
                      {m.name.replace(p.name, '').replace(/^[-\s]+/, '') || 'Mega'} {ms}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* Border */}
        <rect x={chartX} y={PAD_T} width={chartW} height={CHART_H}
          fill="none" stroke="#cbd5e1" strokeWidth={1} />

        {isEmpty && (
          <text x={chartX + chartW / 2} y={PAD_T + CHART_H / 2}
            textAnchor="middle" fill="#cbd5e1" fontSize={13}>
            Add Pokemon to see the speed chart
          </text>
        )}
      </svg>
    </div>
  );
}
