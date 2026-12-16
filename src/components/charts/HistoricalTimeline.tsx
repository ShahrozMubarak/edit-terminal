import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND } from '../../theme/brand';

export interface TimelineMilestone {
  year: string;
  title: string;
  detail: string;
  accent?: 'gold' | 'conflict';
}

export interface HistoricalTimelineProps {
  milestones: readonly TimelineMilestone[];
  startFrame?: number;
  drawFrames?: number;
  width?: number;
}

/**
 * Progressive horizontal documentary timeline with alternating above/below callouts.
 */
export const HistoricalTimeline: React.FC<HistoricalTimelineProps> = ({
  milestones,
  startFrame = 0,
  drawFrames = 75,
  width = 1600,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const axisProgress = interpolate(
    frame,
    [startFrame, startFrame + drawFrames],
    [0, 1],
    {
      easing: BRAND.easing.editorialSettle,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  return (
    <div
      style={{
        position: 'relative',
        width,
        height: 290,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      {/* Track Background */}
      <div
        style={{
          position: 'absolute',
          left: 40,
          right: 40,
          top: '50%',
          height: 3,
          backgroundColor: 'rgba(241, 245, 249, 0.14)',
          transform: 'translateY(-50%)',
        }}
      />

      {/* Animated Gold Progress Track */}
      <div
        style={{
          position: 'absolute',
          left: 40,
          top: '50%',
          width: `${(width - 80) * axisProgress}px`,
          height: 3,
          backgroundColor: BRAND.colors.goldAccent,
          transform: 'translateY(-50%)',
        }}
      />

      {/* Milestones */}
      {milestones.map((m, i) => {
        const frac = milestones.length <= 1 ? 0.5 : i / (milestones.length - 1);
        const leftPx = 80 + frac * (width - 160);
        const itemTrigger = startFrame + frac * drawFrames * 0.85;
        const pop = spring({
          frame: Math.max(0, frame - itemTrigger),
          fps,
          config: { damping: 200, stiffness: 170, mass: 0.85 },
        });
        const isTop = i % 2 === 0;
        const accentHex =
          m.accent === 'conflict'
            ? BRAND.colors.conflictAccent
            : BRAND.colors.goldAccent;

        return (
          <div
            key={`${m.year}-${m.title}`}
            style={{
              position: 'absolute',
              left: leftPx,
              top: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          >
            {/* Node Dot */}
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                backgroundColor: accentHex,
                border: `3px solid ${BRAND.colors.background}`,
                transform: `scale(${pop})`,
              }}
            />

            {/* Callout Card */}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                ...(isTop ? { bottom: 28 } : { top: 28 }),
                width: 300,
                padding: '14px 18px',
                backgroundColor: BRAND.colors.secondaryBackground,
                border: `1px solid ${BRAND.colors.borderSubtle}`,
                borderLeft: `4px solid ${accentHex}`,
                borderRadius: 6,
                opacity: pop,
                transform: `translateX(-50%) translateY(${interpolate(
                  pop,
                  [0, 1],
                  [isTop ? 12 : -12, 0]
                )}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: BRAND.fonts.mono,
                  fontSize: 15,
                  fontWeight: 700,
                  color: accentHex,
                  marginBottom: 4,
                }}
              >
                {m.year}
              </div>
              <div
                style={{
                  fontFamily: BRAND.fonts.uiSans,
                  fontSize: 18,
                  fontWeight: 700,
                  color: BRAND.colors.primaryText,
                  marginBottom: 4,
                }}
              >
                {m.title}
              </div>
              <div
                style={{
                  fontFamily: BRAND.fonts.uiSans,
                  fontSize: 14,
                  lineHeight: 1.35,
                  color: BRAND.colors.mutedText,
                }}
              >
                {m.detail}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
