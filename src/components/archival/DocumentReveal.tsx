import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
} from 'remotion';
import {
  formatAuthenticityBadge,
  type ArchivalGrade,
  type DocumentSpec,
} from '../../archival/archivalSchema';
import { BRAND } from '../../theme/brand';
import { ArchivalGradeOverlay, ArchivalImage } from './ArchivalImage';

export interface DocumentRevealProps {
  document: DocumentSpec;
  grade?: ArchivalGrade;
}

const PAPER_STYLES = {
  ivory: {
    bg: '#F3EBDC',
    ink: '#17212B',
    muted: '#4B5563',
    border: '#C9BCA3',
    rule: '#263445',
  },
  newsprint: {
    bg: '#E8E3D9',
    ink: '#14181E',
    muted: '#4A525D',
    border: '#B9B1A2',
    rule: '#1F2937',
  },
  'dark-dossier': {
    bg: '#101F33',
    ink: '#F1F5F9',
    muted: '#94A3B8',
    border: 'rgba(241, 245, 249, 0.2)',
    rule: '#E5B75B',
  },
} as const;

export const DocumentReveal: React.FC<DocumentRevealProps> = ({
  document,
  grade,
}) => {
  const frame = useCurrentFrame();
  const palette = PAPER_STYLES[document.paperTone];

  const cardEnter = interpolate(frame, [0, 22], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: BRAND.easing.editorialSettle,
  });

  const gentleZoom = interpolate(frame, [0, 180], [1.0, 1.045], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const badgeLabel = formatAuthenticityBadge(document.authenticity);
  const isAuthentic = document.authenticity === 'authentic-archival';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BRAND.colors.background,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {document.backgroundAsset ? (
        <AbsoluteFill style={{ opacity: 0.22 }}>
          <ArchivalImage asset={document.backgroundAsset} objectFit="cover" />
        </AbsoluteFill>
      ) : null}

      {/* Editorial Document Sheet */}
      <div
        style={{
          position: 'relative',
          width: 1320,
          minHeight: 680,
          backgroundColor: palette.bg,
          border: `2px solid ${palette.border}`,
          borderRadius: 6,
          padding: '44px 60px 40px 60px',
          boxShadow: '0 28px 72px rgba(4, 10, 20, 0.65)',
          opacity: cardEnter,
          transform: `translateY(${interpolate(cardEnter, [0, 1], [28, 0]).toFixed(1)}px) scale(${gentleZoom.toFixed(4)})`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {/* Masthead & Authenticity Badge */}
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: `3px double ${palette.rule}`,
              paddingBottom: 14,
              marginBottom: 22,
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: BRAND.fonts.displaySerif,
                  fontSize: 24,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: palette.ink,
                  textTransform: 'uppercase',
                }}
              >
                {document.masthead}
              </div>
              <div
                style={{
                  fontFamily: BRAND.fonts.mono,
                  fontSize: 13,
                  color: palette.muted,
                  marginTop: 4,
                }}
              >
                {document.dateLabel}
              </div>
            </div>

            <div
              style={{
                fontFamily: BRAND.fonts.mono,
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: '0.1em',
                padding: '7px 14px',
                borderRadius: 4,
                backgroundColor: isAuthentic
                  ? 'rgba(229, 183, 91, 0.2)'
                  : 'rgba(200, 92, 92, 0.16)',
                border: `1.5px solid ${isAuthentic ? BRAND.colors.goldAccent : BRAND.colors.conflictAccent}`,
                color: isAuthentic ? '#8A6318' : '#9E3838',
              }}
            >
              {badgeLabel}
            </div>
          </div>

          {/* Headline */}
          <div
            style={{
              fontFamily: BRAND.fonts.displaySerif,
              fontSize: 52,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
              color: palette.ink,
              marginBottom: 14,
            }}
          >
            {document.headline}
          </div>

          {document.subheadline ? (
            <div
              style={{
                fontFamily: BRAND.fonts.uiSans,
                fontSize: 22,
                fontWeight: 500,
                lineHeight: 1.35,
                color: palette.muted,
                marginBottom: 44,
              }}
            >
              {document.subheadline}
            </div>
          ) : null}

          {/* Document Body + Normalized Region Highlights */}
          <div style={{ position: 'relative', padding: '12px 0' }}>
            {document.highlights.map((hl) => {
              const p = interpolate(
                frame,
                [hl.startFrame, hl.startFrame + hl.durationFrames],
                [0, 1],
                {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                  easing: BRAND.easing.editorialSettle,
                }
              );
              return (
                <React.Fragment key={hl.id}>
                  <div
                    style={{
                      position: 'absolute',
                      left: `${(hl.x * 100).toFixed(2)}%`,
                      top: `${(hl.y * 100).toFixed(2)}%`,
                      width: `${(hl.width * p * 100).toFixed(2)}%`,
                      height: `${(hl.height * 100).toFixed(2)}%`,
                      backgroundColor: hl.color,
                      borderRadius: 3,
                      pointerEvents: 'none',
                    }}
                  />
                  {hl.calloutLabel && p > 0.65 ? (
                    <div
                      style={{
                        position: 'absolute',
                        left: `${Math.min(72, hl.x * 100).toFixed(1)}%`,
                        top: `calc(${(hl.y * 100).toFixed(1)}% - 34px)`,
                        padding: '4px 10px',
                        borderRadius: 4,
                        backgroundColor: BRAND.colors.background,
                        color: BRAND.colors.goldAccent,
                        fontFamily: BRAND.fonts.mono,
                        fontSize: 13,
                        fontWeight: 700,
                        letterSpacing: '0.08em',
                        opacity: interpolate(p, [0.65, 1], [0, 1], {
                          extrapolateLeft: 'clamp',
                          extrapolateRight: 'clamp',
                        }),
                        pointerEvents: 'none',
                      }}
                    >
                      {hl.calloutLabel}
                    </div>
                  ) : null}
                </React.Fragment>
              );
            })}

            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {document.bodyLines.map((line, i) => (
                <div
                  key={`${i}-${line.slice(0, 16)}`}
                  style={{
                    fontFamily: BRAND.fonts.displaySerif,
                    fontSize: 25,
                    lineHeight: 1.5,
                    color: palette.ink,
                  }}
                >
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Attribution */}
        <div
          style={{
            marginTop: 28,
            paddingTop: 14,
            borderTop: `1px solid ${palette.border}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: BRAND.fonts.mono,
            fontSize: 14,
            color: palette.muted,
          }}
        >
          <span>{document.attribution}</span>
          <span>GEO-ARCHIVE RECORD</span>
        </div>

        {/* Optional SVG Seal / Stamp */}
        {document.stampAsset ? (
          <div
            style={{
              position: 'absolute',
              right: 42,
              bottom: 64,
              width: 156,
              height: 156,
              opacity: interpolate(frame, [26, 40], [0, 0.85], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
              transform: `rotate(-11deg) scale(${interpolate(frame, [26, 40], [1.22, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
                easing: BRAND.easing.editorialSettle,
              }).toFixed(3)})`,
              pointerEvents: 'none',
            }}
          >
            <ArchivalImage asset={document.stampAsset} objectFit="contain" />
          </div>
        ) : null}
      </div>

      <ArchivalGradeOverlay grade={grade} />
    </AbsoluteFill>
  );
};

