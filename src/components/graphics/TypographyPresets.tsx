import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  findActiveCaptionCue,
  type CaptionCue,
} from '../../graphics/captions';
import { fitTextToBox } from '../../graphics/textLayout';
import { BRAND } from '../../theme/brand';
import { useGeoStudioTheme } from '../../theme/ThemeProvider';

export const MaskedTitle: React.FC<{
  kicker?: string;
  text: string;
  maxWidthPx?: number;
  startFrame?: number;
}> = ({ kicker, text, maxWidthPx = 1480, startFrame = 0 }) => {
  const frame = useCurrentFrame();
  const theme = useGeoStudioTheme();
  const p = interpolate(
    frame,
    [startFrame, startFrame + theme.motion.settleFrames],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: BRAND.easing.editorialSettle,
    }
  );
  const fit = fitTextToBox({
    text,
    maxWidthPx,
    maxLines: 2,
    preferredFontSizePx: theme.typeScale.displayPx,
    minFontSizePx: 42,
    avgCharWidthRatio: 0.56,
  });

  return (
    <div style={{ maxWidth: maxWidthPx }}>
      {kicker ? (
        <div
          style={{
            fontFamily: theme.fonts.mono,
            fontSize: 15,
            fontWeight: theme.weights.mono,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: theme.colors.goldAccent,
            marginBottom: 12,
            opacity: p,
          }}
        >
          {kicker}
        </div>
      ) : null}
      <div style={{ overflow: 'hidden' }}>
        <div
          style={{
            fontFamily: theme.fonts.display,
            fontSize: fit.fontSizePx,
            fontWeight: theme.weights.display,
            lineHeight: 1.06,
            letterSpacing: '-0.02em',
            color: theme.colors.primaryText,
            transform: `translateY(${interpolate(p, [0, 1], [105, 0]).toFixed(1)}%)`,
          }}
        >
          {fit.lines.join(' ')}
        </div>
      </div>
    </div>
  );
};

