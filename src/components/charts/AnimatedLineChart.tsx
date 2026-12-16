import React, { useMemo } from 'react';
import { getLength, getPointAtLength } from '@remotion/paths';
import { interpolate, useCurrentFrame } from 'remotion';
import { BRAND } from '../../theme/brand';

export interface LineDatum {
  label: string;
  value: number;
}

export interface AnimatedLineChartProps {
  title: string;
  unit: string;
  data: readonly LineDatum[];
  width?: number;
  height?: number;
  startFrame?: number;
  drawFrames?: number;
  accentColor?: string;
  source?: string;
}

/**
 * Progressive editorial SVG line chart with zero-baseline ticks and milestone dots.
 */
export const AnimatedLineChart: React.FC<AnimatedLineChartProps> = ({
  title,
  unit,
  data,
  width = 760,
  height = 340,
  startFrame = 0,
  drawFrames = 60,
  accentColor = BRAND.colors.goldAccent,
  source,
}) => {
  const frame = useCurrentFrame();

  const padL = 62;
  const padR = 54;
  const padT = 22;
  const padB = 42;
  const plotW = width - padL - padR;
  const plotH = height - 92 - padT - padB;

  const { linePath, areaPath, totalLength, points, yMax } = useMemo(() => {
    const rawMax = Math.max(1, ...data.map((d) => d.value));
    const roundedMax = Math.ceil(rawMax * 1.15);
    const pts = data.map((d, i) => {
      const x =
        padL + (data.length <= 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
      const y = padT + plotH - (d.value / roundedMax) * plotH;
      return { ...d, x, y };
    });

    const lp = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    const baseY = (padT + plotH).toFixed(1);
    const ap =
      pts.length > 0
        ? `${lp} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY} L ${pts[0].x.toFixed(1)} ${baseY} Z`
        : '';

    const len = lp ? getLength(lp) : 1;
    return {
      linePath: lp,
      areaPath: ap,
      totalLength: Math.max(1, len),
      points: pts,
      yMax: roundedMax,
    };
  }, [data, plotH, plotW]);

  const progress = interpolate(
    frame,
    [startFrame, startFrame + drawFrames],
    [0, 1],
    {
      easing: BRAND.easing.routeDraw,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const lead =
    linePath && progress > 0.01
      ? getPointAtLength(linePath, Math.min(totalLength, totalLength * progress))
      : null;

  return (
    <div
      style={{
        width,
        padding: '24px 28px',
        backgroundColor: BRAND.colors.secondaryBackground,
        border: `1px solid ${BRAND.colors.borderSubtle}`,
        borderRadius: 8,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: 10,
        }}
      >
        <div
          style={{
            fontFamily: BRAND.fonts.uiSans,
            fontSize: 22,
            fontWeight: 700,
            color: BRAND.colors.primaryText,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: BRAND.fonts.mono,
            fontSize: 13,
            color: BRAND.colors.mutedText,
          }}
        >
          {unit}
        </div>
      </div>

      <svg width={width - 56} height={height - 100} viewBox={`0 0 ${width} ${height - 92}`}>
        <defs>
          <linearGradient id="geostudio-line-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accentColor} stopOpacity={0.28} />
            <stop offset="100%" stopColor={accentColor} stopOpacity={0.0} />
          </linearGradient>
        </defs>

        {/* Horizontal Reference Grid */}
        {[0, 0.5, 1].map((frac) => {
          const y = padT + plotH * (1 - frac);
          const tickVal = Math.round(yMax * frac);
          return (
            <g key={frac}>
              <line
                x1={padL}
                y1={y}
                x2={padL + plotW}
                y2={y}
                stroke={BRAND.colors.borderSubtle}
                strokeDasharray={frac === 0 ? undefined : '4 4'}
              />
              <text
                x={padL - 10}
                y={y + 4}
                textAnchor="end"
                fill={BRAND.colors.mutedText}
                fontFamily={BRAND.fonts.mono}
                fontSize={12}
              >
                {tickVal}
              </text>
            </g>
          );
        })}

        {/* Subtle Area Fill */}
        {areaPath ? (
          <path d={areaPath} fill="url(#geostudio-line-area)" opacity={progress} />
        ) : null}

        {/* Animated Main Line */}
        {linePath && progress > 0 ? (
          <path
            d={linePath}
            fill="none"
            stroke={accentColor}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={totalLength}
            strokeDashoffset={totalLength * (1 - progress)}
          />
        ) : null}

        {/* Data Point Markers & X Labels */}
        {points.map((pt, i) => {
          const threshold = data.length <= 1 ? 0 : i / (data.length - 1);
          const visible = progress >= threshold;
          return (
            <g key={pt.label}>
              {visible ? (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={4.5}
                  fill={BRAND.colors.background}
                  stroke={accentColor}
                  strokeWidth={2.4}
                />
              ) : null}
              <text
                x={pt.x}
                y={padT + plotH + 24}
                textAnchor="middle"
                fill={BRAND.colors.mutedText}
                fontFamily={BRAND.fonts.mono}
                fontSize={12.5}
              >
                {pt.label}
              </text>
            </g>
          );
        })}

        {lead && progress > 0.02 && progress < 0.995 ? (
          <circle cx={lead.x} cy={lead.y} r={5.5} fill={BRAND.colors.primaryText} />
        ) : null}
      </svg>

      {source ? (
        <div
          style={{
            marginTop: 6,
            fontFamily: BRAND.fonts.mono,
            fontSize: 12,
            color: BRAND.colors.mutedText,
          }}
        >
          {source}
        </div>
      ) : null}
    </div>
  );
};
