import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND } from '../../theme/brand';

export interface TitleOverlayProps {
  kicker: string;
  headline: string;
  subtitle: string;
  enterFrame?: number;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  kicker,
  headline,
  subtitle,
  enterFrame = 10,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const settle = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: { damping: 200, stiffness: 140, mass: 0.9 },
  });

  const translateY = interpolate(settle, [0, 1], [18, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        left: BRAND.layout.safeX,
        top: BRAND.layout.safeY,
        maxWidth: 680,
        padding: '28px 32px',
        backgroundColor: 'rgba(16, 31, 51, 0.9)',
        border: `1px solid ${BRAND.colors.borderSubtle}`,
        borderLeft: `4px solid ${BRAND.colors.goldAccent}`,
        borderRadius: 6,
        opacity: settle,
        transform: `translateY(${translateY}px)`,
      }}
    >
      <div
        style={{
          fontFamily: BRAND.fonts.mono,
          fontSize: 15,
          fontWeight: 600,
          letterSpacing: '0.14em',
          color: BRAND.colors.goldAccent,
          textTransform: 'uppercase',
          marginBottom: 10,
        }}
      >
        {kicker}
      </div>
      <div
        style={{
          fontFamily: BRAND.fonts.displaySerif,
          fontSize: 52,
          fontWeight: 700,
          lineHeight: 1.06,
          letterSpacing: '-0.02em',
          color: BRAND.colors.primaryText,
          marginBottom: 14,
        }}
      >
        {headline}
      </div>
      <div
        style={{
          fontFamily: BRAND.fonts.uiSans,
          fontSize: 21,
          lineHeight: 1.45,
          color: BRAND.colors.mutedText,
        }}
      >
        {subtitle}
      </div>
    </div>
  );
};

export interface LowerThirdProps {
  tag: string;
  title: string;
  metricLabel?: string;
  metricValue?: string;
  accent?: 'gold' | 'conflict';
}

export const LowerThird: React.FC<LowerThirdProps> = ({
  tag,
  title,
  metricLabel,
  metricValue,
  accent = 'gold',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame,
    fps,
    config: { damping: 200, stiffness: 150, mass: 0.9 },
  });

  const accentHex =
    accent === 'conflict'
      ? BRAND.colors.conflictAccent
      : BRAND.colors.goldAccent;

  return (
    <div
      style={{
        position: 'absolute',
        left: BRAND.layout.safeX,
        bottom: BRAND.layout.safeY + 34,
        display: 'flex',
        alignItems: 'center',
        gap: 28,
        padding: '18px 26px',
        backgroundColor: 'rgba(16, 31, 51, 0.92)',
        border: `1px solid ${BRAND.colors.borderSubtle}`,
        borderLeft: `4px solid ${accentHex}`,
        borderRadius: 6,
        opacity: progress,
        transform: `translateY(${interpolate(progress, [0, 1], [14, 0])}px)`,
      }}
    >
      <div>
        <div
          style={{
            fontFamily: BRAND.fonts.mono,
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: '0.12em',
            color: accentHex,
            textTransform: 'uppercase',
            marginBottom: 4,
          }}
        >
          {tag}
        </div>
        <div
          style={{
            fontFamily: BRAND.fonts.uiSans,
            fontSize: 26,
            fontWeight: 700,
            color: BRAND.colors.primaryText,
          }}
        >
          {title}
        </div>
      </div>

      {metricLabel && metricValue ? (
        <div
          style={{
            paddingLeft: 24,
            borderLeft: `1px solid ${BRAND.colors.borderSubtle}`,
          }}
        >
          <div
            style={{
              fontFamily: BRAND.fonts.mono,
              fontSize: 12,
              letterSpacing: '0.1em',
              color: BRAND.colors.mutedText,
              textTransform: 'uppercase',
              marginBottom: 4,
            }}
          >
            {metricLabel}
          </div>
          <div
            style={{
              fontFamily: BRAND.fonts.mono,
              fontSize: 24,
              fontWeight: 700,
              fontVariantNumeric: 'tabular-nums',
              color: accentHex,
            }}
          >
            {metricValue}
          </div>
        </div>
      ) : null}
    </div>
  );
};

export const SourceCitation: React.FC<{ text: string }> = ({ text }) => {
  return (
    <div
      style={{
        position: 'absolute',
        right: BRAND.layout.safeX,
        bottom: 24,
        padding: '6px 12px',
        borderRadius: 4,
        backgroundColor: 'rgba(8, 20, 35, 0.85)',
        border: `1px solid ${BRAND.colors.borderSubtle}`,
        fontFamily: BRAND.fonts.mono,
        fontSize: 13,
        color: BRAND.colors.mutedText,
      }}
    >
      {text}
    </div>
  );
};