export const WordReveal: React.FC<{
  text: string;
  startFrame?: number;
  fontSizePx?: number;
  maxWidthPx?: number;
}> = ({ text, startFrame = 10, fontSizePx, maxWidthPx = 1100 }) => {
  const frame = useCurrentFrame();
  const theme = useGeoStudioTheme();
  const words = text.trim().split(/\s+/).filter(Boolean);
  const stagger = theme.motion.staggerFrames;

  return (
    <div
      style={{
        maxWidth: maxWidthPx,
        display: 'flex',
        flexWrap: 'wrap',
        columnGap: 10,
        rowGap: 6,
        fontFamily: theme.fonts.sans,
        fontSize: fontSizePx ?? theme.typeScale.subheadPx,
        fontWeight: theme.weights.body,
        lineHeight: 1.4,
        color: theme.colors.mutedText,
      }}
    >
      {words.map((word, idx) => {
        const wStart = startFrame + idx * stagger;
        const p = interpolate(frame, [wStart, wStart + 12], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: BRAND.easing.editorialSettle,
        });
        return (
          <span
            key={`${idx}-${word}`}
            style={{
              display: 'inline-block',
              opacity: p,
              transform: `translateY(${interpolate(p, [0, 1], [12, 0]).toFixed(1)}px)`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

export const KeywordEmphasis: React.FC<{
  text: string;
  keywords: readonly string[];
  startFrame?: number;
}> = ({ text, keywords, startFrame = 20 }) => {
  const frame = useCurrentFrame();
  const theme = useGeoStudioTheme();
  const lowerSet = new Set(keywords.map((k) => k.toLowerCase()));
  const tokens = text.split(/(\s+)/);

  const sweep = interpolate(frame, [startFrame, startFrame + 22], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: BRAND.easing.editorialSettle,
  });

  return (
    <div
      style={{
        fontFamily: theme.fonts.sans,
        fontSize: theme.typeScale.subheadPx,
        fontWeight: theme.weights.body,
        lineHeight: 1.5,
        color: theme.colors.primaryText,
        maxWidth: 1180,
      }}
    >
      {tokens.map((tok, i) => {
        const stripped = tok.replace(/[^a-zA-Z0-9-]/g, '').toLowerCase();
        const isMatch = stripped.length > 0 && lowerSet.has(stripped);
        if (!isMatch) return <React.Fragment key={i}>{tok}</React.Fragment>;
        return (
          <span
            key={i}
            style={{
              position: 'relative',
              display: 'inline-block',
              fontWeight: 700,
              color: theme.colors.primaryText,
              padding: '0 4px',
            }}
          >
            <span
              style={{
                position: 'absolute',
                left: 0,
                bottom: 2,
                height: 6,
                width: `${(sweep * 100).toFixed(1)}%`,
                backgroundColor: theme.colors.goldAccent,
                opacity: 0.72,
                borderRadius: 2,
                zIndex: 0,
              }}
            />
            <span style={{ position: 'relative', zIndex: 1 }}>{tok}</span>
          </span>
        );
      })}
    </div>
  );
};

export const ThemeChapterTitle: React.FC<{
  chapterNumber: string;
  title: string;
  subtitle?: string;
  startFrame?: number;
}> = ({ chapterNumber, title, subtitle, startFrame = 0 }) => {
  const frame = useCurrentFrame();
  const theme = useGeoStudioTheme();
  const p = interpolate(
    frame,
    [startFrame, startFrame + theme.motion.settleFrames],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: BRAND.easing.editorialSettle,
    }
  );
  const ruleW = interpolate(p, [0, 1], [0, 128]);

  return (
    <div
      style={{
        padding: `${theme.spacing.panelPadding + 10}px ${theme.spacing.panelPadding + 16}px`,
        backgroundColor: theme.colors.surface,
        border: `${theme.strokes.panelBorderPx}px solid ${theme.colors.border}`,
        borderLeft: `${theme.strokes.accentBarPx}px solid ${theme.colors.goldAccent}`,
        borderRadius: theme.spacing.cardRadius,
        maxWidth: 980,
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [20, 0]).toFixed(1)}px)`,
      }}
    >
      <div
        style={{
          fontFamily: theme.fonts.mono,
          fontSize: 15,
          fontWeight: theme.weights.mono,
          letterSpacing: '0.16em',
          color: theme.colors.goldAccent,
          textTransform: 'uppercase',
          marginBottom: 10,
        }}
      >
        {chapterNumber}
      </div>
      <div
        style={{
          width: ruleW,
          height: 3,
          backgroundColor: theme.colors.goldAccent,
          marginBottom: 16,
        }}
      />
      <div
        style={{
          fontFamily: theme.fonts.display,
          fontSize: theme.typeScale.headlinePx,
          fontWeight: theme.weights.display,
          lineHeight: 1.08,
          color: theme.colors.primaryText,
          marginBottom: subtitle ? 12 : 0,
        }}
      >
        {title}
      </div>
      {subtitle ? (
        <div
          style={{
            fontFamily: theme.fonts.sans,
            fontSize: theme.typeScale.bodyPx,
            lineHeight: 1.45,
            color: theme.colors.mutedText,
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};

export const ThemeLowerThird: React.FC<{
  roleTag: string;
  name: string;
  affiliation: string;
  accent?: 'gold' | 'conflict';
  startFrame?: number;
}> = ({ roleTag, name, affiliation, accent = 'gold', startFrame = 12 }) => {
  const frame = useCurrentFrame();
  const theme = useGeoStudioTheme();
  const p = interpolate(frame, [startFrame, startFrame + 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: BRAND.easing.editorialSettle,
  });
  const barColor =
    accent === 'conflict' ? theme.colors.conflictAccent : theme.colors.goldAccent;

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        padding: '16px 26px',
        backgroundColor: theme.colors.surface,
        border: `${theme.strokes.panelBorderPx}px solid ${theme.colors.border}`,
        borderLeft: `${theme.strokes.accentBarPx + 2}px solid ${barColor}`,
        borderRadius: theme.spacing.cardRadius,
        opacity: p,
        transform: `translateX(${interpolate(p, [0, 1], [-28, 0]).toFixed(1)}px)`,
      }}
    >
      <div
        style={{
          fontFamily: theme.fonts.mono,
          fontSize: 13,
          fontWeight: theme.weights.mono,
          letterSpacing: '0.14em',
          color: barColor,
          textTransform: 'uppercase',
          marginBottom: 4,
        }}
      >
        {roleTag}
      </div>
      <div
        style={{
          fontFamily: theme.fonts.display,
          fontSize: 30,
          fontWeight: theme.weights.heading,
          color: theme.colors.primaryText,
          lineHeight: 1.15,
        }}
      >
        {name}
      </div>
      <div
        style={{
          fontFamily: theme.fonts.sans,
          fontSize: 18,
          color: theme.colors.mutedText,
          marginTop: 4,
        }}
      >
        {affiliation}
      </div>
    </div>
  );
};

export const ClosingTitle: React.FC<{
  heading: string;
  lines: readonly string[];
  nextChapterHint?: string;
  startFrame?: number;
}> = ({ heading, lines, nextChapterHint, startFrame = 6 }) => {
  const frame = useCurrentFrame();
  const theme = useGeoStudioTheme();
  const p = interpolate(frame, [startFrame, startFrame + 24], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: BRAND.easing.editorialSettle,
  });

  return (
    <div
      style={{
        width: '100%',
        maxWidth: 1080,
        padding: '48px 56px',
        backgroundColor: theme.colors.surface,
        border: `${theme.strokes.panelBorderPx}px solid ${theme.colors.border}`,
        borderTop: `${theme.strokes.accentBarPx}px solid ${theme.colors.goldAccent}`,
        borderRadius: theme.spacing.cardRadius,
        textAlign: 'center',
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [24, 0]).toFixed(1)}px)`,
      }}
    >
      <div
        style={{
          fontFamily: theme.fonts.mono,
          fontSize: 14,
          fontWeight: theme.weights.mono,
          letterSpacing: '0.18em',
          color: theme.colors.goldAccent,
          textTransform: 'uppercase',
          marginBottom: 14,
        }}
      >
        CREDITS &amp; SOURCES
      </div>
      <div
        style={{
          fontFamily: theme.fonts.display,
          fontSize: theme.typeScale.headlinePx,
          fontWeight: theme.weights.display,
          color: theme.colors.primaryText,
          marginBottom: 24,
        }}
      >
        {heading}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 26 }}>
        {lines.map((line) => (
          <div
            key={line}
            style={{
              fontFamily: theme.fonts.sans,
              fontSize: theme.typeScale.bodyPx,
              color: theme.colors.mutedText,
            }}
          >
            {line}
          </div>
        ))}
      </div>
      {nextChapterHint ? (
        <div
          style={{
            display: 'inline-block',
            padding: '10px 20px',
            borderRadius: 4,
            backgroundColor: theme.colors.background,
            border: `1px solid ${theme.colors.goldAccent}`,
            fontFamily: theme.fonts.mono,
            fontSize: 15,
            color: theme.colors.goldAccent,
          }}
        >
          {nextChapterHint}
        </div>
      ) : null}
    </div>
  );
};

