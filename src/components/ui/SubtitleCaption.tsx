import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { BRAND } from '../../theme/brand';

export interface SubtitleCaptionProps {
  text: string;
  startFrame?: number;
}

/**
 * Restrained bottom-center narration caption with protective scrim for crisp legibility.
 */
export const SubtitleCaption: React.FC<SubtitleCaptionProps> = ({
  text,
  startFrame = 8,
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [startFrame, startFrame + 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  if (opacity <= 0.01) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        padding: '44px 160px 26px 160px',
        background:
          'linear-gradient(to top, rgba(4, 10, 20, 0.88) 0%, rgba(4, 10, 20, 0.45) 60%, rgba(4, 10, 20, 0) 100%)',
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity,
      }}
    >
      <div
        style={{
          maxWidth: 1020,
          padding: '10px 20px',
          borderRadius: 6,
          backgroundColor: 'rgba(16, 31, 51, 0.88)',
          border: `1px solid ${BRAND.colors.borderSubtle}`,
          fontFamily: BRAND.fonts.uiSans,
          fontSize: 21,
          fontWeight: 500,
          lineHeight: 1.4,
          color: BRAND.colors.primaryText,
          textAlign: 'center',
        }}
      >
        {text}
      </div>
    </div>
  );
};
