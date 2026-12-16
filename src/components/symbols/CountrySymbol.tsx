import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND } from '../../theme/brand';
import { AnimatedFlag, SupportedFlagCode } from './AnimatedFlag';

export interface CountrySymbolProps {
  code: SupportedFlagCode;
  label: string;
  size?: number;
  accent?: 'gold' | 'conflict';
  startFrame?: number;
  pulse?: boolean;
}

/**
 * Circular documentary country emblem pairing an animated flag with ISO badge & pulse.
 */
export const CountrySymbol: React.FC<CountrySymbolProps> = ({
  code,
  label,
  size = 112,
  accent = 'gold',
  startFrame = 0,
  pulse = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - startFrame);
  const entrance = spring({
    frame: localFrame,
    fps,
    config: { damping: 200, stiffness: 150, mass: 0.85 },
  });

  const accentHex =
    accent === 'conflict' ? BRAND.colors.conflictAccent : BRAND.colors.goldAccent;
  const pulsePhase = (localFrame % 54) / 54;
  const pulseScale = interpolate(pulsePhase, [0, 1], [1, 1.24]);
  const pulseOpacity = interpolate(pulsePhase, [0, 1], [0.55, 0]);

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
        opacity: entrance,
        transform: `scale(${interpolate(entrance, [0, 1], [0.88, 1])})`,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: size,
          height: size,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {pulse ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              border: `2px solid ${accentHex}`,
              transform: `scale(${pulseScale})`,
              opacity: pulseOpacity,
            }}
          />
        ) : null}

        <div
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            overflow: 'hidden',
            border: `3px solid ${accentHex}`,
            backgroundColor: BRAND.colors.secondaryBackground,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ transform: 'scale(0.9)' }}>
            <AnimatedFlag
              code={code}
              width={size * 1.15}
              height={size * 0.78}
              showPole={false}
              waveAmplitude={3.5}
            />
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: -4,
            right: -4,
            padding: '3px 7px',
            borderRadius: 4,
            backgroundColor: BRAND.colors.background,
            border: `1px solid ${accentHex}`,
            fontFamily: BRAND.fonts.mono,
            fontSize: 12,
            fontWeight: 700,
            color: accentHex,
          }}
        >
          {code}
        </div>
      </div>

      <div
        style={{
          fontFamily: BRAND.fonts.uiSans,
          fontSize: 16,
          fontWeight: 600,
          color: BRAND.colors.primaryText,
        }}
      >
        {label}
      </div>
    </div>
  );
};
