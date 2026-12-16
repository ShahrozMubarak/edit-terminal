import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
} from 'remotion';
import type {
  ArchivalGrade,
  SplitComparisonSpec,
} from '../../archival/archivalSchema';
import { BRAND } from '../../theme/brand';
import { ArchivalGradeOverlay, ArchivalImage } from './ArchivalImage';

export interface SplitComparisonProps {
  comparison: SplitComparisonSpec;
  sceneGrade?: ArchivalGrade;
}

export const SplitComparison: React.FC<SplitComparisonProps> = ({
  comparison,
  sceneGrade,
}) => {
  const frame = useCurrentFrame();

  const splitPct = interpolate(
    frame,
    [comparison.startFrame, comparison.startFrame + comparison.durationFrames],
    [comparison.startPercent, comparison.endPercent],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: BRAND.easing.cameraGlide,
    }
  );

  const isVertical = comparison.orientation === 'vertical';
  const clipLeft = isVertical
    ? `inset(0 ${(100 - splitPct).toFixed(2)}% 0 0)`
    : `inset(0 0 ${(100 - splitPct).toFixed(2)}% 0)`;

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.colors.background, overflow: 'hidden' }}>
      {/* Right / After Base Layer */}
      <AbsoluteFill>
        <ArchivalImage
          asset={comparison.rightAsset}
          grade={comparison.rightGrade}
          objectFit="cover"
        />
      </AbsoluteFill>

      {/* Left / Before Clipped Layer */}
      <AbsoluteFill style={{ clipPath: clipLeft }}>
        <ArchivalImage
          asset={comparison.leftAsset}
          grade={comparison.leftGrade}
          objectFit="cover"
        />
      </AbsoluteFill>

      {/* Divider Line + Handle */}
      {isVertical ? (
        <div
          style={{
            position: 'absolute',
            left: `${splitPct.toFixed(2)}%`,
            top: 0,
            bottom: 0,
            width: 4,
            marginLeft: -2,
            backgroundColor: BRAND.colors.goldAccent,
            boxShadow: '0 0 18px rgba(8, 20, 35, 0.85)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 44,
              height: 44,
              borderRadius: '50%',
              backgroundColor: BRAND.colors.background,
              border: `3px solid ${BRAND.colors.goldAccent}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: BRAND.colors.goldAccent,
              fontFamily: BRAND.fonts.mono,
              fontSize: 16,
              fontWeight: 700,
            }}
          >
            ⇄
          </div>
        </div>
      ) : (
        <div
          style={{
            position: 'absolute',
            top: `${splitPct.toFixed(2)}%`,
            left: 0,
            right: 0,
            height: 4,
            marginTop: -2,
            backgroundColor: BRAND.colors.goldAccent,
            boxShadow: '0 0 18px rgba(8, 20, 35, 0.85)',
          }}
        />
      )}

      {/* Left Label Pill */}
      <div
        style={{
          position: 'absolute',
          left: BRAND.layout.safeX,
          bottom: 120,
          padding: '12px 20px',
          backgroundColor: 'rgba(16, 31, 51, 0.9)',
          border: `1px solid ${BRAND.colors.borderSubtle}`,
          borderLeft: `4px solid ${BRAND.colors.goldAccent}`,
          borderRadius: 6,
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
          {comparison.leftLabel}
        </div>
        {comparison.leftSublabel ? (
          <div
            style={{
              fontFamily: BRAND.fonts.mono,
              fontSize: 13,
              color: BRAND.colors.mutedText,
              marginTop: 4,
            }}
          >
            {comparison.leftSublabel}
          </div>
        ) : null}
      </div>

      {/* Right Label Pill */}
      <div
        style={{
          position: 'absolute',
          right: BRAND.layout.safeX,
          bottom: 120,
          padding: '12px 20px',
          backgroundColor: 'rgba(16, 31, 51, 0.9)',
          border: `1px solid ${BRAND.colors.borderSubtle}`,
          borderRight: `4px solid ${BRAND.colors.conflictAccent}`,
          borderRadius: 6,
          textAlign: 'right',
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
          {comparison.rightLabel}
        </div>
        {comparison.rightSublabel ? (
          <div
            style={{
              fontFamily: BRAND.fonts.mono,
              fontSize: 13,
              color: BRAND.colors.mutedText,
              marginTop: 4,
            }}
          >
            {comparison.rightSublabel}
          </div>
        ) : null}
      </div>

      <ArchivalGradeOverlay grade={sceneGrade} />
    </AbsoluteFill>
  );
};

