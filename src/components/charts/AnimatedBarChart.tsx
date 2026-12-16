import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { BRAND } from '../../theme/brand';

export interface BarDatum {
  label: string;
  value: number;
  highlight?: boolean;
}

export interface AnimatedBarChartProps {
  title: string;
  unit: string;
  data: readonly BarDatum[];
  width?: number;
  height?: number;
  startFrame?: number;
  drawFrames?: number;
  source?: string;
}

/**
 * Vox-style horizontal bar chart enforcing a true zero baseline and tabular-nums.
 */
export const AnimatedBarChart: React.FC<AnimatedBarChartProps> = ({
  title,
  unit,
  data,
  width = 760,
  height = 340,
  startFrame = 0,
  drawFrames = 42,
  source,
}) => {
  const frame = useCurrentFrame();
  const maxValue = Math.max(1, ...data.map((d) => d.value));

  return (
    <div
      style={{
        width,
        padding: '26px 30px',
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
          marginBottom: 22,
        }}
      >
        <div
          style={{
            fontFamily: BRAND.fonts.uiSans,
            fontSize: 24,
            fontWeight: 700,
            color: BRAND.colors.primaryText,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: BRAND.fonts.mono,
            fontSize: 14,
            color: BRAND.colors.mutedText,
          }}
        >
          {unit}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 16,
          minHeight: height - 120,
        }}
      >
        {data.map((item, idx) => {
          const itemStart = startFrame + idx * 5;
          const progress = interpolate(
            frame,
            [itemStart, itemStart + drawFrames],
            [0, 1],
            {
              easing: BRAND.easing.editorialSettle,
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }
          );

          const pct = (item.value / maxValue) * 100 * progress;
          const displayNum = Math.round(item.value * progress).toLocaleString('en-US');

          return (
            <div key={item.label}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 6,
                }}
              >
                <span
                  style={{
                    fontFamily: BRAND.fonts.uiSans,
                    fontSize: 17,
                    fontWeight: item.highlight ? 700 : 500,
                    color: BRAND.colors.primaryText,
                  }}
                >
                  {item.label}
                </span>
                <span
                  style={{
                    fontFamily: BRAND.fonts.mono,
                    fontSize: 17,
                    fontWeight: 700,
                    fontVariantNumeric: 'tabular-nums',
                    color: item.highlight
                      ? BRAND.colors.goldAccent
                      : BRAND.colors.mutedText,
                  }}
                >
                  {displayNum} {unit}
                </span>
              </div>

              <div
                style={{
                  width: '100%',
                  height: 18,
                  borderRadius: 4,
                  backgroundColor: 'rgba(8, 20, 35, 0.78)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    borderRadius: 4,
                    backgroundColor: item.highlight
                      ? BRAND.colors.goldAccent
                      : BRAND.colors.land,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {source ? (
        <div
          style={{
            marginTop: 18,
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