export const CaptionTrackOverlay: React.FC<{
  cues: readonly CaptionCue[];
}> = ({ cues }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useGeoStudioTheme();
  const timeSeconds = frame / fps;
  const active = findActiveCaptionCue(cues, timeSeconds);

  if (!active) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 24,
        display: 'flex',
        justifyContent: 'center',
        padding: '0 140px',
        pointerEvents: 'none',
        zIndex: 30,
      }}
    >
      <div
        style={{
          maxWidth: 1220,
          padding: '12px 24px',
          borderRadius: 6,
          backgroundColor: theme.colors.captionBg,
          border: `1px solid ${theme.colors.border}`,
          fontFamily: theme.fonts.sans,
          fontSize: theme.typeScale.captionPx,
          fontWeight: 600,
          lineHeight: 1.38,
          color: theme.colors.captionText,
          textAlign: 'center',
        }}
      >
        {active.words && active.words.length > 0 ? (
          active.words.map((w, idx) => {
            const isActiveWord =
              timeSeconds >= w.startSeconds && timeSeconds <= w.endSeconds;
            return (
              <span
                key={`${idx}-${w.word}`}
                style={{
                  color: isActiveWord
                    ? theme.colors.captionHighlight
                    : theme.colors.captionText,
                  marginRight: idx < active.words!.length - 1 ? 8 : 0,
                }}
              >
                {w.word}
              </span>
            );
          })
        ) : (
          active.text
        )}
      </div>
    </div>
  );
};

