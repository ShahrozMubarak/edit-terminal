import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND } from '../../theme/brand';

export interface ChapterTitleCardProps {
  chapterNumber: string;
  title: string;
  subtitle: string;
  startFrame?: number;
}

/**
 * Full-width editorial documentary chapter card with animated rule & serif title.
 */
export const ChapterTitleCard: React.FC<ChapterTitleCardProps> = ({
  chapterNumber,
  title,
  subtitle,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - startFrame);
  const progress = spring({
    frame: localFrame,
    fps,
    config: { damping: 200, stiffness: 125, mass: 1 },
  });

  const ruleWidth = interpolate(localFrame, [4, 34], [0, 140], {
    easing: BRAND.easing.editorialSettle,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        padding: '44px 52px',
        backgroundColor: 'rgba(16, 31, 51, 0.94)',
        border: `1px solid ${BRAND.colors.borderSubtle}`,
        borderRadius: 8,
        maxWidth: 960,
        opacity: progress,
        transform: `translateY(${interpolate(progress, [0, 1], [20, 0])}px)`,
      }}
    >
      <div
        style={{
          fontFamily: BRAND.fonts.mono,
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: '0.16em',
          color: BRAND.colors.goldAccent,
          textTransform: 'uppercase',
          marginBottom: 14,
        }}
      >
        {chapterNumber}
      </div>
      <div
        style={{
          width: ruleWidth,
          height: 3,
          backgroundColor: BRAND.colors.goldAccent,
          marginBottom: 20,
        }}
      />
      <div
        style={{
          fontFamily: BRAND.fonts.displaySerif,
          fontSize: 64,
          fontWeight: 700,
          lineHeight: 1.04,
          letterSpacing: '-0.02em',
          color: BRAND.colors.primaryText,
          marginBottom: 18,
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontFamily: BRAND.fonts.uiSans,
          fontSize: 24,
          lineHeight: 1.45,
          color: BRAND.colors.mutedText,
          maxWidth: '56ch',
        }}
      >
        {subtitle}
      </div>
    </div>
  );
};

export interface EditorialLowerThirdProps {
  roleTag: string;
  name: string;
  affiliation: string;
  accent?: 'gold' | 'conflict';
  startFrame?: number;
}

export const EditorialLowerThird: React.FC<EditorialLowerThirdProps> = ({
  roleTag,
  name,
  affiliation,
  accent = 'gold',
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - startFrame);
  const slideIn = spring({
    frame: localFrame,
    fps,
    config: { damping: 200, stiffness: 150, mass: 0.9 },
  });

  const accentColor =
    accent === 'conflict' ? BRAND.colors.conflictAccent : BRAND.colors.goldAccent;

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        padding: '18px 28px',
        backgroundColor: 'rgba(16, 31, 51, 0.94)',
        border: `1px solid ${BRAND.colors.borderSubtle}`,
        borderLeft: `5px solid ${accentColor}`,
        borderRadius: 6,
        opacity: slideIn,
        transform: `translateX(${interpolate(slideIn, [0, 1], [-24, 0])}px)`,
      }}
    >
      <div
        style={{
          fontFamily: BRAND.fonts.mono,
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: '0.14em',
          color: accentColor,
          textTransform: 'uppercase',
          marginBottom: 4,
        }}
      >
        {roleTag}
      </div>
      <div
        style={{
          fontFamily: BRAND.fonts.uiSans,
          fontSize: 30,
          fontWeight: 700,
          color: BRAND.colors.primaryText,
          marginBottom: 2,
        }}
      >
        {name}
      </div>
      <div
        style={{
          fontFamily: BRAND.fonts.uiSans,
          fontSize: 18,
          color: BRAND.colors.mutedText,
        }}
      >
        {affiliation}
      </div>
    </div>
  );
};

export interface QuoteCalloutProps {
  quote: string;
  attribution: string;
  sourceNote: string;
  startFrame?: number;
}

export const QuoteCallout: React.FC<QuoteCalloutProps> = ({
  quote,
  attribution,
  sourceNote,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - startFrame);

  const settle = spring({
    frame: localFrame,
    fps,
    config: { damping: 200, stiffness: 140, mass: 0.95 },
  });

  return (
    <div
      style={{
        maxWidth: 820,
        padding: '32px 40px',
        backgroundColor: 'rgba(16, 31, 51, 0.92)',
        border: `1px solid ${BRAND.colors.borderSubtle}`,
        borderLeft: `4px solid ${BRAND.colors.goldAccent}`,
        borderRadius: 6,
        opacity: settle,
        transform: `translateY(${interpolate(settle, [0, 1], [16, 0])}px)`,
      }}
    >
      <div
        style={{
          fontFamily: BRAND.fonts.displaySerif,
          fontSize: 34,
          fontStyle: 'italic',
          lineHeight: 1.32,
          color: BRAND.colors.primaryText,
          marginBottom: 20,
        }}
      >
        “{quote}”
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          paddingTop: 14,
          borderTop: `1px solid ${BRAND.colors.borderSubtle}`,
        }}
      >
        <div
          style={{
            fontFamily: BRAND.fonts.uiSans,
            fontSize: 18,
            fontWeight: 700,
            color: BRAND.colors.goldAccent,
          }}
        >
          {attribution}
        </div>
        <div
          style={{
            fontFamily: BRAND.fonts.mono,
            fontSize: 14,
            color: BRAND.colors.mutedText,
          }}
        >
          {sourceNote}
        </div>
      </div>
    </div>
  );
};

export const SourceCitationBadge: React.FC<{ label: string }> = ({ label }) => (
  <div
    style={{
      display: 'inline-block',
      padding: '6px 12px',
      borderRadius: 4,
      backgroundColor: 'rgba(8, 20, 35, 0.88)',
      border: `1px solid ${BRAND.colors.borderSubtle}`,
      fontFamily: BRAND.fonts.mono,
      fontSize: 13,
      color: BRAND.colors.mutedText,
    }}
  >
    {label}
  </div>
);
