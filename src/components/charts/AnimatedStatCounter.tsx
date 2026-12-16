import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND } from '../../theme/brand';

export interface AnimatedStatCounterProps {
  label: string;
  value: number;
  unit?: string;
  decimals?: number;
  startFrame?: number;
  durationFrames?: number;
  accent?: 'gold' | 'conflict';
  subtitle?: string;
}

/**
 * Vox-style KPI counter card with tabular-nums stability and zero overshoot.
 */
export const AnimatedStatCounter: React.FC<AnimatedStatCounterProps> = ({
  label,
  value,
  unit = '',
  decimals = 0,
  startFrame = 0,
  durationFrames = 45,
  accent = 'gold',
  subtitle,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - startFrame);
  const entrance = spring({
    frame: localFrame,
    fps,
    config: { damping: 200, stiffness: 150, mass: 0.9 },
  });

  const countProgress = interpolate(localFrame, [0, durationFrames], [0, 1], {
    easing: BRAND.easing.editorialSettle,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const currentValue = value * countProgress;
  const formatted =
    decimals > 0
      ? currentValue.toFixed(decimals)
      : Math.round(currentValue).toLocaleString('en-US');

  const accentHex =
    accent === 'conflict' ? BRAND.colors.conflictAccent : BRAND.colors.goldAccent;

  return (
    <div
      style={{
        padding: '24px 28px',
        backgroundColor: BRAND.colors.secondaryBackground,
        border: `1px solid ${BRAND.colors.borderSubtle}`,
        borderTop: `4px solid ${accentHex}`,
        borderRadius: 6,
        minWidth: 260,
        opacity: entrance,
        transform: `translateY(${interpolate(entrance, [0, 1], [14, 0])}px)`,
      }}
    >
      <div
        style={{
          fontFamily: BRAND.fonts.mono,
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: '0.12em',
          color: BRAND.colors.mutedText,
          textTransform: 'uppercase',
          marginBottom: 10,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: BRAND.fonts.mono,
          fontSize: 44,
          fontWeight: 700,
          fontVariantNumeric: 'tabular-nums',
          color: accentHex,
          lineHeight: 1.05,
        }}
      >
        {formatted}
        {unit ? (
          <span style={{ fontSize: 22, marginLeft: 8, color: BRAND.colors.primaryText }}>
            {unit}
          </span>
        ) : null}
      </div>
      {subtitle ? (
        <div
          style={{
            marginTop: 8,
            fontFamily: BRAND.fonts.uiSans,
            fontSize: 15,
            color: BRAND.colors.mutedText,
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};
